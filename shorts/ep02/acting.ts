// ep02 · ACTING: pure frame-based character poses (no Three.js scene state).
// Same frame in -> exact same pose out. Used by both Ep02.tsx and checks.ts.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, ramp, mix, type StepPlan } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { CARPENTER, FACES, MILLWRIGHT, MILLWRIGHT_SOOT, SPECTATORS } from "./cast";
import {
  BEATS, D_SCALE, LOG_A, MILL_LINE_1, MILL_LINE_2, POS_A, POS_B, POS_C, m2D, placeAt,
} from "./layout";

/** Hand ball radius in metres */
export const HAND_R = 0.08 * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

type Stance = {
  at: [number, number];
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  elbowR?: V3;
  elbowL?: V3;
  face: Face;
};

const FREE_TOE = 0.42;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

/** Asymmetric planted stance: support foot flat on floor (0.034 D), free foot on toe tip */
export function stance(o: Stance): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.28 * w, 0, 0), heading: g - 0.55 * w };
  const free = { p: local(floor, g, -(0.34 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.20), heading: g + 0.5 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.85 * w, 0, 0.45);
  const kneeB = dl(g, -0.25 * w, 0, 1.0);
  return {
    hips: c,
    turn: g,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR ?? dl(g, 1, -0.25, -0.35),
    elbowPoleL: o.elbowL ?? dl(g, -1, -0.25, -0.35),
    face: o.face,
  };
}

const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

const withBlink = (face: Face, f: number, marks: number[]): Face => ({
  ...face,
  blink: Math.max(face.blink ?? 0, blinkAt(f, marks)),
});

/** Exact hand contact point on the surface of vertical hollow log A (radius + HAND_R) */
function logASurfaceTouch(yMetres: number, angRad: number): V3 {
  const r = LOG_A.radius + HAND_R * 0.96;
  return [m2D(LOG_A.at[0] + Math.cos(angRad) * r), m2D(yMetres), m2D(LOG_A.at[1] + Math.sin(angRad) * r)];
}

/** Carpenter walk-in plan in Place C Dawn (EVEN 6 steps so both feet spend >= 50% on ground!) */
const C_FROM = D2(POS_C.carpWalkStart);
const C_TO = D2(POS_C.carpAtSluice);
const C_HEAD = Math.atan2(C_TO[0] - C_FROM[0], C_TO[1] - C_FROM[1]);
export const WALK_C_STEPS = 6;
const C_STRIDE = (Math.hypot(C_TO[0] - C_FROM[0], C_TO[1] - C_FROM[1]) - 0.07) / (WALK_C_STEPS - 1);

const walkCPlan: StepPlan = {
  f0: BEATS.s07Dawn,
  origin: C_FROM,
  heading: C_HEAD,
  L: C_STRIDE,
  width: 0.16,
  steps: WALK_C_STEPS,
  height: 1.21,
  drop: 0.12,
};
export const WALK_C_END = BEATS.s07Dawn + Math.ceil(WALK_C_STEPS * 10.6);

