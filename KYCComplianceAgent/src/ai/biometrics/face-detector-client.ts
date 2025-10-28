// Lightweight client-side face counting using the Shape Detection API (FaceDetector)
// Falls back to undefined if not supported to avoid adding heavy dependencies.

export async function detectFacesCountFromDataUri(dataUri: string): Promise<number | undefined> {
  if (typeof window === 'undefined') return undefined;
  const FaceDetectorCtor: any = (window as any).FaceDetector;
  if (!FaceDetectorCtor) return undefined;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const load = new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (e) => reject(e);
    });
    img.src = dataUri;
    await load;
    const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 5 });
    const detections = await detector.detect(img);
    if (Array.isArray(detections)) return detections.length;
    return undefined;
  } catch {
    return undefined;
  }
}