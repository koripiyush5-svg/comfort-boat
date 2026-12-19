'use client';

import React, { useEffect, useState, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { SkyEnvironment } from './SkyEnvironment';
import { MarblePillars } from './MarblePillars';
import { ReflectiveWater } from './ReflectiveWater';
import { FloralPortal } from './FloralPortal';
import { CrystalHeart, type CrystalTint } from './CrystalHeart';
import { FloatingPetals } from './FloatingPetals';
import { CameraController } from './CameraController';

export interface EntranceTimelineRefs {
  introProgress: React.MutableRefObject<number>;
  fogReveal: React.MutableRefObject<number>;
  portalReveal: React.MutableRefObject<number>;
  heartReveal: React.MutableRefObject<number>;
  petalsReveal: React.MutableRefObject<number>;
  heartGlow: React.MutableRefObject<number>;
  heartDissolve: React.MutableRefObject<number>;
  petalSwirl: React.MutableRefObject<number>;
  transitionProgress: React.MutableRefObject<number>;
}

interface EntranceSceneProps {
  timeline: EntranceTimelineRefs;
  heartTint: CrystalTint;
  isMobile: boolean;
  reducedMotion: boolean;
  onSceneReady: () => void;
}

function DynamicFog({ fogReveal }: { fogReveal: React.MutableRefObject<number> }) {
  useFrame(({ scene }) => {
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      const r = THREE.MathUtils.smoothstep(fogReveal.current, 0, 1);
      // Starts dreamy opaque pearl mist, then gracefully lifts to reveal pillars & horizon
      fog.near = THREE.MathUtils.lerp(3.5, 11.5, r);
      fog.far = THREE.MathUtils.lerp(13.5, 42, r);
    }
  });
  return <fog attach="fog" args={['#fcebf1', 11, 42]} />;
}

function SceneReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      onReady();
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

function hasWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function EntranceScene({
  timeline,
  heartTint,
  isMobile,
  reducedMotion,
  onSceneReady,
}: EntranceSceneProps) {
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (!hasWebGLSupport()) {
      setWebglOk(false);
      onSceneReady();
    }
  }, [onSceneReady]);

  if (!webglOk || contextLost) {
    // Graceful luxury non-WebGL fallback matching the palette
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-[#eed6e4] via-[#fce4ec] to-[#fff9f5]">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 75% 22%, rgba(255,244,225,0.9), transparent 52%), radial-gradient(circle at 50% 50%, rgba(248,187,208,0.45), transparent 65%)',
          }}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows
        dpr={isMobile ? [1, 1.4] : [1, 2]}
        camera={{ position: [0, 0.08, 12.6], fov: 38, near: 0.1, far: 140 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={['#f9e6ee']} />
        <DynamicFog fogReveal={timeline.fogReveal} />

        {/* Dreamy procedural HDR lighting environment for diamond crystal refraction & champagne gold */}
        <Environment resolution={256} frames={1} environmentIntensity={0.95}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff6ec"
            position={[8, 6, 4]}
            scale={[10, 8, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.9}
            color="#ffd1e4"
            position={[0, 8, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={18}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#ffedf4"
            position={[-9, 2, 6]}
            scale={[10, 6, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#fce4ec"
            position={[0, -5, 4]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[24, 24, 1]}
          />
          <Lightformer
            form="circle"
            intensity={3.0}
            color="#ffffff"
            position={[5, 3, -6]}
            scale={4}
          />
        </Environment>

        {/* Soft luxury wedding lighting rig */}
        <hemisphereLight args={['#fff6fa', '#f2cad8', 1.15]} />
        <ambientLight intensity={0.35} color="#fff7fa" />

        {/* Golden sunlight key from upper right */}
        <directionalLight
          position={[8, 9, 6]}
          intensity={1.85}
          color="#fff0dd"
          castShadow
          shadow-mapSize-width={isMobile ? 512 : 1024}
          shadow-mapSize-height={isMobile ? 512 : 1024}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={8}
          shadow-camera-bottom={-6}
          shadow-bias={-0.0005}
        />

        {/* Delicate blush fill from left */}
        <directionalLight position={[-7, 4, 5]} intensity={0.72} color="#ffd5e5" />

        {/* Warm rim backlight highlighting the crystal heart & floral crest */}
        <directionalLight position={[0, 3, -9]} intensity={1.1} color="#ffeaf1" />

        <Suspense fallback={null}>
          <SkyEnvironment />
          <MarblePillars reveal={timeline.fogReveal} />
          <ReflectiveWater isMobile={isMobile} />
          <FloralPortal reveal={timeline.portalReveal} />
          <CrystalHeart
            reveal={timeline.heartReveal}
            glow={timeline.heartGlow}
            dissolve={timeline.heartDissolve}
            tint={heartTint}
            isMobile={isMobile}
          />
          {/* Dreamy floating golden-blush light motes inspired by Noomo ValenTime */}
          <Sparkles
            count={isMobile ? 28 : 56}
            scale={[10, 6, 7]}
            size={isMobile ? 1.8 : 2.5}
            speed={0.28}
            opacity={0.62}
            color="#fff2e6"
            position={[0, 0.35, 0.2]}
          />
          <FloatingPetals
            reveal={timeline.petalsReveal}
            swirl={timeline.petalSwirl}
            isMobile={isMobile}
          />
          <SceneReadySignal onReady={onSceneReady} />
        </Suspense>

        <CameraController
          introProgress={timeline.introProgress}
          transitionProgress={timeline.transitionProgress}
          reducedMotion={reducedMotion}
        />

        {/* Restrained cinematic bloom & soft blush vignette */}
        <EffectComposer multisampling={isMobile ? 0 : 4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.98}
            intensity={0.38}
            radius={0.58}
          />
          <Vignette eskil={false} offset={0.28} darkness={0.16} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
