// test-01 · CAST: Five invented 2D-card characters with distinct silhouettes and saturated palettes.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export type CastMember = { style: Style3; face: Face };

export const FACES = {
  FOCUSED: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.22, height: 0.02 } } as Face,
  SQUINT: { eyes: "chevron", mouth: "line", mouthScale: 0.85, brows: { ang: -0.28, height: -0.02 } } as Face,
  GRIN: { eyes: "arc", mouth: "smile", mouthOpen: 0.55, brows: { ang: 0.20, height: 0.06 } } as Face,
  EVIL_GRIN: { eyes: "moon", lid: 0.58, mouth: "teeth", mouthTilt: -0.14, brows: { ang: -0.34, height: 0.0 } } as Face,
  SMUG: { eyes: "moon", lid: 0.55, mouth: "smirk", mouthTilt: -0.10, brows: { ang: 0.16, height: 0.04 } } as Face,
  LAUGH: { eyes: "arc", mouth: "laugh", mouthOpen: 0.95, brows: { ang: 0.28, height: 0.08 } } as Face,
  SCOFF: { eyes: "moon", lid: 0.65, mouth: "wavy", mouthTilt: 0.08, brows: { ang: -0.24, height: 0.02 } } as Face,
  SHOCKED: { eyes: "O", mouth: "o", mouthOpen: 0.95, brows: { ang: 0.35, height: 0.12 } } as Face,
  UHOH: { eyes: "O", mouth: "wavy", mouthOpen: 0.45, brows: { ang: 0.25, height: 0.08 } } as Face,
  WORRIED: { eyes: "moon", lid: 0.20, mouth: "wavy", mouthTilt: 0.08, brows: { ang: 0.32, height: 0.06 } } as Face,
  CONFUSED: { eyes: "moon", lid: 0.30, mouth: "o", mouthOpen: 0.35, brows: { ang: 0.22, height: 0.05 } } as Face,
  ANNOYED: { eyes: "moon", lid: 0.70, mouth: "line", mouthTilt: 0.06, brows: { ang: -0.30, height: -0.02 } } as Face,
  SLEEPY: { eyes: "line", mouth: "line", mouthScale: 0.6, brows: { ang: 0.05, height: -0.04 } } as Face,
  WATCHFUL: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: -0.10, height: 0.02 } } as Face,
} as const;

export const TINKER: CastMember = {
  style: {
    stripeA: "#0E857F",
    stripeB: "#0E857F",
    bandana: "#0E857F",
    dots: "#FAF0E2",
    skin: "#FDF6EE",
    skinShade: [0.90, 0.87, 0.94],
    width: 0.96,
    hat: null,
    hair: { color: "#784422", theta: 1.48, amp: 0.14, spikes: 7, tufts: 5 },
    clothes: [
      { t: "plain", color: "#0E857F" },
      { t: "panel", s0: 0.04, s1: 0.92, a: 0.92, color: "#D96626" },
      { t: "band", s0: 0.30, s1: 0.40, color: "#583018" },
      { t: "buttons", ang: 0, s0: 0.56, s1: 0.82, n: 2, r: 0.036, color: "#F2C038" },
    ],
    seed: 11,
  },
  face: FACES.FOCUSED,
};

export const SMITH: CastMember = {
  style: {
    stripeA: "#164BA8",
    stripeB: "#F4E8D2",
    bandana: "#15264A",
    dots: "#F2BA2E",
    skin: "#FBF4EB",
    skinShade: [0.90, 0.87, 0.94],
    width: 1.08,
    hat: { t: "tricorn", color: "#15264A", trim: "#F2BA2E" },
    mark: { t: "mustache" },
    coatTail: { color: "#123D8A", lining: "#F4E8D2", length: 0.50 },
    clothes: [
      { t: "plain", color: "#164BA8" },
      { t: "open", s0: 0.06, s1: 1.06, a0: 0.44, a1: 0.34, inner: "#F4E8D2" },
      { t: "band", s0: 0.16, s1: 0.28, color: "#28222C" },
      { t: "buttons", ang: -0.46, s0: 0.40, s1: 0.92, n: 4, r: 0.036, color: "#F2BA2E" },
      { t: "buttons", ang: 0.46, s0: 0.40, s1: 0.92, n: 4, r: 0.036, color: "#F2BA2E" },
    ],
    seed: 23,
  },
  face: FACES.SMUG,
};

export const SMITH_SOOT: CastMember = {
  style: {
    ...SMITH.style,
    skin: "#DDD0C4",
    skinShade: [0.74, 0.70, 0.74],
    hat: null,
    hair: { color: "#26262C", theta: 1.10, amp: 0.16, spikes: 9, tufts: 6 },
    hairs: 3,
    seed: 23,
  },
  face: FACES.UHOH,
};

export const HARBOR_MASTER: CastMember = {
  style: {
    stripeA: "#DF4426",
    stripeB: "#FAF0E2",
    bandana: "#222E4A",
    dots: "#F2C641",
    skin: "#FCF5ED",
    skinShade: [0.91, 0.88, 0.94],
    width: 1.12,
    hat: { t: "tricorn", color: "#222E4A", trim: "#F2C641" },
    clothes: [
      { t: "plain", color: "#DF4426" },
      { t: "open", s0: 0.08, s1: 1.06, a0: 0.38, a1: 0.28, inner: "#FAF0E2" },
      { t: "band", s0: 0.18, s1: 0.28, color: "#221D24" },
      { t: "buttons", ang: 0.42, s0: 0.44, s1: 0.88, n: 3, r: 0.038, color: "#F5C438" },
    ],
    seed: 37,
  },
  face: FACES.WATCHFUL,
};

export const MERCHANT: CastMember = {
  style: {
    stripeA: "#E2AD28",
    stripeB: "#8C232A",
    bandana: "#8C232A",
    dots: "#FAF0E2",
    skin: "#FDF6EE",
    skinShade: [0.90, 0.88, 0.94],
    width: 0.98,
    hat: null,
    hair: { color: "#4E2D1D", theta: 1.72, amp: 0.07, spikes: 6 },
    earring: { side: -1, color: "#F2C641" },
    clothes: [
      { t: "plain", color: "#E2AD28" },
      { t: "band", s0: 0.22, s1: 0.34, color: "#8C232A" },
      { t: "tail", ang: -0.45, s0: 0.02, s1: 0.30, width: 0.16, color: "#8C232A" },
    ],
    seed: 41,
  },
  face: FACES.WATCHFUL,
};

export const SAILOR: CastMember = {
  style: {
    stripeA: "#273A7D",
    stripeB: "#F7F1E8",
    bandana: "#2C8ADC",
    dots: "#F7F1E8",
    skin: "#FDF7F0",
    skinShade: [0.91, 0.88, 0.94],
    width: 0.92,
    clothes: [
      { t: "stripes", a: "#273A7D", b: "#F7F1E8" },
      { t: "band", s0: 0.0, s1: 0.16, color: "#1C2444" },
    ],
    seed: 53,
  },
  face: FACES.SLEEPY,
};
