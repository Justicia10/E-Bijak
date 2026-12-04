import type { CharacterId, ContentStatus } from "../types";

// Bab 3 — Aplikasi Nilai Lingkungan, "Pilih Aksimu!" (DRTA: Thinking).
// DRAF: rancangan produk menyebut tiga skenario (sampah kantin, baterai bekas di rumah, daun dan sisa makanan di taman),
// tetapi teks skenario, pilihan aksi, dan penjelasannya belum disediakan penyusun. Teks di bawah adalah draf untuk ditinjau.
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
}

export interface Scenario {
  id: string;
  title: string;
  place: string;
  background: string;
  /** Benda yang tampak dalam skenario (kunci gambar di assets/chapter-1/objects/ atau "lampu"). */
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
    "assets/chapter-1/environment/sampul.webp",
    "assets/chapter-1/environment/garden-storybook.webp",
    "assets/chapter-1/storybook/08-finish.webp",
  ],
  welcome: [
    { speaker: "bijak", text: "Halo, Sahabat BIJAK! Di misi ini kamu akan memilih aksi untuk tiga masalah sampah di sekolah dan di rumah." },
    { speaker: "bijak", text: "Ingat kembali bukti dari cerita Maira dan Raka di Bab 2. Pikirkan dampak tiap aksi sebelum memilih." },
    { speaker: "bijak", text: "Setelah memilih, lihat dampaknya, lalu tuliskan alasanmu. Ayo mulai!" },
  ] as { speaker: CharacterId; text: string }[],
  scenarios: [
    {
      id: "kantin",
      title: "Sampah di Kantin Sekolah",
      place: "Sekolah",
      background: "assets/chapter-1/environment/gazebo.webp",
      items: [
        { key: "botol", label: "Botol plastik" },
        { key: "pisang", label: "Kulit pisang" },
        { key: "lampu", label: "Pecahan lampu" },
      ],
      situation: "Di kantin sekolah ada botol plastik, kulit pisang, dan pecahan lampu.",
      question: "Aksi memilah mana yang paling tepat kamu lakukan?",
      guide: "sianor",
      actions: [
        {
          id: "pilah",
          label: "Kulit pisang ke tempat sampah organik, botol ke anorganik, lalu beri tahu guru tentang pecahan lampu.",
          impact: "clean",
          explanation: "Tepat! Sampah terpilah sesuai jenisnya dan pecahan lampu ditangani orang dewasa. Seperti Maira, kamu meminta bantuan untuk benda yang berbahaya.",
          objects: [],
        },
        {
          id: "campur",
          label: "Masukkan semua sampah ke satu tempat sampah supaya cepat.",
          impact: "polluted",
          explanation: "Sampah yang tercampur sulit didaur ulang dan pecahan lampu bisa melukai petugas kebersihan. Coba pilih aksi lain.",
          objects: ["botol", "pisang"],
        },
        {
          id: "pungut",
          label: "Pungut pecahan lampu dengan tangan, lalu buang bersama botol.",
          impact: "polluted",
          explanation: "Pecahan lampu termasuk benda berbahaya. Jangan menyentuhnya sendiri. Coba pilih aksi lain.",
          objects: ["botol"],
        },
      ],
      evidence: ["p2c", "p3b"],
      reasons: [
        "Di cerita, botol plastik bisa dibawa ke tempat daur ulang, jadi botol perlu dipisahkan.",
        "Maira meminta bantuan Bu Guru untuk benda berbahaya, jadi aku memberi tahu guru.",
      ],
    },
    {
      id: "baterai",
      title: "Baterai Bekas di Rumah",
      place: "Rumah",
      background: "assets/chapter-1/environment/sampul.webp",
      items: [
        { key: "baterai", label: "Baterai bekas" },
        { key: "nasi", label: "Sisa makanan" },
      ],
      situation: "Mainan adikmu rusak. Di meja ada baterai bekas dari mainan itu dan sisa makanan di piring.",
      question: "Apa yang sebaiknya kamu lakukan dengan baterai bekas itu?",
      guide: "sibertri",
      actions: [
        {
          id: "simpan",
          label: "Simpan baterai di wadah tertutup, jauhkan dari adik, lalu minta orang tua menyerahkannya ke tempat pengumpulan B3.",
          impact: "clean",
          explanation: "Tepat! Baterai bekas termasuk sampah B3 dan perlu ditangani orang dewasa, seperti pesan Bu Guru di cerita.",
          objects: [],
        },
        {
          id: "dapur",
          label: "Buang baterai ke tempat sampah dapur bersama sisa makanan.",
          impact: "polluted",
          explanation: "Baterai yang tercampur sampah lain bisa mencemari tanah dan air. Coba pilih aksi lain.",
          objects: ["baterai", "nasi"],
        },
        {
          id: "kubur",
          label: "Kubur baterai di halaman supaya tidak terlihat.",
          impact: "polluted",
          explanation: "Bahan berbahaya di dalam baterai bisa meresap ke tanah. Coba pilih aksi lain.",
          objects: ["baterai"],
        },
      ],
      evidence: ["p4a"],
      reasons: [
        "Bu Guru menjelaskan bahwa baterai bekas perlu ditangani orang dewasa.",
        "Baterai bekas termasuk sampah B3 yang berbahaya dan beracun.",
      ],
    },
    {
      id: "taman",
      title: "Daun dan Sisa Makanan di Taman",
      place: "Sekolah",
      background: "assets/chapter-1/environment/garden-storybook.webp",
      items: [
        { key: "daun", label: "Daun kering" },
        { key: "nasi", label: "Sisa makanan" },
        { key: "pisang", label: "Kulit pisang" },
      ],
      situation: "Setelah jam istirahat, taman sekolah penuh daun kering, kulit pisang, dan sisa makanan.",
      question: "Aksi mana yang paling baik untuk taman sekolahmu?",
      guide: "sigani",
      actions: [
        {
          id: "kompos",
          label: "Kumpulkan daun dan sisa makanan, lalu olah menjadi kompos untuk tanaman di taman.",
          impact: "clean",
          explanation: "Tepat! Sampah organik dapat terurai dan kompos membantu tanaman tumbuh, sama seperti di cerita.",
          objects: [],
        },
        {
          id: "bakar",
          label: "Bakar tumpukan daun dan sisa makanan.",
          impact: "polluted",
          explanation: "Asap pembakaran mengotori udara dan mengganggu pernapasan. Coba pilih aksi lain.",
          objects: ["daun"],
        },
        {
          id: "biarkan",
          label: "Biarkan saja karena nanti akan hilang sendiri.",
          impact: "polluted",
          explanation: "Sampah yang dibiarkan berserakan membuat taman kotor dan mengundang lalat. Coba pilih aksi lain.",
          objects: ["daun", "pisang", "nasi"],
        },
      ],
      evidence: ["p5a", "p6b"],
      reasons: [
        "Di cerita, daun kering diolah menjadi kompos yang membantu tanaman tumbuh.",
        "Setelah sampah dipilah dan dibuang ke tempatnya, taman tampak lebih bersih.",
      ],
    },
  ] as Scenario[],
  finish: "Kamu sudah memilih aksi terbaik untuk tiga masalah sampah dan menjelaskan alasannya dengan bukti dari bacaan.",
};
