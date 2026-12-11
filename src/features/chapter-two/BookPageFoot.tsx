import { playTone } from "../../lib/scene";

interface BookPageFootProps {
  side: "left" | "right";
  /** Nomor halaman yang dicetak di pojok bawah; kosong bila halaman ini tidak berisi. */
  pageNumber?: number;
  /** Tombol balik: ke lembar sebelumnya (kiri) atau berikutnya (kanan). */
  onTurn?: () => void;
}

/** Baris bawah halaman buku: nomor halaman dan tombol balik halaman. */
export function BookPageFoot({ side, pageNumber, onTurn }: BookPageFootProps) {
  const turn = () => {
    if (side === "right") playTone(587, 698, 0.08);
    else playTone(494, 392, 0.08);
    onTurn?.();
  };
  const button = onTurn ? (
    side === "left" ? (
      <button type="button" className="story-turn is-back" onClick={turn}>
        <span aria-hidden="true">‹</span> Halaman sebelumnya
      </button>
    ) : (
      <button type="button" className="story-turn" onClick={turn}>
        Balik halaman <span aria-hidden="true">›</span>
      </button>
    )
  ) : (
    <span />
  );
  const number = <small>{pageNumber ?? ""}</small>;
  return <div className="story-page-foot" data-side={side}>{side === "left" ? <>{button}{number}</> : <>{number}{button}</>}</div>;
}
