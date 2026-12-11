import { chapterTwo } from "../data/chapterTwo";
import { quiz } from "../data/quiz";
import type { PersistedState, StudentRecord } from "./types";

// Semua progres disimpan di localStorage browser ini saja. Tidak ada data yang dikirim ke server.
export const STORAGE_KEY = "ebijak:v1:session";
export const SCHEMA_VERSION = 1;

export function emptyState(): PersistedState {
  return { schemaVersion: SCHEMA_VERSION, activeId: null, students: {} };
}

/** Nama dan kelas yang sama (tanpa membedakan huruf besar dan spasi) membuka progres yang sama. */
export function studentId(nama: string, kelas: string): string {
  const clean = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase("id");
  return `${clean(nama)}|${clean(kelas)}`;
}

export function newStudent(nama: string, kelas: string, now = new Date().toISOString()): StudentRecord {
  return {
    nama: nama.trim().replace(/\s+/g, " "),
    kelas: kelas.trim().replace(/\s+/g, " "),
    createdAt: now,
    updatedAt: now,
    chapterOne: { scene: 1, unlockedScene: 1, prediction: null, matches: [], attempts: 0, completed: false, videoWatched: false, suspect: null },
    chapterTwo: {
      scene: 1,
      unlockedScene: 1,
      checkpoints: {},
      readingComplete: false,
      infographicSeen: false,
      verification: null,
      highlights: {},
      pairs: {},
      completed: false,
      story: chapterTwo.storyId,
    },
    chapterThree: { scene: 1, unlockedScene: 1, cases: {}, completed: false },
    quiz: { answers: {}, score: null, bestScore: null, attempts: 0, locked: [], version: quiz.version },
    reflection: { habits: [], drta: null, drtaNote: "", promises: ["", "", ""], savedAt: null },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Progres Bab 2. Versi sebelumnya menggabungkan Segmen 2 & 3 dalam satu tahap (8 tahap); sekarang tiap segmen
 * punya tahap sendiri (9 tahap), jadi nomor tahap 4 ke atas digeser satu. Cerita lain dimulai ulang.
 */
function repairChapterTwo(fallback: StudentRecord["chapterTwo"], saved: unknown): StudentRecord["chapterTwo"] {
  if (!isRecord(saved)) return fallback;
  if (saved.story === chapterTwo.storyId) return { ...fallback, ...saved } as StudentRecord["chapterTwo"];
  if (saved.story !== chapterTwo.previousStoryId) return fallback;
  const shift = (value: unknown) => (typeof value === "number" && value >= 4 ? value + 1 : value);
  return { ...fallback, ...saved, scene: shift(saved.scene), unlockedScene: shift(saved.unlockedScene), story: chapterTwo.storyId } as StudentRecord["chapterTwo"];
}

/** Melengkapi data lama/rusak dengan nilai bawaan supaya aplikasi tidak macet. */
function repairStudent(value: unknown): StudentRecord | null {
  if (!isRecord(value) || typeof value.nama !== "string" || typeof value.kelas !== "string") return null;
  const base = newStudent(value.nama, value.kelas, typeof value.createdAt === "string" ? value.createdAt : undefined);
  const merge = <T extends object>(fallback: T, saved: unknown): T =>
    isRecord(saved) ? ({ ...fallback, ...saved } as T) : fallback;
  return {
    ...base,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : base.updatedAt,
    chapterOne: merge(base.chapterOne, value.chapterOne),
    // Progres Bab 2 dan kuis dari cerita/soal versi lama dimulai ulang, karena kalimat dan kuncinya sudah berbeda.
    chapterTwo: repairChapterTwo(base.chapterTwo, value.chapterTwo),
    chapterThree: merge(base.chapterThree, value.chapterThree),
    quiz: isRecord(value.quiz) && value.quiz.version === quiz.version ? merge(base.quiz, value.quiz) : base.quiz,
    reflection: merge(base.reflection, value.reflection),
  };
}

export function parseState(raw: string | null): PersistedState {
  if (!raw) return emptyState();
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.schemaVersion !== SCHEMA_VERSION || !isRecord(data.students)) return emptyState();
    const students: Record<string, StudentRecord> = {};
    for (const [id, value] of Object.entries(data.students)) {
      const student = repairStudent(value);
      if (student) students[id] = student;
    }
    const activeId = typeof data.activeId === "string" && students[data.activeId] ? data.activeId : null;
    return { schemaVersion: SCHEMA_VERSION, activeId, students };
  } catch {
    return emptyState();
  }
}

export function loadState(): PersistedState {
  try {
    return parseState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return emptyState();
  }
}

/** Mengembalikan false jika penyimpanan browser tidak tersedia (misalnya mode privat yang ketat). */
export function saveState(state: PersistedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
