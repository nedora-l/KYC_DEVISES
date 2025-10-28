
import type { DetermineKycCompletenessOutput } from '@/ai/flows/determine-kyc-completeness';
import type { FlagAmlRisksOutput } from '@/ai/flows/flag-aml-risks';
import type { SummarizeKycResultsOutput } from '@/ai/flows/summarize-kyc-results';

export interface UploadedFile {
  id: string;
  name: string;
  type: string; // e.g., 'application/pdf', 'image/jpeg', 'text/csv'
  size: number;
  dataUri: string; // Base64 encoded data URI
  uploadProgress?: number; // 0-100
  status?: 'pending' | 'uploading' | 'uploaded' | 'error' | 'validated' | 'invalid';
  errorMessage?: string;
  metadata?: {
    facesCount?: number; // optional hint from client-side detection
    livenessMotionScore?: number; // 0–1, motion between captured frames
    livenessPromptScore?: number; // 0–1, prompt/landmarks evidence (e.g., head turn)
    livenessFrames?: number; // number of frames captured for liveness
    category?: 'selfie' | 'id'; // explicit tagging from wizard steps
  };
}

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO string
  actor: string; // e.g., 'System', 'Admin User', 'AI Analyzer'
  action: string; // e.g., 'KYC Documents Uploaded', 'AML Risk Assessed', 'Comment Added', 'Case Approved'
  details?: string; // Optional details or comment
}

export interface CustomerApplication {
  id: string;
  customerName: string;
  createdAt: string; // ISO string
  status: 'New' | 'Processing' | 'PendingReview' | 'Approved' | 'Escalated' | 'Rejected' | 'Error';
  kycDocuments: UploadedFile[];
  transactionLogs: UploadedFile[];
  kycCompletenessResult?: DetermineKycCompletenessOutput;
  amlRiskResult?: FlagAmlRisksOutput;
  complianceSummary?: SummarizeKycResultsOutput;
  biometricsResult?: BiometricsAnalysisResult;
  auditTrail: AuditEntry[];
  lastUpdatedAt: string; // ISO string
  analysisError?: string;
  escalationInfo?: EscalationItem; // Optional escalation metadata
}

// Escalation data types
export type EscalationReason =
  | 'HIGH_RISK'
  | 'SELFIE_SUSPECT'
  | 'LOW_COMPOSITE'
  | 'RULE_TRIGGER'
  | 'FACE_MISMATCH'
  | 'LIVENESS_LOW'
  | 'DEEPFAKE_SUSPECT'
  | 'MULTIPLE_FACES'
  | 'LOW_QUALITY';

export interface EscalationItem {
  applicationId: string;
  customerName: string;
  reason: EscalationReason;
  details?: string;
  riskScore?: 'Low' | 'Medium' | 'High';
  priority: 'High' | 'Medium' | 'Low';
  createdAt: string; // ISO
  status: 'Pending' | 'Reviewed' | 'Resolved';
}

export type AdminDecisionType = 'Approve' | 'Reject' | 'RequestMoreInfo' | 'Escalate';

export interface AdminDecision {
  applicationId: string;
  decision: AdminDecisionType;
  comment?: string;
  actor: string;
  decidedAt: string; // ISO
}

// Biometrics metrics for selfie vs ID/passport
export interface BiometricsAnalysisResult {
  faceMatchScore: number; // 0–1
  livenessScore: number;  // 0–1
  deepfakeConfidence: number; // 0–1
  facesCount: number; // detected faces in selfie
  imageQualityScore: number; // 0–1
  reasoning?: string;
}
