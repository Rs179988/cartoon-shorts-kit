// test-01 · PROPS: Painted 3D props built with kit/Builder, paintedWood, paintedMetal, paintedStone, and crisp English signs.
// Handheld tools (sieve, caliper, chalk, hammer, match, torch) place local origin [0,0,0] AT the hand grip.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, paintedStone, flatPaint } from "../../kit/painted_wood";
import { haloTex } from "./lights";

function shadowed<T extends THREE.Object3D>(o: T): T {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return o;
}

export function makeSign(
  text: string,
  opts: { w?: number; h?: number; bg?: string; fg?: string; border?: string; postH?: number } = {}
): THREE.Group {
  const w = opts.w ?? 0.72;
  const h = opts.h ?? 0.26;
  const bg = opts.bg ?? "#f2e1bc";
  const fg = opts.fg ?? "#1b1410";
  const border = opts.border ?? "#3e2718";

  const g = new THREE.Group();
  const frameM = paintedWood({ base: border, metres: 0.4, box: true, width: 0.08, len: 0, nails: true });
  const B = new Builder();
  B.box(w + 0.05, h + 0.05, 0.04, frameM, 0, 0, -0.022, 0.012);
  if (opts.postH && opts.postH > 0) {
    B.box(0.06, opts.postH, 0.06, frameM, 0, -opts.postH / 2, -0.03, 0.01);
  }
  g.add(B.done());

  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.round((512 * h) / w);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, c.width - 14, c.height - 14);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const fontSize = Math.min(Math.round(c.height * 0.56), Math.round((c.width * 0.84) / Math.max(4, text.length * 0.58)));
  ctx.font = `900 ${fontSize}px Arial Black, Impact, sans-serif`;
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  face.position.z = 0.002;
  g.add(face);
  return shadowed(g);
}

export function makeBench(w: number, d: number, h: number, tint = "#a86e3b"): THREE.Group {
  const B = new Builder();
  const topM = paintedWood({ base: tint, metres: 0.9, box: true, width: 0.14, len: 0, nails: true, grain: 1.4 });
  const legM = paintedWood({ base: "#784925", metres: 0.8, box: true, width: 0.10, len: 0, nails: false });
  const ironM = paintedMetal("#3a4250", { rough: 0.42, metal: 0.45 });

  B.box(w, 0.075, d, topM, 0, h - 0.0375, 0, 0.015);
  const lx = w / 2 - 0.07, lz = d / 2 - 0.06;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B.box(0.075, h - 0.07, 0.075, legM, sx * lx, (h - 0.07) / 2, sz * lz, 0.01);
      B.box(0.088, 0.05, 0.088, ironM, sx * lx, 0.04, sz * lz, 0.008);
    }
  }
  B.box(w - 0.14, 0.055, 0.055, legM, 0, 0.18, -lz, 0.008);
  B.box(0.055, 0.055, d - 0.12, legM, -lx, 0.18, 0, 0.008);
  B.box(0.055, 0.055, d - 0.12, legM, lx, 0.18, 0, 0.008);
  return shadowed(B.done());
}

export function makeStovepipe(
  h: number,
  r: number,
  opts: { chalkMark?: boolean; innerMesh?: boolean; horizontal?: boolean } = {}
): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Group();
  const ironOut = paintedMetal("#4a5568", { rough: 0.45, metal: 0.55 });
  const ironIn = flatPaint("#1a1e28", 0.85);
  ironIn.side = THREE.BackSide;
  const brassM = paintedMetal("#d8a63c", { rough: 0.30, metal: 0.72 });

  const outer = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true), ironOut);
  outer.position.y = h / 2;
  body.add(outer);

  const inner = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.94, h, 28, 1, true), ironIn);
  inner.position.y = h / 2;
  body.add(inner);

  const B = new Builder();
  const lipGeo = new THREE.TorusGeometry(r, 0.011, 10, 32);
  lipGeo.rotateX(Math.PI / 2);
  B.put(lipGeo, ironOut, [0, 0.01, 0]);
  B.put(lipGeo, ironOut, [0, h - 0.01, 0]);
  B.put(new THREE.TorusGeometry(r + 0.004, 0.008, 8, 28), brassM, [0, h * 0.5, 0], [Math.PI / 2, 0, 0]);

  if (opts.chalkMark) {
    const chalkM = flatPaint("#f8f5ec", 0.9);
    const bandGeo = new THREE.TorusGeometry(r + 0.005, 0.007, 8, 28);
    bandGeo.rotateX(Math.PI / 2);
    B.put(bandGeo, chalkM, [0, h * 0.25, 0]);
    const copperM = paintedMetal("#d96e34", { rough: 0.32, metal: 0.65 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      B.ball(0.009, copperM, Math.cos(a) * (r + 0.006), h * 0.25, Math.sin(a) * (r + 0.006));
    }
  }
  body.add(B.done());

  if (opts.innerMesh) {
    const meshM = paintedMetal("#a85838", { rough: 0.45, metal: 0.6 });
    const disc = new THREE.Group();
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.008, 24),
      new THREE.MeshStandardMaterial({ color: "#b6683a", roughness: 0.4, metalness: 0.65, wireframe: true })
    );
    disc.add(wire);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, 0.008, 8, 24), meshM);
    ring.rotation.x = Math.PI / 2;
    disc.add(ring);
    disc.position.y = h * 0.25;
    body.add(disc);
  }

  if (opts.horizontal) {
    body.rotation.z = -Math.PI / 2;
    body.position.set(-h / 2, 0, 0);
  }
  g.add(body);
  return shadowed(g);
}

