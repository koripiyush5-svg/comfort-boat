'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createCloudSpriteTexture } from '@/lib/textures';

const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    // Dreamy pearl-white horizon blending into soft blush & lavender-pink zenith
    vec3 horizon = vec3(1.0, 0.96, 0.955);
    vec3 midPink = vec3(0.985, 0.875, 0.91);
    vec3 zenith  = vec3(0.92, 0.83, 0.895);

    vec3 col = mix(horizon, midPink, smoothstep(0.45, 0.64, h));
    col = mix(col, zenith, smoothstep(0.62, 0.92, h));

    // Soft golden sunlight bloom from upper right (matching visual reference)
    vec3 sunDir = normalize(vec3(0.68, 0.42, -0.6));
    float sunGlow = pow(max(dot(dir, sunDir), 0.0), 7.0);
    float sunCore = pow(max(dot(dir, sunDir), 0.0), 42.0);
    col += vec3(1.0, 0.93, 0.82) * sunGlow * 0.34;
    col += vec3(1.0, 0.98, 0.94) * sunCore * 0.45;

    // Subtle animated atmospheric shimmer rays sweeping diagonally from upper right
    float rayAngle = atan(dir.y - 0.38, dir.x - 0.58);
    float rays = sin(rayAngle * 14.0 + uTime * 0.12) * 0.5 + 0.5;
    float rayMask = smoothstep(-0.2, 0.6, dot(dir, sunDir));
    col += vec3(1.0, 0.94, 0.92) * pow(rays, 4.0) * rayMask * 0.065;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SkyEnvironment() {
  const cloudTexA = useMemo(() => createCloudSpriteTexture(13), []);
  const cloudTexB = useMemo(() => createCloudSpriteTexture(29), []);
  const cloudsRef = useRef<THREE.Group>(null);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertexShader,
        fragmentShader: skyFragmentShader,
        uniforms: {
          uTime: { value: 0 },
        },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  // Carefully composed cloud puffs matching the horizon & sides of the reference
  const clouds = useMemo(
    () => [
      { pos: [-16, 4.5, -28] as [number, number, number], scale: [26, 12, 1] as [number, number, number], speed: 0.22, opacity: 0.72, tex: 'a' },
      { pos: [15, 5.2, -30] as [number, number, number], scale: [28, 13, 1] as [number, number, number], speed: -0.18, opacity: 0.68, tex: 'b' },
      { pos: [-8, -0.5, -26] as [number, number, number], scale: [24, 9, 1] as [number, number, number], speed: 0.15, opacity: 0.62, tex: 'b' },
      { pos: [8, -0.2, -25] as [number, number, number], scale: [22, 8.5, 1] as [number, number, number], speed: -0.14, opacity: 0.6, tex: 'a' },
      { pos: [0, 8.5, -34] as [number, number, number], scale: [34, 11, 1] as [number, number, number], speed: 0.11, opacity: 0.48, tex: 'a' },
      { pos: [-22, 0.2, -22] as [number, number, number], scale: [20, 9, 1] as [number, number, number], speed: 0.19, opacity: 0.56, tex: 'b' },
      { pos: [21, 1.1, -22] as [number, number, number], scale: [20, 9, 1] as [number, number, number], speed: -0.16, opacity: 0.55, tex: 'a' },
      // Soft horizon mist bank behind stepping stones
      { pos: [0, -1.6, -21] as [number, number, number], scale: [36, 5.5, 1] as [number, number, number], speed: 0.08, opacity: 0.52, tex: 'b' },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    skyMat.uniforms.uTime.value = t;
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const base = clouds[idx];
        child.position.x = base.pos[0] + Math.sin(t * 0.08 + idx * 1.3) * 1.6 * Math.sign(base.speed);
        child.position.y = base.pos[1] + Math.cos(t * 0.06 + idx) * 0.22;
      });
    }
  });

  return (
    <group>
      {/* Sky dome */}
      <mesh material={skyMat} scale={[95, 95, 95]}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>

      {/* Soft drifting cloud layers */}
      <group ref={cloudsRef}>
        {clouds.map((c, idx) => (
          <sprite key={idx} position={c.pos} scale={c.scale}>
            <spriteMaterial
              map={c.tex === 'a' ? cloudTexA : cloudTexB}
              color="#fff5f8"
              transparent
              opacity={c.opacity}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}
