import { chapterOne, matchingKeys } from "../data/chapterOne";
import type { ChapterOneState } from "./types";

// Aturan Bab 1. Dipindahkan dari ChapterOneController versi Laravel; sekarang berjalan di browser.

export type Result<T> = { ok: true; state: T } | { ok: false; error: string };

const fail = <T>(error: string): Result<T> => ({ ok: false, error });

export function matchCount(state: ChapterOneState): number {
  return state.matches.filter((key) => matchingKeys.includes(key)).length;
}

export function navigateChapterOne(state: ChapterOneState, scene: number): Result<ChapterOneState> {
  if (scene < 1 || scene > chapterOne.scenes.length) return fail("Tahap tidak ditemukan.");
  if (!(scene <= state.unlockedScene || scene === state.scene + 1)) return fail("Buka kegiatan secara berurutan.");
  if (scene > 3 && !state.prediction) return fail("Simpan tebakanmu dulu.");
  if (scene === 8 && !state.completed && matchCount(state) !== matchingKeys.length) {
    return fail("Pasangkan semua kartu terlebih dahulu.");
  }
  return {
    ok: true,
    state: {
      ...state,
      scene,
      unlockedScene: Math.max(state.unlockedScene, scene),
      completed: state.completed || scene === 8,
    },
  };
}

export function predict(state: ChapterOneState, text: string, choice?: string): Result<ChapterOneState> {
  if (state.scene !== 3) return fail("Buka kegiatan Tebak Isi Bacaan terlebih dahulu.");
  if (state.prediction) return { ok: true, state };
  const written = chapterOne.prediction.allowText ? text.trim().slice(0, 800) : "";
  const picked = (choice && chapterOne.prediction.choices[choice]) || "";
  const prediction = [picked, written].filter(Boolean).join("\n");
  if (!prediction) return fail("Tulis tebakanmu atau pilih salah satu pilihan yang tersedia.");
  return { ok: true, state: { ...state, prediction } };
}

export function matchPicture(
  state: ChapterOneState,
  word: string,
  picture: string,
): { state: ChapterOneState; correct: boolean } {
  const entry = chapterOne.matching[picture];
  if (!entry || state.scene !== 7) return { state, correct: false };
  const correct = entry.word === word;
  if (state.matches.includes(picture)) return { state, correct };
  return {
    correct,
    state: {
      ...state,
      attempts: state.attempts + 1,
      matches: correct ? [...state.matches, picture] : state.matches,
    },
  };
}
