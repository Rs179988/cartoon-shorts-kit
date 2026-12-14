// test-01 · ACTING: Pure per-frame poses (f -> Pose3) for every character in the active set.
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, clamp, faceChange, mix, ramp, stepWalk, talk } from "../../kit/character/motion";
import { TINKER, SMITH, SMITH_SOOT, HARBOR_MASTER, MERCHANT, SAILOR, FACES, type CastMember } from "./cast";
import {
  D_SCALE, FRAMES, BEATS, activePlace,
  TINKER_A, SMITH_A, HORN_A, HARBOR_A, CRATE_A,
  TINKER_B_START, TINKER_B_END,
  SMITH_C, TINKER_C, HARBOR_C, MERCHANT_C, SAILOR_C, BLEACHER_C,
  SMITH_WORDS_1, SMITH_WORDS_2,
  sieveGripA, craftGripB, bellowsGripC, torchGripC,
} from "./layout";

export const HAND_R = 0.08 * D_SCALE;
const ANKLE_D = 0.034;

const toD = (p: [number, number, number]): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
const xzToD = (xz: [number, number]): [number, number] => [xz[0] / D_SCALE, xz[1] / D_SCALE];

function standPose(
  xzM: [number, number],
  turn: number,
  face: Face,
  opts: {
    lean?: [number, number];
    bend?: [number, number];
    breathe?: number;
    stanceW?: number;
    headTilt?: number;
    headTurn?: number;
    handR?: V3;
    handL?: V3;
    coat?: number;
    footTurn?: number;
    elbowPoleR?: V3;
    elbowPoleL?: V3;
  } = {}
): Pose3 {
  const [hx, hz] = xzToD(xzM);
  const w = opts.stanceW ?? 0.24;
  const ft = opts.footTurn ?? turn;
  const rx = Math.cos(ft) * w, rz = -Math.sin(ft) * w;
  const hips: V3 = [hx, 1.15 - (opts.breathe ?? 0), hz];
  return {
    hips,
    turn,
    lean: opts.lean ?? [0, 0],
    bend: opts.bend,
    head: { tilt: opts.headTilt ?? 0, turn: opts.headTurn ?? 0 },
    footR: { p: [hx - rx, ANKLE_D, hz - rz], heading: ft - 0.16, toe: 0 },
    footL: { p: [hx + rx, ANKLE_D, hz + rz], heading: ft + 0.16, toe: 0 },
    handR: opts.handR ?? local(hips, turn, 0.36, 0.14, 0.18),
    handL: opts.handL ?? local(hips, turn, -0.36, 0.14, 0.18),
    elbowPoleR: opts.elbowPoleR,
    elbowPoleL: opts.elbowPoleL,
    coat: opts.coat ?? 0,
    face,
  };
}

function seatedPose(
  xzM: [number, number],
  turn: number,
  face: Face,
  lean: [number, number] = [0, 0],
  headTilt = 0,
  handR?: V3,
  handL?: V3
): Pose3 {
  const [hx, hz] = xzToD(xzM);
  const hipY = BLEACHER_C.seatY / D_SCALE;
  const hips: V3 = [hx, hipY, hz];
  const fz = hz + 0.62;
  return {
    hips,
    turn,
    lean,
    head: { tilt: headTilt },
    footR: { p: [hx - 0.18, ANKLE_D, fz], heading: turn - 0.08, toe: 0 },
    footL: { p: [hx + 0.18, ANKLE_D, fz], heading: turn + 0.08, toe: 0 },
    kneePoleR: [hx - 0.22, hipY + 0.1, fz + 0.9],
    kneePoleL: [hx + 0.22, hipY + 0.1, fz + 0.9],
    handR: handR ?? local(hips, turn, 0.28, 0.04, 0.34),
    handL: handL ?? local(hips, turn, -0.28, 0.04, 0.34),
    face,
  };
}

function withBlink(face: Face, F: number, when: number[]): Face {
  const b = blinkAt(F, when);
  return b > 0 ? { ...face, blink: Math.max(b, face.blink ?? 0) } : face;
}

