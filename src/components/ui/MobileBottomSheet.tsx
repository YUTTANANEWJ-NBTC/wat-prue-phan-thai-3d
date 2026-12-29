"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronUp,
  ChevronDown,
  Info,
  Sun,
  Sunset,
  Moon,
  MapPin,
  Users,
  Sparkles,
  Compass,
  Eye,
  Camera,
  Mountain,
} from "lucide-react";
import {
  useSceneStore,
  type ConstructionStage,
  type TimeOfDay,
  type CameraPreset,
  type QualitySetting,
} from "@/store/useSceneStore";
import { SITE } from "@/config/siteDimensions";
import { TRANSLATIONS } from "@/i18n/translations";
import { InfoPanelContent } from "@/components/ui/InfoPanel";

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

const QUALITY_ORDER: QualitySetting[] = ["auto", "high", "low"];

export function MobileBottomSheet() {
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<"controls" | "info">("controls");

  const cameraMode = useSceneStore((s) => s.cameraMode);
  const lang = useSceneStore((s) => s.lang);
  const stage = useSceneStore((s) => s.stage);
  const setStage = useSceneStore((s) => s.setStage);
  const pavedBays = useSceneStore((s) => s.pavedBays);
  const setPavedBays = useSceneStore((s) => s.setPavedBays);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const setTimeOfDay = useSceneStore((s) => s.setTimeOfDay);
  const cameraPreset = useSceneStore((s) => s.cameraPreset);
  const setCameraPreset = useSceneStore((s) => s.setCameraPreset);
  const showHotspots = useSceneStore((s) => s.showHotspots);
  const setShowHotspots = useSceneStore((s) => s.setShowHotspots);
  const showPeople = useSceneStore((s) => s.showPeople);
  const setShowPeople = useSceneStore((s) => s.setShowPeople);
  const quality = useSceneStore((s) => s.quality);
  const resolvedQuality = useSceneStore((s) => s.resolvedQuality);
  const setQuality = useSceneStore((s) => s.setQuality);
  const selectedHotspot = useSceneStore((s) => s.selectedHotspot);
  const infoOpen = useSceneStore((s) => s.infoOpen);
  const setInfoOpen = useSceneStore((s) => s.setInfoOpen);
  const setSelectedHotspot = useSceneStore((s) => s.setSelectedHotspot);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (selectedHotspot || infoOpen) {
      setTab("info");
      setExpanded(true);
    }
  }, [selectedHotspot, infoOpen]);

  const stages: Array<{ id: ConstructionStage; label: string }> = [
    { id: 1, label: t.stages[1].short },
    { id: 2, label: t.stages[2].short },
    { id: 3, label: t.stages[3].short },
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

  const cycleQuality = () => {
    const idx = QUALITY_ORDER.indexOf(quality);
    setQuality(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  };

  const totalPlanks = pavedBays * SITE.BRIDGE.planksPerBay;
  const sliderPct = Math.max(
    0,
    Math.min(100, ((pavedBays - 1) / (SITE.BRIDGE.bayCount - 1)) * 100)
  );

  const openInfoSheet = () => {
    if (expanded && tab === "info") {
      setExpanded(false);
      setInfoOpen(false);
      setSelectedHotspot(null);
    } else {
      setTab("info");
      setExpanded(true);
    }
  };

  const toggleControlsSheet = () => {
    if (expanded) {
      setExpanded(false);
      if (infoOpen) setInfoOpen(false);
    } else {
      setTab(selectedHotspot ? "info" : "controls");
      setExpanded(true);
    }
  };

  // Hide mobile sheet during Walk Mode so thumbstick has generous open space
  return (
    <AnimatePresence>
      {cameraMode === "orbit" && (
        <motion.section
          key="mobile-bottom-sheet"
          initial={{ y: 80, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
            height: expanded ? "58vh" : "auto",
          }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 330, damping: 32 }}
          className={`glass-panel-strong fixed inset-x-2 bottom-2 z-40 flex flex-col overflow-hidden rounded-3xl pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-colors duration-200 md:hidden ${
            expanded ? "bg-[#0c1412]/92" : ""
          }`}
        >
          {/* Handle / Collapsed Bar (~72px) */}
          <div className="shrink-0 px-3 pt-2 pb-2">
            <button
              type="button"
              onClick={toggleControlsSheet}
              className="mx-auto mb-2 flex h-1.5 w-10 rounded-full bg-amber-300/35"
              aria-label={expanded ? "Collapse panel" : "Expand panel"}
            />

            <div className="flex items-center gap-1.5">
              {/* 3 Stage Pills */}
              <div className="flex flex-1 items-center rounded-2xl border border-amber-300/20 bg-black/25 p-0.5">
                {stages.map((st) => {
                  const active = stage === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStage(st.id)}
                      className={`flex-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold transition whitespace-nowrap ${
                        active
                          ? "bg-amber-400/90 text-[#121614] shadow-sm"
                          : "text-[#f5efe2]/80 active:text-amber-100"
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              {/* Expand/Collapse Chevron */}
              <button
                type="button"
                onClick={toggleControlsSheet}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-amber-300/25 bg-white/[0.06] text-amber-200 active:scale-95"
                aria-label={expanded ? "Collapse" : "Expand"}
              >
                {expanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronUp className="h-4 w-4" />
                )}
              </button>

              {/* Info / Merit Button */}
              <button
                type="button"
                onClick={openInfoSheet}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border transition active:scale-95 ${
                  expanded && tab === "info"
                    ? "border-amber-200/80 bg-amber-400/90 text-[#121614]"
                    : "border-amber-300/25 bg-white/[0.06] text-amber-200"
                }`}
                aria-label={lang === "th" ? "ข้อมูลวัดและร่วมบุญ" : "Info"}
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Expanded Drawer Content */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                key="sheet-body"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex min-h-0 flex-1 flex-col border-t border-amber-300/20"
              >
                {/* Sheet Sub-Tabs */}
                <div className="flex shrink-0 gap-1.5 px-3 pt-2.5 pb-2">
                  <button
                    type="button"
                    onClick={() => setTab("controls")}
                    className={`flex-1 rounded-xl py-1.5 text-xs font-semibold transition ${
                      tab === "controls"
                        ? "bg-amber-300/20 text-amber-100 border border-amber-300/40"
                        : "bg-white/[0.04] text-[#f5efe2]/65 border border-transparent"
                    }`}
                  >
                    {lang === "th" ? "มุมมอง & ฉาก" : "Controls"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("info")}
                    className={`flex-1 rounded-xl py-1.5 text-xs font-semibold transition ${
                      tab === "info"
                        ? "bg-amber-300/20 text-amber-100 border border-amber-300/40"
                        : "bg-white/[0.04] text-[#f5efe2]/65 border border-transparent"
                    }`}
                  >
                    {lang === "th" ? "ข้อมูล & ร่วมบุญ" : "Temple & Merit"}
                  </button>
                </div>

                <div className="obsidian-scroll flex-1 overflow-y-auto px-3 pb-3">
                  {tab === "controls" ? (
                    <div className="space-y-3.5">
                      {/* Stage 2 Bay Slider */}
                      {stage === 2 && (
                        <div className="rounded-2xl border border-amber-300/25 bg-amber-400/[0.07] p-3">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-medium text-amber-200">
                              {lang === "th" ? "จำนวนช่องปูพื้น" : "Paved Bays"}
                            </span>
                            <span className="font-semibold tabular-nums text-amber-100">
                              {lang === "th"
                                ? `${pavedBays}/${SITE.BRIDGE.bayCount} ช่อง • ${totalPlanks} แผ่น`
                                : `${pavedBays}/${SITE.BRIDGE.bayCount} • ${totalPlanks} planks`}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={SITE.BRIDGE.bayCount}
                            step={1}
                            value={pavedBays}
                            onChange={(e) => setPavedBays(Number(e.target.value))}
                            className="gold-slider w-full"
                            style={{
                              background: `linear-gradient(to right, rgba(251, 191, 36, 0.92) ${sliderPct}%, rgba(255, 255, 255, 0.16) ${sliderPct}%)`,
                            }}
                          />
                        </div>
                      )}

                      {/* 5 Camera Preset Grid */}
                      <div>
                        <p className="mb-2 text-[11px] font-medium tracking-wide text-[#f5efe2]/65">
                          {t.cameraPresets.sectionTitle}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {PRESET_ORDER.map((preset) => {
                            const Icon = PRESET_ICON[preset];
                            const active = cameraPreset === preset;
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setCameraPreset(preset)}
                                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-[11px] font-medium transition active:scale-95 ${
                                  active
                                    ? "border-amber-200/75 bg-amber-300/20 text-amber-100"
                                    : "border-amber-300/15 bg-white/[0.04] text-[#f5efe2]/80"
                                }`}
                              >
                                <Icon className="h-4 w-4 text-amber-300" />
                                <span>{t.cameraPresets[preset]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3 Time-of-Day Pills */}
                      <div>
                        <p className="mb-2 text-[11px] font-medium tracking-wide text-[#f5efe2]/65">
                          {t.timeOfDay.sectionTitle}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {times.map(({ id, icon: Icon, label }) => {
                            const active = timeOfDay === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setTimeOfDay(id)}
                                className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-medium transition active:scale-95 ${
                                  active
                                    ? "border-amber-200/80 bg-amber-400/90 text-[#121614]"
                                    : "border-amber-300/15 bg-white/[0.04] text-[#f5efe2]/80"
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Hotspots, Scale People & Quality Toggles */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setShowHotspots(!showHotspots)}
                          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-[11px] font-medium transition active:scale-95 ${
                            showHotspots
                              ? "border-amber-200/70 bg-amber-300/20 text-amber-100"
                              : "border-amber-300/15 bg-white/[0.04] text-[#f5efe2]/75"
                          }`}
                        >
                          <MapPin className="h-3.5 w-3.5 text-amber-300" />
                          <span className="truncate max-w-full">
                            {t.header.hotspotsToggle}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowPeople(!showPeople)}
                          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-[11px] font-medium transition active:scale-95 ${
                            showPeople
                              ? "border-amber-200/70 bg-amber-300/20 text-amber-100"
                              : "border-amber-300/15 bg-white/[0.04] text-[#f5efe2]/75"
                          }`}
                        >
                          <Users className="h-3.5 w-3.5 text-amber-300" />
                          <span className="truncate max-w-full">
                            {t.header.peopleToggle}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={cycleQuality}
                          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-amber-300/20 bg-white/[0.04] px-1.5 py-2 text-[11px] font-medium text-[#f5efe2]/90 active:scale-95"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                          <span className="truncate max-w-full">
                            {quality === "auto"
                              ? `${resolvedQuality === "high" ? t.quality.highBadge : t.quality.lowBadge}`
                              : t.quality[quality]}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <InfoPanelContent />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
