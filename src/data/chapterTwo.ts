import type { CharacterId, ContentStatus } from "../types";

// Bab 2 — Eksplorasi Isi Bacaan (DRTA: Reading & Prove).
// Cerpen, kunci stabilo, pasangan sebab-akibat, dan infografis diambil dari Lampiran dokumen rancangan produk.

export interface StorySegment {
  title: string;
  /** Gambar bagian cerita (alamat di folder public). */
  art: string;
  artAlt: string;
  checkpoint?: string;
  /** Rekaman narasi bagian ini, bila sudah tersedia. */
  audio?: string;
  /** p1 => { p1a: "kalimat", ... } */
  paragraphs: Record<string, Record<string, string>>;
}

export type EvidenceKind = "explicit" | "implicit";

// Naskah cerpen diambil apa adanya dari Lampiran dokumen rancangan produk ("Naskah Cerpen Bertahap 3 Segmen"),
// lalu dipecah per kalimat supaya bisa ditandai dengan Stabilo Digital. Gambar diambil dari video pemantik.
const segments: Record<number, StorySegment> = {
  1: {
    title: "Terungkapnya Biang Bau",
    art: "assets/kantin/pak-joko.webp",
    artAlt: "Sari, Raka, dan seorang teman berbicara dengan Pak Joko yang memegang sapu di belakang kantin.",
    checkpoint:
      "Penyebab bau sudah terungkap! Sekarang, Sari dan Raka melihat ada baterai bekas dan pecahan lampu di tumpukan sampah itu. Menurutmu, bagaimana cara mereka membereskannya sebelum wali murid datang besok?",
    paragraphs: {
      p1: {
        p1a: "“Pak Joko, kami sudah menemukan penyebab baunya!” seru Raka penuh semangat setelah berbisik kepada Sari.",
        p1b: "Pak Joko yang sedang memegang sapu lidi menoleh keheranan.",
      },
      p2: {
        p2a: "Sari pun menjelaskan bahwa jejak kaki kecil di tanah memang milik kucing yang sempat mengais karung sampah, tetapi bukan itu sumber bau menyengatnya.",
        p2b: "Bau busuk muncul karena sisa makanan dan kulit pisang di dalam tong besar membusuk lalu bercampur dengan botol plastik.",
        p2c: "Sampah basah yang tertutup rapat itu tidak mendapat udara, sehingga menghasilkan gas berbau tajam dan mengundang kerumunan lalat.",
      },
      p3: {
        p3a: "Pak Joko mengangguk sambil melirik ke pojok halaman.",
        p3b: "“Truk pengangkut sampah memang terlambat datang sejak Jumat, Nak.",
        p3c: "Sementara itu, tiga tong sampah warna-warni di pojok jarang dipakai karena label tulisannya sudah pudar dan berdebu, akibatnya murid-murid bingung harus membuang sampah ke mana.”",
      },
    },
  },
  2: {
    title: "Aksi Pemilahan yang Aman",
    art: "assets/kantin/tumpukan-sampah.webp",
    artAlt: "Tumpukan sampah bercampur: kulit pisang, botol plastik, baterai bekas, dan lampu neon.",
    checkpoint:
      "Sampah sudah dipilah ke dalam tiga tong. Agar warga sekolah tidak salah membuang sampah lagi di kemudian hari, apa langkah terakhir yang akan dilakukan Sari dan Raka?",
    paragraphs: {
      p4: {
        p4a: "“Kalau begitu, ayo kita lakukan pemilahan sekarang juga sebelum kunjungan wali murid besok pagi!” ajak Sari.",
        p4b: "Sebelum mulai bekerja, Raka mengingatkan agar tidak ada yang menyentuh tumpukan sampah dengan tangan kosong.",
        p4c: "Mereka meminta bantuan Pak Joko mengambil sarung tangan karet tebal, penjepit sampah, sapu, dan pengki dari gudang.",
      },
      p5: {
        p5a: "Dengan hati-hati, mereka memisahkan sampah berdasarkan jenisnya.",
        p5b: "Sisa makanan dan kulit pisang dimasukkan ke tong hijau sebagai sampah organik agar dapat diolah menjadi pupuk kompos.",
        p5c: "Botol minuman dan kemasan plastik bersih dikumpulkan ke tong kuning sebagai sampah anorganik yang siap didaur ulang.",
        p5d: "Sementara itu, baterai bekas dan pecahan lampu neon dipungut memakai penjepit lalu dimasukkan ke tong merah khusus limbah B3 agar zat kimianya tidak menyebabkan pencemaran tanah.",
      },
    },
  },
  3: {
    title: "Wajah Baru Belakang Kantin",
    art: "assets/chapter-1/storybook/02-poster.webp",
    artAlt: "Tiga tong sampah hijau, kuning, dan merah yang bersih dengan tanda panduan di atasnya.",
    paragraphs: {
      p6: {
        p6a: "Setelah seluruh sampah masuk ke tong yang tepat, pekerjaan mereka belum selesai.",
        p6b: "Sari dan Raka mencuci permukaan luar ketiga tong sampah hingga bersih dari debu.",
        p6c: "Mereka lalu membuat poster panduan bergambar dengan tulisan besar dan instruksi yang jelas, kemudian menempelkannya tepat di atas masing-masing tong.",
      },
      p7: {
        p7a: "Keesokan paginya, saat para wali murid mulai berdatangan dan suasana sekolah menjadi ramai, area belakang kantin tampak bersih, rapi, dan udaranya kembali segar.",
        p7b: "Pengelolaan sampah yang tertib membuat SD Harapan siap menyambut tamu dengan bangga.",
      },
    },
  },
};

