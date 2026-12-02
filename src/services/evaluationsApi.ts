// src/services/evaluationsApi.ts
import { api } from "./api";
import { mockEvaluations } from "./mockEvaluations";
import { CreateEvaluationPayload, EvaluationRequest } from "../types/evaluation";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== "false";

export const evaluationsApi = {
  list: async (): Promise<EvaluationRequest[]> => {
    if (USE_MOCK) return mockEvaluations.list();
    const { data } = await api.get("/evaluations");
    return data;
  },

  listAll: async (): Promise<EvaluationRequest[]> => {
    if (USE_MOCK) return mockEvaluations.listAll();
    const { data } = await api.get("/evaluations/all");
    return data;
  },

  getById: async (id: string): Promise<EvaluationRequest | null> => {
    if (USE_MOCK) return mockEvaluations.getById(id);
    const { data } = await api.get(`/evaluations/${id}`);
    return data;
  },

  create: async (payload: CreateEvaluationPayload): Promise<EvaluationRequest> => {
    if (USE_MOCK) return mockEvaluations.create(payload);
    const { data } = await api.post("/evaluations", payload);
    return data;
  },

  startAnalysis: async (id: string): Promise<EvaluationRequest> => {
    if (USE_MOCK) return mockEvaluations.startAnalysis(id);
    const { data } = await api.post(`/evaluations/${id}/analyze`);
    return data;
  },

  validate: async (id: string): Promise<EvaluationRequest> => {
    if (USE_MOCK) return mockEvaluations.validate(id);
    const { data } = await api.post(`/evaluations/${id}/validate`);
    return data;
  },

  requestMore: async (id: string, message: string): Promise<EvaluationRequest> => {
    if (USE_MOCK) return mockEvaluations.requestMore(id, message);
    const { data } = await api.post(`/evaluations/${id}/request-more`, { message });
    return data;
  },
};