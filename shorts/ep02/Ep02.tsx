// ep02 · THE SHORT: "The Hollow Log That Blew A Hurricane" (90.96 s, 1080x1920 @ 30 fps).
// 2D card characters in 4 painted 3D places, word-by-word subtitles from Gemini-aligned words_en.json, user-trimmed VO audio.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { activeCast } from "./acting";
import { BEATS, FPS, HEIGHT, WIDTH, shortCam } from "./layout";
import { WORDS_EN } from "./words_data";

export type Ep02Props = {
  skeleton?: boolean;
  /** false = no captions (for clean render / flaw scan) */
  captions?: boolean;
  /** true = include manual VO audio track */
  audio?: boolean;
};

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("ep02 skies and textures"));

  useEffect(() => {
    (async () => {
      try {
        await W.load();
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  // 1) Pure camera placement
  const s = shortCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll ?? 0));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 2500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  // 2) Update world sets, lights, props & animations
  const e = W.update(F, cam);

  // 3) Build active 2D card characters in local D space
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    const actors = activeCast(F);
    const gs = actors.map((c) => {
      const g = buildCharacter(c.pose, c.style, env);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e, F);
    invalidate();
    return () => {
      gs.forEach((g) => {
        W.chars.remove(g);
        disposeCharacter(g);
      });
    };
  });

  return null;
};

/** WinkLore word-by-word subtitles: 1 white word, thick black outline, centered at y = 1344 (70% height), hard change */
const Captions: React.FC = () => {
  const F = useCurrentFrame();
  const t = F / FPS;
  const word =
    WORDS_EN.find((w) => t >= w.a && t < w.b + 0.04) ??
    WORDS_EN.find((w, i) => t >= w.a && (i === WORDS_EN.length - 1 || t < WORDS_EN[i + 1].a));
  if (!word) return null;
  const clean = word.w.replace(/^["']|["']$/g, "");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1344,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Arial Black', Impact, 'Segoe UI Black', sans-serif",
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.05,
          letterSpacing: "0.01em",
          color: "#ffffff",
          WebkitTextStroke: "10px #121018",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(12,10,18,0.88), 0 14px 26px rgba(0,0,0,0.45)",
          transform: "translateY(-50%)",
          padding: "0 56px",
        }}
      >
        {clean}
      </div>
    </AbsoluteFill>
  );
};

/** 6-frame light cross-fades (Day->Night f599, Night->Dawn f880) + circular shape cross-fade into Place D X-Ray (f1634) */
const Transitions: React.FC = () => {
  const F = useCurrentFrame();
  // Day -> Night (f599) and Night -> Dawn (f880) soft 6-frame dip
  const fadeAt = (mark: number, col: string) => {
    const d = Math.abs(F - mark);
    if (d > 4) return null;
    const op = Math.max(0, 1 - d / 4) * 0.72;
    return <AbsoluteFill style={{ backgroundColor: col, opacity: op, pointerEvents: "none" }} />;
  };
  // Shape cross-fade iris wipe into Place D X-Ray Cutaway at f1634
  const dCut = Math.abs(F - BEATS.s14Well);
  const iris =
    dCut <= 6 ? (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(16,26,64,0) ${Math.round((dCut / 6) * 75)}%, rgba(16,26,64,0.88) ${Math.round((dCut / 6) * 75 + 16)}%)`,
          pointerEvents: "none",
        }}
      />
    ) : null;

  return (
    <>
      {fadeAt(BEATS.s05Night, "#1c243d")}
      {fadeAt(BEATS.s07Dawn, "#f6d9be")}
      {iris}
    </>
  );
};

export const Ep02: React.FC<Ep02Props> = ({ skeleton, captions = true, audio = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#cbe0f2" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 87.7, near: 0.05, far: 2500 }}
    >
      <Inner skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    {/* Subtle edge vignette per look_and_light.md */}
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 84% 76% at 50% 48%, rgba(0,0,0,0) 68%, rgba(24,20,34,0.16) 100%)",
        pointerEvents: "none",
      }}
    />
    <Transitions />
    {captions && <Captions />}
    {audio && <Audio src={staticFile("ep02_voice_en.mp3")} />}
  </AbsoluteFill>
);