export function makePipeStand(standH: number, legsH: number, pipeR: number): THREE.Group {
  const B = new Builder();
  const woodM = paintedWood({ base: "#8b562b", metres: 0.6, box: true, width: 0.08, len: 0 });
  const ironM = paintedMetal("#394352", { rough: 0.45, metal: 0.55 });
  B.box(0.46, standH, 0.38, woodM, 0, standH / 2, 0, 0.02);
  const colY = standH + legsH;
  const ring = new THREE.TorusGeometry(pipeR + 0.015, 0.012, 10, 28);
  ring.rotateX(Math.PI / 2);
  B.put(ring, ironM, [0, colY, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const x0 = Math.cos(a) * 0.17, z0 = Math.sin(a) * 0.14;
    const x1 = Math.cos(a) * (pipeR + 0.015), z1 = Math.sin(a) * (pipeR + 0.015);
    const dx = x1 - x0, dy = legsH, dz = z1 - z0;
    const len = Math.hypot(dx, dy, dz);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const eu = new THREE.Euler().setFromQuaternion(q);
    B.cyl(0.012, len, ironM, (x0 + x1) / 2, standH + dy / 2, (z0 + z1) / 2, [eu.x, eu.y, eu.z], 10);
  }
  return shadowed(B.done());
}

export function makeWireSieve(): THREE.Group {
  const g = new THREE.Group();
  const woodM = paintedWood({ base: "#a06636", metres: 0.4, box: false, width: 0.06, len: 0 });
  const rustM = paintedMetal("#985030", { rough: 0.55, metal: 0.55 });
  const B = new Builder();
  B.cyl(0.016, 0.13, woodM, 0, -0.01, 0);
  B.cyl(0.011, 0.08, rustM, 0, -0.085, 0);
  const rim = new THREE.TorusGeometry(0.082, 0.008, 10, 28);
  rim.rotateX(Math.PI / 2);
  B.put(rim, rustM, [0, -0.14, 0]);
  g.add(B.done());

  const screen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.006, 20),
    new THREE.MeshStandardMaterial({ color: "#b66842", roughness: 0.45, metalness: 0.65, wireframe: true })
  );
  screen.position.y = -0.14;
  g.add(screen);
  return shadowed(g);
}

export function makeCaliper(): THREE.Group {
  const B = new Builder();
  const brassM = paintedMetal("#e0ae38", { rough: 0.28, metal: 0.75 });
  B.ball(0.018, brassM, 0, 0, 0);
  B.box(0.012, 0.12, 0.010, brassM, -0.03, -0.055, 0, 0.003, [0, 0, -0.35]);
  B.box(0.012, 0.12, 0.010, brassM, 0.03, -0.055, 0, 0.003, [0, 0, 0.35]);
  return shadowed(B.done());
}

export function makeChalk(): THREE.Group {
  const B = new Builder();
  const chalkM = flatPaint("#fbf8f0", 0.92);
  B.cyl(0.011, 0.09, chalkM, 0, 0.02, 0, [0, 0, 0], 12, 0.008);
  return shadowed(B.done());
}

