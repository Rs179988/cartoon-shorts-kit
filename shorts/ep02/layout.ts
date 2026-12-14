// ep02 · LAYOUT: world coordinates, beat frames (from Gemini + acoustic alignment on 90.96s VO), and pure camera path.
import type { CamFrame, V3 } from "../../checkers/camera_check";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SEC = 90.96;
export const FRAMES = 2729;

/** Character scale: 1 D-unit = 0.68 m (character ~1.56 m tall) */
export const D_SCALE = 0.68;
export const m2D = (metres: number) => metres / D_SCALE;

export type PlaceId = "gorgeDay" | "cliffNight" | "terraceDawn" | "cutaway";

/** 4 distinct painted 3D places spaced 200 m apart on X */
export const PLACE_X: Record<PlaceId, number> = {
  gorgeDay: 0,
  cliffNight: 200,
  terraceDawn: 400,
  cutaway: 600,
};

/** Frame indices snapped directly to shorts/ep02/words_en.json */
export const BEATS = {
  s01Start: 0,
  s01Drilled: 6,
  s01Macro: 32,
  s01Waterfall: 78,
  s02Context: 151,
  s02TenGold: 199,
  s03Turn: 307,
  s04Mockery: 403,
  s04Laughs: 471,
  s04LineStart: 518,
  s04LineEnd: 584,
  s05Night: 599,
  s06Craft: 694,
  s06Four: 710,
  s06Bolts: 751,
  s06Seals: 831,
  s07Dawn: 880,
  s08Bellows: 982,
  s08Puffs: 1057,
  s09Sluice: 1100,
  s09Yanks: 1132,
  s10Muddy: 1189,
  s10Nothing: 1253,
  s11Grins: 1295,
  s11LineStart: 1358,
  s11LineEnd: 1409,
  s12Gauge: 1423,
  s12Slams: 1492,
  s13Question: 1533,
  s14Well: 1634,
  s14Sucking: 1750,
  s15Gravity: 1844,
  s15Squeezing: 1900,
  s16Bottom: 1983,
  s16Slams: 2020,
  s16Fizz: 2117,
  s17DryAir: 2138,
  s18Valve: 2250,
  s18Twists: 2261,
  s19Climax: 2347,
  s19Blasts: 2376,
  s19WhiteHot: 2457,
  s19Skyward: 2532,
  s20Loop: 2559,
  s20Drills: 2631,
  s20Waterfall: 2702,
} as const;

/** Millwright spoken lines for lip-sync (kit/character/motion.ts talk()) */
export const MILL_LINE_1 = [
  { t: "Your", f0: 518, f1: 528 },
  { t: "leaky", f0: 528, f1: 541 },
  { t: "log", f0: 541, f1: 548 },
  { t: "drowns", f0: 548, f1: 563 },
  { t: "your", f0: 563, f1: 573 },
  { t: "kiln", f0: 573, f1: 584 },
];

export const MILL_LINE_2 = [
  { t: "Not", f0: 1358, f1: 1365 },
  { t: "even", f0: 1365, f1: 1374 },
  { t: "a", f0: 1374, f1: 1379 },
  { t: "whisper", f0: 1379, f1: 1395 },
  { t: "of", f0: 1395, f1: 1400 },
  { t: "wind", f0: 1400, f1: 1409 },
];

/** Exactly 12 declared hard cuts matching checkCamera (maxCuts: 12) */
export const CUTS: number[] = [
  BEATS.s02Context,  // 151  Place A: gold crate & gorge vista
  BEATS.s04Mockery,  // 403  Place A: rival millwright low-angle
  BEATS.s05Night,    // 599  Place A -> Place B (6f cross-fade)
  BEATS.s06Craft,    // 694  Place B: night craft barrel macro
  BEATS.s07Dawn,     // 880  Place B -> Place C1 (6f cross-fade)
  BEATS.s08Bellows,  // 982  Place C1: giant bellows gag
  BEATS.s09Sluice,   // 1100 Place C1: sluice yank -> muddy drain dolly
  BEATS.s12Gauge,    // 1423 Place C1: brass pressure gauge macro -> question pull-out
  BEATS.s14Well,     // 1634 Place C1 -> Place D (shape cross-fade)
  BEATS.s16Bottom,   // 1983 Place D: splash stone impact -> full dome overview
  BEATS.s18Valve,    // 2250 Place D -> Place C2 (valve -> whip-out climax)
  BEATS.s20Loop,     // 2559 Place C2 -> Place A (loop closing into f0)
];

