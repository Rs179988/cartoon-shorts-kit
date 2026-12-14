// ep02 · PROPS: procedural painted 3D hero props for The Hollow Log That Blew A Hurricane (Catalan Trompe).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, paintedStone, flatPaint } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";

/** Crisp bold English emissive sign (MeshBasicMaterial so bright key lights never wash out text) */
export function makeSign(
  text: string,
  w: number,
  h: number,
  bg = "#21324b",
  fg = "#fff7de",
  border = "#ebb03b"
): THREE.Group {
  const g = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.max(96, Math.round(512 * (h / w)));
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  ctx.fillStyle = fg;
  ctx.font = `900 ${Math.round(c.height * 0.46)}px Arial Black, Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, c.width / 2, c.height / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const boardMat = paintedWood({ base: "#6e472c", width: 0.16, grain: 0.4, seed: text.length * 17 });
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), boardMat);
  backing.castShadow = true;
  backing.receiveShadow = true;
  g.add(backing);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.92), faceMat);
  face.position.z = 0.036;
  g.add(face);
  inkOutline(backing, { width: 1.8 });
  return g;
}

/** 4 m vertical hollow pine log with iron bands, 4 slanted brass-rimmed intake holes, dripping water & wood auger */
export function makeHollowLog(radius = 0.34, height = 4.1, withAuger = true): {
  group: THREE.Group;
  auger: THREE.Group;
  shavings: THREE.Group;
  waterDrop: THREE.Mesh;
} {
  const group = new THREE.Group();
  const bark = paintedWood({ base: "#7a4e2f", width: 0.14, grain: 0.65, seed: 23 });
  const iron = paintedMetal("#394352", { rough: 0.42, metal: 0.62 });
  const brass = paintedMetal("#d8a034", { rough: 0.32, metal: 0.78 });
  const darkHole = new THREE.MeshStandardMaterial({ color: "#151218", roughness: 0.92 });

  // Main hollow log cylinder (grounded at y = 0)
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 1.04, height, 18), bark);
  trunk.position.y = height / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Dark hollow bore opening at the top
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.08, 16), darkHole);
  bore.position.y = height - 0.02;
  group.add(bore);

  // Four iron reinforcement hoops
  for (const frac of [0.12, 0.38, 0.68, 0.90]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.01, 0.022, 8, 22), iron);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = height * frac;
    group.add(hoop);
  }

  // Four slanted intake holes arranged around the upper-mid shaft (45° downward slant)
  const holeHeights = [1.15, 1.55, 2.05, 2.45];
  const holeAngles = [-0.55, 0.35, -0.35, 0.55];
  for (let i = 0; i < 4; i++) {
    const ang = holeAngles[i];
    const h = holeHeights[i];
    const sleeve = new THREE.Group();
    sleeve.position.set(Math.sin(ang) * radius * 0.96, h, Math.cos(ang) * radius * 0.96);
    sleeve.rotation.y = ang;
    sleeve.rotation.x = 0.55; // slanted downward inward
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 16), brass);
    sleeve.add(rim);
    const cavity = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.08, 12), darkHole);
    cavity.rotation.x = Math.PI / 2;
    sleeve.add(cavity);
    group.add(sleeve);
  }

  // Hand wood-auger (T-handle + spiral iron bit) biting into lower slanted hole
  const auger = new THREE.Group();
  auger.position.set(-radius * 0.85, 1.15, radius * 0.62);
  auger.rotation.set(0.32, -0.82, 0);
  if (withAuger) {
    const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.56, 10), iron);
    bit.rotation.x = Math.PI / 2;
    bit.position.z = 0.24;
    auger.add(bit);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.44, 10), paintedWood({ base: "#b47a44", width: 0.08, grain: 0.3, seed: 4 }));
    handle.rotation.z = Math.PI / 2;
    handle.position.z = 0.50;
    auger.add(handle);
    inkOutline(auger, { width: 1.5 });
  }
  group.add(auger);

  // Flying wood shavings around auger hole (animated per frame)
  const shavings = new THREE.Group();
  shavings.position.copy(auger.position);
  const shMat = flatPaint("#e4b472");
  for (let i = 0; i < 8; i++) {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, 0.03), shMat);
    chip.position.set((i % 3 - 1) * 0.08, (i * 0.03) - 0.05, 0.08 + i * 0.02);
    shavings.add(chip);
  }
  group.add(shavings);

  // Dripping water bead for S03 ("holes leak")
  const waterDrop = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshBasicMaterial({ color: "#5be0ff", toneMapped: false })
  );
  waterDrop.position.set(0, 1.10, radius + 0.06);
  group.add(waterDrop);

  inkOutline(trunk, { width: 2.0 });
  return { group, auger, shavings, waterDrop };
}

/** Sealed Oak Wind-Box Barrel with bolted flat granite splash stone inside, brass pressure gauge & brass valve wheel */
export function makeWindBarrel(radius = 0.56, height = 1.12, openTop = false): {
  group: THREE.Group;
  needle: THREE.Group;
  valveWheel: THREE.Group;
  muddyJet: THREE.Mesh;
  blastCone: THREE.Group;
  splashStone: THREE.Mesh;
} {
  const group = new THREE.Group();
  const wood = paintedWood({ base: "#8c5630", width: 0.14, grain: 0.58, seed: 37 });
  const iron = paintedMetal("#353e4d", { rough: 0.44, metal: 0.60 });
  const brass = paintedMetal("#e2ab3a", { rough: 0.28, metal: 0.80 });
  const stoneMat = paintedStone({ base: "#7c838d", metres: 1.0, cracks: 0.35, seed: 51 });

  // Coopered oak barrel body via LatheGeometry
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = radius * (0.90 + 0.10 * Math.sin(Math.PI * t));
    pts.push(new THREE.Vector2(r, t * height));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), wood);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  inkOutline(body, { width: 2.0 });

  // Iron hoops
  for (const frac of [0.14, 0.48, 0.84]) {
    const r = radius * (0.90 + 0.10 * Math.sin(Math.PI * frac)) + 0.012;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 24), iron);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = height * frac;
    group.add(hoop);
  }

  // Flat granite splash stone visible inside when openTop (Place B craft shot)
  const splashStone = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.60, 0.16, 12), stoneMat);
  splashStone.position.y = openTop ? height * 0.62 : height * 0.32;
  splashStone.castShadow = true;
  group.add(splashStone);

  if (!openTop) {
    // Sealed domed roof cap with pitch seam
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.94, 0.08, 20), wood);
    lid.position.y = height;
    group.add(lid);
    const pitchRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.91, 0.028, 8, 22), new THREE.MeshStandardMaterial({ color: "#1c1c22", roughness: 0.3 }));
    pitchRing.rotation.x = Math.PI / 2;
    pitchRing.position.y = height - 0.02;
    group.add(pitchRing);
  } else {
    const interior = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, 0.04, 18), new THREE.MeshStandardMaterial({ color: "#2b2019", roughness: 0.9 }));
    interior.position.y = height * 0.52;
    group.add(interior);
  }

  // Oversized Brass Pressure Gauge ("DANGER" redline dial) mounted on front-right shoulder
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(radius * 0.98, height * 0.92, 0.36);
  gaugeGroup.rotation.y = 0.25;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.26, 10), brass);
  stem.rotation.z = Math.PI / 2;
  stem.position.x = -0.14;
  gaugeGroup.add(stem);

  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 24), brass);
  bezel.rotation.x = Math.PI / 2;
  gaugeGroup.add(bezel);
  inkOutline(bezel, { width: 1.6 });

  // Procedural high-contrast dial face with red DANGER zone
  const dc = document.createElement("canvas");
  dc.width = 256;
  dc.height = 256;
  const dctx = dc.getContext("2d")!;
  dctx.fillStyle = "#fff8e4";
  dctx.beginPath();
  dctx.arc(128, 128, 120, 0, Math.PI * 2);
  dctx.fill();
  // Green safe arc & bright red DANGER arc
  dctx.lineWidth = 26;
  dctx.strokeStyle = "#29a36a";
  dctx.beginPath();
  dctx.arc(128, 128, 92, Math.PI * 0.78, Math.PI * 1.62);
  dctx.stroke();
  dctx.strokeStyle = "#e62e22";
  dctx.beginPath();
  dctx.arc(128, 128, 92, Math.PI * 1.62, Math.PI * 2.22);
  dctx.stroke();
  // Tick marks
  dctx.strokeStyle = "#1a1f28";
  dctx.lineWidth = 5;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.78 + (i / 10) * Math.PI * 1.44;
    dctx.beginPath();
    dctx.moveTo(128 + Math.cos(a) * 68, 128 + Math.sin(a) * 68);
    dctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    dctx.stroke();
  }
  dctx.fillStyle = "#c81d18";
  dctx.font = "900 28px Arial Black, sans-serif";
  dctx.textAlign = "center";
  dctx.fillText("DANGER", 128, 200);

  const dialTex = new THREE.CanvasTexture(dc);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.205, 24), new THREE.MeshBasicMaterial({ map: dialTex, toneMapped: false }));
  dialFace.position.z = 0.048;
  gaugeGroup.add(dialFace);

  // Pivoting gauge needle
  const needle = new THREE.Group();
  needle.position.z = 0.056;
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.17, 0.012), new THREE.MeshBasicMaterial({ color: "#141418", toneMapped: false }));
  hand.position.y = 0.065;
  needle.add(hand);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12), brass);
  pin.rotation.x = Math.PI / 2;
  needle.add(pin);
  gaugeGroup.add(needle);
  group.add(gaugeGroup);

  // Horizontal blast pipe + spinning red/brass Valve Wheel ("zero gears")
  const blastPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.35, 14), iron);
  blastPipe.rotation.z = Math.PI / 2;
  blastPipe.position.set(radius + 0.52, height * 0.78, -0.18);
  group.add(blastPipe);

  const valveWheel = new THREE.Group();
  valveWheel.position.set(radius + 0.14, height * 0.78, 0.04);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 8, 20), paintedMetal("#d93626", { rough: 0.35, metal: 0.35 }));
  valveWheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), brass);
    spoke.rotation.z = (i * Math.PI) / 4;
    valveWheel.add(spoke);
  }
  inkOutline(valveWheel, { width: 1.5 });
  group.add(valveWheel);

  // Lower muddy drain spout & splutter stream (for S10 "muddy water pours out")
  const drainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 12), iron);
  drainPipe.rotation.z = Math.PI / 2;
  drainPipe.position.set(radius + 0.12, 0.22, 0.24);
  group.add(drainPipe);

  const muddyJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.11, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: "#7d5b3b", roughness: 0.35 })
  );
  muddyJet.position.set(radius + 0.42, 0.14, 0.24);
  muddyJet.rotation.z = 0.65;
  muddyJet.visible = false;
  group.add(muddyJet);

  // Roaring cyan-white hurricane blast cone (S19 BIG EXAGGERATION!)
  const blastCone = new THREE.Group();
  blastCone.position.set(radius + 1.15, height * 0.78, -0.25);
  blastCone.visible = false;
  const innerCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 3.2, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: "#e8ffff", transparent: true, opacity: 0.88, side: THREE.DoubleSide, toneMapped: false })
  );
  innerCone.rotation.z = Math.PI / 2;
  innerCone.position.x = 1.4;
  blastCone.add(innerCone);
  const outerCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 4.2, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: "#52e6ff", transparent: true, opacity: 0.46, side: THREE.DoubleSide, toneMapped: false })
  );
  outerCone.rotation.z = Math.PI / 2;
  outerCone.position.x = 1.9;
  blastCone.add(outerCone);
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32 + i * 0.22, 0.035, 8, 22),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.72, toneMapped: false })
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.x = 0.55 + i * 0.85;
    blastCone.add(ring);
  }
  group.add(blastCone);

  return { group, needle, valveWheel, muddyJet, blastCone, splashStone };
}

/** Articulated 3.5 m Giant Leather Bellows (pumps in S08, launches skyward in S19!) */
export function makeGiantBellows(): {
  group: THREE.Group;
  upperBoard: THREE.Group;
  pleats: THREE.Mesh[];
  smokeRing: THREE.Mesh;
} {
  const group = new THREE.Group();
  const wood = paintedWood({ base: "#7b4628", width: 0.16, grain: 0.5, seed: 71 });
  const leather = flatPaint("#5e2c26");
  const brass = paintedMetal("#e2ac3b", { rough: 0.3, metal: 0.78 });
  const iron = paintedMetal("#363f4e", { rough: 0.42, metal: 0.62 });

  // Heavy timber stand (grounded y = 0)
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 1.15), wood);
  stand.position.y = 0.31;
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  // Lower board + tapering iron nozzle pointing left toward KILN B
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.32), wood);
  lower.position.set(0, 0.70, 0);
  lower.castShadow = true;
  group.add(lower);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.26, 0.95, 14), iron);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-1.32, 0.88, 0);
  group.add(nozzle);

  // Brass stud trim
  for (let i = -2; i <= 2; i++) {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), brass);
    stud.position.set(i * 0.34, 0.72, 0.67);
    group.add(stud);
  }

  // 4 accordion leather pleats (scaled vertically during pumping)
  const pleats: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(1.62 - i * 0.08, 0.22, 1.18 - i * 0.05), leather);
    pl.position.set(0.04, 0.88 + i * 0.22, 0);
    pl.castShadow = true;
    group.add(pl);
    pleats.push(pl);
  }

  // Hinged upper timber board + huge lever arm
  const upperBoard = new THREE.Group();
  upperBoard.position.set(-0.92, 1.72, 0);
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 1.36), wood);
  topSlab.position.set(0.92, 0, 0);
  topSlab.castShadow = true;
  upperBoard.add(topSlab);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.95, 10), wood);
  lever.rotation.z = -0.72;
  lever.position.set(1.68, 0.68, 0);
  upperBoard.add(lever);
  group.add(upperBoard);

  // Tiny pathetic comic smoke ring (S08 Gag 1!)
  const smokeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.036, 10, 22),
    new THREE.MeshBasicMaterial({ color: "#cfd6df", transparent: true, opacity: 0.78 })
  );
  smokeRing.rotation.y = Math.PI / 2;
  smokeRing.position.set(-1.85, 0.90, 0);
  smokeRing.visible = false;
  group.add(smokeRing);

  inkOutline(stand, { width: 1.8 });
  inkOutline(topSlab, { width: 1.8 });
  return { group, upperBoard, pleats, smokeRing };
}

/** Stacked crate of TEN gleaming gold bars ("ten gold bars") */
export function makeGoldCrate(): THREE.Group {
  const g = new THREE.Group();
  const wood = paintedWood({ base: "#7c5130", width: 0.14, grain: 0.45, seed: 91 });
  const gold = paintedMetal("#ffcf38", { rough: 0.18, metal: 0.88 });

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.78), wood);
  crate.position.y = 0.36;
  crate.castShadow = true;
  crate.receiveShadow = true;
  g.add(crate);
  inkOutline(crate, { width: 1.8 });

  // 10 gleaming trapezoidal gold ingots stacked in a 4-3-2-1 pyramid
  const rows = [
    { n: 4, y: 0.78 },
    { n: 3, y: 0.90 },
    { n: 2, y: 1.02 },
    { n: 1, y: 1.14 },
  ];
  for (const r of rows) {
    for (let i = 0; i < r.n; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.11, 0.42), gold);
      bar.position.set((i - (r.n - 1) / 2) * 0.23, r.y, 0);
      bar.castShadow = true;
      g.add(bar);
    }
  }
  return g;
}

/** Stone cliffside blast kiln (`KILN A` / `KILN B`) with switchable cold -> white-hot furnace roar */
export function makeStoneKiln(label: string, seed = 10): {
  group: THREE.Group;
  core: THREE.Mesh;
  plume: THREE.Group;
  glow: THREE.PointLight;
} {
  const B = new Builder();
  const stone = paintedStone({ base: "#78726d", metres: 1.8, cracks: 0.45, seed });
  const brick = paintedStone({ base: "#9f4f38", metres: 1.6, cracks: 0.35, seed: seed + 7 });
  const iron = paintedMetal("#2d3442", { rough: 0.42, metal: 0.6 });

  B.box(1.95, 1.65, 1.55, stone, 0, 0.825, 0, 0.05);
  B.cyl(0.68, 1.95, brick, 0, 2.55, 0, [0, 0, 0], 14, 0.44);
  B.box(2.12, 0.16, 1.68, stone, 0, 1.68, 0, 0.03);
  B.box(0.88, 0.10, 0.12, iron, 0, 1.18, 0.78, 0.02);
  const group = B.done(true);
  inkOutline(group, { width: 2.0 });

  const sign = makeSign(label, 1.05, 0.34, "#1e2c42", "#fff5d6", "#e8a838");
  sign.position.set(0, 1.72, 0.86);
  group.add(sign);

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.68, 0.24),
    new THREE.MeshBasicMaterial({ color: "#262328", toneMapped: false })
  );
  core.position.set(0, 0.76, 0.72);
  group.add(core);

  // Towering white-hot furnace flame plume out the chimney & mouth (S19!)
  const plume = new THREE.Group();
  plume.visible = false;
  const topFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 2.8, 14),
    new THREE.MeshBasicMaterial({ color: "#fffbe8", toneMapped: false })
  );
  topFlame.position.set(0, 4.75, 0);
  plume.add(topFlame);
  const haloFlame = new THREE.Mesh(
    new THREE.ConeGeometry(1.10, 3.6, 14),
    new THREE.MeshBasicMaterial({ color: "#ffaa24", transparent: true, opacity: 0.62, toneMapped: false })
  );
  haloFlame.position.set(0, 5.1, 0);
  plume.add(haloFlame);
  group.add(plume);

  const glow = new THREE.PointLight("#ff9a2e", 0, 14, 1.5);
  glow.position.set(0, 1.1, 1.35);
  group.add(glow);

  return { group, core, plume, glow };
}

/** Wooden waterfall sluice gate with animated sliding plank & iron pull lever */
export function makeSluiceGate(): { group: THREE.Group; gatePlank: THREE.Mesh; lever: THREE.Group; torrent: THREE.Mesh } {
  const group = new THREE.Group();
  const wood = paintedWood({ base: "#764a2c", width: 0.14, grain: 0.5, seed: 44 });
  const iron = paintedMetal("#353e4d", { rough: 0.45, metal: 0.6 });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), wood);
  postL.position.set(-0.42, 1.175, 0);
  group.add(postL);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), wood);
  postR.position.set(0.42, 1.175, 0);
  group.add(postR);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 0.22), wood);
  topBeam.position.set(0, 2.32, 0);
  group.add(topBeam);

  const gatePlank = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.95, 0.08), wood);
  gatePlank.position.set(0, 1.35, 0);
  group.add(gatePlank);

  const lever = new THREE.Group();
  lever.position.set(0.42, 1.35, 0.14);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.95, 10), iron);
  arm.position.y = 0.42;
  lever.add(arm);
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), paintedMetal("#d93b2b", { rough: 0.35, metal: 0.3 }));
  grip.position.y = 0.90;
  lever.add(grip);
  group.add(lever);

  // Rushing turquoise water chute entering hollow log when gate opens
  const torrent = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 1.45, 12),
    new THREE.MeshBasicMaterial({ color: "#3ed8f0", transparent: true, opacity: 0.85, toneMapped: false })
  );
  torrent.rotation.z = -1.1;
  torrent.position.set(0.45, 1.45, -0.08);
  torrent.visible = false;
  group.add(torrent);

  inkOutline(postL, { width: 1.6 });
  inkOutline(postR, { width: 1.6 });
  return { group, gatePlank, lever, torrent };
}

/** Roaring foaming turquoise waterfall curtain + churning spray mist puffs */
export function makeWaterfall(width = 3.6, height = 9.5, night = false): {
  group: THREE.Group;
  ribbons: THREE.Mesh[];
  mist: THREE.Group;
} {
  const group = new THREE.Group();
  const mainCol = night ? "#4a8cb8" : "#22b8cf";
  const foamCol = night ? "#a6d6f5" : "#e6fbff";

  const backSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ color: mainCol, transparent: true, opacity: 0.86, side: THREE.DoubleSide, toneMapped: false })
  );
  backSheet.position.y = height / 2;
  group.add(backSheet);

  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.14, height * 0.28, 0.16),
      new THREE.MeshBasicMaterial({ color: foamCol, transparent: true, opacity: 0.72, toneMapped: false })
    );
    r.position.set(((i / 5) - 0.5) * width * 0.78, (i * 1.6) % height, 0.12);
    group.add(r);
    ribbons.push(r);
  }

  const mist = new THREE.Group();
  const mistMat = new THREE.MeshBasicMaterial({ color: foamCol, transparent: true, opacity: 0.52, toneMapped: false });
  for (let i = 0; i < 9; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.48 + (i % 3) * 0.24, 12, 10), mistMat);
    puff.position.set(((i / 8) - 0.5) * width * 1.15, 0.35 + (i % 2) * 0.35, 0.45 + (i % 3) * 0.22);
    mist.add(puff);
  }
  group.add(mist);
  return { group, ribbons, mist };
}

/** Loose navy-and-gold tricorn hat that blasts off Millwright's head in S19! */
export function makeFlyingTricorn(): THREE.Group {
  const g = new THREE.Group();
  const navy = flatPaint("#1a2542");
  const gold = paintedMetal("#f0b63a", { rough: 0.3, metal: 0.7 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.18, 12), navy);
  crown.position.y = 0.09;
  g.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.05, 3), navy);
  brim.position.y = 0.03;
  g.add(brim);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 3), gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.06;
  g.add(trim);
  inkOutline(crown, { width: 1.5 });
  return g;
}

// ============================================================================
// PLACE D HERO PROP: 3x GIANT X-RAY CUTAWAY CATALAN TROMPE (S14-S17)
// ============================================================================

export type CutawayTrompeRig = {
  group: THREE.Group;
  airRibbons: THREE.Group[];
  leafSparks: THREE.Mesh[];
  bubbles: { mesh: THREE.Mesh; phase: number; xOff: number; zOff: number }[];
  pressureRings: THREE.Mesh[];
  fizzBeads: { mesh: THREE.Mesh; phase: number; ang: number; spread: number }[];
  airDomeGlow: THREE.Mesh;
  drainStream: THREE.Mesh;
  splashRing: THREE.Mesh;
};

/**
 * 3x scale cross-section cutaway of the Catalan Trompe in Place D:
 * - Upper hollow log cutaway (y = 2.0..7.2) with 4 slanted intake holes at y = 4.6..5.6
 * - Translucent plunging turquoise water column
 * - Glowing golden air-suction ribbons & train-pulled leaf particles entering the 4 slanted holes
 * - 28 glowing compressed bubbles that visibly shrink tighter as gravity drags them downward
 * - Lower sealed oak wind-box cutaway (y = 0..2.2) with bolted flat granite splash stone at y = 0.72
 * - Sparkling golden fizz burst rebounding off the splash stone into the glowing pressurized roof
 * - Calm blue water exiting cleanly out the lower right U-drain
 */
export function makeCutawayTrompe(): CutawayTrompeRig {
  const group = new THREE.Group();
  const woodCut = paintedWood({ base: "#7c4c2c", width: 0.18, grain: 0.55, seed: 88 });
  const iron = paintedMetal("#3b475c", { rough: 0.4, metal: 0.65 });
  const brass = paintedMetal("#f2bc42", { rough: 0.28, metal: 0.82 });
  const stoneMat = paintedStone({ base: "#88919d", metres: 1.2, cracks: 0.35, seed: 63 });

  // 1) Half-cylinder cutaway vertical hollow pine shaft (BACK half only, wide open toward +Z camera!)
  const woodCutDouble = woodCut.clone();
  woodCutDouble.side = THREE.DoubleSide;
  const shaftOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.98, 5.2, 24, 1, true, Math.PI * 0.5, Math.PI),
    woodCutDouble
  );
  shaftOuter.position.y = 4.6;
  group.add(shaftOuter);

  // Thick timber cutaway walls flanking left and right of shaft
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 0.36), woodCut);
    wall.position.set(side * 0.86, 4.6, 0.08);
    group.add(wall);
    inkOutline(wall, { width: 1.8 });
  }

  // 2) Four slanted intake port nozzles (2 left, 2 right) around y = 4.65 & 5.45
  const portHeights = [4.65, 5.45];
  const airRibbons: THREE.Group[] = [];
  for (const y of portHeights) {
    for (const side of [-1, 1]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 14), brass);
      nozzle.position.set(side * 1.05, y + 0.14, 0.08);
      nozzle.rotation.z = side * 0.72; // slanted downward inward
      group.add(nozzle);

      // Glowing golden air-suction ribbon curving inward into each slanted hole
      const rGroup = new THREE.Group();
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 2.85, y + 0.78, 0.25),
        new THREE.Vector3(side * 1.75, y + 0.45, 0.16),
        new THREE.Vector3(side * 0.95, y + 0.12, 0.08),
        new THREE.Vector3(side * 0.32, y - 0.32, 0.05),
      ]);
      const ribbon = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.068, 8, false),
        new THREE.MeshBasicMaterial({ color: "#ffd84d", transparent: true, opacity: 0.92, toneMapped: false })
      );
      rGroup.add(ribbon);
      group.add(rGroup);
      airRibbons.push(rGroup);
    }
  }

  // Glowing golden "leaf-sparks" whipped into the 4 slanted intake holes (train-pulling-leaves simile!)
  const leafSparks: THREE.Mesh[] = [];
  const leafMat = new THREE.MeshBasicMaterial({ color: "#ffe978", toneMapped: false });
  for (let i = 0; i < 16; i++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.09), leafMat);
    group.add(leaf);
    leafSparks.push(leaf);
  }

  // 3) Translucent plunging turquoise water column inside shaft
  const waterCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.68, 6.2, 20),
    new THREE.MeshBasicMaterial({ color: "#19c3e6", transparent: true, opacity: 0.44, depthWrite: false, toneMapped: false })
  );
  waterCol.position.y = 4.15;
  group.add(waterCol);

  // 4) 28 glowing air bubbles dragged down by gravity & shrinking tighter with depth
  const bubbles: { mesh: THREE.Mesh; phase: number; xOff: number; zOff: number }[] = [];
  const bubMat = new THREE.MeshBasicMaterial({ color: "#fff18c", toneMapped: false });
  for (let i = 0; i < 28; i++) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bubMat);
    group.add(mesh);
    bubbles.push({
      mesh,
      phase: i / 28,
      xOff: Math.sin(i * 2.3) * 0.38,
      zOff: Math.cos(i * 1.9) * 0.25 + 0.15,
    });
  }

  // 5) Translucent glowing hydrostatic pressure rings squeezing the column (S15)
  const pressureRings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.82 - i * 0.05, 0.036, 8, 28),
      new THREE.MeshBasicMaterial({ color: "#78e8ff", transparent: true, opacity: 0.72, toneMapped: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 4.2 - i * 0.56;
    group.add(ring);
    pressureRings.push(ring);
  }

  // 6) Sealed Lower Oak Wind-Box Cutaway (y = 0..2.25, wide 3.4 m chamber)
  const boxBack = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.25, 0.28), woodCut);
  boxBack.position.set(0, 1.125, -0.78);
  group.add(boxBack);
  const boxRoof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.24, 1.65), woodCut);
  boxRoof.position.set(0, 2.24, 0);
  group.add(boxRoof);
  const boxFloor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.24, 1.65), woodCut);
  boxFloor.position.set(0, 0.12, 0);
  group.add(boxFloor);
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.25, 1.65), woodCut);
    sideWall.position.set(side * 1.66, 1.125, 0);
    group.add(sideWall);
    inkOutline(sideWall, { width: 1.8 });
  }
  // Iron reinforcement frame on wind-box
  const roofBand = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.10, 1.72), iron);
  roofBand.position.set(0, 2.34, 0);
  group.add(roofBand);

  // 7) Bolted Flat Granite Splash Stone directly under the water column (y = 0.72)
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.52, 12), iron);
  pedestal.position.set(0, 0.44, 0);
  group.add(pedestal);
  const flatStone = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.22, 16), stoneMat);
  flatStone.position.set(0, 0.78, 0);
  group.add(flatStone);
  inkOutline(flatStone, { width: 2.0 });

  // Impact splash ring on top of splash stone
  const splashRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.08, 10, 24),
    new THREE.MeshBasicMaterial({ color: "#b8f7ff", transparent: true, opacity: 0.85, toneMapped: false })
  );
  splashRing.rotation.x = Math.PI / 2;
  splashRing.position.set(0, 0.94, 0);
  group.add(splashRing);

  // 8) Sparkling golden fizz beads exploding off the flat splash stone up to the sealed roof (S16!)
  const fizzBeads: { mesh: THREE.Mesh; phase: number; ang: number; spread: number }[] = [];
  const fizzMat = new THREE.MeshBasicMaterial({ color: "#ffe766", toneMapped: false });
  for (let i = 0; i < 36; i++) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), fizzMat);
    group.add(mesh);
    fizzBeads.push({
      mesh,
      phase: (i * 0.19) % 1,
      ang: (i / 36) * Math.PI * 2,
      spread: 0.55 + (i % 5) * 0.22,
    });
  }

  // 9) Glowing pressurized dry air layer packed under the sealed roof (y = 1.48..2.08)
  const airDomeGlow = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.62, 1.15),
    new THREE.MeshBasicMaterial({ color: "#ffcf40", transparent: true, opacity: 0.48, depthWrite: false, toneMapped: false })
  );
  airDomeGlow.position.set(0, 1.78, 0.05);
  group.add(airDomeGlow);

  // Top blast outlet pipe + glowing golden dry air arrow exiting left/up
  const outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.05, 14), brass);
  outlet.position.set(-1.18, 2.75, 0);
  group.add(outlet);

  // 10) Calm lower water pool & right-side lower U-drain stream (y = 0.24..0.68)
  const lowerPool = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.42, 1.12),
    new THREE.MeshBasicMaterial({ color: "#1aaad6", transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false })
  );
  lowerPool.position.set(0, 0.44, 0.04);
  group.add(lowerPool);

  const drainChute = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 14), iron);
  drainChute.rotation.z = Math.PI / 2;
  drainChute.position.set(2.25, 0.48, 0);
  group.add(drainChute);

  const drainStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.18, 1.55, 12),
    new THREE.MeshBasicMaterial({ color: "#44dcfa", transparent: true, opacity: 0.82, toneMapped: false })
  );
  drainStream.rotation.z = Math.PI / 2;
  drainStream.position.set(2.45, 0.48, 0.08);
  group.add(drainStream);

  return { group, airRibbons, leafSparks, bubbles, pressureRings, fizzBeads, airDomeGlow, drainStream, splashRing };
}
