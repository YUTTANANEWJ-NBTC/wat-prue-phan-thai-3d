'use client';

import { Component, type ReactNode, Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { TimeOfDay } from '@/store/useSceneStore';

export interface PhraNakProkStatueProps {
  timeOfDay: TimeOfDay;
  visible: boolean;
  glbUrl?: string;
}

class GLBErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { children: ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function GLBStatue({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);
  return <primitive object={cloned} />;
}

/* -------------------------------------------------------------------------- */
/*  Procedural Canvas Textures (SSR-safe)                                     */
/* -------------------------------------------------------------------------- */

function createNagaScaleTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!cCtx || !bCtx || !rCtx) return null;

  // Rich emerald-jade-obsidian base so scales read clearly even in bright day
  cCtx.fillStyle = '#183328';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#1e1e1e';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#747474';
  rCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let row = -1; row <= rows + 1; row++) {
    const offsetX = row % 2 === 0 ? 0 : cellW * 0.5;
    for (let col = -1; col <= cols + 1; col++) {
      const cx = col * cellW + offsetX;
      const cy = row * cellH;
      const rad = cellW * 0.58;

      const cg = cCtx.createRadialGradient(cx, cy - rad * 0.2, 2, cx, cy, rad);
      cg.addColorStop(0, '#305c48');
      cg.addColorStop(0.62, '#1d3b2e');
      cg.addColorStop(0.88, '#12261e');
      cg.addColorStop(1, '#78622a');

      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI, false);
      cCtx.closePath();
      cCtx.fillStyle = cg;
      cCtx.fill();

      cCtx.strokeStyle = 'rgba(218, 178, 72, 0.45)';
      cCtx.lineWidth = 1.6;
      cCtx.stroke();

      const bg = bCtx.createRadialGradient(cx, cy - rad * 0.15, 2, cx, cy, rad);
      bg.addColorStop(0, '#f0f0f0');
      bg.addColorStop(0.7, '#909090');
      bg.addColorStop(1, '#181818');

      bCtx.beginPath();
      bCtx.arc(cx, cy, rad, 0, Math.PI, false);
      bCtx.closePath();
      bCtx.fillStyle = bg;
      bCtx.fill();

      const rg = rCtx.createRadialGradient(cx, cy - rad * 0.15, 2, cx, cy, rad);
      rg.addColorStop(0, '#343434');
      rg.addColorStop(0.72, '#5a5a5a');
      rg.addColorStop(1, '#a2a2a2');

      rCtx.beginPath();
      rCtx.arc(cx, cy, rad, 0, Math.PI, false);
      rCtx.closePath();
      rCtx.fillStyle = rg;
      rCtx.fill();
    }
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 2);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
}

function createHoodRibTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} | null {
  if (typeof document === 'undefined') return null;

  const w = 256;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');
  if (!cCtx || !bCtx) return null;

  // Base warm burnished antique gold center fading slightly darker emerald-bronze at outer rim
  const bg = cCtx.createLinearGradient(0, 0, w, 0);
  bg.addColorStop(0, '#1e3528');
  bg.addColorStop(0.14, '#7a5c1c');
  bg.addColorStop(0.32, '#d1a236');
  bg.addColorStop(0.5, '#e8bc48');
  bg.addColorStop(0.68, '#d1a236');
  bg.addColorStop(0.86, '#7a5c1c');
  bg.addColorStop(1, '#1e3528');
  cCtx.fillStyle = bg;
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, w, h);

  // Horizontal curved ribbed Naga belly plates fanning cleanly across the hood
  const bands = 16;
  for (let i = 0; i < bands; i++) {
    const y = ((i + 0.5) / bands) * h;
    const bandH = h / bands;

    cCtx.strokeStyle = 'rgba(58, 42, 12, 0.45)';
    cCtx.lineWidth = 3.2;
    cCtx.beginPath();
    cCtx.moveTo(w * 0.08, y + bandH * 0.35);
    cCtx.quadraticCurveTo(w * 0.5, y - bandH * 0.25, w * 0.92, y + bandH * 0.35);
    cCtx.stroke();

    cCtx.strokeStyle = 'rgba(255, 232, 148, 0.42)';
    cCtx.lineWidth = 2.0;
    cCtx.beginPath();
    cCtx.moveTo(w * 0.14, y + bandH * 0.20);
    cCtx.quadraticCurveTo(w * 0.5, y - bandH * 0.40, w * 0.86, y + bandH * 0.20);
    cCtx.stroke();

    bCtx.strokeStyle = '#ececec';
    bCtx.lineWidth = bandH * 0.52;
    bCtx.beginPath();
    bCtx.moveTo(w * 0.08, y + bandH * 0.22);
    bCtx.quadraticCurveTo(w * 0.5, y - bandH * 0.32, w * 0.92, y + bandH * 0.22);
    bCtx.stroke();

    bCtx.strokeStyle = '#1d1d1d';
    bCtx.lineWidth = 2.8;
    bCtx.beginPath();
    bCtx.moveTo(w * 0.05, y + bandH * 0.45);
    bCtx.quadraticCurveTo(w * 0.5, y - bandH * 0.12, w * 0.95, y + bandH * 0.45);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createHairCurlBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, size, size);

  const count = 16;
  const step = size / count;
  for (let r = 0; r < count; r++) {
    const shift = (r % 2) * (step * 0.5);
    for (let c = 0; c <= count; c++) {
      const cx = c * step + shift;
      const cy = r * step + step * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, step * 0.45);
      grad.addColorStop(0, '#f2f2f2');
      grad.addColorStop(0.55, '#a0a0a0');
      grad.addColorStop(1, '#262626');
      ctx.beginPath();
      ctx.arc(cx, cy, step * 0.46, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  Parametric Sculpture Geometry Builders                                    */
/* -------------------------------------------------------------------------- */

function buildOvalCoilGeometry(
  rx: number,
  rz: number,
  tubeW: number,
  tubeH: number,
  phaseOffset: number,
  uSegs = 76,
  vSegs = 18
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    const theta = u * Math.PI * 2;
    const waveR = 1 + 0.018 * Math.sin(theta * 4 + phaseOffset);
    const waveY = 0.018 * Math.cos(theta * 3 + phaseOffset);

    const cx = Math.cos(theta) * rx * waveR;
    const cz = Math.sin(theta) * rz * waveR;

    const nx = Math.cos(theta) / rx;
    const nz = Math.sin(theta) / rz;
    const nLen = Math.hypot(nx, nz) || 1;
    const ox = nx / nLen;
    const oz = nz / nLen;

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const phi = v * Math.PI * 2;
      const c = Math.cos(phi);
      const s = Math.sin(phi);

      const bellyFlatten = s < 0 ? 0.72 : 1.0;
      const ridgeBump = c > 0.75 ? 1.05 : 1.0;

      const radOff = c * tubeW * ridgeBump;
      const yOff = s * tubeH * bellyFlatten + waveY;

      positions.push(cx + ox * radOff, yOff, cz + oz * radOff);
      uvs.push(u, v);
    }
  }

  const row = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildCoilTrimBandGeometry(
  rx: number,
  rz: number,
  tubeW: number,
  tubeH: number,
  anglePhi: number,
  bandThickness: number,
  phaseOffset: number,
  uSegs = 76
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const cosPhi = Math.cos(anglePhi);
  const sinPhi = Math.sin(anglePhi);
  const bellyFlatten = sinPhi < 0 ? 0.72 : 1.0;

  for (let i = 0; i < uSegs; i++) {
    const theta = (i / uSegs) * Math.PI * 2;
    const waveR = 1 + 0.018 * Math.sin(theta * 4 + phaseOffset);
    const waveY = 0.018 * Math.cos(theta * 3 + phaseOffset);

    const cx = Math.cos(theta) * rx * waveR;
    const cz = Math.sin(theta) * rz * waveR;

    const nx = Math.cos(theta) / rx;
    const nz = Math.sin(theta) / rz;
    const nLen = Math.hypot(nx, nz) || 1;
    const ox = nx / nLen;
    const oz = nz / nLen;

    const radOff = cosPhi * (tubeW + 0.014);
    const yOff = sinPhi * tubeH * bellyFlatten + waveY;

    pts.push(new THREE.Vector3(cx + ox * radOff, yOff, cz + oz * radOff));
  }

  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, uSegs, bandThickness, 8, true);
}

