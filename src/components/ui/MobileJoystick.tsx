"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Orbit, Pause, Play, AlertCircle, ArrowRight, Mountain } from "lucide-react";
import { useSceneStore } from "@/store/useSceneStore";
import { TRANSLATIONS } from "@/i18n/translations";

const MAX_RADIUS = 40;

export function MobileJoystick() {
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const lang = useSceneStore((s) => s.lang);
  const autoWalk = useSceneStore((s) => s.autoWalk);
  const setAutoWalk = useSceneStore((s) => s.setAutoWalk);
  const dronePlaying = useSceneStore((s) => s.dronePlaying);
  const setDronePlaying = useSceneStore((s) => s.setDronePlaying);
  const droneAltitude = useSceneStore((s) => s.droneAltitude);
  const setDroneAltitude = useSceneStore((s) => s.setDroneAltitude);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const setCameraPreset = useSceneStore((s) => s.setCameraPreset);
  const setJoystick = useSceneStore((s) => s.setJoystick);
  const walkHint = useSceneStore((s) => s.walkHint);
  const setWalkHint = useSceneStore((s) => s.setWalkHint);
  const stage = useSceneStore((s) => s.stage);
  const setStage = useSceneStore((s) => s.setStage);
  const t = TRANSLATIONS[lang];

  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [dragging, setDragging] = useState(false);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > MAX_RADIUS) {
        const scale = MAX_RADIUS / dist;
        dx *= scale;
        dy *= scale;
      }
      setKnobOffset({ x: dx, y: dy });
      // Normalized x: right (+1), y: forward (+1 when pushed up)
      setJoystick({ x: dx / MAX_RADIUS, y: -dy / MAX_RADIUS });
    },
    [setJoystick]
  );

  const resetStick = useCallback(() => {
    activePointerId.current = null;
    setDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    setJoystick({ x: 0, y: 0 });
  }, [setJoystick]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerId.current = e.pointerId;
    setDragging(true);
    if (autoWalk) setAutoWalk(false);
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    resetStick();
  };

  const handleExitWalk = () => {
    resetStick();
    setAutoWalk(false);
    setWalkHint(null);
    setCameraMode("orbit");
    setCameraPreset("bridge");
  };

  return (
    <AnimatePresence>
      {cameraMode === "walk" && (
        <motion.div
          key="mobile-walk-controls"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden"
        >
          {/* Optional blocked / stage hint toast above thumb controls */}
          <AnimatePresence>
            {walkHint && (
              <motion.div
                key="walk-hint-toast"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pointer-events-auto glass-panel-strong mx-auto flex max-w-sm items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs text-[#f5efe2]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="leading-snug">{walkHint}</span>
                {stage !== 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStage(3);
                      setWalkHint(null);
                    }}
                    className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/90 px-2.5 py-1 text-[11px] font-semibold text-[#121614] active:scale-95"
                  >
                    {lang === "th" ? "ขั้น 3" : "Stage 3"}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom row: Left thumbstick, Right quick actions */}
          <div className="flex items-end justify-between">
            {/* Virtual thumbstick */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                ref={baseRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: "none" }}
                className={`pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full border transition-colors ${
                  dragging
                    ? "border-amber-300/60 bg-[#0c1412]/70"
                    : "border-amber-300/30 bg-[#0c1412]/52"
                } backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.45)]`}
                aria-label={lang === "th" ? "จอยสติ๊กเดินชม" : "Walk Joystick"}
              >
                {/* Crosshair ticks */}
                <div className="pointer-events-none absolute top-2.5 h-1.5 w-1.5 rounded-full bg-amber-300/45" />
                <div className="pointer-events-none absolute bottom-2.5 h-1.5 w-1.5 rounded-full bg-amber-300/30" />
                <div className="pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full bg-amber-300/30" />
                <div className="pointer-events-none absolute right-2.5 h-1.5 w-1.5 rounded-full bg-amber-300/30" />
                <div className="pointer-events-none h-11 w-11 rounded-full border border-dashed border-amber-300/20" />

                {/* Thumb knob */}
                <div
                  style={{
                    transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
                  }}
                  className={`pointer-events-none absolute h-12 w-12 rounded-full border border-amber-200/70 shadow-lg ${
                    dragging
                      ? "bg-gradient-to-br from-amber-200 to-amber-500 scale-105"
                      : "bg-gradient-to-br from-amber-300/85 to-amber-500/75"
                  } transition-transform ${dragging ? "duration-0" : "duration-150"}`}
                />
              </div>
              <span className="rounded-full bg-[#0c1412]/65 px-2.5 py-0.5 text-[10px] tracking-wide text-[#f5efe2]/75 backdrop-blur-sm">
                {lang === "th" ? "ลากเพื่อเดิน" : "Drag to walk"}
              </span>
            </div>

            {/* Right compact pills */}
            <div className="pointer-events-auto flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={() => setAutoWalk(!autoWalk)}
                className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium shadow-lg transition active:scale-95 ${
                  autoWalk
                    ? "bg-amber-400/95 text-[#121614] border border-amber-200/70"
                    : "glass-panel text-[#f5efe2]"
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

              <button
                type="button"
                onClick={handleExitWalk}
                className="glass-panel flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-amber-200 transition active:scale-95"
              >
                <Orbit className="h-3.5 w-3.5" />
                <span>{t.walkMode.exitWalk}</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {cameraMode === "drone" && (
        <motion.div
          key="mobile-drone-controls"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-2 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <button
            type="button"
            onClick={() => setDronePlaying(!dronePlaying)}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-semibold shadow-lg transition active:scale-95 ${
              dronePlaying
                ? "bg-amber-400/95 text-[#121614] border border-amber-200/70"
                : "glass-panel text-[#f5efe2]"
            }`}
          >
            {dronePlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>{dronePlaying ? t.droneMode.pause : t.droneMode.resume}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setDroneAltitude(droneAltitude === "high" ? "low" : "high")
            }
            className="pointer-events-auto glass-panel flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-medium text-amber-100 transition active:scale-95"
          >
            <Mountain className="h-3.5 w-3.5 text-amber-300" />
            <span>
              {droneAltitude === "high"
                ? lang === "th"
                  ? "บินสูง"
                  : "High"
                : lang === "th"
                  ? "บินต่ำ"
                  : "Low"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExitWalk}
            className="pointer-events-auto glass-panel flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-medium text-amber-200 transition active:scale-95"
          >
            <Orbit className="h-3.5 w-3.5" />
            <span>360°</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
