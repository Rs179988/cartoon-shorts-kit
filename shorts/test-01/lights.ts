// test-01 · LIGHTS: 4 Three.js 0.187 presets (pierDay, shopNight, dawnPier, xray) with Poly Haven PMREM IBL, painted sky & S19 amber flash.
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";
import type { PlaceKey } from "./layout";

export type ShotPreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  sea: SeaColors;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<PlaceKey, ShotPreset> = {
  pierDay: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [0.58, 0.68, 0.54], strength: 3.4, fill: 1.45, warm: "#fff2d8", soft: 1.6 },
    env: 0.34,
    bg: 1.0,
    blur: 0,
    fog: [120, 1400],
    fogColor: "#cbe3f2",
    shadow: "#364c94",
    satur: 0.14,
    skyTint: "#ffffff",
    skyCol: "#dce9fc",
    groundCol: "#ecd6b6",
    expo: 1.0,
    sea: {
      near: "#0b91aa",
      far: "#23bbc6",
      crest: "#66e8e0",
      sky: "#3da6e4",
      horizon: "#a6e6ea",
      foam: "#ffffff",
      stroke: 1.0,
      sunGlint: 0.65,
      fog: "#c2e4ee",
      fogD: [260, 1800],
      warm: 0.12,
    },
    character: { shadow: "#2b3872", strength: 0.50, length: 1.4, color: "#fff2e2", ambient: "#b6c5e6" },
    painted: { top: "#388ce2", hor: "#ffe2be", paint: 1.0, halo: 0.85 },
  },
  shopNight: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.46, 0.44, 0.78], strength: 1.25, fill: 1.08, warm: "#8da9ff", soft: 2.2 },
    env: 0.28,
    bg: 0.55,
    blur: 0,
    fog: [60, 900],
    fogColor: "#284692",
    shadow: "#162448",
    satur: 0.12,
    skyTint: "#d2e0ff",
    skyCol: "#4874eb",
    groundCol: "#283e8e",
    expo: 1.04,
    sea: {
      near: "#134da6",
      far: "#1e59b2",
      crest: "#3d8cde",
      sky: "#3566c4",
      horizon: "#5c8ee0",
      foam: "#d6e6ff",
      stroke: 0.9,
      sunGlint: 1.1,
      fog: "#385cae",
      fogD: [160, 1400],
      warm: 0.25,
    },
    character: { shadow: "#0a1026", strength: 0.52, length: 1.0, color: "#cad6f8", ambient: "#7a8cc6" },
    painted: { top: "#15287c", hor: "#4878d6", paint: 1.0, halo: 0 },
  },
  dawnPier: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.26, 0.40, 0.88], strength: 3.5, fill: 1.38, warm: "#ffe6ca", soft: 1.8 },
    env: 0.30,
    bg: 1.0,
    blur: 0,
    fog: [110, 1300],
    fogColor: "#e2ebf6",
    shadow: "#40509a",
    satur: 0.28,
    skyTint: "#ffffff",
    skyCol: "#dde7fa",
    groundCol: "#f4ded0",
    expo: 1.0,
    sea: {
      near: "#12a0b4",
      far: "#3ac6ca",
      crest: "#7bf0e2",
      sky: "#62b4ea",
      horizon: "#c4ecee",
      foam: "#ffffff",
      stroke: 1.0,
      sunGlint: 0.55,
      fog: "#d8eaf2",
      fogD: [240, 1700],
      warm: 0.18,
    },
    character: { shadow: "#2d335c", strength: 0.50, length: 1.9, color: "#fff0e6", ambient: "#b2bfe2" },
    painted: { top: "#4c98e6", hor: "#ffd8ca", paint: 1.0, halo: 0.82 },
  },
  xray: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [0.35, 0.65, 0.72], strength: 2.4, fill: 1.35, warm: "#cfe2ff", soft: 2.0 },
    env: 0.42,
    bg: 0.45,
    blur: 0,
    fog: [35, 140],
    fogColor: "#172452",
    shadow: "#0c1228",
    satur: 0.25,
    skyTint: "#283d7c",
    skyCol: "#3c5ab2",
    groundCol: "#1c2856",
    expo: 1.12,
    sea: {
      near: "#0f152a",
      far: "#141d3c",
      crest: "#284070",
      sky: "#141b36",
      horizon: "#1d274e",
      foam: "#4868a8",
      stroke: 0.5,
      sunGlint: 0.2,
      fog: "#11162c",
      fogD: [30, 120],
      warm: 0.0,
    },
    character: { shadow: "#0a1026", strength: 0.4, length: 1.0, color: "#dce8ff", ambient: "#5a6fa8" },
    painted: { top: "#152354", hor: "#2e4b96", paint: 1.0, halo: 0 },
  },
};

