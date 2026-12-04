export type CharacterId = "bijak" | "sigani" | "sianor" | "sibertri";

export interface Character {
  name: string;
  role: string;
  portrait: string;
  framePortrait?: string;
  topFramePortrait?: string;
}

export interface DialogueLine {
  speaker: CharacterId;
  expression?: string;
  text: string;
  clue?: string;
  /** Kunci gambar dari `matching` Bab 1 yang tampil sebagai contoh bergambar. */
  examples?: string[];
  /** Rekaman lokal (relatif ke folder public). Kosong selama rekaman belum tersedia. */
  audio?: string;
}

/** Penanda status materi: "draft" berarti isi masih menunggu persetujuan penyusun. */
export type ContentStatus = "approved" | "draft";

export interface Student {
  nama: string;
  kelas: string;
}
