// ep02 · CAST: 5 distinct 2D card characters (Carpenter, Master Millwright + Soot/Hatless variant, 3 Guild Spectators).
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export type CastMember = { id: string; style: Style3; face: Face };

const SKIN = "#FFF9F6";
const LILAC: [number, number, number] = [0.84, 0.80, 0.94];
const SOOT_SHADE: [number, number, number] = [0.52, 0.45, 0.44];
const BASE = {
  stripeA: "#0E857F",
  stripeB: "#F9F0E7",
  bandana: "#E54826",
  dots: "#FFF8F0",
  skin: SKIN,
  skinShade: LILAC,
};

/** THE CARPENTER (Lead): Forest-emerald tunic, warm tan tool-belt, spiky chestnut hair (hat: null) */
export const CARPENTER: CastMember = {
  id: "carpenter",
  style: {
    ...BASE,
    width: 0.96,
    clothes: [
      { t: "plain", color: "#0E857F" },
      { t: "band", s0: 0.24, s1: 0.42, color: "#D98C2B" },
      { t: "band", s0: 0.36, s1: 0.44, color: "#6E4224" },
      { t: "buttons", ang: 0.0, s0: 0.72, s1: 1.04, n: 2, r: 0.036, color: "#F7C948" },
    ],
    hat: null,
    hair: { color: "#5C331E", theta: 0.90, spikes: 6, amp: 0.18, tufts: 3 },
  },
  face: { eyes: "moon", lid: 0.52, mouth: "smirk", mouthTilt: 0.08, brows: { ang: 0.06, height: 0.03 }, eyesY: 0.02 },
};

const MILLWRIGHT_BASE: Style3 = {
  ...BASE,
  width: 1.16,
  clothes: [
    { t: "plain", color: "#164BA8" },
    { t: "open", s0: 0.44, s1: 1.24, a0: 0.12, a1: 0.26, inner: "#F7EFE4" },
    { t: "band", s0: 0.28, s1: 0.42, color: "#8F2B24" },
    { t: "buttons", ang: 0.46, s0: 0.62, s1: 0.98, n: 3, r: 0.04, color: "#F4C03E" },
    { t: "buttons", ang: -0.46, s0: 0.62, s1: 0.98, n: 3, r: 0.04, color: "#F4C03E" },
  ],
  coatTail: { color: "#164BA8", lining: "#F0B63A", length: 0.42 },
};

/** THE MASTER MILLWRIGHT (Mocker): Royal cobalt coat with coat-tail, bushy mustache, navy-and-gold tricorn */
export const MILLWRIGHT: CastMember = {
  id: "millwright",
  style: {
    ...MILLWRIGHT_BASE,
    hat: { t: "tricorn", color: "#1A2542", trim: "#F0B63A" },
  },
  face: { eyes: "moon", lid: 0.40, mouth: "teeth", mouthTilt: -0.08, brows: { ang: -0.16, height: 0 }, eyesY: 0.03 },
};

/** SOOT-COVERED, HATLESS MILLWRIGHT (after big exaggeration blasts his tricorn & bellows skyward in S19, through S20 loop!) */
export const MILLWRIGHT_SOOT: CastMember = {
  id: "millwright",
  style: {
    ...MILLWRIGHT_BASE,
    skin: "#B99A88",
    skinShade: SOOT_SHADE,
    clothes: [
      { t: "plain", color: "#233658" },
      { t: "open", s0: 0.44, s1: 1.24, a0: 0.12, a1: 0.26, inner: "#BFB2A6" },
      { t: "band", s0: 0.28, s1: 0.42, color: "#582422" },
    ],
    coatTail: { color: "#233658", lining: "#A88844", length: 0.42 },
    hat: null,
    hair: { color: "#261E24", theta: 0.92, spikes: 8, amp: 0.20, tufts: 5 },
  },
  face: { eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.07 }, eyesY: 0.02 },
};

