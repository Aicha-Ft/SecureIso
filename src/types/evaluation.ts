// src/types/evaluation.ts
export type EvaluationStatus = "pending" | "in_progress" | "validated" | "rejected";

export type EvidenceFile = {
  id: string;
  name: string;
  uri: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
};

export type EvaluationRequest = {
  id: string;
  companyId: string;
  companyName: string;
  sector: string;
  contactEmail: string;
  description: string;
  status: EvaluationStatus;
  createdAt: string;
  updatedAt: string;
  files: EvidenceFile[];
  // Rempli plus tard quand le rapport est prêt
  report?: EvaluationReport;
};

export type EvaluationReport = {
  summary: string;
  gaps: Gap[];
  recommendations: string[];
  score: number; // 0-100
};

export type Gap = {
  id: string;
  requirement: string;
  status: "covered" | "partial" | "not_documented";
  evidence?: { documentName: string; page: number };
};

export type CreateEvaluationPayload = {
  companyName: string;
  sector: string;
  contactEmail: string;
  description: string;
  files: EvidenceFile[];
};**+