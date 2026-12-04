import { audioContext, note, preferences } from "./scene";

// Musik suasana peta: gemericik air dan melodi pelan yang dibuat langsung oleh browser (Web Audio), tanpa file.
// Dipindahkan dari resources/js/adventure.js versi Laravel.

const voices = new Set<OscillatorNode>();
let timer: number | undefined;
let stream: AudioBufferSourceNode | undefined;

export function stopMusic(): void {
  window.clearInterval(timer);
  timer = undefined;
  for (const voice of voices) voice.stop();
  voices.clear();
  stream?.stop();
  stream = undefined;
}

export function startMusic(): void {
  if (!preferences.music || document.hidden) {
    stopMusic();
    return;
  }
  if (timer !== undefined) return;
  const audio = audioContext();
  if (!audio || audio.state !== "running") return;

  const water = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = water.getChannelData(0);
  let previous = 0;
  for (let index = 0; index < samples.length; index++) {
    previous = (previous + (Math.random() * 2 - 1) * 0.065) / 1.065;
    samples[index] = previous;
  }
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 510;
  const volume = audio.createGain();
  volume.gain.value = 0.08;
  stream = audio.createBufferSource();
  stream.buffer = water;
  stream.loop = true;
  stream.connect(filter).connect(volume).connect(audio.destination);
  stream.start();

  let phrase = 0;
  const melody = [[392, 494, 587, 523], [440, 523, 659, 587], [392, 494, 587, 523], [330, 440, 494, 392]];
  const playPhrase = () => {
    const now = audio.currentTime;
    const tones: [number, number, number, number, number][] = melody[phrase % melody.length].map((frequency, index) => [
      frequency, frequency, 0.016, now + index * 0.49, 0.58,
    ]);
    if (phrase % 2 === 0) tones.push([1550, 2200, 0.006, now + 2.65, 0.18], [1630, 2050, 0.004, now + 2.86, 0.17]);
    for (const tone of tones) {
      const voice = note(audio, ...tone);
      voices.add(voice);
      voice.addEventListener("ended", () => voices.delete(voice), { once: true });
    }
    phrase++;
  };
  playPhrase();
  timer = window.setInterval(playPhrase, 3800);
}

/** Browser hanya mengizinkan suara setelah siswa berinteraksi; panggil ini dari klik atau tombol. */
export function unlockMusic(): void {
  if (!preferences.music) return;
  audioContext()?.resume().then(startMusic).catch(() => {});
}
