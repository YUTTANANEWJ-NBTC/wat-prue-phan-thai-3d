'use client';

import { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '@/config/siteDimensions';
import { TRANSLATIONS } from '@/i18n/translations';
import {
  EYE_HEIGHT,
  GUIDED_TOUR_WAYPOINTS,
  clampWalkPosition,
  getWalkSurfaceY,
  isOnOuterBank,
} from '@/lib/walkableSurface';
import { useSceneStore, type CameraPreset } from '@/store/useSceneStore';

const WALK_START_X = 0;
const WALK_START_Z = 29.8;
const WALK_SPEED = 3.3;
const BANK_WALK_SPEED = 4.8;
const TOUR_SPEED = 2.65;
const BOB_AMPLITUDE = 0.028;
const BOB_FREQUENCY = 8.2;

const MAX_PITCH = 0.62;
const MIN_PITCH = -0.45;

interface OrbitControlsRigProps {
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  hasInitializedRef: React.MutableRefObject<boolean>;
}

/**
 * Mounted ONLY during Orbit Mode so CameraControls' internal useFrame
 * never fights or stutters against Walk Mode's camera updates.
 */
function OrbitControlsRig({
  cameraPreset,
  cameraTrigger,
  hasInitializedRef,
}: OrbitControlsRigProps) {
  const controlsRef = useRef<CameraControls | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const preset = CAMERA_PRESETS[cameraPreset];
    const smooth = hasInitializedRef.current;
    hasInitializedRef.current = true;

    controls.setLookAt(
      preset.position[0],
      preset.position[1],
      preset.position[2],
      preset.target[0],
      preset.target[1],
      preset.target[2],
      smooth
    );
  }, [cameraPreset, cameraTrigger, hasInitializedRef]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      maxPolarAngle={Math.PI / 2 - 0.03}
      minPolarAngle={0.08}
      minDistance={4}
      maxDistance={75}
      smoothTime={0.65}
      dollyToCursor={false}
    />
  );
}

