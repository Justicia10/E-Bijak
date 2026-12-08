import { useEffect, useState } from "react";
import { onAnswer, type AnswerEvent } from "../lib/answerFeedback";

/** Pop-up singkat ✓ atau ✗ setelah siswa menjawab. Tidak menghalangi klik dan hilang sendiri. */
export function AnswerBurst() {
  const [event, setEvent] = useState<AnswerEvent | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const stop = onAnswer((next) => {
      window.clearTimeout(timer);
      setEvent(next);
      timer = window.setTimeout(() => setEvent(null), 1200);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <p className="answer-live chapter-visually-hidden" aria-live="assertive">
        {event ? (event.correct ? "Benar! Yeay!" : "Belum tepat. Coba lagi.") : ""}
      </p>
      {event ? (
        <div key={event.id} className={`answer-burst ${event.correct ? "is-correct" : "is-wrong"}`} aria-hidden="true">
          <div className="answer-burst-card">
            <span className="answer-burst-mark">{event.correct ? "✓" : "✗"}</span>
            <strong>{event.correct ? "Yeay!" : "Tetot!"}</strong>
          </div>
        </div>
      ) : null}
    </>
  );
}