export function tinkerPose(F: number): Pose3 {
  const place = activePlace(F);
  const b = 0.015 * Math.sin(F * 0.11);

  if (place === "pierDay") {
    if (F < BEATS.s02Context) {
      const g = sieveGripA(F);
      const plungePump = Math.sin((F / 75) * Math.PI * 2 + 0.45);
      const faceBase = F < 65
        ? faceChange(FACES.FOCUSED, FACES.SQUINT, ramp(F, 28, 38))
        : faceChange(FACES.SQUINT, FACES.GRIN, ramp(F, 72, 84));
      return standPose(TINKER_A, 0.58, withBlink(faceBase, F, [55, 110]), {
        lean: [0.16 + 0.04 * plungePump, 0.14],
        breathe: b + 0.02 * Math.max(0, plungePump),
        headTilt: -0.06 * plungePump,
        handR: toD(g.handR),
        handL: toD(g.handL),
        footTurn: 0.45,
        elbowPoleR: [TINKER_A[0] / D_SCALE + 0.1, 1.8, TINKER_A[1] / D_SCALE - 0.9],
      });
    }
    const turn = mix(0.45, 0.22, ramp(F, BEATS.s02Context, BEATS.s04Mock));
    const face = F < BEATS.s04Mock
      ? faceChange(FACES.GRIN, FACES.WATCHFUL, ramp(F, BEATS.goldSlam, BEATS.goldSlam + 12))
      : faceChange(FACES.WATCHFUL, FACES.ANNOYED, ramp(F, BEATS.s04Mock + 18, BEATS.s04Mock + 32));
    const hx = TINKER_A[0] / D_SCALE, hz = TINKER_A[1] / D_SCALE;
    const hips: V3 = [hx, 1.15 - b, hz];
    return standPose(TINKER_A, turn, withBlink(face, F, [188, 252, 330, 405]), {
      lean: [0.02, 0.04 * Math.sin(F * 0.06)],
      breathe: b,
      headTilt: F >= BEATS.s04Mock ? -0.07 : 0.04,
      footTurn: 0.45,
      handR: local(hips, turn, 0.24, 0.36, 0.32),
      handL: local(hips, turn, -0.24, 0.32, 0.32),
    });
  }

  if (place === "shopNight") {
    const walkStart = 546;
    const strideLen = (TINKER_B_END[0] - TINKER_B_START[0]) / D_SCALE;
    const w = stepWalk({
      f0: walkStart,
      origin: xzToD(TINKER_B_START),
      heading: Math.PI / 2,
      L: strideLen * 0.52,
      width: 0.20,
      steps: 2,
      height: 1.15,
      drop: 0.14,
      splay: 0.25,
      close: strideLen,
    }, F);

    const g = craftGripB(F);
    const wind = ramp(F, 528, 535) * (1 - ramp(F, 538, 541));
    const strike = ramp(F, 538, 540) * (1 - ramp(F, 543, 560));
    const matchGlow = ramp(F, 570, 586);
    const leanZ = 0.20 - 0.10 * wind + 0.08 * strike;
    const leanX = 0.04 * matchGlow;
    const faceBase = F < BEATS.hammerHit
      ? FACES.FOCUSED
      : F < 564
        ? faceChange(FACES.FOCUSED, FACES.SQUINT, ramp(F, 534, 540))
        : faceChange(FACES.SQUINT, FACES.EVIL_GRIN, ramp(F, 566, 580));

    const useWalk = F >= walkStart;
    const baseStand = standPose(TINKER_B_START, 0.08, withBlink(faceBase, F, [462, 518]), {
      lean: [leanX, leanZ],
      breathe: b,
      handR: toD(g.handR),
      handL: toD(g.handL),
    });
    if (!useWalk) return baseStand;
    return {
      ...baseStand,
      hips: [w.hips[0], w.hips[1] - b, w.hips[2]],
      turn: mix(0.08, 0.22, ramp(F, walkStart, 568)),
      lean: [leanX, leanZ],
      footR: { ...w.footR, heading: 0.14 },
      footL: { ...w.footL, heading: 0.30 },
      handR: toD(g.handR),
      handL: toD(g.handL),
    };
  }

  if (F < BEATS.s19Climax) {
    const g = torchGripC(F);
    const yankEnv = ramp(F, BEATS.yankFrame - 2, BEATS.yankFrame + 3);
    const snapBack = Math.sin(Math.PI * ramp(F, BEATS.yankFrame - 1, BEATS.yankFrame + 10));
    const holdWorried = ramp(F, BEATS.nothingHold[0] - 8, BEATS.nothingHold[0] + 2);
    const flashBack = 1 - ramp(F, BEATS.s11Mock2, BEATS.s12Yank);
    let face = FACES.FOCUSED;
    if (F >= BEATS.nothingHold[0] - 8 && F < BEATS.s12Yank) {
      face = faceChange(FACES.FOCUSED, FACES.WORRIED, holdWorried * flashBack);
    } else if (F >= BEATS.s12Yank && F < BEATS.s14Question) {
      face = faceChange(FACES.WORRIED, FACES.SHOCKED, ramp(F, BEATS.yankFrame, BEATS.yankFrame + 8));
    } else if (F >= BEATS.s14Question) {
      face = faceChange(FACES.SHOCKED, FACES.EVIL_GRIN, ramp(F, BEATS.s14Question, BEATS.s14Question + 12));
    }
    const turn = mix(0.22, -0.10, yankEnv);
    const hipsD: V3 = [TINKER_C[0] / D_SCALE, 1.15 - b, TINKER_C[1] / D_SCALE];
    return standPose(TINKER_C, turn, withBlink(face, F, [630, 790, 940, 1085]), {
      footTurn: 0.12,
      lean: [mix(0.14, -0.06, yankEnv) - 0.10 * snapBack, mix(0.10, 0.02, yankEnv)],
      breathe: b,
      headTilt: 0.08 * snapBack,
      handR: toD(g.handR),
      handL: local(hipsD, turn, -0.32, 0.14, 0.22),
    });
  }

  const blast = ramp(F, BEATS.bigBlast - 2, BEATS.bigBlast + 6);
  const hipsD: V3 = [TINKER_C[0] / D_SCALE, 1.15 - b, TINKER_C[1] / D_SCALE];
  const face = faceChange(FACES.EVIL_GRIN, FACES.LAUGH, blast);
  return standPose(TINKER_C, -0.08, withBlink(face, F, [1630]), {
    lean: [0, -0.08 * blast],
    breathe: b,
    headTilt: 0.08 * blast,
    handR: local(hipsD, -0.08, 0.44, 1.38 * blast + 0.5 * (1 - blast), 0.18),
    handL: local(hipsD, -0.08, -0.44, 1.38 * blast + 0.5 * (1 - blast), 0.18),
  });
}

