import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const desktopBookQuery = "(min-width: 921px)";

export interface BookLayout {
  /** Rentang butir [awal, akhir) untuk tiap halaman buku. */
  pages: [number, number][];
  /** Halaman tempat isi penutup (mis. Jeda Prediksi) ditaruh. Bila halaman ini tanpa teks dan
   *  bernomor genap, isi penutup memakai seluruh lembar (halaman kiri dan kanan). */
  formPage: number;
}

interface BookPagesOptions {
  /** Banyak butir (kata/kalimat) yang dialirkan ke halaman. */
  count: number;
  /** Tinggi yang perlu disisakan di halaman terakhir untuk isi penutup. */
  lastReserve?: () => number;
  /** Tinggi kepala halaman pertama; bawaan: tinggi elemen [data-page-head] di halaman kiri. */
  headHeight?: () => number;
  /** Ukur ulang bila salah satu nilai ini berubah. */
  deps?: unknown[];
}

/** Sedikit ruang aman di bawah teks; tombol "Balik halaman" ada di baris sendiri di bawah halaman. */
const footerHeight = 6;

const outerHeight = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  return element.offsetHeight + parseFloat(style.marginTop || "0") + parseFloat(style.marginBottom || "0");
};

const innerBox = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  return {
    width: element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
    height: element.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom),
  };
};

/**
 * Membagi isi bacaan ke halaman-halaman buku sesuai ukuran layar, supaya anak membalik halaman
 * seperti buku sungguhan, bukan menggulir kotak kecil. Butir yang diukur ditandai [data-flow-index]
 * di dalam elemen pengukur tersembunyi. Di layar kecil semua isi tampil dalam satu halaman.
 */
export function useBookPages({ count, lastReserve, headHeight, deps = [] }: BookPagesOptions) {
  const book = useRef<HTMLElement>(null);
  const leftPage = useRef<HTMLDivElement>(null);
  const rightPage = useRef<HTMLDivElement>(null);
  const measurer = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<BookLayout | null>(null);
  const [measureKey, setMeasureKey] = useState(0);
  const [spread, setSpread] = useState(0);

  const remeasure = () => {
    setLayout(null);
    setMeasureKey((key) => key + 1);
  };

  // Ukuran huruf baru pasti setelah font selesai dimuat.
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) remeasure();
    });
    return () => {
      active = false;
    };
  }, []);

  // Ukur ulang saat ukuran buku berubah (jendela diubah, tahap mulai tampil).
  useEffect(() => {
    const element = book.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    let width = element.clientWidth;
    let height = element.clientHeight;
    const observer = new ResizeObserver(() => {
      if (Math.abs(element.clientWidth - width) < 2 && Math.abs(element.clientHeight - height) < 2) return;
      width = element.clientWidth;
      height = element.clientHeight;
      setSpread(0);
      remeasure();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    remeasure();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps dari pemanggil
  }, deps);

  useLayoutEffect(() => {
    if (layout) return;
    const single: BookLayout = { pages: [[0, count]], formPage: 0 };
    const box = measurer.current;
    const left = leftPage.current;
    const right = rightPage.current;
    // Tahap yang tersembunyi belum punya ukuran; diukur lagi saat tampil.
    if (!box || !left || !right || !window.matchMedia?.(desktopBookQuery).matches || !box.getClientRects().length || !right.clientHeight) {
      setLayout(single);
      setSpread(0);
      return;
    }
    const leftBox = innerBox(left);
    const rightBox = innerBox(right);
    const head = headHeight
      ? headHeight()
      : [...left.querySelectorAll<HTMLElement>(":scope > [data-page-head]")].reduce((sum, element) => sum + outerHeight(element), 0);
    const firstCapacity = leftBox.height - head - footerHeight;
    const pageCapacity = Math.min(leftBox.height, rightBox.height) - footerHeight;
    // clientWidth dibulatkan, sedangkan lebar halaman sebenarnya bisa pecahan piksel. Pengukur dibuat
    // sedikit lebih sempit supaya baris tidak pernah lebih panjang daripada di halaman sungguhan.
    (box.parentElement as HTMLElement).style.width = `${Math.floor(Math.min(leftBox.width, rightBox.width)) - 2}px`;
    // Posisi butir dalam satuan tata letak (offset*), supaya tidak terpengaruh zoom halaman.
    const items = [...box.querySelectorAll<HTMLElement>("[data-flow-index]")].map((item) => ({
      top: item.offsetTop,
      bottom: item.offsetTop + item.offsetHeight,
    }));
    const pages: [number, number][] = [];
    let start = 0;
    let top = 0;
    items.forEach((item, index) => {
      const capacity = pages.length === 0 ? firstCapacity : pageCapacity;
      if (index > start && item.bottom - top > capacity) {
        pages.push([start, index]);
        start = index;
        top = item.top;
      }
    });
    pages.push([start, items.length]);
    const lastCapacity = pages.length === 1 ? firstCapacity : pageCapacity;
    const used = items.length ? items[items.length - 1].bottom - top : 0;
    let formPage = pages.length - 1;
    const reserve = lastReserve?.() ?? 0;
    if (reserve > 0 && lastCapacity - used < reserve) {
      // Isi penutup tidak muat: diberi satu lembar (dua halaman) sendiri. Halaman kanan yang tersisa
      // sebelum lembar itu dibiarkan kosong untuk gambar cerita.
      if (pages.length % 2 === 1) pages.push([items.length, items.length]);
      pages.push([items.length, items.length]);
      formPage = pages.length - 1;
    }
    setLayout({ pages, formPage });
    setSpread((value) => Math.min(value, Math.ceil(pages.length / 2) - 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- diukur ulang lewat measureKey
  }, [layout, measureKey, count]);

  const current = layout ?? { pages: [[0, count]] as [number, number][], formPage: 0 };
  return {
    refs: { book, leftPage, rightPage, measurer },
    layout: current,
    measured: layout !== null,
    measureKey,
    spread,
    setSpread,
    spreadCount: Math.ceil(current.pages.length / 2),
  };
}
