'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

export interface HongsaLampPostProps {
  position: [number, number, number];
  rotationY?: number;
  lit: boolean;
  castLocalLight?: boolean;
  brightnessTier?: 'walkway' | 'shoreline';
  lightIntensity?: number;
  lightDistance?: number;
  lightDecay?: number;
}

interface SharedLampAssets {
  plinthGeo: THREE.BufferGeometry;
  baseBellGeo: THREE.BufferGeometry;
  baseGoldRingLowGeo: THREE.BufferGeometry;
  baseGoldRingMidGeo: THREE.BufferGeometry;
  shaftGeo: THREE.BufferGeometry;
  collarGeo: THREE.BufferGeometry;
  capitalGeo: THREE.BufferGeometry;
  bodyGeo: THREE.BufferGeometry;
  neckGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  crestGeo: THREE.BufferGeometry;
  beakGeo: THREE.BufferGeometry;
  wingGeo: THREE.BufferGeometry;
  tailGeo: THREE.BufferGeometry;
  legGeo: THREE.BufferGeometry;
  rodGeo: THREE.BufferGeometry;
  lanternCapGeo: THREE.BufferGeometry;
  lanternGlobeGeo: THREE.BufferGeometry;
  lanternFinialGeo: THREE.BufferGeometry;
  bronzeMat: THREE.MeshStandardMaterial;
  antiqueGoldMat: THREE.MeshStandardMaterial;
  brightGoldMat: THREE.MeshStandardMaterial;
  lanternLitWalkwayMat: THREE.MeshStandardMaterial;
  lanternLitShoreMat: THREE.MeshStandardMaterial;
  lanternUnlitMat: THREE.MeshStandardMaterial;
}

let cachedAssets: SharedLampAssets | null = null;

function createTaperedTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  radialSegments: number,
  radiusAt: (t: number) => number,
  scaleZ = 1
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusAt(t);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(v);
      const sin = Math.sin(v) * scaleZ;

      normal.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      );
      vertex.copy(pt).addScaledVector(normal, r);

      positions.push(vertex.x, vertex.y, vertex.z);
      normal.normalize();
      normals.push(normal.x, normal.y, normal.z);
      uvs.push(t, j / radialSegments);
    }
  }

  const row = radialSegments + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getSharedLampAssets(): SharedLampAssets {
  if (cachedAssets) return cachedAssets;

  // Grounded octagonal plinth pad (y = 0..0.09)
  const plinthGeo = new THREE.CylinderGeometry(0.19, 0.215, 0.09, 8);
  plinthGeo.translate(0, 0.045, 0);

  // Fluted flared Thai octagonal pedestal base (y = 0.09..0.72)
  const baseProfile = [
    new THREE.Vector2(0.01, 0.09),
    new THREE.Vector2(0.185, 0.09),
    new THREE.Vector2(0.175, 0.14),
    new THREE.Vector2(0.148, 0.21),
    new THREE.Vector2(0.132, 0.28),
    new THREE.Vector2(0.155, 0.34),
    new THREE.Vector2(0.142, 0.39),
    new THREE.Vector2(0.112, 0.49),
    new THREE.Vector2(0.092, 0.59),
    new THREE.Vector2(0.108, 0.64),
    new THREE.Vector2(0.088, 0.69),
    new THREE.Vector2(0.070, 0.72),
  ];
  const baseBellGeo = new THREE.LatheGeometry(baseProfile, 8);

  const baseGoldRingLowGeo = new THREE.TorusGeometry(0.146, 0.016, 10, 16);
  baseGoldRingLowGeo.rotateX(Math.PI / 2);

  const baseGoldRingMidGeo = new THREE.TorusGeometry(0.098, 0.015, 10, 16);
  baseGoldRingMidGeo.rotateX(Math.PI / 2);

  // Slender tapered pole shaft (y = 0.72..2.68)
  const shaftGeo = new THREE.CylinderGeometry(0.043, 0.068, 1.96, 14);
  shaftGeo.translate(0, 1.7, 0);

  // Decorative collar ring reused along shaft
  const collarProfile = [
    new THREE.Vector2(0.042, -0.045),
    new THREE.Vector2(0.074, -0.024),
    new THREE.Vector2(0.084, 0.0),
    new THREE.Vector2(0.074, 0.024),
    new THREE.Vector2(0.042, 0.045),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, 14);

  // Flared Thai lotus capital under Hongsa (y = 2.66..2.88)
  const capitalProfile = [
    new THREE.Vector2(0.043, 2.64),
    new THREE.Vector2(0.078, 2.68),
    new THREE.Vector2(0.068, 2.72),
    new THREE.Vector2(0.102, 2.77),
    new THREE.Vector2(0.128, 2.82),
    new THREE.Vector2(0.114, 2.86),
    new THREE.Vector2(0.06, 2.88),
  ];
  const capitalGeo = new THREE.LatheGeometry(capitalProfile, 12);

  // Hongsa sculpted swan body (facing +X)
  const bodyGeo = new THREE.SphereGeometry(0.12, 16, 12);
  bodyGeo.scale(1.42, 0.94, 0.72);

  // Arched graceful S-curve neck
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.09, 3.06, 0),
    new THREE.Vector3(0.20, 3.16, 0),
    new THREE.Vector3(0.18, 3.31, 0),
    new THREE.Vector3(0.26, 3.44, 0),
    new THREE.Vector3(0.35, 3.46, 0),
  ]);
  const neckGeo = createTaperedTubeGeometry(
    neckCurve,
    18,
    12,
    (t) => THREE.MathUtils.lerp(0.056, 0.030, Math.pow(t, 0.85))
  );

  // Royal head
  const headGeo = new THREE.SphereGeometry(0.044, 12, 10);
  headGeo.scale(1.22, 0.95, 0.86);

  // Royal swept-back golden crown crest (หงอนหงส์)
  const crestShape = new THREE.Shape();
  crestShape.moveTo(0.0, 0.0);
  crestShape.quadraticCurveTo(-0.02, 0.08, -0.09, 0.14);
  crestShape.quadraticCurveTo(-0.04, 0.09, -0.03, 0.045);
  crestShape.quadraticCurveTo(-0.09, 0.06, -0.14, 0.08);
  crestShape.quadraticCurveTo(-0.08, 0.02, -0.02, -0.01);
  crestShape.closePath();
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  crestGeo.translate(0, 0, -0.007);

  // Beak reaching forward to +X to hold the lantern chain
  const beakCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 3.45, 0),
    new THREE.Vector3(0.49, 3.43, 0),
    new THREE.Vector3(0.60, 3.38, 0),
  ]);
  const beakGeo = createTaperedTubeGeometry(
    beakCurve,
    10,
    8,
    (t) => THREE.MathUtils.lerp(0.026, 0.007, t),
    0.72
  );

  // Swept carved Thai wing (mirrored left & right)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.06, -0.02);
  wingShape.quadraticCurveTo(-0.04, -0.06, -0.15, 0.01);
  wingShape.quadraticCurveTo(-0.24, 0.08, -0.28, 0.19);
  wingShape.quadraticCurveTo(-0.18, 0.14, -0.14, 0.10);
  wingShape.quadraticCurveTo(-0.16, 0.16, -0.19, 0.21);
  wingShape.quadraticCurveTo(-0.08, 0.14, -0.03, 0.09);
  wingShape.quadraticCurveTo(0.05, 0.05, 0.06, -0.02);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  wingGeo.translate(0, 0, -0.009);

  // Dramatic swept Thai Kanok flame tail (หางกนก)
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.06, 0.0);
  tailShape.quadraticCurveTo(-0.18, 0.04, -0.26, 0.16);
  tailShape.quadraticCurveTo(-0.34, 0.29, -0.31, 0.44);
  tailShape.quadraticCurveTo(-0.38, 0.56, -0.46, 0.64);
  tailShape.quadraticCurveTo(-0.34, 0.59, -0.27, 0.50);
  tailShape.quadraticCurveTo(-0.31, 0.42, -0.23, 0.36);
  tailShape.quadraticCurveTo(-0.18, 0.41, -0.20, 0.48);
  tailShape.quadraticCurveTo(-0.12, 0.38, -0.13, 0.27);
  tailShape.quadraticCurveTo(-0.18, 0.24, -0.16, 0.19);
  tailShape.quadraticCurveTo(-0.09, 0.18, -0.04, 0.09);
  tailShape.quadraticCurveTo(-0.01, 0.03, -0.06, 0.0);
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  tailGeo.translate(0, 0, -0.011);

  // Short sturdy legs perched on capital
  const legGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.14, 8);

  // Slender lantern hanger rod/chain from beak tip (0.59, 3.38) down to cap (0.59, 3.06)
  const rodGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6);

  // Golden lotus calyx lantern cap (ordered bottom -> top for outward normals)
  const capProfile = [
    new THREE.Vector2(0.095, -0.022),
    new THREE.Vector2(0.128, -0.018),
    new THREE.Vector2(0.118, 0.0),
    new THREE.Vector2(0.068, 0.035),
    new THREE.Vector2(0.032, 0.055),
    new THREE.Vector2(0.012, 0.08),
  ];
  const lanternCapGeo = new THREE.LatheGeometry(capProfile, 12);

  // Iconic lotus-bud frosted glass globe (โคมบัวตูม)
  const globeProfile = [
    new THREE.Vector2(0.003, -0.27),
    new THREE.Vector2(0.028, -0.24),
    new THREE.Vector2(0.072, -0.18),
    new THREE.Vector2(0.122, -0.09),
    new THREE.Vector2(0.148, 0.0),
    new THREE.Vector2(0.144, 0.08),
    new THREE.Vector2(0.112, 0.155),
    new THREE.Vector2(0.088, 0.185),
  ];
  const lanternGlobeGeo = new THREE.LatheGeometry(globeProfile, 18);

  // Bottom golden finial drop
  const lanternFinialGeo = new THREE.ConeGeometry(0.028, 0.085, 10);
  lanternFinialGeo.rotateX(Math.PI);

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#4e3c20',
    metalness: 0.78,
    roughness: 0.38,
  });

  const antiqueGoldMat = new THREE.MeshStandardMaterial({
    color: '#c99a30',
    metalness: 0.84,
    roughness: 0.28,
  });

  const brightGoldMat = new THREE.MeshStandardMaterial({
    color: '#dfb23b',
    metalness: 0.88,
    roughness: 0.22,
  });

  // +100% brighter glow for walkway/platform Hongsa lanterns
  const lanternLitWalkwayMat = new THREE.MeshStandardMaterial({
    color: '#fff6e0',
    emissive: '#ffbf5c',
    emissiveIntensity: 2.6,
    roughness: 0.3,
    metalness: 0.04,
    toneMapped: false,
  });

  // +300% brighter glow for pond-edge shoreline Hongsa lanterns
  const lanternLitShoreMat = new THREE.MeshStandardMaterial({
    color: '#fffaf0',
    emissive: '#ffc96e',
    emissiveIntensity: 4.2,
    roughness: 0.25,
    metalness: 0.02,
    toneMapped: false,
  });

  const lanternUnlitMat = new THREE.MeshStandardMaterial({
    color: '#f2ede2',
    emissive: '#e5d4b3',
    emissiveIntensity: 0.06,
    roughness: 0.42,
    metalness: 0.02,
    transparent: true,
    opacity: 0.92,
  });

  cachedAssets = {
    plinthGeo,
    baseBellGeo,
    baseGoldRingLowGeo,
    baseGoldRingMidGeo,
    shaftGeo,
    collarGeo,
    capitalGeo,
    bodyGeo,
    neckGeo,
    headGeo,
    crestGeo,
    beakGeo,
    wingGeo,
    tailGeo,
    legGeo,
    rodGeo,
    lanternCapGeo,
    lanternGlobeGeo,
    lanternFinialGeo,
    bronzeMat,
    antiqueGoldMat,
    brightGoldMat,
    lanternLitWalkwayMat,
    lanternLitShoreMat,
    lanternUnlitMat,
  };

  return cachedAssets;
}

