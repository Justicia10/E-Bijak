import { playTetot, playYeay } from "./scene";

// Umpan balik jawaban: tanda centang atau silang besar di tengah layar, bersama suara "Yeay!" atau "Tetot!".
// Dipanggil dari kegiatan mana pun; komponen AnswerBurst di App yang menampilkannya.

export interface AnswerEvent {
  id: number;
  correct: boolean;
}

type Listener = (event: AnswerEvent) => void;

const listeners = new Set<Listener>();
let counter = 0;

export function onAnswer(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Tampilkan ✓ "Yeay!" bila benar, atau ✗ "Tetot!" bila belum tepat. */
export function showAnswer(correct: boolean, sound = true): void {
  if (sound) {
    if (correct) playYeay();
    else playTetot();
  }
  counter += 1;
  const event = { id: counter, correct };
  listeners.forEach((listener) => listener(event));
}
