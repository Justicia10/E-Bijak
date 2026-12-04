import type { ContentStatus } from "../types";

// Bab 4 — Kuis Evaluasi Interaktif.
// DRAF: rancangan produk meminta 10 soal (pilihan ganda dan benar/salah) tentang kosakata memilah sampah, informasi
// tersurat/tersirat, dan penerapan nilai lingkungan, tetapi soalnya belum disediakan penyusun. Soal di bawah adalah draf
// berdasarkan bacaan Bab 1–3 dan perlu ditinjau guru. Ambang kelulusan 75 sesuai rancangan produk.
// Soal dibuat pendek dengan tiga pilihan, dan tiap soal punya petunjuk yang mengingatkan isi bacaan,
// supaya siswa tidak perlu membaca ulang semua bab untuk menemukan jawabannya.

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  type: "pilihan-ganda" | "benar-salah";
  topic: "Kosakata" | "Pola Huruf" | "Tersurat" | "Tersirat" | "Sebab-Akibat" | "Nilai Lingkungan";
  prompt: string;
  /** Gambar benda pendukung soal (kunci di assets/chapter-1/objects/). */
  pictures?: { key: string; label: string }[];
  options: QuizOption[];
  answer: string;
  /** Petunjuk ramah anak: mengingatkan isi bacaan tanpa langsung menyebut jawabannya. */
  hint: string;
  /** Bagian materi asal soal. */
  review: string;
}

const trueFalse: QuizOption[] = [
  { id: "benar", text: "Benar" },
  { id: "salah", text: "Salah" },
];

const kinds: QuizOption[] = [
  { id: "a", text: "Organik" },
  { id: "b", text: "Anorganik" },
  { id: "c", text: "B3 (berbahaya)" },
];

export const quiz = {
  status: "draft" as ContentStatus,
  passingScore: 75,
  questions: [
    {
      id: "q1",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Daun kering dan kulit pisang termasuk sampah apa?",
      pictures: [{ key: "daun", label: "Daun kering" }, { key: "pisang", label: "Kulit pisang" }],
      options: kinds,
      answer: "a",
      hint: "Ingat Sigani! Benda dari tumbuhan dan sisa makanan bisa membusuk dan terurai sendiri.",
      review: "Bab 1: Temui Para Pemandu",
    },
    {
      id: "q2",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Botol plastik dan kaleng termasuk sampah apa?",
      pictures: [{ key: "botol", label: "Botol plastik" }, { key: "kaleng", label: "Kaleng" }],
      options: kinds,
      answer: "b",
      hint: "Ingat Sianor! Plastik dan logam sulit terurai, tetapi bisa didaur ulang.",
      review: "Bab 1: Temui Para Pemandu",
    },
    {
      id: "q3",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Baterai bekas termasuk sampah apa?",
      pictures: [{ key: "baterai", label: "Baterai bekas" }],
      options: kinds,
      answer: "c",
      hint: "Ingat Sibertri! Ia menjaga benda yang berbahaya dan beracun. Baterai bekas tidak boleh dipegang sembarangan.",
      review: "Bab 1: Temui Para Pemandu",
    },
    {
      id: "q4",
      type: "pilihan-ganda",
      topic: "Pola Huruf",
      prompt: "Gabungkan suku kata ini: ba – te – rai. Kata apakah itu?",
      options: [
        { id: "a", text: "batu" },
        { id: "b", text: "baterai" },
        { id: "c", text: "bantal" },
      ],
      answer: "b",
      hint: "Baca pelan-pelan satu per satu: ba… te… rai. Lalu ucapkan dengan cepat.",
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
      ],
      answer: "c",
      hint: "Di cerita tertulis: “Di bawah bangku, Maira melihat … bekas.” Benda itu dipakai di mainan dan senter.",
      review: "Bab 2: Baca Cerita",
    },
    {
      id: "q6",
      type: "benar-salah",
      topic: "Tersurat",
      prompt: "Maira mengambil baterai bekas itu dan membuangnya sendiri.",
      options: trueFalse,
      answer: "salah",
      hint: "Di cerita tertulis: “Ia meminta bantuan Bu Guru dan membiarkan baterai itu di tempatnya.”",
      review: "Bab 2: Baca Cerita",
    },
    {
      id: "q7",
      type: "pilihan-ganda",
      topic: "Tersirat",
      prompt: "Maira dan Raka mengajak teman-teman memilah sampah saat piket. Artinya, mereka …",
      options: [
        { id: "a", text: "malas bekerja" },
        { id: "b", text: "sedang bermain" },
        { id: "c", text: "peduli pada lingkungan" },
      ],
      answer: "c",
      hint: "Anak yang mengajak teman menjaga kebersihan adalah anak yang sayang pada sekolah dan bumi.",
      review: "Bab 2: Detektif Bacaan",
    },
    {
      id: "q8",
      type: "pilihan-ganda",
      topic: "Sebab-Akibat",
      prompt: "Botol plastik menyumbat saluran air. Apa akibatnya?",
      options: [
        { id: "a", text: "Air sulit mengalir" },
        { id: "b", text: "Tanaman tumbuh subur" },
        { id: "c", text: "Taman menjadi bersih" },
      ],
      answer: "a",
      hint: "Bayangkan pipa yang tertutup botol. Bisakah air lewat dengan lancar?",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q9",
      type: "benar-salah",
      topic: "Sebab-Akibat",
      prompt: "Daun kering bisa diolah menjadi kompos untuk tanaman.",
      pictures: [{ key: "daun", label: "Daun kering" }],
      options: trueFalse,
      answer: "benar",
      hint: "Di cerita tertulis: “Daun kering diolah menjadi kompos yang membantu tanaman tumbuh.”",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q10",
      type: "pilihan-ganda",
      topic: "Nilai Lingkungan",
      prompt: "Temanmu membuang kulit pisang ke tempat sampah anorganik. Apa yang kamu lakukan?",
      pictures: [{ key: "pisang", label: "Kulit pisang" }],
      options: [
        { id: "a", text: "Membiarkannya saja" },
        { id: "b", text: "Mengingatkannya dengan ramah" },
        { id: "c", text: "Memarahinya di depan kelas" },
      ],
      answer: "b",
      hint: "Pilih cara yang baik dan sopan, seperti Maira dan Raka saat mengajak teman-temannya.",
      review: "Bab 3: Pilih Aksimu!",
    },
  ] as QuizQuestion[],
};