export function HongsaLampPost({
  position,
  rotationY = 0,
  lit,
  castLocalLight = false,
  brightnessTier = 'walkway',
  lightIntensity,
  lightDistance,
  lightDecay,
}: HongsaLampPostProps) {
  const assets = useMemo(() => getSharedLampAssets(), []);
  const isShoreline = brightnessTier === 'shoreline';
  const resolvedLitMat = isShoreline ? assets.lanternLitShoreMat : assets.lanternLitWalkwayMat;
  const resolvedIntensity = lightIntensity ?? (isShoreline ? 23.2 : 11.6);
  const resolvedDistance = lightDistance ?? (isShoreline ? 26 : 16);
  const resolvedDecay = lightDecay ?? (isShoreline ? 1.6 : 1.75);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="hongsa-lamp-post">
      {/* Grounded fluted octagonal bronze-gold Thai pedestal base */}
      <mesh geometry={assets.plinthGeo} material={assets.bronzeMat} castShadow receiveShadow />
      <mesh geometry={assets.baseBellGeo} material={assets.bronzeMat} castShadow receiveShadow />
      <mesh
        geometry={assets.baseGoldRingLowGeo}
        material={assets.antiqueGoldMat}
        position={[0, 0.35, 0]}
        receiveShadow
      />
      <mesh
        geometry={assets.baseGoldRingMidGeo}
        material={assets.antiqueGoldMat}
        position={[0, 0.65, 0]}
        receiveShadow
      />

      {/* Slender tapered antique-bronze shaft & collar rings */}
      <mesh geometry={assets.shaftGeo} material={assets.bronzeMat} castShadow receiveShadow />
      <mesh geometry={assets.collarGeo} material={assets.antiqueGoldMat} position={[0, 1.16, 0]} />
      <mesh geometry={assets.collarGeo} material={assets.antiqueGoldMat} position={[0, 1.62, 0]} scale={0.93} />
      <mesh geometry={assets.collarGeo} material={assets.antiqueGoldMat} position={[0, 2.08, 0]} scale={0.87} />
      <mesh geometry={assets.collarGeo} material={assets.antiqueGoldMat} position={[0, 2.48, 0]} scale={0.82} />

      {/* Gilded lotus capital */}
      <mesh geometry={assets.capitalGeo} material={assets.antiqueGoldMat} castShadow receiveShadow />

      {/* Perched Golden Hongsa facing +X */}
      <group name="hongsa-bird">
        {/* Legs */}
        <mesh
          geometry={assets.legGeo}
          material={assets.antiqueGoldMat}
          position={[0.02, 2.91, 0.042]}
        />
        <mesh
          geometry={assets.legGeo}
          material={assets.antiqueGoldMat}
          position={[0.02, 2.91, -0.042]}
        />

        {/* Body */}
        <mesh
          geometry={assets.bodyGeo}
          material={assets.brightGoldMat}
          position={[0.0, 3.04, 0]}
          rotation={[0, 0, -0.14]}
          castShadow
        />

        {/* Swept Wing Pair */}
        <mesh
          geometry={assets.wingGeo}
          material={assets.brightGoldMat}
          position={[0.02, 3.07, 0.072]}
          rotation={[0.14, 0.06, 0.12]}
          castShadow
        />
        <mesh
          geometry={assets.wingGeo}
          material={assets.brightGoldMat}
          position={[0.02, 3.07, -0.072]}
          rotation={[-0.14, -0.06, 0.12]}
          castShadow
        />

        {/* Dramatic swept Thai Kanok flame tail */}
        <mesh
          geometry={assets.tailGeo}
          material={assets.brightGoldMat}
          position={[-0.08, 3.03, 0]}
          castShadow
        />

        {/* Graceful S-curved neck */}
        <mesh geometry={assets.neckGeo} material={assets.brightGoldMat} castShadow />

        {/* Head, royal crest & beak */}
        <mesh
          geometry={assets.headGeo}
          material={assets.brightGoldMat}
          position={[0.35, 3.46, 0]}
          castShadow
        />
        <mesh
          geometry={assets.crestGeo}
          material={assets.brightGoldMat}
          position={[0.33, 3.50, 0]}
          castShadow
        />
        <mesh geometry={assets.beakGeo} material={assets.antiqueGoldMat} castShadow />
      </group>

      {/* Hanging Lotus-Bud Frosted Glass Lantern suspended from beak tip */}
      <group name="hongsa-lantern">
        <mesh
          geometry={assets.rodGeo}
          material={assets.antiqueGoldMat}
          position={[0.59, 3.21, 0]}
        />
        <mesh
          geometry={assets.lanternCapGeo}
          material={assets.antiqueGoldMat}
          position={[0.59, 2.98, 0]}
          castShadow
        />
        <mesh
          geometry={assets.lanternGlobeGeo}
          material={lit ? resolvedLitMat : assets.lanternUnlitMat}
          position={[0.59, 2.78, 0]}
        />
        <mesh
          geometry={assets.lanternFinialGeo}
          material={assets.antiqueGoldMat}
          position={[0.59, 2.49, 0]}
        />
      </group>

      {/* Optional localized warm light gated for mobile GPU efficiency */}
      {lit && castLocalLight && (
        <pointLight
          position={[0.59, 2.74, 0]}
          color="#ffbf69"
          intensity={resolvedIntensity}
          distance={resolvedDistance}
          decay={resolvedDecay}
          castShadow={false}
        />
      )}
    </group>
  );
}

export default HongsaLampPost;
