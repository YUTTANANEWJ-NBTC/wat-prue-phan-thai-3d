import * as THREE from 'three';

export interface MaterialTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

let cachedPrecastConcrete: MaterialTextureSet | null = null;
let cachedFinishedDeck: MaterialTextureSet | null = null;
let cachedWaterNormal: THREE.CanvasTexture | null = null;
let cachedConcreteBeam: THREE.CanvasTexture | null = null;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function hash2D(ix: number, iy: number, periodX: number, periodY: number, seed: number): number {
  const x = ((ix % periodX) + periodX) % periodX;
  const y = ((iy % periodY) + periodY) % periodY;
  let n = x * 374761393 + y * 668265263 + seed * 1442695041;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function periodicNoise(
  u: number,
  v: number,
  freqX: number,
  freqY: number,
  seed: number
): number {
  const x = u * freqX;
  const y = v * freqY;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smoothstep(x - x0);
  const fy = smoothstep(y - y0);

  const a = hash2D(x0, y0, freqX, freqY, seed);
  const b = hash2D(x0 + 1, y0, freqX, freqY, seed);
  const c = hash2D(x0, y0 + 1, freqX, freqY, seed);
  const d = hash2D(x0 + 1, y0 + 1, freqX, freqY, seed);

  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}

function periodicFbm(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicNoise(u, v, fx, fy, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return norm > 0 ? sum / norm : 0.5;
}

function makeFallbackTexture(isColor: boolean): THREE.CanvasTexture {
  const data = new Uint8Array([180, 180, 180, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex as unknown as THREE.CanvasTexture;
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural texture.');
  }
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, isColor: boolean, anisotropy = 8): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/**
 * Rough lengthwise broom-raked Thai precast concrete plank textures (matching A1.jpg).
 */
export function getPrecastConcreteTextures(): MaterialTextureSet {
  if (typeof document === 'undefined') {
    return {
      map: makeFallbackTexture(true),
      roughnessMap: makeFallbackTexture(false),
      bumpMap: makeFallbackTexture(false),
    };
  }
  if (cachedPrecastConcrete) {
    return cachedPrecastConcrete;
  }

  const size = 512;
  const [colorCanvas, colorCtx] = createCanvas(size, size);
  const [roughCanvas, roughCtx] = createCanvas(size, size);
  const [bumpCanvas, bumpCtx] = createCanvas(size, size);

  const colorImg = colorCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      // Strong lengthwise broom streaks along V (plank axis)
      const broomCoarse = periodicFbm(u, v, 48, 3, 3, 101);
      const broomFine = periodicNoise(u, v, 192, 6, 202);
      const mottle = periodicFbm(u, v, 6, 6, 4, 303);
      const grain = periodicNoise(u, v, 128, 128, 404);

      // Subtle bevel edge darkening along plank sides (U near 0 / 1)
      const edgeDist = Math.min(u, 1 - u);
      const bevel = edgeDist < 0.025 ? edgeDist / 0.025 : 1.0;

      const streakHeight = broomCoarse * 0.52 + broomFine * 0.28 + mottle * 0.14 + grain * 0.06;

      // Warm Thai light-medium grey concrete matching A1.jpg
      const baseLum = (168 + (streakHeight - 0.5) * 62 + (mottle - 0.5) * 28) * (0.76 + 0.24 * bevel);
      const r = clampByte(baseLum + 5 + (mottle - 0.5) * 8);
      const g = clampByte(baseLum + 2 + (mottle - 0.5) * 4);
      const b = clampByte(baseLum - 5 - (mottle - 0.5) * 6);

      colorImg.data[idx] = r;
      colorImg.data[idx + 1] = g;
      colorImg.data[idx + 2] = b;
      colorImg.data[idx + 3] = 255;

      // Very matte rough surface with slight polish variation on ridges
      const roughVal = clampByte(205 + (1 - streakHeight) * 42 + (grain - 0.5) * 14);
      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;

      // Sharp bump streaks for raking sunlight
      const bumpVal = clampByte(streakHeight * 225 * (0.65 + 0.35 * bevel));
      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  // Add subtle trowel speckles & micro hairline pits
  const rand = createSeededRandom(7711);
  for (let i = 0; i < 650; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 0.6 + rand() * 1.4;
    const dark = rand() > 0.38;
    colorCtx.fillStyle = dark ? 'rgba(95,90,82,0.22)' : 'rgba(225,220,210,0.2)';
    colorCtx.beginPath();
    colorCtx.arc(px, py, rad, 0, Math.PI * 2);
    colorCtx.fill();
  }

  // Slight horizontal plank end-joint hints
  colorCtx.fillStyle = 'rgba(72,68,62,0.45)';
  colorCtx.fillRect(0, 0, size, 3);
  bumpCtx.fillStyle = 'rgba(40,40,40,0.7)';
  bumpCtx.fillRect(0, 0, size, 3);

  cachedPrecastConcrete = {
    map: configureTexture(colorCanvas, true),
    roughnessMap: configureTexture(roughCanvas, false),
    bumpMap: configureTexture(bumpCanvas, false),
  };

  return cachedPrecastConcrete;
}

function drawThaiCornerTile(
  ctx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
): void {
  // Warm terracotta/bronze base
  ctx.fillStyle = '#9a6842';
  ctx.fillRect(x, y, size, size);

  // Slight outer border
  ctx.strokeStyle = '#5c381f';
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

  // Ornate cream-gold 4-petal Thai lotus / diamond floral rosette
  const cx = x + size * 0.5;
  const cy = y + size * 0.5;
  const rOuter = size * 0.38;
  const rMid = size * 0.16;

  // Inner rotated square frame
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#d9b589';
  ctx.fillRect(-size * 0.25, -size * 0.25, size * 0.5, size * 0.5);
  ctx.fillStyle = '#8d5b38';
  ctx.fillRect(-size * 0.16, -size * 0.16, size * 0.32, size * 0.32);
  ctx.restore();

  // Four diagonal lotus petals
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#f3dfbe';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(rMid, -rOuter * 0.55, 0, -rOuter);
    ctx.quadraticCurveTo(-rMid, -rOuter * 0.55, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Small corner buds
    ctx.fillStyle = '#f0d4a8';
    ctx.beginPath();
    ctx.arc(rOuter * 0.72, -rOuter * 0.72, size * 0.075, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e6b86e';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f4425';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Semi-gloss ceramic tile roughness & subtle relief
  rCtx.fillStyle = 'rgb(76,76,76)';
  rCtx.fillRect(x, y, size, size);
  rCtx.strokeStyle = 'rgb(165,165,165)';
  rCtx.lineWidth = Math.max(1, size * 0.06);
  rCtx.strokeRect(x + 1, y + 1, size - 2, size - 2);

  bCtx.fillStyle = 'rgb(145,145,145)';
  bCtx.fillRect(x, y, size, size);
  bCtx.strokeStyle = 'rgb(60,60,60)';
  bCtx.lineWidth = Math.max(1, size * 0.06);
  bCtx.strokeRect(x + 1, y + 1, size - 2, size - 2);
  bCtx.fillStyle = 'rgb(205,205,205)';
  bCtx.beginPath();
  bCtx.arc(cx, cy, size * 0.24, 0, Math.PI * 2);
  bCtx.fill();
}

function fillTeakPlank(
  cData: ImageData,
  rData: ImageData,
  bData: ImageData,
  texSize: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  horizontal: boolean,
  seed: number,
  toneShift: number
): void {
  const xStart = Math.max(0, Math.floor(x0));
  const yStart = Math.max(0, Math.floor(y0));
  const xEnd = Math.min(texSize, Math.ceil(x0 + w));
  const yEnd = Math.min(texSize, Math.ceil(y0 + h));

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const lx = (x - x0) / Math.max(1, w);
      const ly = (y - y0) / Math.max(1, h);
      const u = horizontal ? lx : ly;
      const v = horizontal ? ly : lx;

      // Rich Thai teak wood grain running along plank length (u)
      const warp = periodicNoise(u, v, 3, 6, seed) * 0.14;
      const grainWave = Math.sin((v * 20 + warp * 9.5 + seed * 0.37) * Math.PI * 2) * 0.5 + 0.5;
      const fineFibers = periodicNoise(u, v, 6, 48, seed + 17);
      const plankShade = toneShift + (grainWave - 0.5) * 26 + (fineFibers - 0.5) * 18;

      // Dark plank seams along borders
      const edgePxX = Math.min(x - x0, x0 + w - 1 - x);
      const edgePxY = Math.min(y - y0, y0 + h - 1 - y);
      const edgeDist = Math.min(edgePxX, edgePxY);
      const seam = edgeDist < 1.5 ? 0.32 : edgeDist < 3.0 ? 0.72 : 1.0;

      // Warm honey-teak RGB matching A2.jpg
      const r = clampByte((166 + plankShade) * seam);
      const g = clampByte((108 + plankShade * 0.74) * seam);
      const b = clampByte((64 + plankShade * 0.48) * seam);

      const idx = (y * texSize + x) * 4;
      cData.data[idx] = r;
      cData.data[idx + 1] = g;
      cData.data[idx + 2] = b;
      cData.data[idx + 3] = 255;

      // Glossy varnished teak wood (reflects Naga silhouette warmly like A2.jpg)
      const roughVal = edgeDist < 2 ? 185 : clampByte(48 + (1 - grainWave) * 24 + (1 - fineFibers) * 16);
      rData.data[idx] = roughVal;
      rData.data[idx + 1] = roughVal;
      rData.data[idx + 2] = roughVal;
      rData.data[idx + 3] = 255;

      const bumpVal = edgeDist < 1.5 ? 38 : clampByte(138 + (grainWave - 0.5) * 32 + (fineFibers - 0.5) * 22);
      bData.data[idx] = bumpVal;
      bData.data[idx + 1] = bumpVal;
      bData.data[idx + 2] = bumpVal;
      bData.data[idx + 3] = 255;
    }
  }
}

/**
 * Finished Stage 3 bay deck texture matching A2.jpg:
 * warm glossy teak wood planks framing a cream-white marble square inlay panel
 * with ornate Thai floral corner tiles along the outer edges.
 */
export function getFinishedDeckTextures(): MaterialTextureSet {
  if (typeof document === 'undefined') {
    return {
      map: makeFallbackTexture(true),
      roughnessMap: makeFallbackTexture(false),
      bumpMap: makeFallbackTexture(false),
    };
  }
  if (cachedFinishedDeck) {
    return cachedFinishedDeck;
  }

  const size = 1024;
  const [colorCanvas, colorCtx] = createCanvas(size, size);
  const [roughCanvas, roughCtx] = createCanvas(size, size);
  const [bumpCanvas, bumpCtx] = createCanvas(size, size);

  const cData = colorCtx.createImageData(size, size);
  const rData = roughCtx.createImageData(size, size);
  const bData = bumpCtx.createImageData(size, size);

  const rand = createSeededRandom(2570);

  // Proportions matching one bay in A2.jpg
  const tileStripW = Math.round(size * 0.085); // Ornate floral tile strip on far left/right
  const sideWoodW = Math.round(size * 0.165); // 2 longitudinal teak planks flanking marble
  const topBandH = Math.round(size * 0.24); // Horizontal teak band across top of bay
  const botBandH = Math.round(size * 0.14); // Horizontal teak band across bottom of bay

  const marbleX = tileStripW + sideWoodW;
  const marbleY = topBandH;
  const marbleW = size - 2 * marbleX;
  const marbleH = size - topBandH - botBandH;

  // 1) Top & bottom transverse teak plank bands (horizontal)
  const topPlanks = 4;
  for (let i = 0; i < topPlanks; i++) {
    const py = (i * topBandH) / topPlanks;
    const ph = topBandH / topPlanks;
    fillTeakPlank(cData, rData, bData, size, 0, py, size, ph, true, 10 + i * 7, (rand() - 0.5) * 18);
  }
  const botPlanks = 2;
  for (let i = 0; i < botPlanks; i++) {
    const py = size - botBandH + (i * botBandH) / botPlanks;
    const ph = botBandH / botPlanks;
    fillTeakPlank(cData, rData, bData, size, 0, py, size, ph, true, 50 + i * 11, (rand() - 0.5) * 18);
  }

  // 2) Left & right longitudinal teak plank borders (2 planks each side)
  const sidePlanks = 2;
  for (let i = 0; i < sidePlanks; i++) {
    const pw = sideWoodW / sidePlanks;
    fillTeakPlank(
      cData,
      rData,
      bData,
      size,
      tileStripW + i * pw,
      marbleY,
      pw,
      marbleH,
      false,
      100 + i * 13,
      (rand() - 0.5) * 20
    );
    fillTeakPlank(
      cData,
      rData,
      bData,
      size,
      size - tileStripW - sideWoodW + i * pw,
      marbleY,
      pw,
      marbleH,
      false,
      140 + i * 19,
      (rand() - 0.5) * 20
    );
  }

  // 3) Glossy cream-white marble square inlay panel with subtle grey veining
  for (let y = marbleY; y < marbleY + marbleH; y++) {
    const lv = (y - marbleY) / marbleH;
    for (let x = marbleX; x < marbleX + marbleW; x++) {
      const lu = (x - marbleX) / marbleW;
      const idx = (y * size + x) * 4;

      const edgePx = Math.min(x - marbleX, marbleX + marbleW - 1 - x, y - marbleY, marbleY + marbleH - 1 - y);

      if (edgePx < 4) {
        // Dark bronze-wood inlay frame border
        cData.data[idx] = 92;
        cData.data[idx + 1] = 66;
        cData.data[idx + 2] = 46;
        cData.data[idx + 3] = 255;

        rData.data[idx] = 130;
        rData.data[idx + 1] = 130;
        rData.data[idx + 2] = 130;
        rData.data[idx + 3] = 255;

        bData.data[idx] = 75;
        bData.data[idx + 1] = 75;
        bData.data[idx + 2] = 75;
        bData.data[idx + 3] = 255;
        continue;
      }

      const fbm = periodicFbm(lu, lv, 4, 4, 4, 808);
      const veinField = Math.abs(Math.sin((lu * 2.4 + lv * 1.7 + fbm * 2.1) * Math.PI * 2));
      const vein = Math.pow(1 - veinField, 7.0);
      const cloud = periodicFbm(lu, lv, 3, 3, 3, 909);

      const baseR = 232 + (cloud - 0.5) * 18 - vein * 42;
      const baseG = 224 + (cloud - 0.5) * 16 - vein * 42;
      const baseB = 213 + (cloud - 0.5) * 15 - vein * 38;

      cData.data[idx] = clampByte(baseR);
      cData.data[idx + 1] = clampByte(baseG);
      cData.data[idx + 2] = clampByte(baseB);
      cData.data[idx + 3] = 255;

      // Mirror-polished marble (low roughness ~0.09-0.14 so Naga hood reflects crisply)
      const roughVal = clampByte(24 + vein * 14 + (1 - cloud) * 8);
      rData.data[idx] = roughVal;
      rData.data[idx + 1] = roughVal;
      rData.data[idx + 2] = roughVal;
      rData.data[idx + 3] = 255;

      const bumpVal = clampByte(150 - vein * 10);
      bData.data[idx] = bumpVal;
      bData.data[idx + 1] = bumpVal;
      bData.data[idx + 2] = bumpVal;
      bData.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(cData, 0, 0);
  roughCtx.putImageData(rData, 0, 0);
  bumpCtx.putImageData(bData, 0, 0);

  // 4) Ornate Thai floral corner tiles along both outer edges (and matching corners)
  const tileCountY = Math.max(4, Math.round(marbleH / tileStripW));
  const tileH = marbleH / tileCountY;
  for (let i = 0; i < tileCountY; i++) {
    const ty = marbleY + i * tileH;
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, 0, ty, tileStripW);
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, size - tileStripW, ty, tileStripW);
  }
  // Fill subtle Thai corner tiles into top/bottom outer border edges for seamless continuity
  const cornerRowsTop = Math.round(topBandH / tileStripW);
  for (let i = 0; i < cornerRowsTop; i++) {
    const ty = i * (topBandH / cornerRowsTop);
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, 0, ty, tileStripW);
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, size - tileStripW, ty, tileStripW);
  }
  const cornerRowsBot = Math.round(botBandH / tileStripW);
  for (let i = 0; i < cornerRowsBot; i++) {
    const ty = size - botBandH + i * (botBandH / cornerRowsBot);
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, 0, ty, tileStripW);
    drawThaiCornerTile(colorCtx, roughCtx, bumpCtx, size - tileStripW, ty, tileStripW);
  }

  // Slight outer shadow seam at bay longitudinal transition
  colorCtx.fillStyle = 'rgba(65,42,24,0.45)';
  colorCtx.fillRect(0, 0, size, 3);
  colorCtx.fillRect(0, size - 3, size, 3);

  cachedFinishedDeck = {
    map: configureTexture(colorCanvas, true),
    roughnessMap: configureTexture(roughCanvas, false),
    bumpMap: configureTexture(bumpCanvas, false),
  };

  return cachedFinishedDeck;
}

