import { SITE } from '@/config/siteDimensions';

export const EYE_HEIGHT = 1.65;

const BRIDGE_HALF_WIDTH = 1.55;
const PLATFORM_HALF_WIDTH = 5.3;
const PLATFORM_MIN_Z = -19.5;
const PLATFORM_MAX_Z = SITE.PLATFORM.zStart; // -11.2

// Outer grassy pond-perimeter bounds (keeps player safely on the flat banks, never inside the pond)
const WORLD_MAX_X = 35.0;
const WORLD_MIN_Z = -43.5;
const WORLD_MAX_Z = 43.5;

const POND_RIM_X = SITE.POND.width / 2 + 2.8; // 18.3
const POND_RIM_BACK_Z = -32.8;
const POND_RIM_FRONT_Z = SITE.STAIRS.zStart; // 29.5

const PEDESTAL_CENTER_X = SITE.STATUE.x;
const PEDESTAL_CENTER_Z = SITE.STATUE.z;
const PEDESTAL_RX = 3.55;
const PEDESTAL_RZ = 2.85;

export interface ClampWalkResult {
  x: number;
  z: number;
  blockedReason?: 'stage1' | 'unpaved';
}

export interface GuidedTourWaypoint {
  x: number;
  z: number;
  lookAt: [number, number, number];
}

export function isOnOuterBank(x: number, z: number): boolean {
  return (
    Math.abs(x) >= POND_RIM_X - 0.1 ||
    z <= POND_RIM_BACK_Z + 0.1 ||
    z >= POND_RIM_FRONT_Z
  );
}

export function getWalkSurfaceY(z: number, x = 0): number {
  const { zStart, zEnd, yTop, yBottom } = SITE.STAIRS;
  const ps = SITE.PLATFORM_STAIRS;

  // Flat grassy banks surrounding all 4 sides of the pond
  if (
    Math.abs(x) >= POND_RIM_X - 0.2 ||
    z <= POND_RIM_BACK_Z + 0.2 ||
    z >= zStart
  ) {
    return yTop;
  }

  // Entry stairs descending from south bank onto bridge
  if (z > zEnd) {
    const t = (zStart - z) / (zStart - zEnd);
    return yTop + (yBottom - yTop) * t;
  }

  // Bridge walkway
  if (z >= ps.zStart) {
    return SITE.BRIDGE.deckY;
  }

  // 5-step connecting stairs rising +1.0 m up to elevated Buddha platform
  if (z > ps.zEnd) {
    const t = (ps.zStart - z) / (ps.zStart - ps.zEnd);
    return ps.yBottom + (ps.yTop - ps.yBottom) * t;
  }

  // Raised +1.0 m sanctuary platform
  return SITE.PLATFORM.deckY;
}

export function clampWalkPosition(
  rawX: number,
  rawZ: number,
  stage: 1 | 2 | 3,
  pavedBays: number,
  prevX?: number,
  prevZ?: number
): ClampWalkResult {
  let x = rawX;
  let z = rawZ;
  let blockedReason: 'stage1' | 'unpaved' | undefined;

  const wasOnBank =
    prevX !== undefined && prevZ !== undefined
      ? isOnOuterBank(prevX, prevZ)
      : isOnOuterBank(rawX, rawZ);

  // Case A: Player is strolling around the outer grassy pond perimeter
  if (wasOnBank) {
    x = Math.max(-WORLD_MAX_X, Math.min(WORLD_MAX_X, x));
    z = Math.max(WORLD_MIN_Z, Math.min(WORLD_MAX_Z, z));

    // Allow smooth entry onto the bridge ONLY through the south entry stair gateway
    const enteringBridgeStairs =
      z < POND_RIM_FRONT_Z &&
      Math.abs(x) <= BRIDGE_HALF_WIDTH &&
      (prevZ === undefined || prevZ >= POND_RIM_FRONT_Z - 0.25);

    if (enteringBridgeStairs) {
      if (stage === 1 && z < 27.6) {
        z = 27.6;
        blockedReason = 'stage1';
      }
      return blockedReason ? { x, z, blockedReason } : { x, z };
    }

    // Keep player strictly out of the pond water & sloped bank interior
    if (
      Math.abs(x) < POND_RIM_X &&
      z > POND_RIM_BACK_Z &&
      z < POND_RIM_FRONT_Z
    ) {
      const distLeft = x + POND_RIM_X;
      const distRight = POND_RIM_X - x;
      const distBack = z - POND_RIM_BACK_Z;
      const distFront = POND_RIM_FRONT_Z - z;
      const minDist = Math.min(distLeft, distRight, distBack, distFront);

      if (minDist === distLeft) {
        x = -POND_RIM_X;
      } else if (minDist === distRight) {
        x = POND_RIM_X;
      } else if (minDist === distBack) {
        z = POND_RIM_BACK_Z;
      } else {
        z = POND_RIM_FRONT_Z;
      }
    }

    return { x, z };
  }

  // Case B: Player is on the entry stairs, bridge, connecting stairs, or elevated platform
  if (z >= POND_RIM_FRONT_Z) {
    // Walked smoothly back up onto the south bank!
    x = Math.max(-WORLD_MAX_X, Math.min(WORLD_MAX_X, x));
    z = Math.min(WORLD_MAX_Z, z);
    return { x, z };
  }

  // Enforce stage-based forward boundaries
  if (stage === 1) {
    const stage1MinZ = 27.6;
    if (z < stage1MinZ) {
      z = stage1MinZ;
      blockedReason = 'stage1';
    }
  } else if (stage === 2) {
    const clampedBays = Math.max(0, Math.min(SITE.BRIDGE.bayCount, pavedBays));
    const minPavedZ = SITE.BRIDGE.zStart - clampedBays * SITE.BRIDGE.bayLength + 0.5;
    if (z < minPavedZ) {
      z = minPavedZ;
      blockedReason = 'unpaved';
    }
  }

  // Enforce far edge of elevated platform
  if (z < PLATFORM_MIN_Z) {
    z = PLATFORM_MIN_Z;
  }

  // Enforce T-shaped railing bounds (bridge/stairs vs. wider elevated platform)
  if (z >= PLATFORM_MAX_Z) {
    if (Math.abs(x) > BRIDGE_HALF_WIDTH) {
      const distToPlatform = z - PLATFORM_MAX_Z;
      const distToBridgeEdge = Math.abs(x) - BRIDGE_HALF_WIDTH;
      if (stage === 3 && distToPlatform < distToBridgeEdge && distToPlatform < 0.65) {
        z = PLATFORM_MAX_Z - 0.05;
        x = Math.max(-PLATFORM_HALF_WIDTH, Math.min(PLATFORM_HALF_WIDTH, x));
      } else {
        x = Math.sign(x) * BRIDGE_HALF_WIDTH;
      }
    }
  } else if (Math.abs(x) > PLATFORM_HALF_WIDTH) {
    x = Math.sign(x) * PLATFORM_HALF_WIDTH;
  }

  // Smooth elliptical pedestal collision for 360-degree circumambulation
  const dx = x - PEDESTAL_CENTER_X;
  const dz = z - PEDESTAL_CENTER_Z;
  const nx = dx / PEDESTAL_RX;
  const nz = dz / PEDESTAL_RZ;
  const distSq = nx * nx + nz * nz;
  if (distSq < 1) {
    if (distSq < 1e-6) {
      z = PEDESTAL_CENTER_Z + PEDESTAL_RZ;
    } else {
      const invLen = 1 / Math.sqrt(distSq);
      x = PEDESTAL_CENTER_X + dx * invLen;
      z = PEDESTAL_CENTER_Z + dz * invLen;
    }
    x = Math.max(-PLATFORM_HALF_WIDTH, Math.min(PLATFORM_HALF_WIDTH, x));
    z = Math.max(PLATFORM_MIN_Z, z);
  }

  return blockedReason ? { x, z, blockedReason } : { x, z };
}

