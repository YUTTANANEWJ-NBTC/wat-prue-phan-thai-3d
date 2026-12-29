'use client';

import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE } from '@/config/siteDimensions';
import { getConcreteBeamTexture, getWaterNormalTexture } from '@/lib/proceduralTextures';
import { isWalkablePoint } from '@/lib/walkableSurface';
import { HongsaLampPost } from '@/components/scene/HongsaLampPost';
import {
  useSceneStore,
  type ConstructionStage,
  type ResolvedQuality,
  type TimeOfDay,
} from '@/store/useSceneStore';

interface PondAndSurroundingsProps {
  stage: ConstructionStage;
  timeOfDay: TimeOfDay;
  resolvedQuality: ResolvedQuality;
}

const POND_HALF_W = SITE.POND.width / 2; // 15.5
const POND_HALF_L = SITE.POND.length / 2; // 30
const BANK_HEIGHT = 2.15;

// Shoreline concrete posts along left & right banks (matching A1.jpg & A2.jpg)
const SHORELINE_POST_Z = [16, 4, -8, -20];

// Deterministic pseudo-random helper so SSR/CSR & rerenders stay identical
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a single continuous rounded-corner earthen/grassy embankment ring
 * around the pond so there are zero harsh 90-degree vertical wall seams in the corners.
 */