/**
 * Seamless tangent-space normal map for calm pond water ripples.
 */
export function getWaterNormalTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return makeFallbackTexture(false);
  }
  if (cachedWaterNormal) {
    return cachedWaterNormal;
  }

  const size = 256;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Layered calm pond ripples (isotropic periodic waves + soft fbm)
      const w1 = Math.sin((u * 4 + v * 2) * Math.PI * 2) * 0.25;
      const w2 = Math.sin((u * 3 - v * 5) * Math.PI * 2) * 0.2;
      const w3 = periodicFbm(u, v, 8, 8, 3, 515) * 0.45;
      const w4 = periodicFbm(u, v, 16, 16, 2, 616) * 0.22;
      heightField[y * size + x] = w1 + w2 + w3 + w4;
    }
  }

  const [canvas, ctx] = createCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const strength = 2.4;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dX = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dY = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      img.data[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      img.data[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      img.data[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedWaterNormal = configureTexture(canvas, false, 4);
  return cachedWaterNormal;
}

/**
 * Weathered reinforced-concrete texture for bridge piers, beams, and pile caps.
 */
export function getConcreteBeamTexture(): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    return makeFallbackTexture(true);
  }
  if (cachedConcreteBeam) {
    return cachedConcreteBeam;
  }

  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const mottle = periodicFbm(u, v, 6, 6, 4, 321);
      const streaks = periodicFbm(u, v, 14, 3, 3, 654);
      const grain = periodicNoise(u, v, 64, 64, 987);

      // Subtle damp watermark darkening toward lower edge (v near 1)
      const damp = v > 0.68 ? 1 - ((v - 0.68) / 0.32) * 0.24 : 1.0;

      const lum = (154 + (mottle - 0.5) * 42 + (streaks - 0.5) * 24 + (grain - 0.5) * 16) * damp;
      img.data[idx] = clampByte(lum + 4);
      img.data[idx + 1] = clampByte(lum + 2 - (1 - damp) * 8);
      img.data[idx + 2] = clampByte(lum - 6 - (1 - damp) * 16);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);

  // Subtle formwork seam lines
  ctx.fillStyle = 'rgba(78,74,68,0.28)';
  ctx.fillRect(0, Math.floor(size * 0.5), size, 2);
  ctx.fillRect(Math.floor(size * 0.5), 0, 2, size);

  cachedConcreteBeam = configureTexture(canvas, true, 4);
  return cachedConcreteBeam;
}
