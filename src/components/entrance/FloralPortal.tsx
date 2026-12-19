'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface FloralPortalProps {
  reveal?: React.MutableRefObject<number>;
}

/**
 * Generates a delicate curved flower petal geometry for sculpted 3D peonies/roses.
 */
function createBlossomPetalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.04, 0.18, 0.19, 0.12, 0.3);
  shape.bezierCurveTo(0.06, 0.36, -0.06, 0.36, -0.12, 0.3);
  shape.bezierCurveTo(-0.18, 0.19, -0.11, 0.04, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural cupped upward curl
    const cup = (x * x) * 1.9 + (y * y) * 0.48;
    pos.setZ(i, cup);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an oval torus frame tube by deforming a circular torus or sweeping an ellipse.
 */
function createOvalTubeGeo(
  rx: number,
  ry: number,
  tubeRadius: number,
  radialSegs = 20,
  tubularSegs = 128
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < tubularSegs; i++) {
    const t = (i / tubularSegs) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t) * rx, Math.sin(t) * ry, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, tubularSegs, tubeRadius, radialSegs, true);
}

/**
 * Generates a delicate sculpted Baroque scallop shell crest geometry.
 */
function createScallopShellGeo(scale = 1): THREE.BufferGeometry {
  const ribs = 9;
  const shapes: THREE.BufferGeometry[] = [];
  const positions: number[] = [];
  const normals: number[] = [];

  for (let r = 0; r < ribs; r++) {
    const angle = ((r - (ribs - 1) / 2) / ((ribs - 1) / 2)) * 0.92;
    const len = (0.72 - Math.abs(angle) * 0.24) * scale;
    const width = 0.095 * scale;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.sin(angle) * len * 0.45, Math.cos(angle) * len * 0.5, 0.08 * scale),
      new THREE.Vector3(Math.sin(angle) * len, Math.cos(angle) * len, -0.02 * scale),
    ]);
    const tube = new THREE.TubeGeometry(curve, 10, width * (0.72 + (1 - Math.abs(angle)) * 0.28), 8, false);
    const nonIdx = tube.toNonIndexed();
    const posAttr = nonIdx.getAttribute('position');
    const normAttr = nonIdx.getAttribute('normal');
    for (let i = 0; i < posAttr.count; i++) {
      positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
    }
    shapes.push(nonIdx);
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

/**
 * Generates an ornate gold scroll volute curve geometry.
 */
function createScrollGeo(side: 1 | -1, ySign: 1 | -1, variant: 'upper' | 'side'): THREE.BufferGeometry {
  let pts: THREE.Vector3[];
  if (variant === 'side') {
    pts = [
      new THREE.Vector3(side * 1.62, ySign * 0.92, 0.02),
      new THREE.Vector3(side * 1.98, ySign * 0.98, 0.05),
      new THREE.Vector3(side * 2.15, ySign * 1.18, 0.06),
      new THREE.Vector3(side * 2.04, ySign * 1.32, 0.06),
      new THREE.Vector3(side * 1.9, ySign * 1.24, 0.05),
    ];
  } else {
    pts = [
      new THREE.Vector3(side * 0.42, ySign * 2.18, 0.03),
      new THREE.Vector3(side * 0.88, ySign * 2.38, 0.05),
      new THREE.Vector3(side * 1.22, ySign * 2.16, 0.06),
      new THREE.Vector3(side * 1.06, ySign * 1.92, 0.06),
      new THREE.Vector3(side * 0.86, ySign * 2.02, 0.05),
    ];
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 24, variant === 'side' ? 0.048 : 0.056, 10, false);
}

interface BlossomProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  petalGeo: THREE.BufferGeometry;
  outerMat: THREE.Material;
  innerMat: THREE.Material;
  stamenMat: THREE.Material;
}

