import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ChapterFrame } from "../../components/ChapterFrame";
import { Dialogue } from "../../components/Dialogue";
import { OpeningGuide } from "../../components/OpeningGuide";
import { GameDialog } from "../../components/GameDialog";
import { chapterTwo, type EvidenceKind } from "../../data/chapterTwo";
import { chapterOne } from "../../data/chapterOne";
import { showAnswer } from "../../lib/answerFeedback";
import { asset, cssUrl } from "../../lib/asset";
import { motionEnabled, playCelebrate, playTone } from "../../lib/scene";
import {
  evidenceCount,
  finishReading,
  highlight,
  matchPair,
  navigateChapterTwo,
  saveCheckpoint,
  seeInfographic,
  unlockedSegments,
  verifyPrediction,
} from "../../state/chapterTwoLogic";
import { useSession } from "../../state/SessionContext";
import type { ChapterTwoState, Verification } from "../../state/types";
import type { DialogueLine } from "../../types";
import { HighlightBook } from "./HighlightBook";
import { Paragraphs, StoryPage } from "./StoryPage";

const art = (folder: string, file: string) => `assets/chapter-2/${folder}/${file}`;
const worldUrl = (scene: number) => cssUrl(art("environment", `${chapterTwo.worlds[scene - 1]}.webp`));
const pairKeys = Object.keys(chapterTwo.pairs);
const kinds = Object.keys(chapterTwo.evidence) as EvidenceKind[];
const infographicLines: DialogueLine[] = chapterTwo.infographic.map((item) => ({
  speaker: item.speaker,
  text: `${item.title} untuk ${item.kind.toLowerCase()}. ${item.handling}${item.warning ? ` ${item.warning}` : ""}`,
}));
const allSegments = Object.values(chapterTwo.segments);

/** Isi infografis "Panduan Memilah Sampah 3 Warna". Versi lengkap tampil saat infografis diperbesar. */
function InfographicLabels({ full = false }: { full?: boolean }) {
  return (
    <div className={`library-infographic-labels${full ? " is-full" : ""}`}>
      {full ? <p className="infographic-poster-title">{chapterTwo.infographicTitle}</p> : null}
      {chapterTwo.infographic.map((item) => (
        <section key={item.title} data-bin={item.color}>
          <h3>
            {item.title}
            <small>{item.kind}</small>
          </h3>
          {full ? (
            <p>
              <strong>Ciri:</strong> {item.trait}
            </p>
          ) : null}
          <p>
            <strong>Contoh:</strong> {item.examples}
          </p>
          <p>
            <strong>{full ? "Dampak & penanganan:" : "Penanganan:"}</strong> {item.handling}
          </p>
          {item.warning ? <p className="infographic-warning">⚠ {item.warning}</p> : null}
        </section>
      ))}
    </div>
  );
}

