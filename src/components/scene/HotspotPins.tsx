'use client';

import { Html } from '@react-three/drei';
import { HOTSPOTS } from '@/config/siteDimensions';
import { TRANSLATIONS } from '@/i18n/translations';
import { useSceneStore } from '@/store/useSceneStore';

export function HotspotPins() {
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const showHotspots = useSceneStore((s) => s.showHotspots);
  const selectedHotspot = useSceneStore((s) => s.selectedHotspot);
  const setSelectedHotspot = useSceneStore((s) => s.setSelectedHotspot);
  const setInfoOpen = useSceneStore((s) => s.setInfoOpen);
  const lang = useSceneStore((s) => s.lang);
  const stage = useSceneStore((s) => s.stage);

  const isHidden = cameraMode !== 'orbit' || !showHotspots;
  const hotspotCopy = TRANSLATIONS[lang].hotspots;

  // Keep <Html> portals always mounted to avoid React 19 + Drei removeChild errors on unmount
  return (
    <group name="hotspot-pins">
      {HOTSPOTS.map((hs, index) => {
        const isFuture = stage < 3 && (hs.id === 'statue' || hs.id === 'lamps');
        const isSelected = selectedHotspot === hs.id;
        const label = hotspotCopy[hs.id]?.title ?? hs.id;

        return (
          <Html
            key={hs.id}
            position={hs.position}
            center
            zIndexRange={[10, 0]}
            style={{
              pointerEvents: isHidden ? 'none' : 'auto',
              opacity: isHidden ? 0 : 1,
              visibility: isHidden ? 'hidden' : 'visible',
              transition: 'opacity 180ms ease',
            }}
          >
            <button
              type="button"
              tabIndex={isHidden ? -1 : 0}
              disabled={isHidden}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedHotspot(hs.id);
                setInfoOpen(true);
              }}
              aria-label={label}
              title={label}
              className="group relative flex items-center cursor-pointer select-none focus:outline-none"
            >
              <span
                className={[
                  'relative flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-full border text-[11px] font-bold shadow-lg backdrop-blur-md transition-transform duration-150',
                  isSelected
                    ? 'scale-110 border-amber-100 bg-amber-400 text-[#101614] ring-2 ring-amber-200/80'
                    : isFuture
                      ? 'border-amber-300/40 bg-[#0c1412]/60 text-amber-100/80 hover:scale-110 hover:bg-amber-400/90 hover:text-[#101614]'
                      : 'border-amber-300/75 bg-[#0c1412]/80 text-amber-200 hover:scale-110 hover:bg-amber-400 hover:text-[#101614]',
                ].join(' ')}
              >
                {index + 1}
                {!isSelected && !isFuture && !isHidden && (
                  <span className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full border border-amber-300/45 opacity-35" />
                )}
              </span>

              <span
                className={[
                  'pointer-events-none absolute left-full ml-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-lg backdrop-blur-md transition-all duration-150',
                  isSelected
                    ? 'translate-x-0 opacity-100 border-amber-200/80 bg-amber-400/95 text-[#101614]'
                    : 'translate-x-[-4px] opacity-0 group-hover:translate-x-0 group-hover:opacity-100 border-amber-300/50 bg-[#0c1412]/88 text-amber-50',
                ].join(' ')}
              >
                {label}
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}

export default HotspotPins;
