// src/services/mockAdmin.ts
import { AdminStats, AdminUser, ISORequirement, TopCompany, RecentActivity } from "../types/admin";
import { MOCK_EVALUATIONS } from "./mockEvaluations";

export const MOCK_USERS: AdminUser[] = [
  { id: "1", name: "Jean Dupont", email: "company@test.com", role: "company", companyName: "TechMind Solutions", createdAt: "2026-10-01T10:00:00Z" },
  { id: "2", name: "Marie Curie", email: "evaluator@test.com", role: "evaluator", createdAt: "2026-10-05T09:00:00Z" },
  { id: "3", name: "Admin SecureISO", email: "admin@test.com", role: "admin", createdAt: "2026-09-01T08:00:00Z" },
  { id: "4", name: "Paul Martin", email: "paul.martin@test.com", role: "company", companyName: "DataForge Analytics", createdAt: "2026-11-10T14:00:00Z" },
  { id: "5", name: "Sophie Bernard", email: "sophie.b@test.com", role: "evaluator", createdAt: "2026-11-15T11:00:00Z" },
];

export const MOCK_ISO_REQUIREMENTS: ISORequirement[] = [
  { id: "A.5.1", code: "A.5.1", title: "Politiques de sécurité de l'information", category: "Gouvernance", description: "Une politique de sécurité de l'information doit être définie, approuvée par la direction, publiée et communiquée." },
  { id: "A.5.2", code: "A.5.2", title: "Rôles et responsabilités", category: "Gouvernance", description: "Les rôles et responsabilités en matière de sécurité de l'information doivent être définis et attribués." },
  { id: "A.5.7", code: "A.5.7", title: "Renseignement sur les menaces", category: "Gouvernance", description: "Les informations relatives aux menaces doivent être collectées et analysées." },
  { id: "A.6.1", code: "A.6.1", title: "Sélection des candidats", category: "Ressources Humaines", description: "Des vérifications des antécédents doivent être effectuées avant l'embauche." },
  { id: "A.6.3", code: "A.6.3", title: "Sensibilisation et formation", category: "Ressources Humaines", description: "Le personnel doit recevoir une formation régulière sur la sécurité de l'information." },
  { id: "A.8.1", code: "A.8.1", title: "Inventaire des actifs", category: "Actifs", description: "Un inventaire des actifs informationnels doit être maintenu et mis à jour." },
  { id: "A.8.2", code: "A.8.2", title: "Classification de l'information", category: "Actifs", description: "Les informations doivent être classifiées selon leur sensibilité." },
  { id: "A.8.7", code: "A.8.7", title: "Protection contre les codes malveillants", category: "Technique", description: "Des mesures de détection et de protection contre les malwares doivent être mises en place." },
  { id: "A.8.15", code: "A.8.15", title: "Journalisation", category: "Technique", description: "Les journaux d'événements doivent être produits, stockés et protégés." },
  { id: "A.8.24", code: "A.8.24", title: "Utilisation de la cryptographie", category: "Technique", description: "Des règles d'utilisation de la cryptographie doivent être définies." },
];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const mockAdmin = {
  getStats: async (): Promise<AdminStats> => {
    await delay(500);
    const byStatus = { pending: 0, in_progress: 0, validated: 0, rejected: 0 };
    let totalScore = 0;
    let scoreCount = 0;
    let totalProcessingDays = 0;
    let processingCount = 0;

    MOCK_EVALUATIONS.forEach((e) => {
      byStatus[e.status]++;

      if (e.report) {
        totalScore += e.report.score;
        scoreCount++;
      }

      // Calcul du délai de traitement (création → validation)
      if (e.status === "validated") {
        const created = new Date(e.createdAt).getTime();
        const updated = new Date(e.updatedAt).getTime();
        const days = (updated - created) / (1000 * 60 * 60 * 24);
        totalProcessingDays += days;
        processingCount++;
      }
    });

    // Utilisateurs par rôle
    const usersByRole = { company: 0, evaluator: 0, admin: 0 };
    MOCK_USERS.forEach((u) => {
      usersByRole[u.role]++;
    });

    // Activité récente (3 dernières demandes)
    const recentActivity: RecentActivity[] = [...MOCK_EVALUATIONS]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3)
      .map((e) => ({
        id: e.id,
        companyName: e.companyName,
        status: e.status,
        createdAt: e.createdAt,
      }));

    // Top entreprises par nombre de demandes
    const companyCount = new Map<string, number>();
    MOCK_EVALUATIONS.forEach((e) => {
      companyCount.set(e.companyName, (companyCount.get(e.companyName) || 0) + 1);
    });
    const topCompanies: TopCompany[] = Array.from(companyCount.entries())
      .map(([companyName, requestCount]) => ({ companyName, requestCount }))
      .sort((a, b) => b.requestCount - a.requestCount)
      .slice(0, 3);

    return {
      totalRequests: MOCK_EVALUATIONS.length,
      totalUsers: MOCK_USERS.length,
      requestsByStatus: byStatus,
      averageScore: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0,
      validationRate: MOCK_EVALUATIONS.length > 0
        ? Math.round((byStatus.validated / MOCK_EVALUATIONS.length) * 100)
        : 0,
      averageProcessingDays: processingCount > 0 ? Math.round(totalProcessingDays / processingCount) : 0,
      usersByRole,
      recentActivity,
      topCompanies,
    };
  },

  getUsers: async (): Promise<AdminUser[]> => {
    await delay(400);
    return [...MOCK_USERS];
  },

  getISORequirements: async (): Promise<ISORequirement[]> => {
    await delay(300);
    return [...MOCK_ISO_REQUIREMENTS];
  },
};