function buildPondEmbankmentGeometry(timeOfDay: TimeOfDay): THREE.BufferGeometry {
  const halfW = POND_HALF_W + 0.1; // waterline inner edge ~15.6
  const halfL = POND_HALF_L + 0.1; // waterline inner edge ~30.1
  const cornerR = 3.2;
  const slopeRun = 3.1; // horizontal slope distance from water edge to flat grass bank
  const yBottom = -0.65;
  const yWater = 0.05;
  const yMid = 1.15;
  const yTop = BANK_HEIGHT + 0.01;
  const arcSegs = 8;

  // Build rounded rectangle perimeter points (counter-clockwise in XZ looking down from +Y)
  const perimeter: Array<{ x: number; z: number; nx: number; nz: number }> = [];
  const corners: Array<{ cx: number; cz: number; startAngle: number }> = [
    { cx: halfW - cornerR, cz: halfL - cornerR, startAngle: 0 },
    { cx: -halfW + cornerR, cz: halfL - cornerR, startAngle: Math.PI / 2 },
    { cx: -halfW + cornerR, cz: -halfL + cornerR, startAngle: Math.PI },
    { cx: halfW - cornerR, cz: -halfL + cornerR, startAngle: Math.PI * 1.5 },
  ];

  // Sample straight edge subdivisions between corners for smooth organic vertex wobble
  const pushEdge = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, steps: number) => {
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      perimeter.push({
        x: THREE.MathUtils.lerp(x0, x1, t),
        z: THREE.MathUtils.lerp(z0, z1, t),
        nx,
        nz,
      });
    }
  };

  for (let c = 0; c < 4; c++) {
    const cur = corners[c];
    for (let i = 0; i <= arcSegs; i++) {
      const ang = cur.startAngle + (i / arcSegs) * (Math.PI / 2);
      const nx = Math.cos(ang);
      const nz = Math.sin(ang);
      perimeter.push({
        x: cur.cx + nx * cornerR,
        z: cur.cz + nz * cornerR,
        nx,
        nz,
      });
    }
    const next = corners[(c + 1) % 4];
    const endAng = cur.startAngle + Math.PI / 2;
    const x0 = cur.cx + Math.cos(endAng) * cornerR;
    const z0 = cur.cz + Math.sin(endAng) * cornerR;
    const x1 = next.cx + Math.cos(next.startAngle) * cornerR;
    const z1 = next.cz + Math.sin(next.startAngle) * cornerR;
    const enx = Math.cos(endAng);
    const enz = Math.sin(endAng);
    pushEdge(x0, z0, x1, z1, enx, enz, 8);
  }

  // Color ramp: damp dark earth at water -> warm earthy olive mid-slope -> grassy rim at top
  const cBottom = new THREE.Color(timeOfDay === 'night' ? '#171512' : '#4a3d2d');
  const cWater = new THREE.Color(timeOfDay === 'night' ? '#1c1d18' : timeOfDay === 'sunset' ? '#5e4b36' : '#5e503a');
  const cMid = new THREE.Color(timeOfDay === 'night' ? '#1c2419' : timeOfDay === 'sunset' ? '#595331' : '#576838');
  const cTop = new THREE.Color(timeOfDay === 'night' ? '#1f291c' : timeOfDay === 'sunset' ? '#585b30' : '#4f6d37');

  const rings = [
    { offset: -0.75, y: yBottom, color: cBottom },
    { offset: 0.05, y: yWater, color: cWater },
    { offset: slopeRun * 0.48, y: yMid, color: cMid },
    { offset: slopeRun, y: yTop, color: cTop },
    { offset: slopeRun + 2.4, y: yTop, color: cTop }, // overlap gently onto flat terrace
  ];

  const count = perimeter.length;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const rng = mulberry32(4207);

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let i = 0; i < count; i++) {
      const p = perimeter[i];
      // Very subtle organic contour variation on mid/waterline rings (zero on outer flat apron)
      const wobble = r === 1 || r === 2 ? Math.sin(i * 0.9) * 0.22 + (rng() - 0.5) * 0.14 : 0;
      const off = ring.offset + wobble;
      positions.push(p.x + p.nx * off, ring.y, p.z + p.nz * off);
      colors.push(ring.color.r, ring.color.g, ring.color.b);
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < count; i++) {
      const nextI = (i + 1) % count;
      const a = r * count + i;
      const b = r * count + nextI;
      const c = (r + 1) * count + nextI;
      const d = (r + 1) * count + i;
      // Upward / pond-facing winding (+Y normal)
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function PondLotuses() {
  const lilyPadRef = useRef<THREE.InstancedMesh | null>(null);
  const lotusRef = useRef<THREE.InstancedMesh | null>(null);

  const data = useMemo(() => {
    const rng = mulberry32(257001);

    // Floating lily pads & pink lotus blossoms near pond banks & corners
    const pads: Array<{ x: number; z: number; s: number; rot: number }> = [];
    const lotuses: Array<{ x: number; z: number; s: number }> = [];
    const lotusClusters: Array<[number, number, number]> = [
      [-11.8, 22, 12],
      [11.5, 20, 14],
      [-12.3, 5, 11],
      [12.1, -2, 10],
      [-11.7, -22, 13],
      [11.3, -24, 13],
      [-6.5, -26.5, 9],
      [6.2, -26.5, 9],
    ];
    for (const [cx, cz, count] of lotusClusters) {
      for (let i = 0; i < count; i++) {
        const px = THREE.MathUtils.clamp(cx + (rng() - 0.5) * 4.8, -POND_HALF_W + 1.1, POND_HALF_W - 1.1);
        const pz = THREE.MathUtils.clamp(cz + (rng() - 0.5) * 6.5, -POND_HALF_L + 1.2, POND_HALF_L - 1.2);
        pads.push({ x: px, z: pz, s: 0.28 + rng() * 0.26, rot: rng() * Math.PI * 2 });
        if (rng() > 0.66) {
          lotuses.push({ x: px, z: pz, s: 0.14 + rng() * 0.08 });
        }
      }
    }

    return { pads, lotuses };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (lilyPadRef.current) {
      data.pads.forEach((p, i) => {
        dummy.position.set(p.x, SITE.POND.waterLevel + 0.018, p.z);
        dummy.rotation.set(-Math.PI / 2, 0, p.rot);
        dummy.scale.set(p.s, p.s, 1);
        dummy.updateMatrix();
        lilyPadRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lilyPadRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lotusRef.current) {
      data.lotuses.forEach((l, i) => {
        dummy.position.set(l.x, SITE.POND.waterLevel + 0.11, l.z);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.scale.set(l.s, l.s * 1.15, l.s);
        dummy.updateMatrix();
        lotusRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lotusRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  return (
    <group name="pond-lotuses">
      <instancedMesh
        ref={lilyPadRef}
        args={[undefined, undefined, data.pads.length]}
      >
        <circleGeometry args={[1, 14, 0.18, Math.PI * 1.88]} />
        <meshStandardMaterial color="#3c6632" roughness={0.62} />
      </instancedMesh>

      <instancedMesh
        ref={lotusRef}
        args={[undefined, undefined, data.lotuses.length]}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#e879a0" roughness={0.48} />
      </instancedMesh>
    </group>
  );
}

export function PondAndSurroundings({
  stage,
  timeOfDay,
  resolvedQuality,
}: PondAndSurroundingsProps) {
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const pavedBays = useSceneStore((s) => s.pavedBays);
  const setWalkTarget = useSceneStore((s) => s.setWalkTarget);
  const useWaterReflector = resolvedQuality === 'high' && cameraMode === 'orbit';

  const handleBankClick = (e: ThreeEvent<MouseEvent>) => {
    if (cameraMode !== 'walk' || e.delta > 6) return;
    const { x, z } = e.point;
    if (isWalkablePoint(x, z, stage, pavedBays)) {
      e.stopPropagation();
      setWalkTarget([x, z]);
      if (useSceneStore.getState().autoWalk) {
        useSceneStore.getState().setAutoWalk(false);
      }
    }
  };
  const waterNormal = useMemo(() => {
    const tex = getWaterNormalTexture();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 12);
    return tex;
  }, []);

  const concreteTex = useMemo(() => getConcreteBeamTexture(), []);
  const waterNormalScaleHigh = useMemo(() => new THREE.Vector2(0.14, 0.14), []);
  const waterNormalScaleLow = useMemo(() => new THREE.Vector2(0.22, 0.22), []);

  const embankmentGeo = useMemo(() => buildPondEmbankmentGeometry(timeOfDay), [timeOfDay]);
  useEffect(() => () => embankmentGeo.dispose(), [embankmentGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    waterNormal.offset.x = (waterNormal.offset.x + dt * 0.022) % 1;
    waterNormal.offset.y = (waterNormal.offset.y + dt * 0.015) % 1;
  });

  const waterColor =
    timeOfDay === 'night' ? '#0d1a26' : timeOfDay === 'sunset' ? '#3d392c' : '#2f402d';
  const grassColor =
    timeOfDay === 'night' ? '#1f291c' : timeOfDay === 'sunset' ? '#585b30' : '#4f6d37';

  const lampsLit = timeOfDay === 'sunset' || timeOfDay === 'night';

  return (
    <group name="pond-and-surroundings">
      {/* Pond bed beneath water */}
      <mesh position={[0, SITE.POND.bedLevel, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[SITE.POND.width + 6, SITE.POND.length + 6]} />
        <meshStandardMaterial color="#1f251b" roughness={1} />
      </mesh>

      {/* Pond water surface (31 x 60 m + tucked bank margin) */}
      <mesh
        position={[0, SITE.POND.waterLevel, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[SITE.POND.width + 5.2, SITE.POND.length + 5.2]} />
        {useWaterReflector ? (
          <MeshReflectorMaterial
            mirror={0.5}
            resolution={256}
            blur={[0, 0]}
            mixBlur={0}
            mixStrength={timeOfDay === 'night' ? 0.9 : 0.65}
            roughness={0.2}
            metalness={0.22}
            color={waterColor}
            normalMap={waterNormal}
            normalScale={waterNormalScaleHigh}
          />
        ) : (
          <meshStandardMaterial
            color={waterColor}
            roughness={0.16}
            metalness={0.38}
            envMapIntensity={1.25}
            normalMap={waterNormal}
            normalScale={waterNormalScaleLow}
          />
        )}
      </mesh>

      {/* Continuous rounded-corner sloped earthen/grass embankment around all 4 sides */}
      <mesh geometry={embankmentGeo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.96} side={THREE.DoubleSide} />
      </mesh>

      {/* Surrounding flat grassy ground terraces starting smoothly at top of embankment */}
      <mesh
        position={[0, BANK_HEIGHT, 47.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleBankClick}
      >
        <planeGeometry args={[118, 28]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>
      <mesh
        position={[0, BANK_HEIGHT, -47.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleBankClick}
      >
        <planeGeometry args={[118, 28]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>
      <mesh
        position={[-38.5, BANK_HEIGHT, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleBankClick}
      >
        <planeGeometry args={[40, 68]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>
      <mesh
        position={[38.5, BANK_HEIGHT, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={handleBankClick}
      >
        <planeGeometry args={[40, 68]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>

      {/* Concrete entry plaza, abutment support & path behind the 4 steps (z > 29.4) */}
      <mesh position={[0, BANK_HEIGHT + 0.02, 34.8]} receiveShadow onClick={handleBankClick}>
        <boxGeometry args={[8.5, 0.08, 10.8]} />
        <meshStandardMaterial map={concreteTex} color="#cfcbc2" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.9, 30.8]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 2.5, 2.8]} />
        <meshStandardMaterial map={concreteTex} color="#b8b3a8" roughness={0.9} />
      </mesh>
      <mesh position={[0, BANK_HEIGHT + 0.015, 46.5]} receiveShadow>
        <boxGeometry args={[5.2, 0.06, 13.5]} />
        <meshStandardMaterial map={concreteTex} color="#c5c1b8" roughness={0.88} />
      </mesh>

      {/* Shoreline concrete posts on both banks (A1.jpg) + Stage 3 shoreline Hongsa lamps (+300% brightness) */}
      {SHORELINE_POST_Z.map((pz, idx) => (
        <group key={`shore-pair-${pz}`}>
          {([-1, 1] as const).map((side) => {
            const px = side * (POND_HALF_W + 0.35);
            const castShoreLight =
              lampsLit &&
              (resolvedQuality === 'high' || (side === -1 ? idx % 2 === 0 : idx % 2 === 1));
            return (
              <group key={`shore-${side}-${pz}`} position={[px, 0, pz]}>
                <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.38, 1.95, 0.38]} />
                  <meshStandardMaterial map={concreteTex} color="#d4d0c7" roughness={0.84} />
                </mesh>
                {stage === 3 && (
                  <HongsaLampPost
                    position={[0, 1.7, 0]}
                    rotationY={side === -1 ? 0 : Math.PI}
                    lit={lampsLit}
                    brightnessTier="shoreline"
                    castLocalLight={castShoreLight}
                  />
                )}
              </group>
            );
          })}
        </group>
      ))}

      {/* Keep pond lily pads & pink lotus blossoms only (all trees/palms removed) */}
      <PondLotuses />
    </group>
  );
}

export default PondAndSurroundings;
