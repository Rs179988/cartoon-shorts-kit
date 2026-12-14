// test-01 · CHECKS WITHOUT RENDERING: camera path + every hand/foot/capsule contact across all 1,810 frames.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, lathe, type P3 } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BEATS,
  BENCH_A,
  BENCH_B,
  BLEACHER_C,
  BRAZIER_B,
  CRATE_A,
  CUTS,
  D_SCALE,
  FRAMES,
  HEIGHT,
  HORN_A,
  HORN_C,
  PIPE_A,
  PIPE_B,
  PIPE_C,
  PLACES,
  activePlace,
  bellowsGripC,
  craftGripB,
  shortCam,
  sieveGripA,
  torchGripC,
} from "./layout";
import {
  harborMasterPose,
  merchantPose,
  sailorPose,
  smithPose,
  tinkerPose,
} from "./acting";
import { HARBOR_MASTER, MERCHANT, SAILOR, SMITH, SMITH_SOOT, TINKER } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

const joints = (pose: Pose3, F: number) => {
  const ox = PLACES[activePlace(F)].x;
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
const dist3 = (a: P3, b: [number, number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Set obstacle capsules (metres)
const benchACap: Cap = { x: BENCH_A.at[0], z: BENCH_A.at[1], y0: 0, y1: BENCH_A.h, r: 0.25 };
const hornACap: Cap = { x: HORN_A.at[0], z: HORN_A.at[1], y0: 0, y1: 0.95, r: 0.30 };
const crateACap: Cap = { x: CRATE_A.at[0], z: CRATE_A.at[1], y0: 0, y1: CRATE_A.h + 0.16, r: 0.25 };

const benchBCap: Cap = { x: BENCH_B.at[0], z: BENCH_B.at[1], y0: 0, y1: BENCH_B.h, r: 0.25 };
const brazierBCap: Cap = { x: BRAZIER_B.at[0], z: BRAZIER_B.at[1], y0: 0, y1: BRAZIER_B.h, r: BRAZIER_B.r };

const hornCCap: Cap = { x: HORN_C.at[0], z: HORN_C.at[1], y0: 0, y1: 0.95, r: 0.30 };
const pipeCCap: Cap = { x: PIPE_C.at[0], z: PIPE_C.at[1], y0: 0, y1: PIPE_C.pipeBaseY + PIPE_C.pipeH, r: 0.20 };
const bleacherBackCCap = (x: number): Cap => ({ x, z: BLEACHER_C.backZ, y0: 0, y1: 1.4, r: 0.04 });

let fSieveA = 0;
let fCraftB = 0;
let fBellowsC = 0;
let fTorchC = 0;
let fLoopSieve = 0;

// 1. CAMERA CHECK
const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: shortCam,
  cuts: CUTS,
  limits: { maxCuts: 12, maxStillPct: 8, maxRoll: 18, maxFov: 112, loop: true },
});

// 2. CONTACTS CHECK
const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "tinker handR grips wire sieve handle (f0-127)",
      from: 0,
      to: BEATS.s02Context - 1,
      point: (F) => {
        fSieveA = F;
        return m(joints(tinkerPose(F), F).handR);
      },
      radius: 0,
      surface: (p) => dist3(p, sieveGripA(fSieveA).handR),
    },
    {
      name: "tinker handL holds stovepipe A side (f0-127)",
      from: 0,
      to: BEATS.s02Context - 1,
      point: (F) => m(joints(tinkerPose(F), F).handL),
      radius: 0.04,
      surface: lathe([PIPE_A.at[0], PIPE_A.baseY, PIPE_A.at[1]], PIPE_A.h, () => PIPE_A.r),
    },
    {
      name: "smith handL pats brass horn A bell (f284-336)",
      from: 284,
      to: 336,
      point: (F) => {
        const yOff = 0.04 * Math.abs(Math.sin(((F - 286) / 48) * Math.PI * 4) * (F >= 286 && F <= 334 ? 1 : 0));
        const p = m(joints(smithPose(F), F).handL);
        return [p[0], p[1] - yOff, p[2]] as P3;
      },
      radius: 0,
      surface: (p) => dist3(p, HORN_A.patSpot),
    },
    {
      name: "tinker handR grips workshop tools (caliper/chalk/hammer/match, f438-587)",
      from: BEATS.s05Night,
      to: BEATS.s07Dawn - 1,
      point: (F) => {
        fCraftB = F;
        return m(joints(tinkerPose(F), F).handR);
      },
      radius: 0,
      surface: (p) => dist3(p, craftGripB(fCraftB).handR),
    },
    {
      name: "tinker handL steadies pipe B (f438-563)",
      from: BEATS.s05Night,
      to: 563,
      point: (F) => m(joints(tinkerPose(F), F).handL),
      radius: 0.04,
      surface: (p) => Math.hypot(p[1] - PIPE_B.center[1], p[2] - PIPE_B.center[2]) - PIPE_B.r,
    },
    {
      name: "smith handL grips bellows lever C (f652-753)",
      from: BEATS.s08Pump,
      to: BEATS.s09Torch - 1,
      point: (F) => {
        fBellowsC = F;
        return m(joints(smithPose(F), F).handL);
      },
      radius: 0,
      surface: (p) => dist3(p, bellowsGripC(fBellowsC)),
    },
    {
      name: "tinker handR grips pitch torch handle (f754-1177)",
      from: BEATS.s09Torch,
      to: BEATS.s15Xray - 1,
      point: (F) => {
        fTorchC = F;
        return m(joints(tinkerPose(F), F).handR);
      },
      radius: 0,
      surface: (p) => dist3(p, torchGripC(fTorchC).handR),
    },
    {
      name: "smith_soot handR grips wire sieve handle (loop f1692-1809)",
      from: BEATS.s20Loop,
      to: FRAMES - 1,
      point: (F) => {
        fLoopSieve = F;
        return m(joints(smithPose(F), F).handR);
      },
      radius: 0,
      surface: (p) => dist3(p, sieveGripA(fLoopSieve).handR),
    },
    {
      name: "smith_soot handL holds stovepipe A side (loop f1692-1809)",
      from: BEATS.s20Loop,
      to: FRAMES - 1,
      point: (F) => m(joints(smithPose(F), F).handL),
      radius: 0.04,
      surface: lathe([PIPE_A.at[0], PIPE_A.baseY, PIPE_A.at[1]], PIPE_A.h, () => PIPE_A.r),
    },
  ],
  feet: [
    { name: "tinker support footR (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "tinker support footL (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(tinkerPose(F).footL.p), ground: ANKLE },
    { name: "smith support footR (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(smithPose(F).footR.p), ground: ANKLE },
    { name: "smith support footL (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(smithPose(F).footL.p), ground: ANKLE },
    { name: "harbor master footR (Place A)", from: 0, to: BEATS.s05Night - 1, foot: (F) => m(harborMasterPose(F).footR.p), ground: ANKLE },
    { name: "tinker standing footR (Place B f438-545)", from: BEATS.s05Night, to: 545, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "tinker standing footL (Place B f438-545)", from: BEATS.s05Night, to: 545, foot: (F) => m(tinkerPose(F).footL.p), ground: ANKLE },
    { name: "tinker walking footR (Place B f546-567)", from: 546, to: 567, minOnGround: 0.5, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "tinker walking footL (Place B f546-567)", from: 546, to: 567, minOnGround: 0.5, foot: (F) => m(tinkerPose(F).footL.p), ground: ANKLE },
    { name: "tinker finished walk footR (Place B f568-587)", from: 568, to: BEATS.s07Dawn - 1, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "tinker footR (Place C1)", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "smith footR (Place C1)", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, foot: (F) => m(smithPose(F).footR.p), ground: ANKLE },
    { name: "harbor seated footR (Place C1)", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, foot: (F) => m(harborMasterPose(F).footR.p), ground: ANKLE },
    { name: "merchant seated footR (Place C1)", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, foot: (F) => m(merchantPose(F).footR.p), ground: ANKLE },
    { name: "sailor seated footR (Place C1)", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, foot: (F) => m(sailorPose(F).footR.p), ground: ANKLE },
    { name: "tinker footR (Place C2 climax)", from: BEATS.s19Climax, to: BEATS.s20Loop - 1, foot: (F) => m(tinkerPose(F).footR.p), ground: ANKLE },
    { name: "smith footR (Place C2 climax)", from: BEATS.s19Climax, to: BEATS.s20Loop - 1, foot: (F) => m(smithPose(F).footR.p), ground: ANKLE },
    { name: "smith_soot footR (Loop)", from: BEATS.s20Loop, to: FRAMES - 1, foot: (F) => m(smithPose(F).footR.p), ground: ANKLE },
    { name: "smith_soot footL (Loop)", from: BEATS.s20Loop, to: FRAMES - 1, foot: (F) => m(smithPose(F).footL.p), ground: ANKLE },
  ],
  clear: [
    { name: "Place A: tinker <-> bench", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), benchACap) },
    { name: "Place A: tinker <-> smith", from: 0, to: BEATS.s05Night - 1, minAir: 0.1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), body(smithPose(F), SMITH.style.width)) },
    { name: "Place A: smith <-> horn", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(smithPose(F), SMITH.style.width), hornACap) },
    { name: "Place A: smith <-> crate", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(smithPose(F), SMITH.style.width), crateACap) },
    { name: "Place A: harbor <-> crate", from: 0, to: BEATS.s05Night - 1, air: (F) => air(body(harborMasterPose(F), HARBOR_MASTER.style.width), crateACap) },
    { name: "Place A: harbor <-> smith", from: 0, to: BEATS.s05Night - 1, minAir: 0.1, air: (F) => air(body(harborMasterPose(F), HARBOR_MASTER.style.width), body(smithPose(F), SMITH.style.width)) },
    { name: "Place B: tinker <-> bench", from: BEATS.s05Night, to: BEATS.s07Dawn - 1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), benchBCap) },
    { name: "Place B: tinker <-> brazier", from: BEATS.s05Night, to: BEATS.s07Dawn - 1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), brazierBCap) },
    { name: "Place C1: tinker <-> pipe", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), pipeCCap) },
    { name: "Place C1: smith <-> horn", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, air: (F) => air(body(smithPose(F), SMITH.style.width), hornCCap) },
    { name: "Place C1: tinker <-> smith", from: BEATS.s07Dawn, to: BEATS.s15Xray - 1, minAir: 0.1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), body(smithPose(F), SMITH.style.width)) },
    {
      name: "Place C1: seated <-> bleacher back",
      from: BEATS.s07Dawn,
      to: BEATS.s15Xray - 1,
      air: (F) =>
        Math.min(
          air(body(harborMasterPose(F), HARBOR_MASTER.style.width), bleacherBackCCap(harborMasterPose(F).hips[0] * D_SCALE)),
          air(body(merchantPose(F), MERCHANT.style.width), bleacherBackCCap(merchantPose(F).hips[0] * D_SCALE)),
          air(body(sailorPose(F), SAILOR.style.width), bleacherBackCCap(sailorPose(F).hips[0] * D_SCALE))
        ),
    },
    { name: "Place C2: tinker <-> smith", from: BEATS.s19Climax, to: BEATS.s20Loop - 1, minAir: 0.1, air: (F) => air(body(tinkerPose(F), TINKER.style.width), body(smithPose(F), SMITH_SOOT.style.width)) },
    { name: "Loop: smith_soot <-> bench", from: BEATS.s20Loop, to: FRAMES - 1, air: (F) => air(body(smithPose(F), SMITH_SOOT.style.width), benchACap) },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
