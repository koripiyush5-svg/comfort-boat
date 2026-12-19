'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface CameraControllerProps {
  /** 0 = far atmospheric establishing shot, 1 = hero composition */
  introProgress: React.MutableRefObject<number>;
  /** 0 = hero framing, 1 = flown completely through the floral oval portal (scroll-scrubbed!) */
  transitionProgress: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}

/**
 * Noomo ValenTime-inspired camera choreography:
 * Travels smoothly along a CatmullRomCurve3 spline driven by scroll progress,
 * layered with restrained elastic mouse parallax.
 */
export function CameraController({
  introProgress,
  transitionProgress,
  reducedMotion = false,
}: CameraControllerProps) {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const smoothed = useRef({ x: 0, y: 0 });
  const lookTarget = useRef(new THREE.Vector3(0, 0.08, 0));

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pointer.current.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        pointer.current.y = (e.touches[0].clientY / window.innerHeight) * 2 - 1;
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);

  // Build graceful S-arc spline path through the portal (ValenTime signature camera-on-a-path)
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 0.08, 0), // 0.00 - Hero framing (scaled to aspect Z below)
          new THREE.Vector3(1.15, -0.18, -2.55), // 0.30 - Sweep gracefully over reflective water & stepping stones
          new THREE.Vector3(-0.78, 0.24, -4.95), // 0.62 - Curve close past ornate floral frame toward heart
          new THREE.Vector3(0, 0.18, -6.9), // 0.84 - Center directly before the glowing faceted crystal heart
          new THREE.Vector3(0, 0.16, -11.8), // 1.00 - Accelerate cleanly through the oval portal
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 0.1, 0),
          new THREE.Vector3(-0.18, 0.04, 0),
          new THREE.Vector3(0.12, 0.14, 0),
          new THREE.Vector3(0, 0.16, -1.2),
          new THREE.Vector3(0, 0.16, -7.5),
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const posTmp = useMemo(() => new THREE.Vector3(), []);
  const lookTmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const intro = THREE.MathUtils.smoothstep(introProgress.current, 0, 1);
    const scrollP = THREE.MathUtils.clamp(transitionProgress.current, 0, 1);

    // Restrained mouse parallax fading gracefully near portal dive
    const parallaxFactor = reducedMotion ? 0 : (1 - Math.pow(scrollP, 1.8)) * (0.25 + intro * 0.75);
    smoothed.current.x = THREE.MathUtils.lerp(smoothed.current.x, pointer.current.x * 0.62, dt * 2.8);
    smoothed.current.y = THREE.MathUtils.lerp(smoothed.current.y, pointer.current.y * 0.3, dt * 2.8);

    // Responsive aspect pull-back so B [FRAME] A T + clouds + stepping stones fit harmoniously
    const aspect = state.size.width / Math.max(1, state.size.height);
    const baseZ = aspect < 0.75 ? 14.4 : aspect < 1.1 ? 11.8 : 9.95;

    // Sample curved journey point
    curve.getPointAt(scrollP, posTmp);
    lookCurve.getPointAt(scrollP, lookTmp);

    // Intro establishing dolly glides from baseZ + 4.8 → baseZ
    const introZOffset = THREE.MathUtils.lerp(4.8, 0, intro);
    const introYOffset = THREE.MathUtils.lerp(-0.68, 0, intro);

    const targetX = posTmp.x + smoothed.current.x * parallaxFactor;
    const targetY = posTmp.y + introYOffset - smoothed.current.y * parallaxFactor * 0.65;
    const targetZ = baseZ + posTmp.z + introZOffset;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 5.2);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 5.2);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 5.8);

    lookTarget.current.set(
      lookTmp.x + smoothed.current.x * 0.16 * parallaxFactor,
      lookTmp.y - smoothed.current.y * 0.08 * parallaxFactor,
      lookTmp.z
    );
    camera.lookAt(lookTarget.current);
  });

  return null;
}
