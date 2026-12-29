export type CameraPresetKey = 'bridge' | 'overview' | 'statue' | 'aerial';
export type HotspotKey = 'statue' | 'platform' | 'bridge' | 'lamps';

export interface CameraPresetConfig {
  position: [number, number, number];
  target: [number, number, number];
}

export interface HotspotConfig {
  id: HotspotKey;
  position: [number, number, number];
}

export const SITE = {
  POND: { width: 28, length: 60, waterLevel: 0, bedLevel: -2 },
  STAIRS: { zStart: 29.5, zEnd: 27.8, yTop: 2.15, yBottom: 1.45, width: 4.0, steps: 4 },
  BRIDGE: {
    bayCount: 13,
    bayLength: 3.0,
    planksPerBay: 11,
    plankWidth: 0.35,
    width: 4.0,
    deckY: 1.45,
    zStart: 27.8,
    zEnd: -11.2,
  },
  PLATFORM_STAIRS: {
    zStart: -9.4,
    zEnd: -11.2,
    yBottom: 1.45,
    yTop: 2.45,
    width: 4.0,
    steps: 5,
  },
  PLATFORM: {
    colsX: 6,
    bayX: 2.0,
    rowsZ: 3,
    bayZ: 3.0,
    width: 12.0,
    depth: 9.0,
    zStart: -11.2,
    zEnd: -20.2,
    deckY: 2.45,
  },
  STATUE: { x: 0, y: 2.48, z: -16.0, totalHeight: 9.6 },
  DONATION: { sponsorCount: 13, sponsorThb: 4900, plankThb: 440, totalPlanks: 143 },
} as const;

export const CAMERA_PRESETS: Record<CameraPresetKey, CameraPresetConfig> = {
  bridge: {
    position: [0, 3.3, 27.2],
    target: [0, 5.2, -16.0],
  },
  overview: {
    position: [-21, 9.0, 4],
    target: [0, 3.8, -3],
  },
  statue: {
    position: [0, 6.2, -4.5],
    target: [0, 6.8, -16.0],
  },
  aerial: {
    position: [-32, 26, 28],
    target: [0, 2.0, 2],
  },
};

export const HOTSPOTS: HotspotConfig[] = [
  { id: 'statue', position: [0, 10.2, -16.0] },
  { id: 'platform', position: [4.6, 3.4, -14.2] },
  { id: 'bridge', position: [0, 2.4, 8.5] },
  { id: 'lamps', position: [-2.1, 4.2, 14.3] },
];