/** THREE GUILD SPECTATORS (Place C Terrace — distinct primaries; #3 is the running-gag Sleepy Scribe!) */
export const SPECTATORS: CastMember[] = [
  {
    id: "spec1",
    style: {
      ...BASE,
      width: 0.98,
      clothes: [
        { t: "plain", color: "#E54826" },
        { t: "band", s0: 0.28, s1: 0.42, color: "#6E4427" },
      ],
      hat: { t: "straw", color: "#E5C168", band: "#9B2C1B" },
    },
    face: { eyes: "moon", lid: 0.45, mouth: "smirk", brows: { ang: 0.02, height: 0.02 }, eyesY: 0.02 },
  },
  {
    id: "spec2",
    style: {
      ...BASE,
      width: 0.94,
      clothes: [
        { t: "plain", color: "#E6B838" },
        { t: "band", s0: 0.26, s1: 0.40, color: "#543927" },
      ],
      hat: null,
      hair: { color: "#2E1E1A", theta: 0.86, spikes: 4, amp: 0.08, tufts: 2 },
    },
    face: { eyes: "moon", lid: 0.48, mouth: "smile", brows: { ang: 0.05, height: 0.03 }, eyesY: 0.02 },
  },
  {
    id: "spec3", // SLEEPY GUILD SCRIBE — stays asleep even during the hurricane blast!
    style: {
      ...BASE,
      width: 1.02,
      clothes: [
        { t: "plain", color: "#5A2C68" },
        { t: "band", s0: 0.26, s1: 0.40, color: "#3A2B26" },
      ],
      hat: null,
      hair: { color: "#76727A", theta: 0.84, spikes: 4, amp: 0.09, tufts: 2 },
    },
    face: { eyes: "moon", lid: 0.80, mouth: "o", brows: { ang: 0.08, height: 0.01 }, eyesY: 0.025 },
  },
];

/** Expressive faces keyed to beat emotion hits */
export const FACES = {
  carpFocused: { eyes: "moon", lid: 0.46, mouth: "smirk", brows: { ang: -0.10, height: 0.01 }, eyesY: 0.02 } as Face,
  carpGrin: { eyes: "arc", mouth: "smile", brows: { ang: 0.14, height: 0.05 }, eyesY: 0.02 } as Face,
  carpSmirk: { eyes: "moon", lid: 0.34, mouth: "smirk", mouthTilt: 0.10, brows: { ang: 0.10, height: 0.04 }, eyesY: 0.02 } as Face,
  carpUhOh: { eyes: "O", mouth: "wavy", brows: { ang: 0.16, height: 0.06 }, eyesY: 0.02 } as Face,
  carpPull: { eyes: "chevron", mouth: "teeth", brows: { ang: -0.22, height: -0.01 }, eyesY: 0.025 } as Face,
  millSmug: { eyes: "moon", lid: 0.42, mouth: "teeth", mouthTilt: -0.10, brows: { ang: -0.16, height: 0.01 }, eyesY: 0.03 } as Face,
  millLaugh: { eyes: "arc", mouth: "laugh", mouthOpen: 0.88, brows: { ang: 0.16, height: 0.06 }, eyesY: 0.02 } as Face,
  millStrain: { eyes: "chevron", mouth: "teeth", brows: { ang: -0.30, height: -0.02 }, eyesY: 0.03 } as Face,
  millAwkward: { eyes: "blank", mouth: "wavy", brows: { ang: 0.14, height: 0.06 }, eyesY: 0.02 } as Face,
  millShock: { eyes: "O", mouth: "o", brows: { ang: 0.26, height: 0.09 }, eyesY: 0.015 } as Face,
  millNervous: { eyes: "O", mouth: "wavy", brows: { ang: 0.22, height: 0.07 }, eyesY: 0.02 } as Face,
  specWatch: { eyes: "moon", lid: 0.48, mouth: "smirk", brows: { ang: 0.04, height: 0.03 }, eyesY: 0.02 } as Face,
  specGroan: { eyes: "moon", lid: 0.45, mouth: "wavy", brows: { ang: -0.14, height: 0.02 }, eyesY: 0.02 } as Face,
  specShock: { eyes: "O", mouth: "o", brows: { ang: 0.24, height: 0.08 }, eyesY: 0.015 } as Face,
  specSleepy: { eyes: "moon", lid: 0.82, mouth: "o", brows: { ang: 0.08, height: 0.01 }, eyesY: 0.025 } as Face,
};
