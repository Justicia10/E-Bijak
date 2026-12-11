import { useState } from "react";
import { pronounce, stopVoice } from "../lib/speech";

/** Tombol "Dengarkan" untuk narasi audio layar (memakai suara Bahasa Indonesia di perangkat). */
export function ListenButton({ text, label = "Dengarkan" }: { text: string; label?: string }) {
  const [status, setStatus] = useState("");
  return (
    <span className="listen-button">
      <button
        type="button"
        className="chapter-button small"
        onClick={() => {
          stopVoice();
          pronounce({ phrase: text, status: setStatus, rate: 0.95 });
        }}
      >
        <span aria-hidden="true">🔊</span> {label}
      </button>
      {status ? <small role="status">{status}</small> : null}
    </span>
  );
}
