'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE } from '@/config/siteDimensions';
import {
  getConcreteBeamTexture,
  getFinishedDeckTextures,
  getPrecastConcreteTextures,
} from '@/lib/proceduralTextures';
import { getWalkSurfaceY, isWalkablePoint } from '@/lib/walkableSurface';
import { HongsaLampPost } from '@/components/scene/HongsaLampPost';
import {
  useSceneStore,
  type ConstructionStage,
  type ResolvedQuality,
  type TimeOfDay,
} from '@/store/useSceneStore';

interface BridgeAndPlatformProps {
  stage: ConstructionStage;
  pavedBays: number;
  timeOfDay: TimeOfDay;
  resolvedQuality: ResolvedQuality;
}

const BRIDGE_PIER_COUNT = SITE.BRIDGE.bayCount + 1; // 14 pairs
const BRIDGE_DECK_Y = SITE.BRIDGE.deckY; // 1.45
const PLATFORM_DECK_Y = SITE.PLATFORM.deckY; // 2.45 (+1.0 m above bridge walkway)
const BEAM_H = 0.34;
const PIER_BOTTOM_Y = SITE.POND.bedLevel; // -2.0

const BRIDGE_BEAM_CENTER_Y = BRIDGE_DECK_Y - 0.08 - BEAM_H / 2;
const BRIDGE_PIER_TOP_Y = BRIDGE_BEAM_CENTER_Y + BEAM_H / 2;
const BRIDGE_PIER_HEIGHT = BRIDGE_PIER_TOP_Y - PIER_BOTTOM_Y;
const BRIDGE_PIER_CENTER_Y = (BRIDGE_PIER_TOP_Y + PIER_BOTTOM_Y) / 2;

const PLATFORM_BEAM_CENTER_Y = PLATFORM_DECK_Y - 0.08 - BEAM_H / 2;
const PLATFORM_PIER_TOP_Y = PLATFORM_BEAM_CENTER_Y + BEAM_H / 2;
const PLATFORM_PIER_HEIGHT = PLATFORM_PIER_TOP_Y - PIER_BOTTOM_Y;
const PLATFORM_PIER_CENTER_Y = (PLATFORM_PIER_TOP_Y + PIER_BOTTOM_Y) / 2;

const BRIDGE_PIER_X = [-1.8, 1.8];
const PLATFORM_COL_X = [-5.8, -3.866, -1.933, 0, 1.933, 3.866, 5.8];
const PLATFORM_ROW_Z = [-11.2, -14.2, -17.2, -20.2];

// 7 pairs of bridge Hongsa lamps (every 2 bays: z = 27.8, 21.8, 15.8, 9.8, 3.8, -2.2, -8.2)
const BRIDGE_LAMP_Z = [27.8, 21.8, 15.8, 9.8, 3.8, -2.2, -8.2];
const PLATFORM_LAMP_POS: Array<{ x: number; z: number; rotY: number; light: boolean }> = [
  { x: -5.68, z: -11.55, rotY: 0, light: true },
  { x: 5.68, z: -11.55, rotY: Math.PI, light: false },
  { x: -5.68, z: -19.85, rotY: 0, light: false },
  { x: 5.68, z: -19.85, rotY: Math.PI, light: true },
];