export function smithPose(F: number): Pose3 {
  const place = activePlace(F);
  const b = 0.014 * Math.sin(F * 0.10 + 1.2);

  if (F >= BEATS.s20Loop) {
    const g = sieveGripA(F);
    const phase = clamp((F - BEATS.s20Loop) / (FRAMES - BEATS.s20Loop));
    const plungePump = Math.sin(phase * Math.PI * 2 + 0.45);
    return standPose(TINKER_A, 0.58, withBlink(FACES.UHOH, F, [1748]), {
      lean: [0.16 + 0.04 * plungePump, 0.14],
      breathe: b + 0.02 * Math.max(0, plungePump),
      headTilt: -0.06 * plungePump,
      handR: toD(g.handR),
      handL: toD(g.handL),
      footTurn: 0.45,
      elbowPoleR: [TINKER_A[0] / D_SCALE + 0.1, 1.8, TINKER_A[1] / D_SCALE - 0.9],
    });
  }

  if (place === "pierDay") {
    const hipsD: V3 = [SMITH_A[0] / D_SCALE, 1.15 - b, SMITH_A[1] / D_SCALE];
    const pat = Math.sin(clamp((F - 286) / 48) * Math.PI * 4) * (F >= 286 && F <= 334 ? 1 : 0);
    const laughQ = F >= 336 && F < 372 ? Math.sin(((F - 336) / 12) * Math.PI) : 0;
    const isTalk = F >= BEATS.smithTalk1[0] && F <= BEATS.smithTalk1[1];
    const tk = talk(F, SMITH_WORDS_1);
    let face: Face = FACES.SMUG;
    if (F >= 336 && F < 372) face = FACES.LAUGH;
    else if (isTalk) face = { ...FACES.SMUG, mouth: "talk", talk: tk.mouth };
    const turn = mix(0.28, -0.14, ramp(F, 362, 380));
    const patTarget = toD([HORN_A.patSpot[0], HORN_A.patSpot[1] + 0.04 * Math.abs(pat), HORN_A.patSpot[2]]);
    const handL = F >= 284 && F <= 336
      ? patTarget
      : local(hipsD, turn, -0.36, 0.25 + 0.18 * Math.max(0, laughQ), 0.24);
    return standPose(SMITH_A, turn, withBlink(face, F, [115, 240, 315]), {
      footTurn: 0.18,
      lean: [0.06 * (F >= 284 && F <= 336 ? 1 : 0), -0.12 * Math.max(0, laughQ)],
      breathe: b + 0.04 * Math.max(0, laughQ),
      headTilt: -0.08 * laughQ,
      handR: local(hipsD, turn, 0.34, 0.22 + 0.12 * Math.max(0, laughQ), 0.24),
      handL,
      coat: 0.25 * laughQ,
    });
  }

  if (F < BEATS.s19Climax) {
    const pumping = F >= BEATS.s08Pump && F < BEATS.s09Torch;
    const pumpCycle = pumping ? Math.sin(clamp((F - BEATS.s08Pump) / 86) * Math.PI * 5.0) : 0;
    const slap = F >= 905 && F <= 925 ? Math.sin(clamp((F - 905) / 20) * Math.PI * 2) : 0;
    const laughQ = F >= 925 && F < 953 ? Math.sin(((F - 925) / 10) * Math.PI) : 0;
    const isTalk = F >= BEATS.smithTalk2[0] && F <= BEATS.smithTalk2[1];
    const tk = talk(F, SMITH_WORDS_2);
    let face: Face = FACES.SMUG;
    if (F >= 925 && F < 953) face = FACES.LAUGH;
    else if (isTalk) face = { ...FACES.SCOFF, mouth: "talk", talk: tk.mouth };
    else if (F >= BEATS.s13Lanterns) face = faceChange(FACES.SCOFF, FACES.SHOCKED, ramp(F, BEATS.s13Lanterns + 8, BEATS.s13Lanterns + 22));
    else if (F >= BEATS.s11Mock2) face = FACES.SCOFF;

    const turn = pumping ? 0.55 : mix(0.45, -0.08, ramp(F, 945, 960));
    const hipsD: V3 = [SMITH_C[0] / D_SCALE, 1.15 - b - 0.04 * Math.abs(pumpCycle), SMITH_C[1] / D_SCALE];
    const leverD = toD(bellowsGripC(F));
    return standPose(SMITH_C, turn, withBlink(face, F, [620, 770, 910, 1030]), {
      footTurn: 0.32,
      lean: [pumping ? 0.16 + 0.06 * pumpCycle : 0.04, -0.10 * Math.max(0, laughQ)],
      breathe: b + 0.04 * Math.abs(pumpCycle) + 0.04 * Math.max(0, laughQ),
      headTilt: -0.08 * laughQ + (F >= BEATS.s13Lanterns ? 0.06 : 0),
      handR: local(hipsD, turn, 0.34, 0.14 + 0.20 * Math.abs(slap) + 0.25 * ramp(F, BEATS.s13Lanterns, BEATS.s13Lanterns + 16), 0.22),
      handL: pumping ? leverD : local(hipsD, turn, -0.34, 0.14 + 0.25 * ramp(F, BEATS.s13Lanterns, BEATS.s13Lanterns + 16), 0.22),
      coat: 0.3 * pumpCycle,
    });
  }

  const hit = ramp(F, BEATS.bigBlast, BEATS.bigBlast + 7);
  const hipsD: V3 = [SMITH_C[0] / D_SCALE, 1.15 - 0.28 * hit, SMITH_C[1] / D_SCALE];
  const face = faceChange(FACES.UHOH, FACES.SHOCKED, hit);
  return standPose(SMITH_C, -0.12, face, {
    lean: [-0.28 * hit, -0.78 * hit],
    bend: [-0.15 * hit, -0.25 * hit],
    breathe: 0.28 * hit,
    headTilt: 0.26 * hit,
    handR: local(hipsD, -0.12, 0.62, 1.05 * hit + 0.2, -0.30 * hit),
    handL: local(hipsD, -0.12, -0.62, 1.05 * hit + 0.2, -0.30 * hit),
    coat: -0.95 * hit,
  });
}