export function CameraRigAndWalkMode() {
  const { camera, gl, size } = useThree();

  // Smoothly widen FOV on narrow portrait mobile screens so foreground Hongsa lamps stay framed
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const aspect = size.width / Math.max(1, size.height);
      const nextFov = aspect < 0.72 ? 62 : aspect < 0.95 ? 54 : 46;
      if (Math.abs(camera.fov - nextFov) > 0.5) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }
  }, [camera, size.width, size.height]);

  const cameraMode = useSceneStore((s) => s.cameraMode);
  const cameraPreset = useSceneStore((s) => s.cameraPreset);
  const cameraTrigger = useSceneStore((s) => s.cameraTrigger);
  const autoWalk = useSceneStore((s) => s.autoWalk);
  const stage = useSceneStore((s) => s.stage);
  const pavedBays = useSceneStore((s) => s.pavedBays);
  const lang = useSceneStore((s) => s.lang);

  // Mutable walk state kept in refs for zero React re-renders inside useFrame
  const walkPosRef = useRef({ x: WALK_START_X, z: WALK_START_Z });
  const yawRef = useRef(0); // 0 looks down -Z toward the statue
  const pitchRef = useRef(0.085);
  const userLookOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const bobPhaseRef = useRef(0);
  const bobAmpRef = useRef(0);
  const tourIndexRef = useRef(0);
  const hintTimeoutRef = useRef<number | null>(null);
  const lastBlockedRef = useRef<string | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const hasInitializedPresetRef = useRef(false);

  const lookEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const targetVec = useRef(new THREE.Vector3());

  // Mutable drone orbit refs (zero React re-renders inside useFrame)
  const droneAngleRef = useRef(-0.55);
  const droneLookVec = useRef(new THREE.Vector3(0, 4.8, -13.5));
  const droneTargetLook = useRef(new THREE.Vector3(0, 4.8, -13.5));

  const showBlockedHint = (reason?: 'stage1' | 'unpaved') => {
    if (!reason) {
      lastBlockedRef.current = null;
      return;
    }
    if (lastBlockedRef.current === reason) return;
    lastBlockedRef.current = reason;

    const wm = TRANSLATIONS[lang].walkMode;
    const message = reason === 'stage1' ? wm.blockedStage1 : wm.blockedUnpaved;
    useSceneStore.getState().setWalkHint(message);

    if (hintTimeoutRef.current !== null) {
      window.clearTimeout(hintTimeoutRef.current);
    }
    hintTimeoutRef.current = window.setTimeout(() => {
      useSceneStore.getState().setWalkHint(null);
      lastBlockedRef.current = null;
    }, 3800);
  };

  useEffect(() => {
    return () => {
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
    };
  }, []);

  // Enter / exit Walk or Drone mode initialization — snap cleanly with zero Orbit momentum
  useEffect(() => {
    if (cameraMode === 'walk') {
      walkPosRef.current = { x: WALK_START_X, z: WALK_START_Z };
      yawRef.current = 0;
      pitchRef.current = 0.085;
      userLookOffsetRef.current = { yaw: 0, pitch: 0 };
      tourIndexRef.current = 0;
      bobPhaseRef.current = 0;
      bobAmpRef.current = 0;
      lastBlockedRef.current = null;
      useSceneStore.getState().setWalkTarget(null);
      useSceneStore.getState().setWalkHint(null);

      const startY = getWalkSurfaceY(WALK_START_Z, WALK_START_X) + EYE_HEIGHT;
      camera.position.set(WALK_START_X, startY, WALK_START_Z);
      lookEuler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(lookEuler.current);
    } else if (cameraMode === 'drone') {
      droneAngleRef.current = -0.55;
      const alt = useSceneStore.getState().droneAltitude;
      const rx = alt === 'high' ? 26 : 18.5;
      const rz = alt === 'high' ? 32 : 24;
      const baseY = alt === 'high' ? 14.5 : 7.2;
      const swayY = alt === 'high' ? 3.0 : 1.6;
      const angle = droneAngleRef.current;
      droneLookVec.current.set(0, alt === 'high' ? 4.8 : 5.4, alt === 'high' ? -13.5 : -14.8);
      camera.position.set(
        Math.sin(angle) * rx,
        baseY + Math.sin(angle * 2) * swayY,
        -4.5 + Math.cos(angle) * rz
      );
      camera.lookAt(droneLookVec.current);
      useSceneStore.getState().setAutoWalk(false);
      useSceneStore.getState().setWalkTarget(null);
      useSceneStore.getState().setWalkHint(null);
      useSceneStore.getState().setJoystick({ x: 0, y: 0 });
    } else {
      useSceneStore.getState().setAutoWalk(false);
      useSceneStore.getState().setWalkTarget(null);
      useSceneStore.getState().setWalkHint(null);
      useSceneStore.getState().setJoystick({ x: 0, y: 0 });
    }
  }, [cameraMode, camera]);

  // Pointer drag listener to scrub angle smoothly during Drone Mode
  useEffect(() => {
    if (cameraMode !== 'drone') return;
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      const sensitivity = e.pointerType === 'touch' ? 0.0065 : 0.0048;
      droneAngleRef.current -= dx * sensitivity;
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      draggingRef.current = false;
    };
  }, [cameraMode, gl]);

  // Reset guided tour index whenever autoWalk is toggled on
  useEffect(() => {
    if (autoWalk && cameraMode === 'walk') {
      const currentZ = walkPosRef.current.z;
      const nextIdx = GUIDED_TOUR_WAYPOINTS.findIndex((wp) => wp.z < currentZ - 0.5);
      if (nextIdx === -1) {
        walkPosRef.current = { x: WALK_START_X, z: WALK_START_Z };
        tourIndexRef.current = 0;
      } else {
        tourIndexRef.current = nextIdx;
      }
      userLookOffsetRef.current = { yaw: 0, pitch: 0 };
      useSceneStore.getState().setWalkTarget(null);
    }
  }, [autoWalk, cameraMode]);

  // Keyboard & pointer drag listeners during Walk Mode (no PointerLock friction)
  useEffect(() => {
    if (cameraMode !== 'walk') return;

    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        if (code.startsWith('Arrow')) {
          e.preventDefault();
        }
        keysRef.current.add(code);
        if (useSceneStore.getState().autoWalk) {
          useSceneStore.getState().setAutoWalk(false);
        }
        useSceneStore.getState().setWalkTarget(null);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = e.pointerType === 'touch' ? 0.0052 : 0.0038;
      if (useSceneStore.getState().autoWalk) {
        userLookOffsetRef.current.yaw = THREE.MathUtils.clamp(
          userLookOffsetRef.current.yaw - dx * sensitivity,
          -1.15,
          1.15
        );
        userLookOffsetRef.current.pitch = THREE.MathUtils.clamp(
          userLookOffsetRef.current.pitch - dy * sensitivity,
          -0.4,
          0.5
        );
      } else {
        yawRef.current -= dx * sensitivity;
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current - dy * sensitivity,
          MIN_PITCH,
          MAX_PITCH
        );
      }
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    const onBlur = () => {
      keysRef.current.clear();
      draggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      keysRef.current.clear();
      draggingRef.current = false;
    };
  }, [cameraMode, gl]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useSceneStore.getState();

    // Cinematic 360° Drone Fly-Around Mode
    if (cameraMode === 'drone') {
      if (state.dronePlaying && !draggingRef.current) {
        droneAngleRef.current += dt * 0.22;
      }
      const isHigh = state.droneAltitude === 'high';
      const rx = isHigh ? 26 : 18.5;
      const rz = isHigh ? 32 : 24;
      const baseY = isHigh ? 14.5 : 7.2;
      const swayY = isHigh ? 3.0 : 1.6;
      const angle = droneAngleRef.current;

      targetVec.current.set(
        Math.sin(angle) * rx,
        baseY + Math.sin(angle * 2) * swayY,
        -4.5 + Math.cos(angle) * rz
      );
      droneTargetLook.current.set(0, isHigh ? 4.8 : 5.4, isHigh ? -13.5 : -14.8);

      const droneAlpha = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(targetVec.current, droneAlpha);
      droneLookVec.current.lerp(droneTargetLook.current, droneAlpha);
      camera.lookAt(droneLookVec.current);
      return;
    }

    if (cameraMode !== 'walk') return;

    const { x: curX, z: curZ } = walkPosRef.current;

    let moving = false;
    let nextX = curX;
    let nextZ = curZ;

    // 1. Check keyboard + joystick input
    const keys = keysRef.current;
    let moveForward = 0;
    let moveRight = 0;

    if (keys.has('KeyW') || keys.has('ArrowUp')) moveForward += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveForward -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) moveRight += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) moveRight -= 1;

    const joy = state.joystick;
    if (Math.abs(joy.x) > 0.06 || Math.abs(joy.y) > 0.06) {
      moveRight += joy.x;
      moveForward += -joy.y;
      if (state.autoWalk) state.setAutoWalk(false);
      if (state.walkTarget) state.setWalkTarget(null);
    }

    const inputMag = Math.hypot(moveForward, moveRight);

    const activeWalkSpeed = isOnOuterBank(curX, curZ) ? BANK_WALK_SPEED : WALK_SPEED;

    if (inputMag > 0.05) {
      const normF = moveForward / Math.max(1, inputMag);
      const normR = moveRight / Math.max(1, inputMag);
      const forwardX = -Math.sin(yawRef.current);
      const forwardZ = -Math.cos(yawRef.current);
      const rightX = Math.cos(yawRef.current);
      const rightZ = -Math.sin(yawRef.current);

      const speed = activeWalkSpeed * Math.min(1, inputMag);
      nextX = curX + (forwardX * normF + rightX * normR) * speed * dt;
      nextZ = curZ + (forwardZ * normF + rightZ * normR) * speed * dt;
      moving = true;
    } else if (state.autoWalk) {
      // 2. Guided Auto-Walk along waypoints
      const wp = GUIDED_TOUR_WAYPOINTS[tourIndexRef.current];
      if (wp) {
        const dx = wp.x - curX;
        const dz = wp.z - curZ;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.25) {
          if (tourIndexRef.current < GUIDED_TOUR_WAYPOINTS.length - 1) {
            tourIndexRef.current += 1;
          } else {
            state.setAutoWalk(false);
            userLookOffsetRef.current = { yaw: 0, pitch: 0 };
          }
        } else {
          const step = Math.min(dist, TOUR_SPEED * dt);
          nextX = curX + (dx / dist) * step;
          nextZ = curZ + (dz / dist) * step;
          moving = true;
        }

        // Smoothly aim toward waypoint lookAt + user drag offset
        const lx = wp.lookAt[0] - curX;
        const ly = wp.lookAt[1] - (getWalkSurfaceY(curZ, curX) + EYE_HEIGHT);
        const lz = wp.lookAt[2] - curZ;
        const targetYaw = Math.atan2(-lx, -lz);
        const horizDist = Math.hypot(lx, lz);
        const targetPitch = THREE.MathUtils.clamp(Math.atan2(ly, horizDist), MIN_PITCH, MAX_PITCH);

        let yawDiff = targetYaw - yawRef.current;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

        const lookAlpha = 1 - Math.exp(-3.5 * dt);
        yawRef.current += yawDiff * lookAlpha;
        pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitch, lookAlpha);
      }
    } else if (state.walkTarget) {
      // 3. Tap-to-Walk smooth glide
      const [tx, tz] = state.walkTarget;
      const dx = tx - curX;
      const dz = tz - curZ;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.2) {
        state.setWalkTarget(null);
      } else {
        const step = Math.min(dist, activeWalkSpeed * dt);
        nextX = curX + (dx / dist) * step;
        nextZ = curZ + (dz / dist) * step;
        moving = true;
      }
    }

    // Apply pond-rim / railing / stage clamping (passing previous position for seamless transitions)
    const clamped = clampWalkPosition(nextX, nextZ, stage, pavedBays, curX, curZ);
    if (clamped.blockedReason) {
      showBlockedHint(clamped.blockedReason);
      if (state.autoWalk) state.setAutoWalk(false);
      if (state.walkTarget) state.setWalkTarget(null);
      if (Math.hypot(clamped.x - curX, clamped.z - curZ) < 0.002) {
        moving = false;
      }
    } else if (state.walkTarget && Math.hypot(clamped.x - curX, clamped.z - curZ) < 0.002) {
      // Clear unreachable tap-to-walk target so player stops bobbing against the pond rim
      state.setWalkTarget(null);
      moving = false;
    }

    walkPosRef.current.x = clamped.x;
    walkPosRef.current.z = clamped.z;

    // Smooth step bob envelope (zero micro-oscillation when stationary)
    const targetAmp = moving ? BOB_AMPLITUDE : 0;
    bobAmpRef.current = THREE.MathUtils.lerp(bobAmpRef.current, targetAmp, 1 - Math.exp(-10 * dt));
    if (moving) {
      bobPhaseRef.current += dt * BOB_FREQUENCY;
    } else if (bobAmpRef.current < 0.001) {
      bobPhaseRef.current = 0;
      bobAmpRef.current = 0;
    }

    const bobOffset = Math.sin(bobPhaseRef.current) * bobAmpRef.current;
    const desiredY = getWalkSurfaceY(clamped.z, clamped.x) + EYE_HEIGHT + bobOffset;

    targetVec.current.set(clamped.x, desiredY, clamped.z);
    const posAlpha = 1 - Math.exp(-16 * dt);
    camera.position.lerp(targetVec.current, posAlpha);

    const effectiveYaw = state.autoWalk
      ? yawRef.current + userLookOffsetRef.current.yaw
      : yawRef.current;
    const effectivePitch = state.autoWalk
      ? THREE.MathUtils.clamp(pitchRef.current + userLookOffsetRef.current.pitch, MIN_PITCH, MAX_PITCH)
      : pitchRef.current;

    lookEuler.current.set(effectivePitch, effectiveYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(lookEuler.current);
  });

  if (cameraMode !== 'orbit') return null;

  return (
    <OrbitControlsRig
      cameraPreset={cameraPreset}
      cameraTrigger={cameraTrigger}
      hasInitializedRef={hasInitializedPresetRef}
    />
  );
}

export default CameraRigAndWalkMode;
