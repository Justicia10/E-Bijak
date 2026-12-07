import { asset } from "./asset";
import { duckMusic } from "./music";
import { preferences } from "./scene";

// Suara pemandu dan pelafalan. Dipindahkan dari resources/js/chapter/audio.js versi Laravel.
// Jika rekaman lokal belum tersedia, aplikasi memakai suara Bahasa Indonesia bawaan browser (bila ada).

type Status = (message: string) => void;

let spoken: SpeechSynthesisUtterance | undefined;
let foreground: HTMLAudioElement | undefined;
const stopListeners = new Set<() => void>();

function synth(): SpeechSynthesis | undefined {
  return typeof window !== "undefined" ? window.speechSynthesis : undefined;
}

export function indonesianVoice(): SpeechSynthesisVoice | undefined {
  return synth()?.getVoices().find(({ lang }) => /^id(?:[-_]|$)/i.test(lang));
}

export function onVoicesChanged(listener: () => void): () => void {
  const engine = synth();
  engine?.addEventListener?.("voiceschanged", listener);
  return () => engine?.removeEventListener?.("voiceschanged", listener);
}

/** Dipanggil saat suara lain mulai atau semua suara dihentikan, supaya tombol bacaan kembali ke keadaan awal. */
export function onStop(listener: () => void): () => void {
  stopListeners.add(listener);
  return () => stopListeners.delete(listener);
}

export function stopVoice(): void {
  duckMusic(false);
  foreground?.pause();
  foreground = undefined;
  if (spoken) {
    spoken = undefined;
    synth()?.cancel();
  }
  stopListeners.forEach((listener) => listener());
}

export interface SpeakOptions {
  rate?: number;
  onEnd?: () => void;
  onError?: () => void;
  onBoundary?: (charIndex: number) => void;
}

/** Mengucapkan teks dengan suara browser. Mengembalikan false jika suara Bahasa Indonesia tidak tersedia. */
export function speak(phrase: string, options: SpeakOptions = {}): boolean {
  const engine = synth();
  const voice = indonesianVoice();
  if (!engine || !phrase || !voice || typeof window.SpeechSynthesisUtterance === "undefined") return false;
  stopVoice();
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = options.rate ?? 1;
  utterance.volume = 1;
  utterance.addEventListener("end", () => {
    if (spoken !== utterance) return;
    duckMusic(false);
    spoken = undefined;
    options.onEnd?.();
  });
  utterance.addEventListener("error", () => {
    if (spoken !== utterance) return;
    duckMusic(false);
    spoken = undefined;
    options.onError?.();
  });
  if (options.onBoundary) utterance.addEventListener("boundary", (event) => options.onBoundary?.(event.charIndex));
  spoken = utterance;
  if (engine.paused) engine.resume();
  duckMusic(true);
  engine.speak(utterance);
  return true;
}

export function pauseSpeech(): void {
  synth()?.pause();
}

export function resumeSpeech(): void {
  synth()?.resume();
}

/** Memutar rekaman jika ada, atau suara browser sebagai cadangan. */
export function pronounce({ audio, phrase, status, rate = 1 }: { audio?: string; phrase: string; status?: Status; rate?: number }): void {
  if (!preferences.voice) {
    status?.("Suara pelafalan dimatikan di pengaturan.");
    return;
  }
  stopVoice();
  if (audio) {
    const player = new Audio(asset(audio));
    foreground = player;
    duckMusic(true);
    player.addEventListener("ended", () => duckMusic(false), { once: true });
    player.play().catch(() => {
      if (foreground !== player) return;
      if (!speak(phrase, { rate })) status?.("Rekaman belum bisa diputar.");
    });
    status?.("Dengarkan, lalu tirukan.");
  } else if (speak(phrase, { rate, onError: () => status?.("Suara belum bisa diputar.") })) {
    status?.("Suara sementara dari perangkat. Dengarkan, lalu tirukan.");
  } else {
    status?.("Suara bahasa Indonesia belum tersedia di perangkat ini.");
  }
}
