import type { ContentStatus, DialogueLine } from "../types";

// Bab 1 — Fenomena Sampah & Membaca Fasih (DRTA: Direct & Predict).
// Isi dipindahkan apa adanya dari config/chapter1.php versi Laravel. Bacaan masih berstatus draf.

export interface ReadingSegment {
  /** Satu kata atau frasa. Batas suku kata ditandai "|". Spasi antarkata ditulis sebagai segmen sendiri. */
  text: string;
  /** Kunci glosarium bila kata ini bisa diketuk. */
  word?: string;
}

export interface GlossaryEntry {
  word: string;
  /** Cara membaca bila berbeda dari tulisannya, misalnya B3. */
  say?: string;
  teacher: "bijak" | "sigani" | "sianor" | "sibertri";
  /** Kunci gambar dari `matching`. */
  picture?: string;
  image?: string;
  alt?: string;
  definition: string;
  example: string;
  audio?: string;
}

export interface PracticeGroup {
  title: string;
  explanation: string;
  words: { text: string; say: string; audio?: string }[];
}

export const chapterOne = {
  status: "draft" as ContentStatus,
  title: "Bab 1 — Fenomena Sampah & Membaca Fasih",
  scenes: [
    "Mulai Misi",
    "Video Pemantik",
    "Tebak Isi Bacaan!",
    "Temui Para Pemandu",
    "Membaca Fasih",
    "Glosarium Bergambar",
    "Pasangkan Kata dan Gambar",
    "Misi Pertama Selesai!",
  ],
  /** Gambar latar tiap tahap (assets/chapter-1/storybook/<nama>.webp). */
  worlds: ["01-pavilion", "02-screen", "03-prediction", "04-sigani", "05-reading", "06-glossary", "07-matching", "08-finish"],
  video: {
    poster: "assets/chapter-1/storybook/02-poster.webp",
    alt: "Dua murid mengamati taman sekolah di dekat tempat sampah dan gazebo.",
    /** Isi dengan "video/pemantik.mp4" setelah video yang disetujui tersedia di public/video/. */
    source: null as string | null,
    captions: null as string | null,
  },
  prediction: {
    prompt: "Menurutmu, bacaan ini akan membahas apa? Petunjuk apa yang membuatmu berpikir begitu?",
    starter: "Aku menduga bacaan ini tentang … karena aku melihat …",
    allowText: true,
    /** Pilihan tebakan siap pilih. Kosong berarti siswa menulis tebakannya sendiri. */
    choices: {} as Record<string, string>,
  },
  dialogue: {
    opening: [
      { speaker: "bijak", expression: "happy", text: "Halo, Sahabat BIJAK! Di misi ini kita akan menebak isi bacaan dari petunjuk dan berlatih membaca dengan lancar." },
      { speaker: "bijak", expression: "pointing", text: "Luangkan waktu sejenak. Apa yang kamu perhatikan di taman sekolah? Ingat satu hal yang menarik perhatianmu." },
      { speaker: "bijak", expression: "thinking", text: "Ayo cari petunjuk lain pada judul bacaan, sampul, dan poster. Simpan dugaanmu agar nanti bisa kamu bandingkan dengan isi bacaan." },
    ],
    poster: [
      { speaker: "bijak", expression: "pointing", text: "Lihat apa yang sedang diperhatikan kedua murid. Adakah tempat yang mirip di sekolahmu?" },
    ],
    prediction: [
      { speaker: "bijak", expression: "thinking", text: "Lihat lagi judul, sampul, dan poster tadi. Sebutkan satu petunjuk yang mendukung tebakanmu." },
    ],
    specialists: [
      { speaker: "sigani", expression: "explaining", examples: ["daun", "pisang", "nasi"], clue: "Cari benda yang berasal dari tumbuhan atau sisa makanan. Ketuk gambar untuk melihat contohnya.", text: "Aku Sigani! Daun kering, kulit buah, dan sisa makanan termasuk sampah organik. Bahan-bahan ini dapat terurai. Daun kering juga bisa diolah menjadi kompos untuk tanaman." },
      { speaker: "sianor", expression: "explaining", examples: ["botol", "kaleng"], clue: "Perhatikan bahannya. Manakah yang terbuat dari plastik, dan mana yang dari logam?", text: "Aku Sianor! Botol plastik dan kaleng termasuk sampah anorganik. Pisahkan sesuai petunjuk di sekolah. Beberapa benda bisa dipakai kembali atau diolah menjadi bahan baru." },
      { speaker: "sibertri", expression: "encouraging", examples: ["baterai"], clue: "Kalau melihat baterai bekas, siapa yang bisa kamu beri tahu?", text: "Aku Sibertri! Baterai bekas memerlukan penanganan khusus. Jika kamu menemukannya, biarkan di tempatnya dan beri tahu guru atau orang dewasa tepercaya." },
    ],
    reading: [
      { speaker: "bijak", expression: "explaining", text: "Coba dengarkan satu kalimat, jeda, lalu tirukan pelafalannya. Gunakan mode pelan sesuai kebutuhanmu dan ikuti tanda baca." },
    ],
    glossary: [
      { speaker: "bijak", expression: "pointing", text: "Ketuk kata bergaris bawah di bacaan atau pilih kata di sini. Lihat gambarnya dan coba ucapkan katanya." },
    ],
    matching: [
      { speaker: "bijak", expression: "encouraging", text: "Pilih satu kartu kata lalu ketuk gambar yang cocok. Ucapkan kata itu sambil mengingat artinya." },
    ],
    finished: [
      { speaker: "bijak", expression: "celebrating", text: "Kamu telah mengamati, membuat prediksi, dan mengenal berbagai jenis sampah. Di Bab 2, kamu bisa melihat kembali tebakan awalmu." },
      { speaker: "sigani", expression: "happy", text: "Terima kasih sudah mencari petunjuk dengan teliti!" },
      { speaker: "sianor", expression: "happy", text: "Bagus! Kamu sudah menghubungkan kata dengan gambar." },
      { speaker: "sibertri", expression: "happy", text: "Ingat untuk meminta bantuan guru atau orang dewasa jika menemukan sampah B3, ya!" },
    ],
  } satisfies Record<string, DialogueLine[]>,
  reading: {
    title: "Petunjuk di Taman Sekolah",
    cover: "assets/chapter-1/storybook/03-cover.webp",
    coverAlt: "Tiga tempat sampah terpilah di bawah atap kayu di taman sekolah.",
    /** Rekaman narasi bacaan. Kosong selama rekaman belum tersedia; aplikasi memakai suara browser. */
    audio: null as string | null,
    paragraphs: [
      [
        { text: "Pa|gi" }, { text: " " }, { text: "i|tu," }, { text: " " }, { text: "Ma|i|ra" }, { text: " " },
        { text: "dan" }, { text: " " }, { text: "Ra|ka" }, { text: " " }, { text: "me|nya|pu" }, { text: " " },
        { text: "ta|man" }, { text: " " }, { text: "se|ko|lah." }, { text: " " }, { text: "Me|re|ka" }, { text: " " },
        { text: "me|li|hat" }, { text: " " }, { text: "da|un" }, { text: " " }, { text: "ke|ring" }, { text: " " },
        { text: "di" }, { text: " " }, { text: "de|kat" }, { text: " " }, { text: "bang|ku." },
      ],
      [
        { text: "“Da|un" }, { text: " " }, { text: "i|ni" }, { text: " " }, { text: "ter|ma|suk" }, { text: " " },
        { text: "sam|pah" }, { text: " " }, { text: "or|ga|nik", word: "organik" }, { text: ",” " },
        { text: "ka|ta" }, { text: " " }, { text: "Ma|i|ra." }, { text: " " }, { text: "Ra|ka" }, { text: " " },
        { text: "me|nun|juk" }, { text: " " }, { text: "bo|tol" }, { text: " " }, { text: "plas|tik." }, { text: " " },
        { text: "“Ka|lau" }, { text: " " }, { text: "i|ni" }, { text: " " }, { text: "a|nor|ga|nik", word: "anorganik" }, { text: ",” " },
        { text: "u|jar|nya." }, { text: " " }, { text: "Bo|tol" }, { text: " " }, { text: "i|tu" }, { text: " " },
        { text: "bi|sa" }, { text: " " }, { text: "di|ba|wa" }, { text: " " }, { text: "ke" }, { text: " " },
        { text: "tem|pat" }, { text: " " }, { text: "da|ur| |u|lang", word: "daur-ulang" }, { text: ". " },
        { text: "Me|re|ka" }, { text: " " }, { text: "be|la|jar" }, { text: " " },
        { text: "me|mi|lah| |sam|pah", word: "memilah" }, { text: " " }, { text: "un|tuk" }, { text: " " },
        { text: "men|ja|ga" }, { text: " " }, { text: "ling|kung|an", word: "lingkungan" }, { text: "." },
      ],
      [
        { text: "Di" }, { text: " " }, { text: "ba|wah" }, { text: " " }, { text: "bang|ku," }, { text: " " },
        { text: "Ma|i|ra" }, { text: " " }, { text: "me|li|hat" }, { text: " " }, { text: "ba|te|rai" }, { text: " " },
        { text: "be|kas." }, { text: " " }, { text: "I|tu" }, { text: " " }, { text: "con|toh" }, { text: " " }, { text: "sam|pah" }, { text: " " },
        { text: "B3", word: "b3" }, { text: ". " }, { text: "I|a" }, { text: " " }, { text: "me|min|ta" }, { text: " " },
        { text: "ban|tu|an" }, { text: " " }, { text: "Bu" }, { text: " " }, { text: "Gu|ru." },
      ],
    ] as ReadingSegment[][],
    /** Bacaan dibagi menjadi dua halaman buku pada paragraf dan segmen ini. */
    pageBreak: { paragraph: 1, segment: 22 },
    /** paragraf.segmen.sukukata (mulai 0) => [detikMulai, detikSelesai] pada rekaman. Diisi setelah rekaman tersedia. */
    timings: {} as Record<string, [number, number]>,
    practice: [
      { title: "Diftong", explanation: "Ucapkan dua vokal sebagai satu bunyi luncur dalam satu suku kata.", words: [
        { text: "ba-te-rai", say: "baterai" }, { text: "pu-lau", say: "pulau" }, { text: "am-boi", say: "amboi" }, { text: "sur-vei", say: "survei" },
      ] },
      { title: "Klaster", explanation: "Dua konsonan berdekatan tetap terdengar bunyinya. Coba bunyi pl, tr, dan kr.", words: [
        { text: "plas-tik", say: "plastik" }, { text: "truk", say: "truk" }, { text: "kre-a-tif", say: "kreatif" },
      ] },
      { title: "Gabungan Konsonan", explanation: "Dua huruf mewakili satu bunyi, seperti ng, ny, sy, dan kh.", words: [
        { text: "ke-ring", say: "kering" }, { text: "me-nya-pu", say: "menyapu" }, { text: "sya-rat", say: "syarat" }, { text: "khu-sus", say: "khusus" },
      ] },
    ] as PracticeGroup[],
  },
  glossary: {
    organik: { word: "organik", teacher: "sigani", picture: "daun", definition: "Sampah dari sisa makhluk hidup yang dapat terurai, seperti daun kering dan kulit buah.", example: "Daun kering di taman adalah sampah organik." },
    anorganik: { word: "anorganik", teacher: "sianor", picture: "botol", definition: "Sampah seperti plastik atau logam yang sulit terurai secara alami.", example: "Botol plastik bekas termasuk sampah anorganik." },
    b3: { word: "B3", say: "bé tiga", teacher: "sibertri", picture: "baterai", definition: "B3 adalah bahan berbahaya dan beracun. Sampah yang mengandung B3 perlu ditangani secara khusus. Jika menemukannya, segera beri tahu orang dewasa.", example: "Raka memberi tahu gurunya saat melihat baterai bekas." },
    "daur-ulang": { word: "daur ulang", teacher: "sianor", picture: "kaleng", definition: "Mengolah barang bekas menjadi bahan atau barang baru yang bisa dipakai lagi.", example: "Kaleng bekas dapat dikumpulkan untuk didaur ulang." },
    memilah: { word: "memilah sampah", teacher: "sianor", image: "assets/chapter-1/storybook/02-poster.webp", alt: "Tempat sampah terpisah di taman sekolah.", definition: "Memisahkan sampah berdasarkan jenisnya.", example: "Maira memilah sampah sebelum membuangnya." },
    lingkungan: { word: "lingkungan", teacher: "bijak", image: "assets/chapter-1/storybook/03-prediction.webp", alt: "Jalur di taman sekolah.", definition: "Segala sesuatu yang ada di sekitar kita, seperti udara, tanah, tumbuhan, dan bangunan.", example: "Kami menjaga lingkungan sekolah dengan merawat taman." },
  } as Record<string, GlossaryEntry>,
  /** Kunci gambar => label dan kata glosarium yang cocok. Gambar ada di assets/chapter-1/objects/<kunci>.webp. */
  matching: {
    daun: { label: "Daun kering", word: "organik" },
    pisang: { label: "Kulit pisang", word: "organik" },
    nasi: { label: "Sisa makanan", word: "organik" },
    botol: { label: "Botol plastik", word: "anorganik" },
    kaleng: { label: "Kaleng bekas", word: "anorganik" },
    baterai: { label: "Baterai bekas", word: "b3" },
  } as Record<string, { label: string; word: string }>,
  feedback: {
    correct: "Bagus! Pasanganmu sudah tepat.",
    retry: "Hampir! Dengarkan katanya dan amati gambarnya sekali lagi.",
    complete: "Semua gambar sudah berpasangan!",
    safety: "Jika menemukan baterai bekas, beri tahu guru atau orang dewasa.",
  },
};

export const matchingKeys = Object.keys(chapterOne.matching);
export const matchingWords = [...new Set(Object.values(chapterOne.matching).map((item) => item.word))];

export function objectImage(picture: string): string {
  return `assets/chapter-1/objects/${picture}.webp`;
}
