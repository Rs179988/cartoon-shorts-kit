// test-01 · WORLD: 4 painted 3D places (Place A Day Pier, Place B Night Shop, Place C Dawn Pier, Place D X-ray Cutaway)
// + 1:1 solved-joint handheld tool attachment (W.syncTools) so zero props ever float.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { Builder } from "../../kit/builder";
import { flatPaint, paintedMetal, paintedStone, paintedWood } from "../../kit/painted_wood";
import { Ropes, ropeMat, ropeTime } from "../../kit/rope";
import { cloth, sailDrawing, type Cloth } from "../../kit/cloth";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { type Joints } from "../../kit/character/skeleton";
import { mountLights, skyUrls, type Lights, type PointLamp } from "./lights";
import {
  BEATS,
  BENCH_A,
  BENCH_B,
  BLEACHER_C,
  BRAZIER_B,
  CRATE_A,
  D_SCALE,
  FRAMES,
  HORN_A,
  HORN_C,
  PIPE_A,
  PIPE_B,
  MERCHANT_C,
  PIPE_C,
  PLACES,
  activePlace,
  bellowsGripC,
  craftGripB,
  sieveGripA,
  torchGripC,
  type PlaceKey,
} from "./layout";
import {
  makeBench,
  makeBleacher,
  makeBrazier,
  makeCaliper,
  makeChalk,
  makeFoghorn,
  makeGlassLantern,
  makeGoldCrate,
  makeLighthouse,
  makeMatch,
  makePipeStand,
  makePitchTorch,
  makeRivetingHammer,
  makeSign,
  makeStovepipe,
  makeWireSieve,
} from "./props";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (F: number, f0: number, f1: number) => smooth(clamp((F - f0) / Math.max(1, f1 - f0)));

export type World = ReturnType<typeof mountWorld>;