export function harborMasterPose(F: number): Pose3 {
  const place = activePlace(F);
  const b = 0.012 * Math.sin(F * 0.09 + 2.1);

  if (place === "pierDay") {
    const slamWind = ramp(F, BEATS.goldSlam - 10, BEATS.goldSlam - 3) * (1 - ramp(F, BEATS.goldSlam - 2, BEATS.goldSlam + 1));
    const slamHit = ramp(F, BEATS.goldSlam - 2, BEATS.goldSlam + 1);
    const crateTopD = toD([CRATE_A.at[0] + 0.12, CRATE_A.h + 0.16 - 0.12 * slamHit + 0.24 * slamWind, CRATE_A.at[1]]);
    const hipsD: V3 = [HARBOR_A[0] / D_SCALE, 1.15 - b, HARBOR_A[1] / D_SCALE];
    const face = F < BEATS.goldSlam ? FACES.WATCHFUL : FACES.SMUG;
    return standPose(HARBOR_A, -0.38, withBlink(face, F, [95, 220, 355]), {
      lean: [-0.08 * slamHit, 0.08 * slamHit],
      breathe: b,
      handR: F >= BEATS.goldSlam - 14 && F <= BEATS.goldSlam + 40 ? crateTopD : local(hipsD, -0.38, 0.36, 0.18, 0.22),
      handL: local(hipsD, -0.38, -0.34, 0.14, 0.22),
    });
  }

  const shock = F >= BEATS.bigBlast ? ramp(F, BEATS.bigBlast, BEATS.bigBlast + 6) : 0;
  const leanReact = F >= BEATS.s13Lanterns && F < BEATS.s19Climax ? ramp(F, BEATS.s13Lanterns, BEATS.s13Lanterns + 14) : 0;
  const face = shock > 0.2 ? FACES.SHOCKED : leanReact > 0.3 ? FACES.CONFUSED : FACES.WATCHFUL;
  const hipsD: V3 = [HARBOR_C[0] / D_SCALE, BLEACHER_C.seatY / D_SCALE, HARBOR_C[1] / D_SCALE];
  return seatedPose(
    HARBOR_C,
    0.10,
    withBlink(face, F, [670, 820, 970, 1110]),
    [0, -0.35 * shock + 0.14 * leanReact],
    0.12 * shock,
    shock > 0.2 ? local(hipsD, 0.10, 0.38, 0.95, 0.25) : undefined,
    shock > 0.2 ? local(hipsD, 0.10, -0.38, 0.95, 0.25) : undefined
  );
}

