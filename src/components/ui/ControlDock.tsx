"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Orbit,
  Footprints,
  Plane,
  Sun,
  Sunset,
  Moon,
  Play,
  Pause,
  AlertCircle,
  ArrowRight,
  Compass,
  Camera,
  Eye,
  Mountain,
} from "lucide-react";
import {
  useSceneStore,
  type ConstructionStage,
  type TimeOfDay,
  type CameraPreset,
} from "@/store/useSceneStore";
import { SITE } from "@/config/siteDimensions";
import { TRANSLATIONS } from "@/i18n/translations";

const PRESET_ORDER: CameraPreset[] = [
  "bridge",
  "overview",
  "statue",
  "aerial",
];

const PRESET_ICON: Record<CameraPreset, React.ComponentType<{ className?: string }>> = {
  bridge: Compass,
  overview: Eye,
  statue: Camera,
  aerial: Mountain,
};

export function ControlDock() {
  const lang = useSceneStore((s) => s.lang);
  const stage = useSceneStore((s) => s.stage);
  const setStage = useSceneStore((s) => s.setStage);
  const pavedBays = useSceneStore((s) => s.pavedBays);
  const setPavedBays = useSceneStore((s) => s.setPavedBays);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const setTimeOfDay = useSceneStore((s) => s.setTimeOfDay);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const autoWalk = useSceneStore((s) => s.autoWalk);
  const setAutoWalk = useSceneStore((s) => s.setAutoWalk);
  const dronePlaying = useSceneStore((s) => s.dronePlaying);
  const setDronePlaying = useSceneStore((s) => s.setDronePlaying);
  const droneAltitude = useSceneStore((s) => s.droneAltitude);
  const setDroneAltitude = useSceneStore((s) => s.setDroneAltitude);
  const cameraPreset = useSceneStore((s) => s.cameraPreset);
  const setCameraPreset = useSceneStore((s) => s.setCameraPreset);
  const walkHint = useSceneStore((s) => s.walkHint);
  const setWalkHint = useSceneStore((s) => s.setWalkHint);
  const t = TRANSLATIONS[lang];

  const totalPlanks = pavedBays * SITE.BRIDGE.planksPerBay;
  const sliderPct = ((pavedBays - 1) / (SITE.BRIDGE.bayCount - 1)) * 100;

  const stages: Array<{ id: ConstructionStage; label: string }> = [
    { id: 1, label: lang === "th" ? "1. โครงเสา-คาน" : t.stages[1].short },
    { id: 2, label: lang === "th" ? "2. ปูพื้น 13 ช่อง" : t.stages[2].short },
    { id: 3, label: lang === "th" ? "3. สร้างเสร็จ" : t.stages[3].short },
  ];

  const times: Array<{
    id: TimeOfDay;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = [
    { id: "day", icon: Sun, label: t.timeOfDay.day },
    { id: "sunset", icon: Sunset, label: t.timeOfDay.sunset },
    { id: "night", icon: Moon, label: t.timeOfDay.night },
  ];

  const handleStageSelect = (next: ConstructionStage) => {
    setStage(next);
    if (next !== 1) setWalkHint(null);
  };

  const handleModeSelect = (next: "orbit" | "walk" | "drone") => {
    setCameraMode(next);
    if (next !== "walk") {
      setAutoWalk(false);
      setWalkHint(null);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 hidden flex-col items-center gap-2.5 px-4 md:flex">
      {/* Friendly Stage 1 / Unpaved walk toast */}
      <AnimatePresence>
        {cameraMode === "walk" && walkHint && (
          <motion.div
            key="desktop-walk-hint"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto glass-panel-strong flex items-center gap-3 rounded-2xl px-4 py-2 text-xs text-[#f5efe2]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{walkHint}</span>
            {stage !== 3 && (
              <div className="flex items-center gap-1.5">
                {stage === 1 && (
                  <button
                    type="button"
                    onClick={() => handleStageSelect(2)}
                    className="rounded-full border border-amber-300/40 bg-amber-300/15 px-2.5 py-1 text-[11px] font-medium text-amber-100 transition hover:bg-amber-300/25"
                  >
                    {lang === "th" ? "ไปขั้น 2" : "Stage 2"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStageSelect(3)}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2.5 py-1 text-[11px] font-semibold text-[#121614] transition hover:bg-amber-300"
                >
                  {lang === "th" ? "ไปขั้น 3" : "Stage 3"}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Glass Control Dock */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="pointer-events-auto glass-panel-strong flex max-w-[1060px] flex-col gap-2.5 rounded-3xl px-3.5 py-3"
      >
        {/* Row 1: Camera Mode | Construction Stage Pills | Time of Day */}
        <div className="flex items-center justify-between gap-3">
          {/* Orbit 360° / Walk Mode / Drone Orbit Segmented Toggle */}
          <div className="flex items-center rounded-2xl border border-amber-300/20 bg-black/25 p-1">
            <button
              type="button"
              onClick={() => handleModeSelect("orbit")}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                cameraMode === "orbit"
                  ? "bg-amber-400/90 text-[#121614] shadow-sm"
                  : "text-[#f5efe2]/80 hover:text-amber-100"
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>{t.walkMode.orbitLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSelect("walk")}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                cameraMode === "walk"
                  ? "bg-amber-400/90 text-[#121614] shadow-sm"
                  : "text-[#f5efe2]/80 hover:text-amber-100"
              }`}
            >
              <Footprints className="h-3.5 w-3.5" />
              <span>{t.walkMode.walkLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSelect("drone")}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                cameraMode === "drone"
                  ? "bg-amber-400/90 text-[#121614] shadow-sm"
                  : "text-[#f5efe2]/80 hover:text-amber-100"
              }`}
            >
              <Plane className="h-3.5 w-3.5" />
              <span>{t.droneMode.droneLabel}</span>
            </button>
          </div>

          <div className="h-6 w-px bg-amber-300/20" />

          {/* 3 Construction Stage Pills */}
          <div className="flex items-center rounded-2xl border border-amber-300/20 bg-black/25 p-1">
            {stages.map((st) => {
              const active = stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleStageSelect(st.id)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                    active
                      ? "bg-amber-400/90 text-[#121614] shadow-sm"
                      : "text-[#f5efe2]/80 hover:text-amber-100"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px bg-amber-300/20" />

          {/* 3 Time-of-Day Buttons */}
          <div className="flex items-center rounded-2xl border border-amber-300/20 bg-black/25 p-1">
            {times.map(({ id, icon: Icon, label }) => {
              const active = timeOfDay === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTimeOfDay(id)}
                  className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-amber-400/90 text-[#121614] shadow-sm"
                      : "text-[#f5efe2]/75 hover:text-amber-100"
                  }`}
                  title={label}
                  aria-label={label}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Smooth Stage-2 Bay Progress Slider (1-13 ช่อง) */}
        <AnimatePresence initial={false}>
          {stage === 2 && (
            <motion.div
              key="stage2-slider-row"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-4 rounded-2xl border border-amber-300/20 bg-amber-400/[0.06] px-4 py-2">
                <span className="shrink-0 text-xs font-medium text-amber-200">
                  {t.stages.baySliderLabel}
                </span>
                <input
                  type="range"
                  min={1}
                  max={SITE.BRIDGE.bayCount}
                  step={1}
                  value={pavedBays}
                  onChange={(e) => setPavedBays(Number(e.target.value))}
                  className="gold-slider flex-1"
                  style={{
                    background: `linear-gradient(to right, rgba(251, 191, 36, 0.92) ${sliderPct}%, rgba(255, 255, 255, 0.16) ${sliderPct}%)`,
                  }}
                  aria-label={
                    lang === "th"
                      ? "เลือกจำนวนช่องปูแผ่นพื้น"
                      : "Select paved bays"
                  }
                />
                <span className="shrink-0 rounded-full border border-amber-300/30 bg-[#0c1412]/70 px-3 py-0.5 text-xs font-semibold tabular-nums text-amber-100">
                  {lang === "th"
                    ? `ช่องที่ ${pavedBays} / ${SITE.BRIDGE.bayCount} • ${totalPlanks} แผ่น`
                    : `Bay ${pavedBays} / ${SITE.BRIDGE.bayCount} • ${totalPlanks} planks`}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle divider */}
        <div className="glass-divider h-px w-full" />

        {/* Row 2: Camera Presets (Orbit Mode) OR Auto-Walk + Controls Hint (Walk Mode) */}
        <AnimatePresence mode="wait" initial={false}>
          {cameraMode === "orbit" ? (
            <motion.div
              key="orbit-presets-row"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-center gap-1.5"
            >
              {PRESET_ORDER.map((preset) => {
                const Icon = PRESET_ICON[preset];
                const active = cameraPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      active
                        ? "border-amber-200/75 bg-amber-300/20 text-amber-100 shadow-inner"
                        : "border-transparent bg-white/[0.04] text-[#f5efe2]/75 hover:border-amber-300/30 hover:text-amber-100"
                    }`}
                  >
                    <Icon className="h-3 w-3 text-amber-300" />
                    <span>{t.cameraPresets[preset]}</span>
                  </button>
                );
              })}
            </motion.div>
          ) : cameraMode === "walk" ? (
            <motion.div
              key="walk-controls-row"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-between gap-4 px-1"
            >
              <button
                type="button"
                onClick={() => setAutoWalk(!autoWalk)}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition active:scale-95 ${
                  autoWalk
                    ? "border-amber-200/80 bg-amber-400/90 text-[#121614]"
                    : "border-amber-300/35 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25"
                }`}
              >
                {autoWalk ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>
                  {autoWalk ? t.walkMode.autoWalkStop : t.walkMode.autoWalkStart}
                </span>
              </button>

              <p className="text-[11px] tracking-wide text-[#f5efe2]/70">
                {t.walkMode.hintDesktop}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="drone-controls-row"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-between gap-3 px-1"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDronePlaying(!dronePlaying)}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition active:scale-95 ${
                    dronePlaying
                      ? "border-amber-200/80 bg-amber-400/90 text-[#121614]"
                      : "border-amber-300/35 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25"
                  }`}
                >
                  {dronePlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {dronePlaying ? t.droneMode.pause : t.droneMode.resume}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDroneAltitude(droneAltitude === "high" ? "low" : "high")
                  }
                  className="flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-white/[0.06] px-3 py-1 text-xs font-medium text-amber-100 transition hover:bg-amber-300/20 active:scale-95"
                >
                  <Mountain className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    {droneAltitude === "high"
                      ? t.droneMode.altHigh
                      : t.droneMode.altLow}
                  </span>
                </button>
              </div>

              <p className="text-[11px] tracking-wide text-[#f5efe2]/70">
                {t.droneMode.hint}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