/**
 * Outward-wound tapered oval tube along a 3D CatmullRomCurve3.
 */
function buildTaperedLimbGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  radialSegments: number,
  radiusAt: (t: number) => number,
  flattenZ = 1.0
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();
  const dir = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusAt(t);

    for (let j = 0; j <= radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const c = Math.cos(phi);
      const s = Math.sin(phi) * flattenZ;
      dir.set(c * N.x + s * B.x, c * N.y + s * B.y, c * N.z + s * B.z);
      positions.push(pt.x + dir.x * r, pt.y + dir.y * r, pt.z + dir.z * r);
      uvs.push(t, j / radialSegments);
    }
  }

  const row = radialSegments + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared torso radial profile with graceful sloping Thai shoulders blending smoothly into the neck!
 * Eliminates the flat horizontal shoulder ledge seen in the initial render.
 */
function torsoSurfacePoint(y: number, theta: number, radialOffset = 0): THREE.Vector3 {
  const yMin = 2.66;
  const yMax = 4.62;
  const t = THREE.MathUtils.clamp((y - yMin) / (yMax - yMin), 0, 1);

  const waist = 0.56;
  const chest = 0.89;
  let rx: number;
  if (t < 0.22) {
    rx = THREE.MathUtils.lerp(0.65, waist, t / 0.22);
  } else if (t < 0.68) {
    const k = (t - 0.22) / 0.46;
    rx = THREE.MathUtils.lerp(waist, chest, Math.pow(Math.sin(k * Math.PI * 0.5), 1.1));
  } else if (t < 0.84) {
    // Broad rounded shoulder slope
    const k = (t - 0.68) / 0.16;
    rx = THREE.MathUtils.lerp(chest, 0.72, Math.pow(k, 1.35));
  } else {
    // Graceful trapezius curve smoothly blending right into neck base (rx = 0.24)
    const k = (t - 0.84) / 0.16;
    rx = THREE.MathUtils.lerp(0.72, 0.24, Math.pow(k, 0.78));
  }

  const pect = Math.sin(THREE.MathUtils.clamp((t - 0.36) / 0.46, 0, 1) * Math.PI);
  const rz =
    t > 0.84
      ? THREE.MathUtils.lerp(0.45, 0.22, Math.pow((t - 0.84) / 0.16, 0.82))
      : rx * 0.55 + pect * 0.105;
  const zShift = t > 0.84 ? THREE.MathUtils.lerp(0.03, 0.0, (t - 0.84) / 0.16) : pect * 0.04;

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const frontPect =
    sinT > 0 && t > 0.45 && t < 0.84
      ? 0.055 *
        Math.sin(((t - 0.45) / 0.39) * Math.PI) *
        Math.pow(sinT, 1.45) *
        (0.65 + 0.35 * Math.sin(Math.abs(cosT) * Math.PI))
      : 0;

  return new THREE.Vector3(
    cosT * (rx + radialOffset),
    y,
    sinT * (rz + radialOffset) + zShift + frontPect
  );
}

function buildBuddhaTorsoGeometry(ySegs = 34, rSegs = 42): THREE.BufferGeometry {
  const yMin = 2.66;
  const yMax = 4.62;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= ySegs; i++) {
    const v = i / ySegs;
    const y = THREE.MathUtils.lerp(yMin, yMax, v);
    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const theta = u * Math.PI * 2;
      const p = torsoSurfacePoint(y, theta, 0);
      positions.push(p.x, p.y, p.z);
      uvs.push(u, v);
    }
  }

  const row = rSegs + 1;
  for (let i = 0; i < ySegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function robeUpperEdgeY(theta: number): number {
  const c = Math.cos(theta); // +1 on +X (LEFT shoulder), -1 on -X (RIGHT side)
  const s = Math.sin(theta); // +1 front (+Z), -1 back (-Z)
  const base = 3.88 + 0.68 * Math.tanh(c * 1.55);
  const frontDip = s > 0 ? -0.10 * s : 0.08 * (-s);
  return THREE.MathUtils.clamp(base + frontDip, 3.16, 4.54);
}

function buildDiagonalRobeGeometry(ySegs = 30, rSegs = 46): THREE.BufferGeometry {
  const yMin = 2.66;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= ySegs; i++) {
    const v = i / ySegs;
    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const theta = u * Math.PI * 2;
      const yMaxHere = robeUpperEdgeY(theta);
      const y = THREE.MathUtils.lerp(yMin, yMaxHere, v);

      const hemLip = v > 0.92 ? 0.015 * ((v - 0.92) / 0.08) : 0;
      const ripple = 0.005 * Math.sin(u * Math.PI * 12 + v * 5);
      const p = torsoSurfacePoint(y, theta, 0.024 + hemLip + ripple);
      positions.push(p.x, p.y, p.z);
      uvs.push(u, v);
    }
  }

  const row = rSegs + 1;
  for (let i = 0; i < ySegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildRobeHemCurveGeometry(segs = 68): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const y = robeUpperEdgeY(theta);
    pts.push(torsoSurfacePoint(y, theta, 0.032));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, segs, 0.021, 8, true);
}

/**
 * Conforming sculpted Sanghati cloth sash (สังฆาฏิ) wrapping cleanly OUTSIDE
 * the curved left chest & sloping left shoulder — zero clipping rectangles!
 */