export type PointLamp = { pos: [number, number, number]; color: string; strength: number; reach: number };
export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
  lamps: PointLamp[];
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
};

export const haloTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.12, "rgba(255,255,255,0.62)");
    gr.addColorStop(0.32, "rgba(255,255,255,0.26)");
    gr.addColorStop(0.62, "rgba(255,255,255,0.08)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = {
  light: Light;
  sky: SkyBlend | null;
  halo: THREE.Sprite;
  load: (url: (h: PlaceKey) => string) => Promise<void>;
  blend: (
    a: PlaceKey,
    b: PlaceKey,
    k: number,
    flash?: number
  ) => { sea: SeaColors; sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number };
};

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe2c4", "#1fb3bd", "#ffb050");
  const A0 = PRESETS.pierDay;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);
  let urlOf: (h: PlaceKey) => string = () => "";

  const PP = palette("#efe2c4", "#1fb3bd", "#ffb050");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial;
  pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    .replace(
      "vec3 c = mix(uH, uA, pow(h, 0.45));",
      "vec3 cr = mix(vec3(1.0, 0.95, 0.84), uH * 1.1, uNight), az = mix(vec3(0.50, 0.77, 0.99), mix(uH, uA, 0.5), uNight); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.13 ? mix(cr, az, smoothstep(0.03, 0.13, h)) : mix(az, uA, pow((h - 0.13) / 0.87, 0.75)));"
    )
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.98, 0.82, 0.72)")
    .replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 0.99, 0.96)")
    .replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;")
    .replace("c = mix(c, cloud, m * 0.9);", "c = mix(c, mix(cloud, uA * 2.2 + 0.02, uNight), m * 0.9 * (1.0 - 0.45 * uNight));")
    .replace(
      "vec3(1.0, 0.85, 0.6) * (0.45 * pow(s, 6.0) + 0.9 * pow(s, 48.0))",
      "vec3(1.0, 0.72, 0.42) * (0.2 * pow(s, 12.0) + 0.55 * pow(s, 120.0))"
    );
  pm.uniforms.uPaint = { value: 1 };
  pm.uniforms.uNight = { value: 0 };
  pm.needsUpdate = true;

  const envs: Partial<Record<PlaceKey, { env: THREE.Texture; az: number }>> = {};
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ffb060",
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      transparent: true,
    })
  );
  halo.renderOrder = -8;
  halo.frustumCulled = false;
  scene.add(halo);

  const L: Lights = {
    light,
    sky: null,
    halo,
    load: async (url) => {
      urlOf = url;
      const keys: PlaceKey[] = ["pierDay", "shopNight", "dawnPier", "xray"];
      const uniqueUrls = Array.from(new Set(keys.map(url)));
      L.sky = await skyBlend(scene, gl, uniqueUrls, { envCap: 3 });

      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      const cache = new Map<string, { env: THREE.Texture; az: number }>();
      for (const h of keys) {
        const u = url(h);
        if (!cache.has(u)) {
          const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(u);
          const img = t.image as unknown as { data: Float32Array; width: number; height: number };
          let best = -1;
          let bi = 0;
          for (let i = 0; i < img.width * img.height; i++) {
            const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2];
            if (l > best) {
              best = l;
              bi = i;
            }
          }
          const d2 = new Float32Array(img.data.length);
          for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
          const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType);
          noSun.mapping = THREE.EquirectangularReflectionMapping;
          noSun.flipY = t.flipY;
          noSun.minFilter = noSun.magFilter = THREE.LinearFilter;
          noSun.needsUpdate = true;
          const pmGen = new THREE.PMREMGenerator(gl);
          cache.set(u, {
            env: pmGen.fromEquirectangular(noSun).texture,
            az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI,
          });
          pmGen.dispose();
          noSun.dispose();
          t.dispose();
        }
        envs[h] = cache.get(u)!;
      }
    },
    blend: (a, b, k, flash = 0) => {
      const A = PRESETS[a];
      const B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun)
        .normalize()
        .lerp(new THREE.Vector3(...B.light.sun).normalize(), k)
        .normalize();
      light.move(sun);
      const baseWarm = mixC(A.light.warm, B.light.warm, k);
      light.sun.color.set(mixC(baseWarm, "#ffad42", flash * 0.7));
      light.sun.intensity = mixN(A.light.strength, B.light.strength, k) * (1 + 0.55 * flash);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k));
      light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k));
      light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k) * (1 + 0.3 * flash);

      const f = scene.fog as THREE.Fog;
      f.color.set(mixC(mixC(A.fogColor, B.fogColor, k), "#ffd490", flash * 0.65));
      f.near = mixN(A.fog[0], B.fog[0], k);
      f.far = mixN(A.fog[1], B.fog[1], k);

      if (L.sky) {
        L.sky.set(
          { url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k
        );
      }

      const h = k < 0.5 ? a : b;
      const E = envs[h];
      if (E) {
        scene.environment = E.env;
        const Ps = PRESETS[h].light.sun;
        scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0);
      }

      const cam = scene.userData.camera as THREE.Camera | undefined;
      const hk = mixN(A.painted.halo, B.painted.halo, k);
      const lo = 1 - Math.min(1, Math.max(0, (sun.y - 0.12) / 0.4));
      halo.visible = !!cam && hk > 0.05;
      if (cam) {
        halo.position.copy(cam.position).addScaledVector(sun, 700);
        halo.scale.setScalar(700 * 0.22);
      }
      (halo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.3 * hk * (0.5 + 0.5 * lo));
      (halo.material as THREE.SpriteMaterial).color.set(light.sun.color);

      PP.skyTop.set(mixC(mixC(A.painted.top, B.painted.top, k), "#ffaa48", flash * 0.55));
      PP.horizon.set(mixC(mixC(A.painted.hor, B.painted.hor, k), "#ffe29c", flash * 0.75));
      pm.uniforms.uK.value = Math.min(1, hk + 0.45 * flash);
      pm.uniforms.uPaint.value = mixN(A.painted.paint, B.painted.paint, k);
      const nightMix = mixN(a === "shopNight" || a === "xray" ? 1 : 0, b === "shopNight" || b === "xray" ? 1 : 0, k);
      pm.uniforms.uNight.value = nightMix * (1 - flash);
      paint.visible = pm.uniforms.uPaint.value > 0.01;

      const ma = A.sea;
      const mb = B.sea;
      const sea: SeaColors = {
        near: mixC(ma.near, mb.near, k),
        far: mixC(ma.far, mb.far, k),
        crest: mixC(ma.crest, mb.crest, k),
        sky: mixC(ma.sky, mb.sky, k),
        horizon: mixC(ma.horizon, mb.horizon, k),
        foam: mixC(ma.foam, mb.foam, k),
        stroke: mixN(ma.stroke, mb.stroke, k),
        sunGlint: mixN(ma.sunGlint, mb.sunGlint, k),
        fog: mixC(ma.fog, mb.fog, k),
        fogD: [mixN(ma.fogD[0], mb.fogD[0], k), mixN(ma.fogD[1], mb.fogD[1], k)],
        warm: mixN(ma.warm ?? 0, mb.warm ?? 0, k),
      };
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        lamps: [],
        shadow: mixC(A.character.shadow, B.character.shadow, k),
        shadowStrength: mixN(A.character.strength, B.character.strength, k),
        shadowLength: mixN(A.character.length, B.character.length, k),
        color: mixC(mixC(A.character.color, B.character.color, k), "#ffdd98", flash * 0.5),
        ambient: mixC(A.character.ambient, B.character.ambient, k),
      };
      return { sea, sun, sunCol, character, expo: mixN(A.expo, B.expo, k) + 0.16 * flash };
    },
  };
  return L;
};

export const skyUrls = (sf: (p: string) => string) => (h: PlaceKey) => sf(PRESETS[h].hdr);
