'use client';

import { SITE } from '@/config/siteDimensions';
import type { ConstructionStage } from '@/store/useSceneStore';

interface ScaleFiguresProps {
  stage: ConstructionStage;
  pavedBays: number;
  visible: boolean;
}

interface PersonProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

/**
 * Standing Thai monk (~1.68 m tall at scale=1), grounded at y = 0.
 * Faces local -Z so rotationY = 0 faces straight toward the Water Buddha statue.
 */
function StandingMonk({ position, rotationY = 0, scale = 1 }: PersonProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Feet / dark sandals */}
      <mesh position={[-0.095, 0.03, -0.02]} castShadow>
        <boxGeometry args={[0.1, 0.06, 0.22]} />
        <meshStandardMaterial color="#3c3026" roughness={0.85} />
      </mesh>
      <mesh position={[0.095, 0.03, -0.02]} castShadow>
        <boxGeometry args={[0.1, 0.06, 0.22]} />
        <meshStandardMaterial color="#3c3026" roughness={0.85} />
      </mesh>

      {/* Ankles */}
      <mesh position={[-0.095, 0.11, 0]}>
        <cylinderGeometry args={[0.042, 0.038, 0.12, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>
      <mesh position={[0.095, 0.11, 0]}>
        <cylinderGeometry args={[0.042, 0.038, 0.12, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>

      {/* Lower wrapped saffron robe (สบง) */}
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.155, 0.195, 0.78, 12]} />
        <meshStandardMaterial color="#d46f0e" roughness={0.78} />
      </mesh>

      {/* Inner ochre waist sash (ประคดเอว) */}
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.162, 0.158, 0.08, 12]} />
        <meshStandardMaterial color="#9c4807" roughness={0.75} />
      </mesh>

      {/* Upper torso / draped monk robe (จีวร) */}
      <mesh position={[0, 1.17, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.185, 0.152, 0.44, 12]} />
        <meshStandardMaterial color="#e07c15" roughness={0.76} />
      </mesh>

      {/* Diagonal folded robe shawl (สังฆาฏิ) over left shoulder */}
      <mesh position={[-0.06, 1.2, -0.02]} rotation={[0.05, 0.15, -0.32]} castShadow>
        <boxGeometry args={[0.14, 0.5, 0.24]} />
        <meshStandardMaterial color="#b9560a" roughness={0.8} />
      </mesh>

      {/* Shoulders rounded */}
      <mesh position={[-0.19, 1.35, 0]} castShadow>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#b9560a" roughness={0.78} />
      </mesh>
      <mesh position={[0.19, 1.35, 0]} castShadow>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>

      {/* Gently folded arms in front (holding/clasped low) */}
      <mesh position={[-0.17, 1.15, -0.07]} rotation={[0.35, 0, 0.14]} castShadow>
        <capsuleGeometry args={[0.048, 0.24, 5, 8]} />
        <meshStandardMaterial color="#d46f0e" roughness={0.78} />
      </mesh>
      <mesh position={[0.17, 1.15, -0.07]} rotation={[0.35, 0, -0.14]} castShadow>
        <capsuleGeometry args={[0.048, 0.24, 5, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.04, -0.17]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.038, 0.12, 5, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>

      {/* Neck & shaved head (1.68 m crown height) */}
      <mesh position={[0, 1.43, 0]}>
        <cylinderGeometry args={[0.052, 0.058, 0.1, 8]} />
        <meshStandardMaterial color="#c48a62" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.118, 12, 10]} />
        <meshStandardMaterial color="#c48a62" roughness={0.7} />
      </mesh>
    </group>
  );
}

interface VisitorProps extends PersonProps {
  shirtColor: string;
  bottomColor: string;
  hairColor?: string;
  skirt?: boolean;
  wai?: boolean;
}

/**
 * Standing temple visitor (~1.62-1.70 m tall), grounded at y = 0.
 * Faces local -Z.
 */
