import type { CharacterId, ContentStatus } from "../types";

// Bab 3 — Aplikasi Nilai Lingkungan, "Pilih Aksimu!" (DRTA: Thinking).
// DRAF: storyboard L-06 menetapkan tiga skenario (kantin: sisa nasi, kulit pisang, botol plastik; rumah: baterai jam dinding
// dan lampu neon putus; taman: daun kering dan bungkus jajan plastik), tetapi kalimat, pilihan aksi, dan penjelasannya
// belum disediakan penyusun. Teks di bawah adalah draf yang dikaitkan dengan cerpen Bab 2, untuk ditinjau.
// Latar memakai ilustrasi yang sudah ada karena ilustrasi khusus tiap skenario belum tersedia.

export interface ActionOption {
  id: string;
  label: string;
  /** "clean" menampilkan animasi lingkungan bersih, "polluted" menampilkan lingkungan tercemar. */
  impact: "clean" | "polluted";
  /** Penjelasan dampak dan nilai yang muncul setelah aksi dipilih. */
  explanation: string;
  /** Gambar benda yang tampak pada animasi dampak. */
  objects: string[];
  /** Nilai moral/keselamatan dari aksi terbaik (umpan balik teks L-06). */
  value?: string;
}

export interface Scenario {
  id: string;
  title: string;
  place: string;
  background: string;
  /** Benda yang tampak dalam skenario (kunci gambar di assets/chapter-1/objects/, atau "lampu"/"bungkus" yang belum punya gambar). */
  items: { key: string; label: string }[];
  situation: string;
  question: string;
  guide: CharacterId;
  actions: ActionOption[];
  /** Kalimat bukti dari bacaan Bab 2 yang mendukung aksi terbaik (ID kalimat). */
  evidence: string[];
  reasons: string[];
}