/** Declared fast camera whip-sweep during valve-to-climax transition so checkCamera allows snappy burst */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: BEATS.s19Climax - 2, f1: BEATS.s19Blasts + 10 },
];

export function placeAt(F: number): PlaceId {
  if (F < BEATS.s05Night) return "gorgeDay";
  if (F < BEATS.s07Dawn) return "cliffNight";
  if (F < BEATS.s14Well) return "terraceDawn";
  if (F < BEATS.s18Valve) return "cutaway";
  if (F < BEATS.s20Loop) return "terraceDawn";
  return "gorgeDay";
}

// ============================================================================
// HERO PROP & ACTOR POSITIONS (local metres within each place)
// ============================================================================

/** Place A (Waterfall Gorge Day, x = 0): hollow log + carpenter + prize crate + rival bellows */
export const LOG_A = { at: [0.0, 0.0] as [number, number], radius: 0.34, height: 4.1 };
export const GOLD_A = { at: [-2.1, 1.35] as [number, number] };
export const BELLOWS_A = { at: [3.2, -1.3] as [number, number] };
export const POS_A = {
  carpenter: [-0.92, 0.45] as [number, number],
  millwright: [2.15, 0.35] as [number, number],
  loopMillwright: [-0.92, 0.45] as [number, number],
  loopCarpenterPeek: [2.05, 0.65] as [number, number],
};

/** Place B (Moonlit Cliff Works, x = 200): wind-barrel & workbench shot through scaffold */
export const BARREL_B = { at: [0.0, 0.0] as [number, number], radius: 0.56, height: 1.12 };
export const POS_B = {
  carpenter: [-1.18, 0.38] as [number, number],
};

/** Place C (Dawn Smelter Terrace, x = 400): twin kilns, trompe wind-barrel, sluice gate, giant bellows, bleachers */
export const BARREL_C = { at: [-1.65, -0.35] as [number, number], radius: 0.56, height: 1.12 };
export const LOG_C = { at: [-1.65, -0.35] as [number, number], radius: 0.30, height: 3.9 };
export const KILN_A = { at: [-0.35, -1.65] as [number, number] };
export const KILN_B = { at: [2.25, -1.65] as [number, number] };
export const BELLOWS_C = { at: [3.35, -0.55] as [number, number] };
export const SLUICE_C = { at: [-2.35, -0.15] as [number, number] };
export const GAUGE_C = { at: [-1.05, 0.08] as [number, number], y: 1.05 };
export const VALVE_C = { at: [-1.10, -0.05] as [number, number], y: 0.88 };

export const POS_C = {
  carpWalkStart: [-3.1, 1.25] as [number, number],
  carpAtSluice: [-2.15, 0.95] as [number, number],
  carpAtValve: [-0.55, 0.88] as [number, number],
  millwright: [2.15, 0.78] as [number, number],
  specs: [
    [-2.55, -2.55] as [number, number],
    [-1.45, -2.65] as [number, number],
    [-0.35, -2.70] as [number, number],
  ],
};

// ============================================================================
// PURE CAMERA PATH (continuous subtle motion, <= 8% still, exact loop f2729=f0)
// ============================================================================

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const off = (p: PlaceId, v: V3): V3 => [v[0] + PLACE_X[p], v[1], v[2]];

/** Micro camera shake helper (smooth sinusoidal burst so roll/motion stays within limits) */
function shake(F: number, f0: number, dur: number, amp: number): [number, number, number] {
  if (F < f0 || F > f0 + dur) return [0, 0, 0];
  const k = (1 - (F - f0) / dur) * amp;
  return [Math.sin(F * 2.1) * k, Math.cos(F * 2.7) * k * 0.7, Math.sin(F * 1.9) * k * 12];
}

