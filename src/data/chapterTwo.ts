import type { CharacterId, ContentStatus } from "../types";

// Bab 2 — Eksplorasi Isi Bacaan (DRTA: Reading & Prove).
// Isi dipindahkan apa adanya dari config/chapter2.php versi Laravel. Bacaan masih berstatus draf.

export interface StorySegment {
  title: string;
  art: "story-start" | "story-end";
  checkpoint?: string;
  /** Rekaman narasi bagian ini, bila sudah tersedia. */
  audio?: string;
  /** p1 => { p1a: "kalimat", ... } */
  paragraphs: Record<string, Record<string, string>>;
}

export type EvidenceKind = "explicit" | "implicit";

const segments: Record<number, StorySegment> = {
  1: {
    title: "Temuan di Taman",
    art: "story-start",
    checkpoint: "Setelah menemukan jenis sampah yang berbeda, apa yang menurutmu akan dilakukan Maira dan Raka?",
    paragraphs: {
      p1: { p1a: "Pagi itu, Maira dan Raka menyapu taman sekolah.", p1b: "Mereka melihat daun kering di dekat bangku." },
      p2: { p2a: "“Daun ini termasuk sampah organik,” kata Maira.", p2b: "Raka menunjuk botol plastik. “Kalau ini anorganik,” ujarnya.", p2c: "Botol itu bisa dibawa ke tempat daur ulang." },
      p3: { p3a: "Di bawah bangku, Maira melihat baterai bekas.", p3b: "Ia meminta bantuan Bu Guru dan membiarkan baterai itu di tempatnya." },
    },
  },
  2: {
    title: "Petunjuk dari Bu Guru",
    art: "story-end",
    checkpoint: "Apa perubahan yang menurutmu bisa mereka lihat jika memilah sampah setiap hari?",
    paragraphs: {
      p4: { p4a: "Bu Guru menjelaskan bahwa baterai bekas perlu ditangani orang dewasa.", p4b: "Maira dan Raka memilah daun serta botol ke tempat yang sesuai." },
      p5: { p5a: "Daun kering diolah menjadi kompos yang membantu tanaman tumbuh.", p5b: "Raka mengingat pesan Bu Guru bahwa botol plastik yang menyumbat saluran membuat air sulit mengalir." },
      p6: { p6a: "Mereka mengajak teman-temannya memilah sampah saat piket.", p6b: "Setelah sampah dipilah dan dibuang ke tempatnya, taman tampak lebih bersih." },
    },
  },
  3: {
    title: "Kebiasaan Baru",
    art: "story-end",
    paragraphs: {
      p7: { p7a: "Pada pekan berikutnya, teman-teman Maira dan Raka tetap memilah sampah saat piket.", p7b: "Mereka merawat tanaman bersama di taman yang lebih bersih." },
    },
  },
};

/** Jumlah bagian cerita yang dipakai (2 atau 3). Versi Laravel memakai 2 bagian. */
const segmentCount = 2;

export const chapterTwo = {
  status: "draft" as ContentStatus,
  title: "Bab 2 — Eksplorasi Isi Bacaan (Tersurat & Tersirat)",
  readingTitle: "Petunjuk di Taman Sekolah",
  segmentCount,
  stages: [
    "Selamat Datang di Perpustakaan",
    "Baca Cerita — Bagian 1",
    "Baca Cerita — Lanjutan",
    "Jelajahi Infografis",
    "Cek & Buktikan Prediksimu",
    "Detektif Bacaan — Stabilo Digital",
    "Hubungkan Sebab & Akibat",
    "Misi Kedua Selesai",
  ],
  /** Gambar latar tiap tahap (assets/chapter-2/environment/<nama>.webp). */
  worlds: ["entrance", "desk", "reading-nook", "information", "desk", "reading-nook", "activity", "finish"],
  segments: Object.fromEntries(
    Object.entries(segments).filter(([number]) => Number(number) <= segmentCount),
  ) as Record<number, StorySegment>,
  infographic: [
    { speaker: "sigani", title: "Organik", examples: "Daun kering, kulit pisang, dan sisa makanan.", message: "Bahan ini dapat terurai. Daun kering dapat diolah menjadi kompos." },
    { speaker: "sianor", title: "Anorganik", examples: "Botol plastik dan kaleng.", message: "Pisahkan sesuai petunjuk sekolah agar bahan yang sesuai bisa didaur ulang." },
    { speaker: "sibertri", title: "B3", examples: "Baterai bekas.", message: "Jangan ditangani sendiri. Beri tahu guru atau orang dewasa tepercaya." },
  ] as { speaker: CharacterId; title: string; examples: string; message: string }[],
  evidence: {
    explicit: { label: "Informasi Tersurat", prompt: "Apa yang ditemukan Maira di bawah bangku? Stabilo kalimat yang langsung menyatakan temuannya.", valid: ["p3a"], hint: "Baca paragraf 3. Cari kalimat yang menyebut temuan Maira." },
    implicit: { label: "Informasi Tersirat", prompt: "Maira dan Raka peduli pada lingkungan. Stabilo satu kalimat yang mendukung kesimpulan itu.", valid: ["p4b", "p6a"], hint: "Baca paragraf 4 atau 6. Cari tindakan mereka yang menunjukkan kepedulian." },
  } as Record<EvidenceKind, { label: string; prompt: string; valid: string[]; hint: string }>,
  pairs: {
    sort: { cause: "Sampah dipilah dan dibuang ke tempatnya.", effect: "Taman menjadi lebih bersih.", paragraph: "6", symbol: "♻" },
    compost: { cause: "Daun kering diolah menjadi kompos.", effect: "Tanaman terbantu untuk tumbuh.", paragraph: "5", symbol: "❧" },
    drain: { cause: "Botol plastik menyumbat saluran.", effect: "Air sulit mengalir.", paragraph: "5", symbol: "≈" },
  } as Record<string, { cause: string; effect: string; paragraph: string; symbol: string }>,
  welcome: [
    { speaker: "bijak", text: "Halo, Sahabat BIJAK! Selamat datang di perpustakaan petualangan!" },
    { speaker: "bijak", text: "Masih ingat tebakanmu di Bab 1? Mari baca cerita dan cari kalimat yang bisa menjadi buktinya." },
    { speaker: "bijak", text: "Perhatikan tiap bagian dengan teliti. Kamu boleh mengubah pendapat setelah menemukan petunjuk baru." },
  ] as { speaker: CharacterId; text: string }[],
};

export const sentenceIds = Object.values(chapterTwo.segments).flatMap((segment) =>
  Object.values(segment.paragraphs).flatMap((sentences) => Object.keys(sentences)),
);

/** Mencari teks kalimat berdasarkan ID, misalnya "p3a". */
export function sentenceText(id: string): string {
  for (const segment of Object.values(chapterTwo.segments)) {
    for (const sentences of Object.values(segment.paragraphs)) {
      if (sentences[id]) return sentences[id];
    }
  }
  return "";
}
