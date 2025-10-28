import type { UploadedFile, BiometricsAnalysisResult } from '@/lib/complyai-types';
import { computeFaceMatchScore } from './face-match';

// Minimal, dependency-free evaluator using heuristics on filenames and mimetypes.
// This is a placeholder to avoid pulling heavy ML libs. Replace later with real models.
export async function evaluateBiometrics(params: { selfieFile?: UploadedFile; idFile?: UploadedFile; }): Promise<BiometricsAnalysisResult> {
  const { selfieFile, idFile } = params;

  const selfieName = (selfieFile?.name || '').toLowerCase();
  const idName = (idFile?.name || '').toLowerCase();

  // Heuristic: if file name hints multi-face/collage
  const multiHints = ['group', 'two', 'double', 'collage', 'faces', 'couple'];
  const facesHint = typeof selfieFile?.metadata?.facesCount === 'number' ? selfieFile?.metadata?.facesCount : undefined;
  const facesCount = facesHint ?? (selfieName && multiHints.some(h => selfieName.includes(h)) ? 2 : 1);
  const facesSource = typeof facesHint === 'number' ? 'robust' : (selfieName && multiHints.some(h => selfieName.includes(h)) ? 'name-heuristic' : 'default');

  // Heuristic: deepfake/screen/suspect markers
  const deepfakeHints = ['deepfake', 'spoof', 'screen', 'monitor', 'placeholder'];
  const deepfakeConfidence = selfieName && deepfakeHints.some(h => selfieName.includes(h)) ? 0.8 : 0.2;

  // Heuristic: image quality – penalize tiny files and placeholders
  const sizeKb = (selfieFile?.size || 0) / 1024;
  let imageQualityScore = 0.8;
  if (sizeKb < 20) imageQualityScore = 0.5; // very small image
  if (selfieName.includes('placeholder')) imageQualityScore = 0.55;

  // Real face match if both data URIs available
  let faceMatchScore = 0.6;
  let faceMatchSource: 'real'|'heuristic' = 'heuristic';
  if (selfieFile?.dataUri && idFile?.dataUri) {
    try {
      const fm = await computeFaceMatchScore(selfieFile.dataUri, idFile.dataUri);
      faceMatchScore = fm.score;
      faceMatchSource = fm.source;
    } catch {
      // fallback below
    }
  }
  if (faceMatchSource === 'heuristic') {
    const tokens = ['john', 'doe', 'passport', 'id', 'card', 'sample'];
    const sharedToken = !!(selfieName && idName && tokens.some(t => selfieName.includes(t) && idName.includes(t)));
    faceMatchScore = sharedToken ? Math.max(faceMatchScore, 0.75) : Math.min(faceMatchScore, 0.6);
  }

  // Heuristic: liveness – penalize deepfake hints and low quality
  let livenessScore = 0.8;
  const motion = typeof selfieFile?.metadata?.livenessMotionScore === 'number' ? selfieFile?.metadata?.livenessMotionScore : undefined;
  const prompt = typeof selfieFile?.metadata?.livenessPromptScore === 'number' ? selfieFile?.metadata?.livenessPromptScore : undefined;
  if (typeof motion === 'number') {
    // boost liveness based on motion evidence (between frames)
    // simple mapping: 0.0→0.5, 0.3→0.7, 0.6→0.85, 0.9→0.95
    const mapped = Math.max(0.5, Math.min(0.95, 0.5 + motion * 0.5));
    livenessScore = Math.max(livenessScore, mapped);
  }
  if (typeof prompt === 'number') {
    const mappedPrompt = Math.max(0.55, Math.min(0.96, 0.55 + prompt * 0.4));
    livenessScore = Math.max(livenessScore, mappedPrompt);
  }
  if (deepfakeConfidence > 0.7) livenessScore = 0.4;
  if (imageQualityScore < 0.6) livenessScore = Math.min(livenessScore, 0.5);

  const reasoning = `Analysis: faces=${facesCount} (src=${facesSource}), deepfakeHints=${deepfakeConfidence>0.7}, quality=${imageQualityScore.toFixed(2)}, faceMatchSrc=${faceMatchSource}`;

  return {
    faceMatchScore,
    livenessScore,
    deepfakeConfidence,
    facesCount,
    imageQualityScore,
    reasoning,
  };
}