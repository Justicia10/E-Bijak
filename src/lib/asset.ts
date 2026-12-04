/** Alamat file di folder public. Memakai BASE_URL supaya tetap benar di subfolder GitHub Pages. */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

/**
 * Nilai CSS url() untuk dipakai di variabel gaya, misalnya --world-1.
 * Alamatnya dibuat absolut: url() relatif di dalam variabel CSS dibaca relatif terhadap file CSS yang memakainya
 * (folder assets/ hasil build), bukan terhadap halaman, sehingga gambar tidak ditemukan di GitHub Pages.
 */
export function cssUrl(path: string): string {
  const absolute = typeof document === "undefined" ? asset(path) : new URL(asset(path), document.baseURI).href;
  return `url('${absolute}')`;
}