export function isWalkablePoint(
  x: number,
  z: number,
  stage: 1 | 2 | 3,
  pavedBays: number
): boolean {
  // Check outer grassy pond bank ring (strictly excluding pond water)
  if (
    Math.abs(x) <= WORLD_MAX_X &&
    z >= WORLD_MIN_Z &&
    z <= WORLD_MAX_Z &&
    (Math.abs(x) >= POND_RIM_X || z <= POND_RIM_BACK_Z || z >= POND_RIM_FRONT_Z)
  ) {
    return true;
  }

  // Check stairs / bridge / elevated platform
  if (z > WORLD_MAX_Z || z < PLATFORM_MIN_Z) {
    return false;
  }
  if (stage === 1 && z < 27.6) {
    return false;
  }
  if (stage === 2) {
    const clampedBays = Math.max(0, Math.min(SITE.BRIDGE.bayCount, pavedBays));
    const minPavedZ = SITE.BRIDGE.zStart - clampedBays * SITE.BRIDGE.bayLength + 0.5;
    if (z < minPavedZ) {
      return false;
    }
  }
  if (z >= PLATFORM_MAX_Z) {
    if (Math.abs(x) > BRIDGE_HALF_WIDTH) {
      return false;
    }
  } else if (Math.abs(x) > PLATFORM_HALF_WIDTH) {
    return false;
  }

  const nx = (x - PEDESTAL_CENTER_X) / PEDESTAL_RX;
  const nz = (z - PEDESTAL_CENTER_Z) / PEDESTAL_RZ;
  return nx * nx + nz * nz >= 1;
}

export const GUIDED_TOUR_WAYPOINTS: GuidedTourWaypoint[] = [
  { x: 0, z: 30.2, lookAt: [0, 5.2, -16.0] },
  { x: 0, z: 29.5, lookAt: [0, 4.4, 18.0] },
  { x: 0, z: 28.65, lookAt: [0, 3.8, 12.0] },
  { x: 0, z: 27.8, lookAt: [0, 5.0, -16.0] },
  { x: 0, z: 24.8, lookAt: [0, 5.3, -16.0] },
  { x: 0, z: 21.8, lookAt: [0, 5.4, -16.0] },
  { x: 0, z: 18.8, lookAt: [0, 5.5, -16.0] },
  { x: 0, z: 15.8, lookAt: [0, 5.6, -16.0] },
  { x: 0, z: 12.8, lookAt: [0, 5.7, -16.0] },
  { x: 0, z: 9.8, lookAt: [0, 5.8, -16.0] },
  { x: 0, z: 6.8, lookAt: [0, 5.9, -16.0] },
  { x: 0, z: 3.8, lookAt: [0, 6.0, -16.0] },
  { x: 0, z: 0.8, lookAt: [0, 6.2, -16.0] },
  { x: 0, z: -2.2, lookAt: [0, 6.3, -16.0] },
  { x: 0, z: -5.2, lookAt: [0, 6.5, -16.0] },
  { x: 0, z: -8.2, lookAt: [0, 6.7, -16.0] },
  { x: 0, z: -9.4, lookAt: [0, 6.8, -16.0] },
  { x: 0, z: -10.3, lookAt: [0, 7.0, -16.0] },
  { x: 0, z: -11.2, lookAt: [0, 7.1, -16.0] },
  { x: 0, z: -11.8, lookAt: [0, 7.2, -16.0] },
];
