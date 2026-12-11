import type { ContentStatus } from "../types";

// Bab 4 — Kuis Evaluasi Interaktif.
// DRAF: rancangan produk meminta 10 soal (pilihan ganda dan benar/salah) tentang kosakata memilah sampah, informasi
// tersurat/tersirat, dan penerapan nilai lingkungan, tetapi soalnya belum disediakan penyusun. Soal di bawah adalah draf
// berdasarkan cerpen "Misteri Bau di Belakang Kantin" dan infografis 3 warna, dengan sebaran sesuai storyboard L-07
// (kosakata 2, tersurat/tersirat 4, sebab-akibat 2, nilai/tindakan 2), dan perlu ditinjau guru. Ambang lulus 75.
// Soal pilihan ganda memakai empat pilihan A/B/C/D sesuai storyboard (pilihan D dibuat jelas keliru supaya tetap mudah),
// dan tiap soal punya petunjuk yang mengingatkan isi bacaan,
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
  { id: "d", text: "Bukan sampah" },
];

export const quiz = {
  status: "draft" as ContentStatus,
  passingScore: 75,
  /** Naikkan bila soal diganti, supaya jawaban lama tidak tercampur. */
  version: 2,
  questions: [
    {
      id: "q1",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Sisa nasi dan kulit pisang termasuk sampah apa?",
      pictures: [{ key: "nasi", label: "Sisa nasi" }, { key: "pisang", label: "Kulit pisang" }],
      options: kinds,
      answer: "a",
      hint: "Ingat infografis! Tong hijau untuk benda dari makhluk hidup yang mudah membusuk secara alami.",
      review: "Bab 1: Temui Para Pemandu",
    },
    {
      id: "q2",
      type: "pilihan-ganda",
      topic: "Kosakata",
      prompt: "Kata “pemilahan” dibentuk dari pe-an + pilah. Artinya …",
      options: [
        { id: "a", text: "orang yang memilah" },
        { id: "b", text: "kegiatan memilah" },
        { id: "c", text: "tempat memilah" },
        { id: "d", text: "alat untuk menyapu" },
      ],
      answer: "b",
      hint: "Di cerita, Sari mengajak: “Ayo kita lakukan pemilahan sekarang juga!” Apa yang mereka lakukan setelah itu?",
      review: "Bab 1: Glosarium Bergambar",
    },
    {
      id: "q3",
      type: "pilihan-ganda",
      topic: "Tersurat",
      prompt: "Menurut cerpen, mengapa belakang kantin berbau busuk?",
      options: [
        { id: "a", text: "Kucing mengais karung sampah" },
        { id: "b", text: "Sisa makanan dan kulit pisang membusuk bercampur botol plastik" },
        { id: "c", text: "Truk sampah datang terlalu pagi" },
        { id: "d", text: "Ada bunga yang mekar di taman" },
      ],
      answer: "b",
      hint: "Di segmen 1 tertulis: “Bau busuk muncul karena sisa makanan dan kulit pisang di dalam tong besar …”",
      review: "Bab 2: Baca Cerita",
    },
    {
      id: "q4",
      type: "pilihan-ganda",
      topic: "Tersirat",
      prompt: "Sari dan Raka menempelkan poster panduan di atas setiap tong. Mengapa?",
      options: [
        { id: "a", text: "Agar warga sekolah tidak salah membuang sampah lagi" },
        { id: "b", text: "Agar tong terlihat lebih berat" },
        { id: "c", text: "Agar lalat datang ke tong" },
        { id: "d", text: "Agar tong tidak bisa dibuka" },
      ],
      answer: "a",
      hint: "Ingat masalahnya: label tong sudah pudar, jadi murid-murid bingung membuang sampah ke mana.",
      review: "Bab 2: Detektif Bacaan",
    },
    {
      id: "q5",
      type: "pilihan-ganda",
      topic: "Tersurat",
      prompt: "Menurut infografis, baterai bekas dan pecahan lampu neon dimasukkan ke tong …",
      pictures: [{ key: "baterai", label: "Baterai bekas" }],
      options: [
        { id: "a", text: "Hijau" },
        { id: "b", text: "Kuning" },
        { id: "c", text: "Merah" },
        { id: "d", text: "Tidak perlu dibuang" },
      ],
      answer: "c",
      hint: "Benda ini termasuk B3 (berbahaya dan beracun). Warna tongnya sama dengan warna tanda bahaya.",
      review: "Bab 2: Jelajahi Infografis",
    },
    {
      id: "q6",
      type: "pilihan-ganda",
      topic: "Tersirat",
      prompt: "Raka mengingatkan agar tidak ada yang menyentuh sampah dengan tangan kosong. Artinya, Raka …",
      options: [
        { id: "a", text: "malas bekerja" },
        { id: "b", text: "ingin cepat pulang" },
        { id: "c", text: "berhati-hati menjaga keselamatan" },
        { id: "d", text: "ingin bermain sampah" },
      ],
      answer: "c",
      hint: "Setelah itu, mereka meminta sarung tangan karet dan penjepit sampah. Untuk apa alat itu?",
      review: "Bab 2: Detektif Bacaan",
    },
    {
      id: "q7",
      type: "pilihan-ganda",
      topic: "Sebab-Akibat",
      prompt: "Sampah basah yang tertutup rapat tidak mendapat udara, sehingga …",
      options: [
        { id: "a", text: "cepat kering dan wangi" },
        { id: "b", text: "berbau tajam dan mengundang lalat" },
        { id: "c", text: "berubah menjadi botol baru" },
        { id: "d", text: "hilang dengan sendirinya" },
      ],
      answer: "b",
      hint: "Ingat bau yang dicium Sari dan lalat yang berkerumun di belakang kantin.",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q8",
      type: "benar-salah",
      topic: "Sebab-Akibat",
      prompt: "Baterai bekas dimasukkan ke tong merah agar zat kimianya tidak mencemari tanah.",
      pictures: [{ key: "baterai", label: "Baterai bekas" }],
      options: trueFalse,
      answer: "benar",
      hint: "Di segmen 2 tertulis: baterai dan pecahan lampu masuk tong merah “agar zat kimianya tidak menyebabkan pencemaran tanah.”",
      review: "Bab 2: Hubungkan Sebab & Akibat",
    },
    {
      id: "q9",
      type: "pilihan-ganda",
      topic: "Nilai Lingkungan",
      prompt: "Temanmu membuang botol plastik ke tong hijau. Apa yang kamu lakukan?",
      pictures: [{ key: "botol", label: "Botol plastik" }],
      options: [
        { id: "a", text: "Membiarkannya saja" },
        { id: "b", text: "Mengingatkannya dengan ramah bahwa botol masuk tong kuning" },
        { id: "c", text: "Memarahinya di depan kelas" },
        { id: "d", text: "Ikut membuang botol ke tong hijau" },
      ],
      answer: "b",
      hint: "Pilih cara yang baik dan sopan, seperti Sari dan Raka yang membantu warga sekolah.",
      review: "Bab 3: Pilih Aksimu!",
    },
    {
      id: "q10",
      type: "pilihan-ganda",
      topic: "Nilai Lingkungan",
      prompt: "Kamu menemukan pecahan lampu di halaman sekolah. Apa yang kamu lakukan?",
      options: [
        { id: "a", text: "Mengambilnya dengan tangan kosong" },
        { id: "b", text: "Membiarkan teman-teman menginjaknya" },
        { id: "c", text: "Memberi tahu guru atau petugas, lalu memakai penjepit" },
        { id: "d", text: "Melemparnya ke selokan" },
      ],
      answer: "c",
      hint: "Ingat infografis tong merah: “Jangan disentuh dengan tangan kosong!”",
      review: "Bab 3: Pilih Aksimu!",
    },
  ] as QuizQuestion[],
};
