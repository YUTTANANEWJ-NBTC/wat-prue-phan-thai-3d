"use client";

import dynamic from "next/dynamic";
import { HeaderOverlay } from "@/components/ui/HeaderOverlay";
import { ControlDock } from "@/components/ui/ControlDock";
import { MobileBottomSheet } from "@/components/ui/MobileBottomSheet";
import { MobileJoystick } from "@/components/ui/MobileJoystick";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { useSceneStore } from "@/store/useSceneStore";
import { TRANSLATIONS } from "@/i18n/translations";

const TempleSceneCanvas = dynamic(
  () => import("@/components/scene/TempleSceneCanvas"),
  {
    ssr: false,
    loading: () => <SceneLoadingFallback />,
  }
);

function SceneLoadingFallback() {
  const lang = useSceneStore((s) => s.lang);
  const t = TRANSLATIONS[lang].loading;
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0c1412] text-[#f5efe2]">
      <div className="glass-panel flex flex-col items-center gap-4 rounded-2xl px-8 py-7 text-center">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full border-2 border-amber-300/20" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-amber-300" />
          <div className="absolute inset-2.5 rounded-full bg-amber-300/15" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-medium tracking-wide text-amber-200">
            {t.title}
          </p>
          <p className="text-xs text-[#f5efe2]/75">{t.subtitle}</p>
          <p className="text-[11px] text-[#f5efe2]/55">{t.preparingScene}</p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#0c1412]">
      {/* Full-viewport 3D WebGL Canvas */}
      <div className="absolute inset-0 z-0">
        <TempleSceneCanvas />
      </div>

      {/* Subtle ambient vignette around screen edges for crisp UI contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 58%, rgba(8, 14, 12, 0.34) 100%)",
        }}
      />

      {/* Responsive UI Shell */}
      <HeaderOverlay />
      <ControlDock />
      <MobileBottomSheet />
      <MobileJoystick />
      <InfoPanel />
    </main>
  );
}
