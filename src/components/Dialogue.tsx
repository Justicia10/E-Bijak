import { useEffect, useState, type ReactNode } from "react";
import { characters } from "../data/characters";
import { asset } from "../lib/asset";
import { playTone } from "../lib/scene";
import { pronounce } from "../lib/speech";
import type { DialogueLine } from "../types";

interface DialogueProps {
  lines: DialogueLine[];
  /** Baris yang tampil. Jika diisi, dialog dikendalikan dari luar (tombol Selanjutnya bab). */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Dialog utama tahap: tombol Selanjutnya di bawah melanjutkan dialog lebih dulu. */
  stage?: boolean;
  aboveFrame?: boolean;
  /** Gambar tokoh khusus untuk semua baris atau per tokoh. */
  pose?: string;
  poses?: Partial<Record<string, string>>;
  /** Tahap ini sedang tampil, sehingga tokoh boleh "mengintip". */
  active?: boolean;
  renderExamples?: (line: DialogueLine) => ReactNode;
}

/** Awan dialog maskot dengan tokoh yang mengintip dari bingkai. Struktur dan kelas CSS sama dengan versi lama. */
export function Dialogue({ lines, index, onIndexChange, stage = false, aboveFrame = false, pose, poses, active = true, renderExamples }: DialogueProps) {
  const [ownIndex, setOwnIndex] = useState(0);
  const current = index ?? ownIndex;
  const setIndex = (value: number) => {
    playTone();
    if (onIndexChange) onIndexChange(value);
    else setOwnIndex(value);
  };
  const [peeking, setPeeking] = useState(false);

  useEffect(() => {
    if (!active) {
      setPeeking(false);
      return;
    }
    setPeeking(false);
    const frame = requestAnimationFrame(() => setPeeking(true));
    return () => cancelAnimationFrame(frame);
  }, [active, current]);

  return (
    <div className="mascot-dialogue" data-dialogue="" data-stage-dialogue={stage ? "" : undefined} aria-label="Dialog pemandu">
      {lines.map((line, lineIndex) => {
        const speaker = characters[line.speaker];
        const framePortrait = pose ?? poses?.[line.speaker] ?? (aboveFrame ? (speaker.topFramePortrait ?? speaker.framePortrait) : speaker.framePortrait);
        const image = framePortrait ?? speaker.portrait;
        const visible = lineIndex === current;
        return (
          <div
            key={lineIndex}
            className={`mascot-line mascot-${line.speaker}${visible && peeking ? " is-peeking" : ""}`}
            data-line=""
            data-frame-pose={framePortrait ? "" : undefined}
            data-above-frame={framePortrait && aboveFrame ? "" : undefined}
            hidden={!visible}
          >
            <div className="mascot-peek" aria-hidden="true">
              {image ? <img src={asset(image)} alt="" loading="lazy" /> : null}
            </div>
            <div className="mascot-cloud" data-cloud="">
              <div className="mascot-name">
                {speaker.name} <small>{speaker.role}</small>
              </div>
              <p data-line-text="" tabIndex={-1}>
                {line.text}
              </p>
              {line.clue ? (
                <aside className="mascot-clue">
                  <strong>Petunjuk</strong>
                  <p>{line.clue}</p>
                </aside>
              ) : null}
              {line.examples && renderExamples ? renderExamples(line) : null}
              {line.audio ? (
                <button type="button" className="chapter-button small" onClick={() => pronounce({ audio: line.audio, phrase: line.text })}>
                  Dengarkan Pemandu
                </button>
              ) : null}
            </div>
            <div className="chapter-actions mascot-controls">
              {/* Dialog tahap dikendalikan tombol Kembali/Lanjutkan di bawah, jadi tidak perlu tombol kedua di sini. */}
              {lines.length > 1 && !stage ? (
                <>
                  <button type="button" className="chapter-button small" disabled={lineIndex === 0} onClick={() => setIndex(lineIndex - 1)}>
                    Dialog Sebelumnya
                  </button>
                  {lineIndex < lines.length - 1 && !stage ? (
                    <button type="button" className="chapter-button small" onClick={() => setIndex(lineIndex + 1)}>
                      Lanjutkan Dialog
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
