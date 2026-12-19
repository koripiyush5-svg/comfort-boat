'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows } from '@react-three/drei';
import type { Conflict, Guest, TableConfig } from '@/types/planner';

interface SeatingCanvas3DProps {
  tables: TableConfig[];
  guests: Guest[];
  conflicts: Conflict[];
  selectedTableId: string;
  onSelectTable: (tableId: string) => void;
}

function WeddingStage3D() {
  return (
    <group position={[0, 0, -5.6]}>
      {/* Three tiered ivory marble steps leading up */}
      <mesh position={[0, 0.14, 1.5]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.28, 1.1]} />
        <meshStandardMaterial color="#fbf4f0" roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.3, 0.95]} receiveShadow castShadow>
        <boxGeometry args={[7.2, 0.32, 1.1]} />
        <meshStandardMaterial color="#fcf7f4" roughness={0.26} />
      </mesh>
      {/* Main stage platform */}
      <mesh position={[0, 0.42, -0.4]} receiveShadow castShadow>
        <boxGeometry args={[8.8, 0.84, 2.8]} />
        <meshStandardMaterial color="#fff8f5" roughness={0.32} />
      </mesh>

      {/* Draped blush-pink silk backdrop */}
      <mesh position={[0, 2.7, -1.65]} castShadow>
        <boxGeometry args={[8.2, 3.8, 0.18]} />
        <meshStandardMaterial color="#fce4ec" roughness={0.78} />
      </mesh>
      {/* Subtle curtain pleats */}
      {[-3.2, -2.2, -1.2, 1.2, 2.2, 3.2].map((x, idx) => (
        <mesh key={idx} position={[x, 2.7, -1.5]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 3.8, 16]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#f8c5d6' : '#fdeaf0'} roughness={0.75} />
        </mesh>
      ))}

      {/* Ivory & champagne-gold stage placard */}
      <mesh position={[0, 2.75, -1.42]}>
        <boxGeometry args={[3.2, 1.2, 0.1]} />
        <meshStandardMaterial color="#fffaf6" roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.75, -1.46]}>
        <boxGeometry args={[3.36, 1.36, 0.06]} />
        <meshStandardMaterial color="#d4af7a" metalness={0.78} roughness={0.26} />
      </mesh>

      {/* Left & Right fluted gold columns topped with blush peony clusters */}
      {[-3.7, 3.7].map((x, sideIdx) => (
        <group key={sideIdx} position={[x, 0.84, -0.35]}>
          <mesh position={[0, 1.25, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.28, 2.5, 20]} />
            <meshStandardMaterial color="#e0ba80" metalness={0.76} roughness={0.28} />
          </mesh>
          <mesh position={[0, 2.56, 0]}>
            <cylinderGeometry args={[0.36, 0.24, 0.18, 20]} />
            <meshStandardMaterial color="#f8e6ce" metalness={0.5} roughness={0.3} />
          </mesh>
          {/* Peony flower crown cluster */}
          {[
            [0, 2.86, 0, 0.42, '#f9c2d4'],
            [-0.28, 2.74, 0.16, 0.28, '#f39ab8'],
            [0.26, 2.76, -0.14, 0.3, '#fde0e9'],
            [0.14, 2.82, 0.26, 0.25, '#e8799b'],
            [-0.22, 2.72, -0.22, 0.24, '#f8bbd0'],
          ].map(([fx, fy, fz, fr, col], fi) => (
            <mesh key={fi} position={[fx as number, fy as number, fz as number]} castShadow>
              <dodecahedronGeometry args={[fr as number, 1]} />
              <meshStandardMaterial color={col as string} roughness={0.58} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Elegant Stage label */}
      <Html position={[0, 2.75, -1.2]} center distanceFactor={14}>
        <div className="pointer-events-none select-none font-serif italic font-semibold text-plum text-lg px-3 whitespace-nowrap">
          Stage
        </div>
      </Html>
    </group>
  );
}

function HeaterLamp({ position }: { position: [number, number, number] }) {
  const glowRef = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (glowRef.current) {
      glowRef.current.intensity = 1.6 + Math.sin(clock.elapsedTime * 3.1) * 0.2;
    }
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 1.8, 10]} />
        <meshStandardMaterial color="#c99c63" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.24, 0.28, 0.08, 16]} />
        <meshStandardMaterial color="#d4af7a" metalness={0.78} roughness={0.28} />
      </mesh>
      {/* Warm heater flame glass dome */}
      <mesh position={[0, 1.88, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.34, 12]} />
        <meshStandardMaterial
          color="#ffd7a3"
          emissive="#ff9f50"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <coneGeometry args={[0.42, 0.14, 16]} />
        <meshStandardMaterial color="#d4af7a" metalness={0.8} roughness={0.25} />
      </mesh>
      <pointLight ref={glowRef} position={[0, 1.85, 0]} color="#ffc080" intensity={1.6} distance={5} decay={2} />
    </group>
  );
}