function StandingVisitor({
  position,
  rotationY = 0,
  scale = 1,
  shirtColor,
  bottomColor,
  hairColor = '#1f1a17',
  skirt = false,
  wai = false,
}: VisitorProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Shoes */}
      <mesh position={[-0.088, 0.035, -0.025]} castShadow>
        <boxGeometry args={[0.092, 0.07, 0.21]} />
        <meshStandardMaterial color="#2a2d32" roughness={0.75} />
      </mesh>
      <mesh position={[0.088, 0.035, -0.025]} castShadow>
        <boxGeometry args={[0.092, 0.07, 0.21]} />
        <meshStandardMaterial color="#2a2d32" roughness={0.75} />
      </mesh>

      {/* Legs or traditional wrap skirt (ผ้าซิ่น) */}
      {skirt ? (
        <>
          <mesh position={[-0.085, 0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.036, 0.16, 8]} />
            <meshStandardMaterial color="#d4a07a" roughness={0.72} />
          </mesh>
          <mesh position={[0.085, 0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.036, 0.16, 8]} />
            <meshStandardMaterial color="#d4a07a" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.142, 0.195, 0.72, 12]} />
            <meshStandardMaterial color={bottomColor} roughness={0.78} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.09, 0.48, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.078, 0.056, 0.84, 10]} />
            <meshStandardMaterial color={bottomColor} roughness={0.8} />
          </mesh>
          <mesh position={[0.09, 0.48, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.078, 0.056, 0.84, 10]} />
            <meshStandardMaterial color={bottomColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.89, 0]} castShadow>
            <cylinderGeometry args={[0.148, 0.156, 0.12, 10]} />
            <meshStandardMaterial color={bottomColor} roughness={0.8} />
          </mesh>
        </>
      )}

      {/* Shirt torso */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.175, 0.145, 0.44, 12]} />
        <meshStandardMaterial color={shirtColor} roughness={0.72} />
      </mesh>

      {/* Shoulders */}
      <mesh position={[-0.18, 1.33, 0]} castShadow>
        <sphereGeometry args={[0.072, 10, 8]} />
        <meshStandardMaterial color={shirtColor} roughness={0.72} />
      </mesh>
      <mesh position={[0.18, 1.33, 0]} castShadow>
        <sphereGeometry args={[0.072, 10, 8]} />
        <meshStandardMaterial color={shirtColor} roughness={0.72} />
      </mesh>

      {/* Arms: respectful Wai gesture or relaxed standing posture */}
      {wai ? (
        <>
          <mesh position={[-0.155, 1.2, -0.09]} rotation={[0.92, 0.25, 0.28]} castShadow>
            <capsuleGeometry args={[0.04, 0.24, 5, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.155, 1.2, -0.09]} rotation={[0.92, -0.25, -0.28]} castShadow>
            <capsuleGeometry args={[0.04, 0.24, 5, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          {/* Clasped palms in Wai */}
          <mesh position={[0, 1.29, -0.18]} rotation={[0.2, 0, 0]}>
            <coneGeometry args={[0.036, 0.11, 8]} />
            <meshStandardMaterial color="#d4a07a" roughness={0.7} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.205, 1.07, 0]} rotation={[0.04, 0, -0.08]} castShadow>
            <capsuleGeometry args={[0.042, 0.34, 5, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.205, 1.07, 0]} rotation={[0.04, 0, 0.08]} castShadow>
            <capsuleGeometry args={[0.042, 0.34, 5, 8]} />
            <meshStandardMaterial color={shirtColor} roughness={0.72} />
          </mesh>
          <mesh position={[-0.215, 0.87, -0.01]}>
            <sphereGeometry args={[0.038, 8, 6]} />
            <meshStandardMaterial color="#d4a07a" roughness={0.72} />
          </mesh>
          <mesh position={[0.215, 0.87, -0.01]}>
            <sphereGeometry args={[0.038, 8, 6]} />
            <meshStandardMaterial color="#d4a07a" roughness={0.72} />
          </mesh>
        </>
      )}

      {/* Neck & head */}
      <mesh position={[0, 1.41, 0]}>
        <cylinderGeometry args={[0.048, 0.054, 0.09, 8]} />
        <meshStandardMaterial color="#d4a07a" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.54, 0]} castShadow>
        <sphereGeometry args={[0.112, 12, 10]} />
        <meshStandardMaterial color="#d4a07a" roughness={0.7} />
      </mesh>
      {/* Hair cap */}
      <mesh position={[0, 1.565, 0.018]} castShadow>
        <sphereGeometry args={[0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={hairColor} roughness={0.85} />
      </mesh>
    </group>
  );
}