export function BridgeAndPlatform({
  stage,
  pavedBays,
  timeOfDay,
  resolvedQuality,
}: BridgeAndPlatformProps) {
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const selectedBay = useSceneStore((s) => s.selectedBay);
  const setSelectedBay = useSceneStore((s) => s.setSelectedBay);
  const walkTarget = useSceneStore((s) => s.walkTarget);
  const setWalkTarget = useSceneStore((s) => s.setWalkTarget);

  const beamTex = useMemo(() => getConcreteBeamTexture(), []);
  const precastTex = useMemo(() => getPrecastConcreteTextures(), []);
  const deckTex = useMemo(() => getFinishedDeckTextures(), []);

  const planksRef = useRef<THREE.InstancedMesh | null>(null);
  const rebarRef = useRef<THREE.InstancedMesh | null>(null);
  const targetRingRef = useRef<THREE.Mesh | null>(null);

  const ps = SITE.PLATFORM_STAIRS;
  const flatBridgeLen = SITE.BRIDGE.zStart - ps.zStart; // 37.2 m (stops cleanly at foot of platform stairs)
  const flatBridgeMidZ = (SITE.BRIDGE.zStart + ps.zStart) / 2;
  const railHeight = 0.95;

  // Finished bridge deck geometry (stops at z = -9.4 so 5-step stair rises cleanly from -9.4 to -11.2)
  const bridgeDeckGeo = useMemo(() => {
    const bw = SITE.BRIDGE.width - 0.08; // 3.92
    const geo = new THREE.PlaneGeometry(bw, flatBridgeLen);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i) + flatBridgeMidZ;
      uv.setXY(i, (vx + 2.0) / 4.0, (SITE.BRIDGE.zStart - vz) / 3.0);
    }
    uv.needsUpdate = true;
    return geo;
  }, [flatBridgeLen, flatBridgeMidZ]);

  // Finished raised platform deck geometry (11.92 x 8.92 m at y = 2.45)
  const platformDeckGeo = useMemo(() => {
    const pw = SITE.PLATFORM.width - 0.08;
    const pd = SITE.PLATFORM.depth - 0.08;
    const midZ = (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2;
    const geo = new THREE.PlaneGeometry(pw, pd);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i) + midZ;
      uv.setXY(i, (vx + 2.0) / 4.0, (SITE.PLATFORM.zStart - vz) / 3.0);
    }
    uv.needsUpdate = true;
    return geo;
  }, []);

  // Parallelogram sloped glass panel for the connecting 5-step staircase (vertical joints at both ends)
  const stairGlassGeo = useMemo(() => {
    const run = ps.zStart - ps.zEnd; // 1.8 m
    const shape = new THREE.Shape();
    shape.moveTo(0, BRIDGE_DECK_Y + 0.04);
    shape.lineTo(run, PLATFORM_DECK_Y + 0.04);
    shape.lineTo(run, PLATFORM_DECK_Y + railHeight + 0.04);
    shape.lineTo(0, BRIDGE_DECK_Y + railHeight + 0.04);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
    geo.translate(0, 0, -0.0125);
    // Rotate +90° around Y so local +X maps to world -Z (from ps.zStart toward ps.zEnd)
    geo.rotateY(Math.PI / 2);
    return geo;
  }, [ps.zEnd, ps.zStart, railHeight]);

  useEffect(() => {
    return () => {
      bridgeDeckGeo.dispose();
      platformDeckGeo.dispose();
      stairGlassGeo.dispose();
    };
  }, [bridgeDeckGeo, platformDeckGeo, stairGlassGeo]);

  // Configure repeating wrap for finished deck textures
  useEffect(() => {
    const allMaps = [deckTex.map, deckTex.roughnessMap, deckTex.bumpMap];
    for (const m of allMaps) {
      m.wrapS = THREE.RepeatWrapping;
      m.wrapT = THREE.RepeatWrapping;
      m.repeat.set(1, 1);
      m.needsUpdate = true;
    }
  }, [deckTex]);

  // Precompute all 143 precast plank transforms (13 bays × 11 planks)
  const plankTransforms = useMemo(() => {
    const arr: Array<{ x: number; z: number; bay: number }> = [];
    const totalW = (SITE.BRIDGE.planksPerBay - 1) * SITE.BRIDGE.plankWidth;
    for (let bay = 1; bay <= SITE.BRIDGE.bayCount; bay++) {
      const zCenter = SITE.BRIDGE.zStart - (bay - 0.5) * SITE.BRIDGE.bayLength;
      for (let p = 0; p < SITE.BRIDGE.planksPerBay; p++) {
        const px = -totalW / 2 + p * SITE.BRIDGE.plankWidth;
        arr.push({ x: px, z: zCenter, bay });
      }
    }
    return arr;
  }, []);

  // Update Stage 2 InstancedMesh precast planks whenever pavedBays / selectedBay / stage changes
  useEffect(() => {
    const mesh = planksRef.current;
    if (!mesh || stage !== 2) return;

    const dummy = new THREE.Object3D();
    const normalCol = new THREE.Color('#ded9cf');
    const highlightCol = new THREE.Color('#ffe08a');

    plankTransforms.forEach((pt, idx) => {
      if (pt.bay <= pavedBays) {
        dummy.position.set(pt.x, BRIDGE_DECK_Y - 0.04, pt.z);
        dummy.scale.set(1, 1, 1);
      } else {
        // Hide unpaved planks cleanly below pond bed
        dummy.position.set(pt.x, -25, pt.z);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, selectedBay === pt.bay ? highlightCol : normalCol);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [stage, pavedBays, selectedBay, plankTransforms]);

  // Rebar starter rods on columns (Stage 1 & Stage 2 edge rods matching fac2a7fd & A1.jpg)
  const rebarPositions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < BRIDGE_PIER_COUNT; i++) {
      const z = SITE.BRIDGE.zStart - i * SITE.BRIDGE.bayLength;
      for (const px of BRIDGE_PIER_X) {
        pts.push([px - 0.08, z - 0.08]);
        pts.push([px + 0.08, z + 0.08]);
      }
    }
    for (const cx of PLATFORM_COL_X) {
      for (const cz of PLATFORM_ROW_Z) {
        pts.push([cx - 0.08, cz - 0.08]);
        pts.push([cx + 0.08, cz + 0.08]);
      }
    }
    return pts;
  }, []);

  useEffect(() => {
    const mesh = rebarRef.current;
    if (!mesh || stage === 3) return;
    const dummy = new THREE.Object3D();
    rebarPositions.forEach(([rx, rz], i) => {
      const isPlatformCol = rz <= SITE.PLATFORM.zStart + 0.05;
      const showInStage2 = Math.abs(rx) > 1.7 && rz > -11.3 && i % 2 === 0;
      if (stage === 1 || showInStage2) {
        const rodBaseY = isPlatformCol ? PLATFORM_DECK_Y : BRIDGE_DECK_Y;
        dummy.position.set(rx, rodBaseY + 0.22, rz);
        dummy.scale.set(1, 1, 1);
      } else {
        dummy.position.set(rx, -25, rz);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [stage, rebarPositions]);

  // Gentle pulse for Tap-to-Walk golden target ring
  useFrame((state) => {
    if (targetRingRef.current && walkTarget) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 5.0) * 0.14;
      targetRingRef.current.scale.set(s, s, 1);
    }
  });

  const handleWalkPlaneClick = (e: ThreeEvent<MouseEvent>) => {
    if (cameraMode !== 'walk') return;
    // Ignore pointer drags used to look around so camera doesn't jump forward
    if (e.delta > 6) return;
    e.stopPropagation();
    const { x, z } = e.point;
    if (isWalkablePoint(x, z, stage, pavedBays)) {
      setWalkTarget([x, z]);
      if (useSceneStore.getState().autoWalk) {
        useSceneStore.getState().setAutoWalk(false);
      }
    }
  };

  const lampsLit = timeOfDay === 'sunset' || timeOfDay === 'night';

  // Glass balustrade dimensions (Stage 3)
  const bridgeGlassY = BRIDGE_DECK_Y + railHeight / 2 + 0.04;
  const bridgeHandrailY = BRIDGE_DECK_Y + railHeight + 0.06;
  const platGlassY = PLATFORM_DECK_Y + railHeight / 2 + 0.04;
  const platHandrailY = PLATFORM_DECK_Y + railHeight + 0.06;

  // Connecting stair sloped handrail geometry
  const stairRun = ps.zStart - ps.zEnd; // 1.8 m
  const stairRise = ps.yTop - ps.yBottom; // 1.0 m
  const stairSlopeLen = Math.hypot(stairRun, stairRise);
  const stairSlopeAngle = Math.atan2(stairRise, stairRun);
  const stairMidZ = (ps.zStart + ps.zEnd) / 2;
  const stairMidHandrailY = (bridgeHandrailY + platHandrailY) / 2;
  const stairStepDepth = stairRun / ps.steps;
  const stairStepRise = stairRise / ps.steps;

  // Spigot positions along flat bridge edges & platform outer edges
  const bridgeSpigotZ = useMemo(() => {
    const arr: number[] = [];
    for (let z = SITE.BRIDGE.zStart - 0.6; z >= ps.zStart + 0.2; z -= 1.8) {
      arr.push(z);
    }
    return arr;
  }, [ps.zStart]);

  const platformBackSpigotX = [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4];
  const platformSideSpigotZ = [-12.2, -14.2, -16.2, -18.2, -19.6];

  return (
    <group name="bridge-and-platform">
      {/* ======= SHARED CONCRETE SUBSTRUCTURE (ALL STAGES) ======= */}
      {/* Bridge 14 pier pairs */}
      {Array.from({ length: BRIDGE_PIER_COUNT }).map((_, i) => {
        const z = SITE.BRIDGE.zStart - i * SITE.BRIDGE.bayLength;
        return (
          <group key={`pier-row-${i}`}>
            {BRIDGE_PIER_X.map((px) => (
              <mesh
                key={`pier-${i}-${px}`}
                position={[px, BRIDGE_PIER_CENTER_Y, z]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.32, BRIDGE_PIER_HEIGHT, 0.32]} />
                <meshStandardMaterial map={beamTex} color="#c5c2ba" roughness={0.88} />
              </mesh>
            ))}
            {/* Transverse crossbeam */}
            <mesh position={[0, BRIDGE_BEAM_CENTER_Y, z]} castShadow receiveShadow>
              <boxGeometry args={[SITE.BRIDGE.width, BEAM_H, 0.28]} />
              <meshStandardMaterial map={beamTex} color="#cbc7be" roughness={0.86} />
            </mesh>
          </group>
        );
      })}

      {/* Bridge longitudinal edge & center beams */}
      {[-1.84, 0, 1.84].map((bx) => (
        <mesh
          key={`bridge-beam-${bx}`}
          position={[bx, BRIDGE_BEAM_CENTER_Y, (SITE.BRIDGE.zStart + SITE.BRIDGE.zEnd) / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.26, BEAM_H, SITE.BRIDGE.zStart - SITE.BRIDGE.zEnd]} />
          <meshStandardMaterial map={beamTex} color="#c8c4bb" roughness={0.86} />
        </mesh>
      ))}

      {/* Platform 28 columns (7 x 4) — raised +1.0 m taller than bridge piers */}
      {PLATFORM_COL_X.map((cx) =>
        PLATFORM_ROW_Z.map((cz) => (
          <mesh
            key={`pcol-${cx}-${cz}`}
            position={[cx, PLATFORM_PIER_CENTER_Y, cz]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.34, PLATFORM_PIER_HEIGHT, 0.34]} />
            <meshStandardMaterial map={beamTex} color="#c4c0b7" roughness={0.88} />
          </mesh>
        ))
      )}

      {/* Platform longitudinal beams (7 along X) */}
      {PLATFORM_COL_X.map((cx) => (
        <mesh
          key={`pbeam-z-${cx}`}
          position={[cx, PLATFORM_BEAM_CENTER_Y, (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.28, BEAM_H, SITE.PLATFORM.depth + 0.28]} />
          <meshStandardMaterial map={beamTex} color="#c9c5bc" roughness={0.86} />
        </mesh>
      ))}

      {/* Platform transverse beams (4 along Z) */}
      {PLATFORM_ROW_Z.map((cz) => (
        <mesh key={`pbeam-x-${cz}`} position={[0, PLATFORM_BEAM_CENTER_Y, cz]} castShadow receiveShadow>
          <boxGeometry args={[SITE.PLATFORM.width, BEAM_H, 0.28]} />
          <meshStandardMaterial map={beamTex} color="#c9c5bc" roughness={0.86} />
        </mesh>
      ))}

      {/* 4 Concrete Entry Steps (z = 27.8 -> 29.5, y = 1.45 -> 2.15) */}
      <group name="entry-stairs">
        {Array.from({ length: SITE.STAIRS.steps }).map((_, i) => {
          const stepT = (i + 1) / SITE.STAIRS.steps;
          const stepDepth = (SITE.STAIRS.zStart - SITE.STAIRS.zEnd) / SITE.STAIRS.steps;
          const topY = SITE.STAIRS.yBottom + (SITE.STAIRS.yTop - SITE.STAIRS.yBottom) * stepT;
          const zCenter = SITE.STAIRS.zEnd + (i + 0.5) * stepDepth;
          const h = topY - (SITE.STAIRS.yBottom - 0.35);
          return (
            <mesh
              key={`step-${i}`}
              position={[0, SITE.STAIRS.yBottom - 0.35 + h / 2, zCenter]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[SITE.STAIRS.width, h, stepDepth + 0.04]} />
              <meshStandardMaterial
                map={precastTex.map}
                bumpMap={precastTex.bumpMap}
                bumpScale={0.02}
                color="#d4cfc4"
                roughness={0.88}
              />
            </mesh>
          );
        })}
      </group>

      {/* ======= REBAR STARTER RODS (Stages 1 & 2) ======= */}
      {stage < 3 && (
        <instancedMesh ref={rebarRef} args={[undefined, undefined, rebarPositions.length]}>
          <cylinderGeometry args={[0.016, 0.016, 0.52, 6]} />
          <meshStandardMaterial color="#584336" metalness={0.7} roughness={0.55} />
        </instancedMesh>
      )}

      {/* ======= BLUE PVC TEMPORARY PIPES (Stage 1 & Stage 2 unpaved bays) ======= */}
      {stage < 3 &&
        Array.from({ length: SITE.BRIDGE.bayCount }).map((_, idx) => {
          const bay = idx + 1;
          if (stage === 2 && bay <= pavedBays) return null;
          if (stage === 1 && bay > 4) return null; // Early bays like A1/fac2a7fd
          const zCenter = SITE.BRIDGE.zStart - (bay - 0.5) * SITE.BRIDGE.bayLength;
          return (
            <group key={`pvc-bay-${bay}`}>
              {[-0.95, 0.0, 0.95].map((px) => (
                <mesh
                  key={`pvc-${bay}-${px}`}
                  position={[px, BRIDGE_DECK_Y - 0.14, zCenter]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.055, 0.055, SITE.BRIDGE.bayLength - 0.1, 8]} />
                  <meshStandardMaterial color="#3c7ca8" roughness={0.45} />
                </mesh>
              ))}
            </group>
          );
        })}

      {/* ======= LOOSE WOOD WORK PLANKS ON STAGE 1 / FIRST UNPAVED BAY ======= */}
      {stage === 1 && (
        <group>
          <mesh position={[-1.1, BRIDGE_DECK_Y - 0.02, 26.3]} castShadow receiveShadow>
            <boxGeometry args={[0.55, 0.05, 3.3]} />
            <meshStandardMaterial color="#bfa47c" roughness={0.85} />
          </mesh>
          <mesh position={[-0.45, BRIDGE_DECK_Y - 0.02, 26.3]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.05, 3.1]} />
            <meshStandardMaterial color="#c9ae86" roughness={0.85} />
          </mesh>
        </group>
      )}
      {stage === 2 && pavedBays < SITE.BRIDGE.bayCount && (
        <group>
          {(() => {
            const zWork = SITE.BRIDGE.zStart - (pavedBays + 0.5) * SITE.BRIDGE.bayLength;
            return (
              <>
                <mesh position={[-1.15, BRIDGE_DECK_Y + 0.02, zWork]} castShadow receiveShadow>
                  <boxGeometry args={[0.45, 0.05, 3.2]} />
                  <meshStandardMaterial color="#cbb38a" roughness={0.84} />
                </mesh>
                <mesh position={[0.15, BRIDGE_DECK_Y + 0.01, zWork + 0.15]} rotation={[0, 0.06, 0]} castShadow>
                  <boxGeometry args={[0.35, 0.05, 2.95]} />
                  <meshStandardMaterial color="#bda278" roughness={0.84} />
                </mesh>
              </>
            );
          })()}
        </group>
      )}

      {/* ======= STAGE 2: 143 INDIVIDUAL PRECAST PLANKS (InstancedMesh) ======= */}
      {stage === 2 && (
        <group>
          <instancedMesh
            ref={planksRef}
            args={[undefined, undefined, plankTransforms.length]}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (cameraMode === 'walk') return;
              e.stopPropagation();
              const id = e.instanceId;
              if (id !== undefined && plankTransforms[id]) {
                const bay = plankTransforms[id].bay;
                setSelectedBay(selectedBay === bay ? null : bay);
              }
            }}
          >
            <boxGeometry
              args={[SITE.BRIDGE.plankWidth - 0.018, 0.08, SITE.BRIDGE.bayLength - 0.06]}
            />
            <meshStandardMaterial
              map={precastTex.map}
              roughnessMap={precastTex.roughnessMap}
              bumpMap={precastTex.bumpMap}
              bumpScale={0.022}
              roughness={0.88}
            />
          </instancedMesh>

          {/* Subtle highlight slab when a bay is selected */}
          {selectedBay !== null && selectedBay <= pavedBays && (
            <mesh
              position={[
                0,
                BRIDGE_DECK_Y + 0.008,
                SITE.BRIDGE.zStart - (selectedBay - 0.5) * SITE.BRIDGE.bayLength,
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[SITE.BRIDGE.width, SITE.BRIDGE.bayLength]} />
              <meshBasicMaterial color="#fbbf24" transparent opacity={0.18} depthWrite={false} />
            </mesh>
          )}

          {/* 5-step concrete connecting stairs up to the +1.0 m elevated platform */}
          {pavedBays >= SITE.BRIDGE.bayCount && (
            <group name="stage2-platform-stairs">
              {Array.from({ length: ps.steps }).map((_, i) => {
                const topY = ps.yBottom + (i + 1) * stairStepRise;
                const zCenter = ps.zStart - (i + 0.5) * stairStepDepth;
                const h = topY - (BRIDGE_DECK_Y - 0.12);
                return (
                  <mesh
                    key={`s2-pstep-${i}`}
                    position={[0, BRIDGE_DECK_Y - 0.12 + h / 2, zCenter]}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[ps.width, h, stairStepDepth + 0.02]} />
                    <meshStandardMaterial
                      map={precastTex.map}
                      bumpMap={precastTex.bumpMap}
                      bumpScale={0.02}
                      color="#d4cfc4"
                      roughness={0.88}
                    />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Prepared concrete slab deck on the elevated 18-bay platform in Stage 2 */}
          <mesh
            position={[0, PLATFORM_DECK_Y - 0.04, (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[SITE.PLATFORM.width, 0.08, SITE.PLATFORM.depth]} />
            <meshStandardMaterial
              map={precastTex.map}
              bumpMap={precastTex.bumpMap}
              bumpScale={0.015}
              color="#cfc9be"
              roughness={0.85}
            />
          </mesh>
        </group>
      )}

      {/* ======= STAGE 3: FINISHED GLOSSY WOOD + MARBLE DECK, +1m ELEVATED PLATFORM, GLASS BALUSTRADE & HONGSA LAMPS ======= */}
      {stage === 3 && (
        <group name="stage-3-finished">
          {/* Structural under-slab thickness */}
          <mesh
            position={[0, BRIDGE_DECK_Y - 0.05, (SITE.BRIDGE.zStart + SITE.BRIDGE.zEnd) / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[SITE.BRIDGE.width, 0.1, SITE.BRIDGE.zStart - SITE.BRIDGE.zEnd]} />
            <meshStandardMaterial color="#b8b0a3" roughness={0.78} />
          </mesh>
          <mesh
            position={[0, PLATFORM_DECK_Y - 0.05, (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[SITE.PLATFORM.width, 0.1, SITE.PLATFORM.depth]} />
            <meshStandardMaterial color="#b8b0a3" roughness={0.78} />
          </mesh>

          {/* Glossy bridge wood-grain & cream-marble inlay deck surface (stops at z = -9.4) */}
          <mesh
            geometry={bridgeDeckGeo}
            position={[0, BRIDGE_DECK_Y + 0.005, flatBridgeMidZ]}
            receiveShadow
          >
            <meshStandardMaterial
              map={deckTex.map}
              roughnessMap={deckTex.roughnessMap}
              bumpMap={deckTex.bumpMap}
              bumpScale={0.01}
              roughness={resolvedQuality === 'high' ? 0.22 : 0.28}
              metalness={resolvedQuality === 'high' ? 0.12 : 0.08}
              envMapIntensity={1.35}
            />
          </mesh>

          {/* Finished 5-step connecting staircase rising +1.0 m to the elevated sanctuary platform */}
          <group name="stage3-platform-stairs">
            {Array.from({ length: ps.steps }).map((_, i) => {
              const topY = ps.yBottom + (i + 1) * stairStepRise;
              const zCenter = ps.zStart - (i + 0.5) * stairStepDepth;
              const h = topY - (BRIDGE_DECK_Y - 0.12);
              return (
                <group key={`s3-pstep-${i}`}>
                  {/* Riser base */}
                  <mesh
                    position={[0, BRIDGE_DECK_Y - 0.12 + h / 2, zCenter]}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[ps.width, h, stairStepDepth + 0.01]} />
                    <meshStandardMaterial color="#b5a58d" roughness={0.55} />
                  </mesh>
                  {/* Warm glossy teak wood tread cap with subtle overhang */}
                  <mesh position={[0, topY - 0.02, zCenter + 0.015]} castShadow receiveShadow>
                    <boxGeometry args={[ps.width - 0.04, 0.045, stairStepDepth + 0.04]} />
                    <meshStandardMaterial color="#8c5832" roughness={0.32} metalness={0.08} />
                  </mesh>
                  {/* Center cream-marble inlay strip matching A2.jpg walkway */}
                  <mesh position={[0, topY + 0.004, zCenter + 0.01]} receiveShadow>
                    <boxGeometry args={[2.1, 0.012, stairStepDepth - 0.04]} />
                    <meshStandardMaterial color="#e8e2d5" roughness={0.24} metalness={0.08} />
                  </mesh>
                </group>
              );
            })}
          </group>

          {/* Raised +1.0 m finished sanctuary platform deck surface (y = 2.45) */}
          <mesh
            geometry={platformDeckGeo}
            position={[0, PLATFORM_DECK_Y + 0.005, (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2]}
            receiveShadow
          >
            <meshStandardMaterial
              map={deckTex.map}
              roughnessMap={deckTex.roughnessMap}
              bumpMap={deckTex.bumpMap}
              bumpScale={0.01}
              roughness={0.26}
              metalness={0.1}
            />
          </mesh>

          {/* Tempered Glass Balustrade (bridge flat + sloped connecting stairs + raised platform edges) */}
          <group name="glass-balustrade">
            {/* Bridge left & right flat glass panels (z = 27.8 -> -9.4) */}
            {([-1, 1] as const).map((side) => {
              const gx = side * 1.92;
              return (
                <group key={`b-rail-${side}`}>
                  <mesh position={[gx, bridgeGlassY, flatBridgeMidZ]}>
                    <boxGeometry args={[0.025, railHeight, flatBridgeLen]} />
                    <meshPhysicalMaterial
                      color="#cfe5e2"
                      transparent
                      opacity={0.34}
                      roughness={0.08}
                      metalness={0.05}
                      clearcoat={1}
                      depthWrite={false}
                    />
                  </mesh>
                  {/* Continuous stainless top handrail */}
                  <mesh
                    position={[gx, bridgeHandrailY, flatBridgeMidZ]}
                    rotation={[Math.PI / 2, 0, 0]}
                    castShadow
                  >
                    <cylinderGeometry args={[0.028, 0.028, flatBridgeLen, 10]} />
                    <meshStandardMaterial color="#e0e4e8" metalness={0.92} roughness={0.18} />
                  </mesh>
                  {/* Base spigots */}
                  {bridgeSpigotZ.map((sz) => (
                    <mesh key={`sp-${side}-${sz}`} position={[gx, BRIDGE_DECK_Y + 0.09, sz]}>
                      <boxGeometry args={[0.065, 0.18, 0.055]} />
                      <meshStandardMaterial color="#d2d8de" metalness={0.9} roughness={0.22} />
                    </mesh>
                  ))}

                  {/* Sloped glass panel along connecting 5-step staircase (z = -9.4 -> -11.2) */}
                  <mesh geometry={stairGlassGeo} position={[gx, 0, ps.zStart]}>
                    <meshPhysicalMaterial
                      color="#cfe5e2"
                      transparent
                      opacity={0.34}
                      roughness={0.08}
                      metalness={0.05}
                      clearcoat={1}
                      depthWrite={false}
                    />
                  </mesh>
                  {/* Angled stainless steel top handrail rising cleanly to the platform wing */}
                  <mesh
                    position={[gx, stairMidHandrailY, stairMidZ]}
                    rotation={[Math.PI / 2 + stairSlopeAngle, 0, 0]}
                    castShadow
                  >
                    <cylinderGeometry args={[0.028, 0.028, stairSlopeLen + 0.06, 10]} />
                    <meshStandardMaterial color="#e0e4e8" metalness={0.92} roughness={0.18} />
                  </mesh>
                  {/* Vertical stainless transition posts at bottom & top of connecting stairs */}
                  <mesh position={[gx, BRIDGE_DECK_Y + railHeight / 2 + 0.04, ps.zStart]}>
                    <cylinderGeometry args={[0.022, 0.026, railHeight + 0.08, 8]} />
                    <meshStandardMaterial color="#d2d8de" metalness={0.9} roughness={0.2} />
                  </mesh>
                  <mesh position={[gx, PLATFORM_DECK_Y + railHeight / 2 + 0.04, ps.zEnd]}>
                    <cylinderGeometry args={[0.022, 0.026, railHeight + 0.08, 8]} />
                    <meshStandardMaterial color="#d2d8de" metalness={0.9} roughness={0.2} />
                  </mesh>
                </group>
              );
            })}

            {/* Platform front wing glass panels (raised y = 2.45, connecting ±1.92 to ±5.92) */}
            {([-1, 1] as const).map((side) => (
              <group key={`p-wing-${side}`}>
                <mesh position={[side * 3.92, platGlassY, SITE.PLATFORM.zStart]}>
                  <boxGeometry args={[4.0, railHeight, 0.025]} />
                  <meshPhysicalMaterial
                    color="#cfe5e2"
                    transparent
                    opacity={0.34}
                    roughness={0.08}
                    metalness={0.05}
                    depthWrite={false}
                  />
                </mesh>
                <mesh
                  position={[side * 3.92, platHandrailY, SITE.PLATFORM.zStart]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.028, 0.028, 4.0, 10]} />
                  <meshStandardMaterial color="#e0e4e8" metalness={0.92} roughness={0.18} />
                </mesh>
              </group>
            ))}

            {/* Platform left & right outer glass edges (raised y = 2.45) */}
            {([-1, 1] as const).map((side) => {
              const gx = side * 5.92;
              const gz = (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2;
              return (
                <group key={`p-side-${side}`}>
                  <mesh position={[gx, platGlassY, gz]}>
                    <boxGeometry args={[0.025, railHeight, SITE.PLATFORM.depth]} />
                    <meshPhysicalMaterial
                      color="#cfe5e2"
                      transparent
                      opacity={0.34}
                      roughness={0.08}
                      metalness={0.05}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh position={[gx, platHandrailY, gz]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.028, 0.028, SITE.PLATFORM.depth, 10]} />
                    <meshStandardMaterial color="#e0e4e8" metalness={0.92} roughness={0.18} />
                  </mesh>
                  {platformSideSpigotZ.map((sz) => (
                    <mesh key={`psp-${side}-${sz}`} position={[gx, PLATFORM_DECK_Y + 0.09, sz]}>
                      <boxGeometry args={[0.065, 0.18, 0.055]} />
                      <meshStandardMaterial color="#d2d8de" metalness={0.9} roughness={0.22} />
                    </mesh>
                  ))}
                </group>
              );
            })}

            {/* Platform back outer glass edge (z = -20.12, raised y = 2.45) */}
            <group>
              <mesh position={[0, platGlassY, SITE.PLATFORM.zEnd + 0.08]}>
                <boxGeometry args={[SITE.PLATFORM.width - 0.16, railHeight, 0.025]} />
                <meshPhysicalMaterial
                  color="#cfe5e2"
                  transparent
                  opacity={0.34}
                  roughness={0.08}
                  metalness={0.05}
                  depthWrite={false}
                />
              </mesh>
              <mesh
                position={[0, platHandrailY, SITE.PLATFORM.zEnd + 0.08]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.028, 0.028, SITE.PLATFORM.width - 0.16, 10]} />
                <meshStandardMaterial color="#e0e4e8" metalness={0.92} roughness={0.18} />
              </mesh>
              {platformBackSpigotX.map((sx) => (
                <mesh key={`pbsp-${sx}`} position={[sx, PLATFORM_DECK_Y + 0.09, SITE.PLATFORM.zEnd + 0.08]}>
                  <boxGeometry args={[0.055, 0.18, 0.065]} />
                  <meshStandardMaterial color="#d2d8de" metalness={0.9} roughness={0.22} />
                </mesh>
              ))}
            </group>
          </group>

          {/* 7 pairs of Golden Hongsa Lamp Posts along bridge (+100% walkway brightness) */}
          <group name="bridge-hongsa-lamps">
            {BRIDGE_LAMP_Z.map((lz, idx) => (
              <group key={`lamp-pair-${lz}`}>
                <HongsaLampPost
                  position={[-1.78, BRIDGE_DECK_Y, lz]}
                  rotationY={0}
                  lit={lampsLit}
                  brightnessTier="walkway"
                  castLocalLight={lampsLit && (idx === 0 || idx === 3 || idx === 6)}
                />
                <HongsaLampPost
                  position={[1.78, BRIDGE_DECK_Y, lz]}
                  rotationY={Math.PI}
                  lit={lampsLit}
                  brightnessTier="walkway"
                  castLocalLight={lampsLit && (idx === 1 || idx === 4)}
                />
              </group>
            ))}

            {/* 4 Hongsa lamps around raised platform perimeter (y = 2.45, +100% brightness) */}
            {PLATFORM_LAMP_POS.map((lp, idx) => (
              <HongsaLampPost
                key={`plat-lamp-${idx}`}
                position={[lp.x, PLATFORM_DECK_Y, lp.z]}
                rotationY={lp.rotY}
                lit={lampsLit}
                brightnessTier="walkway"
                castLocalLight={lampsLit && (resolvedQuality === 'high' || lp.light)}
              />
            ))}
          </group>
        </group>
      )}

      {/* ======= INVISIBLE TAP-TO-WALK RAYCAST DECK (Walk Mode only) ======= */}
      {cameraMode === 'walk' && (
        <group>
          <mesh
            position={[0, BRIDGE_DECK_Y + 0.02, flatBridgeMidZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={handleWalkPlaneClick}
          >
            <planeGeometry args={[SITE.BRIDGE.width, flatBridgeLen]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* Tilted raycast ramp along the 5-step connecting stairs */}
          <mesh
            position={[0, (BRIDGE_DECK_Y + PLATFORM_DECK_Y) / 2 + 0.04, stairMidZ]}
            rotation={[-Math.PI / 2 + stairSlopeAngle, 0, 0]}
            onClick={handleWalkPlaneClick}
          >
            <planeGeometry args={[ps.width, stairSlopeLen]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* Raised platform raycast deck */}
          <mesh
            position={[0, PLATFORM_DECK_Y + 0.02, (SITE.PLATFORM.zStart + SITE.PLATFORM.zEnd) / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={handleWalkPlaneClick}
          >
            <planeGeometry args={[SITE.PLATFORM.width, SITE.PLATFORM.depth]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Pulsing golden ring indicator at active Tap-to-Walk target */}
      {cameraMode === 'walk' && walkTarget && (
        <mesh
          ref={targetRingRef}
          position={[walkTarget[0], getWalkSurfaceY(walkTarget[1], walkTarget[0]) + 0.035, walkTarget[1]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.26, 0.38, 28]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

export default BridgeAndPlatform;