export function makeRivetingHammer(): THREE.Group {
  const B = new Builder();
  const handleM = paintedWood({ base: "#a46a3a", metres: 0.4, box: false, width: 0.06, len: 0 });
  const steelM = paintedMetal("#5e6a7c", { rough: 0.35, metal: 0.72 });
  B.cyl(0.014, 0.17, handleM, 0, 0.05, 0);
  B.box(0.034, 0.034, 0.092, steelM, 0, 0.132, 0, 0.006);
  B.cyl(0.015, 0.025, steelM, 0, 0.132, 0.048, [Math.PI / 2, 0, 0], 14);
  return shadowed(B.done());
}

export function makeMatch(): { g: THREE.Group; flame: THREE.Sprite } {
  const g = new THREE.Group();
  const B = new Builder();
  const stickM = paintedWood({ base: "#d6a868", metres: 0.2, box: true, width: 0.02, len: 0 });
  const tipM = flatPaint("#d93c28", 0.6);
  B.box(0.008, 0.075, 0.008, stickM, 0, 0.036, 0, 0.002);
  B.ball(0.011, tipM, 0, 0.076, 0);
  g.add(B.done());

  const flame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ffb444",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  flame.position.set(0, 0.095, 0);
  flame.scale.setScalar(0.14);
  g.add(flame);
  return { g: shadowed(g), flame };
}

export function makePitchTorch(): { g: THREE.Group; flame: THREE.Group } {
  const g = new THREE.Group();
  const B = new Builder();
  const woodM = paintedWood({ base: "#7c4c26", metres: 0.4, box: false, width: 0.06, len: 0 });
  const ironM = paintedMetal("#3a4250", { rough: 0.45, metal: 0.6 });
  const ragM = flatPaint("#c87e3c", 0.85);
  B.cyl(0.016, 0.27, woodM, 0, 0.09, 0);
  B.cyl(0.028, 0.04, ironM, 0, 0.22, 0, [0, 0, 0], 12, 0.02);
  B.ball(0.036, ragM, 0, 0.25, 0, [1, 1.25, 1]);
  g.add(B.done());

  const flame = new THREE.Group();
  flame.position.set(0, 0.29, 0);
  const core = new THREE.Mesh(
    new THREE.ConeGeometry(0.042, 0.13, 12),
    new THREE.MeshBasicMaterial({ color: "#ffda66", toneMapped: false })
  );
  core.position.y = 0.04;
  flame.add(core);
  const outer = new THREE.Mesh(
    new THREE.ConeGeometry(0.058, 0.17, 12),
    new THREE.MeshBasicMaterial({ color: "#ff6e20", transparent: true, opacity: 0.65, toneMapped: false })
  );
  outer.position.y = 0.055;
  flame.add(outer);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ff9a38",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  glow.scale.setScalar(0.38);
  glow.position.y = 0.05;
  flame.add(glow);
  g.add(flame);
  return { g: shadowed(g), flame };
}

export function makeFoghorn(): {
  g: THREE.Group;
  lever: THREE.Group;
  bellows: THREE.Mesh;
} {
  const g = new THREE.Group();
  const B = new Builder();
  const woodM = paintedWood({ base: "#9a5d2e", metres: 0.9, box: true, width: 0.12, len: 0, nails: true });
  const wheelM = paintedWood({ base: "#5e361a", metres: 0.6, box: false, width: 0.08, len: 0 });
  const brassM = paintedMetal("#eab232", { rough: 0.24, metal: 0.78 });
  const ironM = paintedMetal("#384250", { rough: 0.42, metal: 0.55 });
  const leatherM = flatPaint("#7e3d28", 0.72);

  B.box(0.74, 0.08, 0.52, woodM, 0, 0.24, 0, 0.015);
  for (const sx of [-0.28, 0.28]) {
    for (const sz of [-0.28, 0.28]) {
      B.cyl(0.18, 0.055, wheelM, sx, 0.18, sz, [Math.PI / 2, 0, 0], 18);
      const tire = new THREE.TorusGeometry(0.18, 0.014, 8, 22);
      B.put(tire, ironM, [sx, 0.18, sz]);
    }
  }

  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const rad = 0.055 + 0.29 * Math.pow(t, 2.3);
    pts.push(new THREE.Vector2(rad, t * 0.96));
  }
  const bellGeo = new THREE.LatheGeometry(pts, 32);
  bellGeo.rotateZ(-Math.PI / 2 + 0.18);
  B.put(bellGeo, brassM, [-0.14, 0.68, 0]);
  const rim = new THREE.TorusGeometry(0.345, 0.018, 10, 32);
  rim.rotateY(Math.PI / 2);
  rim.rotateZ(0.18);
  B.put(rim, brassM, [0.78, 0.85, 0]);
  B.box(0.08, 0.44, 0.14, ironM, 0.08, 0.48, 0, 0.01);
  B.box(0.38, 0.04, 0.34, woodM, -0.22, 0.30, 0, 0.01);
  g.add(B.done());

  const bellows = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.32, 16), leatherM);
  bellows.position.set(-0.22, 0.48, 0);
  bellows.castShadow = true;
  bellows.receiveShadow = true;
  g.add(bellows);

  const lever = new THREE.Group();
  lever.position.set(-0.22, 0.72, -0.04);
  const LB = new Builder();
  LB.box(0.32, 0.04, 0.04, woodM, -0.14, 0, 0, 0.008);
  LB.cyl(0.022, 0.14, ironM, -0.26, 0, 0, [Math.PI / 2, 0, 0]);
  lever.add(LB.done());
  g.add(lever);

  return { g: shadowed(g), lever, bellows };
}

