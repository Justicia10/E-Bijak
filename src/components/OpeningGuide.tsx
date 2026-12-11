import { characters } from "../data/characters";
import { ListenButton } from "./ListenButton";
import { asset } from "../lib/asset";
import type { DialogueLine } from "../types";

interface OpeningGuideProps {
  lines: DialogueLine[];
  /** Baris yang tampil, dikendalikan tombol Kembali/Lanjutkan di bawah buku. */
  index: number;
  /** Gambar tokoh khusus (mis. BIJAK memegang buku). */
  pose?: string;
  /** Kelas tambahan, mis. "is-compact" untuk kartu petunjuk kecil di samping buku. */
  className?: string;
  /** Tampilkan tombol Dengarkan untuk kalimat yang sedang tampil (narasi audio). */
  listen?: boolean;
}

/**
 * Halaman kiri pembuka bab: maskot, papan nama, dan satu kalimat sapaan.
 * Tata letaknya sederhana (tumpuk ke bawah) agar selalu muat di halaman buku.
 */
export function OpeningGuide({ lines, index, pose, className, listen }: OpeningGuideProps) {
  const current = Math.min(Math.max(index, 0), lines.length - 1);
  const line = lines[current];
  const speaker = characters[line.speaker];
  const image = pose ?? speaker.topFramePortrait ?? speaker.framePortrait ?? speaker.portrait;

  return (
    <div className={`opening-guide${className ? ` ${className}` : ""}`}>
      <img className="opening-guide-mascot" src={asset(image)} alt="" />
      <div className="opening-guide-name">
        {speaker.name} <small>{speaker.role}</small>
      </div>
      <p className="opening-guide-text" key={current} aria-live="polite">
        {line.text}
      </p>
      {listen ? <ListenButton text={line.text} /> : null}
      {lines.length > 1 ? (
        <ol className="opening-guide-steps" aria-label={`Kalimat ${current + 1} dari ${lines.length}`}>
          {lines.map((_, step) => (
            <li key={step} data-done={step <= current ? "" : undefined} />
          ))}
        </ol>
      ) : null}
    </div>
  );
}
