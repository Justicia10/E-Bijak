// Pengaturan tampilan dan efek suara. Dipindahkan dari resources/js/scene.js versi Laravel.
// Disimpan terpisah dari progres belajar supaya tetap berlaku untuk siswa mana pun di perangkat ini.

export interface Preferences {
  effects: boolean;
  music: boolean;
  animation: boolean;
  voice: boolean;
}

const key = "ebijak-pengaturan";
const defaults: Preferences = { effects: false, music: false, animation: true, voice: true };
const listeners = new Set<() => void>();

function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    const result = { ...defaults };
    for (const name of Object.keys(defaults) as (keyof Preferences)[]) {
      if (typeof saved[name] === "boolean") result[name] = saved[name];
    }
    return result;
  } catch {
    return { ...defaults };
  }
}

export const preferences: Preferences = loadPreferences();

const reducedMotionQuery =
  typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

export function prefersReducedMotion(): boolean {
  return reducedMotionQuery?.matches ?? false;
}

export function onPreferencesChange(listener: () => void): () => void {
  listeners.add(listener);
  reducedMotionQuery?.addEventListener?.("change", listener);
  return () => {
    listeners.delete(listener);
    reducedMotionQuery?.removeEventListener?.("change", listener);
  };
}

export function savePreference(name: keyof Preferences, value: boolean): void {
  preferences[name] = value;
  try {
    localStorage.setItem(key, JSON.stringify(preferences));
  } catch {
    // Pengaturan tetap berlaku di halaman ini walau penyimpanan browser tidak tersedia.
  }
  listeners.forEach((listener) => listener());
}

export function motionEnabled(): boolean {
  return preferences.animation && !prefersReducedMotion();
}

let audio: AudioContext | undefined;

export function audioContext(): AudioContext | null {
  const Context = typeof window !== "undefined" ? window.AudioContext : undefined;
  if (!Context) return null;
  audio ??= new Context();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  return audio;
}

export function note(
  context: AudioContext,
  frequency: number,
  endFrequency: number,
  volume: number,
  start: number,
  duration: number,
): OscillatorNode {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration * 0.42);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.13);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration - 0.005);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
  return oscillator;
}

export function playTone(frequency = 523, endFrequency = 659, volume = 0.09): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (context) note(context, frequency, endFrequency, volume, context.currentTime, 0.2);
}

/** Bunyi "ting" untuk jawaban benar. */
export const playCorrect = () => playTone(659, 880);
/** Bunyi lembut untuk ajakan mencoba lagi. */
export const playRetry = () => playTone(392, 330, 0.07);
/** Nada perayaan singkat. */
export function playCelebrate(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  [523, 659, 784, 1047].forEach((frequency, index) => note(context, frequency, frequency, 0.08, now + index * 0.12, 0.3));
}

/** Memudarkan halaman sebentar sebelum pindah, sama seperti leaveScene() di versi lama. */
export function leaveScene(navigate: () => void): void {
  if (!motionEnabled() || !document.documentElement.animate) {
    navigate();
    return;
  }
  const fade = document.documentElement.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 180,
    easing: "ease-in",
  });
  fade.onfinish = () => {
    navigate();
    document.documentElement.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
  };
}
