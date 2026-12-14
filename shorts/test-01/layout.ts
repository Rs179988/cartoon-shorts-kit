// test-01 ("The Stovepipe That Roared Like Thunder") · LAYOUT:
// Pure numbers, beats, camera path, and world-space hand-grip anchors shared by acting.ts, world.ts, and checks.ts.
// Scale: 1 D = D_SCALE = 0.50 m. Places at x = 0 (Pier Day), x = 200 (Tin-Shop Night), x = 400 (Dawn Causeway), x = 600 (X-Ray Chamber).

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const FRAMES = 1810; // 60.33 s (matches 60.336 s aligned voice cleanly into seamless f1810 == f0 loop)
export const D_SCALE = 0.50;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const ramp = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

export type PlaceKey = "pierDay" | "shopNight" | "dawnPier" | "xray";

export const PLACES = {
  pierDay: { x: 0, label: "Harbor Pier Day" },
  shopNight: { x: 200, label: "Tin-Shop Night" },
  dawnPier: { x: 400, label: "Dawn Causeway" },
  xray: { x: 600, label: "X-Ray Cutaway" },
} as const;

// Key story & action beats synchronized directly to shorts/test-01/words_en.json @ 30fps
export const BEATS = {
  sieveMacro: 28,          // f28 (< f40 scale jump!)
  pierReveal: 76,          // pull-back reveal
  s02Context: 128,         // "You"
  goldSlam: 168,           // "ten"
  s03Turn: 227,            // "But"
  s04Mock: 276,            // "The"
  smithTalk1: [374, 420] as [number, number], // "Your chimney cannot even squeak!"
  s05Night: 438,           // "Still," (6 f cross-fade day -> night)
  s06Craft: 490,           // "He"
  chalkMark: 494,          // "chalks"
  hammerHit: 539,          // "rivets" impact
  matchStrike: 578,        // "match"
  s07Dawn: 588,            // "At" (6 f cross-fade night -> dawn)
  s08Pump: 652,            // "The"
  wetSqueak: 741,          // "squeak"
  s09Torch: 754,           // "Then"
  s10FalseAlarm: 830,      // "Then"
  nothingHold: [866, 882] as [number, number], // 16 f reaction hold
  s11Mock2: 900,           // "The"
  smithTalk2: [955, 987] as [number, number], // "Dead as wet driftwood!"
  s12Yank: 1000,           // "Suddenly,"
  yankFrame: 1018,         // "yanks"
  s13Lanterns: 1046,       // "Every"
  s14Question: 1114,       // "Wait,"
  s15Xray: 1178,           // "Well,"
  s16Squeeze: 1286,        // "Each"
  s17Swing: 1380,          // "It"
  s18Thunder: 1476,        // "And"
  s19Climax: 1555,         // "So"
  bigBlast: 1586,          // "roars" (BIG EXAGGERATION peak!)
  lanternShatter: 1617,    // "shattering"
  hornSkyward: 1666,       // leading into "skyward" (f1680)
  s20Loop: 1692,           // "Now"
} as const;

export const SMITH_WORDS_1 = [
  { t: "Your", f0: 374, f1: 381 },
  { t: "chimney", f0: 381, f1: 393 },
  { t: "cannot", f0: 393, f1: 403 },
  { t: "even", f0: 403, f1: 410 },
  { t: "squeak!", f0: 410, f1: 420 },
];

export const SMITH_WORDS_2 = [
  { t: "Dead", f0: 955, f1: 962 },
  { t: "as", f0: 962, f1: 967 },
  { t: "wet", f0: 967, f1: 973 },
  { t: "driftwood!", f0: 973, f1: 987 },
];

// ---------- Place A (x = 0) Geometry ----------
export const BENCH_A = { at: [-0.02, 0.58] as [number, number], w: 0.58, d: 0.44, h: 0.56 };
export const PIPE_A = { at: [-0.14, 0.48] as [number, number], baseY: 0.56, h: 0.62, r: 0.088 };
export const TINKER_A = [-0.54, 0.14] as [number, number];
export const SMITH_A = [0.76, -0.22] as [number, number];
export const HORN_A = { at: [1.34, -0.18] as [number, number], patSpot: [1.06, 0.88, -0.16] as [number, number, number] };
export const CRATE_A = { at: [0.95, -0.95] as [number, number], w: 0.56, d: 0.44, h: 0.72 };
export const HARBOR_A = [1.54, -1.02] as [number, number];

