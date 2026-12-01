import {
  PalettePreset,
  PoseTransform,
  RigNode,
  RigNodeId,
  SpriteProcessConfig,
} from '../types/mugen';

export interface ProcessedSpriteResult {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  width: number;
  height: number;
  palette256: Uint8Array; // 768 bytes (256 * RGB)
  autoDetectedBgHex: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
}

/**
 * Processes a raw HTMLImageElement into a clean, background-removed, cropped, pixel-quantized,
 * and outlined MUGEN base character sprite.
 */
export function processSourceToCleanSprite(
  img: HTMLImageElement,
  config: SpriteProcessConfig,
  manualMaskCanvas?: HTMLCanvasElement | null
): ProcessedSpriteResult {
  // Step 1: Draw source image at working resolution
  const maxWorkDim = 360;
  const scale = Math.min(1, maxWorkDim / Math.max(img.width || 1, img.height || 1));
  const workW = Math.max(32, Math.round((img.width || 200) * scale));
  const workH = Math.max(32, Math.round((img.height || 200) * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;

  if (config.flipHorizontal) {
    ctx.translate(workW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, workW, workH);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const imgData = ctx.getImageData(0, 0, workW, workH);
  const data = imgData.data;

  // Detect corner background color
  const corners = [
    0,
    (workW - 1) * 4,
    (workH - 1) * workW * 4,
    ((workH - 1) * workW + (workW - 1)) * 4,
  ];
  let sumR = 0,
    sumG = 0,
    sumB = 0,
    cornerCount = 0;
  for (const idx of corners) {
    if (data[idx + 3] > 20) {
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
      cornerCount++;
    }
  }
  const autoR = cornerCount > 0 ? Math.round(sumR / cornerCount) : 30;
  const autoG = cornerCount > 0 ? Math.round(sumG / cornerCount) : 41;
  const autoB = cornerCount > 0 ? Math.round(sumB / cornerCount) : 59;
  const autoDetectedBgHex = rgbToHex(autoR, autoG, autoB);

  const [keyR, keyG, keyB] = config.bgKeyColor ? hexToRgb(config.bgKeyColor) : [autoR, autoG, autoB];
  const thresh = (config.tolerance / 100) * 145;

  // Step 2: Background Removal
  if (config.removeBgMode === 'auto-flood' && config.tolerance > 0) {
    const visited = new Uint8Array(workW * workH);
    const queue = new Int32Array(workW * workH);
    let qHead = 0;
    let qTail = 0;

    const tryEnqueue = (x: number, y: number) => {
      if (x < 0 || x >= workW || y < 0 || y >= workH) return;
      const p = y * workW + x;
      if (visited[p]) return;
      const i = p * 4;
      if (data[i + 3] === 0) {
        visited[p] = 1;
        queue[qTail++] = p;
        return;
      }
      const dist = colorDistance(data[i], data[i + 1], data[i + 2], keyR, keyG, keyB);
      if (dist <= thresh) {
        visited[p] = 1;
        data[i + 3] = 0;
        queue[qTail++] = p;
      }
    };

    // Seed all 4 border edges
    for (let x = 0; x < workW; x++) {
      tryEnqueue(x, 0);
      tryEnqueue(x, workH - 1);
    }
    for (let y = 0; y < workH; y++) {
      tryEnqueue(0, y);
      tryEnqueue(workW - 1, y);
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % workW;
      const cy = (curr / workW) | 0;
      tryEnqueue(cx + 1, cy);
      tryEnqueue(cx - 1, cy);
      tryEnqueue(cx, cy + 1);
      tryEnqueue(cx, cy - 1);
    }
  } else if (config.removeBgMode === 'chroma-global' && config.tolerance > 0) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const dist = colorDistance(data[i], data[i + 1], data[i + 2], keyR, keyG, keyB);
      if (dist <= thresh) {
        data[i + 3] = 0;
      } else if (config.featherEdge > 0 && dist <= thresh + 14) {
        const ratio = (dist - thresh) / 14;
        data[i + 3] = Math.round(data[i + 3] * ratio);
      }
    }
  }

  // Apply manual eraser mask if present (red channel = erase, green channel = keep)
  if (manualMaskCanvas) {
    const mCtx = manualMaskCanvas.getContext('2d');
    if (mCtx) {
      const tempMask = document.createElement('canvas');
      tempMask.width = workW;
      tempMask.height = workH;
      const tmCtx = tempMask.getContext('2d')!;
      tmCtx.drawImage(manualMaskCanvas, 0, 0, workW, workH);
      const mData = tmCtx.getImageData(0, 0, workW, workH).data;
      for (let i = 0; i < data.length; i += 4) {
        if (mData[i + 3] > 50 && mData[i] > 180 && mData[i + 1] < 80) {
          data[i + 3] = 0; // Erased by user brush
        }
      }
    }
  }

  // Step 3: Feather / Clean stray 1px noise & adjust Brightness/Contrast/Saturation + Quantize
  const contrastFactor = (259 * (config.contrast + 255)) / (255 * (259 - config.contrast));
  const satBoost = 1 + config.saturation / 100;
  const brightOffset = config.brightness * 1.8;
  const levels =
    config.colorLimit === 16
      ? 4
      : config.colorLimit === 32
      ? 6
      : config.colorLimit === 64
      ? 8
      : 32;
  const step = 255 / (levels - 1);

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 45) {
      data[i + 3] = 0;
      continue;
    }
    data[i + 3] = 255; // Crisp MUGEN 1-bit transparency mask!

    let r = data[i] + brightOffset;
    let g = data[i + 1] + brightOffset;
    let b = data[i + 2] + brightOffset;

    // Contrast
    r = contrastFactor * (r - 128) + 128;
    g = contrastFactor * (g - 128) + 128;
    b = contrastFactor * (b - 128) + 128;

    // Saturation
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    r = lum + (r - lum) * satBoost;
    g = lum + (g - lum) * satBoost;
    b = lum + (b - lum) * satBoost;

    // Quantize
    r = Math.round(Math.max(0, Math.min(255, r)) / step) * step;
    g = Math.round(Math.max(0, Math.min(255, g)) / step) * step;
    b = Math.round(Math.max(0, Math.min(255, b)) / step) * step;

    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  ctx.putImageData(imgData, 0, 0);

  // Step 4: Find non-transparent bounding box for auto-crop
  let minX = workW,
    minY = workH,
    maxX = 0,
    maxY = 0;
  let hasPixels = false;

  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      const a = data[(y * workW + x) * 4 + 3];
      if (a > 0) {
        hasPixels = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!hasPixels || !config.autoCrop) {
    minX = 0;
    minY = 0;
    maxX = workW - 1;
    maxY = workH - 1;
  }

  const cropW = Math.max(16, maxX - minX + 1);
  const cropH = Math.max(16, maxY - minY + 1);

  // Step 5: Scale to target MUGEN sprite height & apply pixelation factor
  const finalH = config.targetHeight;
  const aspect = cropW / cropH;
  const finalW = Math.max(24, Math.round(finalH * aspect));

  const padX = 16;
  const padTop = 14;
  const padBottom = 4; // Feet sit right near bottom for (0,0) axis!
  const outW = finalW + padX * 2;
  const outH = finalH + padTop + padBottom;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true })!;
  outCtx.imageSmoothingEnabled = false;

  if (config.pixelScale > 1) {
    const lowW = Math.max(16, Math.round(finalW / config.pixelScale));
    const lowH = Math.max(16, Math.round(finalH / config.pixelScale));
    const lowCanvas = document.createElement('canvas');
    lowCanvas.width = lowW;
    lowCanvas.height = lowH;
    const lowCtx = lowCanvas.getContext('2d')!;
    lowCtx.imageSmoothingEnabled = false;
    lowCtx.drawImage(workCanvas, minX, minY, cropW, cropH, 0, 0, lowW, lowH);
    outCtx.drawImage(lowCanvas, 0, 0, lowW, lowH, padX, padTop, finalW, finalH);
  } else {
    outCtx.drawImage(workCanvas, minX, minY, cropW, cropH, padX, padTop, finalW, finalH);
  }

  // Step 6: Apply 1px Arcade Sprite Outline if enabled
  if (config.outlineMode !== 'none') {
    const outImgData = outCtx.getImageData(0, 0, outW, outH);
    const od = outImgData.data;
    const copy = new Uint8ClampedArray(od);

    let oR = 12,
      oG = 15,
      oB = 24;
    if (config.outlineMode === 'cyan-neon') {
      oR = 0;
      oG = 229;
      oB = 255;
    } else if (config.outlineMode === 'crimson-aura') {
      oR = 255;
      oG = 51;
      oB = 102;
    }

    for (let y = 1; y < outH - 1; y++) {
      for (let x = 1; x < outW - 1; x++) {
        const idx = (y * outW + x) * 4;
        if (copy[idx + 3] === 0) {
          // Check 4-connected neighbors
          const nUp = ((y - 1) * outW + x) * 4;
          const nDown = ((y + 1) * outW + x) * 4;
          const nLeft = (y * outW + (x - 1)) * 4;
          const nRight = (y * outW + (x + 1)) * 4;

          let neighborIdx = -1;
          if (copy[nUp + 3] > 128) neighborIdx = nUp;
          else if (copy[nDown + 3] > 128) neighborIdx = nDown;
          else if (copy[nLeft + 3] > 128) neighborIdx = nLeft;
          else if (copy[nRight + 3] > 128) neighborIdx = nRight;

          if (neighborIdx !== -1) {
            if (config.outlineMode === 'dark-adaptive') {
              od[idx] = Math.round(copy[neighborIdx] * 0.25);
              od[idx + 1] = Math.round(copy[neighborIdx + 1] * 0.25);
              od[idx + 2] = Math.round(copy[neighborIdx + 2] * 0.3);
            } else {
              od[idx] = oR;
              od[idx + 1] = oG;
              od[idx + 2] = oB;
            }
            od[idx + 3] = 255;
          }
        }
      }
    }
    outCtx.putImageData(outImgData, 0, 0);
  }

  // Extract 256-color palette for .ACT / .SFF export
  const finalPixels = outCtx.getImageData(0, 0, outW, outH).data;
  const palette256 = extract256Palette(finalPixels);

  return {
    canvas: outCanvas,
    dataUrl: outCanvas.toDataURL('image/png'),
    width: outW,
    height: outH,
    palette256,
    autoDetectedBgHex,
  };
}

