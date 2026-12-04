import { useState, type FormEvent } from "react";
import { chapterTwo, type StorySegment } from "../../data/chapterTwo";
import { asset } from "../../lib/asset";

/** Paragraf cerita. Pada mode interaktif tiap kalimat menjadi tombol untuk Stabilo Digital. */
export function Paragraphs({
  segments,
  interactive = false,
  marks,
  feedback,
  onSentence,
}: {
  segments: StorySegment[];
  interactive?: boolean;
  marks?: Record<string, string>;
  feedback?: Record<string, string>;
  onSentence?: (id: string, element: HTMLElement) => void;
}) {
  return (
    <>
      {segments.flatMap((segment) =>
        Object.entries(segment.paragraphs).map(([key, sentences]) => (
          <p key={key}>
            {interactive ? (
              <>
                <span className="library-paragraph-number">{key.replace(/^p/, "")}.</span>
                <span>
                  {Object.entries(sentences).map(([id, text]) => (
                    <span key={id}>
                      <button
                        type="button"
                        data-sentence={id}
                        data-mark={marks?.[id] ?? ""}
                        data-feedback={feedback?.[id]}
                        aria-pressed={Boolean(marks?.[id])}
                        onClick={(event) => onSentence?.(id, event.currentTarget)}
                      >
                        {text}
                      </button>{" "}
                    </span>
                  ))}
                </span>
              </>
            ) : (
              Object.entries(sentences).map(([id, text]) => <span key={id}>{text} </span>)
            )}
          </p>
        )),
      )}
    </>
  );
}

interface StoryPageProps {
  number: number;
  answer: string;
  readingComplete: boolean;
  onSave: (answer: string) => string | null;
  onBack?: () => void;
}

/** Satu halaman buku cerita Bab 2: gambar, bacaan, dan jeda prediksi lanjutan. */
export function StoryPage({ number, answer, readingComplete, onSave, onBack }: StoryPageProps) {
  const segment = chapterTwo.segments[number];
  const isFinal = number === chapterTwo.segmentCount;
  const [draft, setDraft] = useState(answer);
  const [status, setStatus] = useState(answer ? "Tebakan tersimpan." : "");

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = onSave(draft);
    setStatus(error ?? "Tebakan tersimpan.");
  }

  return (
    <article className="library-board library-book storybook-activity library-spread" data-book-page="">
      <div className="library-page">
        <header className="library-book-head">
          <small className="chapter-visually-hidden">
            Bagian {number} dari {chapterTwo.segmentCount}
          </small>
          <h3 tabIndex={-1}>{segment.title}</h3>
        </header>
        <img className="library-story-art" src={asset(`assets/chapter-2/story/${segment.art}.webp`)} alt="" />
        {segment.audio ? <audio controls preload="none" aria-label="Narasi bagian cerita" src={asset(segment.audio)} /> : null}
      </div>
      <div className="library-page">
        <div className="library-passage">
          <Paragraphs segments={[segment]} />
        </div>
        {isFinal ? null : (
          <form className="library-checkpoint" onSubmit={submit}>
            <label>
              <strong>{segment.checkpoint}</strong>
              <textarea name="answer" rows={2} maxLength={800} required value={draft} onChange={(event) => setDraft(event.target.value)} />
            </label>
            <div className="chapter-actions">
              <button type="submit" className="chapter-button small primary">Simpan Tebakan</button>
              <span role="status">{status}</span>
            </div>
          </form>
        )}
        <div className="chapter-actions library-segment-nav">
          {onBack && number >= 3 ? (
            <button type="button" className="chapter-button small" onClick={onBack}>‹ Bagian Sebelumnya</button>
          ) : null}
          <span className="chapter-visually-hidden" role="status">
            {isFinal ? (readingComplete ? "Bacaan selesai. Ingat petunjuk yang kamu temukan." : "Setelah membaca, ingat kembali tebakanmu. Mana yang didukung cerita?") : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
