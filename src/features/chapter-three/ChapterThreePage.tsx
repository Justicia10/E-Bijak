import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChapterFrame } from "../../components/ChapterFrame";
import { OpeningGuide } from "../../components/OpeningGuide";
import { objectImage } from "../../data/chapterOne";
import { chapterThree, type Scenario } from "../../data/chapterThree";
import { sentenceText } from "../../data/chapterTwo";
import { showAnswer } from "../../lib/answerFeedback";
import { asset, cssUrl } from "../../lib/asset";
import { playBirdsong, playCelebrate, playSoftWarning, playTone } from "../../lib/scene";
import { caseDone, chooseAction, navigateChapterThree, saveReason, scenarioForScene } from "../../state/chapterThreeLogic";
import { useSession } from "../../state/SessionContext";
import type { CaseResult, ChapterThreeState } from "../../state/types";

const worldUrl = (scene: number) => cssUrl(chapterThree.worlds[scene - 1]);
const OWN_REASON = "__sendiri";

function Book({ className, children }: { className: string; children: ReactNode }) {
  return <div className={`storybook-spread ${className}`}>{children}</div>;
}

/** Benda yang belum punya ilustrasi tampil sebagai ikon pengganti. */
const placeholderIcons: Record<string, string> = { lampu: "⚠", bungkus: "🍬" };

/** Gambar benda dalam skenario. */
function ItemPicture({ itemKey, label }: { itemKey: string; label: string }) {
  if (placeholderIcons[itemKey]) {
    return (
      <span className="action-item-warning" aria-hidden="true">
        {placeholderIcons[itemKey]}
      </span>
    );
  }
  return <img src={asset(objectImage(itemKey))} alt="" loading="lazy" title={label} />;
}

interface CaseProps {
  scenario: Scenario;
  result: CaseResult | undefined;
  onChoose: (actionId: string) => void;
  onReason: (reason: string) => string | null;
}

