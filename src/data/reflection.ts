import type { ContentStatus } from "../types";

// Jurnal Refleksi "Aku Anak BIJAK" (L-08).
// Pertanyaan DRTA diambil dari rancangan produk. Daftar kebiasaan dan pilihan jawaban adalah DRAF untuk ditinjau.

export const reflection = {
  status: "draft" as ContentStatus,
  habits: [
    { id: "judul", icon: "📖", text: "Aku mengamati judul dan gambar sebelum membaca." },
    { id: "bukti", icon: "🔎", text: "Aku mencari bukti di bacaan untuk menjawab pertanyaan." },
    { id: "pilah", icon: "♻️", text: "Aku membuang sampah sesuai jenisnya." },
    { id: "b3", icon: "🔋", text: "Aku memberi tahu orang dewasa jika menemukan sampah B3." },
    { id: "ajak", icon: "🤝", text: "Aku mengajak teman menjaga kebersihan kelas." },
  ],
  drtaQuestion: "Apakah menebak isi bacaan dulu membantuku lebih paham?",
  drtaOptions: [
    { id: "sangat", icon: "😄", text: "Ya, sangat membantu" },
    { id: "sedikit", icon: "🙂", text: "Sedikit membantu" },
    { id: "belum", icon: "🤔", text: "Belum membantu" },
  ],
  promisePlaceholders: [
    "Contoh: Aku akan memilah sampah di rumah setiap hari.",
    "Contoh: Aku akan mengajak adik membuang sampah pada tempatnya.",
    "Contoh: Aku akan membaca judul dan gambar dulu sebelum membaca.",
  ],
  maxPromiseLength: 120,
};
