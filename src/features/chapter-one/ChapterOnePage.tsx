import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { gsap } from "gsap";
import { ChapterFrame } from "../../components/ChapterFrame";
import { Dialogue } from "../../components/Dialogue";
import { OpeningGuide } from "../../components/OpeningGuide";
import { GameDialog } from "../../components/GameDialog";
import { characters } from "../../data/characters";
import { chapterOne, matchingKeys, matchingWords, objectImage, type GlossaryEntry, type ReadingSegment } from "../../data/chapterOne";
import { showAnswer } from "../../lib/answerFeedback";
import { asset, cssUrl } from "../../lib/asset";
import { motionEnabled, playCelebrate, playTone } from "../../lib/scene";
import { pronounce } from "../../lib/speech";
import { matchPicture, navigateChapterOne, predict } from "../../state/chapterOneLogic";
import { useSession } from "../../state/SessionContext";
import type { DialogueLine } from "../../types";
import { ReadingControls } from "./ReadingControls";
import { StarterVideo } from "./StarterVideo";

const storybook = (file: string) => `assets/chapter-1/storybook/${file}`;
const worldUrl = (scene: number) => cssUrl(storybook(`${chapterOne.worlds[scene - 1]}.webp`));

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function Picture({ picture, decorative = false }: { picture: string; decorative?: boolean }) {
  return <img src={asset(objectImage(picture))} alt={decorative ? "" : chapterOne.matching[picture].label} width={320} height={320} loading="lazy" />;
}

function GlossaryPicture({ entry, decorative = false }: { entry: GlossaryEntry; decorative?: boolean }) {
  if (entry.picture) return <Picture picture={entry.picture} decorative={decorative} />;
  if (entry.image) return <img src={asset(entry.image)} alt={decorative ? "" : (entry.alt ?? "")} width={320} height={220} loading="lazy" />;
  return null;
}

/** Satu kata bacaan dengan suku kata terpisah. Kata glosarium bisa diketuk. */
function Segment({ segment, id, onGlossary }: { segment: ReadingSegment; id: string; onGlossary: (key: string) => void }) {
  const syllables = segment.text.split("|").map((syllable, index) =>
    syllable.trim() === "" ? <span key={index}>{syllable}</span> : <span key={index} data-syllable={`${id}.${index}`}>{syllable}</span>,
  );
  if (segment.word && chapterOne.glossary[segment.word]) {
    return (
      <button type="button" className="glossary-word" aria-haspopup="dialog" onClick={() => onGlossary(segment.word!)}>
        {syllables}
      </button>
    );
  }
  return <>{syllables}</>;
}

function ReadingPage({ paragraphs, onGlossary }: { paragraphs: { index: number; segments: { index: number; segment: ReadingSegment }[] }[]; onGlossary: (key: string) => void }) {
  return (
    <div data-reading-text="" className="reading-text">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.index}>
          {paragraph.segments.map(({ index, segment }) => (
            <Segment key={index} segment={segment} id={`${paragraph.index}.${index}`} onGlossary={onGlossary} />
          ))}
        </p>
      ))}
    </div>
  );
}

function Book({ className, children }: { className: string; children: ReactNode }) {
  return <div className={`storybook-spread ${className}`}>{children}</div>;
}