/** Satu kasus "Pilih Aksimu!": situasi, pilihan aksi, animasi dampak, penjelasan, dan alasan dari bacaan. */
function ActionCase({ scenario, result, onChoose, onReason }: CaseProps) {
  const chosen = scenario.actions.find((action) => action.id === result?.action);
  const savedReason = result?.reason ?? "";
  const savedIsOption = scenario.reasons.includes(savedReason);
  const [reasonChoice, setReasonChoice] = useState(savedReason ? (savedIsOption ? savedReason : OWN_REASON) : "");
  const [ownReason, setOwnReason] = useState(savedReason && !savedIsOption ? savedReason : "");
  const [status, setStatus] = useState(savedReason ? "Alasan tersimpan." : "");
  const [play, setPlay] = useState(0);
  const reasonRef = useRef<HTMLFormElement>(null);
  const solved = Boolean(result?.solved);

  // Saat aksi terbaik dipilih, gulirkan halaman ke kotak alasan supaya siswa melihatnya.
  useEffect(() => {
    // Ditunda sebentar agar animasi dampak (lingkungan bersih) sempat terlihat dulu.
    if (!solved || savedReason) return;
    const timer = window.setTimeout(() => reasonRef.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }), 1800);
    return () => window.clearTimeout(timer);
  }, [solved, savedReason]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const reason = reasonChoice === OWN_REASON ? ownReason : reasonChoice;
    const error = onReason(reason);
    setStatus(error ?? "Alasan tersimpan.");
  }

  // Setelah aksi terbaik dipilih: dampaknya pindah ke halaman kiri, halaman kanan dipakai untuk alasan.
  const feedbackBox = chosen ? (
    <p className="action-feedback" data-impact={chosen.impact} role="status">
      <strong>{chosen.impact === "clean" ? "✓ Dampak baik" : "✗ Dampak buruk"}</strong> {chosen.explanation}
      {chosen.value ? <em className="action-value">{chosen.value}</em> : null}
    </p>
  ) : (
    <p className="action-feedback" role="status">Pilih satu aksi untuk melihat dampaknya.</p>
  );

  return (
    <Book className={`action-case${solved ? " is-solved" : ""}`}>
      <div className="action-page action-situation">
        <p className="info-chip">{scenario.place}</p>
        <figure
          key={`${chosen?.id ?? "none"}-${play}`}
          className="action-scene"
          data-impact={chosen?.impact}
          style={{ "--scene-art": cssUrl(scenario.background) } as CSSProperties}
        >
          <ul className="action-items" aria-label="Benda yang ada">
            {scenario.items.map((item) => (
              <li key={item.key} className={chosen?.impact === "clean" ? "is-sorted" : undefined}>
                <ItemPicture itemKey={item.key} label={item.label} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
          {chosen ? (
            <div className="action-impact" aria-hidden="true">
              {chosen.impact === "clean"
                ? Array.from({ length: 8 }, (_, index) => <i key={index} className="action-sparkle" style={{ "--piece": index } as CSSProperties}>✦</i>)
                : chosen.objects.flatMap((object, index) =>
                    [0, 1].map((copy) => (
                      <img key={`${object}-${copy}`} className="action-litter" src={asset(objectImage(object))} alt="" style={{ "--piece": index * 2 + copy } as CSSProperties} />
                    )),
                  )}
              <strong className="action-impact-label">{chosen.impact === "clean" ? "Lingkungan bersih" : "Lingkungan tercemar"}</strong>
            </div>
          ) : null}
        </figure>
        <p className="action-text">{scenario.situation}</p>
        {solved ? feedbackBox : null}
      </div>

      <div className="action-page action-choices">
        <fieldset className="action-options">
          <legend>{scenario.question}</legend>
          {(solved && chosen ? [chosen] : scenario.actions).map((action) => (
            <button
              key={action.id}
              type="button"
              className="action-option"
              aria-pressed={chosen?.id === action.id}
              data-impact={chosen?.id === action.id ? action.impact : undefined}
              onClick={() => {
                onChoose(action.id);
                setPlay((value) => value + 1);
              }}
            >
              {action.label}
            </button>
          ))}
        </fieldset>
        {solved ? null : feedbackBox}
        {solved ? (
          <form className="action-reason" onSubmit={submit} ref={reasonRef}>
            <details className="action-evidence">
              <summary>Lihat bukti dari bacaan Bab 2</summary>
              <ul>
                {scenario.evidence.map((id) => (
                  <li key={id}>“{sentenceText(id)}”</li>
                ))}
              </ul>
            </details>
            <fieldset>
              <legend>Mengapa kamu memilih aksi ini berdasarkan cerpen &amp; infografis Bab 2? Pilih atau tulis alasanmu.</legend>
              {scenario.reasons.map((reason) => (
                <label key={reason}>
                  <input type="radio" name={`reason-${scenario.id}`} value={reason} checked={reasonChoice === reason} onChange={() => setReasonChoice(reason)} />
                  {reason}
                </label>
              ))}
              <label>
                <input type="radio" name={`reason-${scenario.id}`} value={OWN_REASON} checked={reasonChoice === OWN_REASON} onChange={() => setReasonChoice(OWN_REASON)} />
                Aku tulis sendiri
              </label>
              {reasonChoice === OWN_REASON ? (
                <textarea
                  aria-label="Alasanku sendiri"
                  rows={2}
                  maxLength={300}
                  value={ownReason}
                  onChange={(event) => setOwnReason(event.target.value)}
                  placeholder="Aku memilih aksi ini karena …"
                />
              ) : null}
            </fieldset>
            <div className="chapter-actions">
              <button type="submit" className="chapter-button small primary">Simpan Alasan</button>
              <span role="status">{status}</span>
            </div>
          </form>
        ) : null}


      </div>
    </Book>
  );
}

// Bab 3 — Aplikasi Nilai Lingkungan "Pilih Aksimu!" (L-06). Bagian baru, memakai kerangka dan gaya bab lama.
export function ChapterThreePage() {
  const { student, update } = useSession();
  const state = student!.chapterThree;

  useEffect(() => {
    document.title = `${chapterThree.title} | E-BIJAK`;
  }, []);

  const save = useCallback((next: ChapterThreeState) => update((record) => ({ ...record, chapterThree: next })), [update]);

  const onNavigate = useCallback(
    (scene: number): string | null => {
      const result = navigateChapterThree(state, scene);
      if (!result.ok) return result.error;
      if (!state.completed && result.state.completed) playCelebrate();
      save(result.state);
      return null;
    },
    [state, save],
  );

  const style = {
    "--spread-art": cssUrl("assets/chapter-1/storybook/green-book.png"),
    ...Object.fromEntries(chapterThree.worlds.map((_, index) => [`--world-${index + 1}`, worldUrl(index + 1)])),
  } as CSSProperties;

  const solvedCount = chapterThree.scenarios.filter((scenario) => caseDone(state.cases[scenario.id])).length;

  return (
    <ChapterFrame
      className="chapter-one chapter-three storybook-chapter"
      style={style}
      eyebrow="Thinking"
      title={chapterThree.title}
      stages={chapterThree.stages}
      scene={state.scene}
      worldFor={worldUrl}
      stageDialogueLength={(scene) => (scene === 1 ? chapterThree.welcome.length : 0)}
      nextLabel={(scene) => (scene === 2 || scene === 3 ? "Skenario Berikutnya" : undefined)}
      stageTitle={(scene) => {
        const scenario = scenarioForScene(scene);
        if (scenario) return `${chapterThree.stages[scene - 1]} — ${scenario.title}`;
        return scene === 5 && !state.completed ? "Ringkasan Misi Ketiga" : chapterThree.stages[scene - 1];
      }}
      onNavigate={onNavigate}
      finish={{ label: "Lanjut ke Bab 4", to: "/petualangan/misi/evaluasi-refleksi" }}
      renderScene={(scene, context) => {
        const scenario = scenarioForScene(scene);
        if (scene === 1) {
          return (
            <Book className="storybook-opening">
              <div className="storybook-opening-guide">
                <OpeningGuide lines={chapterThree.welcome} index={context.lineIndex} listen />
              </div>
              <figure className="storybook-opening-art">
                <img src={asset("assets/adventure/environment/peta-sekolah.webp")} alt="Lingkungan sekolah yang akan dijaga bersama." />
              </figure>
            </Book>
          );
        }
        if (scenario) {
          return (
            <div className="action-layout">
              <aside className="action-guide">
                <OpeningGuide lines={[{ speaker: scenario.guide, text: scenario.question }]} index={0} listen />
              </aside>
              <ActionCase
                scenario={scenario}
                result={state.cases[scenario.id]}
                onChoose={(actionId) => {
                  const next = chooseAction(state, scenario.id, actionId);
                  const action = scenario.actions.find((item) => item.id === actionId);
                  const clean = action?.impact === "clean";
                  // Storyboard L-06: kicau burung untuk lingkungan bersih, peringatan lembut untuk lingkungan tercemar.
                  showAnswer(clean, false);
                  if (clean) playBirdsong();
                  else playSoftWarning();
                  save(next);
                }}
                onReason={(reason) => {
                  const result = saveReason(state, scenario.id, reason);
                  if (!result.ok) return result.error;
                  save(result.state);
                  playTone();
                  return null;
                }}
              />
            </div>
          );
        }
        return (
          <Book className="finish-layout storybook-finish">
            <div className="finish-results">
              {state.completed ? (
                <div className="confetti" aria-hidden="true">
                  {Array.from({ length: 15 }, (_, piece) => <i key={piece} style={{ "--piece": piece } as CSSProperties} />)}
                </div>
              ) : null}
              <img className={`finish-badge${state.completed ? "" : " is-locked"}`} src={asset("assets/chapter-2/achievements/badge.png")} alt="" loading="lazy" />
              <div className="finish-copy">
                <h3>{state.completed ? "Lencana Penjaga Lingkungan" : "Hampir Selesai"}</h3>
                <p>
                  {solvedCount} dari {chapterThree.scenarios.length} kasus diselesaikan dengan alasan.
                </p>
                <p className="caption">{state.completed ? chapterThree.finish : "Kembali ke kasus yang belum selesai, pilih aksi terbaik, dan simpan alasanmu."}</p>
                <ul className="action-summary">
                  {chapterThree.scenarios.map((item) => (
                    <li key={item.id}>
                      <strong>{caseDone(state.cases[item.id]) ? "✓ " : "Belum: "}{item.title}</strong>
                    </li>
                  ))}
                </ul>
                <Link className="chapter-button small" to="/petualangan">Kembali ke Peta Petualangan</Link>
              </div>
            </div>
          </Book>
        );
      }}
    />
  );
}