// ============================================================================
// 1. THE CARPENTER (Lead Hero)
// ============================================================================
export function carpenterPose(F: number): Pose3 {
  const p = placeAt(F);
  const breathe = 0.012 * Math.sin(F * 0.14);

  // ---- PLACE A DAY (f0..f598): Drilling hollow log under waterfall -> calm under mockery ----
  if (p === "gorgeDay" && F < BEATS.s05Night) {
    const drillAngle = F * 0.24;
    const drilling = F < BEATS.s02Context ? 1 : 0.25;
    const handLTouch = logASurfaceTouch(1.16, Math.PI * 0.88);
    const handRTouch = logASurfaceTouch(1.14 + Math.sin(drillAngle) * 0.05 * drilling, Math.PI * 0.72);
    const face = F < BEATS.s02Context
      ? withBlink(FACES.carpFocused, F, [42, 118])
      : F < BEATS.s04Mockery
      ? withBlink(FACES.carpSmirk, F, [210, 325])
      : withBlink(FACES.carpSmirk, F, [455, 540]);

    return stance({
      at: D2(POS_A.carpenter),
      turn: 1.05,
      weight: -1, // left foot planted
      lean: [0.06 * drilling, 0.04],
      bend: [Math.sin(drillAngle) * 0.05 * drilling, 0.05],
      head: { turn: F >= BEATS.s04Mockery ? -0.25 : 0.08, tilt: Math.sin(F * 0.08) * 0.04, dy: breathe },
      handL: [0, 0, 0],
      handR: [0, 0, 0],
      handLAt: handLTouch,
      handRAt: handRTouch,
      face,
    });
  }

  // ---- PLACE B NIGHT (f599..f879): Boring 4 holes, bolting flat splash stone, sealing seams ----
  if (p === "cliffNight") {
    const craftCycle = Math.sin((F - BEATS.s05Night) * 0.28);
    const sealing = F >= BEATS.s06Seals;
    const face = withBlink(sealing ? FACES.carpSmirk : FACES.carpFocused, F, [640, 742, 822]);
    return stance({
      at: D2(POS_B.carpenter),
      turn: 1.15,
      weight: 1, // right foot planted
      lean: [0.12 + craftCycle * 0.04, 0.02],
      bend: [0.10, craftCycle * 0.06],
      head: { turn: 0.12, tilt: craftCycle * 0.05, dy: breathe },
      handR: [0.36, 0.16 + craftCycle * 0.12, 0.78],
      handL: [-0.22, 0.12 - craftCycle * 0.06, 0.72],
      face,
    });
  }

  // ---- PLACE C DAWN (f880..f1633 & f2250..f2558) ----
  if (p === "terraceDawn") {
    // 1) Dawn Contest Entry Walk (f880..WALK_C_END, even 6 steps)
    if (F <= WALK_C_END) {
      const w = stepWalk(walkCPlan, F);
      const turn = mix(C_HEAD, 0.52, ramp(F, WALK_C_END - 6, WALK_C_END));
      const sw = 0.24 * w.forwardR;
      return {
        hips: w.hips,
        turn,
        lean: [0, 0.04 * w.env],
        footR: w.footR,
        footL: w.footL,
        handR: local(w.hips, turn, 0.44, 0.38, 0.22 - sw * 0.5),
        handL: local(w.hips, turn, -0.44, 0.34, 0.18 + sw),
        elbowPoleR: dl(turn, 1, -0.25, -0.35),
        elbowPoleL: dl(turn, -1, -0.25, -0.35),
        face: withBlink(FACES.carpFocused, F, [902, 938]),
      };
    }

    // 2) Contest Phase 1 (f953..f1633): Waiting -> Yanking sluice -> False alarm -> Tapping barrel
    if (F < BEATS.s14Well) {
      const yank = ramp(F, BEATS.s09Yanks - 6, BEATS.s09Yanks + 8);
      const isFalseAlarm = F >= BEATS.s10Nothing && F < BEATS.s12Slams;
      const isTap = F >= BEATS.s13Question;
      const tapBob = isTap ? Math.abs(Math.sin((F - BEATS.s13Question) * 0.25)) * 0.14 : 0;

      const face = isFalseAlarm
        ? withBlink(FACES.carpUhOh, F, [1265, 1345])
        : F >= BEATS.s09Yanks && F < BEATS.s10Muddy
        ? FACES.carpPull
        : isTap
        ? withBlink(FACES.carpSmirk, F, [1565])
        : withBlink(FACES.carpFocused, F, [1030, 1110]);

      return stance({
        at: D2(POS_C.carpAtSluice),
        turn: 0.52,
        weight: 1, // right foot planted
        lean: [mix(0.02, -0.14, yank), 0.02],
        bend: [0.04, mix(0, -0.12, yank)],
        head: { turn: isTap ? 0.28 : 0.14, tilt: Math.sin(F * 0.06) * 0.04, dy: breathe },
        handR: [0.35, mix(0.28, 0.62, yank) - tapBob, 0.56],
        handL: [-0.30, mix(0.24, 0.56, yank), 0.52],
        face,
      });
    }

    // 3) Climax Phase 2 (f2250..f2558): Twists brass valve wheel casually -> Braces boots & grins in gale!
    const blast = ramp(F, BEATS.s19Blasts, BEATS.s19Blasts + 16);
    const spin = F >= BEATS.s18Twists && F < BEATS.s19Climax ? (F - BEATS.s18Twists) * 0.28 : 0;
    return stance({
      at: D2(POS_C.carpAtValve),
      turn: -0.25,
      weight: 1, // right foot planted
      lean: [mix(0.06, -0.16, blast), mix(0, 0.08, blast)],
      bend: [0.04, mix(0.05, -0.08, blast)],
      head: { turn: mix(-0.18, 0.24, blast), tilt: Math.sin(F * 0.18) * 0.04 * blast, dy: breathe },
      handR: [mix(0.28 + Math.cos(spin) * 0.12, 0.42, blast), mix(0.18 + Math.sin(spin) * 0.12, 0.52, blast), mix(0.58, 0.38, blast)],
      handL: [-0.34, mix(0.04, 0.26, blast), mix(0.24, 0.32, blast)],
      face: withBlink(blast > 0.3 ? FACES.carpGrin : FACES.carpSmirk, F, [2290, 2425, 2510]),
    });
  }

  // ---- PLACE A LOOP (f2559..f2728): Carpenter peeks proudly across gorge watching Millwright copy him ----
  return stance({
    at: D2(POS_A.loopCarpenterPeek),
    turn: -1.12,
    weight: 1,
    lean: [-0.04, 0.02],
    head: { turn: -0.12, tilt: Math.sin(F * 0.07) * 0.04, dy: breathe },
    handR: [0.22, 0.12, 0.34],
    handL: [-0.22, 0.10, 0.36],
    face: withBlink(FACES.carpGrin, F, [2615, 2690]),
  });
}