export function merchantPose(F: number): Pose3 {
  const shock = F >= BEATS.bigBlast ? ramp(F, BEATS.bigBlast, BEATS.bigBlast + 6) : 0;
  const chuckle = F >= 928 && F < 970 ? Math.sin(((F - 928) / 14) * Math.PI) : 0;
  const lantern = F >= BEATS.s13Lanterns && F < BEATS.s19Climax ? ramp(F, BEATS.s13Lanterns, BEATS.s13Lanterns + 12) : 0;
  const face = shock > 0.2 ? FACES.SHOCKED : lantern > 0.2 ? FACES.WORRIED : chuckle > 0.2 ? FACES.GRIN : FACES.WATCHFUL;
  const hipsD: V3 = [MERCHANT_C[0] / D_SCALE, BLEACHER_C.seatY / D_SCALE, MERCHANT_C[1] / D_SCALE];
  return seatedPose(
    MERCHANT_C,
    -0.06,
    withBlink(face, F, [640, 795, 955, 1105]),
    [0, -0.30 * shock + 0.16 * lantern],
    -0.08 * chuckle + 0.14 * shock,
    shock > 0.2 ? local(hipsD, -0.06, 0.36, 0.92, 0.26) : undefined,
    shock > 0.2 ? local(hipsD, -0.06, -0.36, 0.92, 0.26) : undefined
  );
}

export function sailorPose(F: number): Pose3 {
  const nod = 0.08 + 0.05 * Math.sin(F * 0.07);
  const hipsD: V3 = [SAILOR_C[0] / D_SCALE, BLEACHER_C.seatY / D_SCALE, SAILOR_C[1] / D_SCALE];
  return seatedPose(
    SAILOR_C,
    -0.12,
    FACES.SLEEPY,
    [0.03 * Math.sin(F * 0.05), nod],
    0.16 + 0.04 * Math.sin(F * 0.07),
    local(hipsD, -0.12, 0.20, 0.24, 0.30),
    local(hipsD, -0.12, -0.20, 0.24, 0.30)
  );
}

export type ActiveActor = { id: string; cast: CastMember; pose: Pose3 };

export function activeCast(F: number): ActiveActor[] {
  const place = activePlace(F);
  if (place === "pierDay") {
    if (F >= BEATS.s20Loop) {
      return [{ id: "smith_soot", cast: SMITH_SOOT, pose: smithPose(F) }];
    }
    return [
      { id: "tinker", cast: TINKER, pose: tinkerPose(F) },
      { id: "smith", cast: SMITH, pose: smithPose(F) },
      { id: "harbor", cast: HARBOR_MASTER, pose: harborMasterPose(F) },
    ];
  }
  if (place === "shopNight") {
    return [{ id: "tinker", cast: TINKER, pose: tinkerPose(F) }];
  }
  if (place === "xray") {
    return [];
  }
  const smithCast = F >= BEATS.bigBlast + 3 ? SMITH_SOOT : SMITH;
  return [
    { id: "tinker", cast: TINKER, pose: tinkerPose(F) },
    { id: "smith", cast: smithCast, pose: smithPose(F) },
    { id: "harbor", cast: HARBOR_MASTER, pose: harborMasterPose(F) },
    { id: "merchant", cast: MERCHANT, pose: merchantPose(F) },
    { id: "sailor", cast: SAILOR, pose: sailorPose(F) },
  ];
}
