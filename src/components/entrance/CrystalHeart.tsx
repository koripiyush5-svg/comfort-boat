'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createSparkleTexture } from '@/lib/textures';
import { CRYSTAL_TINT_CONFIG, type CrystalTint } from '@/lib/crystalTints';

export type { CrystalTint };

interface CrystalHeartProps {
  /** 0 = hidden, 1 = fully visible */
  reveal?: React.MutableRefObject<number>;
  /** 0 = calm, 1 = bright glowing before portal dissolve */
  glow?: React.MutableRefObject<number>;
  /** 0 = solid crystal, 1 = fully dissolved into particles */
  dissolve?: React.MutableRefObject<number>;
  tint?: CrystalTint;
  isMobile?: boolean;
}

/**
 * Generates a true gem-cut faceted 3D heart geometry (diamond pavilion + crown + table)
 * using explicit rings and flat-shaded triangles for crisp crystal reflections.
 */
function buildFacetedHeartGeometry(scale = 1.0): THREE.BufferGeometry {
  const segments = 24;

  // Classic smooth parametric heart contour normalized to ~[-1, 1]
  const heartPoint = (t: number): [number, number] => {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    return [(x / 16) * scale, ((y + 1.8) / 16) * scale];
  };

  // Sample heart perimeter
  const outerPts: [number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    outerPts.push(heartPoint(t));
  }

  // Ring definitions from front table to back table: [scaleXY, zOffset, yShift]
  const frontTableCenter = new THREE.Vector3(0, 0.08 * scale, 0.48 * scale);
  const backTableCenter = new THREE.Vector3(0, 0.08 * scale, -0.48 * scale);
  const frontRing1 = outerPts.map(([x, y]) => new THREE.Vector3(x * 0.52, y * 0.52 + 0.04 * scale, 0.42 * scale));
  const frontRing2 = outerPts.map(([x, y]) => new THREE.Vector3(x * 0.84, y * 0.84 + 0.01 * scale, 0.25 * scale));
  const girdle = outerPts.map(([x, y]) => new THREE.Vector3(x * 1.0, y * 1.0, 0));
  const backRing2 = outerPts.map(([x, y]) => new THREE.Vector3(x * 0.84, y * 0.84 + 0.01 * scale, -0.25 * scale));
  const backRing1 = outerPts.map(([x, y]) => new THREE.Vector3(x * 0.52, y * 0.52 + 0.04 * scale, -0.42 * scale));

  // Add subtle alternating gem-cut radial offset so facets shimmer asymmetrically like a real brilliant cut
  frontRing1.forEach((p, i) => {
    if (i % 2 === 0) p.z += 0.028 * scale;
  });
  backRing1.forEach((p, i) => {
    if (i % 2 === 0) p.z -= 0.028 * scale;
  });
  frontRing2.forEach((p, i) => {
    if (i % 2 === 1) p.z += 0.02 * scale;
  });
  backRing2.forEach((p, i) => {
    if (i % 2 === 1) p.z -= 0.02 * scale;
  });

  const positions: number[] = [];
  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;

    // Front crown cap
    pushTri(frontTableCenter, frontRing1[i], frontRing1[next]);
    // Front mid facets (staggered triangulation for diamond brilliance)
    if (i % 2 === 0) {
      pushTri(frontRing1[i], frontRing2[i], frontRing2[next]);
      pushTri(frontRing1[i], frontRing2[next], frontRing1[next]);
      pushTri(frontRing2[i], girdle[i], girdle[next]);
      pushTri(frontRing2[i], girdle[next], frontRing2[next]);
    } else {
      pushTri(frontRing1[i], frontRing2[i], frontRing1[next]);
      pushTri(frontRing1[next], frontRing2[i], frontRing2[next]);
      pushTri(frontRing2[i], girdle[i], frontRing2[next]);
      pushTri(frontRing2[next], girdle[i], girdle[next]);
    }

    // Back crown cap (reverse winding)
    pushTri(backTableCenter, backRing1[next], backRing1[i]);
    if (i % 2 === 0) {
      pushTri(backRing1[i], backRing2[next], backRing2[i]);
      pushTri(backRing1[i], backRing1[next], backRing2[next]);
      pushTri(backRing2[i], girdle[next], girdle[i]);
      pushTri(backRing2[i], backRing2[next], girdle[next]);
    } else {
      pushTri(backRing1[i], backRing1[next], backRing2[i]);
      pushTri(backRing1[next], backRing2[next], backRing2[i]);
      pushTri(backRing2[i], backRing2[next], girdle[i]);
      pushTri(backRing2[next], girdle[next], girdle[i]);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export function CrystalHeart({
  reveal,
  glow,
  dissolve,
  tint = 'rose',
  isMobile = false,
}: CrystalHeartProps) {
  const tintCfg = CRYSTAL_TINT_CONFIG[tint];
  const groupRef = useRef<THREE.Group>(null);
  const outerMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const edgeMatRef = useRef<THREE.LineBasicMaterial>(null);
  const sparklesRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const outerGeo = useMemo(() => buildFacetedHeartGeometry(1.06), []);
  const coreGeo = useMemo(() => buildFacetedHeartGeometry(0.84), []);
  const edgesGeo = useMemo(() => new THREE.EdgesGeometry(outerGeo, 14), [outerGeo]);
  const sparkleTex = useMemo(() => createSparkleTexture(), []);

  // Dissolve crystal dust particle positions & velocities
  const particleCount = isMobile ? 220 : 520;
  const { dustGeo, dustVelocities, dustBase } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const base = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffd3e4'),
      new THREE.Color('#f47da8'),
      new THREE.Color('#e85c91'),
      new THREE.Color('#f7dfbf'),
    ];

    for (let i = 0; i < particleCount; i++) {
      // Sample inside heart shape roughly
      const t = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.55);
      const hx = (16 * Math.pow(Math.sin(t), 3) / 16) * r * 1.05;
      const hy =
        ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.8) /
          16) *
        r *
        1.05;
      const hz = (Math.random() - 0.5) * 0.72 * (1 - r * 0.45);

      positions[i * 3] = hx;
      positions[i * 3 + 1] = hy;
      positions[i * 3 + 2] = hz;
      base[i * 3] = hx;
      base[i * 3 + 1] = hy;
      base[i * 3 + 2] = hz;

      // Burst outward + slightly toward camera for portal dissolve magic
      const angle = Math.atan2(hy, hx) + (Math.random() - 0.5) * 0.55;
      const speed = 1.6 + Math.random() * 4.4;
      velocities[i * 3] = Math.cos(angle) * speed;
      velocities[i * 3 + 1] = Math.sin(angle) * speed + (Math.random() - 0.35) * 1.4;
      velocities[i * 3 + 2] = (Math.random() - 0.15) * 4.2;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { dustGeo: geo, dustVelocities: velocities, dustBase: base };
  }, [particleCount]);

  // Key sparkling facet glints placed around the front of the crystal heart
  const glintOffsets = useMemo(
    () => [
      { pos: [-0.36, 0.42, 0.49] as [number, number, number], scale: 0.52, phase: 0.0 },
      { pos: [0.34, 0.34, 0.45] as [number, number, number], scale: 0.36, phase: 1.4 },
      { pos: [-0.08, 0.06, 0.55] as [number, number, number], scale: 0.62, phase: 2.3 },
      { pos: [0.56, 0.02, 0.34] as [number, number, number], scale: 0.34, phase: 3.1 },
      { pos: [-0.52, -0.14, 0.34] as [number, number, number], scale: 0.32, phase: 4.5 },
      { pos: [0.12, -0.52, 0.36] as [number, number, number], scale: 0.3, phase: 5.2 },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const r = reveal ? reveal.current : 1;
    const g = glow ? glow.current : 0;
    const d = dissolve ? dissolve.current : 0;

    if (groupRef.current) {
      // Gentle floating bob + restrained romantic rotation
      groupRef.current.position.y = 0.04 + Math.sin(t * 1.15) * 0.075;
      groupRef.current.rotation.y = Math.sin(t * 0.42) * 0.16 + g * 0.35;
      groupRef.current.rotation.z = Math.sin(t * 0.6) * 0.032;
      groupRef.current.rotation.x = Math.cos(t * 0.5) * 0.03;

      const s = THREE.MathUtils.lerp(0.01, 1.0, THREE.MathUtils.smoothstep(r, 0, 1)) * (1 + g * 0.12 - d * 0.35);
      groupRef.current.scale.setScalar(Math.max(0.001, s));
      groupRef.current.visible = r > 0.01 && d < 0.99;
    }

    const solidOpacity = Math.max(0, 1 - d * 1.25);

    if (outerMatRef.current) {
      outerMatRef.current.opacity = solidOpacity * 0.92;
      outerMatRef.current.emissiveIntensity = 0.12 + g * 1.45;
    }
    if (coreMatRef.current) {
      coreMatRef.current.opacity = solidOpacity * (0.48 + g * 0.45);
      coreMatRef.current.emissiveIntensity = 0.58 + g * 2.2;
    }
    if (edgeMatRef.current) {
      edgeMatRef.current.opacity = solidOpacity * (0.28 + g * 0.5);
    }

    // Twinkle sparkles on facets
    if (sparklesRef.current) {
      sparklesRef.current.children.forEach((child, idx) => {
        const cfg = glintOffsets[idx];
        const pulse = 0.45 + 0.55 * Math.pow(Math.sin(t * 2.4 + cfg.phase) * 0.5 + 0.5, 2.5);
        const s = cfg.scale * (0.65 + pulse * 0.65 + g * 0.5) * solidOpacity;
        child.scale.set(s, s, 1);
      });
    }

    // Update crystal dust burst during dissolve
    if (dustRef.current) {
      const attr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const mat = dustRef.current.material as THREE.PointsMaterial;

      if (d > 0.01 || g > 0.08) {
        dustRef.current.visible = true;
        const burst = Math.pow(d, 0.85) * 1.35;
        const swirl = t * 0.25;
        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3;
          const bx = dustBase[i3];
          const by = dustBase[i3 + 1];
          const bz = dustBase[i3 + 2];
          arr[i3] = bx + dustVelocities[i3] * burst + Math.sin(swirl + i) * 0.06 * d;
          arr[i3 + 1] = by + dustVelocities[i3 + 1] * burst + Math.cos(swirl + i * 0.7) * 0.06 * d;
          arr[i3 + 2] = bz + dustVelocities[i3 + 2] * burst;
        }
        attr.needsUpdate = true;
        mat.opacity = Math.min(1, d * 2.2 + g * 0.35) * (d > 0.75 ? (1 - d) * 4 : 1);
      } else {
        dustRef.current.visible = false;
      }
      void delta;
    }
  });

  return (
    <group position={[0, 0.16, 0]}>
      <group ref={groupRef}>
        {/* Inner glowing rose-diamond core for rich internal pink refraction */}
        <mesh geometry={coreGeo} renderOrder={1}>
          <meshStandardMaterial
            ref={coreMatRef}
            color={tintCfg.coreColor}
            emissive={tintCfg.emissive}
            emissiveIntensity={0.58}
            roughness={0.12}
            metalness={0.35}
            transparent
            opacity={0.48}
            flatShading
            depthWrite={false}
          />
        </mesh>

        {/* Outer faceted physical glass/crystal heart */}
        <mesh geometry={outerGeo} castShadow renderOrder={2}>
          <meshPhysicalMaterial
            ref={outerMatRef}
            color={tintCfg.outerColor}
            emissive={tintCfg.emissive}
            emissiveIntensity={0.12}
            transmission={isMobile ? 0.45 : 0.9}
            thickness={1.65}
            ior={2.12}
            roughness={0.03}
            metalness={0.16}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            iridescence={0.92}
            iridescenceIOR={1.45}
            attenuationColor={tintCfg.attenuation}
            attenuationDistance={1.15}
            specularIntensity={1.75}
            specularColor="#ffffff"
            transparent
            opacity={0.92}
            flatShading
            envMapIntensity={2.15}
          />
        </mesh>

        {/* Crisp gem facet edge highlights */}
        <lineSegments geometry={edgesGeo} renderOrder={3}>
          <lineBasicMaterial
            ref={edgeMatRef}
            color="#fff2f7"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>

        {/* Facet star sparkles */}
        <group ref={sparklesRef}>
          {glintOffsets.map((glint, i) => (
            <sprite key={i} position={glint.pos} renderOrder={4}>
              <spriteMaterial
                map={sparkleTex}
                color="#fff6fa"
                transparent
                opacity={0.9}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          ))}
        </group>

        {/* Soft local heart rim light */}
        <pointLight color={tintCfg.lightColor} intensity={1.9} distance={5.5} decay={2} position={[0, 0.1, 0.9]} />
      </group>

      {/* Dissolve crystal dust particles (outside scaling group so burst fills frame) */}
      <points ref={dustRef} geometry={dustGeo} visible={false} renderOrder={5}>
        <pointsMaterial
          map={sparkleTex}
          size={0.22}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
