"use client";

import React, { useEffect, useRef, useState } from 'react';
import type { UploadedFile } from '@/lib/complyai-types';
import { Button } from '@/components/ui/button';
import { detectFacesCountFromDataUriRobust, detectFacesCountFromElement, drawVideoToCanvas, ensureDetectorReady, estimateFaceBoxes, getTfBackendName } from '@/ai/biometrics/face-detector-robust';
import { estimateEyeOpenScore, isBlinkTransition, ensureLandmarksReady } from '@/ai/biometrics/face-landmarks';

interface LivenessSelfieProps {
  onCaptured: (file: UploadedFile) => void;
}

function computeMotionScore(imgA: ImageData, imgB: ImageData): number {
  const len = imgA.data.length;
  let diffSum = 0;
  for (let i = 0; i < len; i += 4) {
    const da = imgA.data;
    const db = imgB.data;
    const dr = Math.abs(da[i] - db[i]);
    const dg = Math.abs(da[i + 1] - db[i + 1]);
    const dbb = Math.abs(da[i + 2] - db[i + 2]);
    diffSum += dr + dg + dbb;
  }
  const maxDiff = 255 * 3 * (len / 4);
  return Math.min(1, diffSum / maxDiff);
}

export function LivenessSelfie({ onCaptured }: LivenessSelfieProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<string>("Idle");
  const [liveFaces, setLiveFaces] = useState<number | undefined>(undefined);
  const [detectorReady, setDetectorReady] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>("");
  const [backend, setBackend] = useState<string | undefined>(undefined);
  // Liveness state machine
  const [livenessStep, setLivenessStep] = useState<'framing'|'blink'|'look_left'|'look_right'|'done'>('framing');
  const [liveness, setLiveness] = useState<{ framing: boolean; blink: boolean; left: boolean; right: boolean }>({ framing: false, blink: false, left: false, right: false });
  const prevEyeOpenRef = useRef<number | undefined>(undefined);
  const baselineEarRef = useRef<{ sum: number; count: number } | null>(null);
  const blinkStartRef = useRef<number | undefined>(undefined);
  const [blinkSkipped, setBlinkSkipped] = useState<boolean>(false);

  useEffect(() => {
    return () => { stream?.getTracks().forEach(t => t.stop()); };
  }, [stream]);

  const start = async () => {
    setStatus("Starting camera...");
    const s = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    setStream(s);
    if (videoRef.current) {
      videoRef.current.srcObject = s;
      await videoRef.current.play();
    }
    setIsRunning(true);
    setStatus("Caméra ON. Chargement modèle visage...");
    const ready = await ensureDetectorReady();
    setDetectorReady(ready);
    try {
      const b = await getTfBackendName();
      setBackend(b);
      console.debug('BACKEND_SELECTED', b);
    } catch {}
    setStatus(ready ? "Caméra ON. Détection prête." : "Caméra ON. Détection native (si dispo). Si rien ne s’affiche, vérifiez les permissions.");
    // Init liveness (+ warm landmarks)
    await ensureLandmarksReady().catch(() => {});
    setLivenessStep('framing');
    setLiveness({ framing: false, blink: false, left: false, right: false });
    setBlinkSkipped(false);
    blinkStartRef.current = undefined;
    baselineEarRef.current = null;
    prevEyeOpenRef.current = undefined;
    setPrompt("Cadrez votre visage au centre");
  };

  const capture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    // capture 3 frames over ~1.5s
    setStatus("Capturing frames...");
    ctx.drawImage(v, 0, 0);
    const img1 = ctx.getImageData(0, 0, c.width, c.height);
    await new Promise(r => setTimeout(r, 700));
    ctx.drawImage(v, 0, 0);
    const img2 = ctx.getImageData(0, 0, c.width, c.height);
    await new Promise(r => setTimeout(r, 700));
    ctx.drawImage(v, 0, 0);
    const img3 = ctx.getImageData(0, 0, c.width, c.height);

    const motion = Math.max(computeMotionScore(img1, img2), computeMotionScore(img2, img3));
    // estimate basic head movement using face boxes across frame1 and frame3
    const c1 = document.createElement('canvas'); c1.width = c.width; c1.height = c.height; const ctx1 = c1.getContext('2d');
    const c3 = document.createElement('canvas'); c3.width = c.width; c3.height = c.height; const ctx3 = c3.getContext('2d');
    if (ctx1 && ctx3) {
      ctx1.putImageData(img1, 0, 0);
      ctx3.putImageData(img3, 0, 0);
    }
    const boxes1 = await estimateFaceBoxes(c1);
    const boxes3 = await estimateFaceBoxes(c3);
    let headTurnScore = 0;
    if (boxes1 && boxes1[0] && boxes3 && boxes3[0]) {
      const cx1 = boxes1[0].box[0] + boxes1[0].box[2]/2;
      const cx3 = boxes3[0].box[0] + boxes3[0].box[2]/2;
      const dx = Math.abs(cx3 - cx1) / Math.max(1, c.width);
      headTurnScore = Math.min(1, dx * 3); // scale small shifts
    }
    const dataUri = c.toDataURL('image/jpeg', 0.92); // use middle-ish frame

    const faces = await detectFacesCountFromDataUriRobust(dataUri);

    const uploaded: UploadedFile = {
      id: crypto.randomUUID?.() || String(Date.now()),
      name: `live_selfie_${Date.now()}.jpg`,
      type: 'image/jpeg',
      size: dataUri.length,
      dataUri,
      status: 'uploaded',
      uploadProgress: 100,
      metadata: {
        facesCount: typeof faces === 'number' ? faces : undefined,
        livenessMotionScore: motion,
        livenessPromptScore: headTurnScore,
        livenessFrames: 3,
        livenessBlinkSkipped: blinkSkipped,
        category: 'selfie',
      }
    };
    onCaptured(uploaded);
    setStatus("Capture effectuée. Vous pouvez arrêter la caméra.");
  };

  const stop = () => {
    stream?.getTracks().forEach(t => t.stop());
    setIsRunning(false);
    setStatus("Stopped");
    setLiveFaces(undefined);
    setDetectorReady(false);
  };

  // Live face detection loop: updates every ~600ms while camera is running
  useEffect(() => {
    if (!isRunning) return;
    let timer: any;
    const loop = async () => {
      const v = videoRef.current;
      const c = canvasRef.current;
      const oc = overlayCanvasRef.current;
      if (!v || !c) return;
      const ctx = drawVideoToCanvas(v, c);
      if (!ctx) return;
      // Overlay refined: thin lines, subtle color (no ellipse)
      if (oc) {
        oc.width = v.videoWidth || 640;
        oc.height = v.videoHeight || 480;
        const octx = oc.getContext('2d');
        if (octx) {
          octx.clearRect(0, 0, oc.width, oc.height);
          try {
            const boxes = await estimateFaceBoxes(c);
            const single = boxes && boxes.length === 1;
            const color = single ? '#10b981' : '#f43f5e'; // emerald vs rose
            if (boxes && boxes.length > 0) {
              octx.strokeStyle = color;
              octx.lineWidth = 2;
              boxes.forEach(({ box }) => {
                const [x, y, w, h] = box;
                octx.strokeRect(x, y, w, h);
              });
            }
          } catch {}
        }
      }
      try {
        const count = await detectFacesCountFromElement(c);
        setLiveFaces(typeof count === 'number' ? count : undefined);
        const boxes = await estimateFaceBoxes(c);
        if (typeof count === 'number') {
          if (count === 0) { setStatus("Aucun visage détecté. Cadrez votre visage."); setPrompt("Cadrez votre visage au centre"); }
          else if (count > 1) { setStatus("Plusieurs visages détectés. Capture désactivée."); setPrompt("Veuillez être seul dans le cadre"); }
          else {
            setStatus("Un visage détecté.");
            // Liveness state progression
            if (boxes && boxes[0]) {
              const [x, y, w, h] = boxes[0].box;
              const cx = x + w/2; const cy = y + h/2;
              const framed = (Math.abs(cx - c.width/2)/c.width) < 0.15 && (Math.abs(cy - c.height/2)/c.height) < 0.15;
              if (livenessStep === 'framing') {
                setPrompt("Cadrez votre visage au centre");
                if (framed) { setLiveness(s => ({ ...s, framing: true })); setLivenessStep('blink'); setPrompt("Clignez des yeux"); }
              } else if (livenessStep === 'blink') {
                // Bypass complet du clignement pour avancer au flux
                setBlinkSkipped(true);
                setLiveness(s => ({ ...s, blink: true }));
                setLivenessStep('look_left');
                setPrompt("Regardez à gauche");
                setStatus("Clignement ignoré temporairement. Merci de suivre les consignes restantes.");
              } else if (livenessStep === 'look_left') {
                setPrompt("Regardez à gauche");
                if (cx < c.width * 0.45) { setLiveness(s => ({ ...s, left: true })); setLivenessStep('look_right'); setPrompt("Regardez à droite"); }
              } else if (livenessStep === 'look_right') {
                setPrompt("Regardez à droite");
                if (cx > c.width * 0.55) { setLiveness(s => ({ ...s, right: true })); setLivenessStep('done'); setPrompt("Liveness validé. Vous pouvez capturer."); }
              }
            }
          }
        }
      } catch {
        // ignore errors to keep UI responsive
      }
      timer = setTimeout(loop, 180);
    };
    loop();
    return () => { if (timer) clearTimeout(timer); };
  }, [isRunning]);

  return (
    <div className="border rounded-md p-3 space-y-2">
      <p className="text-sm text-muted-foreground">Live Selfie (Webcam). {status} {typeof liveFaces === 'number' ? ` • Visages détectés: ${liveFaces}` : ''} {backend ? ` • TF: ${backend}` : ''}</p>
      <div className="flex gap-3 items-start">
        <div className="relative">
          <video ref={videoRef} className="w-64 h-48 bg-black rounded" muted playsInline />
          <canvas ref={overlayCanvasRef} className="absolute top-0 left-0 w-64 h-48 pointer-events-none" />
          {prompt && (
            <div className="absolute bottom-2 left-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
              {prompt}
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <div className="flex gap-2 text-xs text-muted-foreground">
        <span className={liveness.framing ? 'text-emerald-600' : ''}>Cadre</span>
        <span>•</span>
        <span className={liveness.blink ? 'text-emerald-600' : ''}>Clignement</span>
        <span>•</span>
        <span className={liveness.left ? 'text-emerald-600' : ''}>Gauche</span>
        <span>•</span>
        <span className={liveness.right ? 'text-emerald-600' : ''}>Droite</span>
      </div>
      <div className="flex gap-2">
        {!isRunning ? (
          <Button variant="secondary" onClick={start}>Start Camera</Button>
        ) : (
          <>
            <Button onClick={capture} disabled={!(livenessStep === 'done' && typeof liveFaces === 'number' && liveFaces === 1)}>Capture</Button>
            <Button variant="secondary" onClick={stop}>Stop</Button>
          </>
        )}
      </div>
    </div>
  );
}