// ---------- Place B (x = 200) Geometry ----------
export const BENCH_B = { at: [200.0, 0.58] as [number, number], w: 1.72, d: 0.50, h: 0.68 };
export const PIPE_B = { center: [200.0, 0.77, 0.50] as [number, number, number], len: 0.92, r: 0.088 };
export const TINKER_B_START = [199.84, -0.02] as [number, number];
export const TINKER_B_END = [200.22, -0.02] as [number, number];
export const BRAZIER_B = { at: [200.52, 0.48] as [number, number], h: 0.72, r: 0.18 };

// ---------- Place C (x = 400) Geometry ----------
export const HORN_C = { at: [399.18, 0.18] as [number, number], leverBase: [398.96, 0.90, 0.14] as [number, number, number] };
export const SMITH_C = [398.54, 0.02] as [number, number];
export const PIPE_C = { at: [400.96, 0.36] as [number, number], standH: 0.32, legsH: 0.56, pipeBaseY: 0.88, pipeH: 0.80, r: 0.095 };
export const TINKER_C = [400.46, 0.06] as [number, number];
export const BLEACHER_C = { z: -1.74, seatY: 0.44, backZ: -2.10 };
export const HARBOR_C = [399.55, -1.74] as [number, number];
export const MERCHANT_C = [400.28, -1.74] as [number, number];
export const SAILOR_C = [401.02, -1.74] as [number, number];

// ---------- Pure Shared Hand-Grip Paths (world metres, single source for acting.ts + world.ts + checks.ts) ----------

export function sieveGripA(F: number): {
  handR: [number, number, number];
  handL: [number, number, number];
  sieveTip: [number, number, number];
} {
  const isLoop = F >= BEATS.s20Loop;
  const phase = isLoop
    ? clamp((F - BEATS.s20Loop) / (FRAMES - BEATS.s20Loop))
    : clamp(F / 75);
  const plunge = Math.sin(phase * Math.PI * 2 + 0.45);
  const rimY = PIPE_A.baseY + PIPE_A.h; // 1.18 m
  const handRY = rimY + 0.09 + 0.045 * plunge;
  return {
    handR: [PIPE_A.at[0] - 0.04, handRY, PIPE_A.at[1] - 0.03],
    handL: [PIPE_A.at[0] - PIPE_A.r - 0.04, rimY - 0.14, PIPE_A.at[1]],
    sieveTip: [PIPE_A.at[0], handRY - 0.14, PIPE_A.at[1]],
  };
}

export function craftGripB(F: number): {
  mode: "caliper" | "chalk" | "hammer" | "match";
  handR: [number, number, number];
  handL: [number, number, number];
  target: [number, number, number];
} {
  const rivetX = PIPE_B.center[0] - 0.16;
  const rivetY = PIPE_B.center[1] + PIPE_B.r; // 0.858 m
  const rivetZ = PIPE_B.center[2];
  if (F < BEATS.s06Craft) {
    const sway = 0.025 * Math.sin((F - BEATS.s05Night) * 0.12);
    return {
      mode: "caliper",
      handR: [rivetX + sway, rivetY + 0.04, rivetZ - 0.04],
      handL: [PIPE_B.center[0] + 0.14, PIPE_B.center[1] + PIPE_B.r + 0.04, rivetZ],
      target: [rivetX + sway, rivetY, rivetZ],
    };
  }
  if (F < 528) {
    const p = (F - BEATS.s06Craft) * 0.22;
    return {
      mode: "chalk",
      handR: [rivetX + 0.02 * Math.sin(p), rivetY + 0.02 + 0.025 * Math.cos(p), rivetZ - 0.04],
      handL: [PIPE_B.center[0] + 0.14, PIPE_B.center[1] + PIPE_B.r + 0.04, rivetZ],
      target: [rivetX, rivetY, rivetZ],
    };
  }
  if (F < 564) {
    const up = ramp(F, 528, 534);
    const hit = ramp(F, 538, 540);
    const rec = ramp(F, 543, 560);
    const rest: [number, number, number] = [rivetX - 0.05, rivetY + 0.14, rivetZ - 0.06];
    const wind: [number, number, number] = [rivetX - 0.18, rivetY + 0.34, rivetZ - 0.15];
    const strike: [number, number, number] = [rivetX - 0.04, rivetY + 0.12, rivetZ - 0.04];
    const p1 = mix3(rest, wind, up);
    const p2 = mix3(p1, strike, hit);
    const handR = mix3(p2, rest, rec * 0.65);
    return {
      mode: "hammer",
      handR,
      handL: [PIPE_B.center[0] + 0.14, PIPE_B.center[1] + PIPE_B.r + 0.04, rivetZ],
      target: [rivetX, rivetY, rivetZ],
    };
  }
  const m = ramp(F, 564, 581);
  const bx = BRAZIER_B.at[0] - 0.14;
  const by = BRAZIER_B.h + 0.10;
  const bz = BRAZIER_B.at[1] - 0.06;
  const handR = mix3([PIPE_B.center[0] + 0.12, rivetY + 0.13, rivetZ - 0.08], [bx, by, bz], m);
  return {
    mode: "match",
    handR,
    handL: [PIPE_B.center[0] + 0.18, rivetY + 0.04, rivetZ - 0.12],
    target: [bx + 0.06, by - 0.04, bz + 0.04],
  };
}