export function makeGoldCrate(w: number, d: number, h: number): { g: THREE.Group; bars: THREE.Group } {
  const g = new THREE.Group();
  const B = new Builder();
  const crateM = paintedWood({ base: "#a66c38", metres: 0.7, box: true, width: 0.10, len: 0, nails: true });
  const ironM = paintedMetal("#3c4656", { rough: 0.42, metal: 0.5 });
  B.box(w, h, d, crateM, 0, h / 2, 0, 0.015);
  B.box(w + 0.02, 0.05, d + 0.02, ironM, 0, h - 0.04, 0, 0.008);
  g.add(B.done());

  const bars = new THREE.Group();
  bars.position.set(0, h, 0);
  const goldM = paintedMetal("#ffd034", { rough: 0.20, metal: 0.85 });
  const GB = new Builder();
  const rows = [4, 3, 2, 1];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const bx = (i - (n - 1) / 2) * 0.11;
      const by = 0.026 + r * 0.046;
      GB.box(0.095, 0.044, 0.22, goldM, bx, by, 0, 0.008);
    }
  });
  bars.add(GB.done());
  g.add(bars);
  return { g: shadowed(g), bars };
}

export function makeBrazier(h: number, r: number): { g: THREE.Group; glow: THREE.Sprite } {
  const g = new THREE.Group();
  const B = new Builder();
  const ironM = paintedMetal("#2f3744", { rough: 0.48, metal: 0.55 });
  const coalM = new THREE.MeshStandardMaterial({
    color: "#3a140c",
    emissive: "#ff6614",
    emissiveIntensity: 2.2,
    roughness: 0.85,
  });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    B.cyl(0.018, h - 0.08, ironM, Math.cos(a) * r * 0.72, (h - 0.08) / 2, Math.sin(a) * r * 0.72, [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14]);
  }
  const bowl = new THREE.CylinderGeometry(r, r * 0.58, 0.16, 18);
  B.put(bowl, ironM, [0, h - 0.06, 0]);
  B.ball(r * 0.78, coalM, 0, h - 0.01, 0, [1, 0.35, 1]);
  g.add(B.done());

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ff9a3a",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  glow.position.set(0, h + 0.10, 0);
  glow.scale.setScalar(0.75);
  g.add(glow);
  return { g: shadowed(g), glow };
}

