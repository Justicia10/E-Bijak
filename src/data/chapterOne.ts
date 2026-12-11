import type { ContentStatus, DialogueLine } from "../types";

// Bab 1 — Fenomena Sampah & Membaca Fasih (DRTA: Direct & Predict).
// Tema mengikuti video pemantik "Misteri Bau di Belakang Kantin" (Sari, Raka, dan Pak Joko di SD Harapan).
// Teks pemantik, pilihan tersangka, dan tebakan masih berstatus draf untuk ditinjau penyusun.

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

/**
 * Mengubah teks bacaan menjadi segmen kata.
 * Suku kata dipisah "|", kata glosarium ditulis [su|ku ka|ta=kunci], dan "//" menandai pindah halaman buku.
 */
function readingFrom(paragraphs: string[]): { paragraphs: ReadingSegment[][]; pageBreak: { paragraph: number; segment: number } } {
  let pageBreak = { paragraph: paragraphs.length - 1, segment: 0 };
  const result = paragraphs.map((paragraph, paragraphIndex) => {
    const segments: ReadingSegment[] = [];
    const pattern = /\[([^\]=]+)=([^\]]+)\]([^\s[]*)|(\/\/)|(\S+)/g;
    for (const match of paragraph.matchAll(pattern)) {
      if (match[4]) {
        pageBreak = { paragraph: paragraphIndex, segment: segments.length };
        continue;
      }
      if (segments.length) segments.push({ text: " " });
      if (match[1]) {
        segments.push({ text: match[1].replace(/ /g, "| |"), word: match[2] });
        if (match[3]) segments.push({ text: match[3] });
      } else {
        segments.push({ text: match[5] });
      }
    }
    return segments;
  });
  return { paragraphs: result, pageBreak };
}

