'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createPetalTexture } from '@/lib/textures';

interface FloatingPetalsProps {
  /** 0 = hidden, 1 = visible */
  reveal?: React.MutableRefObject<number>;
  /** 0 = ambient drift, 1 = intense swirling tunnel during portal transition */
  swirl?: React.MutableRefObject<number>;
  isMobile?: boolean;
}

/**
 * Generates an organic curved rose-petal geometry with gentle cupping & heart-notch edge.
 */
function createRosePetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.18);
  shape.bezierCurveTo(0.14, -0.16, 0.22, -0.02, 0.18, 0.14);
  shape.bezierCurveTo(0.13, 0.24, 0.03, 0.25, 0, 0.19);
  shape.bezierCurveTo(-0.03, 0.25, -0.13, 0.24, -0.18, 0.14);
  shape.bezierCurveTo(-0.22, -0.02, -0.14, -0.16, 0, -0.18);

  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural soft wave + cup
    const z = x * x * 1.15 - y * y * 0.4 + Math.sin(x * 8) * 0.015;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

interface PetalSeed {
  x: number;
  y: number;
  z: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  fallSpeed: number;
  swayFreq: number;
  swayAmp: number;
  spinSpeed: number;
  phase: number;
  radius: number;
  color: THREE.Color;
}

export function FloatingPetals({
  reveal,
  swirl,
  isMobile = false,
}: FloatingPetalsProps) {
  const count = isMobile ? 36 : 72;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { petalGeo, petalMat, seeds } = useMemo(() => {
    const petalGeo = createRosePetalGeometry();
    const tex = createPetalTexture();
    const petalMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      color: '#ffd6e5',
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.75,
      sheenColor: '#fff5f8',
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });

    const palette = [
      new THREE.Color('#ffdce8'),
      new THREE.Color('#f7a9c4'),
      new THREE.Color('#ed83a7'),
      new THREE.Color('#fbe7ee'),
      new THREE.Color('#e86d98'),
    ];

    const seeds: PetalSeed[] = [];
    for (let i = 0; i < count; i++) {
      // Layer distribution: some close foreground bokeh petals, mostly mid-ground, some far
      const tier = i < 6 ? 'near' : i < count * 0.72 ? 'mid' : 'far';
      const z =
        tier === 'near'
          ? 4.6 + Math.random() * 2.2
          : tier === 'mid'
            ? -3.5 + Math.random() * 8.0
            : -14 + Math.random() * 10;
      const spreadX = tier === 'near' ? 6.5 : tier === 'mid' ? 11.5 : 15;
      let x = (Math.random() - 0.5) * 2 * spreadX;
      // Push near foreground petals gently to outer corners so they frame the heart cleanly
      if (tier === 'near' && Math.abs(x) < 2.2) {
        x = x < 0 ? -2.6 - Math.random() * 2.4 : 2.6 + Math.random() * 2.4;
      }
      const y = -2.2 + Math.random() * 7.2;
      const scale =
        tier === 'near'
          ? 1.55 + Math.random() * 0.95
          : tier === 'mid'
            ? 0.55 + Math.random() * 0.75
            : 0.35 + Math.random() * 0.45;

      seeds.push({
        x,
        y,
        z,
        scale,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        fallSpeed: 0.22 + Math.random() * 0.32,
        swayFreq: 0.45 + Math.random() * 0.75,
        swayAmp: 0.35 + Math.random() * 0.65,
        spinSpeed: 0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        radius: 1.4 + Math.random() * 3.6,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }

    return { petalGeo, petalMat, seeds };
  }, [count]);

  // Apply varied rose shades per instance
  React.useLayoutEffect(() => {
    if (!meshRef.current) return;
    seeds.forEach((s, i) => {
      meshRef.current!.setColorAt(i, s.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [seeds]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const r = reveal ? reveal.current : 1;
    const sw = swirl ? swirl.current : 0;

    meshRef.current.visible = r > 0.01;
    if (r <= 0.01) return;

    const topBound = 5.4;
    const bottomBound = -2.35;
    const span = topBound - bottomBound;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const baseY = topBound - (((t * s.fallSpeed + s.phase * 1.4) % span) + span) % span;
      const swayX = Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;
      const driftZ = Math.cos(t * s.swayFreq * 0.7 + s.phase) * 0.3;

      // Transition swirl: petals spiral briskly around the camera tunnel
      const swirlAngle = s.phase + t * (2.6 + s.spinSpeed * 1.8) * sw;
      const swirlX = Math.cos(swirlAngle) * s.radius * 1.15;
      const swirlY = Math.sin(swirlAngle) * s.radius * 0.85;
      const swirlZ = ((s.z + t * 4.5 * sw) % 14) - 4;

      const x = THREE.MathUtils.lerp(s.x + swayX, swirlX, sw);
      const y = THREE.MathUtils.lerp(baseY, swirlY, sw);
      const z = THREE.MathUtils.lerp(s.z + driftZ, swirlZ, sw * 0.55);

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        s.rx + t * s.spinSpeed * (1 + sw * 2.5),
        s.ry + t * s.spinSpeed * 0.85 * (1 + sw * 2.0),
        s.rz + Math.sin(t * s.swayFreq + s.phase) * 0.6
      );
      dummy.scale.setScalar(s.scale * Math.min(1, r * 1.2) * (1 + sw * 0.35));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[petalGeo, petalMat, count]}
      frustumCulled={false}
    />
  );
}
