# E-BIJAK — Interaktif Baca Jaga Alam Kita

Bahan ajar digital interaktif Bahasa Indonesia kelas V SD dengan model DRTA (Directed Reading-Thinking Activity).
Aplikasi berjalan sepenuhnya di browser: tanpa server, tanpa database, dan tanpa akun. Progres siswa disimpan di
`localStorage` perangkat yang dipakai.

Versi ini adalah pemindahan dari versi Laravel/PHP ke React + TypeScript + Vite agar dapat dipasang di GitHub Pages.
Ilustrasi, gaya CSS, dan alur Bab 1–2 diambil dari versi lama, sehingga tampilannya tetap sama. Bab 3, Bab 4 (kuis),
jurnal refleksi, dan sertifikat dibuat baru mengikuti rancangan produk.

## Menjalankan di komputer

```bash
npm install
npm run dev        # buka alamat yang tampil, misalnya http://localhost:5173
```

Pemeriksaan:

```bash
npm run lint
npm run test
npm run build      # hasil di folder dist/
npm run preview    # mencoba hasil build
```

## Memasang di GitHub Pages

1. Push ke cabang `main`.
2. Di repository GitHub buka **Settings → Pages**, lalu pada **Source** pilih **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` akan menjalankan lint, test, dan build, lalu memasang folder `dist/`.

Aplikasi memakai `HashRouter` dan `base: "./"`, jadi alamat seperti `.../#/petualangan` tetap jalan di GitHub Pages.

## Alur layar

| Kode | Layar | Alamat |
|---|---|---|
| L-01 | Halaman awal (nama dan kelas) | `#/` |
| L-02 | Peta petualangan dan Daftar Isi (terbuka otomatis setelah masuk) | `#/petualangan` |
| L-03 | Petunjuk, CP-TP-ITP, Profil | `#/info/petunjuk`, `#/info/cp-tp`, `#/info/profil` |
| L-04 | Bab 1 — Amati & Prediksi | `#/petualangan/misi/amati-prediksi` |
| L-05 | Bab 2 — Eksplorasi Bacaan | `#/petualangan/misi/eksplorasi-bacaan` |
| L-06 | Bab 3 — Pilih Aksimu! | `#/petualangan/misi/pilih-aksimu` |
| L-07 / L-09 | Bab 4 — Kuis (skor < 75 memunculkan pesan semangat) | `#/petualangan/misi/evaluasi-refleksi` |
| L-08 | Apresiasi, Jurnal Aku Anak BIJAK, Sertifikat (skor ≥ 75) | `#/petualangan/refleksi` |

## Letak isi materi

Semua teks materi ada di `src/data/`, terpisah dari komponen, sehingga bisa diganti tanpa mengubah tampilan.

| File | Isi |
|---|---|
| `chapterOne.ts` | Bab 1: dialog, bacaan, glosarium, pasangan gambar |
| `chapterTwo.ts` | Bab 2: cerita, infografis, bukti tersurat/tersirat, sebab-akibat |
| `chapterThree.ts` | Bab 3: tiga skenario, pilihan aksi, penjelasan, alasan |
| `quiz.ts` | Bab 4: 10 soal dan batas lulus 75 |
| `reflection.ts` | Jurnal: kebiasaan, pertanyaan DRTA, contoh janji aksi |
| `curriculum.ts` | CP, TP, ITP, petunjuk penggunaan |
| `developer.ts` | Profil pengembang |

Gambar ada di `public/assets/`. Aturan kegiatan (syarat lanjut tahap, skor) ada di `src/state/*Logic.ts` dan diuji di
`src/state/*.test.ts`.

## Isi yang masih draf

Tema bacaan mengikuti video pemantik "Misteri Bau di Belakang Kantin". Cerpen tiga segmen (Bab 2) dan isi infografis
"Panduan Memilah Sampah 3 Warna" disalin dari lampiran draf pengembangan produk. Video (`public/video/misteri-bau-kantin.mp4`,
versi terkompresi) dan gambar di `public/assets/kantin/` diambil dari video karya penyusun.

Bagian berikut belum ada di lampiran, jadi masih berupa draf yang perlu ditinjau guru atau penyusun:

- Teks pemantik Bab 1, pilihan tebakan penyebab bau (Jeda 1), dan kata latihan (`chapterOne.ts`).
- Teks skenario, pilihan aksi, dan penjelasan Bab 3 (`chapterThree.ts`).
- Sepuluh soal kuis Bab 4 (`quiz.ts`).
- Daftar kebiasaan dan pilihan jawaban jurnal (`reflection.ts`).
- Program studi, kampus, dan dosen pembimbing di profil pengembang (`developer.ts`).
- Foto pengembang belum ada. Simpan di `public/assets/developer/foto.jpg`, lalu isi `photo: "assets/developer/foto.jpg"`
  di `developer.ts`. Selama kosong, profil memakai maskot.
- Rekaman narasi belum ada, jadi tombol dengar memakai suara bawaan perangkat (bila tersedia).
- Suara "Yeay" (`public/audio/yeay.mp3`) dibuat dengan suara komputer; boleh diganti rekaman asli dengan nama file yang sama.