export function makeGlassLantern(postH = 1.95): {
  g: THREE.Group;
  whole: THREE.Group;
  shards: THREE.Group;
  halo: THREE.Sprite;
  bulbMat: THREE.MeshBasicMaterial;
} {
  const g = new THREE.Group();
  const B = new Builder();
  const ironM = paintedMetal("#2f3846", { rough: 0.42, metal: 0.58 });
  const brassM = paintedMetal("#d8a63c", { rough: 0.30, metal: 0.72 });
  B.cyl(0.04, postH, ironM, 0, postH / 2, 0);
  B.cyl(0.11, 0.08, ironM, 0, 0.04, 0, [0, 0, 0], 10, 0.06);
  B.box(0.28, 0.045, 0.05, ironM, 0.11, postH - 0.04, 0, 0.008);
  B.cyl(0.11, 0.06, brassM, 0.22, postH - 0.14, 0, [0, 0, 0], 8, 0.03);
  g.add(B.done());

  const whole = new THREE.Group();
  whole.position.set(0.22, postH - 0.28, 0);
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe59c", toneMapped: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), bulbMat);
  whole.add(bulb);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.072, 0.20, 8),
    new THREE.MeshStandardMaterial({
      color: "#d9f4ff",
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.48,
    })
  );
  whole.add(glass);
  const cage = new Builder();
  cage.cyl(0.095, 0.025, brassM, 0, -0.11, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    cage.cyl(0.007, 0.22, ironM, Math.cos(a) * 0.092, 0, Math.sin(a) * 0.092);
  }
  whole.add(cage.done());
  g.add(whole);

  const shards = new THREE.Group();
  shards.position.set(0.22, postH - 0.28, 0);
  shards.visible = false;
  const shardM = new THREE.MeshBasicMaterial({ color: "#dff6ff", transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const sm = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 3), shardM);
    sm.userData = {
      vx: Math.cos(i * 1.9) * (0.9 + (i % 3) * 0.45),
      vy: 0.4 + (i % 4) * 0.42,
      vz: Math.sin(i * 2.3) * (0.8 + (i % 2) * 0.5),
      rx: (i % 5) * 0.4,
      ry: (i % 3) * 0.6,
    };
    shards.add(sm);
  }
  g.add(shards);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ffcf70",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  halo.position.set(0.22, postH - 0.28, 0);
  halo.scale.setScalar(0.45);
  g.add(halo);

  return { g: shadowed(g), whole, shards, halo, bulbMat };
}

export function makeLighthouse(h = 11.5): THREE.Group {
  const g = new THREE.Group();
  const B = new Builder();
  const whiteM = paintedStone({ base: "#f4eee2", metres: 2.0, cracks: 2, seed: 7 });
  const redM = flatPaint("#d94028", 0.72);
  const darkM = paintedMetal("#252d3c", { rough: 0.4, metal: 0.6 });
  const rockM = paintedStone({ base: "#5e6872", metres: 2.5, cracks: 3, seed: 13 });

  B.ball(2.8, rockM, 0, 0.6, 0, [1.4, 0.55, 1.2]);
  const bands = 5;
  const bandH = h / bands;
  for (let i = 0; i < bands; i++) {
    const r0 = 1.15 - (i / bands) * 0.42;
    const r1 = 1.15 - ((i + 1) / bands) * 0.42;
    B.cyl(r0, bandH + 0.02, i % 2 === 0 ? whiteM : redM, 0, 1.2 + (i + 0.5) * bandH, 0, [0, 0, 0], 18, r1);
  }
  const topY = 1.2 + h;
  B.cyl(0.95, 0.25, darkM, 0, topY + 0.12, 0, [0, 0, 0], 18);
  B.cyl(0.55, 0.9, new THREE.MeshBasicMaterial({ color: "#ffe794", toneMapped: false }), 0, topY + 0.7, 0, [0, 0, 0], 16);
  B.cyl(0.75, 0.7, darkM, 0, topY + 1.45, 0, [0, 0, 0], 16, 0.05);
  g.add(B.done());
  return shadowed(g);
}

export function makeBleacher(w = 2.6, seatY = 0.44, backZOff = -0.36): THREE.Group {
  const B = new Builder();
  const plankM = paintedWood({ base: "#9e6736", metres: 1.0, box: true, width: 0.12, len: 0, nails: true });
  const legM = paintedWood({ base: "#6b4120", metres: 0.8, box: true, width: 0.09, len: 0 });
  B.box(w, 0.06, 0.44, plankM, 0, seatY - 0.03, 0, 0.012);
  for (const sx of [-w * 0.42, 0, w * 0.42]) {
    B.box(0.08, seatY - 0.05, 0.36, legM, sx, (seatY - 0.05) / 2, 0, 0.01);
    B.box(0.07, 0.65, 0.07, legM, sx, seatY + 0.26, backZOff, 0.01);
  }
  B.box(w, 0.14, 0.05, plankM, 0, seatY + 0.48, backZOff + 0.02, 0.01);
  return shadowed(B.done());
}
