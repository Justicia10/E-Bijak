import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { chapterTwo, type StorySegment } from "../../data/chapterTwo";
import { asset } from "../../lib/asset";
import { BookPageFoot } from "./BookPageFoot";
import { desktopBookQuery, useBookPages } from "./useBookPages";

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
}

interface Word {
  paragraph: string;
  text: string;
}

/** Menyusun kata kembali menjadi paragraf. Halaman boleh berganti di tengah kalimat, seperti buku cetak. */
function WordParagraphs({ words, offset = 0 }: { words: Word[]; offset?: number }) {
  const groups: { paragraph: string; start: number; items: Word[] }[] = [];
  words.forEach((word, index) => {
    const last = groups[groups.length - 1];
    if (last && last.paragraph === word.paragraph) last.items.push(word);
    else groups.push({ paragraph: word.paragraph, start: index + offset, items: [word] });
  });
  return (
    <>
      {groups.map((group) => (
        <p key={group.paragraph + group.start}>
          {group.items.map((word, index) => (
            <span key={index} data-flow-index={group.start + index}>
              {word.text}{" "}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

/**
 * Satu cerita Bab 2 dalam bentuk buku. Di layar lebar, kata dibagi otomatis ke halaman-halaman buku
 * sesuai ukuran layar, dan siswa membalik halaman dengan tombol "Balik halaman" seperti buku sungguhan.
 * Jeda Prediksi Lanjutan ada di halaman terakhir. Di HP semua teks tampil berurutan ke bawah.
 */
export function StoryPage({ number, answer, readingComplete, onSave }: StoryPageProps) {
  const segment = chapterTwo.segments[number];
  const isFinal = number === chapterTwo.segmentCount;
  const [draft, setDraft] = useState(answer);
  const [status, setStatus] = useState(answer ? "Tebakan tersimpan." : "");
  const words = useMemo<Word[]>(
    () =>
      Object.entries(segment.paragraphs).flatMap(([paragraph, items]) =>
        Object.values(items).join(" ").split(/\s+/).filter(Boolean).map((text) => ({ paragraph, text })),
      ),
    [segment],
  );
  const formMeasure = useRef<HTMLDivElement>(null);
  const { refs, layout, measured, measureKey, spread, setSpread, spreadCount } = useBookPages({
    count: words.length,
    lastReserve: () => (isFinal ? 0 : (formMeasure.current?.offsetHeight ?? 150) + 14),
    deps: [words, isFinal],
  });
  const [artHidden, setArtHidden] = useState(false);
  const art = useRef<HTMLImageElement>(null);

  useEffect(() => setArtHidden(false), [layout]);

  // Gambar cerita hanya tampil bila masih cukup ruang (dicek setelah gambar termuat).
  const checkArt = () => {
    const image = art.current;
    if (!measured || !image || !image.complete || !window.matchMedia?.(desktopBookQuery).matches) return;
    const box = image.getBoundingClientRect();
    // Tahap yang sedang tersembunyi tidak punya ukuran: jangan dianggap kekecilan.
    if (box.width > 0 && box.height < 84) setArtHidden(true);
  };
  useLayoutEffect(() => {
    if (!artHidden) checkArt();
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = onSave(draft);
    setStatus(error ?? "Tebakan tersimpan.");
  }

  function turn(next: number) {
    setArtHidden(false);
    setSpread(next);
  }

  const leftIndex = spread * 2;
  const rightIndex = leftIndex + 1;

  const answerId = useId();
  const formRange = layout.pages[layout.formPage];
  // Jeda Prediksi yang tidak muat di halaman teks terakhir mendapat satu lembar sendiri:
  // pertanyaan di halaman kiri, tempat menulis di halaman kanan.
  const formOwnsSpread = !isFinal && layout.pages.length > 1 && formRange[1] === formRange[0];
  const lastTextPage = layout.pages.reduce((found, pageRange, pageIndex) => (pageRange[1] > pageRange[0] ? pageIndex : found), 0);
  // Gambar cerita: di halaman kosong bila ada (satu halaman penuh), selain itu di sisa ruang halaman terakhir.
  const emptyRightPage = layout.pages.length > 1 && layout.formPage % 2 === 0 && layout.formPage === layout.pages.length - 1;
  const artPage = formOwnsSpread
    ? layout.formPage - 1 > lastTextPage
      ? layout.formPage - 1
      : lastTextPage
    : emptyRightPage
      ? layout.formPage + 1
      : layout.formPage;
  const fillerArt = artPage > lastTextPage && artPage !== layout.formPage;

  const question = (
    <strong>
      <span className="checkpoint-tag">Jeda Prediksi</span> {segment.checkpoint}
    </strong>
  );
  const answerControls = (rows: number) => (
    <>
      <textarea id={answerId} name="answer" rows={rows} maxLength={800} required value={draft} placeholder="Tulis tebakanmu di sini…" onChange={(event) => setDraft(event.target.value)} />
      <div className="chapter-actions">
        <button type="submit" className="chapter-button small primary">Simpan Tebakan</button>
        <span role="status">{status}</span>
      </div>
    </>
  );
  const form = isFinal ? null : (
    <form className="library-checkpoint" onSubmit={submit}>
      <label>
        {question}
        {answerControls(2)}
      </label>
    </form>
  );

  /** Isi satu halaman: teks, lalu gambar & Jeda Prediksi bila ini halaman terakhir. */
  const pageBody = (index: number) => {
    if (formOwnsSpread && index === layout.formPage) {
      return (
        <label className="story-form-question" htmlFor={answerId}>
          {question}
          <span className="story-form-tip">Tulis jawabanmu di halaman sebelah ›</span>
        </label>
      );
    }
    if (formOwnsSpread && index === layout.formPage + 1) {
      return (
        <form className="library-checkpoint story-form-answer" onSubmit={submit}>
          {answerControls(5)}
        </form>
      );
    }
    const range = layout.pages[index];
    const items = range ? words.slice(range[0], range[1]) : [];
    const isFormPage = !formOwnsSpread && index === layout.formPage;
    const showArt = index === artPage && !artHidden;
    return (
      <>
        {items.length ? (
          <div className={`library-passage${index === 0 ? "" : " story-continued"}`}>
            <WordParagraphs words={items} offset={range[0]} />
          </div>
        ) : null}
        {showArt ? <img ref={art} onLoad={checkArt} className={`library-story-art${fillerArt ? " is-full-page" : ""}`} src={asset(segment.art)} alt={segment.artAlt} /> : null}
        {(isFormPage || (formOwnsSpread && index === artPage)) && segment.audio ? <audio controls preload="none" aria-label="Narasi bagian cerita" src={asset(segment.audio)} /> : null}
        {isFormPage ? form : null}
      </>
    );
  };

  return (
    <article
      ref={refs.book}
      className={`library-board library-book storybook-activity library-spread story-spread${isFinal ? " is-final" : ""}`}
      data-book-page=""
    >
      <div className={`library-page story-text-page${leftIndex === layout.formPage && !formOwnsSpread && !isFinal ? " is-form-page" : ""}`} ref={refs.leftPage}>
        {spread === 0 ? (
          <header className="library-book-head" data-page-head="">
            <small className="library-segment-label">Segmen {number}</small>
            <h3 tabIndex={-1}>{segment.title}</h3>
          </header>
        ) : null}
        {pageBody(leftIndex)}
      </div>
      <div className={`library-page story-task-page${rightIndex === layout.formPage && !formOwnsSpread && !isFinal ? " is-form-page" : ""}`} ref={refs.rightPage}>
        {pageBody(rightIndex)}
      </div>
      {spreadCount > 1 ? <BookPageFoot side="left" pageNumber={leftIndex + 1} onTurn={spread > 0 ? () => turn(spread - 1) : undefined} /> : null}
      {spreadCount > 1 ? (
        <BookPageFoot
          side="right"
          pageNumber={rightIndex < layout.pages.length ? rightIndex + 1 : undefined}
          onTurn={spread < spreadCount - 1 ? () => turn(spread + 1) : undefined}
        />
      ) : null}
      {/* Pengukur tersembunyi untuk membagi kata ke halaman. */}
      <div className="story-measure" aria-hidden="true" key={measureKey}>
        <div className="library-passage story-continued" ref={refs.measurer}>
          <WordParagraphs words={words} />
        </div>
        {isFinal ? null : (
          <div ref={formMeasure} className="library-checkpoint">
            <strong><span className="checkpoint-tag">Jeda Prediksi</span> {segment.checkpoint}</strong>
            <textarea rows={2} tabIndex={-1} readOnly />
            <div className="chapter-actions"><span className="chapter-button small">Simpan Tebakan</span></div>
          </div>
        )}
      </div>
      <span className="chapter-visually-hidden" role="status">
        {spreadCount > 1 ? `Halaman ${leftIndex + 1} dari ${layout.pages.length}. ` : ""}
        {isFinal ? (readingComplete ? "Bacaan selesai. Ingat petunjuk yang kamu temukan." : "Setelah membaca, ingat kembali tebakanmu. Mana yang didukung cerita?") : ""}
      </span>
    </article>
  );
}
