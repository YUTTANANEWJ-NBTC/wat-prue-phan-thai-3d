'use client';

import React, { Component, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE } from '@/config/siteDimensions';
import { TRANSLATIONS } from '@/i18n/translations';
import { useSceneStore } from '@/store/useSceneStore';
import { BridgeAndPlatform } from '@/components/scene/BridgeAndPlatform';
import { CameraRigAndWalkMode } from '@/components/scene/CameraRigAndWalkMode';
import { HotspotPins } from '@/components/scene/HotspotPins';
import { LightingAndSky } from '@/components/scene/LightingAndSky';
import { PhraNakProkStatue } from '@/components/scene/PhraNakProkStatue';
import { PondAndSurroundings } from '@/components/scene/PondAndSurroundings';
import { ScaleFigures } from '@/components/scene/ScaleFigures';

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[TempleSceneCanvas] WebGL/Scene error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#0c1412] p-6 text-center text-amber-100">
          <div className="max-w-sm rounded-2xl border border-amber-300/25 bg-[#121c19]/90 p-5 shadow-xl backdrop-blur-md">
            <h2 className="text-base font-semibold text-amber-300">
              ไม่สามารถแสดงผลกราฟิก 3 มิติได้
            </h2>
            <p className="mt-2 text-xs text-amber-100/75">
              Unable to initialize WebGL 3D view. Please refresh the page or check browser hardware acceleration.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-semibold text-[#121614] hover:bg-amber-300 transition-colors cursor-pointer"
            >
              โหลดหน้าใหม่ / Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SceneLoadingOverlay() {
  const lang = useSceneStore((s) => s.lang);
  const copy = TRANSLATIONS[lang].loading;
  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center bg-[#0c1412]/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-amber-300/25 bg-[#101916]/85 px-6 py-4 text-center text-amber-100 shadow-2xl">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-300/25 border-t-amber-300" />
        <p className="text-sm font-semibold tracking-wide text-amber-200">{copy.title}</p>
        <p className="text-[11px] text-amber-100/70">{copy.preparingScene}</p>
      </div>
    </div>
  );
}

const STATUE_GLB_URL = `${(process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '')}/models/phra-nak-prok.glb`;

function TempleSceneContents() {
  const stage = useSceneStore((s) => s.stage);
  const pavedBays = useSceneStore((s) => s.pavedBays);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const resolvedQuality = useSceneStore((s) => s.resolvedQuality);
  const showPeople = useSceneStore((s) => s.showPeople);

  return (
    <>
      <LightingAndSky timeOfDay={timeOfDay} resolvedQuality={resolvedQuality} />
      <PondAndSurroundings
        stage={stage}
        timeOfDay={timeOfDay}
        resolvedQuality={resolvedQuality}
      />
      <BridgeAndPlatform
        stage={stage}
        pavedBays={pavedBays}
        timeOfDay={timeOfDay}
        resolvedQuality={resolvedQuality}
      />
      <ScaleFigures stage={stage} pavedBays={pavedBays} visible={showPeople} />
      <group position={[SITE.STATUE.x, SITE.STATUE.y, SITE.STATUE.z]}>
        <PhraNakProkStatue
          timeOfDay={timeOfDay}
          visible={stage === 3}
          glbUrl={STATUE_GLB_URL}
        />
      </group>
      <HotspotPins />
      <CameraRigAndWalkMode />
    </>
  );
}

export default function TempleSceneCanvas() {
  const quality = useSceneStore((s) => s.quality);
  const resolvedQuality = useSceneStore((s) => s.resolvedQuality);
  const setResolvedQuality = useSceneStore((s) => s.setResolvedQuality);
  const [contextLost, setContextLost] = useState(false);

  // Automatic mobile/desktop quality resolution
  useEffect(() => {
    const resolve = () => {
      if (quality === 'high' || quality === 'low') {
        setResolvedQuality(quality);
        return;
      }
      const isNarrow = window.innerWidth < 768;
      const isTouchPrimary =
        window.matchMedia?.('(pointer: coarse)').matches && window.innerWidth < 1024;
      setResolvedQuality(isNarrow || isTouchPrimary ? 'low' : 'high');
    };

    resolve();
    window.addEventListener('resize', resolve);
    return () => window.removeEventListener('resize', resolve);
  }, [quality, setResolvedQuality]);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0c1412] p-6 text-center text-amber-100">
        <div className="rounded-2xl border border-amber-300/25 bg-[#121c19]/90 p-5">
          <p className="text-sm font-medium text-amber-300">
            WebGL Context Lost
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-semibold text-[#121614] cursor-pointer"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <SceneErrorBoundary>
      <div className="relative isolate z-0 h-full w-full select-none" style={{ touchAction: 'none' }}>
        <Suspense fallback={<SceneLoadingOverlay />}>
          <Canvas
            shadows={{ type: THREE.PCFShadowMap }}
            dpr={resolvedQuality === 'high' ? [1, 1.5] : [1, 1.25]}
            camera={{ position: [0, 3.3, 27.2], fov: 46, near: 0.1, far: 300 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.0,
            }}
            style={{ touchAction: 'none' }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, false);
            }}
          >
            <TempleSceneContents />
          </Canvas>
        </Suspense>
      </div>
    </SceneErrorBoundary>
  );
}