/**
 * Extracts a 256-color RGB table (768 bytes) where Index 0 is the transparent color (0, 255, 0 or 255, 0, 255)
 * as required by MUGEN 8-bit indexed sprites.
 */
export function extract256Palette(rgbaData: Uint8ClampedArray): Uint8Array {
  const pal = new Uint8Array(768);
  // Color 0 = Transparent key color (Magenta 255, 0, 255)
  pal[0] = 255;
  pal[1] = 0;
  pal[2] = 255;

  const seen = new Map<number, [number, number, number]>();
  for (let i = 0; i < rgbaData.length; i += 4) {
    if (rgbaData[i + 3] < 128) continue;
    const r = rgbaData[i] & 0xf8;
    const g = rgbaData[i + 1] & 0xf8;
    const b = rgbaData[i + 2] & 0xf8;
    const key = (r << 16) | (g << 8) | b;
    if (!seen.has(key) && seen.size < 255) {
      seen.set(key, [rgbaData[i], rgbaData[i + 1], rgbaData[i + 2]]);
    }
  }

  let idx = 1;
  for (const [, [r, g, b]] of seen) {
    if (idx >= 256) break;
    pal[idx * 3] = r;
    pal[idx * 3 + 1] = g;
    pal[idx * 3 + 2] = b;
    idx++;
  }

  // Fill remaining slots with ramp
  while (idx < 256) {
    const v = idx;
    pal[idx * 3] = v;
    pal[idx * 3 + 1] = v;
    pal[idx * 3 + 2] = v;
    idx++;
  }

  return pal;
}

