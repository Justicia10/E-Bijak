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
  drtaQuestion: "Apakah menebak isi video dan bacaan terlebih dahulu membantuku lebih paham?",
  /** Narasi audio L-08. */
  voiceOver: "Selamat, Sahabat BIJAK! Kamu berhasil menuntaskan misteri dan menjadi Anak BIJAK. Yuk, isi jurnal refleksimu, tulis 1 sampai 3 janji aksimu, lalu cetak sertifikatmu!",
  drtaOptions: [
    { id: "sangat", icon: "😄", text: "Ya, sangat membantu" },
    { id: "sedikit", icon: "🙂", text: "Sedikit membantu" },
    { id: "belum", icon: "🤔", text: "Belum membantu" },
  ],
  promisePlaceholders: [
    "Contoh: Memilah sampah di rumah.",
    "Contoh: Mengajak adik membuang sampah.",
    "Contoh: Melihat judul sebelum membaca.",
  ],
  maxPromiseLength: 120,
};
