import type { EvidenceKind } from "../data/chapterTwo";

export interface ChapterOneState {
  scene: number;
  unlockedScene: number;
  prediction: string | null;
  matches: string[];
  attempts: number;
  completed: boolean;
  videoWatched: boolean;
}

export interface Verification {
  status: "confirmed" | "revised";
  explanation: string;
}

export interface ChapterTwoState {
  scene: number;
  unlockedScene: number;
  /** Nomor bagian cerita => jawaban jeda prediksi. */
  checkpoints: Record<number, string>;
  readingComplete: boolean;
  infographicSeen: boolean;
  verification: Verification | null;
  highlights: Partial<Record<EvidenceKind, string>>;
  /** Kunci sebab => kunci akibat yang sudah dipasangkan dengan benar. */
  pairs: Record<string, string>;
  completed: boolean;
}

export interface CaseResult {
  /** Pilihan aksi terakhir siswa. */
  action: string;
  /** Sudah pernah memilih aksi terbaik. */
  solved: boolean;
  reason: string;
  tries: number;
}

export interface ChapterThreeState {
  scene: number;
  unlockedScene: number;
  cases: Record<string, CaseResult>;
  completed: boolean;
}

export interface QuizState {
  answers: Record<string, string>;
  /** Skor percobaan terakhir (0–100), null jika belum dikirim. */
  score: number | null;
  bestScore: number | null;
  attempts: number;
  /** Soal yang sudah dijawab benar pada percobaan sebelumnya; tidak perlu dikerjakan ulang. */
  locked: string[];
}

export interface ReflectionState {
  habits: string[];
  drta: string | null;
  drtaNote: string;
  promises: string[];
  savedAt: string | null;
}

export interface StudentRecord {
  nama: string;
  kelas: string;
  createdAt: string;
  updatedAt: string;
  chapterOne: ChapterOneState;
  chapterTwo: ChapterTwoState;
  chapterThree: ChapterThreeState;
  quiz: QuizState;
  reflection: ReflectionState;
}

export interface PersistedState {
  schemaVersion: number;
  activeId: string | null;
  students: Record<string, StudentRecord>;
}
