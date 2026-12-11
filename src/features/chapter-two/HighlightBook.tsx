import { useMemo, type KeyboardEvent, type RefObject } from "react";
import { chapterTwo, type StorySegment } from "../../data/chapterTwo";
import { BookPageFoot } from "./BookPageFoot";
import { useBookPages } from "./useBookPages";

interface Word {
  paragraph: string;
  sentence: string;
  text: string;
  /** Kata pertama paragraf: nomor paragraf dicetak di depannya. */
  first: boolean;
}

interface HighlightBookProps {
  segments: StorySegment[];
  marks: Record<string, string>;
  feedback: Record<string, string>;
  onSentence: (id: string) => void;
}

/** Mengelompokkan butir berurutan yang kuncinya sama (paragraf, lalu kalimat). */
function groupBy<T>(items: T[], key: (item: T) => string, offset: number) {
  const groups: { key: string; start: number; items: T[] }[] = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last && last.key === key(item)) last.items.push(item);
    else groups.push({ key: key(item), start: index + offset, items: [item] });
  });
  return groups;
}

function SentenceParagraphs({
  words,
  offset = 0,
  marks,
  feedback,
  onSentence,
}: {
  words: Word[];
  offset?: number;
  marks?: Record<string, string>;
  feedback?: Record<string, string>;
  onSentence?: (id: string) => void;
}) {
  return (
    <>
      {groupBy(words, (word) => word.paragraph, offset).map((paragraph) => (
        <p key={paragraph.key + paragraph.start}>
          <span className="library-paragraph-number">{paragraph.items[0].first ? `${paragraph.key.replace(/^p/, "")}.` : ""}</span>
          <span>
            {groupBy(paragraph.items, (word) => word.sentence, paragraph.start).map((sentence) => (
              <span key={sentence.key + sentence.start}>
                <span
                  className="highlight-sentence"
                  data-sentence={sentence.key}
                  data-mark={marks?.[sentence.key] ?? ""}
                  data-feedback={feedback?.[sentence.key]}
                  {...(onSentence
                    ? {
                        role: "button",
                        tabIndex: 0,
                        "aria-pressed": Boolean(marks?.[sentence.key]),
                        onClick: () => onSentence(sentence.key),
                        onKeyDown: (event: KeyboardEvent<HTMLSpanElement>) => {
                          if (event.key !== "Enter" && event.key !== " ") return;
                          event.preventDefault();
                          onSentence(sentence.key);
                        },
                      }
                    : {})}
                >
                  {sentence.items.map((word, index) => (
                    <span key={index} data-flow-index={sentence.start + index}>
                      {index ? " " : ""}
                      {word.text}
                    </span>
                  ))}
                </span>{" "}
              </span>
            ))}
          </span>
        </p>
      ))}
    </>
  );
}

/**
 * Kalimat ditulis sebagai teks yang bisa diketuk (bukan <button>), supaya kalimat mengalir dalam satu
 * baris seperti bacaan biasa; tombol selalu berbentuk kotak dan memaksa kalimat pindah baris.
 * Halaman boleh berganti di tengah kalimat; kedua bagiannya menandai kalimat yang sama.
 *
 * Bacaan Stabilo Digital dalam bentuk buku: kalimat dibagi ke halaman-halaman dan dibaca dengan
 * tombol "Balik halaman", bukan kotak kecil yang harus digulir.
 */
export function HighlightBook({ segments, marks, feedback, onSentence }: HighlightBookProps) {
  const words = useMemo<Word[]>(
    () =>
      segments.flatMap((segment) =>
        Object.entries(segment.paragraphs).flatMap(([paragraph, items]) =>
          Object.entries(items).flatMap(([sentence, text], sentenceIndex) =>
            text
              .split(/\s+/)
              .filter(Boolean)
              .map((word, wordIndex) => ({ paragraph, sentence, text: word, first: sentenceIndex === 0 && wordIndex === 0 })),
          ),
        ),
      ),
    [segments],
  );
  const { refs, layout, measureKey, spread, setSpread, spreadCount } = useBookPages({
    count: words.length,
    deps: [words],
  });
  const leftIndex = spread * 2;
  const rightIndex = leftIndex + 1;

  const page = (index: number) => {
    const range = layout.pages[index];
    if (!range || range[1] <= range[0]) return null;
    return (
      <div className="library-passage library-highlight-passage" aria-label="Bacaan untuk ditandai">
        <SentenceParagraphs words={words.slice(range[0], range[1])} offset={range[0]} marks={marks} feedback={feedback} onSentence={onSentence} />
      </div>
    );
  };

  return (
    <div ref={refs.book as RefObject<HTMLDivElement>} className="library-board library-book storybook-activity library-spread highlight-spread">
      <div className="library-page" ref={refs.leftPage}>
        <h3 className="chapter-visually-hidden">{chapterTwo.readingTitle}</h3>
        {page(leftIndex)}
      </div>
      <div className="library-page" ref={refs.rightPage}>
        {page(rightIndex)}
      </div>
      {spreadCount > 1 ? <BookPageFoot side="left" pageNumber={leftIndex + 1} onTurn={spread > 0 ? () => setSpread(spread - 1) : undefined} /> : null}
      {spreadCount > 1 ? (
        <BookPageFoot
          side="right"
          pageNumber={rightIndex < layout.pages.length ? rightIndex + 1 : undefined}
          onTurn={spread < spreadCount - 1 ? () => setSpread(spread + 1) : undefined}
        />
      ) : null}
      <div className="story-measure" aria-hidden="true" key={measureKey}>
        <div className="library-passage library-highlight-passage" ref={refs.measurer}>
          <SentenceParagraphs words={words} />
        </div>
      </div>
      <span className="chapter-visually-hidden" role="status">
        {spreadCount > 1 ? `Halaman ${leftIndex + 1} dari ${layout.pages.length}.` : ""}
      </span>
    </div>
  );
}
