// Capaian Pembelajaran, Tujuan Pembelajaran, dan Indikator Tujuan Pembelajaran.
// Sumber: dokumen "Penyusunan Draft Produk" E-BIJAK (Langkah 1).

export const curriculum = {
  subject: "Bahasa Indonesia",
  audience: "Peserta Didik SD/MI Kelas V (Fase C)",
  approach: "Deep Learning dengan model Directed Reading Thinking Activity (DRTA)",
  cpSource: "SK BSKAP 2025 No. 26 — Elemen Membaca dan Memirsa, Fase C",
  /** Keterkaitan dengan buku siswa Bahasa Indonesia Kelas V. */
  book: "Materi E-BIJAK berkaitan dengan bab bertema Sayangi Bumi pada buku Bahasa Indonesia Kelas V. Bacaan, infografis, dan latihannya memakai topik memilah sampah.",
  cp: "Membaca kata-kata dengan berbagai pola kombinasi huruf dengan fasih dari bacaan dan/atau tayangan yang dipirsa; dan menganalisis informasi serta nilai-nilai dalam teks sastra dan nonsastra berwujud teks visual dan/atau audiovisual.",
  tp: "Membaca kata-kata dengan berbagai pola kombinasi huruf secara fasih, memahami kosakata memilah sampah, serta menganalisis informasi dan nilai-nilai kepedulian lingkungan dari teks bacaan bertema sayang lingkungan.",
  itp: [
    { text: "Membaca kata-kata dengan berbagai pola kombinasi huruf serta mengenali dan menjelaskan makna kosakata memilah sampah dari bacaan secara fasih dan tepat.", level: "Memahami", chapter: "Bab 1" },
    { text: "Mengidentifikasi dan menghubungkan informasi penting (tersirat/tersurat) serta hubungan sebab-akibat dari teks sastra (cerpen) dan nonsastra (infografis) bertema sayangi bumi.", level: "Memahami/Mengaplikasikan", chapter: "Bab 2" },
    { text: "Menganalisis nilai-nilai dan pesan sikap peduli lingkungan serta keselamatan dalam bacaan lalu menerapkannya pada situasi nyata di sekitar.", level: "Mengaplikasi", chapter: "Bab 3" },
    { text: "Merefleksikan kebiasaan membaca dan sikap peduli lingkungan sehari-hari setelah mempelajari teks bacaan.", level: "Merefleksi", chapter: "Bab 4" },
  ],
  principles: [
    { name: "Mindful", text: "Fokus mengamati, menyimak pelafalan, dan menimbang dampak sebelum bertindak." },
    { name: "Meaningful", text: "Memahami kosakata dan bukti bacaan dalam konteks nyata di sekolah dan rumah." },
    { name: "Joyful", text: "Belajar lewat cerita bergambar, permainan, simulasi, dan apresiasi capaian." },
  ],
};

/** Petunjuk penggunaan tombol (L-03, tab Petunjuk). */
export const guideItems = [
  { icon: "›", title: "Selanjutnya dan Kembali", text: "Tekan Selanjutnya untuk membuka tahap berikutnya dan Kembali untuk melihat tahap sebelumnya." },
  { icon: "▦", title: "Daftar Isi", text: "Daftar Isi muncul setelah kamu masuk. Ketuk kartu bab untuk langsung membuka bab itu. Tombol Daftar Isi di setiap bab membukanya lagi." },
  { icon: "♪", title: "Suara", text: "Tombol suara menyalakan atau mematikan efek suara. Atur musik, suara pemandu, dan animasi di Pengaturan." },
  { icon: "▶", title: "Dengarkan Bacaan", text: "Tombol Dengarkan membacakan bacaan atau petunjuk. Pilih kecepatan normal atau pelan, lalu tirukan." },
  { icon: "?", title: "Glosarium", text: "Kata bergaris bawah bisa diketuk untuk melihat arti, gambar, dan cara membacanya." },
  { icon: "+", title: "Perbesar", text: "Infografis bisa diperbesar dan digeser supaya tulisannya terlihat jelas." },
  { icon: "🖍", title: "Stabilo Digital", text: "Pilih stabilo biru untuk fakta yang tertulis langsung (tersurat) atau oranye untuk pesan tersembunyi (tersirat), lalu ketuk kalimat buktinya." },
];

/** Misi pada Peta Petualangan, yang sekaligus menjadi Daftar Isi Interaktif. */
export const missions = [
  { slug: "amati-prediksi", number: "01", chapter: "Bab 1", title: "Amati & Prediksi", location: "Taman Sekolah", color: "daun", stage: "Direct & Predict", icon: "🎬", tocTitle: "Fenomena Sampah & Membaca Fasih", summary: "Tonton video, tebak penyebab bau, dan kenali kata-kata baru." },
  { slug: "eksplorasi-bacaan", number: "02", chapter: "Bab 2", title: "Eksplorasi Bacaan", location: "Perpustakaan", color: "langit", stage: "Reading & Prove", icon: "📖", tocTitle: "Eksplorasi Isi Bacaan", summary: "Baca cerpen, perbesar infografis, dan buktikan tebakanmu." },
  { slug: "pilih-aksimu", number: "03", chapter: "Bab 3", title: "Pilih Aksimu!", location: "Zona Lingkungan", color: "jingga", stage: "Thinking", icon: "♻️", tocTitle: "Aplikasi Nilai Lingkungan", summary: "Pilih aksi memilah sampah terbaik dan lihat dampaknya." },
  { slug: "evaluasi-refleksi", number: "04", chapter: "Bab 4", title: "Evaluasi & Refleksi", location: "Aula Sekolah", color: "ungu", stage: "Refleksi", icon: "🏆", tocTitle: "Evaluasi & Komitmen Diri", summary: "Kerjakan kuis, isi jurnal, dan cetak sertifikatmu." },
] as const;

export type MissionSlug = (typeof missions)[number]["slug"];

export function missionPath(slug: MissionSlug): string {
  return `/petualangan/misi/${slug}`;
}