// ============================================================================
// 2. THE MASTER MILLWRIGHT (Mocker -> Soot-Covered Loop Convert)
// ============================================================================
export function millwrightPose(F: number): Pose3 {
  const p = placeAt(F);
  const breathe = 0.012 * Math.sin(F * 0.12 + 1.0);

  // ---- PLACE A DAY (f0..f598): Struts beside giant bellows, pats, laughs in 3-pose cycle, sneers ----
  if (p === "gorgeDay" && F < BEATS.s05Night) {
    const laughing = F >= BEATS.s04Laughs && F < BEATS.s04LineStart;
    const talking = F >= BEATS.s04LineStart && F <= BEATS.s04LineEnd + 10;
    const belly = laughing ? Math.sin((F - BEATS.s04Laughs) * 0.55) : 0;
    const baseFace = laughing ? FACES.millLaugh : FACES.millSmug;
    const face = speaking(withBlink(baseFace, F, [180, 425, 510]), F, MILL_LINE_1);

    return stance({
      at: D2(POS_A.millwright),
      turn: -0.78,
      weight: 1, // right foot planted
      lean: [laughing ? -0.14 + belly * 0.08 : 0.04, 0.02],
      bend: [belly * 0.07, talking ? 0.08 : 0],
      head: { turn: talking ? -0.22 : -0.10, tilt: belly * 0.09, hatTilt: belly * 0.14, dy: breathe + Math.abs(belly) * 0.03 },
      handR: [0.44, laughing ? 0.48 + belly * 0.14 : talking ? 0.44 : 0.25, talking ? 0.68 : 0.38],
      handL: [-0.36, 0.14 + belly * 0.08, 0.36],
      face,
    });
  }

  // ---- PLACE C DAWN (f880..f1633 & f2250..f2558) ----
  if (p === "terraceDawn") {
    // Climax C2 (f2250..f2558): Squints at valve -> Jaw-drops & blows back as bellows/hat launch skyward!
    if (F >= BEATS.s18Valve) {
      const blast = ramp(F, BEATS.s19Blasts, BEATS.s19Blasts + 14);
      const flutter = blast > 0.2 ? Math.sin(F * 0.65) * 0.08 * blast : 0;
      return stance({
        at: D2(POS_C.millwright),
        turn: -0.68,
        weight: -1, // left foot planted
        lean: [mix(0.06, -0.30, blast), flutter],
        bend: [mix(0.04, -0.18, blast), flutter * 0.6],
        head: { turn: mix(-0.20, 0.12, blast), tilt: flutter * 1.4, dy: breathe },
        handR: [mix(0.32, 0.56, blast), mix(0.22, 0.72 + flutter, blast), mix(0.38, 0.42, blast)],
        handL: [mix(-0.32, -0.52, blast), mix(0.18, 0.68 - flutter, blast), mix(0.35, 0.44, blast)],
        face: blast > 0.15 ? FACES.millShock : withBlink(FACES.millSmug, F, [2295]),
      });
    }

    // Contest C1 (f880..f1633): Strains on giant bellows -> awkward smoke puff -> barks line 2 -> shocked at gauge!
    const pumping = F >= BEATS.s08Bellows && F < BEATS.s08Puffs;
    const awkward = F >= BEATS.s08Puffs && F < BEATS.s09Sluice;
    const grinning = F >= BEATS.s11Grins && F < BEATS.s12Slams;
    const shocked = F >= BEATS.s12Slams;
    const pumpCycle = pumping ? Math.sin((F - BEATS.s08Bellows) * 0.35) : 0;
    const baseFace = pumping
      ? FACES.millStrain
      : awkward
      ? FACES.millAwkward
      : shocked
      ? FACES.millShock
      : grinning
      ? FACES.millLaugh
      : FACES.millSmug;
    const face = speaking(withBlink(baseFace, F, [920, 1140, 1312]), F, MILL_LINE_2);

    return stance({
      at: D2(POS_C.millwright),
      turn: -0.62,
      weight: -1, // left foot planted
      lean: [pumping ? 0.16 + pumpCycle * 0.10 : shocked ? -0.16 : 0.03, 0],
      bend: [pumping ? 0.12 : 0, grinning ? 0.08 : 0],
      head: { turn: -0.16, tilt: pumpCycle * 0.08, dy: breathe },
      handR: [0.42, pumping ? 0.38 + pumpCycle * 0.28 : shocked ? 0.62 : 0.34, 0.56],
      handL: [-0.38, pumping ? 0.36 + pumpCycle * 0.28 : shocked ? 0.58 : 0.22, 0.50],
      face,
    });
  }

  // ---- PLACE A LOOP (f2559..f2728): Soot-covered, hatless Millwright nervously drills his own hollow log! ----
  const drillAngle = (F - BEATS.s20Loop) * 0.28;
  const handLTouch = logASurfaceTouch(1.16, Math.PI * 0.88);
  const handRTouch = logASurfaceTouch(1.14 + Math.sin(drillAngle) * 0.05, Math.PI * 0.72);
  const jitter = Math.sin(F * 0.55) * 0.04;
  return stance({
    at: D2(POS_A.loopMillwright),
    turn: 1.05,
    weight: -1, // left foot planted
    lean: [0.06, jitter],
    bend: [Math.sin(drillAngle) * 0.05, 0.04],
    head: { turn: 0.10 + jitter, tilt: -0.06 + jitter, dy: breathe },
    handL: [0, 0, 0],
    handR: [0, 0, 0],
    handLAt: handLTouch,
    handRAt: handRTouch,
    face: withBlink(FACES.millNervous, F, [2608, 2685]),
  });
}

