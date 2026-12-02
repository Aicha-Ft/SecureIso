// src/services/mockEvaluations.ts
import {
  CreateEvaluationPayload,
  EvaluationRequest,
} from "../types/evaluation";

// Base de données en mémoire
export let MOCK_EVALUATIONS: EvaluationRequest[] = [
  {
    id: "eval-001",
    companyId: "1",
    companyName: "TechMind Solutions",
    sector: "Technologie",
    contactEmail: "contact@techmind.com",
    description: "Pré-évaluation initiale pour la certification ISO 27001.",
    status: "validated",
    createdAt: "2026-11-15T10:00:00Z",
    updatedAt: "2026-11-20T14:30:00Z",
    files: [
      { id: "f1", name: "politique_securite.pdf", uri: "mock://1", size: 245000, mimeType: "application/pdf", uploadedAt: "2026-11-15T10:05:00Z" },
      { id: "f2", name: "inventaire_actifs.pdf", uri: "mock://2", size: 512000, mimeType: "application/pdf", uploadedAt: "2026-11-15T10:06:00Z" },
    ],
    report: {
      summary: "L'entreprise démontre une bonne maturité sur la gouvernance, mais des lacunes subsistent sur la gestion des incidents.",
      score: 72,
      gaps: [
        { id: "g1", requirement: "A.5.1 Politiques de sécurité", status: "covered", evidence: { documentName: "politique_securite.pdf", page: 3 } },
        { id: "g2", requirement: "A.8.1 Inventaire des actifs", status: "partial", evidence: { documentName: "inventaire_actifs.pdf", page: 12 } },
        { id: "g3", requirement: "A.5.24 Gestion des incidents", status: "not_documented" },
      ],
      recommendations: [
        "Formaliser une procédure de gestion des incidents de sécurité.",
        "Mettre à jour l'inventaire des actifs tous les 6 mois.",
      ],
    },
  },
  {
    id: "eval-002",
    companyId: "2",
    companyName: "DataForge Analytics",
    sector: "Data & Analytics",
    contactEmail: "contact@dataforge.io",
    description: "Deuxième évaluation après mise à jour des procédures.",
    status: "in_progress",
    createdAt: "2026-11-28T09:00:00Z",
    updatedAt: "2026-12-01T11:00:00Z",
    files: [
      { id: "f3", name: "procedure_incidents.pdf", uri: "mock://3", size: 320000, mimeType: "application/pdf", uploadedAt: "2026-11-28T09:05:00Z" },
    ],
  },
  {
    id: "eval-003",
    companyId: "3",
    companyName: "GreenPulse Energy",
    sector: "Énergie",
    contactEmail: "contact@greenpulse.fr",
    description: "Nouvelle demande de pré-évaluation pour 2027.",
    status: "pending",
    createdAt: "2026-12-02T08:00:00Z",
    updatedAt: "2026-12-02T08:00:00Z",
    files: [],
  },
  {
    id: "eval-004",
    companyId: "4",
    companyName: "NeuroLink Health",
    sector: "Santé",
    contactEmail: "contact@neurolink.health",
    description: "Pré-évaluation pour un dispositif médical connecté.",
    status: "validated",
    createdAt: "2026-11-10T14:00:00Z",
    updatedAt: "2026-11-22T16:00:00Z",
    files: [
      { id: "f4", name: "dossier_conformite.pdf", uri: "mock://4", size: 890000, mimeType: "application/pdf", uploadedAt: "2026-11-10T14:05:00Z" },
    ],
    report: {
      summary: "Très bonne base documentaire. Les exigences liées à la protection des données de santé sont bien couvertes.",
      score: 85,
      gaps: [
        { id: "g4", requirement: "A.8.24 Cryptographie", status: "covered", evidence: { documentName: "dossier_conformite.pdf", page: 8 } },
        { id: "g5", requirement: "A.5.34 Vie privée", status: "covered", evidence: { documentName: "dossier_conformite.pdf", page: 15 } },
      ],
      recommendations: ["Continuer la surveillance des accès aux données sensibles."],
    },
  },
  {
    id: "eval-005",
    companyId: "5",
    companyName: "Vertex Logistics",
    sector: "Transport",
    contactEmail: "contact@vertex-logistics.com",
    description: "Demande refusée : documents insuffisants.",
    status: "rejected",
    createdAt: "2026-11-05T10:00:00Z",
    updatedAt: "2026-11-08T09:00:00Z",
    files: [],
  },
  {
    id: "eval-006",
    companyId: "6",
    companyName: "CloudSphere Systems",
    sector: "Cloud & Infrastructure",
    contactEmail: "contact@cloudsphere.dev",
    description: "Pré-évaluation pour un fournisseur de services cloud.",
    status: "pending",
    createdAt: "2026-12-01T16:00:00Z",
    updatedAt: "2026-12-01T16:00:00Z",
    files: [
      { id: "f5", name: "architecture_securisee.pdf", uri: "mock://5", size: 450000, mimeType: "application/pdf", uploadedAt: "2026-12-01T16:05:00Z" },
    ],
  },
];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const mockEvaluations = {
  list: async (): Promise<EvaluationRequest[]> => {
    await delay(600);
    return [...MOCK_EVALUATIONS];
  },

  listAll: async (): Promise<EvaluationRequest[]> => {
    await delay(600);
    return [...MOCK_EVALUATIONS];
  },

  getById: async (id: string): Promise<EvaluationRequest | null> => {
    await delay(400);
    return MOCK_EVALUATIONS.find((e) => e.id === id) ?? null;
  },

  create: async (payload: CreateEvaluationPayload): Promise<EvaluationRequest> => {
    await delay(800);
    const newEval: EvaluationRequest = {
      id: `eval-${Date.now()}`,
      companyId: "1",
      companyName: payload.companyName,
      sector: payload.sector,
      contactEmail: payload.contactEmail,
      description: payload.description,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      files: payload.files,
    };
    MOCK_EVALUATIONS = [newEval, ...MOCK_EVALUATIONS];
    return newEval;
  },

  startAnalysis: async (id: string): Promise<EvaluationRequest> => {
    await delay(1000);
    const index = MOCK_EVALUATIONS.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Demande introuvable.");
    
    MOCK_EVALUATIONS[index] = {
      ...MOCK_EVALUATIONS[index],
      status: "in_progress",
      updatedAt: new Date().toISOString(),
    };
    
    setTimeout(() => {
      const report = {
        summary: "Analyse terminée. L'entreprise présente une bonne base mais des améliorations sont nécessaires sur la gestion des accès.",
        score: 78,
        gaps: [
          { id: "g1", requirement: "A.5.1 Politiques de sécurité", status: "covered" as const, evidence: { documentName: "procedure_incidents.pdf", page: 2 } },
          { id: "g2", requirement: "A.8.1 Inventaire des actifs", status: "partial" as const },
          { id: "g3", requirement: "A.5.24 Gestion des incidents", status: "not_documented" as const },
        ],
        recommendations: [
          "Mettre en place un inventaire des actifs formalisé.",
          "Former le personnel à la gestion des incidents.",
        ],
      };
      
      const idx = MOCK_EVALUATIONS.findIndex((e) => e.id === id);
      if (idx !== -1) {
        MOCK_EVALUATIONS[idx] = {
          ...MOCK_EVALUATIONS[idx],
          status: "validated",
          report,
          updatedAt: new Date().toISOString(),
        };
      }
    }, 5000);

    return MOCK_EVALUATIONS[index];
  },

  validate: async (id: string): Promise<EvaluationRequest> => {
    await delay(600);
    const index = MOCK_EVALUATIONS.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Demande introuvable.");
    MOCK_EVALUATIONS[index] = {
      ...MOCK_EVALUATIONS[index],
      status: "validated",
      updatedAt: new Date().toISOString(),
    };
    return MOCK_EVALUATIONS[index];
  },

  requestMore: async (id: string, message: string): Promise<EvaluationRequest> => {
    await delay(600);
    const index = MOCK_EVALUATIONS.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Demande introuvable.");
    MOCK_EVALUATIONS[index] = {
      ...MOCK_EVALUATIONS[index],
      status: "rejected",
      description: `${MOCK_EVALUATIONS[index].description}\n\n[Compléments demandés] : ${message}`,
      updatedAt: new Date().toISOString(),
    };
    return MOCK_EVALUATIONS[index];
  },
};