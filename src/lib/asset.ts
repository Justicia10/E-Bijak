/** Alamat file di folder public. Memakai BASE_URL supaya tetap benar di subfolder GitHub Pages. */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

/** Nilai CSS url() untuk dipakai di variabel gaya, misalnya --world-1. */
export function cssUrl(path: string): string {
  return `url('${asset(path)}')`;
}
