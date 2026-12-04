import { quiz, type QuizQuestion } from "../data/quiz";
import type { QuizState } from "./types";

/** Satu-satunya tempat skor dihitung, supaya peta, hasil, dan sertifikat selalu memakai angka yang sama. */
export function scoreAnswers(answers: Record<string, string>, questions: QuizQuestion[] = quiz.questions): number {
  if (questions.length === 0) return 0;
  const correct = questions.filter((question) => answers[question.id] === question.answer).length;
  return Math.round((correct / questions.length) * 100);
}

export function unanswered(answers: Record<string, string>, questions: QuizQuestion[] = quiz.questions): number[] {
  return questions.flatMap((question, index) => (answers[question.id] ? [] : [index]));
}

export function passed(score: number | null): boolean {
  return score !== null && score >= quiz.passingScore;
}

export function submitQuiz(state: QuizState): QuizState {
  const score = scoreAnswers(state.answers);
  return {
    ...state,
    score,
    bestScore: Math.max(score, state.bestScore ?? 0),
    attempts: state.attempts + 1,
  };
}

/** Topik yang perlu ditinjau ulang berdasarkan jawaban yang keliru. */
export function topicsToReview(answers: Record<string, string>): string[] {
  return [...new Set(quiz.questions.filter((question) => answers[question.id] !== question.answer).map((question) => question.review))];
}

/** Nomor urut (mulai 0) soal yang jawabannya keliru. */
export function wrongIndexes(answers: Record<string, string>, questions: QuizQuestion[] = quiz.questions): number[] {
  return questions.flatMap((question, index) => (answers[question.id] === question.answer ? [] : [index]));
}

/** Ulangi hanya soal yang keliru: jawaban yang sudah benar disimpan dan dikunci. */
export function retryWrong(state: QuizState): QuizState {
  const correct = quiz.questions.filter((question) => state.answers[question.id] === question.answer);
  return {
    ...state,
    answers: Object.fromEntries(correct.map((question) => [question.id, question.answer])),
    locked: correct.map((question) => question.id),
    score: null,
  };
}

/** Mulai kuis dari awal. */
export function resetQuiz(state: QuizState): QuizState {
  return { ...state, answers: {}, score: null, locked: [] };
}