/**
 * Automatically detects the character silhouette from the processed sprite canvas
 * and places the 9 skeleton rigging pins onto the head, neck, torso, hands, and feet.
 */
export function autoFitRigToSprite(spriteCanvas: HTMLCanvasElement, currentNodes: RigNode[]): RigNode[] {
  const w = spriteCanvas.width;
  const h = spriteCanvas.height;
  const ctx = spriteCanvas.getContext('2d')!;
  const data = ctx.getImageData(0, 0, w, h).data;

  const getRowBounds = (yStartNorm: number, yEndNorm: number) => {
    const y0 = Math.max(0, Math.floor(yStartNorm * h));
    const y1 = Math.min(h - 1, Math.ceil(yEndNorm * h));
    let minX = w,
      maxX = 0,
      sumX = 0,
      sumY = 0,
      count = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 100) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          sumX += x;
          sumY += y;
          count++;
        }
      }
    }
    if (count === 0) {
      return {
        minX: 0.3,
        maxX: 0.7,
        avgX: 0.5,
        avgY: (yStartNorm + yEndNorm) / 2,
      };
    }
    return {
      minX: minX / w,
      maxX: maxX / w,
      avgX: sumX / count / w,
      avgY: sumY / count / h,
    };
  };

  const headB = getRowBounds(0.04, 0.22);
  const neckB = getRowBounds(0.22, 0.34);
  const armB = getRowBounds(0.28, 0.52);
  const pelvisB = getRowBounds(0.46, 0.62);
  const feetB = getRowBounds(0.78, 0.98);

  const updates: Record<RigNodeId, { x: number; y: number }> = {
    head: { x: headB.avgX, y: Math.max(0.1, Math.min(0.22, headB.avgY)) },
    neck: { x: neckB.avgX, y: 0.28 },
    pelvis: { x: pelvisB.avgX, y: 0.54 },
    shoulderL: { x: Math.min(0.82, neckB.avgX + (neckB.maxX - neckB.minX) * 0.28), y: 0.30 },
    handL: { x: Math.min(0.92, armB.maxX - 0.04), y: 0.36 },
    shoulderR: { x: Math.max(0.18, neckB.avgX - (neckB.maxX - neckB.minX) * 0.28), y: 0.30 },
    handR: { x: Math.max(0.08, armB.minX + 0.05), y: 0.41 },
    footL: { x: Math.min(0.88, feetB.maxX - 0.08), y: 0.91 },
    footR: { x: Math.max(0.12, feetB.minX + 0.08), y: 0.91 },
  };

  return currentNodes.map((node) => ({
    ...node,
    x: Number(updates[node.id].x.toFixed(3)),
    y: Number(updates[node.id].y.toFixed(3)),
  }));
}

