import type { ContentStatus } from "../types";

// Bab 4 — Kuis Evaluasi Interaktif.
// DRAF: rancangan produk meminta 10 soal (pilihan ganda dan benar/salah) tentang kosakata memilah sampah, informasi
// tersurat/tersirat, dan penerapan nilai lingkungan, tetapi soalnya belum disediakan penyusun. Soal di bawah adalah draf
// berdasarkan bacaan Bab 1–2 dan perlu ditinjau guru. Ambang kelulusan 75 sesuai rancangan produk.

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  type: "pilihan-ganda" | "benar-salah";
  topic: "Kosakata" | "Pola Huruf" | "Tersurat" | "Tersirat" | "Sebab-Akibat" | "Nilai Lingkungan";
  prompt: string;
  options: QuizOption[];
  answer: string;
  /** Bagian materi untuk ditinjau ulang bila jawaban keliru. */
  review: string;
}

const trueFalse: QuizOption[] = [
  { id: "benar", text: "Benar" },
  { id: "salah", text: "Salah" },
];

export const quiz = {
  status: "draft" as ContentStatus,
  passingScore: 75,
  questions: [
    {
      id: "q1",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Daun kering dan kulit pisang termasuk sampah …",
      options: [
        { id: "a", text: "organik" },
        { id: "b", text: "anorganik" },
        { id: "c", text: "B3" },
        { id: "d", text: "logam" },
      ],
      answer: "a",
      review: "Bab 1: Glosarium Bergambar",
    },
    {
      id: "q2",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Botol plastik dan kaleng bekas termasuk sampah …",
      options: [
        { id: "a", text: "organik" },
        { id: "b", text: "anorganik" },
        { id: "c", text: "kompos" },
        { id: "d", text: "B3" },
      ],
      answer: "b",
      review: "Bab 1: Glosarium Bergambar",
    },
    {
      id: "q3",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "B3 adalah singkatan dari …",
      options: [
        { id: "a", text: "bahan bekas bersih" },
        { id: "b", text: "barang baru buatan" },
        { id: "c", text: "bahan berbahaya dan beracun" },
        { id: "d", text: "bahan baku bangunan" },
      ],
      answer: "c",
      review: "Bab 1: Glosarium Bergambar",
    },
    {
      id: "q4",
      type: "pilihan-ganda",
      topic: "Pola Huruf",
      prompt: "Kata manakah yang mengandung diftong (dua vokal yang dibaca sebagai satu bunyi)?",
      options: [
        { id: "a", text: "plastik" },
        { id: "b", text: "baterai" },
        { id: "c", text: "kering" },
        { id: "d", text: "sampah" },
      ],
      answer: "b",
      review: "Bab 1: Membaca Fasih",
    },
    {
      id: "q5",
      type: "pilihan-ganda",
      topic: "Tersurat",
      prompt: "Apa yang ditemukan Maira di bawah bangku?",
      options: [
        { id: "a", text: "Botol plastik" },
        { id: "b", text: "Daun kering" },
        { id: "c", text: "Baterai bekas" },
        { id: "d", text: "Kaleng bekas" },
      ],
      answer: "c",
      review: "Bab 2: Baca Cerita",
    },
    {
      id: "q6",
      type: "benar-salah",
      topic: "Tersurat",
      prompt: "Maira mengambil baterai bekas itu dan membuangnya sendiri.",
      options: trueFalse,
      answer: "salah",
      review: "Bab 2: Baca Cerita",
    },
    {
      id: "q7",
      type: "pilihan-ganda",
      topic: "Tersirat",
      prompt: "Kalimat mana yang paling menunjukkan bahwa Maira dan Raka peduli pada lingkungan?",
      options: [
        { id: "a", text: "Mereka melihat daun kering di dekat bangku." },
        { id: "b", text: "Mereka mengajak teman-temannya memilah sampah saat piket." },
        { id: "c", text: "Bu Guru menjelaskan bahwa baterai bekas perlu ditangani orang dewasa." },
        { id: "d", text: "Botol itu bisa dibawa ke tempat daur ulang." },
      ],
      answer: "b",
      review: "Bab 2: Detektif Bacaan",
    },
    {
      id: "q8",
      type: "pilihan-ganda",
      topic: "Sebab-Akibat",
      prompt: "Apa akibatnya jika botol plastik menyumbat saluran air?",
      options: [
        { id: "a", text: "Tanaman tumbuh subur." },
        { id: "b", text: "Taman menjadi lebih bersih." },
        { id: "c", text: "Air sulit mengalir." },
        { id: "d", text: "Botol berubah menjadi kompos." },
      ],
      answer: "c",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q9",
      type: "benar-salah",
      topic: "Sebab-Akibat",
      prompt: "Daun kering dapat diolah menjadi kompos yang membantu tanaman tumbuh.",
      options: trueFalse,
      answer: "benar",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q10",
      type: "pilihan-ganda",
      topic: "Nilai Lingkungan",
      prompt: "Kamu melihat temanmu membuang kulit pisang ke tempat sampah anorganik. Apa yang sebaiknya kamu lakukan?",
      options: [
        { id: "a", text: "Membiarkannya saja." },
        { id: "b", text: "Mengingatkan dengan ramah dan membantu memindahkannya ke tempat sampah organik." },
        { id: "c", text: "Memarahinya di depan teman-teman." },
        { id: "d", text: "Membuang kulit pisang itu ke luar jendela." },
      ],
      answer: "b",
      review: "Bab 3: Pilih Aksimu!",
    },
  ] as QuizQuestion[],
};
