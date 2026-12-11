import { chapterTwo, sentenceIds, type EvidenceKind } from "../data/chapterTwo";
import type { Result } from "./chapterOneLogic";
import type { ChapterTwoState, Verification } from "./types";

// Aturan Bab 2. Dipindahkan dari ChapterTwoController versi Laravel; sekarang berjalan di browser.

const fail = <T>(error: string): Result<T> => ({ ok: false, error });
const evidenceKinds = Object.keys(chapterTwo.evidence) as EvidenceKind[];
const pairKeys = Object.keys(chapterTwo.pairs);

export function evidenceCount(state: ChapterTwoState): number {
  return evidenceKinds.filter((kind) => {
    const sentence = state.highlights[kind];
    return sentence !== undefined && chapterTwo.evidence[kind].valid.includes(sentence);
  }).length;
}

/** Bagian cerita yang sudah boleh dibaca: bagian berikutnya terbuka setelah jeda prediksi sebelumnya dijawab. */
export function unlockedSegments(state: ChapterTwoState): number {
  let unlocked = 1;
  while (unlocked < chapterTwo.segmentCount && state.checkpoints[unlocked]) unlocked++;
  return unlocked;
}

/** Bab 2 hanya bisa dinyatakan selesai jika tebakan Bab 1 sudah diperiksa. */
export function activitiesComplete(state: ChapterTwoState, prediction: string | null): boolean {
  return (
    state.readingComplete &&
    state.infographicSeen &&
    Boolean(prediction && state.verification) &&
    evidenceCount(state) === evidenceKinds.length &&
    Object.keys(state.pairs).length === pairKeys.length
  );
}

function withCompletion(state: ChapterTwoState, prediction: string | null): ChapterTwoState {
  if (state.scene === 9 && !state.completed && activitiesComplete(state, prediction)) {
    return { ...state, completed: true };
  }
  return state;
}

function forwardError(scene: number, state: ChapterTwoState, prediction: string | null): string | null {
  // Tahap: 1 sambutan, 2-4 Segmen 1-3, 5 infografis, 6 cek tebakan, 7 stabilo, 8 sebab-akibat, 9 ringkasan.
  switch (scene) {
    case 3:
      return state.checkpoints[1] ? null : "Baca Segmen 1 sampai halaman terakhir, lalu tulis dan simpan tebakanmu di kotak Jeda Prediksi.";
    case 4:
      return state.checkpoints[2] ? null : "Baca Segmen 2 sampai halaman terakhir, lalu tulis dan simpan tebakanmu di kotak Jeda Prediksi.";
    case 5:
      return state.readingComplete ? null : "Selesaikan bacaan dulu.";
    case 6:
      return state.infographicSeen ? null : "Buka dan amati infografis dulu.";
    case 7:
      return !prediction || state.verification ? null : "Bandingkan dan simpan hasil cek tebakanmu dulu.";
    case 8:
      return evidenceCount(state) === evidenceKinds.length ? null : "Temukan bukti yang tepat dengan kedua stabilo dulu.";
    case 9:
      return Object.keys(state.pairs).length === pairKeys.length ? null : "Hubungkan semua pasangan sebab dan akibat dulu.";
    default:
      return null;
  }
}

export function navigateChapterTwo(state: ChapterTwoState, scene: number, prediction: string | null): Result<ChapterTwoState> {
  if (scene < 1 || scene > chapterTwo.stages.length) return fail("Tahap tidak ditemukan.");
  if (Math.abs(scene - state.scene) > 1 && scene > state.unlockedScene) return fail("Buka kegiatan secara berurutan.");
  if (scene > state.scene) {
    for (let step = state.scene + 1; step <= scene; step++) {
      const error = forwardError(step, state, prediction);
      if (error) return fail(error);
    }
  }
  const next = { ...state, scene, unlockedScene: Math.max(state.unlockedScene, scene) };
  return { ok: true, state: withCompletion(next, prediction) };
}

export function saveCheckpoint(state: ChapterTwoState, segment: number, answer: string): Result<ChapterTwoState> {
  const valid =
    state.scene === segment + 1 &&
    segment >= 1 &&
    segment < chapterTwo.segmentCount &&
    (segment === 1 || Boolean(state.checkpoints[segment - 1]));
  if (!valid) return fail("Selesaikan bagian sebelumnya dulu.");
  const clean = answer.trim().slice(0, 800);
  if (!clean) return fail("Isi tebakanmu dulu.");
  return { ok: true, state: { ...state, checkpoints: { ...state.checkpoints, [segment]: clean } } };
}

export function finishReading(state: ChapterTwoState): Result<ChapterTwoState> {
  if (state.scene !== 4 || Object.keys(state.checkpoints).length < chapterTwo.segmentCount - 1) {
    return fail("Selesaikan semua bagian dan tebakan bacaan dulu.");
  }
  return { ok: true, state: { ...state, readingComplete: true } };
}

export function seeInfographic(state: ChapterTwoState): ChapterTwoState {
  return state.scene === 5 ? { ...state, infographicSeen: true } : state;
}

export function verifyPrediction(
  state: ChapterTwoState,
  prediction: string | null,
  verification: Verification,
): Result<ChapterTwoState> {
  if (state.scene !== 6 || !prediction) return fail("Simpan tebakan awal di Bab 1 dulu.");
  const explanation = verification.explanation.trim().slice(0, 1000);
  if (verification.status === "revised" && !explanation) return fail("Tulis perbaikan atau penjelasanmu dulu.");
  return {
    ok: true,
    state: {
      ...state,
      verification: { status: verification.status, explanation: verification.status === "revised" ? explanation : "" },
    },
  };
}

export interface HighlightResult {
  state: ChapterTwoState;
  /** undefined jika sorotan dihapus. */
  correct?: boolean;
  hint?: string;
}

export function highlight(state: ChapterTwoState, kind: EvidenceKind, sentence: string): HighlightResult {
  if (state.scene !== 7 || state.completed || !sentenceIds.includes(sentence)) return { state };
  if (state.highlights[kind] === sentence) {
    const highlights = { ...state.highlights };
    delete highlights[kind];
    return { state: { ...state, highlights } };
  }
  const rule = chapterTwo.evidence[kind];
  const correct = rule.valid.includes(sentence);
  if (!correct) return { state, correct, hint: rule.hint };
  return { state: { ...state, highlights: { ...state.highlights, [kind]: sentence } }, correct };
}

export function matchPair(state: ChapterTwoState, cause: string, effect: string): { state: ChapterTwoState; correct: boolean; hint?: string } {
  if (state.scene !== 8 || !chapterTwo.pairs[cause] || !chapterTwo.pairs[effect]) return { state, correct: false };
  if (cause === effect) return { state: { ...state, pairs: { ...state.pairs, [cause]: effect } }, correct: true };
  return {
    state,
    correct: false,
    hint: `Belum cocok. Baca lagi Segmen ${chapterTwo.pairs[cause].segment} (paragraf ${chapterTwo.pairs[cause].paragraph}) dan cari apa yang terjadi sesudah sebab itu.`,
  };
}