export function bellowsGripC(F: number): [number, number, number] {
  const p = clamp((F - BEATS.s08Pump) / 86);
  const cycle = Math.sin(p * Math.PI * 5.0);
  const base = HORN_C.leverBase;
  return [base[0], base[1] + 0.09 * cycle, base[2]];
}

export function torchGripC(F: number): {
  handR: [number, number, number];
  flameTip: [number, number, number];
  yanked: number;
} {
  const yanked = ramp(F, BEATS.yankFrame - 1, BEATS.yankFrame + 2);
  const underGrip: [number, number, number] = [PIPE_C.at[0] - 0.24, PIPE_C.pipeBaseY - 0.14, PIPE_C.at[1] - 0.06];
  const awayGrip: [number, number, number] = [TINKER_C[0] - 0.18, 0.96, TINKER_C[1] + 0.16];
  const jitter = (1 - yanked) * 0.012 * Math.sin(F * 0.25);
  const handR: [number, number, number] = mix3(
    [underGrip[0], underGrip[1] + jitter, underGrip[2]],
    awayGrip,
    yanked
  );
  const underTip: [number, number, number] = [PIPE_C.at[0], PIPE_C.pipeBaseY - 0.03, PIPE_C.at[1]];
  const awayTip: [number, number, number] = [TINKER_C[0] - 0.34, 1.18, TINKER_C[1] + 0.24];
  const flameTip = mix3(underTip, awayTip, yanked);
  return { handR, flameTip, yanked };
}

// ---------- Pure Camera Path (12 declared cuts, continuous motion, exact loop f1810 == f0) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

export const CUTS = [
  BEATS.sieveMacro,   // 28:  S01 macro sieve before f40
  BEATS.pierReveal,   // 76:  S01/S02 pull-back reveal
  BEATS.s03Turn,      // 227: S03 axial pipe bore
  BEATS.s04Mock,      // 276: S04 low-angle Smith mockery
  BEATS.s05Night,     // 438: S05 cross-fade into night window
  BEATS.s06Craft,     // 490: S06 workbench craft
  BEATS.s07Dawn,      // 588: S07 cross-fade into dawn pier
  BEATS.s09Torch,     // 754: S09 tinker torch + false alarm + scoff
  BEATS.s12Yank,      // 1000: S12 yank torch + humming lanterns + question
  BEATS.s15Xray,      // 1178: S15-S18 Place D X-ray cutaway
  BEATS.s19Climax,    // 1555: S19 Place C BIG EXAGGERATION
  BEATS.s20Loop,      // 1692: S20 Place A loop back to f0
];

export function activePlace(F: number): PlaceKey {
  if (F < BEATS.s05Night) return "pierDay";
  if (F < BEATS.s07Dawn) return "shopNight";
  if (F < BEATS.s15Xray) return "dawnPier";
  if (F < BEATS.s19Climax) return "xray";
  if (F < BEATS.s20Loop) return "dawnPier";
  return "pierDay";
}

const F0_POS: [number, number, number] = [-0.38, 1.12, 1.56];
const F0_TARGET: [number, number, number] = [-0.34, 1.18, 0.28];
const F0_FOV = 87.7;

