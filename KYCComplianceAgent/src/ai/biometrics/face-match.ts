// Lightweight face matching using Blazeface crops and grayscale similarity
// Loads detector via CDN (see face-detector-robust) and compares cropped faces

import { ensureDetectorReady, estimateFaceBoxes } from './face-detector-robust';

function loadImage(dataUri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = dataUri;
  });
}

function cropToCanvas(img: HTMLImageElement, box: [number, number, number, number], size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  const [x, y, w, h] = box;
  ctx.drawImage(img, x, y, w, h, 0, 0, size, size);
  return c;
}

function grayscaleVector(c: HTMLCanvasElement): Float32Array {
  const ctx = c.getContext('2d')!;
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const v = new Float32Array(c.width * c.height);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const r = d[i], g = d[i+1], b = d[i+2];
    v[j] = (0.299*r + 0.587*g + 0.114*b) / 255;
  }
  // normalize
  let mean = 0; for (let k=0;k<v.length;k++) mean += v[k]; mean /= v.length;
  let std = 0; for (let k=0;k<v.length;k++) { const t=v[k]-mean; std += t*t; } std = Math.sqrt(std / v.length) || 1;
  for (let k=0;k<v.length;k++) v[k] = (v[k]-mean)/std;
  return v;
}

function cosineSim(a: Float32Array, b: Float32Array): number {
  let dot = 0, na = 0, nb = 0;
  for (let i=0;i<a.length;i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  const denom = Math.sqrt(na) * Math.sqrt(nb) || 1;
  const sim = dot / denom;
  return Math.max(0, Math.min(1, (sim+1)/2)); // map [-1,1] to [0,1]
}

export async function computeFaceMatchScore(selfieDataUri: string, idDataUri: string): Promise<{ score: number, source: 'real'|'heuristic', details?: string }> {
  if (typeof window === 'undefined') return { score: 0.6, source: 'heuristic' };
  try {
    const ready = await ensureDetectorReady();
    if (!ready) return { score: 0.6, source: 'heuristic', details: 'detector not ready' };
    const selfieImg = await loadImage(selfieDataUri);
    const idImg = await loadImage(idDataUri);
    const selfieBoxes = await estimateFaceBoxes(selfieImg);
    const idBoxes = await estimateFaceBoxes(idImg);
    if (!selfieBoxes || selfieBoxes.length < 1 || !idBoxes || idBoxes.length < 1) {
      return { score: 0.6, source: 'heuristic', details: 'no face boxes' };
    }
    const selfieCrop = cropToCanvas(selfieImg, selfieBoxes[0].box);
    const idCrop = cropToCanvas(idImg, idBoxes[0].box);
    const va = grayscaleVector(selfieCrop);
    const vb = grayscaleVector(idCrop);
    const sim = cosineSim(va, vb);
    // map similarity to match score with mild smoothing
    const score = Math.max(0.4, Math.min(0.98, 0.5 + (sim-0.5)*0.9));
    return { score, source: 'real' };
  } catch (e: any) {
    return { score: 0.6, source: 'heuristic', details: String(e?.message || e) };
  }
}