function RoundTable3D({
  table,
  seated,
  isSelected,
  hasConflict,
  onSelect,
}: {
  table: TableConfig;
  seated: Guest[];
  isSelected: boolean;
  hasConflict: boolean;
  onSelect: () => void;
}) {
  // Convert 2D floorplan coordinates (x: 100..900, y: 230..585) into 3D world positions
  const wx = ((table.x - 500) / 1000) * 14.2;
  const wz = ((table.y - 380) / 420) * 8.4 + 0.6;

  const chairAngles = useMemo(
    () => Array.from({ length: table.capacity }, (_, i) => (i / table.capacity) * Math.PI * 2 - Math.PI / 2),
    [table.capacity]
  );

  return (
    <group position={[wx, 0, wz]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {/* Subtle selection or accessibility floor ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[1.65, 1.86, 48]} />
          <meshBasicMaterial color="#d61f5b" transparent opacity={0.75} />
        </mesh>
      )}
      {hasConflict && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[1.92, 2.04, 48]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0.85} />
        </mesh>
      )}

      {/* Ivory tablecloth round table */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 1.0, 0.76, 36]} />
        <meshStandardMaterial
          color={isSelected ? '#ffe4ee' : '#fffaf7'}
          roughness={0.55}
        />
      </mesh>
      {/* Champagne-gold table rim */}
      <mesh position={[0, 0.765, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.024, 12, 48]} />
        <meshStandardMaterial color="#d4af7a" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Floral peony centerpiece */}
      <group position={[0, 0.85, 0]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.1, 0.16, 14]} />
          <meshStandardMaterial color="#d4af7a" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#f8bbd0" roughness={0.55} />
        </mesh>
        <mesh position={[0.11, 0.11, 0.08]}>
          <dodecahedronGeometry args={[0.11, 1]} />
          <meshStandardMaterial color="#e8799b" roughness={0.55} />
        </mesh>
        <mesh position={[-0.1, 0.1, -0.07]}>
          <dodecahedronGeometry args={[0.12, 1]} />
          <meshStandardMaterial color="#fff0f5" roughness={0.5} />
        </mesh>
      </group>

      {/* Individual chairs + occupied guest markers */}
      {chairAngles.map((angle, idx) => {
        const cx = Math.cos(angle) * 1.32;
        const cz = Math.sin(angle) * 1.32;
        const guest = seated.find((g) => g.seatIndex === idx);
        const cushionCol = guest
          ? guest.side === 'A'
            ? '#8FA06D'
            : '#E8628E'
          : '#f5e8ed';

        return (
          <group key={idx} position={[cx, 0, cz]} rotation={[0, -angle + Math.PI / 2, 0]}>
            {/* Seat */}
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.18, 0.07, 16]} />
              <meshStandardMaterial color={cushionCol} roughness={0.48} />
            </mesh>
            {/* Chair legs */}
            <mesh position={[0, 0.21, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 0.42, 10]} />
              <meshStandardMaterial color="#d4af7a" metalness={0.75} roughness={0.3} />
            </mesh>
            {/* Chair back */}
            <mesh position={[0, 0.68, 0.18]} castShadow>
              <boxGeometry args={[0.3, 0.46, 0.045]} />
              <meshStandardMaterial color={guest ? cushionCol : '#f8ece6'} roughness={0.42} />
            </mesh>
            {/* Guest silhouette sphere when occupied */}
            {guest && (
              <mesh position={[0, 0.85, 0]} castShadow>
                <sphereGeometry args={[0.13, 14, 14]} />
                <meshStandardMaterial color={cushionCol} roughness={0.35} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Floating crisp table number badge */}
      <Html position={[0, 1.35, 0]} center distanceFactor={13}>
        <button
          type="button"
          onClick={onSelect}
          className={`px-2.5 py-0.5 rounded-full font-serif font-semibold text-sm border shadow-sm transition-transform hover:scale-110 ${
            isSelected
              ? 'bg-raspberry text-white border-raspberry'
              : hasConflict
                ? 'bg-red-50 text-red-700 border-red-400'
                : 'bg-white/95 text-plum border-baby'
          }`}
        >
          {table.number}
        </button>
      </Html>
    </group>
  );
}

export function SeatingCanvas3D({
  tables,
  guests,
  conflicts,
  selectedTableId,
  onSelectTable,
}: SeatingCanvas3DProps) {
  const conflictTableIds = new Set(conflicts.map((c) => c.tableId));

  // Position decorative winter patio heaters near heater-zone tables
  const heaterPositions: [number, number, number][] = useMemo(() => {
    return tables
      .filter((t) => t.nearHeater)
      .map((t) => {
        const wx = ((t.x - 500) / 1000) * 14.2;
        const wz = ((t.y - 380) / 420) * 8.4 + 0.6;
        return [wx - 1.95, 0, wz - 0.8] as [number, number, number];
      });
  }, [tables]);

  return (
    <div className="relative flex-1 w-full h-full min-h-[440px] rounded-2xl overflow-hidden border border-baby/60 bg-gradient-to-b from-[#fae7ee] to-[#fff9f5]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 8.2, 11.8], fov: 40 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <color attach="background" args={['#fbeef2']} />
        <fog attach="fog" args={['#fbeef2', 18, 36]} />

        <hemisphereLight args={['#ffffff', '#f5d2df', 1.1]} />
        <directionalLight
          position={[8, 14, 9]}
          intensity={1.5}
          color="#fff4e6"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-8, 6, -4]} intensity={0.65} color="#ffd8e7" />

        {/* Venue ivory-marble floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[46, 46]} />
          <meshStandardMaterial color="#fff8f5" roughness={0.48} />
        </mesh>

        {/* Blush carpet aisle leading to stage */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.2]} receiveShadow>
          <planeGeometry args={[2.1, 10.5]} />
          <meshStandardMaterial color="#fce4ec" roughness={0.85} />
        </mesh>

        <ContactShadows position={[0, 0.01, 0]} opacity={0.28} scale={26} blur={2.4} far={5} color="#b48396" />

        <WeddingStage3D />

        {tables.map((table) => (
          <RoundTable3D
            key={table.id}
            table={table}
            seated={guests.filter((g) => g.tableId === table.id)}
            isSelected={table.id === selectedTableId}
            hasConflict={conflictTableIds.has(table.id)}
            onSelect={() => onSelectTable(table.id)}
          />
        ))}

        {heaterPositions.map((pos, i) => (
          <HeaterLamp key={i} position={pos} />
        ))}

        <OrbitControls
          enablePan={false}
          minDistance={6.5}
          maxDistance={20}
          maxPolarAngle={Math.PI / 2.25}
          minPolarAngle={0.25}
          target={[0, 0.5, -0.8]}
        />
      </Canvas>

      {/* Subtle 3D interaction hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-baby/60 text-[11px] text-plum/70">
        Drag to orbit · Scroll to zoom · Click a table to inspect
      </div>
    </div>
  );
}