function contactShadow(parent: THREE.Object3D, x: number, y: number, z: number, rx: number, rz: number, opacity = 0.45) {
  const geo = new THREE.CircleGeometry(1, 20);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: "#1b1628",
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(rx, 1, rz);
  m.userData.noInk = true;
  parent.add(m);
  return m;
}

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L: Lights = mountLights(scene, gl);
  const sea = new Sea(root);
  scene.add(root);

  const placeGroups: Record<PlaceKey, THREE.Group> = {
    pierDay: new THREE.Group(),
    shopNight: new THREE.Group(),
    dawnPier: new THREE.Group(),
    xray: new THREE.Group(),
  };
  placeGroups.pierDay.position.set(PLACES.pierDay.x, 0, 0);
  placeGroups.shopNight.position.set(PLACES.shopNight.x, 0, 0);
  placeGroups.dawnPier.position.set(PLACES.dawnPier.x, 0, 0);
  placeGroups.xray.position.set(PLACES.xray.x, 0, 0);
  root.add(placeGroups.pierDay, placeGroups.shopNight, placeGroups.dawnPier, placeGroups.xray);

  const cloths: Cloth[] = [];

  // =========================================================================
  // PLACE A (x = 0): SUNLIT HARBOR PIER (S01-S04 + S20 Loop)
  // =========================================================================
  const gA = placeGroups.pierDay;
  {
    const cobble = paintedStone({ base: "#7c8899", metres: 3.4, cracks: 2.2, seed: 12 });
    const plank = paintedWood({ base: "#9b6434", metres: 2.6, box: true, width: 0.22, len: 0, nails: true });
    const beam = paintedWood({ base: "#653e20", metres: 1.5, box: true, width: 0.14, len: 0, nails: true });
    const B = new Builder();

    // Stone quay + wooden pier deck
    B.box(10.0, 0.85, 8.2, cobble, 0, -0.425, -1.6, 0.03);
    B.box(7.8, 0.14, 4.4, plank, 0.2, -0.07, 1.0, 0.015);
    // Pilings & wooden bollards
    for (const px of [-2.8, 0.2, 3.2]) {
      B.cyl(0.16, 2.4, beam, px, -0.75, 3.15, [0, 0, 0], 12);
    }
    B.cyl(0.11, 0.65, beam, -1.95, 0.32, 1.85, [0, 0, 0], 10);
    B.cyl(0.11, 0.65, beam, 2.35, 0.32, 1.85, [0, 0, 0], 10);
    // Dockside warehouse facade far left/back
    B.box(3.8, 3.6, 0.45, paintedStone({ base: "#b89f82", metres: 3, cracks: 1.5, seed: 3 }), -1.9, 1.8, -3.4, 0.03);
    B.box(4.2, 0.28, 0.75, paintedWood({ base: "#2f4e6d", metres: 2, box: true, width: 0.2, len: 0 }), -1.9, 3.7, -3.35, 0.02);

    gA.add(B.done(true));
    gA.add(new Ropes().rope([-1.95, 0.56, 1.85], [2.35, 0.56, 1.85], { sag: 0.14, r: 0.022 }).mesh(ropeMat("#c8a268")));
  }

  const benchA = makeBench(BENCH_A.w, BENCH_A.d, BENCH_A.h);
  benchA.position.set(BENCH_A.at[0], 0, BENCH_A.at[1]);
  gA.add(benchA);
  contactShadow(gA, BENCH_A.at[0], 0.008, BENCH_A.at[1], 0.40, 0.32, 0.42);

  const pipeA = makeStovepipe(PIPE_A.h, PIPE_A.r, { innerMesh: true });
  pipeA.position.set(PIPE_A.at[0], PIPE_A.baseY, PIPE_A.at[1]);
  gA.add(pipeA);

  const wireSieveA = makeWireSieve();
  gA.add(wireSieveA);

  const hornA = makeFoghorn();
  hornA.g.position.set(HORN_A.at[0], 0, HORN_A.at[1]);
  hornA.g.rotation.y = Math.PI;
  gA.add(hornA.g);
  contactShadow(gA, HORN_A.at[0], 0.008, HORN_A.at[1], 0.55, 0.36, 0.48);

  const crateA = makeGoldCrate(CRATE_A.w, CRATE_A.d, CRATE_A.h);
  crateA.g.position.set(CRATE_A.at[0], 0, CRATE_A.at[1]);
  gA.add(crateA.g);
  contactShadow(gA, CRATE_A.at[0], 0.008, CRATE_A.at[1], 0.42, 0.34, 0.45);

  const signPrizeA = makeSign("10 GOLD BARS", { w: 1.48, h: 0.36, bg: "#1f3758", fg: "#fff0be", border: "#f0b42c" });
  signPrizeA.position.set(CRATE_A.at[0], 1.72, CRATE_A.at[1] - 0.85);
  signPrizeA.rotation.y = -0.20;
  gA.add(signPrizeA);

  const signContestA = makeSign("DAWN HORN CONTEST", { w: 1.85, h: 0.42, bg: "#194366", fg: "#fff6dd", border: "#eb6a38" });
  signContestA.position.set(-1.35, 2.55, -2.95);
  gA.add(signContestA);

  const bannerA = cloth({
    corners: [[-0.2, 3.1], [2.4, 3.1], [2.4, 2.38], [-0.2, 2.38]],
    drawing: sailDrawing({ color: "#e65b32", seam: "#962a16", cloths: 5 }),
    belly: 0.14,
    wind: 0.75,
  });
  bannerA.position.set(0, 0, -3.15);
  gA.add(bannerA);
  cloths.push(bannerA);

  const lighthouseA = makeLighthouse(11.5);
  lighthouseA.position.set(-7.5, -0.4, -21.0);
  gA.add(lighthouseA);

  // =========================================================================
  // PLACE B (x = 200): MIDNIGHT WORKSHOP BESIDE LIGHTHOUSE (S05-S06)
  // =========================================================================
  const gB = placeGroups.shopNight;
  {
    const floorStone = paintedStone({ base: "#3e4e6e", metres: 3.4, cracks: 1.5, seed: 22 });
    const wallStone = paintedStone({ base: "#344769", metres: 3.0, cracks: 1.4, seed: 25 });
    const timber = paintedWood({ base: "#603f29", width: 0.16, grain: 0.55, seed: 29 });
    const B = new Builder();

    // Floor & ceiling
    B.box(8.8, 0.20, 8.2, floorStone, 0, -0.10, 0, 0);
    B.box(8.8, 0.24, 8.2, timber, 0, 3.95, 0, 0);
    for (const z of [-1.2, 0.2, 1.4]) B.box(7.2, 0.18, 0.20, timber, 0, 3.72, z, 0.02);

    // Side walls
    B.box(0.35, 4.0, 8.2, wallStone, -3.1, 2.0, 0, 0);
    B.box(0.35, 4.0, 8.2, wallStone, 3.1, 2.0, 0, 0);

    // Back wall with framed rear window looking out at the glowing lighthouse
    B.box(2.4, 4.0, 0.32, wallStone, -2.1, 2.0, -2.35, 0);
    B.box(2.6, 4.0, 0.32, wallStone, 2.2, 2.0, -2.35, 0);
    B.box(2.2, 1.15, 0.32, wallStone, 0.05, 0.57, -2.35, 0);
    B.box(2.2, 1.25, 0.32, wallStone, 0.05, 3.38, -2.35, 0);
    B.box(1.9, 0.08, 0.18, timber, 0.05, 1.16, -2.35, 0.01);
    B.box(1.9, 0.08, 0.18, timber, 0.05, 2.74, -2.35, 0.01);
    B.box(0.07, 1.56, 0.16, timber, 0.05, 1.95, -2.35, 0.01);

    // Front wall at z = 1.82 with wide paned window opening (camera looks cleanly through in S05, then enters!)
    B.box(2.5, 4.0, 0.24, wallStone, -2.55, 2.0, 1.82, 0);
    B.box(2.5, 4.0, 0.24, wallStone, 2.55, 2.0, 1.82, 0);
    B.box(2.6, 0.64, 0.24, wallStone, 0, 0.32, 1.82, 0);
    B.box(2.6, 1.50, 0.24, wallStone, 0, 3.25, 1.82, 0);
    // Window frame edges (leaving center wide open so S05 never blocks character view)
    B.box(2.6, 0.08, 0.14, timber, 0, 0.64, 1.82, 0.01);
    B.box(2.6, 0.08, 0.14, timber, 0, 2.48, 1.82, 0.01);
    B.box(0.08, 1.84, 0.14, timber, -1.26, 1.56, 1.82, 0.01);
    B.box(0.08, 1.84, 0.14, timber, 1.26, 1.56, 1.82, 0.01);

    gB.add(B.done(true));
  }

  const benchB = makeBench(BENCH_B.w, BENCH_B.d, BENCH_B.h);
  benchB.position.set(BENCH_B.at[0] - PLACES.shopNight.x, 0, BENCH_B.at[1]);
  gB.add(benchB);

  // Offset x by +0.07 so the 1/4-length chalk mark & copper rivets sit right at craftGripB's rivetX (-0.16)
  const pipeB = makeStovepipe(PIPE_B.len, PIPE_B.r, { horizontal: true, chalkMark: true, innerMesh: true });
  pipeB.position.set(PIPE_B.center[0] - PLACES.shopNight.x + 0.07, PIPE_B.center[1], PIPE_B.center[2]);
  gB.add(pipeB);

  const brazierB = makeBrazier(BRAZIER_B.h, BRAZIER_B.r);
  brazierB.g.position.set(BRAZIER_B.at[0] - PLACES.shopNight.x, 0, BRAZIER_B.at[1]);
  gB.add(brazierB.g);

  const brazierLightB = new THREE.PointLight("#ff9836", 11, 8, 1.5);
  brazierLightB.position.set(BRAZIER_B.at[0] - PLACES.shopNight.x, BRAZIER_B.h + 0.25, BRAZIER_B.at[1]);
  gB.add(brazierLightB);

  const shopLanternLightB = new THREE.PointLight("#ffd688", 8, 10, 1.4);
  shopLanternLightB.position.set(-0.6, 2.65, 0.2);
  gB.add(shopLanternLightB);

  const moonFillB = new THREE.PointLight("#78adff", 6, 12, 1.4);
  moonFillB.position.set(0.6, 2.2, 1.3);
  gB.add(moonFillB);

  const signShopB = makeSign("NO ENTRY", { w: 1.05, h: 0.28, bg: "#233658", fg: "#ffd868", border: "#e8543a" });
  signShopB.position.set(1.62, 1.75, 1.98);
  gB.add(signShopB);

  const signQuarterB = makeSign("1/4 LENGTH", { w: 1.15, h: 0.30, bg: "#243652", fg: "#fff3d0", border: "#d97a34" });
  signQuarterB.position.set(-1.35, 1.65, -1.95);
  signQuarterB.rotation.y = 0.25;
  gB.add(signQuarterB);

  // Lighthouse visible directly through the back shop window
  const lighthouseB = makeLighthouse(11.5);
  lighthouseB.position.set(0.4, -2.2, -13.0);
  gB.add(lighthouseB);
  const beaconBeamB = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 7.5, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#ffe79a",
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    })
  );
  beaconBeamB.position.set(0.4, 11.2, -13.0);
  beaconBeamB.rotation.z = Math.PI / 2;
  beaconBeamB.userData.noInk = true;
  gB.add(beaconBeamB);

  // Hammer impact sparks on brazier/pipe
  const hammerSparksB = new THREE.Group();
  hammerSparksB.position.set(PIPE_B.center[0] - PLACES.shopNight.x - 0.16, PIPE_B.center[1] + PIPE_B.r + 0.02, PIPE_B.center[2]);
  hammerSparksB.visible = false;
  const sparkMat = new THREE.MeshBasicMaterial({ color: "#ffe170", toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.008, 0.008), sparkMat);
    sp.userData = { a: (i / 10) * Math.PI * 2, sp: 0.7 + (i % 3) * 0.4 };
    sp.userData.noInk = true;
    hammerSparksB.add(sp);
  }
  gB.add(hammerSparksB);

  // Handheld workshop tools (synced 1:1 to tinker handRWorld!)
  const caliperB = makeCaliper();
  const chalkB = makeChalk();
  const hammerB = makeRivetingHammer();
  const matchB = makeMatch();
  gB.add(caliperB, chalkB, hammerB, matchB.g);

  // =========================================================================
  // PLACE C (x = 400): MISTY DAWN PIER + SHATTERING LANTERNS (S07-S14 & S19)
  // =========================================================================
  const gC = placeGroups.dawnPier;
  {
    const cobble = paintedStone({ base: "#7e8a9c", metres: 3.4, cracks: 2.2, seed: 31 });
    const plank = paintedWood({ base: "#9e6838", metres: 2.6, box: true, width: 0.22, len: 0, nails: true });
    const beam = paintedWood({ base: "#694124", metres: 1.5, box: true, width: 0.14, len: 0, nails: true });
    const B = new Builder();

    B.box(11.0, 0.85, 8.6, cobble, 0, -0.425, -1.7, 0.03);
    B.box(8.8, 0.14, 4.6, plank, 0, -0.07, 1.0, 0.015);
    for (const px of [-3.2, -0.2, 2.8]) B.cyl(0.16, 2.4, beam, px, -0.75, 3.25, [0, 0, 0], 12);
    B.cyl(0.11, 0.65, beam, -2.5, 0.32, 1.95, [0, 0, 0], 10);
    B.cyl(0.11, 0.65, beam, 2.5, 0.32, 1.95, [0, 0, 0], 10);

    gC.add(B.done(true));
    gC.add(new Ropes().rope([-2.5, 0.56, 1.95], [2.5, 0.56, 1.95], { sag: 0.15, r: 0.022 }).mesh(ropeMat("#c8a268")));
  }

  const bleacherC = makeBleacher(2.6, BLEACHER_C.seatY, BLEACHER_C.backZ - BLEACHER_C.z);
  bleacherC.position.set(MERCHANT_C[0] - PLACES.dawnPier.x, 0, BLEACHER_C.z);
  gC.add(bleacherC);

  const hornC = makeFoghorn();
  hornC.g.position.set(HORN_C.at[0] - PLACES.dawnPier.x, 0, HORN_C.at[1]);
  // Align iron lever handle grip (-0.26 left of pivot) directly onto HORN_C.leverBase
  hornC.lever.position.set(0.04, 0.90, -0.04);
  gC.add(hornC.g);
  contactShadow(gC, HORN_C.at[0] - PLACES.dawnPier.x, 0.008, HORN_C.at[1], 0.55, 0.36, 0.45);

  const standC = makePipeStand(PIPE_C.standH, PIPE_C.legsH, PIPE_C.r);
  standC.position.set(PIPE_C.at[0] - PLACES.dawnPier.x, 0, PIPE_C.at[1]);
  gC.add(standC);
  contactShadow(gC, PIPE_C.at[0] - PLACES.dawnPier.x, 0.008, PIPE_C.at[1], 0.34, 0.30, 0.42);

  const pipeC = makeStovepipe(PIPE_C.pipeH, PIPE_C.r, { chalkMark: true, innerMesh: true });
  pipeC.position.set(PIPE_C.at[0] - PLACES.dawnPier.x, PIPE_C.pipeBaseY, PIPE_C.at[1]);
  gC.add(pipeC);

  const torchC = makePitchTorch();
  gC.add(torchC.g);

  const torchLightC = new THREE.PointLight("#ff9836", 10, 8, 1.5);
  gC.add(torchLightC);

  // Subtle thin curling smoke above Pipe C in S10 ("thin smoke curls upward, and nothing happens")
  const smokeGroupC = new THREE.Group();
  smokeGroupC.position.set(PIPE_C.at[0] - PLACES.dawnPier.x, PIPE_C.pipeBaseY + PIPE_C.pipeH + 0.05, PIPE_C.at[1]);
  const smokePuffsC: THREE.Mesh[] = [];
  const smokeMatC = new THREE.MeshBasicMaterial({
    color: "#e6ecf4",
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    toneMapped: false,
  });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), smokeMatC);
    p.userData.noInk = true;
    smokeGroupC.add(p);
    smokePuffsC.push(p);
  }
  gC.add(smokeGroupC);

  // 4 pier glass lanterns that hum in S13 and shatter in S19!
  const lanternsC: ReturnType<typeof makeGlassLantern>[] = [];
  for (const [lx, lz] of [
    [-1.72, -1.08],
    [-0.68, -1.24],
    [0.64, -1.24],
    [1.62, -1.08],
  ] as [number, number][]) {
    const lan = makeGlassLantern(1.92);
    lan.g.position.set(lx, 0, lz);
    gC.add(lan.g);
    lanternsC.push(lan);
  }

  const signFinalsC = makeSign("DAWN FINALS", { w: 1.55, h: 0.36, bg: "#1f3758", fg: "#fff0c2", border: "#ef8636" });
  signFinalsC.position.set(0.02, 2.32, -2.55);
  gC.add(signFinalsC);

  const lighthouseC = makeLighthouse(11.5);
  lighthouseC.position.set(-8.5, -0.4, -22.0);
  gC.add(lighthouseC);

  // S19 Climax blast effects: shockwave ring + Smith's blown-off tricorn cap + bouncing cobbles
  const shockRingC = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.06, 12, 36),
    new THREE.MeshBasicMaterial({ color: "#ffe396", transparent: true, opacity: 0.85, toneMapped: false })
  );
  shockRingC.position.set(PIPE_C.at[0] - PLACES.dawnPier.x, PIPE_C.pipeBaseY + PIPE_C.pipeH * 0.5, PIPE_C.at[1]);
  shockRingC.visible = false;
  shockRingC.userData.noInk = true;
  gC.add(shockRingC);

  const blastLightC = new THREE.PointLight("#ffb648", 0, 18, 1.2);
  blastLightC.position.set(PIPE_C.at[0] - PLACES.dawnPier.x, PIPE_C.pipeBaseY + 0.6, PIPE_C.at[1]);
  gC.add(blastLightC);

  const flyingCapC = new THREE.Group();
  {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.30, 0.04, 3),
      flatPaint("#15264A", 0.7)
    );
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 12), flatPaint("#15264A", 0.7));
    crown.position.y = 0.07;
    const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.015, 6, 3), paintedMetal("#F2BA2E"));
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.y = 0.02;
    flyingCapC.add(brim, crown, goldTrim);
  }
  flyingCapC.visible = false;
  gC.add(flyingCapC);

  const cobbleChunksC: THREE.Mesh[] = [];
  const chunkMat = paintedStone({ base: "#7c8899", metres: 1.0, cracks: 1, seed: 44 });
  for (let i = 0; i < 8; i++) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), chunkMat);
    ch.position.set(PIPE_C.at[0] - PLACES.dawnPier.x + Math.cos(i * 0.8) * 0.45, 0.03, PIPE_C.at[1] + Math.sin(i * 0.8) * 0.45);
    ch.userData = { a: i * 0.785, baseX: ch.position.x, baseZ: ch.position.z };
    gC.add(ch);
    cobbleChunksC.push(ch);
  }

  // =========================================================================
  // PLACE D (x = 600): X-RAY CUTAWAY THERMOACOUSTIC DIAGRAM (S15-S18)
  // =========================================================================
  const gD = placeGroups.xray;
  const xrayPipeH = 2.40;
  const xrayPipeR = 0.42;
  const xrayBaseY = 0.40;
  const xrayMeshY = xrayBaseY + xrayPipeH * 0.25; // 1.00 m ("1/4 height")

  {
    const shellM = paintedMetal("#566b96", { rough: 0.34, metal: 0.68 });
    const innerM = flatPaint("#213058", 0.85);
    innerM.side = THREE.BackSide;

    // Back 210-degree cutaway cylinder so camera sees cleanly inside
    const outerCut = new THREE.Mesh(
      new THREE.CylinderGeometry(xrayPipeR, xrayPipeR, xrayPipeH, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16),
      shellM
    );
    outerCut.position.set(0, xrayBaseY + xrayPipeH / 2, 0);
    gD.add(outerCut);

    const innerCut = new THREE.Mesh(
      new THREE.CylinderGeometry(xrayPipeR * 0.94, xrayPipeR * 0.94, xrayPipeH, 28, 1, true, Math.PI * 0.42, Math.PI * 1.16),
      innerM
    );
    innerCut.position.set(0, xrayBaseY + xrayPipeH / 2, 0);
    gD.add(innerCut);

    const B = new Builder();
    const brassM = paintedMetal("#e8b842", { rough: 0.28, metal: 0.75 });
    B.box(1.5, 0.12, 1.1, flatPaint("#202a46", 0.8), 0, 0.06, 0, 0.02);
    for (const sx of [-0.46, 0.46]) B.cyl(0.025, 0.42, brassM, sx, 0.24, 0);
    B.put(new THREE.TorusGeometry(xrayPipeR, 0.018, 10, 32, Math.PI * 1.16), brassM, [0, xrayBaseY, 0], [Math.PI / 2, 0, -Math.PI * 0.42]);
    B.put(new THREE.TorusGeometry(xrayPipeR, 0.018, 10, 32, Math.PI * 1.16), brassM, [0, xrayBaseY + xrayPipeH, 0], [Math.PI / 2, 0, -Math.PI * 0.42]);
    gD.add(B.done(true));

    const signMeshD = makeSign("1/4 HEIGHT MESH", { w: 1.18, h: 0.28, bg: "#1b2747", fg: "#ffdf8c", border: "#ff7722" });
    signMeshD.position.set(-0.98, xrayMeshY, 0.10);
    gD.add(signMeshD);
  }

  // Glowing hot wire mesh disc at quarter height
  const xrayGridMat = new THREE.MeshStandardMaterial({
    color: "#ff8c3a",
    emissive: "#ff5e18",
    emissiveIntensity: 2.4,
    roughness: 0.35,
    metalness: 0.5,
    wireframe: true,
  });
  const xrayGrid = new THREE.Mesh(new THREE.CylinderGeometry(xrayPipeR * 0.91, xrayPipeR * 0.91, 0.03, 18), xrayGridMat);
  xrayGrid.position.set(0, xrayMeshY, 0);
  gD.add(xrayGrid);

  // Rising cool air arrows
  const coolArrowsD: THREE.Group[] = [];
  const coolMat = new THREE.MeshBasicMaterial({ color: "#68d8ff", transparent: true, opacity: 0.85, toneMapped: false });
  for (let i = 0; i < 6; i++) {
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8), coolMat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 10), coolMat);
    tip.position.y = 0.095;
    ag.add(shaft, tip);
    ag.userData.noInk = true;
    gD.add(ag);
    coolArrowsD.push(ag);
  }

  // Expanding warm air pockets right at 1/4 height
  const warmPocketsD: THREE.Mesh[] = [];
  const warmPocketMat = new THREE.MeshBasicMaterial({
    color: "#ff9b38",
    transparent: true,
    opacity: 0.72,
    toneMapped: false,
  });
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), warmPocketMat);
    sp.position.set((i - 1.5) * 0.14, xrayMeshY + 0.06, 0.08);
    sp.userData.noInk = true;
    gD.add(sp);
    warmPocketsD.push(sp);
  }

  const xrayCoolLight = new THREE.PointLight("#5ee2ff", 11, 7, 1.3);
  xrayCoolLight.position.set(0, 0.55, 0.95);
  const xrayHeatLight = new THREE.PointLight("#ff9836", 15, 7, 1.3);
  xrayHeatLight.position.set(0, xrayMeshY + 0.15, 0.85);
  const xrayFrontFill = new THREE.PointLight("#dceaff", 8, 9, 1.2);
  xrayFrontFill.position.set(0.35, 2.0, 2.2);
  gD.add(xrayCoolLight, xrayHeatLight, xrayFrontFill);

  // Standing-wave pressure rings inside X-ray pipe
  const waveRingsD: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: "#ffdd6b",
      transparent: true,
      opacity: 0.55,
      toneMapped: false,
    });
    const rm = new THREE.Mesh(new THREE.TorusGeometry(xrayPipeR * 0.78, 0.028, 10, 32), rMat);
    rm.rotation.x = Math.PI / 2;
    rm.position.set(0, xrayBaseY + ((i + 0.5) / 12) * xrayPipeH, 0);
    rm.userData.noInk = true;
    gD.add(rm);
    waveRingsD.push(rm);
  }

  // Miniature playground swing metaphor beside the X-ray pipe
  const swingGroupD = new THREE.Group();
  swingGroupD.position.set(1.12, 0.52, -0.05);
  {
    const frameM = paintedWood({ base: "#a66c38", metres: 0.8, box: true, width: 0.08, len: 0 });
    const ropeM = paintedMetal("#e8d6b2", { rough: 0.7, metal: 0.1 });
    const seatM = flatPaint("#f2b434", 0.55);
    const SB = new Builder();
    SB.box(0.84, 0.06, 0.06, frameM, 0, 1.10, 0, 0.01);
    SB.cyl(0.025, 1.15, frameM, -0.36, 0.56, 0.14, [-0.14, 0, 0]);
    SB.cyl(0.025, 1.15, frameM, -0.36, 0.56, -0.14, [0.14, 0, 0]);
    SB.cyl(0.025, 1.15, frameM, 0.36, 0.56, 0.14, [-0.14, 0, 0]);
    SB.cyl(0.025, 1.15, frameM, 0.36, 0.56, -0.14, [0.14, 0, 0]);
    swingGroupD.add(SB.done(true));

    const pivot = new THREE.Group();
    pivot.position.set(0, 1.08, 0);
    const PB = new Builder();
    PB.cyl(0.010, 0.72, ropeM, -0.16, -0.36, 0);
    PB.cyl(0.010, 0.72, ropeM, 0.16, -0.36, 0);
    PB.box(0.38, 0.035, 0.16, seatM, 0, -0.73, 0, 0.008);
    pivot.add(PB.done(true));
    swingGroupD.add(pivot);
    swingGroupD.userData.pivot = pivot;
  }
  gD.add(swingGroupD);

  // Add subtle WinkLore ink outlines to opaque set pieces once after build
  inkOutline(placeGroups.pierDay, { width: 0.015, min: 1.6, max: 4.5 });
  inkOutline(placeGroups.shopNight, { width: 0.014, min: 1.4, max: 4.0 });
  inkOutline(placeGroups.dawnPier, { width: 0.015, min: 1.6, max: 4.5 });

  // Characters container (world space, scaled by D_SCALE)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  const upAxis = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();
  const tmpHandR = new THREE.Vector3();
  const tmpHandL = new THREE.Vector3();

  const findChar = (id: string) =>
    chars.children.find((c) => c.userData.actorId === id) as THREE.Group | undefined;

  const jointWorld = (charGroup: THREE.Group, key: "handR" | "handL", out: THREE.Vector3) => {
    const jt = charGroup.userData.joints as Joints | undefined;
    if (!jt) return false;
    chars.updateMatrixWorld(true);
    out.copy(jt[key]);
    chars.localToWorld(out);
    return true;
  };

  const syncTools = (F: number) => {
    const place = activePlace(F);

    // 1) Place A & S20 Loop Wire Sieve
    const showLoopSmith = F >= BEATS.s20Loop;
    const activeHolderA = showLoopSmith ? findChar("smith_soot") : findChar("tinker");
    const holdingSieveA = (place === "pierDay" && F < BEATS.s02Context) || showLoopSmith;
    if (holdingSieveA && activeHolderA && jointWorld(activeHolderA, "handR", tmpHandR)) {
      wireSieveA.visible = true;
      wireSieveA.position.copy(tmpHandR);
      const sg = sieveGripA(F);
      tmpDir.set(sg.sieveTip[0] - tmpHandR.x, sg.sieveTip[1] - tmpHandR.y, sg.sieveTip[2] - tmpHandR.z);
      if (tmpDir.lengthSq() > 1e-6) {
        tmpDir.normalize();
        // Sieve mesh extends along local -Y, so align local -Y toward sieveTip
        wireSieveA.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), tmpDir);
      }
    } else if (place === "pierDay" && F >= BEATS.s02Context && F < BEATS.s05Night) {
      // S02-S04: Sieve is already jammed inside Pipe A (innerMesh visible); hide handheld sieve
      wireSieveA.visible = false;
    } else {
      wireSieveA.visible = false;
    }

    // 2) Place B Workshop Tools (caliper, chalk, hammer, match)
    const tinkerB = findChar("tinker");
    if (place === "shopNight" && tinkerB && jointWorld(tinkerB, "handR", tmpHandR)) {
      const localHandR = tmpHandR.clone();
      localHandR.x -= PLACES.shopNight.x;
      const cg = craftGripB(F);
      caliperB.visible = cg.mode === "caliper";
      chalkB.visible = cg.mode === "chalk";
      hammerB.visible = cg.mode === "hammer";
      matchB.g.visible = cg.mode === "match";

      if (cg.mode === "caliper") {
        caliperB.position.copy(localHandR);
        caliperB.rotation.set(0.25, 0.2, 0.1 * Math.sin(F * 0.14));
      } else if (cg.mode === "chalk") {
        chalkB.position.copy(localHandR);
        chalkB.rotation.set(0.35, 0.1, 2.35);
      } else if (cg.mode === "hammer") {
        hammerB.position.copy(localHandR);
        const swingAngle = mix(2.25, Math.PI, ramp(F, 534, 540));
        hammerB.rotation.set(0.18, 0.1, swingAngle);
      } else if (cg.mode === "match") {
        matchB.g.position.copy(localHandR);
        const lit = F >= BEATS.matchStrike ? 1 : 0;
        matchB.flame.visible = lit > 0;
        if (lit) {
          const pulse = 1 + 0.18 * Math.sin(F * 0.55);
          matchB.flame.scale.setScalar(0.16 * pulse);
        }
        tmpDir
          .set(BRAZIER_B.at[0] - PLACES.shopNight.x - localHandR.x, BRAZIER_B.h - localHandR.y, BRAZIER_B.at[1] - localHandR.z)
          .normalize();
        matchB.g.quaternion.setFromUnitVectors(upAxis, tmpDir);
      }
    } else {
      caliperB.visible = false;
      chalkB.visible = false;
      hammerB.visible = false;
      matchB.g.visible = false;
    }

    // 3) Place C Bellows Lever + Tinker Pitch Torch
    const smithC = findChar("smith");
    const pumping = place === "dawnPier" && F >= BEATS.s08Pump && F < BEATS.s09Torch;
    if (pumping && smithC && jointWorld(smithC, "handL", tmpHandL)) {
      const targetY = tmpHandL.y;
      const dy = targetY - 0.90;
      hornC.lever.rotation.z = Math.asin(clamp(-dy / 0.26, -0.85, 0.85));
      hornC.bellows.scale.y = 1 + 0.22 * (dy / 0.09);
    } else {
      hornC.lever.rotation.z = 0;
      hornC.bellows.scale.y = 1;
    }

    const tinkerC = findChar("tinker");
    if (place === "dawnPier" && F >= BEATS.s09Torch && F < BEATS.s19Climax && tinkerC && jointWorld(tinkerC, "handR", tmpHandR)) {
      torchC.g.visible = true;
      const localHand = tmpHandR.clone();
      localHand.x -= PLACES.dawnPier.x;
      torchC.g.position.copy(localHand);
      const tg = torchGripC(F);
      tmpDir.set(
        tg.flameTip[0] - PLACES.dawnPier.x - localHand.x,
        tg.flameTip[1] - localHand.y,
        tg.flameTip[2] - localHand.z
      );
      if (tmpDir.lengthSq() > 1e-6) {
        tmpDir.normalize();
        torchC.g.quaternion.setFromUnitVectors(upAxis, tmpDir);
      }
      const flamePulse = 1 + 0.16 * Math.sin(F * 0.45);
      torchC.flame.scale.set(flamePulse, flamePulse * (1 + 0.25 * (1 - tg.yanked)), flamePulse);
      torchLightC.position.set(
        tg.flameTip[0] - PLACES.dawnPier.x,
        tg.flameTip[1] + 0.08,
        tg.flameTip[2]
      );
      torchLightC.intensity = 9.5 + 1.5 * Math.sin(F * 0.4);
    } else {
      torchC.g.visible = false;
      torchLightC.intensity = 0;
    }
  };

  return {
    root,
    L,
    sea,
    chars,
    syncTools,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = 3 + F / 30;
      const place = activePlace(F);

      // Smooth light preset blending on transitions
      let a: PlaceKey = place;
      let b: PlaceKey = place;
      let k = 0;
      if (F >= BEATS.s05Night - 3 && F < BEATS.s05Night) {
        a = "pierDay";
        b = "shopNight";
        k = (F - (BEATS.s05Night - 3)) / 3;
      } else if (F >= BEATS.s07Dawn - 3 && F < BEATS.s07Dawn) {
        a = "shopNight";
        b = "dawnPier";
        k = (F - (BEATS.s07Dawn - 3)) / 3;
      }

      // S19 orange-amber acoustic thunder flash right at bigBlast
      const blastEnv = F >= BEATS.bigBlast && F < BEATS.bigBlast + 14 ? 1 - (F - BEATS.bigBlast) / 14 : 0;
      const e = L.blend(a, b, k, blastEnv);
      gl.toneMappingExposure = e.expo;

      L.light.fit(cam, 24, 14);
      scene.userData.camera = cam;

      // Toggle sea visibility cleanly (hidden inside X-ray cutaway void)
      sea.mesh.visible = place !== "xray";
      if (sea.mesh.visible) {
        sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      }

      // Animate flags & ropes
      ropeTime.value = t;
      for (const c of cloths) c.update(t, e.sun, e.sunCol, cam);

      // Ink color per lighting preset
      INK.color.set(place === "shopNight" || place === "xray" ? "#0d1226" : "#24120a");

      // Place A animations: Gold bar slam bounce
      if (place === "pierDay") {
        const bounce = F >= BEATS.goldSlam - 1 && F <= BEATS.goldSlam + 8
          ? Math.abs(Math.sin((F - BEATS.goldSlam) * 0.7)) * 0.05
          : 0;
        crateA.bars.position.y = CRATE_A.h + bounce;
      }

      // Place B animations: flickering brazier, hammer sparks, rotating lighthouse beam
      if (place === "shopNight") {
        brazierLightB.intensity = 10 + 1.8 * Math.sin(F * 0.35);
        brazierB.glow.scale.setScalar(0.74 + 0.10 * Math.sin(F * 0.42));
        beaconBeamB.rotation.y = F * 0.03;

        const spAge = F - BEATS.hammerHit;
        if (spAge >= 0 && spAge < 12) {
          hammerSparksB.visible = true;
          const u = spAge / 12;
          hammerSparksB.children.forEach((c) => {
            const { a: ang, sp } = c.userData as { a: number; sp: number };
            c.position.set(Math.cos(ang) * u * 0.32 * sp, u * (0.28 - 0.38 * u) * sp, Math.sin(ang) * u * 0.25 * sp);
            c.scale.setScalar(1 - u * 0.7);
          });
        } else {
          hammerSparksB.visible = false;
        }
      }

      // Place C animations: smoke, humming lanterns, S19 blast + shatter + horn skyward
      if (place === "dawnPier") {
        const smokeActive = F >= 815 && F <= 935;
        smokeGroupC.visible = smokeActive;
        if (smokeActive) {
          smokePuffsC.forEach((p, idx) => {
            const ph = ((F * 0.032 + idx / 6) % 1 + 1) % 1;
            p.position.set(Math.sin(ph * 6 + idx) * 0.06, ph * 0.85, Math.cos(ph * 5 + idx) * 0.05);
            p.scale.setScalar(0.55 + ph * 1.15);
          });
        }

        const humming = F >= BEATS.s13Lanterns && F < BEATS.lanternShatter;
        const shattered = F >= BEATS.lanternShatter;
        lanternsC.forEach((lan, idx) => {
          lan.whole.visible = !shattered;
          lan.shards.visible = shattered;
          if (!shattered) {
            const vib = humming ? Math.sin(F * 1.8 + idx * 1.3) * 0.014 : 0;
            lan.whole.position.x = 0.22 + vib;
            const glow = humming ? 0.52 + 0.22 * Math.sin(F * 0.9 + idx) : 0.42;
            lan.halo.scale.setScalar(glow);
          } else {
            const shT = (F - BEATS.lanternShatter) / 30;
            lan.halo.scale.setScalar(0.01);
            lan.shards.children.forEach((sm) => {
              const d = sm.userData as { vx: number; vy: number; vz: number; rx: number; ry: number };
              sm.position.set(d.vx * shT, d.vy * shT - 4.2 * shT * shT, d.vz * shT);
              sm.rotation.set(d.rx * shT * 5, d.ry * shT * 5, 0);
            });
          }
        });

        // S19 Big Exaggeration: Shockwave ring, Smith's blown-off hat, cracked cobbles, skyward horn
        const blastAge = F >= BEATS.bigBlast ? (F - BEATS.bigBlast) / 30 : -1;
        if (blastAge >= 0 && blastAge < 1.2) {
          shockRingC.visible = true;
          shockRingC.scale.setScalar(0.35 + blastAge * 5.2);
          (shockRingC.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 - blastAge * 0.85);
        } else {
          shockRingC.visible = false;
        }
        blastLightC.intensity = blastEnv * 22;

        if (F >= BEATS.bigBlast + 3 && F < BEATS.s20Loop) {
          const capT = (F - (BEATS.bigBlast + 3)) / 30;
          flyingCapC.visible = true;
          flyingCapC.position.set(SMITH_C_LOCAL_X - capT * 0.9, 1.95 + capT * 5.2 - 1.5 * capT * capT, 0.02 - capT * 0.4);
          flyingCapC.rotation.set(capT * 6.0, capT * 4.5, capT * 5.2);
        } else {
          flyingCapC.visible = false;
        }

        const cobbleJolt = F >= BEATS.bigBlast ? clamp((F - BEATS.bigBlast) / 8) : 0;
        cobbleChunksC.forEach((ch) => {
          const { a: ang, baseX, baseZ } = ch.userData as { a: number; baseX: number; baseZ: number };
          ch.position.set(baseX + Math.cos(ang) * 0.14 * cobbleJolt, 0.03 + 0.05 * cobbleJolt, baseZ + Math.sin(ang) * 0.14 * cobbleJolt);
          ch.rotation.set(0.28 * cobbleJolt * Math.sin(ang), 0, 0.28 * cobbleJolt * Math.cos(ang));
        });

        if (F >= BEATS.hornSkyward && F < BEATS.s20Loop) {
          const ht = (F - BEATS.hornSkyward) / 30;
          hornC.g.position.set(HORN_C.at[0] - PLACES.dawnPier.x - ht * 1.1, ht * 13.5, HORN_C.at[1] - ht * 0.8);
          hornC.g.rotation.set(ht * 2.8, 0.08 + ht * 3.2, -ht * 2.4);
        } else {
          hornC.g.position.set(HORN_C.at[0] - PLACES.dawnPier.x, 0, HORN_C.at[1]);
          hornC.g.rotation.set(0, 0.08, 0);
        }
      }

      // Place D animations: X-ray thermoacoustic physics & playground swing
      if (place === "xray") {
        const xrayF = F - BEATS.s15Xray;
        const cycle = (xrayF / 18) * Math.PI * 2;
        const swell = 0.5 + 0.5 * Math.sin(cycle);
        const escalate = ramp(F, BEATS.s17Swing, BEATS.s19Climax);

        xrayGridMat.emissiveIntensity = 2.0 + 1.2 * Math.sin(F * 0.25) + 1.4 * escalate;

        coolArrowsD.forEach((ag, i) => {
          const ph = ((F * 0.04 + i / 6) % 1 + 1) % 1;
          ag.position.set(((i % 3) - 1) * 0.14, xrayBaseY - 0.15 + ph * 1.35, 0.12);
        });

        warmPocketsD.forEach((sp, i) => {
          const sc = 0.72 + (0.65 + 0.45 * escalate) * Math.max(0, Math.sin(cycle + i * 0.25));
          sp.scale.setScalar(sc);
        });

        waveRingsD.forEach((rm, i) => {
          const u = (i + 0.5) / 12;
          const standingEnv = Math.sin(u * Math.PI); // 0 at open ends, peak in middle
          const pulse = 1 + standingEnv * (0.28 + 0.32 * escalate) * Math.sin(cycle);
          rm.scale.setScalar(pulse);
          const mat = rm.material as THREE.MeshBasicMaterial;
          mat.color.set(escalate > 0.5 ? "#ffae32" : "#ffdf6e");
          mat.opacity = 0.35 + 0.55 * standingEnv * swell;
        });

        // Playground swing synced cleanly in phase with acoustic cycle
        const swingPivot = swingGroupD.userData.pivot as THREE.Group;
        swingPivot.rotation.x = 0.62 * Math.sin(cycle) * (0.55 + 0.45 * escalate);
      }

      const lamps: PointLamp[] =
        place === "shopNight"
          ? [{ pos: [BRAZIER_B.at[0], BRAZIER_B.h + 0.2, BRAZIER_B.at[1]], color: "#ff9b3a", strength: 1.15, reach: 3.8 }]
          : place === "dawnPier" && F >= BEATS.s09Torch
          ? [{ pos: torchGripC(F).flameTip, color: "#ff9c3c", strength: 1.0, reach: 3.4 }]
          : [];

      return { ...e, lamps, night: place === "shopNight" || place === "xray" ? 1 : 0 };
    },
    siteLight: (
      group: THREE.Object3D,
      e: { character: { color: string; ambient: string }; lamps: PointLamp[] },
      _F: number
    ) => {
      const lamps: Lamp[] = e.lamps.map((l) => {
        const p = group.worldToLocal(new THREE.Vector3(...l.pos));
        return {
          pos: [p.x, p.y, p.z],
          color: l.color,
          strength: l.strength,
          reach: l.reach / D_SCALE,
        };
      });
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};

const SMITH_C_LOCAL_X = -1.46; // SMITH_C[0] (398.54) - PLACES.dawnPier.x (400)
