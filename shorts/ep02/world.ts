// ep02 · WORLD: four complete painted 3D sets at 200 m offsets (Waterfall Gorge Day, Moonlit Cliff Works, Dawn Smelter Terrace, X-Ray Cutaway).
import * as THREE from "three";
import { staticFile } from "remotion";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood, paintedMetal, paintedStone, flatPaint } from "../../kit/painted_wood";
import { cloth, sailDrawing, type Cloth } from "../../kit/cloth";
import { Ropes, ropeMat } from "../../kit/rope";
import { inkOutline } from "../../kit/ink";
import { contactShadow } from "../../kit/light";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights } from "./lights";
import {
  BARREL_B, BARREL_C, BEATS, BELLOWS_A, BELLOWS_C, D_SCALE, GOLD_A, KILN_A, KILN_B, LOG_A, LOG_C,
  PLACE_X, POS_A, POS_B, POS_C, SLUICE_C, placeAt, type PlaceId,
} from "./layout";
import {
  makeCutawayTrompe, makeFlyingTricorn, makeGiantBellows, makeGoldCrate, makeHollowLog, makeSign,
  makeSluiceGate, makeStoneKiln, makeWaterfall, makeWindBarrel, type CutawayTrompeRig,
} from "./props";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

/** Simple painted canyon swallow (2 flapping V-wings) for living sky life */
function makeSwallow(color = "#1f304a"): { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh } {
  const group = new THREE.Group();
  const mat = flatPaint(color);
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.30, 6), mat);
  body.rotation.x = Math.PI / 2;
  group.add(body);
  const wingGeo = new THREE.BoxGeometry(0.32, 0.02, 0.11);
  const wingL = new THREE.Mesh(wingGeo, mat);
  wingL.position.x = -0.16;
  const wingR = new THREE.Mesh(wingGeo, mat);
  wingR.position.x = 0.16;
  group.add(wingL, wingR);
  return { group, wingL, wingR };
}

/** Stylized painted alpine pine tree (grounded y = 0) */
function makePineTree(h = 4.2, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, h * 0.38, 8),
    paintedWood({ base: "#684229", width: 0.12, grain: 0.5, seed })
  );
  trunk.position.y = h * 0.19;
  trunk.castShadow = true;
  g.add(trunk);
  const foliage = flatPaint(seed % 2 === 0 ? "#24664d" : "#2d7858");
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry((1.05 - i * 0.22) * (h / 4.2), h * 0.36, 9), foliage);
    cone.position.y = h * (0.42 + i * 0.22);
    cone.castShadow = true;
    g.add(cone);
    inkOutline(cone, { width: 1.4 });
  }
  return g;
}

export type World = {
  chars: THREE.Group;
  load: () => Promise<void>;
  update: (F: number, cam: THREE.PerspectiveCamera) => ReturnType<ReturnType<typeof mountLights>["apply"]>;
  siteLight: (root: THREE.Object3D, e: ReturnType<ReturnType<typeof mountLights>["apply"]>, F: number) => void;
};