const segmentCount = 3;

export interface InfographicBin {
  speaker: CharacterId;
  color: "hijau" | "kuning" | "merah";
  title: string;
  kind: string;
  /** Ciri utama. */
  trait: string;
  examples: string;
  /** Dampak dan penanganan. */
  handling: string;
  /** Gambar contoh benda (kunci di assets/chapter-1/objects/). */
  pictures: string[];
  warning?: string;
}

export const chapterTwo = {
  status: "draft" as ContentStatus,
  title: "Bab 2 — Eksplorasi Isi Bacaan (Tersurat & Tersirat)",
  readingTitle: "Misteri Bau di Belakang Kantin",
  /** Penanda cerita. Ganti bila naskah cerpen diganti, supaya progres lama tidak tercampur. */
  storyId: "misteri-bau-kantin-3seg",
  /** Penanda versi lama (Segmen 2 & 3 masih satu tahap). Progresnya dipindahkan, bukan dihapus. */
  previousStoryId: "misteri-bau-kantin",
  segmentCount,
  stages: [
    "Selamat Datang di Perpustakaan",
    "Baca Cerita — Segmen 1",
    "Baca Cerita — Segmen 2",
    "Baca Cerita — Segmen 3",
    "Jelajahi Infografis",
    "Cek & Buktikan Prediksimu",
    "Detektif Bacaan — Stabilo Digital",
    "Hubungkan Sebab & Akibat",
    "Misi Kedua Selesai",
  ],
  /** Gambar latar tiap tahap (assets/chapter-2/environment/<nama>.webp). */
  worlds: ["entrance", "desk", "reading-nook", "desk", "information", "desk", "reading-nook", "activity", "finish"],
  segments: Object.fromEntries(
    Object.entries(segments).filter(([number]) => Number(number) <= segmentCount),
  ) as Record<number, StorySegment>,
  /** Infografis "Panduan Memilah Sampah 3 Warna", sesuai tabel spesifikasi pada Lampiran dokumen rancangan. */
  infographicTitle: "Panduan Memilah Sampah 3 Warna",
  infographic: [
    {
      speaker: "sigani",
      color: "hijau",
      title: "Tong Hijau",
      kind: "Sampah Organik",
      trait: "Berasal dari makhluk hidup; mudah membusuk secara alami.",
      examples: "Sisa nasi/makanan, kulit pisang, daun kering, potongan sayuran.",
      handling: "Cepat membusuk dan berbau tajam jika tertutup tanpa udara; dapat diolah menjadi pupuk kompos.",
      pictures: ["nasi", "pisang", "daun"],
    },
    {
      speaker: "sianor",
      color: "kuning",
      title: "Tong Kuning",
      kind: "Sampah Anorganik",
      trait: "Benda buatan pabrik; sangat sulit terurai di tanah.",
      examples: "Botol plastik minuman, gelas kemasan, kaleng, kardus/kertas bersih.",
      handling: "Membutuhkan waktu puluhan hingga ratusan tahun untuk terurai; dipisahkan untuk didaur ulang.",
      pictures: ["botol", "kaleng"],
    },
    {
      speaker: "sibertri",
      color: "merah",
      title: "Tong Merah",
      kind: "Sampah B3 (Bahan Berbahaya & Beracun)",
      trait: "Mengandung zat kimia beracun atau berisiko melukai tubuh.",
      examples: "Baterai bekas, pecahan lampu neon, kaleng obat nyamuk, limbah elektronik.",
      handling: "Gunakan penjepit/sarung tangan agar tidak melukai tangan dan mencemari tanah.",
      pictures: ["baterai"],
      warning: "Jangan disentuh dengan tangan kosong!",
    },
  ] as InfographicBin[],
  evidence: {
    explicit: {
      label: "Informasi Tersurat",
      prompt: "Stabilo biru satu kalimat yang langsung menyebutkan penyebab bau, alasan tong jarang dipakai, atau tong tempat sampah dimasukkan.",
      valid: ["p2b", "p3c", "p5b", "p5c", "p5d"],
      hint: "Lihat lagi Segmen 1 (paragraf 2–3) atau Segmen 2 (paragraf 5). Cari kalimat yang memakai kata “karena” atau menyebut tong hijau, kuning, dan merah.",
    },
    implicit: {
      label: "Informasi Tersirat",
      prompt: "Sari dan Raka teliti menjaga keselamatan dan peduli pada warga sekolah. Stabilo oranye satu kalimat yang menunjukkan sikap itu.",
      valid: ["p4b", "p4c", "p6c"],
      hint: "Lihat lagi Segmen 2 (paragraf 4) atau Segmen 3 (paragraf 6). Cari tindakan untuk melindungi tangan, atau cara membantu warga sekolah agar tidak salah membuang sampah.",
    },
  } as Record<EvidenceKind, { label: string; prompt: string; valid: string[]; hint: string }>,
  // Pasangan kartu sebab-akibat sesuai Lampiran dokumen rancangan.
  pairs: {
    // sentence: kalimat majemuk sebab-akibat yang terbentuk setelah kartu dipasangkan (karena, sehingga, akibatnya).
    bau: { cause: "Sisa makanan membusuk di dalam karung tertutup tanpa udara.", effect: "Muncul gas berbau tajam yang mengundang kerumunan lalat.", paragraph: "2", segment: 1, symbol: "≋", sentence: "Sisa makanan membusuk di dalam karung tertutup tanpa udara, sehingga muncul gas berbau tajam yang mengundang kerumunan lalat.", connector: "sehingga" },
    label: { cause: "Label tulisan pada tiga tong warna sudah pudar dan berdebu.", effect: "Murid-murid bingung harus membuang sampah ke tong yang mana.", paragraph: "3", segment: 1, symbol: "?", sentence: "Label tulisan pada tiga tong warna sudah pudar dan berdebu, akibatnya murid-murid bingung harus membuang sampah ke tong yang mana.", connector: "akibatnya" },
    b3: { cause: "Baterai bekas dan pecahan lampu dipisahkan ke dalam tong merah.", effect: "Zat kimia berbahaya tidak mencemari tanah di lingkungan sekolah.", paragraph: "5", segment: 2, symbol: "⚠", sentence: "Zat kimia berbahaya tidak mencemari tanah di lingkungan sekolah karena baterai bekas dan pecahan lampu dipisahkan ke dalam tong merah.", connector: "karena" },
  } as Record<string, { cause: string; effect: string; paragraph: string; segment: number; symbol: string; sentence: string; connector: string }>,
  welcome: [
    { speaker: "bijak", text: "Halo, Sahabat BIJAK! Selamat datang di perpustakaan petualangan!" },
    { speaker: "bijak", text: "Masih ingat tebakanmu di Bab 1 tentang bau di belakang kantin? Ayo baca cerpen “Misteri Bau di Belakang Kantin” untuk membuktikannya." },
    { speaker: "bijak", text: "Cerpennya ada tiga segmen: Segmen 1, Segmen 2, lalu Segmen 3, kemudian Infografis. Di akhir Segmen 1 dan 2, tulis dulu tebakanmu sebelum menekan Lanjut Segmen." },
    { speaker: "bijak", text: "Baca cerita Sari dan Raka bagian demi bagian. Perbesar infografisnya, cek tebakanmu tadi, dan tandai kalimat buktinya dengan Stabilo Digital!" },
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