// ============================================================================
// 3. THREE GUILD SPECTATORS (Place C — #3 Sleepy Scribe stays asleep during hurricane!)
// ============================================================================
export function spectatorPose(index: number, F: number): Pose3 {
  const at = D2(POS_C.specs[index]);
  const isSleepy = index === 2;
  const blast = F >= BEATS.s19Blasts && F < BEATS.s20Loop ? ramp(F, BEATS.s19Blasts, BEATS.s19Blasts + 14) : 0;
  const groan = F >= BEATS.s10Nothing && F < BEATS.s12Slams;
  const shock = F >= BEATS.s12Slams && F < BEATS.s14Well;

  if (isSleepy) {
    // Running gag: sleepy scribe gently nods off through EVERYTHING, even a hurricane blast!
    const snore = Math.sin(F * 0.09) * 0.06;
    return stance({
      at,
      turn: 0.08,
      weight: 1,
      lean: [0.08 + snore * 0.4, 0.03],
      head: { turn: 0.05, tilt: 0.14 + snore, dy: snore * 0.4 },
      handR: [0.18, 0.04, 0.34],
      handL: [-0.18, 0.04, 0.34],
      face: FACES.specSleepy,
    });
  }

  const windFlutter = blast > 0.1 ? Math.sin(F * 0.6 + index * 1.4) * 0.07 * blast : 0;
  const face = blast > 0.2 || shock
    ? FACES.specShock
    : groan
    ? FACES.specGroan
    : withBlink(FACES.specWatch, F, [940 + index * 18, 1180 + index * 25, 2280 + index * 15]);

  return stance({
    at,
    turn: index === 0 ? 0.28 : 0.05,
    weight: index === 0 ? 1 : -1,
    lean: [mix(0.02, -0.32, blast), windFlutter],
    bend: [mix(0, -0.14, blast), 0],
    head: { turn: index === 0 ? 0.16 : -0.06, tilt: windFlutter * 1.2 },
    handR: [0.34, mix(0.18, 0.72, blast), 0.38],
    handL: [-0.34, mix(0.16, 0.68, blast), 0.38],
    face,
  });
}

// ============================================================================
// ACTIVE CAST DISPATCHER (used by Ep02.tsx)
// ============================================================================
export type ActiveActor = { id: string; pose: Pose3; style: Style3 };

export function activeCast(F: number): ActiveActor[] {
  const p = placeAt(F);
  if (p === "cutaway") return []; // Pure physics X-ray diagram in Place D
  if (p === "cliffNight") {
    return [{ id: "carpenter", pose: carpenterPose(F), style: CARPENTER.style }];
  }
  if (p === "gorgeDay") {
    const isLoop = F >= BEATS.s20Loop;
    return [
      { id: "carpenter", pose: carpenterPose(F), style: CARPENTER.style },
      { id: "millwright", pose: millwrightPose(F), style: isLoop ? MILLWRIGHT_SOOT.style : MILLWRIGHT.style },
    ];
  }
  // Place C Dawn Terrace: Carpenter, Millwright (hat blows off on S19 "blasts"!), and 3 Guild Spectators
  const hatBlown = F >= BEATS.s19Blasts + 4;
  const millStyle = hatBlown ? MILLWRIGHT_SOOT.style : MILLWRIGHT.style;
  return [
    { id: "carpenter", pose: carpenterPose(F), style: CARPENTER.style },
    { id: "millwright", pose: millwrightPose(F), style: millStyle },
    ...SPECTATORS.map((s, i) => ({ id: s.id, pose: spectatorPose(i, F), style: s.style })),
  ];
}
