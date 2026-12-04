import { useEffect, useState } from "react";
import { usePreferences } from "../../hooks/usePreferences";
import { indonesianVoice, onStop, onVoicesChanged, pauseSpeech, resumeSpeech, speak, stopVoice } from "../../lib/speech";

const labels = { idle: "Dengarkan Bacaan", playing: "Jeda Bacaan", paused: "Lanjutkan Bacaan" } as const;
type ReadingState = keyof typeof labels;

/** Tombol Dengarkan Bacaan, Putar Ulang, dan kecepatan Normal/Pelan. Memakai suara browser selama rekaman belum ada. */
export function ReadingControls({ text }: { text: string }) {
  const preferences = usePreferences();
  const [state, setState] = useState<ReadingState>("idle");
  const [rate, setRate] = useState(1);
  const [voiceReady, setVoiceReady] = useState(() => Boolean(indonesianVoice()));
  const [error, setError] = useState("");

  useEffect(() => onVoicesChanged(() => setVoiceReady(Boolean(indonesianVoice()))), []);
  useEffect(() => onStop(() => setState("idle")), []);

  const disabled = !voiceReady || !preferences.voice;
  const status = error
    ? error
    : !preferences.voice
      ? "Suara bacaan dimatikan di pengaturan."
      : voiceReady
        ? "Suara sementara dari perangkat. Sorotan suku kata tersedia setelah rekaman siap."
        : "Suara bahasa Indonesia belum tersedia di perangkat ini. Kamu tetap bisa membaca dan berlatih secara mandiri.";

  function start(playbackRate = rate) {
    setError("");
    const started = speak(text, {
      rate: playbackRate,
      onEnd: () => setState("idle"),
      onError: () => {
        setState("idle");
        setError("Suara belum bisa diputar.");
      },
    });
    if (started) setState("playing");
  }

  function play(replay = false) {
    if (!preferences.voice) return;
    if (!replay && state === "playing") {
      pauseSpeech();
      setState("paused");
      return;
    }
    if (!replay && state === "paused") {
      resumeSpeech();
      setState("playing");
      return;
    }
    stopVoice();
    start();
  }

  return (
    <div className="reading-controls" data-reading-controls="">
      <div className="chapter-actions">
        <button type="button" className="chapter-button small primary" disabled={disabled} onClick={() => play()}>
          {labels[state]}
        </button>
        <button type="button" className="chapter-button small" disabled={disabled} onClick={() => play(true)}>
          Putar Ulang
        </button>
        <div className="reading-speeds" role="group" aria-label="Kecepatan bacaan">
          {[
            { value: 1, label: "Normal" },
            { value: 0.75, label: "Pelan" },
          ].map((speed) => (
            <button
              key={speed.value}
              type="button"
              className="chapter-button small"
              aria-pressed={rate === speed.value}
              disabled={disabled}
              onClick={() => {
                setRate(speed.value);
                if (state !== "idle") {
                  stopVoice();
                  start(speed.value);
                }
              }}
            >
              {speed.label}
            </button>
          ))}
        </div>
      </div>
      <p className="caption" role="status">{status}</p>
    </div>
  );
}
