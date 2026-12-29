import { create } from 'zustand';

export type Language = 'th' | 'en';
export type ConstructionStage = 1 | 2 | 3;
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type CameraMode = 'orbit' | 'walk' | 'drone';
export type DroneAltitude = 'low' | 'high';
export type CameraPreset = 'overview' | 'bridge' | 'statue' | 'aerial';
export type QualitySetting = 'auto' | 'high' | 'low';
export type ResolvedQuality = 'high' | 'low';
export type HotspotId = 'statue' | 'platform' | 'bridge' | 'lamps';

export interface JoystickState {
  x: number;
  y: number;
}

export interface SceneState {
  lang: Language;
  setLang: (lang: Language) => void;

  stage: ConstructionStage;
  setStage: (stage: ConstructionStage) => void;

  pavedBays: number;
  setPavedBays: (pavedBays: number) => void;

  timeOfDay: TimeOfDay;
  setTimeOfDay: (timeOfDay: TimeOfDay) => void;

  cameraMode: CameraMode;
  setCameraMode: (cameraMode: CameraMode) => void;

  autoWalk: boolean;
  setAutoWalk: (autoWalk: boolean) => void;

  dronePlaying: boolean;
  setDronePlaying: (dronePlaying: boolean) => void;

  droneAltitude: DroneAltitude;
  setDroneAltitude: (droneAltitude: DroneAltitude) => void;

  cameraPreset: CameraPreset;
  cameraTrigger: number;
  setCameraPreset: (cameraPreset: CameraPreset) => void;

  selectedHotspot: HotspotId | null;
  setSelectedHotspot: (selectedHotspot: HotspotId | null) => void;

  showHotspots: boolean;
  setShowHotspots: (showHotspots: boolean) => void;

  showPeople: boolean;
  setShowPeople: (showPeople: boolean) => void;

  quality: QualitySetting;
  setQuality: (quality: QualitySetting) => void;

  resolvedQuality: ResolvedQuality;
  setResolvedQuality: (resolvedQuality: ResolvedQuality) => void;

  infoOpen: boolean;
  setInfoOpen: (infoOpen: boolean) => void;

  walkTarget: [number, number] | null;
  setWalkTarget: (walkTarget: [number, number] | null) => void;

  joystick: JoystickState;
  setJoystick: (joystick: JoystickState) => void;

  walkHint: string | null;
  setWalkHint: (walkHint: string | null) => void;

  selectedBay: number | null;
  setSelectedBay: (selectedBay: number | null) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  lang: 'th',
  setLang: (lang) => set({ lang }),

  stage: 3,
  setStage: (stage) => set({ stage }),

  pavedBays: 13,
  setPavedBays: (pavedBays) =>
    set({ pavedBays: Math.max(0, Math.min(13, Math.round(pavedBays))) }),

  timeOfDay: 'day',
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),

  cameraMode: 'orbit',
  setCameraMode: (cameraMode) =>
    set((state) => ({
      cameraMode,
      autoWalk: cameraMode === 'walk' ? state.autoWalk : false,
      dronePlaying: cameraMode === 'drone' ? true : state.dronePlaying,
      walkTarget: cameraMode === 'walk' ? state.walkTarget : null,
      walkHint: cameraMode === 'walk' ? state.walkHint : null,
      infoOpen: cameraMode === 'drone' ? false : state.infoOpen,
    })),

  autoWalk: false,
  setAutoWalk: (autoWalk) => set({ autoWalk }),

  dronePlaying: true,
  setDronePlaying: (dronePlaying) => set({ dronePlaying }),

  droneAltitude: 'high',
  setDroneAltitude: (droneAltitude) => set({ droneAltitude }),

  cameraPreset: 'bridge',
  cameraTrigger: 0,
  setCameraPreset: (cameraPreset) =>
    set((state) => ({
      cameraPreset,
      cameraTrigger: state.cameraTrigger + 1,
      cameraMode: 'orbit',
      autoWalk: false,
    })),

  selectedHotspot: null,
  setSelectedHotspot: (selectedHotspot) => set({ selectedHotspot }),

  showHotspots: false,
  setShowHotspots: (showHotspots) => set({ showHotspots }),

  showPeople: true,
  setShowPeople: (showPeople) => set({ showPeople }),

  quality: 'auto',
  setQuality: (quality) => set({ quality }),

  resolvedQuality: 'high',
  setResolvedQuality: (resolvedQuality) => set({ resolvedQuality }),

  infoOpen: false,
  setInfoOpen: (infoOpen) => set({ infoOpen }),

  walkTarget: null,
  setWalkTarget: (walkTarget) => set({ walkTarget }),

  joystick: { x: 0, y: 0 },
  setJoystick: (joystick) => set({ joystick }),

  walkHint: null,
  setWalkHint: (walkHint) => set({ walkHint }),

  selectedBay: null,
  setSelectedBay: (selectedBay) => set({ selectedBay }),
}));
