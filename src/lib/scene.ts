// Pengaturan tampilan dan efek suara. Dipindahkan dari resources/js/scene.js versi Laravel.
// Disimpan terpisah dari progres belajar supaya tetap berlaku untuk siswa mana pun di perangkat ini.

export interface Preferences {
  effects: boolean;
  music: boolean;
  animation: boolean;
  voice: boolean;
}

const key = "ebijak-pengaturan";
/** Naikkan bila nilai bawaan berubah, supaya pengaturan lama di perangkat siswa ikut diperbarui. */
const VERSION = 2;
const defaults: Preferences = { effects: true, music: true, animation: true, voice: true };
const listeners = new Set<() => void>();

function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    const result = { ...defaults };
    for (const name of Object.keys(defaults) as (keyof Preferences)[]) {
      if (typeof saved[name] === "boolean") result[name] = saved[name];
    }
    // Versi 1 mematikan efek suara secara bawaan, sehingga banyak siswa tidak mendengar umpan balik.
    if (saved.version !== VERSION) result.effects = true;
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
    localStorage.setItem(key, JSON.stringify({ ...preferences, version: VERSION }));
  } catch {
    // Pengaturan tetap berlaku di halaman ini walau penyimpanan browser tidak tersedia.
  }
  listeners.forEach((listener) => listener());
}

export function motionEnabled(): boolean {
  return preferences.animation && !prefersReducedMotion();
}

let audio: AudioContext | undefined;
let effectsBus: AudioNode | undefined;

export function audioContext(): AudioContext | null {
  const Context = typeof window !== "undefined" ? window.AudioContext : undefined;
  if (!Context) return null;
  audio ??= new Context();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  return audio;
}

/** Jalur efek suara: dikeraskan lalu dijaga oleh kompresor supaya terdengar jelas di speaker laptop tanpa pecah. */
function effectsOutput(context: AudioContext): AudioNode {
  if (effectsBus) return effectsBus;
  const gain = context.createGain();
  gain.gain.value = 2.2;
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  gain.connect(limiter).connect(context.destination);
  effectsBus = gain;
  return gain;
}

export function note(
  context: AudioContext,
  frequency: number,
  endFrequency: number,
  volume: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
): OscillatorNode {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  const gain = context.createGain();
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration * 0.42);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.13);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration - 0.005);
  oscillator.connect(gain).connect(effectsOutput(context));
  oscillator.start(start);
  oscillator.stop(start + duration);
  return oscillator;
}

export function playTone(frequency = 523, endFrequency = 659, volume = 0.16): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (context) note(context, frequency, endFrequency, volume, context.currentTime, 0.2);
}

/** Bunyi pop halus saat kursor diarahkan ke kartu Daftar Isi (storyboard L-02). */
export function playPop(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (context) note(context, 620, 990, 0.07, context.currentTime, 0.08, "sine");
}

/** Bunyi "ting" untuk jawaban benar. */
export const playCorrect = () => playTone(659, 880);
/** Bunyi lembut untuk ajakan mencoba lagi. */
export const playRetry = () => playTone(392, 330, 0.14);
/** Nada perayaan singkat. */
export function playCelebrate(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  [523, 659, 784, 1047].forEach((frequency, index) => note(context, frequency, frequency, 0.14, now + index * 0.12, 0.3));
}

let yeay: HTMLAudioElement | undefined;

/** "Yeay!" untuk jawaban benar: satu sorakan diiringi tepuk tangan meriah. */
export function playYeay(): void {
  if (!preferences.effects) return;
  // Satu suara "Yeay!" dengan tepuk tangan (rekaman). Nada pengganti hanya bila rekaman gagal diputar.
  const fallback = () => {
    const context = audioContext();
    if (!context) return;
    const now = context.currentTime;
    [784, 988, 1319].forEach((frequency, index) => note(context, frequency, frequency, 0.12, now + index * 0.07, 0.28, "triangle"));
  };
  if (typeof Audio === "undefined") return fallback();
  yeay ??= new Audio(`${import.meta.env.BASE_URL}audio/yeay.mp3`);
  yeay.volume = 1;
  yeay.currentTime = 0;
  yeay.play().catch(fallback);
}

/** "Tetot!" untuk jawaban yang belum tepat: dua nada bel kuis, tinggi lalu rendah. */
export function playTetot(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  note(context, 311, 311, 0.1, now, 0.2, "square");
  note(context, 207, 196, 0.12, now + 0.22, 0.42, "square");
}

/** Kicau burung ceria (L-06): muncul bersama animasi lingkungan bersih. */
export function playBirdsong(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  const chirps = [0, 0.11, 0.22, 0.52, 0.6, 0.68, 0.98, 1.06];
  chirps.forEach((offset, index) => {
    const high = 3000 + (index % 3) * 450;
    note(context, high, high * 1.35, 0.05, now + offset, 0.09, "sine");
  });
}

/** Efek peringatan lembut (L-06): muncul bersama animasi lingkungan tercemar, tanpa bunyi yang menakutkan. */
export function playSoftWarning(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  note(context, 440, 440, 0.09, now, 0.22, "triangle");
  note(context, 370, 349, 0.09, now + 0.24, 0.34, "triangle");
}

/** Drumroll singkat lalu chime saat skor kuis dihitung (L-07). */
export function playDrumrollChime(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  for (let hit = 0; hit < 18; hit++) note(context, 150, 110, 0.05 + hit * 0.004, now + hit * 0.06, 0.07, "triangle");
  [784, 1047, 1319].forEach((frequency, index) => note(context, frequency, frequency, 0.12, now + 1.15 + index * 0.09, 0.6, "sine"));
}

/** Bunyi chime saat sertifikat berhasil diunduh (L-08). */
export function playChime(): void {
  if (!preferences.effects) return;
  const context = audioContext();
  if (!context) return;
  const now = context.currentTime;
  [1047, 1319, 1568].forEach((frequency, index) => note(context, frequency, frequency, 0.11, now + index * 0.08, 0.7, "sine"));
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