/** Penunjuk alur baca sesuai storyboard: Segmen 1 → Segmen 2 → Segmen 3 → Infografis. */
function SegmentSteps({ current }: { current: number }) {
  const steps = [...Array.from({ length: chapterTwo.segmentCount }, (_, index) => `Segmen ${index + 1}`), "Infografis"];
  return (
    <ol className="segment-steps" aria-label={`Segmen ${current} dari ${chapterTwo.segmentCount}`}>
      {steps.map((label, index) => (
        <li key={label} data-state={index + 1 < current ? "done" : index + 1 === current ? "current" : undefined} aria-current={index + 1 === current ? "step" : undefined}>
          {label}
        </li>
      ))}
    </ol>
  );
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

// Bab 2 — Eksplorasi Isi Bacaan. Dipindahkan dari resources/views/chapter2 dan resources/js/chapter2.js.
export function ChapterTwoPage() {
  const { student, update } = useSession();
  const state = student!.chapterTwo;
  const prediction = student!.chapterOne.prediction;
  const suspectLabel = chapterOne.video.suspects.find((item) => item.id === student!.chapterOne.suspect)?.label ?? null;
  const [toast, setToast] = useState<{ message: string; correct: boolean } | null>(null);
  const [reminder, setReminder] = useState<string | null>(null);
  const [marker, setMarker] = useState<EvidenceKind>("explicit");
  const [evidenceHint, setEvidenceHint] = useState("");
  const [sentenceFeedback, setSentenceFeedback] = useState<Record<string, string>>({});
  const [selectedCause, setSelectedCause] = useState<string | null>(null);
  const [pairHint, setPairHint] = useState("");
  const [effectFeedback, setEffectFeedback] = useState<Record<string, string>>({});
  const [viewerOpen, setViewerOpen] = useState(false);
  const [rereadOpen, setRereadOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [verifyDraft, setVerifyDraft] = useState<Verification>(state.verification ?? { status: "confirmed", explanation: "" });
  const [verifyChosen, setVerifyChosen] = useState(Boolean(state.verification));
  const [proofStatus, setProofStatus] = useState(state.verification ? "Hasil cek tersimpan." : "");
  const [drag, setDrag] = useState<{ id: number; cause: string; x: number; y: number; moved: boolean; target: string | null } | null>(null);
  const toastTimer = useRef<number>();
  const viewport = useRef<HTMLDivElement>(null);
  const pan = useRef<{ x: number; y: number } | null>(null);
  const effectOrder = useMemo(() => shuffle(pairKeys), []);

  useEffect(() => {
    document.title = `${chapterTwo.title} | E-BIJAK`;
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  const save = useCallback((next: ChapterTwoState) => update((record) => ({ ...record, chapterTwo: next })), [update]);

  function notify(message: string, correct: boolean) {
    window.clearTimeout(toastTimer.current);
    setToast({ message, correct });
    toastTimer.current = window.setTimeout(() => setToast(null), 1000);
  }

  const onNavigate = useCallback(
    (scene: number): string | null => {
      let current = state;
      if (current.scene === 4 && scene === 5 && !current.readingComplete) {
        const read = finishReading(current);
        if (!read.ok) return read.error;
        current = read.state;
      }
      const result = navigateChapterTwo(current, scene, prediction);
      if (!result.ok) return result.error;
      if (!state.completed && result.state.completed) playCelebrate();
      save(result.state);
      return null;
    },
    [state, prediction, save],
  );

  function submitProof(event: FormEvent) {
    event.preventDefault();
    if (!verifyChosen) {
      setProofStatus("Pilih Tepat atau Perlu Diperbaiki dulu.");
      return;
    }
    const result = verifyPrediction(state, prediction, verifyDraft);
    if (!result.ok) {
      setReminder(result.error);
      return;
    }
    save(result.state);
    setProofStatus("Hasil cek tersimpan.");
    playTone();
  }

  function applyMarker(sentence: string) {
    const result = highlight(state, marker, sentence);
    if (result.state !== state) save(result.state);
    setEvidenceHint(result.hint ?? (result.correct ? "Bukti tersimpan." : "Sorotan dihapus."));
    if (result.correct !== undefined) {
      notify(result.correct ? "Bukti tepat!" : "Coba kalimat lain", result.correct);
      setSentenceFeedback({ [sentence]: result.correct ? "correct" : "retry" });
      window.setTimeout(() => setSentenceFeedback({}), 650);
      showAnswer(result.correct);
    }
  }

  function pair(cause: string, effect: string, element?: HTMLElement | null) {
    if (state.pairs[cause] || Object.values(state.pairs).includes(effect)) return;
    const result = matchPair(state, cause, effect);
    if (result.state !== state) save(result.state);
    setPairHint(result.hint ?? "");
    notify(result.correct ? "Pasangan tepat!" : "Pasangan belum tepat", result.correct);
    setEffectFeedback({ [effect]: result.correct ? "correct" : "retry" });
    window.setTimeout(() => setEffectFeedback({}), 650);
    if (motionEnabled() && element?.animate) {
      element.animate(
        result.correct
          ? [{ transform: "scale(.96)" }, { transform: "scale(1.02)" }, { transform: "none" }]
          : [{ transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "none" }],
        { duration: 220 },
      );
    }
    showAnswer(result.correct);
    if (result.correct) setSelectedCause(null);
  }

  // Seret kartu sebab ke kartu akibat (selain cara pilih lalu ketuk).
  function dragStart(event: ReactPointerEvent, cause: string) {
    if (event.button !== 0 || state.pairs[cause]) return;
    setDrag({ id: event.pointerId, cause, x: event.clientX, y: event.clientY, moved: false, target: null });
  }
  function dragMove(event: ReactPointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    if (!drag.moved) (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-effect]:not(:disabled)");
    setDrag({ ...drag, x: event.clientX, y: event.clientY, moved: true, target: target?.dataset.effect ?? null });
  }
  function dragEnd(event: ReactPointerEvent, dropped: boolean) {
    if (!drag || drag.id !== event.pointerId) return;
    const current = drag;
    setDrag(null);
    if (!current.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 300);
    if (dropped && current.target) {
      setSelectedCause(current.cause);
      pair(current.cause, current.target, document.querySelector<HTMLElement>(`[data-effect="${current.target}"]`));
    }
  }
  const suppressClick = useRef(false);

  const showZoom = (value: number) => {
    const next = Math.min(3, Math.max(1, value));
    setZoom(next);
    if (next === 1) viewport.current?.scrollTo?.(0, 0);
  };

  const confirmed = state.verification?.status === "confirmed";
  const marks: Record<string, string> = {};
  for (const kind of kinds) {
    const sentence = state.highlights[kind];
    if (sentence) marks[sentence] = kind;
  }
  const segmentsRead = allSegments.slice(0, unlockedSegments(state));

  const style = {
    "--spread-art": cssUrl(art("objects", "blue-book.png")),
    ...Object.fromEntries(chapterTwo.worlds.map((_, index) => [`--library-${index + 1}`, worldUrl(index + 1)])),
  } as CSSProperties;

  return (
    <ChapterFrame
      className="chapter-one chapter-two storybook-chapter"
      style={style}
      eyebrow="Reading & Prove"
      title={chapterTwo.title}
      stages={chapterTwo.stages}
      scene={state.scene}
      worldFor={worldUrl}
      simpleIcons
      stageDialogueLength={(scene) => (scene === 1 ? chapterTwo.welcome.length : scene === 5 ? infographicLines.length : 0)}
      stageTitle={(scene) => (scene === 9 && !state.completed ? "Ringkasan Misi Kedua" : chapterTwo.stages[scene - 1])}
      nextLabel={(scene) => (scene === 2 || scene === 3 ? "Lanjut Segmen" : undefined)}
      onNavigate={onNavigate}
      onSceneChange={() => setToast(null)}
      finish={{ label: "Lanjut ke Bab 3", to: "/petualangan/misi/pilih-aksimu" }}
      renderScene={(scene, context) => {
        switch (scene) {
          case 1:
            return (
              <div className="storybook-spread storybook-opening library-welcome">
                <div className="storybook-opening-guide">
                  <OpeningGuide lines={chapterTwo.welcome} index={context.lineIndex} listen />
                </div>
                <figure className="storybook-opening-art">
                  <img src={asset(art("environment", "reading-nook.webp"))} alt="Sudut baca dengan rak buku dan cahaya dari jendela." />
                </figure>
              </div>
            );
          case 2:
          case 3:
          case 4: {
            const number = scene - 1;
            return (
              <div className="library-layout">
                <Dialogue lines={[{ speaker: "bijak", text: number < chapterTwo.segmentCount ? "Baca pelan-pelan sampai halaman terakhir (tekan Balik halaman bila ada). Lalu tulis tebakanmu di kotak Jeda Prediksi dan tekan Lanjut Segmen." : "Ini segmen terakhir. Baca sampai cerita habis (tekan Balik halaman bila ada), lalu lanjut ke infografis." }]} aboveFrame active={context.active} />
                <div className="library-book-stack">
                  <SegmentSteps current={number} />
                  <StoryPage
                    key={number}
                    number={number}
                    answer={state.checkpoints[number] ?? ""}
                    readingComplete={state.readingComplete}
                    onSave={(answer) => {
                      const result = saveCheckpoint(state, number, answer);
                      if (!result.ok) return result.error;
                      save(result.state);
                      playTone();
                      return null;
                    }}
                  />
                </div>
              </div>
            );
          }
          case 5:
            return (
              <div className="library-layout">
                <Dialogue lines={infographicLines} stage aboveFrame index={context.lineIndex} onIndexChange={context.setLineIndex} active={context.active} />
                <div className="library-board library-infographic storybook-activity library-spread">
                  <button className="library-infographic-open" type="button" aria-haspopup="dialog" onClick={() => { playTone(); setViewerOpen(true); }}>
                    <img src={asset(art("infographic", "sorting.webp"))} alt="Daun dan kulit pisang, botol dan kaleng, serta baterai bekas" loading="lazy" />
                    <span className="chapter-button primary">Perbesar Infografis</span>
                  </button>
                  <InfographicLabels />
                </div>
              </div>
            );
          case 6:
            return (
              <div className="library-layout">
                <Dialogue lines={[{ speaker: "bijak", text: "Bandingkan pikiran awalmu dengan cerita. Pilih sendiri apakah tebakanmu tepat atau perlu diperbaiki." }]} aboveFrame active={context.active} />
                <div className="library-board library-proof storybook-activity library-spread">
                  <div className="library-page">
                    <div>
                      <h3 className="chapter-visually-hidden">Tebakan Awalku</h3>
                      <blockquote data-original-prediction="">{prediction ?? "Tebakan dari Bab 1 belum tersedia."}</blockquote>
                      {suspectLabel ? <p className="caption">Tersangka sementaramu di video: <strong>{suspectLabel}</strong></p> : null}
                    </div>
                    {prediction ? null : (
                      <div>
                        <p>Kamu belum menyimpan tebakan di Bab 1. Kamu bisa melanjutkan aktivitas ini dan kembali untuk membuktikan tebakanmu nanti.</p>
                        <Link className="chapter-button small" to="/petualangan/misi/amati-prediksi">Kembali ke Bab 1</Link>
                      </div>
                    )}
                    <button className="chapter-button small library-reread-open" type="button" aria-haspopup="dialog" onClick={() => { playTone(); setRereadOpen(true); }}>
                      Baca Ulang Cerita
                    </button>
                  </div>
                  {prediction ? (
                    <form onSubmit={submitProof}>
                      <fieldset>
                        <legend>Setelah membaca, bagaimana dengan tebakanmu?</legend>
                        <label>
                          <input type="radio" name="status" value="confirmed" required checked={verifyChosen && verifyDraft.status === "confirmed"} onChange={() => { setVerifyChosen(true); setVerifyDraft({ ...verifyDraft, status: "confirmed" }); }} /> Tepat
                        </label>
                        <label>
                          <input type="radio" name="status" value="revised" required checked={verifyChosen && verifyDraft.status === "revised"} onChange={() => { setVerifyChosen(true); setVerifyDraft({ ...verifyDraft, status: "revised" }); }} /> Perlu Diperbaiki
                        </label>
                      </fieldset>
                      {verifyChosen && verifyDraft.status === "revised" ? (
                        <label>
                          Perbaikan atau alasanmu
                          <textarea name="explanation" maxLength={1000} rows={2} required value={verifyDraft.explanation} onChange={(event) => setVerifyDraft({ ...verifyDraft, explanation: event.target.value })} />
                        </label>
                      ) : null}
                      <div className="chapter-actions">
                        <button className="chapter-button primary" type="submit">Simpan Hasil Cek</button>
                        <span role="status">{proofStatus}</span>
                      </div>
                    </form>
                  ) : null}
                </div>
              </div>
            );
          case 7:
            return (
              <div className="library-layout library-detective">
                <div className="library-board library-tools">
                  <h3>Pilih Stabilo</h3>
                  <img className="library-markers" src={asset(art("objects", "highlighters.png"))} alt="" loading="lazy" />
                  {kinds.map((kind) => (
                    <button
                      key={kind}
                      className="chapter-button library-marker"
                      data-kind={kind}
                      type="button"
                      aria-pressed={marker === kind}
                      onClick={() => {
                        setMarker(kind);
                        setEvidenceHint("");
                        playTone();
                      }}
                    >
                      {chapterTwo.evidence[kind].label}
                    </button>
                  ))}
                  <p className="library-prompt" data-kind={marker}>{chapterTwo.evidence[marker].prompt}</p>
                  <p className="library-tools-tip">Tersurat: ditulis langsung. Tersirat: disimpulkan dari petunjuk. Ketuk kalimat lagi untuk menghapus.</p>
                  <p className="library-hint" role="status">{evidenceHint}</p>
                </div>
                <HighlightBook segments={segmentsRead} marks={marks} feedback={sentenceFeedback} onSentence={(id) => applyMarker(id)} />
              </div>
            );
          case 8:
            return (
              <div className="library-layout">
                <Dialogue lines={[{ speaker: "bijak", text: "Seret kartu sebab ke akibatnya, atau pilih sebab lalu ketuk akibatnya. Setiap pasangan yang cocok menjadi kalimat dengan kata karena, sehingga, atau akibatnya." }]} aboveFrame active={context.active} />
                <div className="library-board storybook-activity" style={{ "--pair-art": cssUrl(art("minigame", "pairs.webp")) } as CSSProperties}>
                  <div className="library-pairs" onPointerMove={dragMove} onPointerUp={(event) => dragEnd(event, true)} onPointerCancel={(event) => dragEnd(event, false)}>
                    <div role="group" aria-label="Sebab">
                      {pairKeys.map((key) => {
                        const matched = Boolean(state.pairs[key]);
                        return (
                          <button
                            key={key}
                            className={`library-card${matched ? " is-matched" : ""}`}
                            type="button"
                            data-cause={key}
                            aria-pressed={selectedCause === key}
                            disabled={matched}
                            onPointerDown={(event) => dragStart(event, key)}
                            onClick={() => {
                              if (suppressClick.current) return;
                              setSelectedCause(selectedCause === key ? null : key);
                              playTone();
                            }}
                          >
                            <span className="library-cause-art" aria-hidden="true" />
                            {chapterTwo.pairs[key].cause}
                          </button>
                        );
                      })}
                      <p className="chapter-visually-hidden" role="status">
                        {Object.keys(state.pairs).length} dari {pairKeys.length} pasangan cocok
                      </p>
                    </div>
                    <div role="group" aria-label="Akibat">
                      {effectOrder.map((key) => {
                        const matched = Object.values(state.pairs).includes(key);
                        return (
                          <button
                            key={key}
                            className={`library-card${matched ? " is-matched" : ""}${drag?.target === key ? " is-drop-target" : ""}`}
                            type="button"
                            data-effect={key}
                            data-feedback={effectFeedback[key]}
                            disabled={matched}
                            onClick={(event) => {
                              if (suppressClick.current) return;
                              if (selectedCause) pair(selectedCause, key, event.currentTarget);
                              else setPairHint("Pilih kartu sebab terlebih dahulu.");
                            }}
                          >
                            <span hidden={!matched} aria-label="Sudah cocok">✓</span>
                            {chapterTwo.pairs[key].effect}
                          </button>
                        );
                      })}
                      <p className="library-hint" role="status">{pairHint}</p>
                    </div>
                  </div>
                  {Object.keys(state.pairs).length ? (
                    <div className="pair-sentences">
                      <strong>Kalimat sebab-akibat yang kamu susun:</strong>
                      <ol>
                        {pairKeys.filter((key) => state.pairs[key]).map((key) => {
                          const pairItem = chapterTwo.pairs[key];
                          const [before, after] = pairItem.sentence.split(pairItem.connector);
                          return (
                            <li key={key}>
                              {before}<mark>{pairItem.connector}</mark>{after}
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          default:
            return (
              <div className="storybook-spread finish-layout storybook-finish">
                <div className="finish-results library-finish library-spread">
                  <div className="library-finish-medal">
                    <img className={`finish-badge${state.completed ? "" : " is-locked"}`} src={asset(art("achievements", "badge.png"))} alt="" />
                  </div>
                  <div className="finish-copy">
                    <h3>{state.completed ? "Lencana Detektif Bacaan" : "Hampir Selesai"}</h3>
                    <p>
                      {chapterTwo.segmentCount} bagian dibaca · {evidenceCount(state)} bukti ditemukan · {Object.keys(state.pairs).length} pasangan cocok
                    </p>
                    <p>
                      {state.verification
                        ? confirmed
                          ? "Tebakan awal dinilai tepat olehmu."
                          : "Perbaikan tebakanmu tersimpan."
                        : "Cek tebakan masih tertunda. Simpan tebakan di Bab 1, lalu kembali ke tahap Cek & Buktikan."}
                    </p>
                    <p>BIJAK dan para pemandu berterima kasih karena kamu membaca dan mencari bukti.</p>
                    <Link className="chapter-button small" to="/petualangan">Kembali ke Peta Petualangan</Link>
                  </div>
                </div>
              </div>
            );
        }
      }}
    >
      <div className="library-toast" data-result={toast ? (toast.correct ? "correct" : "retry") : undefined} role="status" hidden={!toast}>
        {toast?.message}
      </div>

      {drag?.moved ? (
        <div className="library-card library-drag-ghost" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          {chapterTwo.pairs[drag.cause].cause}
        </div>
      ) : null}

      <GameDialog
        open={viewerOpen}
        onClose={() => {
          setViewerOpen(false);
          showZoom(1);
          if (state.scene === 5 && !state.infographicSeen) save(seeInfographic(state));
        }}
        className="game-dialog chapter-dialog library-viewer"
        labelledBy="library-infographic-title"
      >
        <h2 id="library-infographic-title">{chapterTwo.infographicTitle}</h2>
        <div className="chapter-actions library-viewer-controls">
          <button className="chapter-button small" type="button" aria-label="Perkecil" onClick={() => showZoom(zoom - 0.25)}>−</button>
          <button className="chapter-button small" type="button" aria-label="Perbesar" onClick={() => showZoom(zoom + 0.25)}>+</button>
          <button className="chapter-button small" type="button" onClick={() => showZoom(1)}>Ukuran Awal</button>
          <span role="status">{Math.round(zoom * 100)}%</span>
          <form method="dialog"><button className="chapter-button small">Tutup</button></form>
        </div>
        <div
          className="library-viewport"
          ref={viewport}
          tabIndex={0}
          aria-label="Infografis. Geser atau gunakan tombol panah saat diperbesar."
          onPointerDown={(event) => {
            if (zoom === 1 || event.pointerType === "touch" || event.button !== 0) return;
            const element = event.currentTarget;
            pan.current = { x: event.clientX + element.scrollLeft, y: event.clientY + element.scrollTop };
            element.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (pan.current) event.currentTarget.scrollTo(pan.current.x - event.clientX, pan.current.y - event.clientY);
          }}
          onLostPointerCapture={() => (pan.current = null)}
        >
          <div data-infographic-canvas="" style={{ width: `${Math.round(zoom * 100)}%` }}>
            <img src={asset(art("infographic", "sorting.webp"))} alt="Contoh sampah organik, anorganik, dan B3" draggable={false} />
            <InfographicLabels full />
          </div>
        </div>
      </GameDialog>

      <GameDialog open={rereadOpen} onClose={() => setRereadOpen(false)} className="game-dialog chapter-dialog library-reread" labelledBy="library-reread-title">
        <header className="library-reread-head">
          <h2 id="library-reread-title" tabIndex={-1}>{chapterTwo.readingTitle}</h2>
          <form method="dialog"><button className="chapter-button small primary">Tutup</button></form>
        </header>
        <p className="library-reread-tip">Cari kalimat yang membuktikan tebakanmu, lalu tutup untuk memilih Tepat atau Perlu Diperbaiki.</p>
        <div className="library-reread-text">
          <Paragraphs segments={segmentsRead} />
        </div>
      </GameDialog>

      <GameDialog open={reminder !== null} onClose={() => setReminder(null)} className="game-dialog chapter-dialog" labelledBy="library-reminder-title">
        <h2 id="library-reminder-title">Periksa kegiatanmu</h2>
        <p>{reminder}</p>
        <form method="dialog"><button className="chapter-button primary">Mengerti</button></form>
      </GameDialog>
    </ChapterFrame>
  );
}
