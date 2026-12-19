'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createMarbleTexture, createFlutedBumpTexture } from '@/lib/textures';

interface MarblePillarsProps {
  reveal?: React.MutableRefObject<number>;
}

/**
 * Generates a genuinely fluted classical marble column shaft geometry.
 * Optionally slices the top at a graceful diagonal slant (matching the hero broken column behind 'B').
 */
function createFlutedColumnGeometry(
  radius: number,
  height: number,
  flutes = 20,
  slanted = false
): THREE.BufferGeometry {
  const radialSegments = flutes * 4;
  const heightSegments = 8;
  const geo = new THREE.CylinderGeometry(radius * 0.94, radius, height, radialSegments, heightSegments, false);
  const pos = geo.getAttribute('position');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const theta = Math.atan2(z, x);
      const fluteWave = Math.cos(theta * flutes);
      // Concave flute groove with slender fillet ridge
      const fluteDepth = fluteWave > 0 ? fluteWave * 0.036 * radius : 0;
      const scale = (r - fluteDepth) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }

    // Slanted architectural break at the top of the hero left pillar
    if (slanted && y > height * 0.35) {
      const t = (y - height * 0.35) / (height * 0.15);
      const slope = (x / radius) * 0.42;
      pos.setY(i, y + slope * t);
    }
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a smooth chamfered curved marble stepping stone slab.
 */
function createSteppingStoneGeometry(width: number, depth: number, thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(hw, hd) * 0.42;

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.08,
    bevelSegments: 5,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

interface PillarSpec {
  x: number;
  z: number;
  height: number;
  radius: number;
  slanted?: boolean;
}

export function MarblePillars({ reveal }: MarblePillarsProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { marbleMat, stoneMat, heroColGeo, stdColGeo, slabGeos } = useMemo(() => {
    const pillarTex = createMarbleTexture(512, 512, 17, 'warm');
    pillarTex.map.repeat.set(2, 2);
    pillarTex.bumpMap.repeat.set(2, 2);
    const fluteBump = createFlutedBumpTexture(20);

    const stoneTex = createMarbleTexture(512, 512, 91, 'blush');
    stoneTex.map.repeat.set(1.2, 0.8);
    stoneTex.bumpMap.repeat.set(1.2, 0.8);

    const marbleMat = new THREE.MeshStandardMaterial({
      color: '#fdf9f6',
      map: pillarTex.map,
      bumpMap: fluteBump,
      bumpScale: 0.06,
      roughness: 0.36,
      metalness: 0.04,
      envMapIntensity: 0.85,
    });

    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#fbf3f2',
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.18,
      metalness: 0.06,
      envMapIntensity: 1.15,
    });

    const heroColGeo = createFlutedColumnGeometry(0.66, 8.6, 20, true);
    const stdColGeo = createFlutedColumnGeometry(0.55, 7.2, 18, false);

    // Stepping stones ascending gently from foreground straight to beneath the oval floral frame
    const slabGeos = [
      createSteppingStoneGeometry(4.2, 1.55, 0.24),
      createSteppingStoneGeometry(3.5, 1.28, 0.2),
      createSteppingStoneGeometry(2.85, 1.1, 0.18),
      createSteppingStoneGeometry(2.25, 0.96, 0.16),
      createSteppingStoneGeometry(1.75, 0.82, 0.14),
    ];

    return { marbleMat, stoneMat, heroColGeo, stdColGeo, slabGeos };
  }, []);

  // Classical colonnade layout matching the uploaded visual reference
  const pillars: PillarSpec[] = [
    // Hero tall slanted column peeking behind letter 'B'
    { x: -4.85, z: -7.6, height: 8.6, radius: 0.66, slanted: true },
    // Left receding colonnade
    { x: -4.45, z: -13.2, height: 6.1, radius: 0.48 },
    { x: -6.75, z: -18.5, height: 4.9, radius: 0.4 },
    { x: -9.8, z: -23.0, height: 3.9, radius: 0.34 },
    { x: -11.4, z: -24.5, height: 3.1, radius: 0.28 },
    // Right receding colonnade (framing 'A' and 'T')
    { x: 3.55, z: -11.5, height: 5.9, radius: 0.48 },
    { x: 6.2, z: -14.2, height: 6.8, radius: 0.52 },
    { x: 5.1, z: -18.2, height: 4.9, radius: 0.4 },
    { x: 9.2, z: -21.8, height: 4.1, radius: 0.34 },
    { x: 10.6, z: -23.6, height: 3.2, radius: 0.28 },
    // Soft distant framing columns directly behind portal
    { x: -2.4, z: -19.5, height: 3.8, radius: 0.32 },
    { x: 2.3, z: -20.5, height: 3.5, radius: 0.3 },
  ];

  // Marble stepping stones leading from bottom foreground directly underneath the frame
  const stones = [
    { z: 5.5, y: -1.82, scale: 1.08 },
    { z: 3.9, y: -1.75, scale: 1.02 },
    { z: 2.45, y: -1.68, scale: 1.0 },
    { z: 1.15, y: -1.61, scale: 1.0 },
    { z: 0.05, y: -1.55, scale: 1.0 },
  ];

  useFrame(() => {
    const r = reveal ? reveal.current : 1;
    if (groupRef.current) {
      const eased = THREE.MathUtils.smoothstep(r, 0, 1);
      groupRef.current.position.y = THREE.MathUtils.lerp(-0.9, 0, eased);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Classical marble colonnade */}
      {pillars.map((p, idx) => {
        const yBase = -2.25;
        const scaleH = p.slanted ? 1 : p.height / 7.2;
        const scaleR = p.slanted ? 1 : p.radius / 0.55;
        return (
          <group key={idx} position={[p.x, yBase, p.z]}>
            {/* Shaft */}
            <mesh
              geometry={p.slanted ? heroColGeo : stdColGeo}
              material={marbleMat}
              position={[0, p.height / 2, 0]}
              scale={[scaleR, scaleH, scaleR]}
              castShadow
              receiveShadow
            />
            {/* Classical plinth & torus base */}
            <mesh material={marbleMat} position={[0, 0.2, 0]} receiveShadow>
              <cylinderGeometry args={[p.radius * 1.18, p.radius * 1.24, 0.26, 28]} />
            </mesh>
            <mesh material={marbleMat} position={[0, 0.04, 0]} receiveShadow>
              <boxGeometry args={[p.radius * 2.55, 0.22, p.radius * 2.55]} />
            </mesh>
            {/* Simple Doric capital ring on intact columns */}
            {!p.slanted && (
              <>
                <mesh material={marbleMat} position={[0, p.height + 0.08, 0]}>
                  <cylinderGeometry args={[p.radius * 1.16, p.radius * 0.96, 0.2, 24]} />
                </mesh>
                <mesh material={marbleMat} position={[0, p.height + 0.22, 0]}>
                  <boxGeometry args={[p.radius * 2.35, 0.14, p.radius * 2.35]} />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* Veined white marble stepping stones path */}
      {stones.map((s, idx) => (
        <mesh
          key={`stone-${idx}`}
          geometry={slabGeos[idx]}
          material={stoneMat}
          position={[0, s.y, s.z]}
          scale={s.scale}
          receiveShadow
          castShadow
        />
      ))}
    </group>
  );
}