function Blossom({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  petalGeo,
  outerMat,
  innerMat,
  stamenMat,
}: BlossomProps) {
  const petals = useMemo(() => {
    const arr: { angle: number; tilt: number; r: number; s: number; inner: boolean }[] = [];
    // Outer ring (6 lush cupped petals)
    for (let i = 0; i < 6; i++) {
      arr.push({
        angle: (i / 6) * Math.PI * 2 + 0.15,
        tilt: 0.92 + (i % 2) * 0.12,
        r: 0.06,
        s: 1.02,
        inner: false,
      });
    }
    // Inner ring (5 delicate cupped petals)
    for (let i = 0; i < 5; i++) {
      arr.push({
        angle: (i / 5) * Math.PI * 2 + 0.45,
        tilt: 0.56 + (i % 2) * 0.08,
        r: 0.03,
        s: 0.72,
        inner: true,
      });
    }
    return arr;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {petals.map((p, idx) => (
        <group key={idx} rotation={[0, 0, p.angle]}>
          <mesh
            geometry={petalGeo}
            material={p.inner ? innerMat : outerMat}
            position={[0, p.r, 0]}
            rotation={[p.tilt, 0, 0]}
            scale={p.s}
            castShadow
          />
        </group>
      ))}
      {/* Golden-rose stamen core */}
      <mesh material={stamenMat} position={[0, 0, 0.05]}>
        <sphereGeometry args={[0.075, 10, 10]} />
      </mesh>
    </group>
  );
}

export function FloralPortal({ reveal }: FloralPortalProps) {
  const groupRef = useRef<THREE.Group>(null);

  const {
    outerGoldGeo,
    mainIvoryGeo,
    innerIvoryGeo,
    innerGoldGeo,
    topShellGeo,
    bottomShellGeo,
    petalGeo,
    scrollGeos,
    materials,
  } = useMemo(() => {
    const outerGoldGeo = createOvalTubeGeo(1.74, 2.24, 0.052, 16, 128);
    const mainIvoryGeo = createOvalTubeGeo(1.62, 2.12, 0.135, 22, 128);
    const innerIvoryGeo = createOvalTubeGeo(1.5, 1.99, 0.068, 16, 128);
    const innerGoldGeo = createOvalTubeGeo(1.44, 1.93, 0.028, 12, 128);
    const topShellGeo = createScallopShellGeo(1.05);
    const bottomShellGeo = createScallopShellGeo(0.86);
    const petalGeo = createBlossomPetalGeo();

    const scrollGeos = [
      createScrollGeo(1, 1, 'side'),
      createScrollGeo(-1, 1, 'side'),
      createScrollGeo(1, -1, 'side'),
      createScrollGeo(-1, -1, 'side'),
      createScrollGeo(1, 1, 'upper'),
      createScrollGeo(-1, 1, 'upper'),
      createScrollGeo(1, -1, 'upper'),
      createScrollGeo(-1, -1, 'upper'),
    ];

    const ivoryMat = new THREE.MeshStandardMaterial({
      color: '#fbf3ed',
      roughness: 0.34,
      metalness: 0.06,
      envMapIntensity: 0.9,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#e0ba80',
      roughness: 0.24,
      metalness: 0.82,
      emissive: '#6e4c1d',
      emissiveIntensity: 0.08,
      envMapIntensity: 1.5,
    });

    const pearlGoldShellMat = new THREE.MeshStandardMaterial({
      color: '#f7e5cf',
      roughness: 0.28,
      metalness: 0.42,
      envMapIntensity: 1.2,
    });

    const petalOuterMat = new THREE.MeshPhysicalMaterial({
      color: '#f7c1d3',
      roughness: 0.55,
      metalness: 0.0,
      sheen: 0.8,
      sheenColor: '#fff0f5',
      side: THREE.DoubleSide,
    });

    const petalInnerMat = new THREE.MeshPhysicalMaterial({
      color: '#fae0e8',
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.9,
      sheenColor: '#ffffff',
      side: THREE.DoubleSide,
    });

    const stamenMat = new THREE.MeshStandardMaterial({
      color: '#d9a45f',
      roughness: 0.45,
      metalness: 0.35,
      emissive: '#a66b2d',
      emissiveIntensity: 0.22,
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: '#e5bc85',
      roughness: 0.32,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });

    return {
      outerGoldGeo,
      mainIvoryGeo,
      innerIvoryGeo,
      innerGoldGeo,
      topShellGeo,
      bottomShellGeo,
      petalGeo,
      scrollGeos,
      materials: {
        ivoryMat,
        goldMat,
        pearlGoldShellMat,
        petalOuterMat,
        petalInnerMat,
        stamenMat,
        leafMat,
      },
    };
  }, []);

  // Blossom placements matching reference image (lush symmetrical crown + delicate base)
  const blossoms: { pos: [number, number, number]; rot: [number, number, number]; s: number }[] = [
    // Top crown center & symmetrical wings
    { pos: [0.0, 2.15, 0.24], rot: [0.18, 0, 0], s: 0.72 },
    { pos: [-0.88, 1.98, 0.2], rot: [0.22, 0.25, 0.2], s: 1.05 },
    { pos: [0.88, 1.98, 0.2], rot: [0.22, -0.25, -0.2], s: 1.05 },
    { pos: [-1.28, 1.56, 0.16], rot: [0.2, 0.38, 0.45], s: 0.78 },
    { pos: [1.28, 1.56, 0.16], rot: [0.2, -0.38, -0.45], s: 0.78 },
    { pos: [-0.54, 2.14, 0.15], rot: [0.25, 0.18, 0.1], s: 0.56 },
    { pos: [0.54, 2.14, 0.15], rot: [0.25, -0.18, -0.1], s: 0.56 },
    // Bottom symmetrical accents
    { pos: [-0.74, -1.96, 0.2], rot: [-0.18, 0.22, 2.6], s: 0.74 },
    { pos: [0.74, -1.96, 0.2], rot: [-0.18, -0.22, -2.6], s: 0.74 },
    { pos: [0.0, -2.04, 0.18], rot: [-0.16, 0, Math.PI], s: 0.52 },
  ];

  // Decorative gold-champagne botanical leaves peeking behind blossoms
  const leaves: { pos: [number, number, number]; rot: [number, number, number]; s: number }[] = [
    { pos: [-0.62, 2.38, 0.06], rot: [0.1, 0.2, 0.65], s: 1.0 },
    { pos: [0.62, 2.38, 0.06], rot: [0.1, -0.2, -0.65], s: 1.0 },
    { pos: [-1.18, 1.98, 0.05], rot: [0.15, 0.25, 1.05], s: 1.1 },
    { pos: [1.18, 1.98, 0.05], rot: [0.15, -0.25, -1.05], s: 1.1 },
    { pos: [-1.52, 1.48, 0.04], rot: [0.1, 0.3, 1.55], s: 0.92 },
    { pos: [1.52, 1.48, 0.04], rot: [0.1, -0.3, -1.55], s: 0.92 },
    { pos: [-0.96, -1.92, 0.04], rot: [-0.1, 0.2, 2.2], s: 0.85 },
    { pos: [0.96, -1.92, 0.04], rot: [-0.1, -0.2, -2.2], s: 0.85 },
  ];

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const r = reveal ? reveal.current : 1;
    if (groupRef.current) {
      const eased = THREE.MathUtils.smoothstep(r, 0, 1);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.65, 1.0, eased));
      groupRef.current.position.y = 0.16 + THREE.MathUtils.lerp(-0.55, 0, eased) + Math.sin(t * 0.65) * 0.025;
      groupRef.current.visible = r > 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.16, 0]}>
      {/* Main layered oval portrait frame */}
      <mesh geometry={outerGoldGeo} material={materials.goldMat} castShadow receiveShadow />
      <mesh geometry={mainIvoryGeo} material={materials.ivoryMat} castShadow receiveShadow />
      <mesh geometry={innerIvoryGeo} material={materials.ivoryMat} position={[0, 0, 0.055]} receiveShadow />
      <mesh geometry={innerGoldGeo} material={materials.goldMat} position={[0, 0, 0.07]} />

      {/* Top scalloped shell crest */}
      <group position={[0, 2.15, 0.06]}>
        <mesh geometry={topShellGeo} material={materials.pearlGoldShellMat} castShadow />
        <mesh geometry={topShellGeo} material={materials.goldMat} position={[0, -0.02, -0.03]} scale={1.06} />
      </group>

      {/* Bottom scalloped shell crest */}
      <group position={[0, -2.14, 0.06]} rotation={[0, 0, Math.PI]}>
        <mesh geometry={bottomShellGeo} material={materials.pearlGoldShellMat} castShadow />
        <mesh geometry={bottomShellGeo} material={materials.goldMat} position={[0, -0.02, -0.03]} scale={1.06} />
      </group>

      {/* Ornate Rococo scroll volutes */}
      {scrollGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={materials.goldMat} castShadow />
      ))}

      {/* Champagne-gold botanical leaves */}
      {leaves.map((leaf, idx) => (
        <mesh
          key={`leaf-${idx}`}
          geometry={petalGeo}
          material={materials.leafMat}
          position={leaf.pos}
          rotation={leaf.rot}
          scale={[leaf.s * 0.85, leaf.s * 1.45, leaf.s]}
        />
      ))}

      {/* Sculpted 3D pink roses & peonies */}
      {blossoms.map((b, idx) => (
        <Blossom
          key={`blossom-${idx}`}
          position={b.pos}
          rotation={b.rot}
          scale={b.s}
          petalGeo={petalGeo}
          outerMat={materials.petalOuterMat}
          innerMat={materials.petalInnerMat}
          stamenMat={materials.stamenMat}
        />
      ))}
    </group>
  );
}
