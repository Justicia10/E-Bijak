import type { Character, CharacterId } from "../types";

// Tokoh pemandu. Dipindahkan dari config/chapter1.php versi Laravel.
export const characters: Record<CharacterId, Character> = {
  bijak: {
    name: "BIJAK",
    role: "Guru Petualangan",
    portrait: "assets/chapter-1/characters/bijak-peek.png",
    framePortrait: "assets/chapter-1/characters/bijak-frame.png",
    topFramePortrait: "assets/chapter-1/characters/bijak-over-frame.png",
  },
  sigani: {
    name: "Sigani",
    role: "Pemandu Sampah Organik",
    portrait: "assets/chapter-1/characters/sigani-peek.png",
    framePortrait: "assets/chapter-1/characters/sigani-frame.png",
  },
  sianor: {
    name: "Sianor",
    role: "Pemandu Sampah Anorganik",
    portrait: "assets/chapter-1/characters/sianor-peek.png",
    framePortrait: "assets/chapter-1/characters/sianor-frame.png",
  },
  sibertri: {
    name: "Sibertri",
    role: "Pemandu Keselamatan B3",
    portrait: "assets/chapter-1/characters/sibertri-peek.png",
    framePortrait: "assets/chapter-1/characters/sibertri-frame.png",
  },
};
