import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GameDialog } from "../../components/GameDialog";
import { quiz } from "../../data/quiz";
import { asset, cssUrl } from "../../lib/asset";
import { leaveScene, playRetry, playTone } from "../../lib/scene";
import { passed, resetQuiz, submitQuiz, topicsToReview, unanswered } from "../../state/quizLogic";
import { useSession } from "../../state/SessionContext";

const letters = ["A", "B", "C", "D"];
const backdrop = "assets/chapter-1/environment/gazebo.webp";

// Bab 4 — Kuis Evaluasi (L-07) dan pesan semangat bila skor di bawah 75 (L-09).
export function QuizPage() {
  const { student, update } = useSession();
  const navigate = useNavigate();
  const state = student!.quiz;
  const [index, setIndex] = useState(() => Math.max(0, Math.min(quiz.questions.length - 1, unanswered(state.answers)[0] ?? 0)));
  const [warning, setWarning] = useState("");
  const [retryOpen, setRetryOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const question = quiz.questions[index];
  const answeredCount = quiz.questions.length - unanswered(state.answers).length;

  useEffect(() => {
    document.title = "Bab 4 — Kuis Evaluasi | E-BIJAK";
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [index]);

  function answer(optionId: string) {
    playTone();
    setWarning("");
    update((record) => ({ ...record, quiz: { ...record.quiz, answers: { ...record.quiz.answers, [question.id]: optionId } } }));
  }

  function submit() {
    const missing = unanswered(state.answers);
    if (missing.length) {
      setWarning(`Masih ada ${missing.length} soal yang belum dijawab: soal ${missing.map((item) => item + 1).join(", ")}.`);
      setIndex(missing[0]);
      playRetry();
      return;
    }
    const next = submitQuiz(state);
    update((record) => ({ ...record, quiz: next }));
    if (passed(next.score)) {
      playTone(659, 880);
      leaveScene(() => navigate("/petualangan/refleksi"));
    } else {
      playRetry();
      setRetryOpen(true);
    }
  }

  function retryQuiz() {
    update((record) => ({ ...record, quiz: resetQuiz(record.quiz) }));
    setIndex(0);
    setWarning("");
    setRetryOpen(false);
  }

  const review = state.score !== null && !passed(state.score) ? topicsToReview(state.answers) : [];

  return (
    <main className="mission-scene quiz-scene" style={{ "--info-art": cssUrl(backdrop) } as CSSProperties} aria-labelledby="quiz-title">
      <img className="mission-backdrop" src={asset(backdrop)} alt="" />
      <section className="mission-panel quiz-panel">
        <header className="quiz-head">
          <div>
            <p className="mission-eyebrow">Bab 4 · Evaluasi &amp; Refleksi</p>
            <h1 id="quiz-title">Kuis Petualangan</h1>
          </div>
          <Link className="guide-button quiz-map-link" to="/petualangan" onClick={() => playTone(523, 392)}>
            ‹ Peta
          </Link>
        </header>

        {passed(state.bestScore) ? (
          <p className="info-note">
            Kamu sudah lulus kuis dengan skor {state.bestScore}. <Link to="/petualangan/refleksi">Buka Jurnal Aku Anak BIJAK</Link>
          </p>
        ) : null}

        <div className="quiz-progress" aria-label={`${answeredCount} dari ${quiz.questions.length} soal dijawab`}>
          <div className="quiz-progress-bar">
            <span style={{ width: `${(answeredCount / quiz.questions.length) * 100}%` }} />
          </div>
          <ol className="quiz-dots">
            {quiz.questions.map((item, itemIndex) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={`Soal ${itemIndex + 1}${state.answers[item.id] ? ", sudah dijawab" : ", belum dijawab"}`}
                  aria-current={itemIndex === index ? "step" : undefined}
                  data-answered={state.answers[item.id] ? "" : undefined}
                  onClick={() => {
                    playTone();
                    setIndex(itemIndex);
                  }}
                >
                  {itemIndex + 1}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <article className="quiz-card" aria-live="polite">
          <p className="quiz-meta">
            Soal {index + 1} dari {quiz.questions.length} · {question.type === "benar-salah" ? "Benar atau Salah" : "Pilihan Ganda"}
          </p>
          <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
          <div className={`quiz-options${question.type === "benar-salah" ? " is-true-false" : ""}`} role="radiogroup" aria-label="Pilihan jawaban">
            {question.options.map((option, optionIndex) => {
              const selected = state.answers[question.id] === option.id;
              return (
                <button key={option.id} type="button" role="radio" aria-checked={selected} className="quiz-option" onClick={() => answer(option.id)}>
                  <span className="quiz-letter" aria-hidden="true">
                    {question.type === "benar-salah" ? (option.id === "benar" ? "✓" : "✗") : letters[optionIndex]}
                  </span>
                  {option.text}
                </button>
              );
            })}
          </div>
        </article>

        <p className="quiz-warning" role="alert">{warning}</p>

        <nav className="quiz-nav" aria-label="Navigasi soal">
          <button type="button" className="chapter-button" disabled={index === 0} onClick={() => { playTone(); setIndex(index - 1); }}>
            ‹ Sebelumnya
          </button>
          {index < quiz.questions.length - 1 ? (
            <button type="button" className="chapter-button primary" onClick={() => { playTone(); setIndex(index + 1); }}>
              Selanjutnya ›
            </button>
          ) : (
            <button type="button" className="chapter-button primary" onClick={submit}>
              Lihat Hasil
            </button>
          )}
        </nav>
      </section>

      <GameDialog open={retryOpen} onClose={() => setRetryOpen(false)} className="game-dialog quiz-retry" labelledBy="quiz-retry-title" describedBy="quiz-retry-text">
        <img className="quiz-retry-art" src={asset("assets/chapter-1/characters/bijak-peek.png")} alt="" />
        <h2 id="quiz-retry-title">Jangan Menyerah!</h2>
        <p id="quiz-retry-text">
          Skormu <strong>{state.score}</strong>. Kamu butuh skor {quiz.passingScore} untuk membuka Jurnal Aku Anak BIJAK. Coba baca lagi materinya, lalu ulangi kuis.
        </p>
        {review.length ? (
          <div className="quiz-review">
            <strong>Bagian yang bisa kamu baca lagi:</strong>
            <ul>
              {review.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="chapter-actions">
          <button type="button" className="chapter-button" onClick={() => { setRetryOpen(false); leaveScene(() => navigate("/petualangan")); }}>
            Ulangi Materi
          </button>
          <button type="button" className="chapter-button primary" onClick={retryQuiz}>
            Ulangi Kuis
          </button>
        </div>
      </GameDialog>
    </main>
  );
}
