// ep02 · CHECKS WITHOUT RENDERING: verifies camera path (cuts, still %, roll, fov, loop) and every contact across all 2,729 frames.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, lathe, plane, type P3 } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BARREL_B, BARREL_C, BEATS, CUTS, D_SCALE, FRAMES, HEIGHT, LOG_A, PLACE_X, SWEEPS, placeAt, shortCam,
} from "./layout";
import { HAND_R, WALK_C_END, carpenterPose, millwrightPose, spectatorPose } from "./acting";
import { CARPENTER, MILLWRIGHT, SPECTATORS } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

/** Local-space skeleton solver using the active place's camera offset */
const joints = (pose: Pose3, F: number) => {
  const ox = PLACE_X[placeAt(F)];
  const raw = shortCam(F).pos;
  const c = [(raw[0] - ox) / D_SCALE, raw[1] / D_SCALE, raw[2] / D_SCALE];
  return solvePose(
    pose,
    new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()
  );
};

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE;
  const z = pose.hips[2] * D_SCALE;
  const y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
  ];
};

const air = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};

const ANKLE = 0.034 * D_SCALE;
const logACap: Cap = { x: LOG_A.at[0], z: LOG_A.at[1], y0: 0, y1: LOG_A.height, r: LOG_A.radius };
const barrelBCap: Cap = { x: BARREL_B.at[0], z: BARREL_B.at[1], y0: 0, y1: BARREL_B.height, r: BARREL_B.radius };
const barrelCCap: Cap = { x: BARREL_C.at[0], z: BARREL_C.at[1], y0: 0, y1: BARREL_C.height, r: BARREL_C.radius };

// 1. CAMERA CHECK (all 2,729 frames + exact loop closure at F = FRAMES!)
const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: shortCam,
  cuts: CUTS,
  sweeps: SWEEPS,
  limits: { maxCuts: 12, maxStillPct: 8, maxRoll: 18, maxFov: 112, loop: true },
});

// 2. CONTACTS CHECK (hands on hollow log, planted feet, walking feet, zero body/prop collisions!)
const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "carpenter left hand bracing hollow log A (f0-598)",
      from: 0,
      to: BEATS.s05Night - 1,
      point: (F) => m(joints(carpenterPose(F), F).handL),
      radius: HAND_R,
      surface: lathe([LOG_A.at[0], 0, LOG_A.at[1]], LOG_A.height, () => LOG_A.radius),
    },
    {
      name: "soot millwright left hand bracing hollow log A (loop f2559-2728)",
      from: BEATS.s20Loop,
      to: FRAMES - 1,
      point: (F) => m(joints(millwrightPose(F), F).handL),
      radius: HAND_R,
      surface: lathe([LOG_A.at[0], 0, LOG_A.at[1]], LOG_A.height, () => LOG_A.radius),
    },
    {
      name: "carpenter right toe on ground in Place A (f0-598)",
      from: 0,
      to: BEATS.s05Night - 1,
      point: (F) => m(joints(carpenterPose(F), F).toeR),
      surface: plane(ANKLE),
      maxGap: 0.01,
    },
  ],
  feet: [
    // Place A Day (f0..598)
    { name: "carpenter left support foot (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(carpenterPose(F).footL.p), ground: ANKLE },
    { name: "millwright right support foot (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(millwrightPose(F).footR.p), ground: ANKLE },
    // Place B Night (f599..879)
    { name: "carpenter right support foot (Place B)", from: BEATS.s05Night, to: BEATS.s07Dawn - 1, foot: (F) => m(carpenterPose(F).footR.p), ground: ANKLE },
    // Place C Dawn: carpenter walking in (f880..WALK_C_END, even 6 steps)
    { name: "carpenter right foot walking (Place C)", from: BEATS.s07Dawn, to: WALK_C_END, minOnGround: 0.5, foot: (F) => m(carpenterPose(F).footR.p), ground: ANKLE },
    { name: "carpenter left foot walking (Place C)", from: BEATS.s07Dawn, to: WALK_C_END, minOnGround: 0.5, foot: (F) => m(carpenterPose(F).footL.p), ground: ANKLE },
    // Place C Dawn: standing
    { name: "carpenter right support foot (Place C1)", from: WALK_C_END + 1, to: BEATS.s14Well - 1, foot: (F) => m(carpenterPose(F).footR.p), ground: ANKLE },
    { name: "millwright left support foot (Place C1)", from: BEATS.s07Dawn, to: BEATS.s14Well - 1, foot: (F) => m(millwrightPose(F).footL.p), ground: ANKLE },
    { name: "carpenter right support foot (Place C2 climax)", from: BEATS.s18Valve, to: BEATS.s20Loop - 1, foot: (F) => m(carpenterPose(F).footR.p), ground: ANKLE },
    { name: "millwright left support foot (Place C2 climax)", from: BEATS.s18Valve, to: BEATS.s20Loop - 1, foot: (F) => m(millwrightPose(F).footL.p), ground: ANKLE },
    // Place A Loop (f2559..2728)
    { name: "soot millwright left support foot (Loop)", from: BEATS.s20Loop, to: FRAMES - 1, foot: (F) => m(millwrightPose(F).footL.p), ground: ANKLE },
    { name: "carpenter peeking right support foot (Loop)", from: BEATS.s20Loop, to: FRAMES - 1, foot: (F) => m(carpenterPose(F).footR.p), ground: ANKLE },
  ],
  clear: [
    // Place A Day clearances
    { name: "Place A: carpenter <-> hollow log", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), logACap) },
    { name: "Place A: millwright <-> hollow log", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(millwrightPose(F), MILLWRIGHT.style.width), logACap) },
    { name: "Place A: carpenter <-> millwright", from: 0, to: BEATS.s05Night - 1, minAir: 0.1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), body(millwrightPose(F), MILLWRIGHT.style.width)) },
    // Place B Night clearances
    { name: "Place B: carpenter <-> wind barrel", from: BEATS.s05Night, to: BEATS.s07Dawn - 1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), barrelBCap) },
    // Place C Dawn clearances
    { name: "Place C1: carpenter <-> barrel C", from: BEATS.s07Dawn, to: BEATS.s14Well - 1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), barrelCCap) },
    { name: "Place C2: carpenter <-> barrel C", from: BEATS.s18Valve, to: BEATS.s20Loop - 1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), barrelCCap) },
    { name: "Place C1: carpenter <-> millwright", from: BEATS.s07Dawn, to: BEATS.s14Well - 1, minAir: 0.1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), body(millwrightPose(F), MILLWRIGHT.style.width)) },
    { name: "Place C1: spectators <-> millwright", from: BEATS.s07Dawn, to: BEATS.s14Well - 1, minAir: 0.1, air: (F) => Math.min(...SPECTATORS.map((s, i) => air(body(spectatorPose(i, F), s.style.width), body(millwrightPose(F), MILLWRIGHT.style.width)))) },
    // Place A Loop clearances
    { name: "Loop: soot millwright <-> hollow log", from: BEATS.s20Loop, to: FRAMES - 1, air: (F) => air(body(millwrightPose(F), MILLWRIGHT.style.width), logACap) },
    { name: "Loop: carpenter peek <-> soot millwright", from: BEATS.s20Loop, to: FRAMES - 1, minAir: 0.1, air: (F) => air(body(carpenterPose(F), CARPENTER.style.width), body(millwrightPose(F), MILLWRIGHT.style.width)) },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