function buildConformingSanghatiGeometry(): THREE.BufferGeometry {
  const vSegs = 22;
  const uSegs = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // theta around PI*0.33 (upper front-left chest, +X, +Z) sweeping gently down
  const thetaCenter = 1.04;
  const halfAngle = 0.20;
  const yTop = 4.46;
  const yBottomBase = 3.24;

  // Front outer surface + back inset lip thickness
  for (let layer = 0; layer < 2; layer++) {
    const offset = layer === 0 ? 0.068 : 0.026;
    for (let i = 0; i <= vSegs; i++) {
      const v = i / vSegs;
      for (let j = 0; j <= uSegs; j++) {
        const u = j / uSegs;
        const s = u * 2 - 1; // -1..+1 across sash width
        const notch = Math.abs(s) < 0.02 ? 0 : (1 - Math.abs(s)) * 0.14;
        const yBot = yBottomBase - notch;
        const y = THREE.MathUtils.lerp(yTop, yBot, v);
        // Slightly widen toward bottom gracefully
        const angSpread = halfAngle * (0.86 + 0.22 * v);
        const theta = thetaCenter + s * angSpread;
        const p = torsoSurfacePoint(y, theta, offset);
        positions.push(p.x, p.y, p.z);
        uvs.push(u, v);
      }
    }
  }

  const row = uSegs + 1;
  const layerVerts = (vSegs + 1) * row;

  // Outer surface (facing outward)
  for (let i = 0; i < vSegs; i++) {
    for (let j = 0; j < uSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Side edges stitching front to inner lip so it reads as solid thick folded silk
  for (let i = 0; i < vSegs; i++) {
    // Left edge (j = 0)
    const a0 = i * row;
    const b0 = (i + 1) * row;
    const a1 = layerVerts + a0;
    const b1 = layerVerts + b0;
    indices.push(a0, b0, a1);
    indices.push(b0, b1, a1);

    // Right edge (j = uSegs)
    const c0 = i * row + uSegs;
    const d0 = (i + 1) * row + uSegs;
    const c1 = layerVerts + c0;
    const d1 = layerVerts + d0;
    indices.push(c0, c1, d0);
    indices.push(d0, c1, d1);
  }

  // Bottom notched hem edge (i = vSegs)
  for (let j = 0; j < uSegs; j++) {
    const a0 = vSegs * row + j;
    const d0 = vSegs * row + (j + 1);
    const a1 = layerVerts + a0;
    const d1 = layerVerts + d0;
    indices.push(a0, a1, d0);
    indices.push(d0, a1, d1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved draped robe fold smoothly resting on the front of the crossed golden legs.
 */
function buildFrontRobeDrapeGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.56, 0.0);
  s.quadraticCurveTo(-0.62, -0.22, -0.44, -0.34);
  s.quadraticCurveTo(0, -0.44, 0.44, -0.34);
  s.quadraticCurveTo(0.62, -0.22, 0.56, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.rotateX(-0.34);
  geo.translate(0, 2.34, 1.16);
  return geo;
}

/**
 * Lush royal flared cobra hood shield (พังพาน) curved forward into a protective canopy.
 */
function buildNagaHoodLayerGeometry(
  height: number,
  maxWidth: number,
  thickness: number,
  zForwardCup: number,
  isInnerFace: boolean
): THREE.BufferGeometry {
  const vSegs = 24;
  const uSegs = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= vSegs; i++) {
    const v = i / vSegs;
    const y = v * height;

    // Fuller royal teardrop cobra silhouette matching poster & A2.jpg
    const baseFlare = Math.sin(Math.pow(v, 0.65) * Math.PI);
    const widthEnv = Math.pow(Math.max(0, baseFlare), 0.72) * (0.42 + 0.58 * Math.sin(v * Math.PI * 0.88));
    const halfW = maxWidth * 0.5 * Math.max(widthEnv, 0.19 * (1 - v) + 0.04);

    const zCurve = Math.pow(v, 1.65) * zForwardCup;

    for (let j = 0; j <= uSegs; j++) {
      const u = j / uSegs;
      const s = u * 2 - 1;
      const x = s * halfW;

      const cup = (1 - s * s) * 0.16 * widthEnv;
      const thickHere = thickness * (0.35 + 0.65 * Math.sqrt(Math.max(0, 1 - s * s)));

      let z: number;
      if (isInnerFace) {
        z = zCurve - cup * 0.42 + thickHere * 0.46;
        z += 0.022 * Math.sin(v * Math.PI * 16) * (1 - s * s * 0.72);
      } else {
        z = zCurve - cup * 0.42 - thickHere;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const row = uSegs + 1;
  for (let i = 0; i < vSegs; i++) {
    for (let j = 0; j < uSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      if (isInnerFace) {
        indices.push(a, d, b);
        indices.push(b, d, c);
      } else {
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Crisp sculpted Thai Kanok flame spire crest (หงอนพญานาค) crowning each Naga hood.
 */
function buildNagaCrestSpireGeometry(height: number, width: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.48, height * 0.10, width * 0.62, height * 0.28);
  shape.quadraticCurveTo(width * 0.36, height * 0.24, width * 0.26, height * 0.32);
  shape.quadraticCurveTo(width * 0.40, height * 0.49, width * 0.22, height * 0.66);
  shape.quadraticCurveTo(width * 0.11, height * 0.80, 0, height);
  shape.quadraticCurveTo(-width * 0.11, height * 0.80, -width * 0.22, height * 0.66);
  shape.quadraticCurveTo(-width * 0.40, height * 0.49, -width * 0.26, height * 0.32);
  shape.quadraticCurveTo(-width * 0.36, height * 0.24, -width * 0.62, height * 0.28);
  shape.quadraticCurveTo(-width * 0.48, height * 0.10, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.04);
  return geo;
}

/**
 * Ornate sweeping cheek flare fins (กรรเจียกจอน) flanking each sculpted Naga head.
 */
function buildHoodSideFlareGeometry(side: 1 | -1, scale: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(side * 0.24 * scale, 0.05 * scale, side * 0.38 * scale, 0.26 * scale);
  s.quadraticCurveTo(side * 0.24 * scale, 0.24 * scale, side * 0.22 * scale, 0.46 * scale);
  s.quadraticCurveTo(side * 0.10 * scale, 0.30 * scale, 0, 0.22 * scale);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.0225);
  return geo;
}

/**
 * Swept gold flame eyebrow horn crest (คิ้วกนก) for each Naga head.
 */
function buildNagaBrowHornGeometry(side: 1 | -1): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(side * 0.16, 0.06, side * 0.28, 0.22);
  s.quadraticCurveTo(side * 0.18, 0.22, side * 0.12, 0.34);
  s.quadraticCurveTo(side * 0.06, 0.18, 0, 0.12);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.02);
  return geo;
}

interface NagaHeadSpec {
  index: number;
  angleDeg: number;
  spreadX: number;
  baseZ: number;
  apexZ: number;
  neckTopY: number;
  hoodH: number;
  hoodW: number;
  crestH: number;
  crestW: number;
  scale: number;
}

// Tighter, fuller overlapping royal cobra fan matching the poster & A2.jpg
const NAGA_SPECS: NagaHeadSpec[] = [
  {
    index: 0,
    angleDeg: 0,
    spreadX: 0,
    baseZ: -1.42,
    apexZ: -0.44,
    neckTopY: 6.18,
    hoodH: 2.38,
    hoodW: 1.76,
    crestH: 1.38,
    crestW: 0.62,
    scale: 1.04,
  },
  {
    index: 1,
    angleDeg: -14,
    spreadX: -1.08,
    baseZ: -1.40,
    apexZ: -0.60,
    neckTopY: 5.76,
    hoodH: 2.20,
    hoodW: 1.50,
    crestH: 1.22,
    crestW: 0.52,
    scale: 0.92,
  },
  {
    index: 2,
    angleDeg: 14,
    spreadX: 1.08,
    baseZ: -1.40,
    apexZ: -0.60,
    neckTopY: 5.76,
    hoodH: 2.20,
    hoodW: 1.50,
    crestH: 1.22,
    crestW: 0.52,
    scale: 0.92,
  },
  {
    index: 3,
    angleDeg: -28,
    spreadX: -2.02,
    baseZ: -1.34,
    apexZ: -0.80,
    neckTopY: 5.14,
    hoodH: 2.02,
    hoodW: 1.34,
    crestH: 1.08,
    crestW: 0.45,
    scale: 0.82,
  },
  {
    index: 4,
    angleDeg: 28,
    spreadX: 2.02,
    baseZ: -1.34,
    apexZ: -0.80,
    neckTopY: 5.14,
    hoodH: 2.02,
    hoodW: 1.34,
    crestH: 1.08,
    crestW: 0.45,
    scale: 0.82,
  },
  {
    index: 5,
    angleDeg: -43,
    spreadX: -2.82,
    baseZ: -1.20,
    apexZ: -1.02,
    neckTopY: 4.38,
    hoodH: 1.84,
    hoodW: 1.18,
    crestH: 0.94,
    crestW: 0.40,
    scale: 0.72,
  },
  {
    index: 6,
    angleDeg: 43,
    spreadX: 2.82,
    baseZ: -1.20,
    apexZ: -1.02,
    neckTopY: 4.38,
    hoodH: 1.84,
    hoodW: 1.18,
    crestH: 0.94,
    crestW: 0.40,
    scale: 0.72,
  },
];

/* -------------------------------------------------------------------------- */
/*  Procedural Statue Component                                               */
/* -------------------------------------------------------------------------- */

function ProceduralPhraNakProk({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const resources = useMemo(() => {
    const scaleTex = createNagaScaleTextures();
    const hoodRibTex = createHoodRibTexture();
    const hairBump = createHairCurlBumpTexture();

    // Base plinth grounded cleanly at y = 0..0.34
    const plinthLowerGeo = new THREE.CylinderGeometry(3.04, 3.18, 0.20, 32);
    plinthLowerGeo.scale(1.0, 1.0, 0.76);
    plinthLowerGeo.translate(0, 0.10, 0);

    const plinthGoldBandGeo = new THREE.CylinderGeometry(2.96, 3.04, 0.08, 32);
    plinthGoldBandGeo.scale(1.0, 1.0, 0.75);
    plinthGoldBandGeo.translate(0, 0.24, 0);

    const plinthTopCapGeo = new THREE.CylinderGeometry(2.86, 2.94, 0.08, 32);
    plinthTopCapGeo.scale(1.0, 1.0, 0.74);
    plinthTopCapGeo.translate(0, 0.31, 0);

    // 3-Tier Coiled Naga Pedestal (ขนดพญานาค 3 ชั้น)
    const coil1Geo = buildOvalCoilGeometry(2.68, 1.96, 0.42, 0.36, 0.2);
    const coil1TrimLow = buildCoilTrimBandGeometry(2.68, 1.96, 0.42, 0.36, -0.45, 0.036, 0.2);
    const coil1TrimHigh = buildCoilTrimBandGeometry(2.68, 1.96, 0.42, 0.36, 0.48, 0.028, 0.2);

    const coil2Geo = buildOvalCoilGeometry(2.40, 1.74, 0.39, 0.33, 1.5);
    const coil2TrimLow = buildCoilTrimBandGeometry(2.40, 1.74, 0.39, 0.33, -0.45, 0.033, 1.5);
    const coil2TrimHigh = buildCoilTrimBandGeometry(2.40, 1.74, 0.39, 0.33, 0.48, 0.026, 1.5);

    const coil3Geo = buildOvalCoilGeometry(2.12, 1.52, 0.36, 0.30, 2.8);
    const coil3TrimLow = buildCoilTrimBandGeometry(2.12, 1.52, 0.36, 0.30, -0.45, 0.030, 2.8);
    const coil3TrimHigh = buildCoilTrimBandGeometry(2.12, 1.52, 0.36, 0.30, 0.48, 0.024, 2.8);

    const seatCushionGeo = new THREE.CylinderGeometry(1.94, 2.02, 0.28, 28);
    seatCushionGeo.scale(1.0, 1.0, 0.72);
    seatCushionGeo.translate(0, 1.88, 0.04);

    const tailTipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.55, 0.56, 0.78),
      new THREE.Vector3(2.96, 0.54, 0.30),
      new THREE.Vector3(3.16, 0.62, -0.22),
      new THREE.Vector3(3.04, 0.80, -0.68),
    ]);
    const tailTipGeo = buildTaperedLimbGeometry(tailTipCurve, 18, 12, (t) =>
      THREE.MathUtils.lerp(0.24, 0.04, t)
    );

    // Crossed golden Buddha legs & draped lap
    const thighLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.15, 2.38, -0.10),
      new THREE.Vector3(0.75, 2.40, 0.16),
      new THREE.Vector3(1.38, 2.36, 0.58),
      new THREE.Vector3(0.92, 2.38, 0.92),
      new THREE.Vector3(-0.16, 2.42, 0.88),
    ]);
    const thighLeftGeo = buildTaperedLimbGeometry(
      thighLeftCurve,
      28,
      16,
      (t) => THREE.MathUtils.lerp(0.46, 0.30, Math.pow(t, 0.7)),
      0.86
    );

    const thighRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.12, 2.42, -0.06),
      new THREE.Vector3(-0.78, 2.44, 0.18),
      new THREE.Vector3(-1.42, 2.38, 0.62),
      new THREE.Vector3(-0.92, 2.44, 0.98),
      new THREE.Vector3(0.20, 2.48, 0.92),
    ]);
    const thighRightGeo = buildTaperedLimbGeometry(
      thighRightCurve,
      28,
      16,
      (t) => THREE.MathUtils.lerp(0.46, 0.31, Math.pow(t, 0.7)),
      0.86
    );

    const lapDrapeGeo = new THREE.SphereGeometry(1.18, 24, 14);
    lapDrapeGeo.scale(1.22, 0.38, 0.78);
    lapDrapeGeo.translate(0, 2.24, 0.24);

    const frontRobeFlapGeo = buildFrontRobeDrapeGeometry();

    // Smooth sloping torso, diagonal gold robe & conforming Sanghati sash
    const torsoGeo = buildBuddhaTorsoGeometry();
    const robeGeo = buildDiagonalRobeGeometry();
    const robeHemGeo = buildRobeHemCurveGeometry();
    const sanghatiGeo = buildConformingSanghatiGeometry();

    // Rounded deltoid shoulder caps blending torso -> upper arms seamlessly
    const shoulderCapGeo = new THREE.SphereGeometry(0.295, 18, 14);
    shoulderCapGeo.scale(1.08, 0.96, 0.92);

    // RIGHT ARM (-X, exposed pearl-white, Fuller sculpted Subduing Mara gesture over right knee)
    const rightArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.70, 4.18, 0.02),
      new THREE.Vector3(-0.98, 3.84, 0.06),
      new THREE.Vector3(-1.12, 3.30, 0.22),
      new THREE.Vector3(-1.16, 2.86, 0.62),
      new THREE.Vector3(-1.16, 2.60, 0.98),
    ]);
    const rightArmGeo = buildTaperedLimbGeometry(rightArmCurve, 28, 16, (t) =>
      THREE.MathUtils.lerp(0.275, 0.145, Math.pow(t, 0.72))
    );

    // Graceful drooping pearl-white hand & fingers over right knee
    const rightHandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.16, 2.60, 0.98),
      new THREE.Vector3(-1.17, 2.41, 1.12),
      new THREE.Vector3(-1.16, 2.18, 1.16),
    ]);
    const rightHandGeo = buildTaperedLimbGeometry(
      rightHandCurve,
      12,
      10,
      (t) => THREE.MathUtils.lerp(0.142, 0.068, t),
      0.56
    );

    // LEFT ARM (+X, gold draped sleeve curving naturally across lap)
    const leftArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.70, 4.18, 0.02),
      new THREE.Vector3(0.98, 3.82, 0.06),
      new THREE.Vector3(1.10, 3.24, 0.24),
      new THREE.Vector3(0.86, 2.86, 0.68),
      new THREE.Vector3(0.32, 2.80, 0.88),
    ]);
    const leftArmGeo = buildTaperedLimbGeometry(leftArmCurve, 28, 16, (t) =>
      THREE.MathUtils.lerp(0.278, 0.148, Math.pow(t, 0.72))
    );

    const leftHandPalmGeo = new THREE.SphereGeometry(0.15, 14, 10);
    leftHandPalmGeo.scale(1.65, 0.36, 0.92);
    leftHandPalmGeo.translate(0.02, 2.79, 0.90);

    // Graceful Thai neck rising seamlessly from sloped shoulders (y = 4.46..4.94)
    const neckProfile = [
      new THREE.Vector2(0.32, 4.42),
      new THREE.Vector2(0.255, 4.54),
      new THREE.Vector2(0.222, 4.64),
      new THREE.Vector2(0.210, 4.71),
      new THREE.Vector2(0.218, 4.77),
      new THREE.Vector2(0.208, 4.84),
      new THREE.Vector2(0.232, 4.94),
    ];
    const neckGeo = new THREE.LatheGeometry(neckProfile, 24);

    // Serene oval Thai Buddha head
    const headGeo = new THREE.SphereGeometry(0.42, 28, 24);
    headGeo.scale(0.80, 1.09, 0.86);
    headGeo.translate(0, 5.28, 0.04);

    const noseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.38, 0.385),
      new THREE.Vector3(0, 5.26, 0.428),
      new THREE.Vector3(0, 5.18, 0.432),
    ]);
    const noseGeo = buildTaperedLimbGeometry(
      noseCurve,
      8,
      8,
      (t) => THREE.MathUtils.lerp(0.028, 0.040, t),
      0.85
    );

    const leftBrowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.032, 5.385, 0.382),
      new THREE.Vector3(0.115, 5.425, 0.365),
      new THREE.Vector3(0.205, 5.392, 0.312),
    ]);
    const rightBrowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.032, 5.385, 0.382),
      new THREE.Vector3(-0.115, 5.425, 0.365),
      new THREE.Vector3(-0.205, 5.392, 0.312),
    ]);
    const leftBrowGeo = new THREE.TubeGeometry(leftBrowCurve, 12, 0.011, 6, false);
    const rightBrowGeo = new THREE.TubeGeometry(rightBrowCurve, 12, 0.011, 6, false);

    const leftEyeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.048, 5.32, 0.388),
      new THREE.Vector3(0.118, 5.302, 0.376),
      new THREE.Vector3(0.185, 5.328, 0.328),
    ]);
    const rightEyeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.048, 5.32, 0.388),
      new THREE.Vector3(-0.118, 5.302, 0.376),
      new THREE.Vector3(-0.185, 5.328, 0.328),
    ]);
    const leftEyeGeo = new THREE.TubeGeometry(leftEyeCurve, 12, 0.009, 6, false);
    const rightEyeGeo = new THREE.TubeGeometry(rightEyeCurve, 12, 0.009, 6, false);

    const lipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, 5.085, 0.376),
      new THREE.Vector3(-0.030, 5.068, 0.398),
      new THREE.Vector3(0.0, 5.072, 0.402),
      new THREE.Vector3(0.030, 5.068, 0.398),
      new THREE.Vector3(0.072, 5.085, 0.376),
    ]);
    const lipGeo = new THREE.TubeGeometry(lipCurve, 14, 0.016, 6, false);

    // Symmetrical elongated Thai earlobes
    const earCurveLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.30, 5.36, -0.02),
      new THREE.Vector3(0.34, 5.20, -0.02),
      new THREE.Vector3(0.34, 4.98, 0.01),
      new THREE.Vector3(0.31, 4.78, 0.04),
    ]);
    const earLeftGeo = buildTaperedLimbGeometry(
      earCurveLeft,
      14,
      10,
      (t) => THREE.MathUtils.lerp(0.068, 0.036, Math.abs(t - 0.35)),
      0.55
    );
    const earCurveRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.30, 5.36, -0.02),
      new THREE.Vector3(-0.34, 5.20, -0.02),
      new THREE.Vector3(-0.34, 4.98, 0.01),
      new THREE.Vector3(-0.31, 4.78, 0.04),
    ]);
    const earRightGeo = buildTaperedLimbGeometry(
      earCurveRight,
      14,
      10,
      (t) => THREE.MathUtils.lerp(0.068, 0.036, Math.abs(t - 0.35)),
      0.55
    );

    // Fuller hair cap lowered cleanly to meet the golden hairline fillet with zero forehead gap
    const hairCapGeo = new THREE.SphereGeometry(0.436, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56);
    hairCapGeo.scale(0.82, 1.07, 0.88);
    hairCapGeo.rotateX(-0.04);
    hairCapGeo.translate(0, 5.31, 0.02);

    const hairlineGeo = new THREE.TorusGeometry(0.335, 0.022, 8, 28);
    hairlineGeo.scale(1.02, 1.08, 1.0);
    hairlineGeo.rotateX(Math.PI / 2 - 0.04);
    hairlineGeo.translate(0, 5.45, 0.035);

    const ushnishaGeo = new THREE.SphereGeometry(0.185, 20, 14);
    ushnishaGeo.scale(1.0, 0.94, 1.0);
    ushnishaGeo.translate(0, 5.75, -0.01);

    const flameProfile = [
      new THREE.Vector2(0.0, 5.84),
      new THREE.Vector2(0.115, 5.88),
      new THREE.Vector2(0.088, 5.96),
      new THREE.Vector2(0.098, 6.06),
      new THREE.Vector2(0.072, 6.20),
      new THREE.Vector2(0.076, 6.30),
      new THREE.Vector2(0.044, 6.46),
      new THREE.Vector2(0.018, 6.60),
      new THREE.Vector2(0.0, 6.72),
    ];
    const flameGeo = new THREE.LatheGeometry(flameProfile, 16);
    flameGeo.translate(0, 0, -0.01);

    // 7-Headed Royal Naga Hood Fan
    const nagaGeos = NAGA_SPECS.map((spec) => {
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spec.spreadX * 0.24, 1.66, -1.20),
        new THREE.Vector3(spec.spreadX * 0.56, 2.95, spec.baseZ - 0.16),
        new THREE.Vector3(spec.spreadX * 0.88, 4.24, spec.baseZ + 0.06),
        new THREE.Vector3(spec.spreadX, spec.neckTopY, spec.apexZ - 0.22),
      ]);
      const neckGeo = buildTaperedLimbGeometry(
        neckCurve,
        22,
        14,
        (t) => THREE.MathUtils.lerp(0.42 * spec.scale, 0.28 * spec.scale, t),
        0.78
      );

      // Ribbed gold belly/throat band along front face of each muscular neck
      const throatPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) {
        const p = neckCurve.getPointAt(k / 12);
        throatPts.push(new THREE.Vector3(p.x, p.y, p.z + 0.23 * spec.scale));
      }
      const throatGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(throatPts),
        16,
        0.11 * spec.scale,
        8,
        false
      );

      const hoodInnerGeo = buildNagaHoodLayerGeometry(
        spec.hoodH,
        spec.hoodW,
        0.18 * spec.scale,
        0.48 * spec.scale,
        true
      );
      const hoodOuterGeo = buildNagaHoodLayerGeometry(
        spec.hoodH,
        spec.hoodW,
        0.25 * spec.scale,
        0.48 * spec.scale,
        false
      );

      const spineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.05, -0.26 * spec.scale),
        new THREE.Vector3(0, spec.hoodH * 0.5, -0.28 * spec.scale + 0.12 * spec.scale),
        new THREE.Vector3(0, spec.hoodH * 0.96, 0.22 * spec.scale),
      ]);
      const spineGeo = new THREE.TubeGeometry(spineCurve, 12, 0.054 * spec.scale, 8, false);

      const crestGeo = buildNagaCrestSpireGeometry(spec.crestH, spec.crestW);
      const earLeftGeo = buildHoodSideFlareGeometry(1, spec.scale);
      const earRightGeo = buildHoodSideFlareGeometry(-1, spec.scale);

      return {
        spec,
        neckGeo,
        throatGeo,
        hoodInnerGeo,
        hoodOuterGeo,
        spineGeo,
        crestGeo,
        earLeftGeo,
        earRightGeo,
      };
    });

    // Proud multi-part Sculpted Royal Thai Naga Head geometries (~2.2× larger & clearly readable!)
    const nagaSkullGeo = new THREE.SphereGeometry(0.32, 16, 14);
    nagaSkullGeo.scale(1.06, 0.90, 1.38);

    const nagaSnoutGeo = new THREE.BoxGeometry(0.38, 0.20, 0.54);
    const nagaSnoutTipGeo = new THREE.SphereGeometry(0.19, 12, 10);
    nagaSnoutTipGeo.scale(1.05, 0.65, 1.15);

    const nagaJawGeo = new THREE.BoxGeometry(0.30, 0.12, 0.44);
    const nagaMouthInnerGeo = new THREE.BoxGeometry(0.24, 0.10, 0.34);

    const nagaFangGeo = new THREE.ConeGeometry(0.032, 0.14, 6);
    nagaFangGeo.rotateX(Math.PI);

    const nagaNoseCurlGeo = new THREE.ConeGeometry(0.095, 0.28, 8);
    nagaNoseCurlGeo.rotateX(-0.32);

    const nagaEyeGeo = new THREE.SphereGeometry(0.068, 12, 10);
    const nagaCrownBaseGeo = new THREE.CylinderGeometry(0.20, 0.28, 0.14, 12);
    const nagaHeadCrestGeo = buildNagaCrestSpireGeometry(0.68, 0.34);
    const nagaBrowHornLeftGeo = buildNagaBrowHornGeometry(1);
    const nagaBrowHornRightGeo = buildNagaBrowHornGeometry(-1);
    const nagaCheekFinLeftGeo = buildHoodSideFlareGeometry(1, 0.85);
    const nagaCheekFinRightGeo = buildHoodSideFlareGeometry(-1, 0.85);

    // Subtle ground uplight housings
    const lampHousingGeo = new THREE.CylinderGeometry(0.095, 0.115, 0.18, 12);
    lampHousingGeo.translate(0, 0.09, 0);
    const lampLensGeo = new THREE.CircleGeometry(0.078, 12);
    lampLensGeo.rotateX(-Math.PI / 2);

    // Materials
    const emeraldNagaMat = new THREE.MeshStandardMaterial({
      color: '#1c3a2d',
      map: scaleTex?.map ?? null,
      bumpMap: scaleTex?.bumpMap ?? null,
      bumpScale: 0.06,
      roughnessMap: scaleTex?.roughnessMap ?? null,
      roughness: 0.32,
      metalness: 0.28,
      side: THREE.DoubleSide,
    });

    const plinthStoneMat = new THREE.MeshStandardMaterial({
      color: '#192b24',
      roughness: 0.42,
      metalness: 0.22,
    });

    const buddhaGoldMat = new THREE.MeshStandardMaterial({
      color: '#e6b422',
      metalness: 0.82,
      roughness: 0.22,
    });

    const hoodGoldRibMat = new THREE.MeshStandardMaterial({
      color: '#d4a234',
      map: hoodRibTex?.map ?? null,
      bumpMap: hoodRibTex?.bumpMap ?? null,
      bumpScale: 0.055,
      metalness: 0.72,
      roughness: 0.30,
      side: THREE.DoubleSide,
    });

    const antiqueGoldTrimMat = new THREE.MeshStandardMaterial({
      color: '#cf9e2e',
      metalness: 0.82,
      roughness: 0.26,
    });

    const nagaMouthMat = new THREE.MeshStandardMaterial({
      color: '#5a1e18',
      roughness: 0.55,
      metalness: 0.1,
    });

    const pearlWhiteMat = new THREE.MeshStandardMaterial({
      color: '#f4f1ea',
      roughness: 0.36,
      metalness: 0.04,
    });

    const lipTintMat = new THREE.MeshStandardMaterial({
      color: '#d4a69e',
      roughness: 0.38,
      metalness: 0.05,
    });

    const facialLineMat = new THREE.MeshStandardMaterial({
      color: '#2c221b',
      roughness: 0.6,
      metalness: 0.1,
    });

    const hairGoldMat = new THREE.MeshStandardMaterial({
      color: '#7a5c1d',
      bumpMap: hairBump ?? null,
      bumpScale: 0.045,
      metalness: 0.58,
      roughness: 0.44,
    });

    const flameMat = new THREE.MeshStandardMaterial({
      color: '#ffd24d',
      emissive: '#f5a923',
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.18,
      toneMapped: false,
    });

    const nagaEyeMat = new THREE.MeshStandardMaterial({
      color: '#ffe07d',
      emissive: '#ffaa22',
      emissiveIntensity: 0.65,
      metalness: 0.3,
      roughness: 0.2,
      toneMapped: false,
    });

    const lampBodyMat = new THREE.MeshStandardMaterial({
      color: '#26221c',
      metalness: 0.75,
      roughness: 0.42,
    });

    const lampLensMat = new THREE.MeshStandardMaterial({
      color: '#fff4d4',
      emissive: '#ffba52',
      emissiveIntensity: 0.8,
      roughness: 0.2,
      toneMapped: false,
    });

    return {
      scaleTex,
      hoodRibTex,
      hairBump,
      geometries: [
        plinthLowerGeo,
        plinthGoldBandGeo,
        plinthTopCapGeo,
        coil1Geo,
        coil1TrimLow,
        coil1TrimHigh,
        coil2Geo,
        coil2TrimLow,
        coil2TrimHigh,
        coil3Geo,
        coil3TrimLow,
        coil3TrimHigh,
        seatCushionGeo,
        tailTipGeo,
        thighLeftGeo,
        thighRightGeo,
        lapDrapeGeo,
        frontRobeFlapGeo,
        torsoGeo,
        robeGeo,
        robeHemGeo,
        sanghatiGeo,
        shoulderCapGeo,
        rightArmGeo,
        rightHandGeo,
        leftArmGeo,
        leftHandPalmGeo,
        neckGeo,
        headGeo,
        noseGeo,
        leftBrowGeo,
        rightBrowGeo,
        leftEyeGeo,
        rightEyeGeo,
        lipGeo,
        earLeftGeo,
        earRightGeo,
        hairCapGeo,
        hairlineGeo,
        ushnishaGeo,
        flameGeo,
        nagaSkullGeo,
        nagaSnoutGeo,
        nagaSnoutTipGeo,
        nagaJawGeo,
        nagaMouthInnerGeo,
        nagaFangGeo,
        nagaNoseCurlGeo,
        nagaEyeGeo,
        nagaCrownBaseGeo,
        nagaHeadCrestGeo,
        nagaBrowHornLeftGeo,
        nagaBrowHornRightGeo,
        nagaCheekFinLeftGeo,
        nagaCheekFinRightGeo,
        lampHousingGeo,
        lampLensGeo,
        ...nagaGeos.flatMap((n) => [
          n.neckGeo,
          n.throatGeo,
          n.hoodInnerGeo,
          n.hoodOuterGeo,
          n.spineGeo,
          n.crestGeo,
          n.earLeftGeo,
          n.earRightGeo,
        ]),
      ],
      materials: [
        emeraldNagaMat,
        plinthStoneMat,
        buddhaGoldMat,
        hoodGoldRibMat,
        antiqueGoldTrimMat,
        nagaMouthMat,
        pearlWhiteMat,
        lipTintMat,
        facialLineMat,
        hairGoldMat,
        flameMat,
        nagaEyeMat,
        lampBodyMat,
        lampLensMat,
      ],
      plinthLowerGeo,
      plinthGoldBandGeo,
      plinthTopCapGeo,
      coil1Geo,
      coil1TrimLow,
      coil1TrimHigh,
      coil2Geo,
      coil2TrimLow,
      coil2TrimHigh,
      coil3Geo,
      coil3TrimLow,
      coil3TrimHigh,
      seatCushionGeo,
      tailTipGeo,
      thighLeftGeo,
      thighRightGeo,
      lapDrapeGeo,
      frontRobeFlapGeo,
      torsoGeo,
      robeGeo,
      robeHemGeo,
      sanghatiGeo,
      shoulderCapGeo,
      rightArmGeo,
      rightHandGeo,
      leftArmGeo,
      leftHandPalmGeo,
      neckGeo,
      headGeo,
      noseGeo,
      leftBrowGeo,
      rightBrowGeo,
      leftEyeGeo,
      rightEyeGeo,
      lipGeo,
      earLeftGeo,
      earRightGeo,
      hairCapGeo,
      hairlineGeo,
      ushnishaGeo,
      flameGeo,
      nagaGeos,
      nagaSkullGeo,
      nagaSnoutGeo,
      nagaSnoutTipGeo,
      nagaJawGeo,
      nagaMouthInnerGeo,
      nagaFangGeo,
      nagaNoseCurlGeo,
      nagaEyeGeo,
      nagaCrownBaseGeo,
      nagaHeadCrestGeo,
      nagaBrowHornLeftGeo,
      nagaBrowHornRightGeo,
      nagaCheekFinLeftGeo,
      nagaCheekFinRightGeo,
      lampHousingGeo,
      lampLensGeo,
      emeraldNagaMat,
      plinthStoneMat,
      buddhaGoldMat,
      hoodGoldRibMat,
      antiqueGoldTrimMat,
      nagaMouthMat,
      pearlWhiteMat,
      lipTintMat,
      facialLineMat,
      hairGoldMat,
      flameMat,
      nagaEyeMat,
      lampBodyMat,
      lampLensMat,
    };
  }, []);

  useEffect(() => {
    const isNight = timeOfDay === 'night';
    const isSunset = timeOfDay === 'sunset';
    resources.flameMat.emissiveIntensity = isNight ? 1.35 : isSunset ? 0.85 : 0.35;
    resources.nagaEyeMat.emissiveIntensity = isNight ? 1.25 : isSunset ? 0.78 : 0.30;
    resources.lampLensMat.emissiveIntensity = isNight ? 1.85 : isSunset ? 1.25 : 0.12;
  }, [timeOfDay, resources]);

  useEffect(() => {
    return () => {
      resources.geometries.forEach((g) => g.dispose());
      resources.materials.forEach((m) => m.dispose());
      if (resources.scaleTex) {
        resources.scaleTex.map.dispose();
        resources.scaleTex.bumpMap.dispose();
        resources.scaleTex.roughnessMap.dispose();
      }
      if (resources.hoodRibTex) {
        resources.hoodRibTex.map.dispose();
        resources.hoodRibTex.bumpMap.dispose();
      }
      if (resources.hairBump) {
        resources.hairBump.dispose();
      }
    };
  }, [resources]);

  const uplightIntensity = timeOfDay === 'night' ? 18 : timeOfDay === 'sunset' ? 11 : 2.6;
  const uplightColor = timeOfDay === 'night' ? '#ffcf86' : timeOfDay === 'sunset' ? '#ffc475' : '#fff1d6';

  const uplightPositions: Array<[number, number, number]> = [
    [-2.05, 0, 2.38],
    [2.05, 0, 2.38],
    [-2.95, 0, 0.28],
    [2.95, 0, 0.28],
  ];

  return (
    <group name="phra-nak-prok-statue">
      {/* Grounded Lotus-Trimmed Plinth (y = 0..0.35) */}
      <group name="statue-plinth">
        <mesh geometry={resources.plinthLowerGeo} material={resources.plinthStoneMat} castShadow receiveShadow />
        <mesh geometry={resources.plinthGoldBandGeo} material={resources.antiqueGoldTrimMat} receiveShadow />
        <mesh geometry={resources.plinthTopCapGeo} material={resources.plinthStoneMat} receiveShadow />
      </group>

      {/* 3-Tier Coiled Naga Pedestal (ขนดพญานาค 3 ชั้น) */}
      <group name="naga-coils-pedestal">
        <group position={[0, 0.60, 0]}>
          <mesh geometry={resources.coil1Geo} material={resources.emeraldNagaMat} castShadow receiveShadow />
          <mesh geometry={resources.coil1TrimLow} material={resources.antiqueGoldTrimMat} />
          <mesh geometry={resources.coil1TrimHigh} material={resources.antiqueGoldTrimMat} />
        </group>

        <group position={[0, 1.12, 0]}>
          <mesh geometry={resources.coil2Geo} material={resources.emeraldNagaMat} castShadow receiveShadow />
          <mesh geometry={resources.coil2TrimLow} material={resources.antiqueGoldTrimMat} />
          <mesh geometry={resources.coil2TrimHigh} material={resources.antiqueGoldTrimMat} />
        </group>

        <group position={[0, 1.60, 0]}>
          <mesh geometry={resources.coil3Geo} material={resources.emeraldNagaMat} castShadow receiveShadow />
          <mesh geometry={resources.coil3TrimLow} material={resources.antiqueGoldTrimMat} />
          <mesh geometry={resources.coil3TrimHigh} material={resources.antiqueGoldTrimMat} />
        </group>

        <mesh geometry={resources.tailTipGeo} material={resources.emeraldNagaMat} castShadow receiveShadow />
        <mesh geometry={resources.seatCushionGeo} material={resources.plinthStoneMat} receiveShadow />
      </group>

      {/* Seated Buddha — ปางมารวิชัย (Subduing Mara) */}
      <group name="seated-buddha">
        <mesh geometry={resources.lapDrapeGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />
        <mesh geometry={resources.thighLeftGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />
        <mesh geometry={resources.thighRightGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />
        <mesh geometry={resources.frontRobeFlapGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />

        {/* Graceful sloping pearl-white torso & tight diagonal gold robe (จีวร) */}
        <mesh geometry={resources.torsoGeo} material={resources.pearlWhiteMat} castShadow receiveShadow />
        <mesh geometry={resources.robeGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />
        <mesh geometry={resources.robeHemGeo} material={resources.buddhaGoldMat} />

        {/* Conforming curved Sanghati sash over left chest & shoulder (+X) */}
        <mesh geometry={resources.sanghatiGeo} material={resources.buddhaGoldMat} castShadow />

        {/* Seamless rounded deltoid shoulder caps */}
        <mesh
          geometry={resources.shoulderCapGeo}
          material={resources.pearlWhiteMat}
          position={[-0.72, 4.16, 0.02]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={resources.shoulderCapGeo}
          material={resources.buddhaGoldMat}
          position={[0.72, 4.16, 0.02]}
          castShadow
          receiveShadow
        />

        {/* RIGHT ARM (-X, exposed pearl-white, rounded Subduing Mara gesture) */}
        <mesh geometry={resources.rightArmGeo} material={resources.pearlWhiteMat} castShadow receiveShadow />
        <mesh geometry={resources.rightHandGeo} material={resources.pearlWhiteMat} castShadow />

        {/* LEFT ARM (+X, gold draped sleeve, pearl-white palm-up hand on lap) */}
        <mesh geometry={resources.leftArmGeo} material={resources.buddhaGoldMat} castShadow receiveShadow />
        <mesh geometry={resources.leftHandPalmGeo} material={resources.pearlWhiteMat} castShadow />

        {/* Neck, serene oval Thai face & delicate features */}
        <mesh geometry={resources.neckGeo} material={resources.pearlWhiteMat} castShadow receiveShadow />
        <mesh geometry={resources.headGeo} material={resources.pearlWhiteMat} castShadow receiveShadow />
        <mesh geometry={resources.noseGeo} material={resources.pearlWhiteMat} />
        <mesh geometry={resources.leftBrowGeo} material={resources.facialLineMat} />
        <mesh geometry={resources.rightBrowGeo} material={resources.facialLineMat} />
        <mesh geometry={resources.leftEyeGeo} material={resources.facialLineMat} />
        <mesh geometry={resources.rightEyeGeo} material={resources.facialLineMat} />
        <mesh geometry={resources.lipGeo} material={resources.lipTintMat} />

        {/* Symmetrical elongated Thai earlobes */}
        <mesh geometry={resources.earLeftGeo} material={resources.pearlWhiteMat} castShadow />
        <mesh geometry={resources.earRightGeo} material={resources.pearlWhiteMat} castShadow />

        {/* Hair cap, gold hairline rim, ushnisha & glowing flame spire */}
        <mesh geometry={resources.hairCapGeo} material={resources.hairGoldMat} castShadow />
        <mesh geometry={resources.hairlineGeo} material={resources.buddhaGoldMat} />
        <mesh geometry={resources.ushnishaGeo} material={resources.hairGoldMat} castShadow />
        <mesh geometry={resources.flameGeo} material={resources.flameMat} castShadow />
      </group>

      {/* 7-Headed Royal Naga Hood Fan (พังพาน 7 เศียร) */}
      <group name="naga-seven-hoods">
        {resources.nagaGeos.map((item) => {
          const { spec } = item;
          const rad = THREE.MathUtils.degToRad(spec.angleDeg);
          return (
            <group key={spec.index} name={`naga-head-${spec.index}`}>
              {/* Muscular curved emerald neck + gold front throat stripe */}
              <mesh geometry={item.neckGeo} material={resources.emeraldNagaMat} castShadow receiveShadow />
              <mesh geometry={item.throatGeo} material={resources.antiqueGoldTrimMat} />

              {/* Flared Cobra Hood Assembly tilted gracefully outward in royal fan */}
              <group
                position={[spec.spreadX, spec.neckTopY - 0.14, spec.apexZ - 0.22]}
                rotation={[0.08, rad * 0.22, -rad * 0.68]}
              >
                {/* Ribbed burnished-gold inner hood w/ dark emerald rim gradient */}
                <mesh geometry={item.hoodInnerGeo} material={resources.hoodGoldRibMat} castShadow receiveShadow />
                {/* Deep emerald-obsidian convex outer back shell */}
                <mesh geometry={item.hoodOuterGeo} material={resources.emeraldNagaMat} castShadow receiveShadow />
                {/* Gilded dorsal spine ridge on outer back */}
                <mesh geometry={item.spineGeo} material={resources.antiqueGoldTrimMat} />

                {/* Hood side flare ear fins (กรรเจียก) */}
                <mesh
                  geometry={item.earLeftGeo}
                  material={resources.antiqueGoldTrimMat}
                  position={[spec.hoodW * 0.34, spec.hoodH * 0.44, 0.08 * spec.scale]}
                />
                <mesh
                  geometry={item.earRightGeo}
                  material={resources.antiqueGoldTrimMat}
                  position={[-spec.hoodW * 0.34, spec.hoodH * 0.44, 0.08 * spec.scale]}
                />

                {/* Gilded Thai Kanok Flame Spire Crest (หงอนพญานาค) */}
                <mesh
                  geometry={item.crestGeo}
                  material={resources.buddhaGoldMat}
                  position={[0, spec.hoodH * 0.88, 0.34 * spec.scale]}
                  rotation={[0.14, 0, 0]}
                  castShadow
                />

                {/* Proud forward-facing Sculpted Royal Thai Naga Head */}
                <group
                  position={[0, spec.hoodH * 0.56, 0.32 * spec.scale]}
                  scale={spec.scale * 0.96}
                  rotation={[0.16, 0, 0]}
                >
                  {/* Cranium & sculpted upper snout */}
                  <mesh geometry={resources.nagaSkullGeo} material={resources.emeraldNagaMat} castShadow />
                  <mesh
                    geometry={resources.nagaSnoutGeo}
                    material={resources.emeraldNagaMat}
                    position={[0, 0.01, 0.34]}
                    castShadow
                  />
                  <mesh
                    geometry={resources.nagaSnoutTipGeo}
                    material={resources.antiqueGoldTrimMat}
                    position={[0, 0.02, 0.60]}
                  />

                  {/* Upturned Thai Naga nose curl (จมูกงอน) */}
                  <mesh
                    geometry={resources.nagaNoseCurlGeo}
                    material={resources.buddhaGoldMat}
                    position={[0, 0.16, 0.56]}
                  />

                  {/* Parted royal jaw, inner mouth shadow & subtle fangs */}
                  <mesh
                    geometry={resources.nagaMouthInnerGeo}
                    material={resources.nagaMouthMat}
                    position={[0, -0.09, 0.28]}
                  />
                  <mesh
                    geometry={resources.nagaJawGeo}
                    material={resources.antiqueGoldTrimMat}
                    position={[0, -0.17, 0.32]}
                    rotation={[0.18, 0, 0]}
                  />
                  <mesh
                    geometry={resources.nagaFangGeo}
                    material={resources.pearlWhiteMat}
                    position={[0.11, -0.08, 0.48]}
                  />
                  <mesh
                    geometry={resources.nagaFangGeo}
                    material={resources.pearlWhiteMat}
                    position={[-0.11, -0.08, 0.48]}
                  />

                  {/* Piercing glowing amber-gold Naga eyes seated beneath brow ridges */}
                  <mesh
                    geometry={resources.nagaEyeGeo}
                    material={resources.nagaEyeMat}
                    position={[0.20, 0.10, 0.22]}
                  />
                  <mesh
                    geometry={resources.nagaEyeGeo}
                    material={resources.nagaEyeMat}
                    position={[-0.20, 0.10, 0.22]}
                  />

                  {/* Swept gold brow horns (คิ้วกนก) */}
                  <mesh
                    geometry={resources.nagaBrowHornLeftGeo}
                    material={resources.buddhaGoldMat}
                    position={[0.14, 0.16, 0.14]}
                    rotation={[0, -0.25, -0.15]}
                  />
                  <mesh
                    geometry={resources.nagaBrowHornRightGeo}
                    material={resources.buddhaGoldMat}
                    position={[-0.14, 0.16, 0.14]}
                    rotation={[0, 0.25, 0.15]}
                  />

                  {/* Ornate cheek flare fins framing the head cleanly */}
                  <mesh
                    geometry={resources.nagaCheekFinLeftGeo}
                    material={resources.antiqueGoldTrimMat}
                    position={[0.26, -0.02, 0.04]}
                    rotation={[0, -0.22, -0.08]}
                  />
                  <mesh
                    geometry={resources.nagaCheekFinRightGeo}
                    material={resources.antiqueGoldTrimMat}
                    position={[-0.26, -0.02, 0.04]}
                    rotation={[0, 0.22, 0.08]}
                  />

                  {/* Layered golden crown spire atop the Naga skull */}
                  <mesh
                    geometry={resources.nagaCrownBaseGeo}
                    material={resources.buddhaGoldMat}
                    position={[0, 0.24, 0.04]}
                  />
                  <mesh
                    geometry={resources.nagaHeadCrestGeo}
                    material={resources.buddhaGoldMat}
                    position={[0, 0.28, 0.06]}
                    rotation={[-0.10, 0, 0]}
                    castShadow
                  />
                </group>
              </group>
            </group>
          );
        })}
      </group>

      {/* 4 Warm Architectural Uplights around the pedestal base */}
      <group name="statue-uplights">
        {uplightPositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh geometry={resources.lampHousingGeo} material={resources.lampBodyMat} castShadow />
            <mesh
              geometry={resources.lampLensGeo}
              material={resources.lampLensMat}
              position={[0, 0.182, 0]}
            />
            <pointLight
              position={[0, 0.65, 0]}
              color={uplightColor}
              intensity={uplightIntensity}
              distance={idx < 2 ? 12 : 10}
              decay={1.8}
              castShadow={false}
            />
          </group>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared Architectural Uplights (used by both GLB and procedural statue)    */
/* -------------------------------------------------------------------------- */

const UPLIGHT_POSITIONS: Array<[number, number, number]> = [
  [-2.05, 0, 2.38],
  [2.05, 0, 2.38],
  [-2.95, 0, 0.28],
  [2.95, 0, 0.28],
];

function StatueUplights({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';
  const uplightIntensity = isNight ? 20 : isSunset ? 12 : 2.6;
  const uplightColor = isNight ? '#ffcf86' : isSunset ? '#ffc475' : '#fff1d6';
  const lensEmissive = isNight ? 1.85 : isSunset ? 1.25 : 0.12;

  return (
    <group name="statue-uplights-glb">
      {UPLIGHT_POSITIONS.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.115, 0.18, 12]} />
            <meshStandardMaterial color="#1f2422" metalness={0.68} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.182, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.078, 12]} />
            <meshStandardMaterial
              color="#fff5df"
              emissive="#ffcf78"
              emissiveIntensity={lensEmissive}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            position={[0, 0.65, 0]}
            color={uplightColor}
            intensity={uplightIntensity}
            distance={idx < 2 ? 13 : 11}
            decay={1.8}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Public Component (Blender GLB Primary + Procedural Fallback)              */
/* -------------------------------------------------------------------------- */

export function PhraNakProkStatue({
  timeOfDay,
  visible,
  glbUrl,
}: PhraNakProkStatueProps) {
  if (!visible) return null;

  const fallbackNode = <ProceduralPhraNakProk timeOfDay={timeOfDay} />;

  if (glbUrl) {
    return (
      <GLBErrorBoundary fallback={fallbackNode}>
        <Suspense fallback={fallbackNode}>
          <group name="phra-nak-prok-glb-wrapper">
            <GLBStatue url={glbUrl} />
            <StatueUplights timeOfDay={timeOfDay} />
          </group>
        </Suspense>
      </GLBErrorBoundary>
    );
  }

  return fallbackNode;
}

export default PhraNakProkStatue;
