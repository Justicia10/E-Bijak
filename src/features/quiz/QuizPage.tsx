import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GameDialog } from "../../components/GameDialog";
import { objectImage } from "../../data/chapterOne";
import { quiz } from "../../data/quiz";
import { usePreferences } from "../../hooks/usePreferences";
import { showAnswer } from "../../lib/answerFeedback";
import { asset, cssUrl } from "../../lib/asset";
import { leaveScene, playDrumrollChime, playRetry, playTone } from "../../lib/scene";
import { ListenButton } from "../../components/ListenButton";
import { indonesianVoice, onVoicesChanged, speak, stopVoice } from "../../lib/speech";
import { passed, resetQuiz, retryWrong, submitQuiz, topicsToReview, unanswered, wrongIndexes } from "../../state/quizLogic";
import { useSession } from "../../state/SessionContext";

const letters = ["A", "B", "C", "D"];
const backdrop = "assets/chapter-1/environment/gazebo.webp";

// Bab 4 — Kuis Evaluasi (L-07) dan pesan semangat bila skor di bawah 75 (L-09).
// Setiap soal punya petunjuk dan tombol dengarkan. Bila belum lulus, siswa cukup memperbaiki soal yang keliru.
export function QuizPage() {
  const { student, update } = useSession();
  const navigate = useNavigate();
  const preferences = usePreferences();
  const state = student!.quiz;
  const locked = new Set(state.locked);
  const fixing = locked.size > 0 && state.score === null;
  const firstOpen = () => quiz.questions.findIndex((question) => !locked.has(question.id) && !state.answers[question.id]);
  const [index, setIndex] = useState(() => Math.max(0, firstOpen()));
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [warning, setWarning] = useState("");
  const [retryOpen, setRetryOpen] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [voiceReady, setVoiceReady] = useState(() => Boolean(indonesianVoice()));
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const question = quiz.questions[index];
  const answeredCount = quiz.questions.length - unanswered(state.answers).length;
  const isLocked = locked.has(question.id);
  // Jawaban pertama langsung diperiksa (✓ atau ✗) dan tidak bisa diganti. Soal yang keliru diperbaiki setelah melihat hasil.
  const chosen = state.answers[question.id];
  const answered = Boolean(chosen);
  const chosenCorrect = chosen === question.answer;
  // Saat memperbaiki, petunjuk soal yang keliru langsung dibuka.
  const hintShown = !answered && (hintsOpen[question.id] ?? fixing);

  useEffect(() => {
    document.title = "Bab 4 — Kuis Evaluasi | E-BIJAK";
    return onVoicesChanged(() => setVoiceReady(Boolean(indonesianVoice())));
  }, []);

  useEffect(() => {
    stopVoice();
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [index]);

  function go(next: number) {
    playTone();
    setIndex(next);
  }

  function answer(optionId: string) {
    if (isLocked || answered) return;
    setWarning("");
    stopVoice();
    showAnswer(optionId === question.answer);
    update((record) => ({ ...record, quiz: { ...record.quiz, answers: { ...record.quiz.answers, [question.id]: optionId } } }));
  }

  function listen() {
    const options = question.options.map((option, optionIndex) =>
      question.type === "benar-salah" ? option.text : `${letters[optionIndex]}, ${option.text}`,
    );
    speak(`${question.prompt} ${options.join(". ")}.`, { rate: 0.9 });
  }

  function submit() {
    const missing = unanswered(state.answers);
    if (missing.length) {
      setWarning(`Masih ada soal yang belum dijawab: nomor ${missing.map((item) => item + 1).join(", ")}. Ayo isi dulu!`);
      setIndex(missing[0]);
      playRetry();
      return;
    }
    const next = submitQuiz(state);
    update((record) => ({ ...record, quiz: next }));
    // Storyboard L-07: drumroll/chime saat skor dihitung, lalu ke L-08 (lulus) atau pop-up L-09.
    playDrumrollChime();
    setScoring(true);
    window.setTimeout(() => {
      setScoring(false);
      if (passed(next.score)) {
        leaveScene(() => navigate("/petualangan/refleksi"));
      } else {
        playRetry();
        setRetryOpen(true);
      }
    }, 1500);
  }

  function fixWrong() {
    const next = retryWrong(state);
    update((record) => ({ ...record, quiz: next }));
    setHintsOpen({});
    setWarning("");
    setRetryOpen(false);
    setIndex(Math.max(0, quiz.questions.findIndex((item) => !next.locked.includes(item.id))));
  }

  function restart() {
    update((record) => ({ ...record, quiz: resetQuiz(record.quiz) }));
    setHintsOpen({});
    setWarning("");
    setIndex(0);
  }

  const lastIndex = quiz.questions.length - 1;
  const retryMessage = `Kamu sudah berusaha dengan baik. Yuk, buka Daftar Isi untuk membaca ulang materinya sebentar atau coba kuisnya sekali lagi agar makin paham!`;
  const reviewTopics = state.score === null ? [] : topicsToReview(state.answers);

  return (
    <main className="mission-scene quiz-scene" style={{ "--info-art": cssUrl(backdrop) } as CSSProperties} aria-labelledby="quiz-title">
      <img className="mission-backdrop" src={asset(backdrop)} alt="" />
      <section className="mission-panel quiz-panel">
        <header className="quiz-head">
          <div>
            <p className="mission-eyebrow">Bab 4 · Evaluasi &amp; Refleksi</p>
            <h1 id="quiz-title">Kuis Petualangan</h1>
          </div>
          <Link className="guide-button quiz-map-link" to="/petualangan" state={{ daftarIsi: true }} onClick={() => playTone(523, 392)}>
            ‹ Daftar Isi
          </Link>
        </header>

        {passed(state.bestScore) ? (
          <p className="info-note">
            Kamu sudah lulus kuis dengan skor {state.bestScore}. <Link to="/petualangan/refleksi">Buka Jurnal Aku Anak BIJAK</Link>
          </p>
        ) : fixing ? (
          <p className="info-note quiz-fixing">
            ✓ {locked.size} soal sudah benar dan tersimpan. Perbaiki {quiz.questions.length - locked.size} soal lagi. Petunjuknya sudah dibuka untukmu.
          </p>
        ) : (
          <p className="quiz-intro">Uji pemahamanmu! Jawab 10 pertanyaan dengan teliti untuk meraih nilai minimal {quiz.passingScore} dan membuka lencana serta Sertifikat Anak BIJAK. Jawabanmu langsung diperiksa. Bingung? Tekan <strong>Petunjuk</strong> dulu.</p>
        )}

        <div className="quiz-progress" aria-label={`${answeredCount} dari ${quiz.questions.length} soal dijawab`}>
          <div className="quiz-progress-bar">
            <span style={{ width: `${(answeredCount / quiz.questions.length) * 100}%` }} />
          </div>
          <ol className="quiz-dots">
            {quiz.questions.map((item, itemIndex) => {
              const done = locked.has(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-label={`Soal ${itemIndex + 1}${done ? ", sudah benar" : state.answers[item.id] ? ", sudah dijawab" : ", belum dijawab"}`}
                    aria-current={itemIndex === index ? "step" : undefined}
                    data-answered={state.answers[item.id] ? "" : undefined}
                    data-locked={done ? "" : undefined}
                    onClick={() => go(itemIndex)}
                  >
                    {done ? "✓" : itemIndex + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <article className="quiz-card">
          <p className="quiz-meta">
            Soal {index + 1} dari {quiz.questions.length} · {question.type === "benar-salah" ? "Benar atau Salah?" : "Pilih satu jawaban"}
          </p>
          <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>

          {question.pictures ? (
            <ul className="quiz-pictures" aria-label="Gambar soal">
              {question.pictures.map((picture) => (
                <li key={picture.key}>
                  <img src={asset(objectImage(picture.key))} alt="" />
                  <span>{picture.label}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="quiz-helpers">
            <button
              type="button"
              className="chapter-button small quiz-hint-button"
              aria-expanded={hintShown}
              aria-controls={`hint-${question.id}`}
              disabled={answered}
              onClick={() => {
                playTone();
                setHintsOpen({ ...hintsOpen, [question.id]: !hintShown });
              }}
            >
              <span aria-hidden="true">💡</span> {hintShown ? "Tutup Petunjuk" : "Petunjuk"}
            </button>
            {voiceReady && preferences.voice ? (
              <button type="button" className="chapter-button small" onClick={listen}>
                <span aria-hidden="true">🔊</span> Dengarkan Soal
              </button>
            ) : null}
          </div>
          {hintShown ? (
            <p className="quiz-hint" id={`hint-${question.id}`} role="note">
              <strong>Petunjuk:</strong> {question.hint}
            </p>
          ) : null}

          <div className={`quiz-options${question.type === "benar-salah" ? " is-true-false" : ""}`} role="radiogroup" aria-label="Pilihan jawaban">
            {question.options.map((option, optionIndex) => {
              const selected = chosen === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={answered && !selected}
                  className="quiz-option"
                  data-result={selected ? (chosenCorrect ? "correct" : "wrong") : undefined}
                  onClick={() => answer(option.id)}
                >
                  <span className="quiz-letter" aria-hidden="true">
                    {question.type === "benar-salah" ? (option.id === "benar" ? "✓" : "✗") : letters[optionIndex]}
                  </span>
                  {option.text}
                </button>
              );
            })}
          </div>
          {answered ? (
            <p className={`quiz-locked${chosenCorrect ? "" : " is-wrong"}`} role="status">
              {isLocked
                ? "✓ Jawabanmu di soal ini sudah benar."
                : chosenCorrect
                  ? "✓ Benar! Lanjut ke soal berikutnya."
                  : "✗ Belum tepat. Tidak apa-apa, nanti kamu bisa memperbaikinya dengan petunjuk."}
            </p>
          ) : null}
        </article>

        <p className="quiz-warning" role="alert">{warning}</p>

        <nav className="quiz-nav" aria-label="Navigasi soal">
          <button type="button" className="chapter-button" disabled={index === 0} onClick={() => go(index - 1)}>
            ‹ Soal Sebelumnya
          </button>
          {index < lastIndex ? (
            <button type="button" className="chapter-button primary" onClick={() => go(index + 1)}>
              Soal Berikutnya ›
            </button>
          ) : (
            <button type="button" className="chapter-button primary" onClick={submit} disabled={scoring}>
              {scoring ? "Menghitung skor…" : "Kirim Jawaban & Lihat Hasil"}
            </button>
          )}
        </nav>
        {fixing ? (
          <p className="quiz-restart">
            <button type="button" className="quiz-text-button" onClick={restart}>Mulai kuis dari awal</button>
          </p>
        ) : null}
      </section>

      <GameDialog open={retryOpen} onClose={() => setRetryOpen(false)} className="game-dialog quiz-retry" labelledBy="quiz-retry-title" describedBy="quiz-retry-text">
        <img className="quiz-retry-art" src={asset("assets/kantin/sari-raka.webp")} alt="Sari dan Raka menyemangatimu." />
        <h2 id="quiz-retry-title">Tetap semangat, {student!.nama}!</h2>
        <p className="quiz-retry-score">
          Skor kamu saat ini: <strong>{state.score}</strong> <span>(butuh {quiz.passingScore})</span>
        </p>
        <p id="quiz-retry-text">{retryMessage}</p>
        <ListenButton text={retryMessage} />
        {reviewTopics.length ? (
          <div className="quiz-retry-topics">
            <strong>Materi yang perlu dipelajari kembali:</strong>
            <ul>
              {reviewTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="chapter-actions">
          <button
            type="button"
            className="chapter-button quiz-retry-material"
            onClick={() => {
              setRetryOpen(false);
              leaveScene(() => navigate("/petualangan", { state: { daftarIsi: true } }));
            }}
          >
            Ulangi Materi
          </button>
          <button type="button" className="chapter-button primary quiz-retry-again" onClick={() => { setRetryOpen(false); restart(); }}>
            Ulangi Kuis
          </button>
        </div>
        <button type="button" className="quiz-text-button quiz-retry-fix" onClick={fixWrong}>
          Atau perbaiki soal yang keliru saja (nomor {wrongIndexes(state.answers).map((item) => item + 1).join(", ")})
        </button>
      </GameDialog>
    </main>
  );
}