const pemantik = readingFrom([
  "Be|sok a|da kun|jung|an wa|li mu|rid di SD Ha|rap|an. Pa|gi i|tu, Sa|ri dan Ra|ka men|ci|um ba|u me|nye|ngat da|ri be|la|kang kan|tin.",
  "La|lat ber|ke|ru|mun di a|tas tong be|sar. Si|sa na|si dan ku|lit pi|sang ter|ma|suk sam|pah [or|ga|nik=organik]. // Bo|tol plas|tik ter|ma|suk sam|pah [a|nor|ga|nik=anorganik] yang bi|sa [di|da|ur u|lang=daur-ulang].",
  "Ra|ka ju|ga me|li|hat ba|te|rai be|kas dan lam|pu ne|on. I|tu con|toh sam|pah [B3=b3], ja|di ja|ngan di|sen|tuh de|ngan ta|ngan ko|song! In|struk|si di ti|ga tong war|na su|dah pu|dar. A|yo la|ku|kan [pe|mi|lah|an=pemilahan] sam|pah un|tuk men|ja|ga [ling|kung|an=lingkungan]!",
]);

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
    title: "Misteri Bau di Belakang Kantin",
    poster: "assets/kantin/gerbang.webp",
    alt: "Gerbang SD Harapan dengan papan bertuliskan Besok: Kunjungan Wali Murid.",
    /** Video pemantik dari penyusun, sudah dikompres ke 720p. Kosongkan (null) untuk memakai gambar saja. */
    source: "video/misteri-bau-kantin.mp4" as string | null,
    captions: null as string | null,
    /** Jeda Interaktif 1 (detik ke-52): video berhenti dan siswa memilih tersangka sementara. */
    pauseAt: 52,
    suspectPrompt: "Jeda dulu! Siapa tersangka sementara penyebab bau di belakang kantin?",
    suspects: [
      { id: "kucing", label: "Kucing", icon: "🐱" },
      { id: "tikus", label: "Tikus", icon: "🐭" },
      { id: "truk", label: "Truk sampah terlambat", icon: "🚚" },
      { id: "belum-tahu", label: "Belum tahu", icon: "❓" },
    ],
    /** Jeda Interaktif 2 (akhir video): sampul cerita. */
    cover: "assets/kantin/sari-raka.webp",
    coverAlt: "Sari dan Raka berdiri di belakang kantin, di dekat tong sampah dan tiga tong warna.",
    coverText: "Apa sebenarnya sumber bau itu, dan apa yang akan dilakukan Sari dan Raka? Tulis tebakanmu di tahap berikutnya!",
    /** Gambar petunjuk yang bisa dibuka lagi saat menulis tebakan. */
    clue: "assets/kantin/belakang-kantin.webp",
    clueAlt: "Belakang kantin: tong sampah penuh, karung sobek, jejak kaki kecil, dan tiga tong warna di pojok.",
  },
  prediction: {
    prompt: "Menurutmu, apa penyebab bau di belakang kantin? Apa yang akan dilakukan Sari dan Raka? Tulis juga alasanmu.",
    /** Kolom "Tebak Isi Bacaan!" sesuai storyboard L-04: penyebab bau, rencana aksi, alasan, dan tingkat keyakinan. */
    fields: [
      { id: "cause", label: "Penyebab bau", placeholder: "Menurutku baunya berasal dari …" },
      { id: "plan", label: "Rencana aksi Sari & Raka", placeholder: "Sari dan Raka akan …" },
      { id: "reason", label: "Alasanku", placeholder: "Karena di video aku melihat …" },
    ],
    confidence: ["Sangat yakin", "Cukup yakin", "Belum yakin"],
    starter: "Menurutku baunya berasal dari … Sari dan Raka akan … karena aku melihat …",
    allowText: true,
    /** Pilihan tebakan siap pilih. Kosong berarti siswa menulis tebakannya sendiri. */
    choices: {} as Record<string, string>,
  },
  dialogue: {
    opening: [
      { speaker: "bijak", expression: "happy", text: "Halo, Sahabat BIJAK! Ada misteri di SD Harapan: bau menyengat muncul di belakang kantin, padahal besok ada kunjungan wali murid!" },
      { speaker: "bijak", expression: "pointing", text: "Simak video Misteri Bau di Belakang Kantin! Jawab pertanyaan jeda, lalu tulis tebakanmu sebelum membaca ceritanya di Bab 2." },
      { speaker: "bijak", expression: "thinking", text: "Video akan berhenti sebentar untuk menanyakan tebakanmu. Simpan dugaanmu agar nanti bisa kamu buktikan di Bab 2." },
    ],
    poster: [
      { speaker: "bijak", expression: "pointing", text: "Perhatikan lalat, jejak kaki kecil, dan tiga tong warna di pojok. Semuanya bisa jadi petunjuk!" },
    ],
    prediction: [
      { speaker: "bijak", expression: "thinking", text: "Ingat lagi isi video tadi. Sebutkan satu petunjuk yang mendukung tebakanmu." },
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
    title: "Misteri Bau di Belakang Kantin",
    cover: "assets/kantin/sari-raka.webp",
    coverAlt: "Sari dan Raka berdiri di belakang kantin, di dekat tong sampah yang penuh.",
    /** Rekaman narasi bacaan. Kosong selama rekaman belum tersedia; aplikasi memakai suara browser. */
    audio: null as string | null,
    paragraphs: pemantik.paragraphs,
    /** Bacaan dibagi menjadi dua halaman buku pada paragraf dan segmen ini. */
    pageBreak: pemantik.pageBreak,
    /** paragraf.segmen.sukukata (mulai 0) => [detikMulai, detikSelesai] pada rekaman. Diisi setelah rekaman tersedia. */
    timings: {} as Record<string, [number, number]>,
    practice: [
      { title: "Diftong", explanation: "Ucapkan dua vokal sebagai satu bunyi luncur dalam satu suku kata.", words: [
        { text: "ba-te-rai", say: "baterai" }, { text: "ka-lau", say: "kalau" }, { text: "pu-lau", say: "pulau" }, { text: "sur-vei", say: "survei" },
      ] },
      { title: "Klaster", explanation: "Dua konsonan berdekatan tetap terdengar bunyinya. Coba bunyi pl, tr, dan str.", words: [
        { text: "plas-tik", say: "plastik" }, { text: "truk", say: "truk" }, { text: "in-struk-si", say: "instruksi" },
      ] },
      { title: "Gabungan Konsonan", explanation: "Dua huruf mewakili satu bunyi, seperti ng dan ny.", words: [
        { text: "kan-tin", say: "kantin" }, { text: "me-nye-ngat", say: "menyengat" }, { text: "kun-jung-an", say: "kunjungan" }, { text: "ber-ke-ru-mun", say: "berkerumun" },
      ] },
    ] as PracticeGroup[],
  },
  glossary: {
    organik: { word: "organik", teacher: "sigani", picture: "daun", definition: "Sampah dari sisa makhluk hidup yang dapat terurai, seperti daun kering dan kulit buah.", example: "Sisa nasi dan kulit pisang di belakang kantin adalah sampah organik." },
    anorganik: { word: "anorganik", teacher: "sianor", picture: "botol", definition: "Sampah seperti plastik atau logam yang sulit terurai secara alami.", example: "Botol plastik bekas minuman termasuk sampah anorganik." },
    b3: { word: "B3", say: "bé tiga", teacher: "sibertri", picture: "baterai", definition: "B3 adalah bahan berbahaya dan beracun. Sampah yang mengandung B3 perlu ditangani secara khusus. Jika menemukannya, segera beri tahu orang dewasa.", example: "Raka tidak menyentuh baterai bekas dan pecahan lampu dengan tangan kosong." },
    "daur-ulang": { word: "daur ulang", teacher: "sianor", picture: "kaleng", definition: "Mengolah barang bekas menjadi bahan atau barang baru yang bisa dipakai lagi.", example: "Botol plastik di tong kuning siap didaur ulang." },
    memilah: { word: "memilah sampah", teacher: "sianor", image: "assets/chapter-1/storybook/02-poster.webp", alt: "Tempat sampah terpisah di taman sekolah.", definition: "Memisahkan sampah berdasarkan jenisnya.", example: "Sari dan Raka memilah sampah ke tong hijau, kuning, dan merah." },
    pemilahan: { word: "pemilahan", teacher: "sianor", image: "assets/kantin/tumpukan-sampah.webp", alt: "Tumpukan sampah bercampur yang perlu dipilah.", definition: "Imbuhan pe-an + pilah menjadi pemilahan, artinya proses atau kegiatan memilah. Imbuhan pe-an membuat kata kerja menjadi kata benda.", example: "“Ayo kita lakukan pemilahan sekarang juga!” ajak Sari." },
    lingkungan: { word: "lingkungan", teacher: "bijak", image: "assets/chapter-1/storybook/03-prediction.webp", alt: "Jalur di taman sekolah.", definition: "Segala sesuatu yang ada di sekitar kita, seperti udara, tanah, tumbuhan, dan bangunan.", example: "Sari dan Raka menjaga lingkungan sekolah tetap bersih." },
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