// Bab 1 — Fenomena Sampah & Membaca Fasih. Dipindahkan dari resources/views/chapter1 dan resources/js/chapter1.js.
export function ChapterOnePage() {
  const { student, update } = useSession();
  const state = student!.chapterOne;
  const [glossaryKey, setGlossaryKey] = useState<string | null>(null);
  const [posterDialog, setPosterDialog] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [readingConfirmed, setReadingConfirmed] = useState(false);
  const [glossaryOpened, setGlossaryOpened] = useState(false);
  const [practiceStatus, setPracticeStatus] = useState("");
  const [glossaryStatus, setGlossaryStatus] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [confidence, setConfidence] = useState("");
  const [choice, setChoice] = useState("");
  const [formError, setFormError] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const feedbackTimer = useRef<number>();
  const savedRef = useRef<HTMLDivElement>(null);
  const pictureOrder = useMemo(() => shuffle(matchingKeys), []);

  useEffect(() => {
    document.title = `${chapterOne.title} | E-BIJAK`;
    return () => window.clearTimeout(feedbackTimer.current);
  }, []);

  const openGlossary = useCallback((key: string) => {
    setGlossaryStatus("");
    setGlossaryKey(key);
    playTone();
  }, []);

  const readingText = useMemo(
    () =>
      chapterOne.reading.paragraphs
        .map((paragraph) => paragraph.map((segment) => segment.text.replace(/\|/g, "")).join("").trim())
        .join("\n")
        .replace(/\bB3\b/g, "bé tiga"),
    [],
  );

  const pages = useMemo(() => {
    const { paragraph: breakParagraph, segment: breakSegment } = chapterOne.reading.pageBreak;
    const left: { index: number; segments: { index: number; segment: ReadingSegment }[] }[] = [];
    const right: typeof left = [];
    chapterOne.reading.paragraphs.forEach((paragraph, paragraphIndex) => {
      const segments = paragraph.map((segment, index) => ({ index, segment }));
      if (paragraphIndex < breakParagraph) left.push({ index: paragraphIndex, segments });
      else if (paragraphIndex > breakParagraph) right.push({ index: paragraphIndex, segments });
      else {
        left.push({ index: paragraphIndex, segments: segments.slice(0, breakSegment) });
        right.push({ index: paragraphIndex, segments: segments.slice(breakSegment) });
      }
    });
    return { left, right };
  }, []);

  const onNavigate = useCallback(
    (scene: number): string | null => {
      if (scene > state.scene) {
        if (scene === 4 && !state.prediction) return "Isi dan simpan tebakanmu dulu.";
        if (scene === 8 && !state.completed && state.matches.length !== matchingKeys.length) return "Pasangkan semua kata dan gambar dulu.";
        if (scene > state.unlockedScene) {
          if (scene === 3 && !state.suspect && chapterOne.video.source && !videoUnavailable) return "Putar videonya sampai jeda pertama, lalu pilih tersangkamu dulu.";
          if (scene === 6 && !readingConfirmed) return "Baca cerita, lalu centang “Saya sudah selesai membaca”.";
          if (scene === 7 && !glossaryOpened) return "Buka minimal satu kartu glosarium dan lihat artinya dulu.";
        }
      }
      const result = navigateChapterOne(state, scene);
      if (!result.ok) return result.error;
      if (!state.completed && result.state.completed) playCelebrate();
      update((record) => ({ ...record, chapterOne: result.state }));
      return null;
    },
    [state, videoUnavailable, readingConfirmed, glossaryOpened, update],
  );

  function savePrediction(event: FormEvent) {
    event.preventDefault();
    const missing = chapterOne.prediction.fields.find((field) => !fields[field.id]?.trim());
    if (missing) {
      setFormError(`Isi kolom “${missing.label}” dulu.`);
      return;
    }
    if (!confidence) {
      setFormError("Pilih seberapa yakin kamu dengan tebakanmu.");
      return;
    }
    const draft = [
      ...chapterOne.prediction.fields.map((field) => `${field.label}: ${fields[field.id].trim()}`),
      `Tingkat keyakinan: ${confidence}`,
    ].join("\n");
    const result = predict(state, draft, choice);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError("");
    update((record) => ({ ...record, chapterOne: result.state }));
    playTone(523, 784);
    requestAnimationFrame(() => savedRef.current?.focus());
  }

  function respond(word: string, message: string, correct: boolean) {
    const teacher = characters[chapterOne.glossary[word].teacher];
    window.clearTimeout(feedbackTimer.current);
    setFeedback({ correct, message });
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 1000);
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(`${teacher.name}. ${message}`));
  }

  function choosePicture(picture: string, element: HTMLElement) {
    if (!selectedWord) {
      setAnnouncement("Pilih salah satu kartu kata terlebih dahulu.");
      (document.querySelector("[data-match-word]") as HTMLElement | null)?.focus();
      return;
    }
    const word = selectedWord;
    const result = matchPicture(state, word, picture);
    update((record) => ({ ...record, chapterOne: result.state }));
    if (result.correct) {
      setSelectedWord(null);
      const complete = result.state.matches.length === matchingKeys.length;
      let message = complete ? chapterOne.feedback.complete : chapterOne.feedback.correct;
      if (word === "b3") message += ` ${chapterOne.feedback.safety}`;
      respond(word, message, true);
      showAnswer(true);
      if (motionEnabled()) gsap.fromTo(element, { scale: 0.94 }, { scale: 1, duration: 0.32, ease: "back.out(2)", clearProps: "transform" });
    } else {
      const entry = chapterOne.glossary[word];
      respond(word, chapterOne.feedback.retry, false);
      showAnswer(false);
      pronounce({ audio: entry.audio, phrase: entry.say ?? entry.word });
      if (motionEnabled()) gsap.fromTo(element, { x: -4 }, { x: 0, ease: "elastic.out(1, 0.4)", duration: 0.35, clearProps: "transform" });
    }
  }

  const renderExamples = (line: DialogueLine) => (
    <ul className="mascot-examples" aria-label="Contoh bergambar">
      {line.examples!.map((picture) => {
        const word = chapterOne.matching[picture].word;
        return (
          <li key={picture}>
            <button
              type="button"
              className="chapter-tile"
              aria-haspopup="dialog"
              aria-label={`${chapterOne.matching[picture].label} — ${chapterOne.glossary[word].word}`}
              onClick={() => openGlossary(word)}
            >
              <Picture picture={picture} decorative />
              <span>{chapterOne.matching[picture].label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const style = {
    "--spread-art": cssUrl(storybook("green-book.png")),
    ...Object.fromEntries(chapterOne.worlds.map((_, index) => [`--world-${index + 1}`, worldUrl(index + 1)])),
    "--world-sianor": cssUrl(storybook("04-sianor.webp")),
    "--world-sibertri": cssUrl(storybook("04-sibertri.webp")),
  } as CSSProperties;

  const entry = glossaryKey ? chapterOne.glossary[glossaryKey] : null;
  const suspectLabel = chapterOne.video.suspects.find((item) => item.id === state.suspect)?.label ?? null;

  return (
    <ChapterFrame
      className="chapter-one storybook-chapter storybook-garden"
      style={style}
      eyebrow="Amati, Tebak, & Baca Fasih · Direct & Predict"
      title={chapterOne.title}
      stages={chapterOne.scenes}
      scene={state.scene}
      worldFor={worldUrl}
      stageDialogueLength={(scene) => (scene === 1 ? chapterOne.dialogue.opening.length : scene === 4 ? chapterOne.dialogue.specialists.length : 0)}
      onNavigate={onNavigate}
      finish={{ label: "Lanjut ke Bab 2", to: "/petualangan/misi/eksplorasi-bacaan" }}
      renderScene={(scene, context) => {
        switch (scene) {
          case 1:
            return (
              <Book className="storybook-opening">
                <div className="storybook-opening-guide">
                  <OpeningGuide lines={chapterOne.dialogue.opening} pose={storybook("bijak-story.png")} index={context.lineIndex} listen />
                </div>
                <figure className="storybook-opening-art">
                  <img src={asset(storybook("opening-story.webp"))} alt="Dua murid duduk bersama di paviliun taman sekolah." width={840} height={1050} />
                </figure>
              </Book>
            );
          case 2:
            return (
              <Book className="poster-layout storybook-poster">
                <div className="scene-card video-card">
                  <StarterVideo
                    suspect={state.suspect}
                    onSuspect={(id) => update((record) => ({ ...record, chapterOne: { ...record.chapterOne, suspect: id } }))}
                    onEnded={() => update((record) => ({ ...record, chapterOne: { ...record.chapterOne, videoWatched: true } }))}
                    onUnavailable={() => setVideoUnavailable(true)}
                  />
                </div>
                <div className="storybook-poster-notes video-steps">
                  <h3>Langkahmu</h3>
                  <ol>
                    <li data-done={suspectLabel || state.videoWatched ? "" : undefined}>
                      <span aria-hidden="true">1</span>
                      Tekan ▶ untuk menonton video.
                    </li>
                    <li data-done={suspectLabel ? "" : undefined}>
                      <span aria-hidden="true">2</span>
                      Video berhenti sebentar. Pilih tersangka penyebab bau.
                    </li>
                    <li data-done={state.videoWatched ? "" : undefined}>
                      <span aria-hidden="true">3</span>
                      Tonton sampai habis, lalu tekan Selanjutnya.
                    </li>
                  </ol>
                  <p className="caption" role="status">
                    {suspectLabel
                      ? `Tersangka sementaramu: ${suspectLabel}.${state.videoWatched ? " Kamu sudah menonton sampai selesai." : ""}`
                      : "Belum ada tebakan tersangka."}
                  </p>
                </div>
              </Book>
            );
          case 3:
            return (
              <Book className="prediction-layout storybook-prediction">
                <div className="prediction-observation">
                  <figure className="prediction-book" style={{ "--cover-art": cssUrl(chapterOne.reading.cover) } as CSSProperties}>
                    <figcaption>{chapterOne.reading.title}</figcaption>
                    <span className="chapter-visually-hidden">{chapterOne.reading.coverAlt}</span>
                  </figure>
                  {suspectLabel ? <p className="caption prediction-suspect">Tersangka sementaramu di video: <strong>{suspectLabel}</strong></p> : null}
                  <button type="button" className="chapter-button small" aria-haspopup="dialog" onClick={() => setPosterDialog(true)}>
                    Lihat Petunjuk dari Video
                  </button>
                </div>
                <div className="prediction-details">
                  <div className="scene-card prediction-card">
                    {state.prediction === null ? (
                      <form onSubmit={savePrediction}>
                        <p id="prediction-prompt">{chapterOne.prediction.prompt}</p>
                        {Object.keys(chapterOne.prediction.choices).length ? (
                          <fieldset>
                            <legend>Pilih tebakanmu</legend>
                            {Object.entries(chapterOne.prediction.choices).map(([key, text]) => (
                              <label key={key} className="prediction-option">
                                <input type="radio" name="choice" value={key} checked={choice === key} onChange={() => setChoice(key)} /> {text}
                              </label>
                            ))}
                          </fieldset>
                        ) : null}
                        {chapterOne.prediction.allowText ? (
                          <div className="prediction-fields">
                            {chapterOne.prediction.fields.map((field) => (
                              <label key={field.id} className="prediction-field">
                                <span>{field.label}</span>
                                <textarea
                                  name={field.id}
                                  rows={2}
                                  maxLength={250}
                                  placeholder={field.placeholder}
                                  aria-describedby="prediction-prompt"
                                  value={fields[field.id] ?? ""}
                                  onChange={(event) => setFields({ ...fields, [field.id]: event.target.value })}
                                />
                              </label>
                            ))}
                            <fieldset className="prediction-confidence">
                              <legend>Seberapa yakin kamu?</legend>
                              {chapterOne.prediction.confidence.map((level) => (
                                <label key={level}>
                                  <input type="radio" name="confidence" value={level} checked={confidence === level} onChange={() => setConfidence(level)} /> {level}
                                </label>
                              ))}
                            </fieldset>
                          </div>
                        ) : null}
                        {formError ? <p className="chapter-notice" role="alert">{formError}</p> : null}
                        <button type="submit" className="chapter-button primary">Simpan Tebakanku</button>
                      </form>
                    ) : (
                      <div ref={savedRef} tabIndex={-1}>
                        <strong>✓ Tebakan awalmu tersimpan</strong>
                        <p data-original-prediction="">{state.prediction}</p>
                        <small>BIJAK akan mengajakmu membandingkan tebakan ini dengan bacaan di Bab 2.</small>
                      </div>
                    )}
                  </div>
                </div>
              </Book>
            );
          case 4:
            return (
              <Book className="storybook-specialists specialist-stage">
                <Dialogue
                  lines={chapterOne.dialogue.specialists}
                  stage
                  poses={{ sigani: storybook("sigani-story.png") }}
                  index={context.lineIndex}
                  onIndexChange={context.setLineIndex}
                  active={context.active}
                  renderExamples={renderExamples}
                />
              </Book>
            );
          case 5:
            return (
              <div className="chapter-split reading-layout">
                <article className="scene-card reading-book storybook-reading">
                  <div className="storybook-reading-page">
                    <header className="book-title">
                      <div>
                        {chapterOne.status === "draft" ? <span className="draft-label">Draf bacaan</span> : null}
                        <h3>{chapterOne.reading.title}</h3>
                      </div>
                    </header>
                    <ReadingControls text={readingText} />
                    <ReadingPage paragraphs={pages.left} onGlossary={openGlossary} />
                  </div>
                  <div className="storybook-reading-page">
                    <ReadingPage paragraphs={pages.right} onGlossary={openGlossary} />
                    <div className="storybook-reading-foot">
                      <label className="reading-confirm">
                        <input type="checkbox" checked={readingConfirmed || state.unlockedScene > 5} onChange={(event) => setReadingConfirmed(event.target.checked)} /> Saya sudah selesai membaca.
                      </label>
                      <img src={asset(storybook("reading-ornament.png"))} alt="" loading="lazy" />
                    </div>
                  </div>
                </article>
                <aside className="reading-aside">
                  <OpeningGuide className="is-compact" lines={chapterOne.dialogue.reading} index={0} />
                  <div className="scene-card pronunciation">
                  <h3>Dengar dan Tirukan</h3>
                  <p>Ketuk satu kata, dengarkan, lalu tirukan. Perhatikan suku kata yang dipisahkan tanda hubung.</p>
                  <div className="pronunciation-groups">
                    {chapterOne.reading.practice.map((group) => (
                      <details key={group.title} name="chapter-pronunciation">
                        <summary>{group.title}</summary>
                        <p>{group.explanation}</p>
                        <div className="chapter-actions">
                          {group.words.map((example) => (
                            <button
                              key={example.say}
                              type="button"
                              className="chapter-button small"
                              aria-label={`Dengarkan kata ${example.say}`}
                              onClick={() => pronounce({ audio: example.audio, phrase: example.say, status: setPracticeStatus })}
                            >
                              {example.text}
                            </button>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                  <p className="caption" aria-live="polite">{practiceStatus}</p>
                  </div>
                </aside>
              </div>
            );
          case 6:
            return (
              <div className="chapter-split glossary-layout">
                <div className="glossary-tiles storybook-activity">
                  {Object.entries(chapterOne.glossary).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      className="chapter-tile"
                      aria-haspopup="dialog"
                      onClick={() => {
                        setGlossaryOpened(true);
                        openGlossary(key);
                      }}
                    >
                      <GlossaryPicture entry={item} decorative />
                      <span className="glossary-label">{item.word}</span>
                    </button>
                  ))}
                </div>
                <Dialogue lines={chapterOne.dialogue.glossary} aboveFrame active={context.active} />
              </div>
            );
          case 7: {
            const complete = state.matches.length === matchingKeys.length;
            return (
              <div className="chapter-split matching-layout">
                <div className="scene-card matching-board storybook-activity">
                  <div className="match-meter">
                    <p role="status">
                      {state.matches.length} dari {matchingKeys.length} gambar cocok
                    </p>
                  </div>
                  <div className="match-words" role="group" aria-label="Kartu kata">
                    {matchingWords.map((word) => (
                      <button
                        key={word}
                        type="button"
                        className="chapter-button"
                        data-match-word={word}
                        aria-pressed={selectedWord === word}
                        disabled={complete}
                        onClick={() => {
                          setSelectedWord(selectedWord === word ? null : word);
                          playTone();
                        }}
                      >
                        {chapterOne.glossary[word].word}
                      </button>
                    ))}
                  </div>
                  <div className="match-pictures" role="group" aria-label="Kartu gambar">
                    {pictureOrder.map((picture) => {
                      const matched = state.matches.includes(picture);
                      return (
                        <button
                          key={picture}
                          type="button"
                          className={`chapter-tile${matched ? " is-matched" : ""}`}
                          disabled={matched}
                          onClick={(event) => choosePicture(picture, event.currentTarget)}
                        >
                          <Picture picture={picture} decorative />
                          <span className="match-picture-label">{chapterOne.matching[picture].label}</span>
                          <span className="match-check" aria-hidden="true" hidden={!matched}>✓</span>
                          <span className="chapter-visually-hidden" hidden={!matched}>Sudah dipasangkan</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="matching-guide">
                  <Dialogue lines={chapterOne.dialogue.matching} aboveFrame active={context.active} />
                  <p className="chapter-visually-hidden" role="status" aria-atomic="true">{announcement}</p>
                </div>
              </div>
            );
          }
          default:
            return (
              <Book className="finish-layout storybook-finish">
                <div className="finish-results">
                  <div className="confetti" aria-hidden="true">
                    {Array.from({ length: 15 }, (_, piece) => <i key={piece} style={{ "--piece": piece } as CSSProperties} />)}
                  </div>
                  <img className="finish-badge" src={asset(storybook("lencana-penjelajah.png"))} width={546} height={660} alt="" loading="lazy" />
                  <div className="finish-copy">
                    <h3>Lencana Penjelajah Bacaan</h3>
                    <p>
                      {state.matches.length} dari {matchingKeys.length} gambar berhasil dipasangkan.
                    </p>
                    <p className="caption">
                      {state.videoWatched ? "Video pemantik sudah ditonton sampai selesai." : "Misi selesai. Video pemantik masih bisa ditonton di tahap 2."}
                    </p>
                  </div>
                </div>
              </Book>
            );
        }
      }}
    >
      <div className="match-feedback" data-result={feedback ? (feedback.correct ? "correct" : "retry") : undefined} aria-hidden="true" hidden={!feedback}>
        <strong>{feedback?.correct ? "✓ Benar!" : "Belum tepat"}</strong>
        <p>{feedback?.message}</p>
      </div>

      <GameDialog open={posterDialog} onClose={() => setPosterDialog(false)} className="game-dialog chapter-dialog poster-dialog" labelledBy="prediction-poster-title">
        <h2 id="prediction-poster-title">Petunjuk dari Video</h2>
        <img src={asset(chapterOne.video.clue)} alt={chapterOne.video.clueAlt} loading="lazy" />
        <form method="dialog">
          <button className="chapter-button">Tutup</button>
        </form>
      </GameDialog>

      <GameDialog open={entry !== null} onClose={() => setGlossaryKey(null)} className="game-dialog chapter-dialog glossary-dialog" labelledBy="glossary-word">
        {entry ? (
          <>
            <div className="glossary-detail">
              <GlossaryPicture entry={entry} />
              <div>
                <p className="glossary-teacher">
                  <img src={asset(characters[entry.teacher].portrait)} alt="" loading="lazy" />
                  <strong>{characters[entry.teacher].name}</strong>
                </p>
                <h2 id="glossary-word">{entry.word}</h2>
              </div>
            </div>
            <p>{entry.definition}</p>
            <blockquote>{entry.example}</blockquote>
            <button type="button" className="chapter-button small" onClick={() => pronounce({ audio: entry.audio, phrase: entry.say ?? entry.word, status: setGlossaryStatus })}>
              Dengarkan dan Tirukan
            </button>
            <p className="caption" aria-live="polite">{glossaryStatus}</p>
            <form method="dialog">
              <button className="game-button">Tutup Glosarium</button>
            </form>
          </>
        ) : null}
      </GameDialog>
    </ChapterFrame>
  );
}
