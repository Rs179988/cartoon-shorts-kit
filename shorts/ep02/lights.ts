// ep02 · LIGHTS: 4 distinct sky & lighting presets + amber skyFlash reaction on S19 big exaggeration ("blasts").
import * as THREE from "three";
import { mountLight, palette, paintedSky, skyBlend, type Light, type SkyBlend } from "../../kit/light";
import type { PlaceId } from "./layout";

type Preset = {
  hdr: string;
  light: { sun: [number, number, number]; strength: number; fill: number; warm: string; soft: number };
  env: number;
  bg: number;
  fog: [number, number];
  fogColor: string;
  skyTint: string;
  skyCol: string;
  groundCol: string;
  expo: number;
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
  painted: { top: string; hor: string; paint: number; halo: number };
  night: number;
};

const PRESETS: Record<PlaceId, Preset> = {
  // Place A: Crisp sunlit alpine waterfall gorge (turquoise spray + warm cedar contrast)
  gorgeDay: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [0.58, 0.74, 0.45], strength: 2.6, fill: 1.05, warm: "#fff0d2", soft: 1.6 },
    env: 0.30, bg: 1.0, fog: [55, 220], fogColor: "#cfe6f6",
    skyTint: "#ffffff", skyCol: "#b7daf8", groundCol: "#d8c4a4", expo: 1.0,
    character: { shadow: "#2d4368", strength: 0.48, length: 1.55, color: "#fff8ec", ambient: "#a2c2e4" },
    painted: { top: "#2c82dc", hor: "#d5eeff", paint: 1, halo: 0.65 },
    night: 0,
  },
  // Place B: Slate-blue moonlit waterfall cliff (#2C2D3E) with warm camp lantern contrast
  cliffNight: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.45, 0.72, -0.52], strength: 1.15, fill: 0.78, warm: "#9fc4ff", soft: 2.0 },
    env: 0.24, bg: 0.45, fog: [24, 95], fogColor: "#26304c",
    skyTint: "#88a8e8", skyCol: "#3a568e", groundCol: "#232a3e", expo: 1.05,
    character: { shadow: "#181d34", strength: 0.42, length: 1.15, color: "#ffd8a6", ambient: "#6a86bd" },
    painted: { top: "#19223c", hor: "#32456e", paint: 1, halo: 0.25 },
    night: 0.75,
  },
  // Place C: Crisp Dawn Smelter Terrace (peach-gold sunrise, dynamically flashes amber on S19 "blasts"!)
  terraceDawn: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [0.76, 0.46, 0.48], strength: 2.55, fill: 1.0, warm: "#ffe2bc", soft: 1.8 },
    env: 0.28, bg: 1.0, fog: [50, 210], fogColor: "#e6e2ee",
    skyTint: "#ffffff", skyCol: "#d2defa", groundCol: "#eed2bc", expo: 1.0,
    character: { shadow: "#482a3e", strength: 0.50, length: 1.85, color: "#fff0de", ambient: "#b0bede" },
    painted: { top: "#428ce2", hor: "#ffd2be", paint: 1, halo: 0.78 },
    night: 0,
  },
  // Place D: Deep indigo optical cutaway chamber (bright cyan torrent vs glowing golden compressed air)
  cutaway: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [0.40, 0.68, 0.85], strength: 2.15, fill: 1.22, warm: "#e6f5ff", soft: 1.5 },
    env: 0.35, bg: 0.32, fog: [26, 98], fogColor: "#141e3c",
    skyTint: "#a6ccff", skyCol: "#2d55a6", groundCol: "#162242", expo: 1.02,
    character: { shadow: "#1a2440", strength: 0.45, length: 1.0, color: "#e8f4ff", ambient: "#7c9ad6" },
    painted: { top: "#0f193c", hor: "#224280", paint: 1, halo: 0.0 },
    night: 0.65,
  },
};

export interface CharacterLight {
  key: { dir: [number, number, number]; color: string; strength: number };
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
}

export interface Lights {
  light: Light;
  sky: SkyBlend | null;
  load: (url: (p: string) => string) => Promise<void>;
  apply: (
    place: PlaceId,
    focus: THREE.Vector3,
    skyFlash?: number
  ) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number; night: number };
}

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe2c4", "#1fb3bd", "#ffb050");
  const A0 = PRESETS.gorgeDay;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 2048, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);

  const PP = palette("#efe2c4", "#1fb3bd", "#ffb050");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial;
  pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    .replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;");
  pm.uniforms.uPaint = { value: 1 };
  pm.uniforms.uNight = { value: 0 };
  pm.needsUpdate = true;

  let urlOf: (p: string) => string = (p) => p;
  let lastHdr = "";
  const amberTop = new THREE.Color("#d96822");
  const amberHor = new THREE.Color("#fff0a8");
  const amberFog = new THREE.Color("#ffcf8e");

  const L: Lights = {
    light,
    sky: null,
    load: async (url) => {
      urlOf = url;
      const uniq = [...new Set(Object.values(PRESETS).map((p) => url(p.hdr)))];
      L.sky = await skyBlend(scene, gl, uniq, { envCap: 0.7 });
      if (L.sky) L.sky.dome.renderOrder = -10;
    },
    apply: (place, focus, skyFlash = 0) => {
      const A = PRESETS[place];
      const sun = new THREE.Vector3(...A.light.sun).normalize();
      light.sunDir.copy(sun);
      light.sun.intensity = A.light.strength + skyFlash * 1.1;
      light.sun.color.set(A.light.warm).lerp(amberHor, skyFlash * 0.65);
      light.sky.intensity = A.light.fill + skyFlash * 0.4;
      light.sky.color.set(A.skyCol).lerp(amberHor, skyFlash * 0.5);
      light.sky.groundColor.set(A.groundCol);
      light.follow(focus, 14);

      const fg = scene.fog as THREE.Fog;
      fg.color.set(A.fogColor).lerp(amberFog, skyFlash * 0.7);
      fg.near = A.fog[0];
      fg.far = A.fog[1];

      if (L.sky) {
        const u = urlOf(A.hdr);
        if (u !== lastHdr) {
          lastHdr = u;
          L.sky.set({ url: u, sunDir: sun, bg: A.bg, tint: new THREE.Color(A.skyTint) }, { url: u, sunDir: sun, bg: A.bg }, 0);
        }
        scene.environmentIntensity = A.env + skyFlash * 0.15;
      }

      PP.skyTop.set(A.painted.top).lerp(amberTop, skyFlash * 0.85);
      PP.horizon.set(A.painted.hor).lerp(amberHor, skyFlash * 0.85);
      pm.uniforms.uK.value = A.painted.halo + skyFlash * 0.55;
      pm.uniforms.uPaint.value = A.painted.paint;
      pm.uniforms.uNight.value = A.night;
      paint.visible = A.painted.paint > 0.01;
      paint.position.copy(focus);

      const sunCol = light.sun.color.clone();
      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        shadow: A.character.shadow,
        shadowStrength: A.character.strength,
        shadowLength: A.character.length,
        color: A.character.color,
        ambient: A.character.ambient,
      };
      return { sun, sunCol, character, expo: A.expo + skyFlash * 0.08, night: A.night };
    },
  };
  return L;
};
