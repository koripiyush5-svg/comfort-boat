'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import { createWaterNormalTexture } from '@/lib/textures';

interface ReflectiveWaterProps {
  isMobile?: boolean;
}

export function ReflectiveWater({ isMobile = false }: ReflectiveWaterProps) {
  const normalTex = useMemo(() => createWaterNormalTexture(512, 77), []);
  const normalScale = useMemo(() => new THREE.Vector2(0.24, 0.24), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Gentle diagonal ripple shimmer
    normalTex.offset.x = t * 0.018;
    normalTex.offset.y = Math.sin(t * 0.16) * 0.03 + t * 0.01;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.18, -8]} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <MeshReflectorMaterial
        blur={isMobile ? [120, 40] : [260, 80]}
        resolution={isMobile ? 256 : 512}
        mixBlur={0.9}
        mixStrength={1.25}
        roughness={0.22}
        depthScale={0.45}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.5}
        color="#f5e1e8"
        metalness={0.18}
        mirror={0.72}
        normalMap={normalTex}
        normalScale={normalScale}
      />
    </mesh>
  );
}
