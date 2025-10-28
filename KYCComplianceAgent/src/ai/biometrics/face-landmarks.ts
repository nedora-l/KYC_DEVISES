// Face landmarks detection (MediaPipe FaceMesh via tfjs runtime)
// Provides blink detection using eye open ratio derived from landmarks.

let detector: any | null = null;

import { ensureTfReady } from './face-detector-robust';

export async function ensureLandmarksReady() {
  if (typeof window === 'undefined') return;
  await ensureTfReady();
  if (!detector) {
    const faceLandmarksDetection: any = await import('@tensorflow-models/face-landmarks-detection');
    const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
    detector = await faceLandmarksDetection.createDetector(model, {
      runtime: 'tfjs',
      refineLandmarks: false,
      maxFaces: 1,
    });
  }
}

function dist(a: any, b: any) {
  const dx = (a.x - b.x);
  const dy = (a.y - b.y);
  return Math.sqrt(dx*dx + dy*dy);
}

// Eye Aspect Ratio-like metric using eyelid and eye corners
export async function estimateEyeOpenScore(el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement): Promise<number | undefined> {
  if (typeof window === 'undefined') return undefined;
  try {
    await ensureLandmarksReady();
    const faces = await detector.estimateFaces(el);
    if (!Array.isArray(faces) || faces.length === 0) return undefined;
    const f = faces[0];
    const kp: any[] = f.keypoints || [];
    if (!kp || kp.length < 400) return undefined;
    // Indices for eyelids and corners
    const li = { up: 159, low: 145, outer: 33, inner: 133 };
    const ri = { up: 386, low: 374, outer: 362, inner: 263 };
    const lUp = kp[li.up];
    const lLow = kp[li.low];
    const rUp = kp[ri.up];
    const rLow = kp[ri.low];
    const lOut = kp[li.outer];
    const lIn = kp[li.inner];
    const rOut = kp[ri.outer];
    const rIn = kp[ri.inner];
    if (!lUp || !lLow || !rUp || !rLow || !lOut || !lIn || !rOut || !rIn) return undefined;
    const lVert = dist(lUp, lLow);
    const rVert = dist(rUp, rLow);
    const lHoriz = Math.max(1e-6, dist(lOut, lIn));
    const rHoriz = Math.max(1e-6, dist(rOut, rIn));
    const leftEAR = lVert / lHoriz;
    const rightEAR = rVert / rHoriz;
    const ear = (leftEAR + rightEAR) / 2; // larger when eyes open
    return ear;
  } catch {
    return undefined;
  }
}

export function isBlinkTransition(prev: number | undefined, curr: number | undefined, closedT: number, openT: number): boolean {
  if (prev === undefined || curr === undefined) return false;
  // Blink detected when we cross from closed to open between frames
  return prev < closedT && curr > openT;
}