export function shortCam(F: number): Shot {
  if (F < CUTS[0]) {
    const k = F / CUTS[0];
    return {
      pos: mix3(F0_POS, [-0.34, 1.13, 1.34], k),
      target: mix3(F0_TARGET, [-0.28, 1.19, 0.30], k),
      fov: mix(F0_FOV, 85.0, k),
      roll: 0,
    };
  }
  if (F < CUTS[1]) {
    const k = (F - CUTS[0]) / (CUTS[1] - CUTS[0]);
    return {
      pos: mix3([-0.20, 1.36, 1.00], [-0.08, 1.31, 0.88], k),
      target: mix3([PIPE_A.at[0], 1.18, PIPE_A.at[1]], [PIPE_A.at[0], 1.15, PIPE_A.at[1]], k),
      fov: mix(100, 96, k),
      roll: -1.5 * Math.sin(k * Math.PI),
    };
  }
  if (F < CUTS[2]) {
    const k = (F - CUTS[1]) / (CUTS[2] - CUTS[1]);
    const slamPush = Math.sin(Math.PI * ramp(F, BEATS.goldSlam - 3, BEATS.goldSlam + 12));
    const pos = mix3([0.10, 1.15, 2.35], [0.96, 1.22, 1.80], k);
    pos[2] -= 0.24 * slamPush;
    return {
      pos,
      target: mix3([0.15, 1.05, 0.15], [1.15, 0.98, -0.75], k),
      fov: mix(87.7, 83.5, k),
      roll: 0.8 * Math.sin(k * Math.PI),
    };
  }
  if (F < CUTS[3]) {
    const k = (F - CUTS[2]) / (CUTS[3] - CUTS[2]);
    return {
      pos: mix3([PIPE_A.at[0] + 0.24, 1.56, 0.94], [PIPE_A.at[0] + 0.12, 1.46, 0.68], k),
      target: mix3([PIPE_A.at[0] - 0.42, 0.74, -0.35], [PIPE_A.at[0] - 0.38, 0.72, -0.45], k),
      fov: mix(104, 96, k),
      roll: 1.4 * k,
    };
  }
  if (F < CUTS[4]) {
    const k = (F - CUTS[3]) / (CUTS[4] - CUTS[3]);
    const talkPush = ramp(F, 368, 418);
    return {
      pos: mix3([0.36, 0.68, 1.65], [0.62, 0.88, 1.18], k * 0.6 + 0.4 * talkPush),
      target: mix3([0.92, 1.08, -0.22], [0.80, 1.15, -0.22], k),
      fov: mix(87.7, 81.0, talkPush),
      roll: -1.4 * Math.sin(k * Math.PI),
    };
  }
  if (F < CUTS[5]) {
    const k = (F - CUTS[4]) / (CUTS[5] - CUTS[4]);
    return {
      pos: mix3([200.06, 1.08, 3.25], [199.96, 1.04, 2.52], k),
      target: mix3([199.92, 1.02, 0.15], [199.88, 1.02, 0.08], k),
      fov: mix(74, 76, k),
      roll: 0,
    };
  }
  if (F < CUTS[6]) {
    const k = (F - CUTS[5]) / (CUTS[6] - CUTS[5]);
    const hitZoom = Math.sin(Math.PI * ramp(F, BEATS.hammerHit - 2, BEATS.hammerHit + 10));
    const matchPan = ramp(F, 554, 586);
    const pos = mix3([199.38, 1.12, 1.24], [200.42, 1.08, 1.18], matchPan);
    pos[2] -= 0.14 * k + 0.22 * hitZoom;
    return {
      pos,
      target: mix3([199.88, 0.94, 0.36], [200.34, 0.94, 0.38], matchPan),
      fov: mix(90, 83, k) - 4 * hitZoom,
      roll: 1.6 * hitZoom,
    };
  }
  if (F < CUTS[7]) {
    const k = (F - CUTS[6]) / (CUTS[7] - CUTS[6]);
    const pumpTrack = ramp(F, BEATS.s08Pump - 18, BEATS.wetSqueak);
    const squeakPush = Math.sin(Math.PI * ramp(F, BEATS.wetSqueak - 3, BEATS.wetSqueak + 10));
    const drift = k * 0.35;
    const pos = mix3([400.10, 1.65 - 0.18 * k, 3.40 - drift], [398.95, 0.98, 1.68], pumpTrack);
    pos[2] -= 0.18 * squeakPush;
    return {
      pos,
      target: mix3([399.95, 1.15 - 0.08 * k, -0.35], [398.92, 0.98, 0.14], pumpTrack),
      fov: mix(88.5, 83.0, k) - 4 * squeakPush,
      roll: -1.1 * Math.sin(k * Math.PI),
    };
  }
  if (F < CUTS[8]) {
    const holdA = BEATS.nothingHold[0];
    const holdB = BEATS.nothingHold[1];
    const fEff = F < holdA ? F : F <= holdB ? holdA : F - (holdB - holdA);
    const kEff = (fEff - CUTS[7]) / (CUTS[8] - CUTS[7] - (holdB - holdA));
    const panSmith = ramp(fEff, BEATS.s11Mock2 - 12, BEATS.s11Mock2 + 24);
    const pos = mix3([400.28, 0.96, 1.54], [399.30, 1.02, 1.48], panSmith);
    pos[0] -= 0.14 * kEff * (1 - panSmith);
    pos[2] -= 0.32 * kEff;
    return {
      pos,
      target: mix3([400.90, 1.02, 0.28], [399.20, 1.12, -0.65], panSmith + 0.08 * kEff),
      fov: mix(89.0, 82.5, kEff),
      roll: 0.9 * Math.sin(kEff * Math.PI),
    };
  }
  if (F < CUTS[9]) {
    const k = (F - CUTS[8]) / (CUTS[9] - CUTS[8]);
    const yankZoom = Math.sin(Math.PI * ramp(F, BEATS.yankFrame - 2, BEATS.yankFrame + 12));
    const trackLant = ramp(F, BEATS.s13Lanterns - 4, BEATS.s14Question - 6);
    const cuTink = ramp(F, BEATS.s14Question - 4, BEATS.s15Xray - 2);
    const p1 = mix3([399.85, 1.04, 1.32], [399.78, 1.08, 0.72], trackLant);
    const pos = mix3(p1, [400.42, 1.14, 1.14], cuTink);
    pos[2] -= 0.18 * yankZoom + 0.08 * k;
    const t1 = mix3([400.62, 1.00, 0.18], [399.65, 1.05, -0.82], trackLant);
    const target = mix3(t1, [400.48, 1.18, 0.10], cuTink);
    return {
      pos,
      target,
      fov: mix(91, 78, cuTink) - 5 * yankZoom,
      roll: 1.5 * yankZoom,
    };
  }
  if (F < CUTS[10]) {
    const k = (F - CUTS[9]) / (CUTS[10] - CUTS[9]);
    const zoomMesh = ramp(F, BEATS.s16Squeeze - 10, BEATS.s17Swing);
    const pullFull = ramp(F, BEATS.s17Swing, BEATS.s18Thunder);
    const blastPush = ramp(F, BEATS.s18Thunder, BEATS.s19Climax);
    const p1 = mix3([600.0, 1.55, 3.05], [600.0, 1.12, 1.95], zoomMesh);
    const p2 = mix3(p1, [600.0, 1.65, 3.25], pullFull);
    const pos = mix3(p2, [600.0, 0.95, 2.05], blastPush);
    pos[0] += 0.12 * Math.sin(k * Math.PI);
    const t1 = mix3([600.0, 1.45, 0.0], [600.0, 1.02, 0.0], zoomMesh);
    const t2 = mix3(t1, [600.0, 1.60, 0.0], pullFull);
    const target = mix3(t2, [600.0, 2.25, 0.0], blastPush);
    return {
      pos,
      target,
      fov: mix(mix(87.7, 96, zoomMesh), 108, blastPush),
      roll: 1.6 * Math.sin(k * Math.PI * 2),
    };
  }
  if (F < CUTS[11]) {
    const k = (F - CUTS[10]) / (CUTS[11] - CUTS[10]);
    const shakeEnv = F >= BEATS.bigBlast && F <= BEATS.bigBlast + 12 ? 1 - (F - BEATS.bigBlast) / 12 : 0;
    const shakeY = 0.09 * shakeEnv * Math.sin((F - BEATS.bigBlast) * 2.4);
    const followHorn = ramp(F, BEATS.lanternShatter, BEATS.s20Loop - 6);
    const pos = mix3([399.95, 0.72, 2.68], [399.65, 0.84, 2.25], k);
    pos[1] += shakeY;
    const target = mix3([400.05, 1.08, 0.15], [399.15, 2.85, -0.45], followHorn);
    target[1] += shakeY * 0.5;
    return {
      pos,
      target,
      fov: mix(87.7, 98.0, followHorn),
      roll: 2.2 * Math.sin(k * Math.PI) * (1 - followHorn),
    };
  }
  const k = clamp((F - CUTS[11]) / (FRAMES - CUTS[11]));
  return {
    pos: mix3([-0.46, 1.12, 1.88], F0_POS, k),
    target: mix3([-0.40, 1.18, 0.24], F0_TARGET, k),
    fov: mix(89.5, F0_FOV, k),
    roll: 0,
  };
}
