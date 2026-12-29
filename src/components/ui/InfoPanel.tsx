"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  X,
  ArrowLeft,
  MapPin,
  Waves,
  LayoutGrid,
  Layers,
  HeartHandshake,
  Sparkles,
  Box,
} from "lucide-react";
import { useSceneStore } from "@/store/useSceneStore";
import { SITE } from "@/config/siteDimensions";
import { TRANSLATIONS } from "@/i18n/translations";

export function InfoPanelContent() {
  const lang = useSceneStore((s) => s.lang);
  const selectedHotspot = useSceneStore((s) => s.selectedHotspot);
  const setSelectedHotspot = useSceneStore((s) => s.setSelectedHotspot);
  const setStage = useSceneStore((s) => s.setStage);

  const t = TRANSLATIONS[lang];
  const activeDetail = selectedHotspot ? t.hotspots[selectedHotspot] : null;

  if (activeDetail) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedHotspot(null)}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-white/[0.04] px-3 py-1 text-xs font-medium text-amber-200 transition hover:bg-amber-300/15"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{lang === "th" ? "กลับไปข้อมูลโครงการ" : "Back to Overview"}</span>
        </button>

        <div className="space-y-2.5 rounded-2xl border border-amber-300/25 bg-amber-400/[0.06] p-4">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold leading-snug text-amber-100">
                {activeDetail.title}
              </h3>
              <p className="text-[11px] text-amber-200/75">
                {activeDetail.subtitle}
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#f5efe2]/85">
            {activeDetail.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStage(3)}
          className="w-full rounded-xl border border-amber-300/30 bg-amber-400/15 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-400/25"
        >
          {lang === "th"
            ? "ชมภาพจำลองระยะสร้างเสร็จ (ระยะ 3)"
            : "View Completed Sanctuary (Stage 3)"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Location Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-medium text-amber-200">
          <Sparkles className="h-3 w-3" />
          <span>{t.donation.modalTitle}</span>
        </div>
        <h3 className="text-base font-semibold text-amber-100">
          {t.donation.templeName}
        </h3>
        <p className="flex items-center gap-1.5 text-xs text-[#f5efe2]/75">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>{t.header.location}</span>
        </p>
      </div>

      {/* Site Specs Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:grid-cols-1">
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/18 bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-200">
            <Waves className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#f5efe2]/65">
              {t.donation.stats.pondLabel}
            </p>
            <p className="text-xs font-semibold text-[#f5efe2]">
              {t.donation.stats.pondValue}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/18 bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-200">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#f5efe2]/65">
              {t.donation.stats.bridgeLabel}
            </p>
            <p className="text-xs font-semibold text-[#f5efe2]">
              {t.donation.stats.bridgeValue}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/18 bg-white/[0.04] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-amber-200">
            <Layers className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-[#f5efe2]/65">
              {t.donation.stats.platformLabel}
            </p>
            <p className="text-xs font-semibold text-[#f5efe2]">
              {t.donation.stats.platformValue}
            </p>
          </div>
        </div>
      </div>

      {/* Merit-Making Invitation Card (from Temple Poster) */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-br from-amber-400/20 via-amber-500/10 to-[#0c1412]/80 p-4">
        <div className="mb-2 flex items-center gap-2 text-amber-200">
          <HeartHandshake className="h-4 w-4 shrink-0" />
          <h4 className="text-xs font-semibold tracking-wide">
            {lang === "th"
              ? "ขอเชิญร่วมเป็นเจ้าภาพปูแผ่นพื้นสำเร็จ"
              : "Merit-Making Invitation"}
          </h4>
        </div>
        <p className="text-xs leading-relaxed text-[#f5efe2]/90">
          {lang === "th" ? (
            <>
              ร่วมเป็นเจ้าภาพทางเดินข้ามน้ำจำนวน{" "}
              <span className="font-semibold text-amber-200">
                {SITE.DONATION.sponsorCount} เจ้าภาพ
              </span>{" "}
              เจ้าภาพละ{" "}
              <span className="font-semibold text-amber-200">
                {SITE.DONATION.sponsorThb.toLocaleString()} บาท
              </span>{" "}
              หรือร่วมบุญตามกำลังศรัทธา{" "}
              <span className="font-semibold text-amber-200">
                แผ่นละ {SITE.DONATION.plankThb} บาท
              </span>
            </>
          ) : (
            t.donation.sponsorBreakdownNote
          )}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-amber-300/20 pt-2.5 text-[11px] text-amber-100/85">
          <span>{t.donation.stats.totalBudgetLabel}</span>
          <span className="font-semibold tabular-nums">
            {t.donation.stats.totalBudgetValue}
          </span>
        </div>
      </div>

      {/* Future Blender .glb / Dimension Customization Note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/15 bg-black/25 p-3 text-[11px] leading-relaxed text-[#f5efe2]/65">
        <Box className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/75" />
        <p>
          {lang === "th"
            ? "หมายเหตุ: แบบจำลองนี้ปรับแก้ขนาดจริงได้ง่ายผ่านไฟล์ siteDimensions.ts และรองรับการนำเข้าโมเดลองค์พระจาก Blender (.glb) เพิ่มเติมในอนาคต"
            : "Note: Exact dimensions are easily customizable in siteDimensions.ts, and the scene supports hot-swapping a custom Blender-exported .glb Buddha statue."}
        </p>
      </div>
    </div>
  );
}

export function InfoPanel() {
  const infoOpen = useSceneStore((s) => s.infoOpen);
  const setInfoOpen = useSceneStore((s) => s.setInfoOpen);
  const setSelectedHotspot = useSceneStore((s) => s.setSelectedHotspot);
  const lang = useSceneStore((s) => s.lang);
  const t = TRANSLATIONS[lang];

  const handleClose = () => {
    setInfoOpen(false);
    setSelectedHotspot(null);
  };

  return (
    <AnimatePresence>
      {infoOpen && (
        <motion.aside
          key="desktop-info-panel"
          initial={{ x: 36, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 36, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="glass-panel-strong fixed top-20 right-5 bottom-28 z-30 hidden w-[340px] flex-col overflow-hidden rounded-3xl md:flex"
          aria-label={t.header.infoButton}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-amber-300/20 px-4 py-3.5">
            <h2 className="text-sm font-semibold tracking-wide text-amber-100">
              {t.donation.sectionTitle}
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-amber-300/20 bg-white/[0.05] text-[#f5efe2]/80 transition hover:border-amber-300/45 hover:text-amber-100"
              aria-label={t.controls.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="obsidian-scroll flex-1 overflow-y-auto p-4">
            <InfoPanelContent />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