export function mountWorld(scene: THREE.Scene, gl: THREE.WebGLRenderer): World {
  texBase(staticFile("tex/"));
  const lights = mountLights(scene, gl);

  // Character anchor group (positioned at active place X, scaled by D_SCALE)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const woodMat = paintedWood({ base: "#7e5132", width: 0.16, grain: 0.5, seed: 12 });
  const rockDay = paintedStone({ base: "#7e7874", metres: 2.6, cracks: 0.48, seed: 3 });
  const rockNight = paintedStone({ base: "#3a4562", metres: 2.4, cracks: 0.45, seed: 9 });
  const rockDawn = paintedStone({ base: "#8b7b72", metres: 2.5, cracks: 0.42, seed: 19 });

  // ==========================================================================
  // PLACE A (x = 0): WATERFALL GORGE DAY (f0..f598 & Loop f2559..f2728)
  // ==========================================================================
  const placeA = new THREE.Group();
  placeA.position.x = PLACE_X.gorgeDay;
  scene.add(placeA);

  // Natural rocky gorge terrace floor + distant valley floor (no indoor box walls!)
  const floorA = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 1.2, 24), paintedStone({ base: "#8e8476", metres: 2.8, cracks: 0.38, seed: 21 }));
  floorA.position.y = -0.6;
  floorA.receiveShadow = true;
  placeA.add(floorA);

  // Towering canyon rock cliff behind waterfall & flanking pine-topped boulders
  const cliffBackA = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 4.5), rockDay);
  cliffBackA.position.set(0.5, 6.2, -5.8);
  cliffBackA.receiveShadow = true;
  placeA.add(cliffBackA);
  for (const [cx, cy, cz, sx, sy, sz] of [
    [-7.5, 4.2, -2.5, 4.6, 8.8, 4.2],
    [8.2, 4.6, -2.2, 5.0, 9.4, 4.4],
    [-4.8, 1.4, -3.4, 2.8, 3.0, 2.2],
    [5.2, 1.6, -3.2, 3.2, 3.4, 2.4],
  ]) {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockDay);
    boulder.position.set(cx, cy, cz);
    boulder.scale.set(sx * 0.55, sy * 0.55, sz * 0.55);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    placeA.add(boulder);
  }
  for (const [tx, tz, th, s] of [[-5.6, -2.0, 4.8, 1], [-4.2, -4.2, 5.4, 2], [5.8, -2.6, 5.2, 3], [6.9, -1.0, 4.3, 4]]) {
    const pine = makePineTree(th, s);
    pine.position.set(tx, 0, tz);
    placeA.add(pine);
  }

  // Roaring foaming turquoise waterfall directly behind hollow log!
  const wfA = makeWaterfall(4.0, 10.2, false);
  wfA.group.position.set(0.15, 0, -3.45);
  placeA.add(wfA.group);

  // Cedar timber scaffold bracing the 4 m vertical hollow log
  for (const [px, pz] of [[-0.85, -0.65], [0.85, -0.65], [0.85, 0.65]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.2, 0.16), woodMat);
    post.position.set(px, 2.1, pz);
    post.castShadow = true;
    placeA.add(post);
  }
  const crossBeamA = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.15, 0.18), woodMat);
  crossBeamA.position.set(0, 3.35, -0.65);
  placeA.add(crossBeamA);

  // Scaffold guy ropes via kit/rope.ts
  const ropesA = new Ropes()
    .rope(new THREE.Vector3(-0.85, 3.35, -0.65), new THREE.Vector3(-2.6, 0.1, -1.6), { sag: 0.18, r: 0.025 })
    .rope(new THREE.Vector3(0.85, 3.35, -0.65), new THREE.Vector3(2.5, 0.1, -1.7), { sag: 0.16, r: 0.025 })
    .mesh(ropeMat("#b89563"));
  placeA.add(ropesA);

  // Hero 4 m vertical hollow log with active wood auger + flying wood curls!
  const logA = makeHollowLog(LOG_A.radius, LOG_A.height, true);
  logA.group.position.set(LOG_A.at[0], 0, LOG_A.at[1]);
  placeA.add(logA.group);

  // Prize crate of 10 gleaming gold bars + bold English signs (`WATER WORKS`, `PRIZE: 10 GOLD`)
  const goldCrateA = makeGoldCrate();
  goldCrateA.position.set(GOLD_A.at[0], 0, GOLD_A.at[1]);
  goldCrateA.rotation.y = 0.35;
  placeA.add(goldCrateA);

  const signWaterWorks = makeSign("WATER WORKS", 1.55, 0.44, "#1a3b52", "#fff8de", "#44d2e8");
  signWaterWorks.position.set(0.0, 3.55, -0.52);
  placeA.add(signWaterWorks);

  const signPrize = makeSign("PRIZE: 10 GOLD", 1.38, 0.38, "#4a2414", "#ffe768", "#f7be38");
  signPrize.position.set(GOLD_A.at[0], 1.56, GOLD_A.at[1] - 0.18);
  signPrize.rotation.y = 0.35;
  placeA.add(signPrize);

  // Rival's giant leather bellows perched right side of gorge
  const bellowsA = makeGiantBellows();
  bellowsA.group.position.set(BELLOWS_A.at[0], 0, BELLOWS_A.at[1]);
  bellowsA.group.rotation.y = -0.35;
  placeA.add(bellowsA.group);

  // 2 living canyon swallows wheeling in Place A sky
  const swallowsA = [makeSwallow("#1b2e4a"), makeSwallow("#253d60")];
  swallowsA.forEach((s) => placeA.add(s.group));

  // Contact shadows under key props in Place A
  contactShadow(placeA, LOG_A.at[0], 0.012, LOG_A.at[1], 0.55, 0.55, 0.48);

  // ==========================================================================
  // PLACE B (x = 200): MOONLIT CLIFF WORKS NIGHT (f599..f879)
  // ==========================================================================
  const placeB = new THREE.Group();
  placeB.position.x = PLACE_X.cliffNight;
  scene.add(placeB);

  const floorB = new THREE.Mesh(new THREE.CylinderGeometry(14, 15, 1.0, 20), rockNight);
  floorB.position.y = -0.5;
  floorB.receiveShadow = true;
  placeB.add(floorB);

  const cliffBackB = new THREE.Mesh(new THREE.BoxGeometry(18, 12, 4.0), rockNight);
  cliffBackB.position.set(0, 5.4, -4.8);
  placeB.add(cliffBackB);

  // Silver moonlit waterfall behind works
  const wfB = makeWaterfall(3.4, 9.0, true);
  wfB.group.position.set(0.6, 0, -2.75);
  placeB.add(wfB.group);

  // Foreground cedar scaffold beams for SHOT-THROUGH-SOMETHING framing (S05!)
  const fgScaffold = new THREE.Group();
  for (const [bx, by, bz, sx, sy, sz, rz] of [
    [-2.05, 1.6, 2.35, 0.16, 3.6, 0.16, 0],
    [0.25, 1.6, 2.45, 0.16, 3.6, 0.16, 0],
    [-0.90, 2.55, 2.40, 2.8, 0.14, 0.14, 0.08],
    [-0.90, 0.52, 2.40, 2.8, 0.12, 0.12, -0.05],
  ]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), woodMat);
    beam.position.set(bx, by, bz);
    beam.rotation.z = rz;
    fgScaffold.add(beam);
  }
  placeB.add(fgScaffold);

  const signNoEntry = makeSign("NO ENTRY", 1.15, 0.36, "#4a1b1f", "#fff4dc", "#e85440");
  signNoEntry.position.set(-1.95, 2.05, 2.52);
  signNoEntry.rotation.y = 0.18;
  placeB.add(signNoEntry);

  // Open oak wind-barrel showing flat granite splash stone inside!
  const barrelB = makeWindBarrel(BARREL_B.radius, BARREL_B.height, true);
  barrelB.group.position.set(BARREL_B.at[0], 0, BARREL_B.at[1]);
  placeB.add(barrelB.group);

  // Horizontal hollow log section resting on sawhorses beside barrel
  const workLogB = makeHollowLog(0.28, 2.2, false);
  workLogB.group.rotation.z = Math.PI / 2;
  workLogB.group.position.set(1.25, 0.72, -0.55);
  placeB.add(workLogB.group);

  // Warm swaying brass camp lantern + glowing point light (warm/cool night key contrast!)
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(-0.55, 2.65, 0.55);
  const lanternChain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 6), paintedMetal("#2a303a", { rough: 0.5, metal: 0.7 }));
  lanternChain.position.y = -0.375;
  lanternPivot.add(lanternChain);
  const lanternGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#ffbd48", toneMapped: false })
  );
  lanternGlow.position.y = -0.82;
  lanternPivot.add(lanternGlow);
  const lanternLight = new THREE.PointLight("#ff9f38", 16, 12, 1.5);
  lanternLight.position.y = -0.82;
  lanternPivot.add(lanternLight);
  placeB.add(lanternPivot);

  // 4 orbiting night fireflies/moths around lantern
  const fireflies: THREE.Mesh[] = [];
  const ffMat = new THREE.MeshBasicMaterial({ color: "#ffe778", toneMapped: false });
  for (let i = 0; i < 4; i++) {
    const ff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), ffMat);
    placeB.add(ff);
    fireflies.push(ff);
  }

  // ==========================================================================
  // PLACE C (x = 400): DAWN SMELTER TERRACE (f880..f1633 & Climax f2250..f2558)
  // ==========================================================================
  const placeC = new THREE.Group();
  placeC.position.x = PLACE_X.terraceDawn;
  scene.add(placeC);

  const baseTerrace = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 1.2, 24), rockDawn);
  baseTerrace.position.y = -0.68;
  baseTerrace.receiveShadow = true;
  placeC.add(baseTerrace);

  // Pre-split breakable cliff terrace flagstones (crack & sink permanently on S19 "blasts"!)
  const flagstoneMat = paintedStone({ base: "#9a8c82", metres: 1.4, cracks: 0.52, seed: 42 });
  const flagstones: { mesh: THREE.Mesh; baseY: number; sink: number; tiltX: number; tiltZ: number }[] = [];
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.18), flagstoneMat);
      const bx = gx * 1.24;
      const bz = gz * 1.24;
      slab.position.set(bx, -0.07, bz);
      slab.receiveShadow = true;
      placeC.add(slab);
      const dist = Math.hypot(bx - KILN_A.at[0], bz - KILN_A.at[1]);
      const impact = clamp(1 - dist / 4.2);
      flagstones.push({
        mesh: slab,
        baseY: -0.07,
        sink: impact * (0.14 + ((Math.abs(gx * 7 + gz * 3) % 4) * 0.03)),
        tiltX: impact * (((gx + gz) % 2 === 0 ? 1 : -1) * 0.16),
        tiltZ: impact * (((gx * 2 - gz) % 2 === 0 ? 1 : -1) * 0.14),
      });
    }
  }

  // Natural cliff perimeter rocks & alpine trees behind terrace
  for (const [rx, ry, rz, sx, sy, sz] of [
    [-7.8, 3.8, -4.5, 5.2, 8.2, 4.4],
    [8.4, 4.2, -4.2, 5.6, 8.8, 4.6],
    [0.8, 3.4, -7.2, 14.0, 6.8, 3.6],
  ]) {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockDawn);
    r.position.set(rx, ry, rz);
    r.scale.set(sx * 0.5, sy * 0.5, sz * 0.5);
    placeC.add(r);
  }
  for (const [tx, tz, th, s] of [[-6.2, -3.5, 4.6, 5], [6.4, -3.8, 5.0, 6]]) {
    const pine = makePineTree(th, s);
    pine.position.set(tx, 0, tz);
    placeC.add(pine);
  }

  // Waterfall stream feeding carpenter's sluice gate on the left cliff
  const wfC = makeWaterfall(2.2, 7.5, false);
  wfC.group.position.set(-3.45, 0, -1.65);
  wfC.group.rotation.y = 0.45;
  placeC.add(wfC.group);

  // Carpenter's complete Catalan Trompe assembly: vertical hollow log + sealed wind-barrel + sluice gate + DANGER sign
  const barrelC = makeWindBarrel(BARREL_C.radius, BARREL_C.height, false);
  barrelC.group.position.set(BARREL_C.at[0], 0, BARREL_C.at[1]);
  placeC.add(barrelC.group);

  const logC = makeHollowLog(LOG_C.radius, LOG_C.height, false);
  logC.group.position.set(LOG_C.at[0], BARREL_C.height - 0.1, LOG_C.at[1]);
  placeC.add(logC.group);

  const sluiceC = makeSluiceGate();
  sluiceC.group.position.set(SLUICE_C.at[0], 0, SLUICE_C.at[1]);
  sluiceC.group.rotation.y = 0.25;
  placeC.add(sluiceC.group);

  const signDanger = makeSign("DANGER", 0.88, 0.30, "#6e1816", "#fff6d8", "#f5c238");
  signDanger.position.set(BARREL_C.at[0] + 0.52, 1.56, BARREL_C.at[1] + 0.36);
  signDanger.rotation.y = 0.25;
  placeC.add(signDanger);

  // Twin cliffside blast kilns (`KILN A` & `KILN B`)
  const kilnA = makeStoneKiln("KILN A", 11);
  kilnA.group.position.set(KILN_A.at[0], 0, KILN_A.at[1]);
  placeC.add(kilnA.group);

  const kilnB = makeStoneKiln("KILN B", 29);
  kilnB.group.position.set(KILN_B.at[0], 0, KILN_B.at[1]);
  placeC.add(kilnB.group);

  // Rival's giant leather bellows (pumps in S08, blasts skyward end-over-end in S19!)
  const bellowsC = makeGiantBellows();
  bellowsC.group.position.set(BELLOWS_C.at[0], 0, BELLOWS_C.at[1]);
  placeC.add(bellowsC.group);

  // Flying Millwright tricorn hat (launches skyward on S19 "blasts"!)
  const flyingHat = makeFlyingTricorn();
  flyingHat.visible = false;
  placeC.add(flyingHat);

  // Wooden spectator bleachers behind terrace
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.85), woodMat);
  bench.position.set(-1.45, 0.225, -3.15);
  bench.receiveShadow = true;
  placeC.add(bench);

  // Fluttering cloth guild pennant (kit/cloth.ts — verified safe after texturesReady())
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.4, 10), woodMat);
  flagPole.position.set(-3.35, 2.2, -2.85);
  placeC.add(flagPole);
  const pennantCloth: Cloth = cloth({
    corners: [[-3.32, 4.35], [-1.92, 4.35], [-1.92, 3.55], [-3.32, 3.55]],
    drawing: sailDrawing({ color: "#e54826", seam: "#962412", cloths: 3 }),
    belly: 0.16,
    wind: 0.85,
  });
  pennantCloth.position.set(0, 0, -2.85);
  placeC.add(pennantCloth);

  // 2 dawn swallows in Place C sky
  const swallowsC = [makeSwallow("#2b3854"), makeSwallow("#394666")];
  swallowsC.forEach((s) => placeC.add(s.group));

  // ==========================================================================
  // PLACE D (x = 600): INSIDE THE TROMPE X-RAY CUTAWAY (f1634..f2249)
  // ==========================================================================
  const placeD = new THREE.Group();
  placeD.position.x = PLACE_X.cutaway;
  scene.add(placeD);

  const cutaway: CutawayTrompeRig = makeCutawayTrompe();
  placeD.add(cutaway.group);

  // Subtle ambient rim light inside X-ray chamber
  const cutKey = new THREE.PointLight("#ffd65c", 12, 16, 1.4);
  cutKey.position.set(-1.5, 2.6, 3.2);
  placeD.add(cutKey);
  const cutCyan = new THREE.PointLight("#38d6f5", 10, 16, 1.4);
  cutCyan.position.set(1.8, 4.8, 2.8);
  placeD.add(cutCyan);

  // ==========================================================================
  // LOAD & PER-FRAME UPDATE
  // ==========================================================================
  const load = async () => {
    await Promise.all([
      lights.load((p) => staticFile(p)),
      texturesReady(),
    ]);
  };

  const focus = new THREE.Vector3();
  const coldColor = new THREE.Color("#262328");
  const whiteHotColor = new THREE.Color("#fffbe6");
  const warmEmberColor = new THREE.Color("#ff8a24");

  const update = (F: number, cam: THREE.PerspectiveCamera) => {
    const place: PlaceId = placeAt(F);
    const ox = PLACE_X[place];
    chars.position.set(ox, 0, 0);

    // Big Exaggeration skyFlash boost on S19 "blasts" (f2376..f2558)!
    const skyFlash = place === "terraceDawn" && F >= BEATS.s19Blasts
      ? sm((F - BEATS.s19Blasts) / 14) * (1 - 0.35 * sm((F - BEATS.s19Skyward) / 30))
      : 0;

    focus.set(ox, 1.5, 0);
    const env = lights.apply(place, focus, skyFlash);
    gl.toneMappingExposure = env.expo;

    // ---- Animate waterfalls (Place A, B, C) ----
    for (const wf of [wfA, wfB, wfC]) {
      wf.ribbons.forEach((r, i) => {
        const y = 9.5 - ((F * 0.28 + i * 1.65) % 9.5);
        r.position.y = y;
      });
      wf.mist.children.forEach((p, i) => {
        const s = 0.88 + Math.sin(F * 0.16 + i * 1.1) * 0.22;
        p.scale.setScalar(s);
      });
    }

    // ---- Animate Place A: auger spin, wood shavings, dripping bead, circling swallows ----
    if (place === "gorgeDay") {
      const drillingActive = F < BEATS.s02Context || F >= BEATS.s20Loop;
      logA.auger.visible = true;
      logA.auger.rotation.z = drillingActive ? F * 0.32 : 0.4;
      logA.shavings.visible = drillingActive;
      logA.shavings.children.forEach((chip, i) => {
        const cyc = ((F * 0.14 + i * 0.17) % 1);
        chip.position.set(-0.08 - cyc * 0.36, 0.12 - cyc * cyc * 0.48, 0.08 + Math.sin(i * 2.1) * 0.15);
        chip.rotation.set(F * 0.2 + i, F * 0.3, i);
      });
      // Dripping water bead on S03 ("holes leak")
      logA.waterDrop.visible = F >= BEATS.s03Turn && F < BEATS.s04Mockery;
      const dropT = ((F - BEATS.s03Turn) * 0.065) % 1;
      logA.waterDrop.position.y = 1.14 - dropT * dropT * 1.05;

      // Circling canyon swallows (exact periodic loop period = FRAMES so fLast joins f0!)
      swallowsA.forEach((sw, i) => {
        const a = (F / 180) * Math.PI * 2 + i * 2.4;
        sw.group.position.set(Math.cos(a) * 4.5, 4.6 + Math.sin(a * 2) * 0.5 + i * 0.7, -1.8 + Math.sin(a) * 2.2);
        sw.group.rotation.y = -a;
        const flap = Math.sin(F * 0.45 + i * 1.8) * 0.45;
        sw.wingL.rotation.z = flap;
        sw.wingR.rotation.z = -flap;
      });
    }

    // ---- Animate Place B: swaying warm camp lantern, fireflies, splash stone bob ----
    if (place === "cliffNight") {
      lanternPivot.rotation.z = Math.sin(F * 0.065) * 0.14;
      lanternLight.intensity = 15 + Math.sin(F * 0.42) * 2.5;
      fireflies.forEach((ff, i) => {
        const a = F * 0.08 + i * 1.57;
        ff.position.set(-0.55 + Math.cos(a) * (0.45 + i * 0.14), 1.85 + Math.sin(a * 1.6) * 0.28, 0.55 + Math.sin(a) * 0.45);
      });
      // Drop flat granite splash stone into open oak barrel on "bolts a flat stone" (f751)
      const drop = sm((F - BEATS.s06Bolts) / 22);
      barrelB.splashStone.position.y = 1.18 - drop * 0.48;
    }

    // ---- Animate Place C: sluice, muddy drain, gauge needle, valve wheel, bellows puff & SKYWARD LAUNCH, cracking flagstones! ----
    if (place === "terraceDawn") {
      // Fluttering pennant (stronger gale wind in S19!)
      const blast = F >= BEATS.s19Blasts ? sm((F - BEATS.s19Blasts) / 10) : 0;
      pennantCloth.update(F / 30, env.sun, env.sunCol, cam);

      // Dawn swallows
      swallowsC.forEach((sw, i) => {
        const a = F * 0.032 + i * 2.7;
        sw.group.position.set(Math.cos(a) * 5.2, 4.8 + Math.sin(a * 2) * 0.4, -2.5 + Math.sin(a) * 2.4);
        sw.group.rotation.y = -a;
        const flap = Math.sin(F * 0.42 + i) * 0.42;
        sw.wingL.rotation.z = flap;
        sw.wingR.rotation.z = -flap;
      });

      // S08 Giant bellows pumping & tiny pathetic smoke ring
      const pumpActive = F >= BEATS.s08Bellows && F < BEATS.s08Puffs;
      const pump = pumpActive ? (0.5 + 0.5 * Math.sin((F - BEATS.s08Bellows) * 0.35)) : 0;
      bellowsC.upperBoard.rotation.z = -0.18 * pump;
      bellowsC.pleats.forEach((pl, i) => {
        pl.scale.y = 1 - 0.32 * pump;
        pl.position.y = 0.88 + i * 0.22 * (1 - 0.28 * pump);
      });
      const puffT = (F - BEATS.s08Puffs) / 42;
      bellowsC.smokeRing.visible = F >= BEATS.s08Puffs && F < BEATS.s09Sluice && puffT < 1.1;
      if (bellowsC.smokeRing.visible) {
        bellowsC.smokeRing.position.set(-1.85 - puffT * 0.95, 0.92 + Math.sin(puffT * 4) * 0.14 + puffT * 0.38, 0);
        bellowsC.smokeRing.scale.setScalar(0.7 + puffT * 1.1);
      }

      // S09 Wooden sluice gate yanks open & water rushes in
      const gateOpen = sm((F - BEATS.s09Yanks) / 12);
      sluiceC.gatePlank.position.y = 1.35 + gateOpen * 0.65;
      sluiceC.lever.rotation.z = -gateOpen * 0.85;
      sluiceC.torrent.visible = gateOpen > 0.2;

      // S10 Muddy water dribbles out lower drain ("nothing happens")
      barrelC.muddyJet.visible = F >= BEATS.s10Muddy && F < BEATS.s18Valve;
      if (barrelC.muddyJet.visible) {
        barrelC.muddyJet.scale.set(1, 0.85 + Math.sin(F * 0.45) * 0.18, 1);
      }

      // S12 Oversized Brass Pressure Gauge needle whips past DANGER redline!
      const slam = F >= BEATS.s12Slams ? sm((F - BEATS.s12Slams) / 8) : 0;
      const needleWobble = F >= BEATS.s12Slams ? Math.sin(F * 1.4) * 0.09 : 0;
      // Safe left = +2.1 rad, DANGER redline right = -2.25 rad
      barrelC.needle.rotation.z = 2.1 - slam * 4.35 + needleWobble;

      // S18 Brass Valve Wheel spins effortlessly with zero gears
      const valveSpin = F >= BEATS.s18Twists ? sm((F - BEATS.s18Twists) / 28) * Math.PI * 3 : 0;
      barrelC.valveWheel.rotation.z = -valveSpin;

      // S19 BIG EXAGGERATION ("blasts"):
      // (a) Hurricane cyan-white blast cone from hollow log into KILN A
      barrelC.blastCone.visible = blast > 0.02;
      if (barrelC.blastCone.visible) {
        barrelC.blastCone.scale.set(blast * (1 + Math.sin(F * 0.9) * 0.08), blast, blast);
        barrelC.blastCone.rotation.x = F * 0.45;
      }
      // (b) KILN A erupts blinding WHITE-HOT!
      const heat = F >= BEATS.s19Blasts ? sm((F - BEATS.s19Blasts) / 22) : 0;
      (kilnA.core.material as THREE.MeshBasicMaterial).color.copy(coldColor).lerp(warmEmberColor, clamp(heat * 2)).lerp(whiteHotColor, clamp((heat - 0.35) * 1.6));
      kilnA.plume.visible = heat > 0.15;
      if (kilnA.plume.visible) {
        const flick = 0.88 + Math.sin(F * 0.8) * 0.22;
        kilnA.plume.scale.set(heat * flick, heat * (1 + Math.cos(F * 0.65) * 0.18), heat * flick);
      }
      kilnA.glow.intensity = heat * 26;

      // (c) Pre-split terrace flagstones CRACK & SINK PERMANENTLY on S19 "blasts"!
      const crack = F >= BEATS.s19Blasts ? sm((F - BEATS.s19Blasts) / 14) : 0;
      for (const st of flagstones) {
        st.mesh.position.y = st.baseY - st.sink * crack;
        st.mesh.rotation.set(st.tiltX * crack, 0, st.tiltZ * crack);
      }

      // (d) Entire 3.5 m Giant Leather Bellows rips loose & tumbles SKYWARD out of frame!
      if (F >= BEATS.s19Blasts + 6) {
        const bt = (F - (BEATS.s19Blasts + 6)) / 95;
        bellowsC.group.position.set(
          BELLOWS_C.at[0] + bt * 4.5,
          bt * 11.5 - bt * bt * 1.2,
          BELLOWS_C.at[1] - bt * 2.2
        );
        bellowsC.group.rotation.set(bt * 4.2, bt * 2.4, -bt * 5.8);
      } else {
        bellowsC.group.position.set(BELLOWS_C.at[0], 0, BELLOWS_C.at[1]);
        bellowsC.group.rotation.set(0, 0, 0);
      }

      // (e) Millwright's navy-gold tricorn rockets skyward!
      if (F >= BEATS.s19Blasts + 4) {
        const ht = (F - (BEATS.s19Blasts + 4)) / 65;
        flyingHat.visible = true;
        flyingHat.position.set(POS_C.millwright[0] + ht * 3.8, 1.55 + ht * 9.5, POS_C.millwright[1] - ht * 1.4);
        flyingHat.rotation.set(ht * 7.5, ht * 5.0, -ht * 8.2);
      } else {
        flyingHat.visible = false;
      }
    }

    // ---- Animate Place D: X-Ray Cutaway Catalan Trompe physics (S14-S17) ----
    if (place === "cutaway") {
      const t = (F - BEATS.s14Well) / 30;
      // 1) Air-suction ribbons pulse & leaf-sparks whip inward into all 4 slanted intake holes
      cutaway.airRibbons.forEach((rg, i) => {
        const s = 0.92 + Math.sin(t * 7 + i * 1.2) * 0.12;
        rg.scale.set(1, s, s);
      });
      cutaway.leafSparks.forEach((leaf, i) => {
        const portIdx = i % 4;
        const side = portIdx % 2 === 0 ? -1 : 1;
        const portY = portIdx < 2 ? 4.65 : 5.45;
        const u = (t * 1.35 + i * 0.23) % 1;
        leaf.position.set(
          side * (2.9 - u * 2.55),
          portY + 0.82 - u * 1.05 + Math.sin(u * 8 + i) * 0.08,
          0.26 - u * 0.18
        );
        leaf.rotation.set(u * 5 + i, u * 4, side * 0.6);
      });

      // 2) Gravity drags bubbles downward from y=5.5 to y=0.95 — VISIBLY SHRINKING TIGHTER under water weight!
      cutaway.bubbles.forEach((b) => {
        const u = (t * 0.42 + b.phase) % 1;
        const y = 5.65 - u * 4.65;
        const shrink = 1.25 - u * 0.72; // shrinks from 1.25x at top down to 0.53x compressed at bottom!
        b.mesh.position.set(b.xOff * (1 - u * 0.35), y, b.zOff);
        b.mesh.scale.setScalar(shrink);
      });

      // 3) Hydrostatic compression rings pulse tightest during S15 ("squeezing them tighter")
      const squeezeBoost = F >= BEATS.s15Gravity ? sm((F - BEATS.s15Gravity) / 25) : 0.35;
      cutaway.pressureRings.forEach((ring, i) => {
        const s = 1 - squeezeBoost * (0.12 + i * 0.03) + Math.sin(t * 5 - i * 0.8) * 0.04;
        ring.scale.setScalar(s);
      });

      // 4) Splash stone impact ring & sparkling golden FIZZ BURST shooting up to sealed roof (S16!)
      const fizzIntensity = F >= BEATS.s16Slams ? 1.0 : 0.45;
      const ringPulse = 0.85 + ((t * 2.2) % 1) * 0.55;
      cutaway.splashRing.scale.setScalar(ringPulse);
      cutaway.fizzBeads.forEach((fb) => {
        const u = (t * 0.85 * fizzIntensity + fb.phase) % 1;
        const r = Math.sin(u * Math.PI * 0.85) * fb.spread * 1.15;
        fb.mesh.position.set(
          Math.cos(fb.ang) * r,
          0.92 + u * 1.05,
          Math.sin(fb.ang) * r * 0.45 + 0.12
        );
        fb.mesh.scale.setScalar((0.6 + u * 0.55) * fizzIntensity);
      });

      // 5) Glowing pressurized dry air dome intensifies in S17 ("Dry air packs the sealed roof")
      const domePulse = F >= BEATS.s17DryAir ? 0.62 + Math.sin(t * 8) * 0.12 : 0.38;
      (cutaway.airDomeGlow.material as THREE.MeshBasicMaterial).opacity = domePulse;
      cutaway.drainStream.scale.set(1, 0.92 + Math.sin(t * 9) * 0.08, 1);
    }

    // Keep unused cam param lint-clean
    void cam;
    return env;
  };

  /** Apply scene-aware tint & practical warm lantern/kiln lamps onto 2D card characters */
  const siteLight = (root: THREE.Object3D, e: ReturnType<ReturnType<typeof mountLights>["apply"]>, F: number) => {
    const place = placeAt(F);
    const lamps: Lamp[] = [];
    if (place === "cliffNight") {
      lamps.push({ pos: [-0.55 / D_SCALE, 1.83 / D_SCALE, 0.55 / D_SCALE], color: "#ffab44", strength: 1.4, reach: 6.0 / D_SCALE });
    } else if (place === "terraceDawn" && F >= BEATS.s19Blasts) {
      lamps.push({ pos: [KILN_A.at[0] / D_SCALE, 1.2 / D_SCALE, (KILN_A.at[1] + 0.8) / D_SCALE], color: "#fff2c2", strength: 1.8, reach: 9.0 / D_SCALE });
    }
    applySiteLight(root, { color: e.character.color, ambient: e.character.ambient, lamps });
  };

  return { chars, load, update, siteLight };
}