export function shortCam(F: number): CamFrame {
  // Exact loop closure at F === FRAMES -> identical to F === 0!
  const f = F >= FRAMES ? 0 : F;

  // --------------------------------------------------------------------------
  // SHOT 1 (f0..f150): Place A Hook — close-up drilling -> auger macro -> gorge wide
  // --------------------------------------------------------------------------
  if (f < BEATS.s02Context) {
    // At f=0: pos=[-1.65, 1.48, 2.35], target=[-0.42, 1.24, 0.22], fov=87.7, roll=0
    const p0: V3 = [-1.65, 1.48, 2.35];
    const t0: V3 = [-0.42, 1.24, 0.22];
    if (f < 48) {
      // Push smoothly into slanted auger hole macro before f40 (no cut!)
      const u = sm(f / 48);
      const pos = lerp3(p0, [-0.55, 1.18, 1.38], u);
      const target = lerp3(t0, [-0.10, 1.12, 0.15], u);
      return { pos: off("gorgeDay", pos), target: off("gorgeDay", target), fov: lerp(87.7, 98.0, u), roll: lerp(0, -1.6, u) };
    }
    // Pull back dramatically to reveal full foaming waterfall & hollow log
    const u = sm((f - 48) / (BEATS.s02Context - 48));
    const pos = lerp3([-0.55, 1.18, 1.38], [-0.45, 2.25, 5.15], u);
    const target = lerp3([-0.10, 1.12, 0.15], [0.25, 1.95, -0.65], u);
    return { pos: off("gorgeDay", pos), target: off("gorgeDay", target), fov: lerp(98.0, 84.0, u), roll: lerp(-1.6, 0.6, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 2 (f151..f402): Place A Context ("ten gold bars") + Turn ("water kills fire")
  // --------------------------------------------------------------------------
  if (f < BEATS.s04Mockery) {
    const span = BEATS.s04Mockery - BEATS.s02Context;
    const u = (f - BEATS.s02Context) / span;
    // Start tight on gleaming gold bars, orbit smoothly toward wet hollow log seam
    const pos = lerp3([-3.25, 1.35, 3.15], [-0.85, 1.22, 2.65], sm(u));
    const target = lerp3([-1.85, 0.92, 1.15], [0.15, 1.25, -0.10], sm(u));
    const push = f >= BEATS.s03Turn ? sm((f - BEATS.s03Turn) / 60) * 6 : 0;
    return {
      pos: off("gorgeDay", [pos[0], pos[1] + Math.sin(u * Math.PI * 2) * 0.12, pos[2]]),
      target: off("gorgeDay", target),
      fov: 87.7 + push - u * 3.5,
      roll: Math.sin(u * Math.PI) * 1.4,
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 3 (f403..f598): Place A Mockery (low-angle hero shot on Millwright & giant bellows)
  // --------------------------------------------------------------------------
  if (f < BEATS.s05Night) {
    const u = (f - BEATS.s04Mockery) / (BEATS.s05Night - BEATS.s04Mockery);
    const laughPush = sm((f - BEATS.s04Laughs) / 45);
    const pos = lerp3([2.95, 0.88, 2.85], [1.95, 1.18, 2.15], sm(u));
    const target = lerp3([2.25, 1.38, 0.10], [2.10, 1.32, 0.25], sm(u));
    return {
      pos: off("gorgeDay", [pos[0], pos[1] + Math.sin(u * 4) * 0.08, pos[2]]),
      target: off("gorgeDay", target),
      fov: lerp(84.5, 92.5, laughPush),
      roll: lerp(-1.8, 1.5, sm(u)),
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 4 (f599..f693): Place B Night Dip — shot THROUGH cedar scaffold beams
  // --------------------------------------------------------------------------
  if (f < BEATS.s06Craft) {
    const u = (f - BEATS.s05Night) / (BEATS.s06Craft - BEATS.s05Night);
    const pos = lerp3([-2.35, 1.55, 3.85], [-1.45, 1.38, 3.15], sm(u));
    const target = lerp3([-0.75, 1.18, 0.20], [-0.45, 1.05, 0.10], sm(u));
    return { pos: off("cliffNight", pos), target: off("cliffNight", target), fov: lerp(87.7, 84.2, u), roll: lerp(0.8, -0.6, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 5 (f694..f879): Place B Midnight Craft — 4 slanted holes, flat splash stone, tar seals
  // --------------------------------------------------------------------------
  if (f < BEATS.s07Dawn) {
    const u = (f - BEATS.s06Craft) / (BEATS.s07Dawn - BEATS.s06Craft);
    // Arc smoothly from side of log -> overhead barrel splash-stone view -> seam-sealing side
    const pos = lerp3([1.45, 1.58, 1.95], [0.45, 2.35, 1.55], sm(u));
    const target = lerp3([-0.15, 1.02, 0.05], [-0.15, 0.88, 0.02], sm(u));
    const fov = f < BEATS.s06Bolts ? lerp(98.0, 92.0, sm((f - BEATS.s06Craft) / 55)) : lerp(92.0, 86.5, sm((f - BEATS.s06Bolts) / 110));
    return {
      pos: off("cliffNight", [pos[0] + Math.sin(u * Math.PI) * 0.35, pos[1], pos[2]]),
      target: off("cliffNight", target),
      fov,
      roll: lerp(-1.5, 1.2, u),
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 6 (f880..f981): Place C1 Dawn Contest Setup — twin cold kilns + carpenter walks in
  // --------------------------------------------------------------------------
  if (f < BEATS.s08Bellows) {
    const u = (f - BEATS.s07Dawn) / (BEATS.s08Bellows - BEATS.s07Dawn);
    const pos = lerp3([-0.95, 2.45, 5.45], [0.65, 2.05, 4.75], sm(u));
    const target = lerp3([0.25, 1.32, -0.55], [0.55, 1.25, -0.45], sm(u));
    return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(83.0, 87.5, u), roll: lerp(0.5, -0.8, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 7 (f982..f1099): Place C1 Giant Bellows Gag — strains & puffs tiny weak smoke ring
  // --------------------------------------------------------------------------
  if (f < BEATS.s09Sluice) {
    const u = (f - BEATS.s08Bellows) / (BEATS.s09Sluice - BEATS.s08Bellows);
    const puff = sm((f - BEATS.s08Puffs) / 28);
    const pos = lerp3([3.45, 1.15, 2.75], [2.45, 1.38, 2.05], sm(u));
    const target = lerp3([2.55, 1.25, -0.35], [2.25, 1.20, -1.05], sm(u));
    return {
      pos: off("terraceDawn", pos),
      target: off("terraceDawn", target),
      fov: lerp(86.0, 96.0, puff),
      roll: lerp(-1.2, 1.0, u),
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 8 (f1100..f1422): Place C1 Sluice Yank -> Muddy Drain Nothing Happens -> Millwright Barks
  // --------------------------------------------------------------------------
  if (f < BEATS.s12Gauge) {
    if (f < BEATS.s10Muddy) {
      // Carpenter yanks sluice gate open
      const u = (f - BEATS.s09Sluice) / (BEATS.s10Muddy - BEATS.s09Sluice);
      const pos = lerp3([-3.15, 1.55, 2.85], [-2.55, 1.35, 2.45], sm(u));
      const target = lerp3([-2.05, 1.15, 0.45], [-1.80, 0.95, 0.15], sm(u));
      return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(87.7, 92.0, sm(u)), roll: lerp(0.8, -1.2, u) };
    }
    if (f < BEATS.s11Grins) {
      // Smooth low tilt down to muddy barrel drain ("nothing happens")
      const u = (f - BEATS.s10Muddy) / (BEATS.s11Grins - BEATS.s10Muddy);
      const pos = lerp3([-2.55, 1.35, 2.45], [-1.35, 0.72, 1.95], sm(u));
      const target = lerp3([-1.80, 0.95, 0.15], [-1.45, 0.48, -0.20], sm(u));
      return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(92.0, 96.5, sm(u)), roll: lerp(-1.2, 0.4, u) };
    }
    // Smooth pan over to smug Millwright grinning & barking
    const u = (f - BEATS.s11Grins) / (BEATS.s12Gauge - BEATS.s11Grins);
    const pos = lerp3([-1.35, 0.72, 1.95], [1.65, 1.35, 2.75], sm(u));
    const target = lerp3([-1.45, 0.48, -0.20], [1.95, 1.28, 0.55], sm(u));
    return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(96.5, 89.0, sm(u)), roll: lerp(0.4, -1.6, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 9 (f1423..f1633): Place C1 Extreme Brass Gauge Macro ("slams past red") -> Viewer Question Pull-Out
  // --------------------------------------------------------------------------
  if (f < BEATS.s14Well) {
    const [sx, sy, sr] = shake(f, BEATS.s12Slams, 26, 0.045);
    if (f < BEATS.s13Question) {
      const u = (f - BEATS.s12Gauge) / (BEATS.s13Question - BEATS.s12Gauge);
      const pos = lerp3([-0.75, 1.15, 1.25], [-0.95, 1.08, 0.92], sm(u));
      const target: V3 = [GAUGE_C.at[0], GAUGE_C.y, GAUGE_C.at[1]];
      return {
        pos: off("terraceDawn", [pos[0] + sx, pos[1] + sy, pos[2]]),
        target: off("terraceDawn", target),
        fov: lerp(98.0, 106.0, sm((f - BEATS.s12Slams) / 24)),
        roll: lerp(0.5, -1.8, u) + sr,
      };
    }
    // Smooth inquisitive pull-out on "But how can falling water pump dry wind?"
    const u = (f - BEATS.s13Question) / (BEATS.s14Well - BEATS.s13Question);
    const pos = lerp3([-0.95, 1.08, 0.92], [-1.35, 1.52, 2.85], sm(u));
    const target = lerp3([GAUGE_C.at[0], GAUGE_C.y, GAUGE_C.at[1]], [-1.55, 1.15, -0.15], sm(u));
    return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(106.0, 87.7, sm(u)), roll: lerp(-1.8, 0.6, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 10 (f1634..f1982): Place D X-Ray Cutaway — Upper Venturi Holes -> Vertical Compression Elevator Track
  // --------------------------------------------------------------------------
  if (f < BEATS.s16Bottom) {
    const u = (f - BEATS.s14Well) / (BEATS.s16Bottom - BEATS.s14Well);
    // Start near the 4 slanted intake holes (y ~ 5.2), track smoothly down the water column to y ~ 2.4
    const suckPush = sm((f - BEATS.s14Sucking) / 45) * 0.55;
    const yCam = lerp(5.45, 2.35, sm(u));
    const yTgt = lerp(5.05, 2.05, sm(u));
    const zCam = lerp(4.65, 3.85, sm(u)) - suckPush * (1 - sm((f - BEATS.s15Gravity) / 50));
    const xCam = Math.sin(u * Math.PI * 1.4) * 0.85;
    return {
      pos: off("cutaway", [xCam, yCam, zCam]),
      target: off("cutaway", [0, yTgt, 0]),
      fov: lerp(86.0, 93.0, Math.sin(u * Math.PI)),
      roll: Math.sin(u * Math.PI) * 1.4,
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 11 (f1983..f2249): Place D X-Ray Bottom — Splash Stone Fizz Impact -> Full Sealed Wind-Box Overview
  // --------------------------------------------------------------------------
  if (f < BEATS.s18Valve) {
    const [sx, sy, sr] = shake(f, BEATS.s16Slams, 22, 0.055);
    if (f < BEATS.s17DryAir) {
      const u = (f - BEATS.s16Bottom) / (BEATS.s17DryAir - BEATS.s16Bottom);
      const pos = lerp3([-2.45, 0.95, 2.35], [-0.55, 1.18, 2.65], sm(u));
      const target = lerp3([0.0, 1.05, 0.0], [0.0, 1.25, 0.0], sm(u));
      return {
        pos: off("cutaway", [pos[0] + sx, pos[1] + sy, pos[2]]),
        target: off("cutaway", target),
        fov: lerp(92.0, 96.5, sm((f - BEATS.s16Slams) / 35)),
        roll: lerp(-1.2, 0.8, u) + sr,
      };
    }
    // Pull back to full wind-box cross-section showing glowing dry air roof + calm lower drain
    const u = (f - BEATS.s17DryAir) / (BEATS.s18Valve - BEATS.s17DryAir);
    const pos = lerp3([-0.55, 1.18, 2.65], [0.35, 2.15, 5.15], sm(u));
    const target = lerp3([0.0, 1.25, 0.0], [0.0, 1.65, 0.0], sm(u));
    return { pos: off("cutaway", pos), target: off("cutaway", target), fov: lerp(96.5, 84.5, sm(u)), roll: lerp(0.8, -0.5, u) };
  }

  // --------------------------------------------------------------------------
  // SHOT 12 (f2250..f2558): Place C2 Climax — Valve Spin ("zero gears") -> Whip-Out BIG EXAGGERATION ("blasts")
  // --------------------------------------------------------------------------
  if (f < BEATS.s20Loop) {
    const [sx, sy, sr] = shake(f, BEATS.s19Blasts, 42, 0.095);
    if (f < BEATS.s19Climax) {
      const u = (f - BEATS.s18Valve) / (BEATS.s19Climax - BEATS.s18Valve);
      const pos = lerp3([-0.10, 1.22, 1.95], [-0.55, 1.12, 1.48], sm(u));
      const target = lerp3([-0.85, 0.98, 0.25], [VALVE_C.at[0], VALVE_C.y, VALVE_C.at[1]], sm(u));
      return { pos: off("terraceDawn", pos), target: off("terraceDawn", target), fov: lerp(92.0, 98.0, sm(u)), roll: lerp(-0.6, 1.2, u) };
    }
    // Rapid whip-pullout (declared in SWEEPS) into huge wide shot as hurricane blasts & launches bellows skyward!
    const whip = sm((f - BEATS.s19Climax) / (BEATS.s19Blasts + 8 - BEATS.s19Climax));
    const skyTilt = sm((f - BEATS.s19WhiteHot) / (BEATS.s20Loop - BEATS.s19WhiteHot));
    const basePos = lerp3([-0.55, 1.12, 1.48], [0.85, 1.85, 6.25], whip);
    const finalPos = lerp3(basePos, [1.55, 1.55, 6.85], skyTilt);
    const baseTgt = lerp3([VALVE_C.at[0], VALVE_C.y, VALVE_C.at[1]], [0.95, 1.55, -0.85], whip);
    const finalTgt = lerp3(baseTgt, [2.10, 3.65, -0.95], skyTilt);
    return {
      pos: off("terraceDawn", [finalPos[0] + sx, finalPos[1] + sy, finalPos[2]]),
      target: off("terraceDawn", finalTgt),
      fov: lerp(98.0, 78.0, whip) + skyTilt * 4,
      roll: lerp(1.2, -2.4, whip) + skyTilt * 3.2 + sr,
    };
  }

  // --------------------------------------------------------------------------
  // SHOT 13 (f2559..f2728 -> f2729 === f0): Place A Loop — Soot-covered hatless Millwright drills hollow log!
  // --------------------------------------------------------------------------
  const u = (f - BEATS.s20Loop) / (FRAMES - BEATS.s20Loop);
  // Glide into exact f0 pose: pos=[-1.65, 1.48, 2.35], target=[-0.42, 1.24, 0.22], fov=87.7, roll=0
  const pos = lerp3([-2.35, 1.68, 3.25], [-1.65, 1.48, 2.35], sm(u));
  const target = lerp3([-0.22, 1.34, 0.12], [-0.42, 1.24, 0.22], sm(u));
  return {
    pos: off("gorgeDay", pos),
    target: off("gorgeDay", target),
    fov: lerp(84.0, 87.7, sm(u)),
    roll: lerp(1.4, 0.0, sm(u)),
  };
}