export const chapterThree = {
  status: "draft" as ContentStatus,
  title: "Bab 3 — Aplikasi Nilai Lingkungan",
  stages: ["Pilih Aksimu!", "Kasus 1 dari 3", "Kasus 2 dari 3", "Kasus 3 dari 3", "Misi Ketiga Selesai"],
  worlds: [
    "assets/adventure/environment/peta-sekolah.webp",
    "assets/chapter-1/environment/gazebo.webp",
    "assets/chapter-1/storybook/04-sibertri.webp",
    "assets/chapter-1/storybook/04-sigani.webp",
    "assets/chapter-1/storybook/08-finish.webp",
  ],
  welcome: [
    { speaker: "bijak", text: "Halo, Sahabat BIJAK! Di misi ini kamu akan memilih aksi untuk tiga masalah sampah: di kantin sekolah, di rumah, dan di taman sekolah." },
    { speaker: "bijak", text: "Ingat kembali cerpen “Misteri Bau di Belakang Kantin” dan infografis tong hijau, kuning, dan merah di Bab 2." },
    { speaker: "bijak", text: "Terapkan pengetahuanmu dari cerita dan infografis! Pilih tindakan memilah sampah yang paling tepat dan aman, lalu amati dampaknya." },
    { speaker: "bijak", text: "Setelah memilih, tuliskan alasanmu, lalu tekan Skenario Berikutnya. Ayo mulai!" },
  ] as { speaker: CharacterId; text: string }[],
  scenarios: [
    {
      id: "kantin",
      title: "Sampah di Kantin Sekolah",
      place: "Kantin Sekolah",
      background: "assets/kantin/belakang-kantin.webp",
      items: [
        { key: "nasi", label: "Sisa nasi" },
        { key: "pisang", label: "Kulit pisang" },
        { key: "botol", label: "Botol plastik" },
      ],
      situation: "Setelah jam istirahat, sisa nasi, kulit pisang, dan botol plastik bercampur di dekat kantin.",
      question: "Aksi memilah mana yang paling tepat?",
      guide: "sianor",
      actions: [
        {
          id: "pilah",
          label: "Sisa nasi dan kulit pisang ke tong hijau, botol plastik ke tong kuning.",
          impact: "clean",
          value: "Nilai: bertanggung jawab dan peduli lingkungan sekolah.",
          explanation: "Tepat! Sampah organik bisa diolah menjadi kompos dan botol plastik bisa didaur ulang. Sampah tidak membusuk bercampur, jadi kantin tidak berbau.",
          objects: [],
        },
        {
          id: "campur",
          label: "Masukkan semuanya ke satu karung, lalu ikat rapat-rapat.",
          impact: "polluted",
          explanation: "Sampah basah yang tertutup rapat tanpa udara akan membusuk, berbau tajam, dan mengundang lalat, seperti di cerita. Coba pilih aksi lain.",
          objects: ["nasi", "pisang", "botol"],
        },
        {
          id: "merah",
          label: "Masukkan semuanya ke tong merah karena tong itu masih kosong.",
          impact: "polluted",
          explanation: "Tong merah khusus untuk sampah B3, seperti baterai bekas dan pecahan lampu. Sisa makanan dan botol bukan sampah B3. Coba pilih aksi lain.",
          objects: ["nasi", "botol"],
        },
      ],
      evidence: ["p2b", "p5b", "p5c"],
      reasons: [
        "Di cerita, sisa makanan yang bercampur dengan botol plastik membusuk dan menimbulkan bau busuk.",
        "Sisa makanan masuk tong hijau agar jadi kompos, botol masuk tong kuning agar didaur ulang.",
      ],
    },
    {
      id: "rumah",
      title: "Baterai dan Lampu Neon di Rumah",
      place: "Rumah",
      background: "assets/chapter-1/storybook/04-sibertri.webp",
      items: [
        { key: "baterai", label: "Baterai jam dinding" },
        { key: "lampu", label: "Lampu neon putus" },
      ],
      situation: "Jam dinding di rumah mati karena baterainya habis. Lampu neon di dapur juga putus.",
      question: "Apa yang sebaiknya kamu lakukan dengan baterai bekas dan lampu neon itu?",
      guide: "sibertri",
      actions: [
        {
          id: "b3",
          label: "Minta bantuan orang tua, simpan keduanya di wadah tertutup bertanda B3, lalu serahkan ke tempat pengumpulan B3.",
          impact: "clean",
          value: "Nilai: berhati-hati menjaga keselamatan diri dan keluarga.",
          explanation: "Tepat! Baterai bekas dan lampu neon termasuk sampah B3. Seperti Sari dan Raka yang memakai sarung tangan dan penjepit, kamu menjaga tangan tetap aman dan tanah tidak tercemar.",
          objects: [],
        },
        {
          id: "dapur",
          label: "Buang baterai dan lampu ke tempat sampah dapur bersama sisa makanan.",
          impact: "polluted",
          explanation: "Zat kimia dari baterai dan lampu neon bisa mencemari tanah. Coba pilih aksi lain.",
          objects: ["baterai", "nasi"],
        },
        {
          id: "tangan",
          label: "Ambil lampu yang pecah dengan tangan kosong supaya cepat selesai.",
          impact: "polluted",
          explanation: "Pecahan lampu bisa melukai tangan. Di cerita, Raka mengingatkan agar tidak menyentuh sampah dengan tangan kosong. Coba pilih aksi lain.",
          objects: ["baterai"],
        },
      ],
      evidence: ["p4b", "p5d"],
      reasons: [
        "Di cerita, baterai bekas dan pecahan lampu dimasukkan ke tong merah agar zat kimianya tidak mencemari tanah.",
        "Raka mengingatkan agar tidak menyentuh sampah dengan tangan kosong, jadi aku meminta bantuan dan memakai pelindung.",
      ],
    },
    {
      id: "taman",
      title: "Daun Kering dan Bungkus Jajan di Taman",
      place: "Taman Sekolah",
      background: "assets/chapter-1/storybook/04-sigani.webp",
      items: [
        { key: "daun", label: "Daun kering" },
        { key: "bungkus", label: "Bungkus jajan plastik" },
      ],
      situation: "Pagi ini, taman sekolah penuh guguran daun kering dan bungkus jajan plastik.",
      question: "Aksi mana yang paling baik untuk taman sekolahmu?",
      guide: "sigani",
      actions: [
        {
          id: "pilah",
          label: "Daun kering ke tong hijau untuk dijadikan kompos, bungkus jajan plastik ke tong kuning.",
          impact: "clean",
          value: "Nilai: peduli menjaga kebersihan dan keindahan taman sekolah.",
          explanation: "Tepat! Daun kering adalah sampah organik yang bisa menjadi kompos, dan plastik dipisahkan agar bisa didaur ulang. Taman jadi bersih dan rapi.",
          objects: [],
        },
        {
          id: "bakar",
          label: "Kumpulkan semuanya, lalu bakar di pojok taman.",
          impact: "polluted",
          explanation: "Asap dari pembakaran plastik mengotori udara dan mengganggu pernapasan. Coba pilih aksi lain.",
          objects: ["daun"],
        },
        {
          id: "biarkan",
          label: "Biarkan saja, nanti juga hilang sendiri.",
          impact: "polluted",
          explanation: "Plastik sangat sulit terurai, bisa puluhan sampai ratusan tahun. Taman tetap kotor. Coba pilih aksi lain.",
          objects: ["daun"],
        },
      ],
      evidence: ["p5b", "p5c", "p6c"],
      reasons: [
        "Di cerita, sampah organik masuk tong hijau agar dapat diolah menjadi pupuk kompos.",
        "Plastik masuk tong kuning agar bisa didaur ulang, karena plastik sulit terurai di tanah.",
      ],
    },
  ] as Scenario[],
  finish: "Kamu sudah memilih aksi terbaik untuk tiga masalah sampah dan menjelaskan alasannya dengan bukti dari cerpen dan infografis.",
};