export function ScaleFigures({ stage, pavedBays, visible }: ScaleFiguresProps) {
  if (!visible) return null;

  // Stage 1: concrete beam structure only -> keep figures safely on the upper entry landing
  if (stage === 1) {
    return (
      <group name="scale-figures-stage1">
        <StandingMonk position={[-1.1, SITE.STAIRS.yTop, 30.3]} rotationY={-0.12} scale={1.0} />
        <StandingVisitor
          position={[0.9, SITE.STAIRS.yTop, 30.3]}
          rotationY={0.14}
          scale={1.01}
          shirtColor="#ece7dc"
          bottomColor="#2f3b4c"
        />
      </group>
    );
  }

  // Stage 2: show figures only on paved sections (+ elevated platform deck)
  if (stage === 2) {
    return (
      <group name="scale-figures-stage2">
        {/* Monk on elevated +1 m platform */}
        <StandingMonk position={[-2.6, SITE.PLATFORM.deckY, -12.3]} rotationY={0.22} scale={1.0} />

        {/* Visitor on bridge bay 4 if paved, else on entry landing */}
        {pavedBays >= 5 ? (
          <StandingVisitor
            position={[0.85, SITE.BRIDGE.deckY, 14.5]}
            rotationY={-0.1}
            scale={1.01}
            shirtColor="#ede8dd"
            bottomColor="#2e3a4a"
          />
        ) : (
          <StandingVisitor
            position={[0.9, SITE.STAIRS.yTop, 30.3]}
            rotationY={0.12}
            scale={1.01}
            shirtColor="#ede8dd"
            bottomColor="#2e3a4a"
          />
        )}

        {/* Second visitor near connecting stairs if paved */}
        {pavedBays >= 12 && (
          <StandingVisitor
            position={[-0.85, SITE.BRIDGE.deckY, -5.5]}
            rotationY={0.14}
            scale={0.98}
            shirtColor="#f3ede0"
            bottomColor="#5c3d46"
            skirt
            wai
          />
        )}
      </group>
    );
  }

  // Stage 3: full sanctuary — 4 figures comparing human scale against bridge, +1 m stairs, Hongsa lamps & 9.6 m Buddha
  return (
    <group name="scale-figures-stage3">
      {/* 1. Monk (1.68 m) on elevated platform directly comparing against 9.6 m Phra Nak Prok */}
      <StandingMonk position={[-2.6, SITE.PLATFORM.deckY, -12.3]} rotationY={-0.38} scale={1.0} />

      {/* 2. Visitor in wai (1.62 m) on right side of elevated platform */}
      <StandingVisitor
        position={[3.1, SITE.PLATFORM.deckY, -13.2]}
        rotationY={0.48}
        scale={0.965}
        shirtColor="#f5efe2"
        bottomColor="#613a45"
        skirt
        wai
      />

      {/* 3. Visitor (1.70 m) mid-bridge comparing 4 m width, 0.95 m glass rail & 3.2 m Hongsa lamp */}
      <StandingVisitor
        position={[0.85, SITE.BRIDGE.deckY, 14.5]}
        rotationY={0.08}
        scale={1.01}
        shirtColor="#ebe6da"
        bottomColor="#2e3a4a"
      />

      {/* 4. Visitor (1.65 m) near foot of the 5-step connecting stairs highlighting +1 m platform rise */}
      <StandingVisitor
        position={[-0.85, SITE.BRIDGE.deckY, -5.5]}
        rotationY={-0.12}
        scale={0.98}
        shirtColor="#f2ecdf"
        bottomColor="#3a4c44"
      />
    </group>
  );
}

export default ScaleFigures;