/**
 * Applies a MUGEN .ACT Palette Preset tint/hue shift to a canvas in-place.
 */
export function applyPaletteToCanvas(canvas: HTMLCanvasElement, preset: PalettePreset): void {
  if (!preset || preset.id === 1) return;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;

  const rad = (preset.hueShift * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const [tR, tG, tB] = preset.tintRgb;
  const mix = preset.tintMix;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 40) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    // Preserve dark outlines
    if (r < 28 && g < 28 && b < 35) continue;

    // Hue rotation matrix
    const nr =
      r * (0.299 + 0.701 * cosA + 0.168 * sinA) +
      g * (0.587 - 0.587 * cosA + 0.33 * sinA) +
      b * (0.114 - 0.114 * cosA - 0.497 * sinA);
    const ng =
      r * (0.299 - 0.299 * cosA - 0.328 * sinA) +
      g * (0.587 + 0.413 * cosA + 0.035 * sinA) +
      b * (0.114 - 0.114 * cosA + 0.292 * sinA);
    const nb =
      r * (0.299 - 0.3 * cosA + 1.25 * sinA) +
      g * (0.587 - 0.588 * cosA - 1.05 * sinA) +
      b * (0.114 + 0.886 * cosA - 0.203 * sinA);

    d[i] = Math.min(255, Math.max(0, (nr * (1 - mix) + tR * mix) * preset.valMult));
    d[i + 1] = Math.min(255, Math.max(0, (ng * (1 - mix) + tG * mix) * preset.valMult));
    d[i + 2] = Math.min(255, Math.max(0, (nb * (1 - mix) + tB * mix) * preset.valMult));
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Generates an animated MUGEN frame canvas from the SINGLE cleaned character sprite
 * using our 2D Skeleton Cutout & Mesh Articulation Engine + Arcade VFX renderer.
 */
export function renderAnimatedMugenFrame(
  baseSprite: HTMLCanvasElement,
  rigNodes: RigNode[],
  pose: PoseTransform,
  palettePreset?: PalettePreset
): { canvas: HTMLCanvasElement; axisX: number; axisY: number } {
  const sw = baseSprite.width;
  const sh = baseSprite.height;

  // Extra margin around canvas so punches, high kicks, jumps, and Ki waves never clip!
  const padX = Math.round(sw * 0.85);
  const padTop = Math.round(sh * 0.35);
  const padBottom = Math.round(sh * 0.15);

  const cw = sw + padX * 2;
  const ch = sh + padTop + padBottom;

  // The MUGEN (0,0) Ground Origin Axis on this frame canvas:
  const axisX = Math.round(cw / 2);
  const axisY = ch - padBottom - 4;

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const getNode = (id: RigNodeId) => rigNodes.find((n) => n.id === id) || { x: 0.5, y: 0.5 };
  const head = getNode('head');
  const neck = getNode('neck');
  const pelvis = getNode('pelvis');
  const shL = getNode('shoulderL');
  const shR = getNode('shoulderR');

  // Helper to clip a polygon region from baseSprite and draw it with pivot rotation/scale
  const drawArticulatedPart = (
    clipNormalizedPoly: Array<[number, number]>,
    pivotNorm: { x: number; y: number },
    angleDeg: number,
    scaleX: number,
    scaleY: number,
    translateX: number,
    translateY: number
  ) => {
    const partCanvas = document.createElement('canvas');
    partCanvas.width = sw;
    partCanvas.height = sh;
    const pCtx = partCanvas.getContext('2d')!;
    pCtx.imageSmoothingEnabled = false;

    pCtx.beginPath();
    clipNormalizedPoly.forEach(([nx, ny], idx) => {
      if (idx === 0) pCtx.moveTo(nx * sw, ny * sh);
      else pCtx.lineTo(nx * sw, ny * sh);
    });
    pCtx.closePath();
    pCtx.clip();
    pCtx.drawImage(baseSprite, 0, 0);

    const px = pivotNorm.x * sw;
    const py = pivotNorm.y * sh;

    ctx.save();
    ctx.translate(padX + px + translateX, padTop + py + translateY);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(partCanvas, -px, -py);
    ctx.restore();
  };

  // Global body squat/bob/lean transform around the feet/pelvis
  ctx.save();
  ctx.translate(axisX, axisY + pose.torsoBobY);
  ctx.scale(pose.squashX, pose.stretchY);
  ctx.translate(-axisX, -axisY);

  const hipSplitY = pelvis.y;
  const neckSplitY = (head.y + neck.y) * 0.52;
  const leanShiftX = Math.sin((pose.torsoLean * Math.PI) / 180) * 18;

  // 1. Rear Leg (Left half of lower body)
  drawArticulatedPart(
    [
      [0, hipSplitY - 0.04],
      [pelvis.x + 0.04, hipSplitY - 0.04],
      [pelvis.x + 0.02, 1.0],
      [0, 1.0],
    ],
    { x: pelvis.x - 0.08, y: hipSplitY },
    pose.rearLegAngle,
    1,
    1,
    leanShiftX * 0.25,
    0
  );

  // 2.Rear Arm (Upper-left rear guard region)
  drawArticulatedPart(
    [
      [0, neckSplitY],
      [shR.x + 0.06, neckSplitY],
      [shR.x + 0.04, hipSplitY + 0.04],
      [0, hipSplitY + 0.04],
    ],
    shR,
    pose.rearArmAngle,
    pose.rearArmStretch,
    1,
    leanShiftX * 0.7,
    0
  );

  // 3. Lead Leg (Right/Forward half of lower body - kicks & strides)
  drawArticulatedPart(
    [
      [pelvis.x - 0.04, hipSplitY - 0.05],
      [1.0, hipSplitY - 0.05],
      [1.0, 1.0],
      [pelvis.x - 0.02, 1.0],
    ],
    { x: pelvis.x + 0.06, y: hipSplitY },
    pose.leadLegAngle,
    1 + Math.abs(pose.leadLegAngle) * 0.0025,
    1,
    leanShiftX * 0.35,
    pose.leadLegLiftY
  );

  // 4. Core Torso (Chest, Gi, Belt, Pelvis)
  drawArticulatedPart(
    [
      [0.14, neckSplitY - 0.03],
      [0.82, neckSplitY - 0.03],
      [0.84, hipSplitY + 0.08],
      [0.14, hipSplitY + 0.08],
    ],
    pelvis,
    pose.torsoLean,
    1,
    1,
    0,
    0
  );

  // 5. Head & Hair Region
  drawArticulatedPart(
    [
      [0, 0],
      [1.0, 0],
      [1.0, neckSplitY + 0.04],
      [0, neckSplitY + 0.04],
    ],
    neck,
    pose.torsoLean * 0.85 + pose.headTilt,
    1,
    1,
    leanShiftX * 0.9,
    0
  );

  // 6. Lead Arm / Punch / Weapon Region (Right side of upper body)
  drawArticulatedPart(
    [
      [shL.x - 0.06, neckSplitY - 0.02],
      [1.0, neckSplitY - 0.02],
      [1.0, hipSplitY + 0.06],
      [shL.x - 0.04, hipSplitY + 0.06],
    ],
    shL,
    pose.leadArmAngle + pose.torsoLean * 0.5,
    pose.leadArmStretch,
    1,
    leanShiftX,
    0
  );

  ctx.restore();

  // Apply .ACT Palette Preset before drawing arcade VFX so VFX stays vibrant or matches
  if (palettePreset && palettePreset.id !== 1) {
    applyPaletteToCanvas(out, palettePreset);
  }

  // 7. Render Arcade Pixel-Art Combat VFX Overlays (Smears, Ki Blasts, Hit Sparks)
  if (pose.vfxType !== 'none') {
    drawArcadeCombatVfx(ctx, axisX, axisY, sh, pose);
  }

  return { canvas: out, axisX, axisY };
}

function drawArcadeCombatVfx(
  ctx: CanvasRenderingContext2D,
  axisX: number,
  axisY: number,
  spriteH: number,
  pose: PoseTransform
) {
  ctx.save();
  const primary = pose.vfxColor || '#00E5FF';

  if (pose.vfxType === 'punch-smear') {
    // High-speed pixel-art jab smear & impact star at fist height
    const fistX = axisX + spriteH * 0.42;
    const fistY = axisY - spriteH * 0.64;

    ctx.fillStyle = primary;
    ctx.globalAlpha = 0.85;
    // Speed lines
    ctx.fillRect(fistX - 48, fistY - 10, 52, 5);
    ctx.fillRect(fistX - 36, fistY + 6, 42, 4);
    ctx.fillRect(fistX - 28, fistY - 2, 46, 8);

    // Impact burst star
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(fistX + 24, fistY);
    ctx.lineTo(fistX + 6, fistY - 6);
    ctx.lineTo(fistX + 12, fistY - 22);
    ctx.lineTo(fistX - 2, fistY - 8);
    ctx.lineTo(fistX - 14, fistY - 14);
    ctx.lineTo(fistX - 4, fistY + 2);
    ctx.lineTo(fistX + 8, fistY + 20);
    ctx.lineTo(fistX + 6, fistY + 6);
    ctx.closePath();
    ctx.fill();
  } else if (pose.vfxType === 'kick-arc') {
    // Crescent slash arc for roundhouse / sweep kick
    const isLow = pose.torsoBobY > 15;
    const arcY = isLow ? axisY - spriteH * 0.18 : axisY - spriteH * 0.56;
    const arcX = axisX + spriteH * 0.15;

    ctx.strokeStyle = primary;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(arcX, arcY, spriteH * 0.36, -0.65, 0.75);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(arcX + 4, arcY, spriteH * 0.36, -0.5, 0.55);
    ctx.stroke();
  } else if (pose.vfxType === 'ki-charge') {
    // Swirling energy aura at hands & ground ring
    const chargeX = axisX - spriteH * 0.12;
    const chargeY = axisY - spriteH * 0.55;

    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(chargeX, chargeY, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(chargeX, chargeY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Ground energy ring
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(axisX, axisY - 2, 46, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pose.vfxType === 'ki-wave') {
    // Full Hadouken / Energy Wave blast in front of hands
    const waveX = axisX + spriteH * 0.52;
    const waveY = axisY - spriteH * 0.58;

    // Outer plasma trail
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(axisX + 18, waveY - 16);
    ctx.lineTo(waveX + 12, waveY - 30);
    ctx.arc(waveX + 12, waveY, 30, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(axisX + 18, waveY + 16);
    ctx.closePath();
    ctx.fill();

    // Inner white-hot core
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(waveX + 14, waveY, 17, 0, Math.PI * 2);
    ctx.fill();

    // Pixelated energy sparks
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(waveX - 24, waveY - 28, 6, 6);
    ctx.fillRect(waveX - 12, waveY + 24, 8, 6);
    ctx.fillRect(waveX + 36, waveY - 18, 6, 6);
  } else if (pose.vfxType === 'hit-flash') {
    // Impact shock lines when taking damage
    const hitX = axisX - 8;
    const hitY = axisY - spriteH * 0.62;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.3;
      ctx.beginPath();
      ctx.moveTo(hitX + Math.cos(a) * 14, hitY + Math.sin(a) * 14);
      ctx.lineTo(hitX + Math.cos(a) * 32, hitY + Math.sin(a) * 32);
      ctx.stroke();
    }
  } else if (pose.vfxType === 'dust-dash') {
    // Jump / Dash ground dust puffs
    ctx.fillStyle = '#CBD5E1';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(axisX - 24, axisY - 6, 10, 0, Math.PI * 2);
    ctx.arc(axisX + 24, axisY - 6, 10, 0, Math.PI * 2);
    ctx.arc(axisX - 34, axisY - 12, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
