// Robust face detection fallback using TensorFlow.js Blazeface via local ESM imports
// Tries native Shape Detection API first; if unavailable, loads tfjs backends and model via npm packages.

let tfReadyPromise: Promise<void> | null = null;
let blazefaceModel: any | null = null;

async function ensureTfBackend() {
  if (typeof window === 'undefined') return;
  if (!tfReadyPromise) {
    tfReadyPromise = (async () => {
      // Load tfjs modules via ESM imports (core + converter + backends)
      const tf: any = await import('@tensorflow/tfjs-core');
      await import('@tensorflow/tfjs-converter');
      await import('@tensorflow/tfjs-backend-webgl');
      // CPU fallback in case WebGL is blocked
      await import('@tensorflow/tfjs-backend-cpu');

      if (tf && tf.setBackend) {
        let ok = false;
        try { await tf.setBackend('webgl'); ok = true; } catch { ok = false; }
        if (!ok) {
          try { await tf.setBackend('cpu'); ok = true; } catch { ok = false; }
        }
      }
      if (tf && tf.ready) {
        await tf.ready();
      }
    })();
  }
  await tfReadyPromise;
}

async function ensureModelLoaded() {
  if (typeof window === 'undefined') return;
  await ensureTfBackend();
  if (!blazefaceModel) {
    const blazeface = await import('@tensorflow-models/blazeface');
    blazefaceModel = await blazeface.load();
  }
}

// Expose a readiness helper to preload on camera start
export async function ensureDetectorReady(): Promise<boolean> {
  try {
    await ensureModelLoaded();
    return !!blazefaceModel;
  } catch {
    return false;
  }
}

// Expose current TensorFlow backend name (webgl/cpu) for diagnostics
export async function getTfBackendName(): Promise<string | undefined> {
  try {
    const tf: any = await import('@tensorflow/tfjs-core');
    return typeof tf.getBackend === 'function' ? tf.getBackend() : undefined;
  } catch {
    return undefined;
  }
}

// Expose TF backend readiness for other models (e.g., landmarks)
export async function ensureTfReady(): Promise<void> {
  await ensureTfBackend();
}

export async function detectFacesCountFromElement(el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement): Promise<number | undefined> {
  if (typeof window === 'undefined') return undefined;
  // Try native Shape Detection API first
  const FaceDetectorCtor: any = (window as any).FaceDetector;
  if (FaceDetectorCtor) {
    try {
      const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 5 });
      const detections = await detector.detect(el as any);
      if (Array.isArray(detections)) return detections.length;
    } catch {
      // fall through to ML
    }
  }
  // Fallback to Blazeface
  try {
    await ensureModelLoaded();
    const result = await blazefaceModel.estimateFaces(el, false);
    if (Array.isArray(result)) return result.length;
    return undefined;
  } catch {
    // Last resort: no model – return 0 to reflect "no face" rather than undefined
    return 0;
  }
}

export async function detectFacesCountFromDataUriRobust(dataUri: string): Promise<number | undefined> {
  if (typeof window === 'undefined') return undefined;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const load = new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (e) => reject(e);
    });
    img.src = dataUri;
    await load;
    return await detectFacesCountFromElement(img);
  } catch {
    return undefined;
  }
}

// Return basic face boxes using Blazeface (fallback), each box as [x, y, width, height]
export async function estimateFaceBoxes(el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement): Promise<{ box: [number, number, number, number] }[] | undefined> {
  if (typeof window === 'undefined') return undefined;
  try {
    await ensureModelLoaded();
    const preds = await blazefaceModel.estimateFaces(el, false);
    if (Array.isArray(preds)) {
      return preds.map((p: any) => {
        const [x1, y1] = p.topLeft as [number, number];
        const [x2, y2] = p.bottomRight as [number, number];
        return { box: [x1, y1, Math.max(0, x2 - x1), Math.max(0, y2 - y1)] };
      });
    }
    return undefined;
  } catch {
    return undefined;
  }
}

// Utility: draw current video frame to canvas (for consistent dimensions)
export function drawVideoToCanvas(video: HTMLVideoElement, canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  if (!video || !canvas) return null;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0);
  return ctx;
}