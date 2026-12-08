// Profil pengembang (L-03, tab Profil Pengembang).
// Nama pengembang diambil dari nama file dokumen rancangan produk. Lengkapi data yang masih kosong
// (program studi, kampus, dan dosen pembimbing) sebelum dipublikasikan.

export const developer = {
  name: "Iis Dahlia",
  role: "Pengembang Bahan Ajar E-BIJAK",
  /**
   * Foto asli pengembang. Simpan file di public/assets/developer/ (misalnya foto.jpg), lalu isi
   * "assets/developer/foto.jpg". Selama kosong, profil memakai gambar maskot BIJAK.
   */
  photo: "assets/developer/foto.jpg" as string | null,
  program: "",
  institution: "",
  supervisors: [] as string[],
  description:
    "E-BIJAK (Interaktif Baca Jaga Alam Kita) adalah bahan ajar digital interaktif Bahasa Indonesia untuk kelas V SD. Siswa belajar membaca fasih, mencari informasi tersurat dan tersirat, serta menerapkan sikap peduli lingkungan melalui kegiatan memilah sampah.",
};
