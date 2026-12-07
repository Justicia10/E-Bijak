import { audioContext, preferences } from "./scene";

// Musik latar yang hangat dan pelan, dibuat langsung oleh browser (Web Audio), tanpa file audio.
// Isinya: pad akor lembut, bas pelan, dan petikan seperti kalimba, dengan gema ruangan.
// Berjalan di semua halaman, mengecil saat suara pemandu berbicara, dan berhenti saat tab disembunyikan.

const TEMPO = 66;
const BEAT = 60 / TEMPO;
const BAR = BEAT * 4;
const VOLUME = 0.4;
/** Saat suara pemandu berbicara musik dikecilkan menjadi seperlimanya, supaya kata-katanya jelas. */
const DUCKED = 0.2;

/** Nada MIDI → frekuensi. */
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// Fmaj7 – Dm7 – B♭maj7 – C6sus: progresi lembut bernuansa sore yang hangat.
const chords = [
  { root: 41, tones: [53, 57, 60, 64], melody: [65, 69, 72, 76, 77] },
  { root: 38, tones: [50, 53, 57, 60], melody: [62, 65, 69, 72, 74] },
  { root: 46, tones: [50, 53, 57, 58], melody: [62, 65, 69, 70, 74] },
  { root: 36, tones: [52, 55, 57, 60], melody: [64, 67, 69, 72, 76] },
];

// Pola petikan per birama (posisi dalam ketukan ⅛, indeks nada melodi). Diulang bergantian supaya tidak monoton.
const patterns: [number, number][][] = [
  [[0, 0], [2, 2], [3, 1], [5, 3], [6, 2]],
  [[0, 1], [1, 2], [4, 4], [6, 3]],
  [[0, 2], [2, 1], [3, 0], [6, 1]],
  [[0, 0], [3, 2], [4, 3], [5, 4], [7, 2]],
];

let master: GainNode | undefined;
let timer: number | undefined;
let nextBar = 0;
let bar = 0;
let ducked = false;
const sources = new Set<AudioScheduledSourceNode>();

function reverb(audio: AudioContext): ConvolverNode {
  const seconds = 2.6;
  const length = Math.floor(audio.sampleRate * seconds);
  const impulse = audio.createBuffer(2, length, audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let index = 0; index < length; index++) data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 3;
  }
  const convolver = audio.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

function track(source: AudioScheduledSourceNode) {
  sources.add(source);
  source.addEventListener("ended", () => sources.delete(source), { once: true });
}

/** Satu nada dengan selubung (attack, sustain, release). */
function voice(
  audio: AudioContext,
  out: AudioNode,
  { frequency, type, start, attack, hold, release, level, detune = 0 }: {
    frequency: number; type: OscillatorType; start: number; attack: number; hold: number; release: number; level: number; detune?: number;
  },
) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.detune.value = detune;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level, start + attack);
  gain.gain.setValueAtTime(level, start + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
  oscillator.connect(gain).connect(out);
  oscillator.start(start);
  oscillator.stop(start + attack + hold + release + 0.05);
  track(oscillator);
}

function scheduleBar(audio: AudioContext, bus: { pad: AudioNode; dry: AudioNode }, start: number, index: number) {
  const chord = chords[index % chords.length];
  // Pad: dua osilator sedikit berbeda nada untuk tiap nada akor, masuk perlahan.
  for (const tone of chord.tones) {
    for (const detune of [-6, 6]) {
      voice(audio, bus.pad, { frequency: hz(tone), type: "triangle", start, attack: 1.1, hold: BAR - 1.1, release: 1.6, level: 0.022, detune });
    }
  }
  // Bas pelan pada ketukan 1 dan 3.
  for (const beat of [0, 2]) {
    voice(audio, bus.dry, { frequency: hz(chord.root), type: "sine", start: start + beat * BEAT, attack: 0.04, hold: 0.2, release: 1.5, level: 0.07 });
  }
  // Petikan kalimba: nada dasar ditambah sedikit nada atas, cepat masuk lalu memudar.
  const pattern = patterns[Math.floor(index / chords.length) % patterns.length];
  for (const [step, note] of pattern) {
    const time = start + step * (BEAT / 2) + (Math.random() - 0.5) * 0.02;
    const frequency = hz(chord.melody[note]);
    voice(audio, bus.dry, { frequency, type: "sine", start: time, attack: 0.006, hold: 0, release: 1.3, level: 0.045 });
    voice(audio, bus.dry, { frequency: frequency * 3, type: "sine", start: time, attack: 0.004, hold: 0, release: 0.35, level: 0.006 });
  }
}

export function startMusic(): void {
  if (!preferences.music || document.hidden) {
    stopMusic();
    return;
  }
  if (timer !== undefined) return;
  const audio = audioContext();
  if (!audio || audio.state !== "running") return;

  master = audio.createGain();
  master.gain.setValueAtTime(0, audio.currentTime);
  master.gain.linearRampToValueAtTime(ducked ? VOLUME * DUCKED : VOLUME, audio.currentTime + 2.5);
  master.connect(audio.destination);

  const warmth = audio.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 2400;
  warmth.connect(master);

  const padFilter = audio.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.value = 900;
  padFilter.Q.value = 0.4;

  const room = reverb(audio);
  const wet = audio.createGain();
  wet.gain.value = 0.42;
  room.connect(wet).connect(warmth);

  const dry = audio.createGain();
  dry.connect(warmth);
  dry.connect(room);
  padFilter.connect(warmth);
  padFilter.connect(room);

  const bus = { pad: padFilter, dry };
  nextBar = audio.currentTime + 0.15;
  const schedule = () => {
    while (nextBar < audio.currentTime + 1.2) {
      scheduleBar(audio, bus, nextBar, bar);
      nextBar += BAR;
      bar++;
    }
  };
  schedule();
  timer = window.setInterval(schedule, 300);
}

export function stopMusic(): void {
  window.clearInterval(timer);
  timer = undefined;
  if (!master) return;
  const audio = audioContext();
  const fading = master;
  master = undefined;
  if (audio && fading) {
    fading.gain.cancelScheduledValues(audio.currentTime);
    fading.gain.setTargetAtTime(0, audio.currentTime, 0.25);
    const ending = [...sources];
    sources.clear();
    window.setTimeout(() => {
      ending.forEach((source) => {
        try {
          source.stop();
        } catch {
          // Sudah berhenti.
        }
      });
      fading.disconnect();
    }, 1200);
  }
}

/** Mengecilkan musik saat suara pemandu atau bacaan diputar, supaya kata-katanya jelas terdengar. */
export function duckMusic(on: boolean): void {
  ducked = on;
  if (!master) return;
  const audio = audioContext();
  if (!audio) return;
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(on ? VOLUME * DUCKED : VOLUME, audio.currentTime, 0.3);
}

/** Browser hanya mengizinkan suara setelah siswa berinteraksi; panggil ini dari klik atau tombol. */
export function unlockMusic(): void {
  if (!preferences.music) return;
  const audio = audioContext();
  if (!audio) return;
  if (audio.state === "running") startMusic();
  else audio.resume().then(startMusic).catch(() => {});
}
