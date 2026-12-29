"use client";

import {
  Info,
  MapPin,
  Users,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Orbit,
  Footprints,
  Plane,
  Globe,
} from "lucide-react";
import {
  useSceneStore,
  type TimeOfDay,
  type QualitySetting,
} from "@/store/useSceneStore";
import { SITE } from "@/config/siteDimensions";
import { TRANSLATIONS } from "@/i18n/translations";

const TIME_ORDER: TimeOfDay[] = ["day", "sunset", "night"];
const QUALITY_ORDER: QualitySetting[] = ["auto", "high", "low"];

export function HeaderOverlay() {
  const lang = useSceneStore((s) => s.lang);
  const setLang = useSceneStore((s) => s.setLang);
  const showHotspots = useSceneStore((s) => s.showHotspots);
  const setShowHotspots = useSceneStore((s) => s.setShowHotspots);
  const showPeople = useSceneStore((s) => s.showPeople);
  const setShowPeople = useSceneStore((s) => s.setShowPeople);
  const quality = useSceneStore((s) => s.quality);
  const resolvedQuality = useSceneStore((s) => s.resolvedQuality);
  const setQuality = useSceneStore((s) => s.setQuality);
  const infoOpen = useSceneStore((s) => s.infoOpen);
  const setInfoOpen = useSceneStore((s) => s.setInfoOpen);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const setTimeOfDay = useSceneStore((s) => s.setTimeOfDay);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const setAutoWalk = useSceneStore((s) => s.setAutoWalk);
  const setWalkHint = useSceneStore((s) => s.setWalkHint);
  const t = TRANSLATIONS[lang];

  const cycleQuality = () => {
    const idx = QUALITY_ORDER.indexOf(quality);
    setQuality(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  };

  const cycleTime = () => {
    const idx = TIME_ORDER.indexOf(timeOfDay);
    setTimeOfDay(TIME_ORDER[(idx + 1) % TIME_ORDER.length]);
  };

  const toggleWalkMode = () => {
    if (cameraMode === "walk") {
      setCameraMode("orbit");
      setAutoWalk(false);
      setWalkHint(null);
    } else {
      setCameraMode("walk");
      setInfoOpen(false);
    }
  };

  const toggleDroneMode = () => {
    if (cameraMode === "drone") {
      setCameraMode("orbit");
    } else {
      setCameraMode("drone");
      setInfoOpen(false);
    }
  };

  const qualityLabel =
    quality === "auto"
      ? `${t.quality.auto} (${resolvedQuality === "high" ? t.quality.highBadge : t.quality.lowBadge})`
      : t.quality[quality];

  const TimeIcon =
    timeOfDay === "day" ? Sun : timeOfDay === "sunset" ? Sunset : Moon;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
      {/* Desktop Top Floating Glass Header */}
      <div className="hidden items-start justify-between px-5 pt-4 md:flex">
        {/* Top-left Title Card */}
        <div className="pointer-events-auto glass-panel flex items-center gap-3.5 rounded-2xl px-4 py-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-gradient-to-br from-amber-300/25 via-amber-400/10 to-transparent shadow-inner">
            <span className="text-lg font-semibold leading-none text-amber-200">
              ॐ
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[15px] font-semibold tracking-wide text-amber-100">
                {t.header.temple} 3D — {t.header.title}
              </h1>
              <span className="rounded-full border border-amber-300/30 bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                {SITE.BRIDGE.bayCount} {t.stages.bayCountUnit}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-[#f5efe2]/70">
              {t.header.location}
            </p>
          </div>
        </div>

        {/* Top-right Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* TH / EN Toggle */}
          <button
            type="button"
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            className="glass-panel flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#f5efe2] transition hover:border-amber-300/45 hover:text-amber-200 active:scale-95"
            title={lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}
          >
            <Globe className="h-3.5 w-3.5 text-amber-300" />
            <span>{lang === "th" ? "TH" : "EN"}</span>
            <span className="text-[#f5efe2]/35">/</span>
            <span className="text-[#f5efe2]/55">
              {lang === "th" ? "EN" : "TH"}
            </span>
          </button>

          {/* Hotspots Toggle */}
          <button
            type="button"
            onClick={() => setShowHotspots(!showHotspots)}
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition active:scale-95 ${
              showHotspots
                ? "bg-amber-400/90 border-amber-200/80 text-[#121614] shadow-[0_4px_16px_rgba(245,192,78,0.28)]"
                : "glass-panel border-amber-300/25 text-[#f5efe2]/85 hover:border-amber-300/45"
            }`}
            title={lang === "th" ? "แสดง/ซ่อนจุดสำคัญ" : "Toggle Hotspots"}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{t.header.hotspotsToggle}</span>
          </button>

          {/* Scale People Toggle */}
          <button
            type="button"
            onClick={() => setShowPeople(!showPeople)}
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition active:scale-95 ${
              showPeople
                ? "bg-amber-400/90 border-amber-200/80 text-[#121614] shadow-[0_4px_16px_rgba(245,192,78,0.28)]"
                : "glass-panel border-amber-300/25 text-[#f5efe2]/85 hover:border-amber-300/45"
            }`}
            title={showPeople ? t.controls.hidePeople : t.controls.showPeople}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{t.header.peopleToggle}</span>
          </button>

          {/* Quality Cycle */}
          <button
            type="button"
            onClick={cycleQuality}
            className="glass-panel flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#f5efe2]/90 transition hover:border-amber-300/45 hover:text-amber-100 active:scale-95"
            title={lang === "th" ? "เปลี่ยนคุณภาพกราฟิก" : "Cycle Graphics Quality"}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{qualityLabel}</span>
          </button>

          {/* Info / Merit-Making Button */}
          <button
            type="button"
            onClick={() => setInfoOpen(!infoOpen)}
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition active:scale-95 ${
              infoOpen
                ? "bg-amber-400/90 border-amber-200/80 text-[#121614] shadow-[0_4px_16px_rgba(245,192,78,0.28)]"
                : "glass-panel border-amber-300/35 text-amber-100 hover:border-amber-300/60"
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span>{t.header.infoButton}</span>
          </button>
        </div>
      </div>

      {/* Mobile Ultra-Compact Single-Row Top Bar */}
      <div className="flex items-center justify-between gap-2 px-3 pt-[max(0.65rem,env(safe-area-inset-top))] md:hidden">
        <div className="pointer-events-auto glass-panel flex min-w-0 items-center gap-2 rounded-full px-3 py-1.5">
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300/20 text-[11px] font-semibold text-amber-200">
            ॐ
          </span>
          <span className="truncate text-xs font-semibold tracking-wide text-amber-100">
            {t.header.temple} 3D
          </span>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          {/* Quick Time-of-Day Cycle */}
          <button
            type="button"
            onClick={cycleTime}
            className="glass-panel flex h-8 w-8 items-center justify-center rounded-full text-amber-200 active:scale-95"
            aria-label={lang === "th" ? "เปลี่ยนเวลาแสง" : "Cycle Time of Day"}
          >
            <TimeIcon className="h-3.5 w-3.5" />
          </button>

          {/* Walk / 360° Toggle Pill */}
          <button
            type="button"
            onClick={toggleWalkMode}
            className={`flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition active:scale-95 ${
              cameraMode === "walk"
                ? "bg-amber-400/95 border-amber-200/80 text-[#121614]"
                : "glass-panel border-amber-300/30 text-amber-100"
            }`}
          >
            {cameraMode === "walk" ? (
              <>
                <Orbit className="h-3 w-3" />
                <span>360°</span>
              </>
            ) : (
              <>
                <Footprints className="h-3 w-3" />
                <span>{lang === "th" ? "เดินชม" : "Walk"}</span>
              </>
            )}
          </button>

          {/* Drone Orbit Toggle Pill */}
          <button
            type="button"
            onClick={toggleDroneMode}
            className={`flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition active:scale-95 ${
              cameraMode === "drone"
                ? "bg-amber-400/95 border-amber-200/80 text-[#121614]"
                : "glass-panel border-amber-300/30 text-amber-100"
            }`}
            aria-label={t.droneMode.droneLabel}
          >
            <Plane className="h-3 w-3" />
            <span>{t.droneMode.droneShort}</span>
          </button>

          {/* TH / EN */}
          <button
            type="button"
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            className="glass-panel flex h-8 items-center justify-center rounded-full px-2.5 text-[11px] font-semibold text-[#f5efe2] active:scale-95"
          >
            {lang === "th" ? "EN" : "TH"}
          </button>
        </div>
      </div>
    </header>
  );
}
