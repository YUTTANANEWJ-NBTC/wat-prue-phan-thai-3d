'use client';

import { useMemo } from 'react';
import { Environment, Lightformer, Sky, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type { ResolvedQuality, TimeOfDay } from '@/store/useSceneStore';

interface LightingAndSkyProps {
  timeOfDay: TimeOfDay;
  resolvedQuality: ResolvedQuality;
}

interface LightingConfig {
  bg: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  ambientColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyPos: [number, number, number];
  keyColor: string;
  keyIntensity: number;
  fillPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  envIntensity: number;
  bloomIntensity: number;
  bloomThreshold: number;
}

const LIGHTING: Record<TimeOfDay, LightingConfig> = {
  day: {
    bg: '#c7dbee',
    fogColor: '#d2e1ed',
    fogNear: 52,
    fogFar: 138,
    ambientIntensity: 0.42,
    ambientColor: '#f5f7fa',
    hemiSky: '#a8cef5',
    hemiGround: '#4c573c',
    hemiIntensity: 0.85,
    keyPos: [30, 42, 26],
    keyColor: '#fff6e3',
    keyIntensity: 2.35,
    fillPos: [-26, 18, -12],
    fillColor: '#cfe0f5',
    fillIntensity: 0.55,
    envIntensity: 0.85,
    bloomIntensity: 0.28,
    bloomThreshold: 0.96,
  },
  sunset: {
    bg: '#e28f66',
    fogColor: '#d48d72',
    fogNear: 44,
    fogFar: 122,
    ambientIntensity: 0.28,
    ambientColor: '#ffd4b8',
    hemiSky: '#f4a261',
    hemiGround: '#32292d',
    hemiIntensity: 0.65,
    keyPos: [-36, 12, -24],
    keyColor: '#ffaa64',
    keyIntensity: 2.4,
    fillPos: [24, 14, 24],
    fillColor: '#8d7db0',
    fillIntensity: 0.5,
    envIntensity: 0.72,
    bloomIntensity: 0.42,
    bloomThreshold: 0.9,
  },
  night: {
    bg: '#091022',
    fogColor: '#0c1429',
    fogNear: 36,
    fogFar: 112,
    ambientIntensity: 0.16,
    ambientColor: '#6f85b8',
    hemiSky: '#243662',
    hemiGround: '#111618',
    hemiIntensity: 0.42,
    keyPos: [-22, 34, 18],
    keyColor: '#a8c2f0',
    keyIntensity: 0.88,
    fillPos: [18, 12, -16],
    fillColor: '#566fa3',
    fillIntensity: 0.26,
    envIntensity: 0.34,
    bloomIntensity: 0.62,
    bloomThreshold: 0.86,
  },
};

export function LightingAndSky({ timeOfDay, resolvedQuality }: LightingAndSkyProps) {
  const cfg = LIGHTING[timeOfDay];

  const skySunPosition = useMemo<[number, number, number]>(() => {
    if (timeOfDay === 'sunset') return [-45, 5.5, -55];
    return [42, 48, 30];
  }, [timeOfDay]);

  const envTopColor = timeOfDay === 'night' ? '#1c2b4f' : timeOfDay === 'sunset' ? '#ff9d6c' : '#dcebff';
  const envHorizonColor = timeOfDay === 'night' ? '#2c3d63' : timeOfDay === 'sunset' ? '#ffd0a1' : '#f7f3ea';
  const envWarmColor = timeOfDay === 'night' ? '#ffb85c' : timeOfDay === 'sunset' ? '#ffad60' : '#fff5dd';

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fog attach="fog" args={[cfg.fogColor, cfg.fogNear, cfg.fogFar]} />

      {timeOfDay === 'night' ? (
        <>
          <Stars radius={95} depth={45} count={2200} factor={3.2} saturation={0.18} fade speed={0.4} />
          {/* Soft glowing moon disc */}
          <mesh position={[-38, 42, -52]}>
            <sphereGeometry args={[2.6, 20, 20]} />
            <meshBasicMaterial color="#e6eeff" toneMapped={false} />
          </mesh>
        </>
      ) : (
        <Sky
          distance={450}
          sunPosition={skySunPosition}
          turbidity={timeOfDay === 'sunset' ? 9.5 : 4.2}
          rayleigh={timeOfDay === 'sunset' ? 3.2 : 0.85}
          mieCoefficient={timeOfDay === 'sunset' ? 0.015 : 0.004}
          mieDirectionalG={timeOfDay === 'sunset' ? 0.88 : 0.78}
        />
      )}

      {/* Zero-network procedural IBL for metallic gold robes, Hongsa lamps, and glass */}
      <Environment resolution={128} frames={1} environmentIntensity={cfg.envIntensity}>
        <Lightformer
          form="ring"
          intensity={timeOfDay === 'night' ? 0.8 : 1.7}
          color={envTopColor}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={24}
        />
        <Lightformer
          form="rect"
          intensity={timeOfDay === 'night' ? 1.0 : 2.6}
          color={envWarmColor}
          position={[14, 7, 10]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[12, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={timeOfDay === 'night' ? 0.55 : 1.45}
          color={envHorizonColor}
          position={[-16, 4, -8]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[18, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={timeOfDay === 'night' ? 0.65 : 1.0}
          color={timeOfDay === 'night' ? '#3a2c18' : '#586442'}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={30}
        />
      </Environment>

      <ambientLight intensity={cfg.ambientIntensity} color={cfg.ambientColor} />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />

      <directionalLight
        position={cfg.keyPos}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow
        shadow-mapSize={resolvedQuality === 'high' ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={4}
        shadow-camera-far={125}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />

      <directionalLight position={cfg.fillPos} intensity={cfg.fillIntensity} color={cfg.fillColor} />

      {resolvedQuality === 'high' && timeOfDay !== 'day' && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={cfg.bloomThreshold}
            intensity={cfg.bloomIntensity}
          />
        </EffectComposer>
      )}
    </>
  );
}

export default LightingAndSky;
