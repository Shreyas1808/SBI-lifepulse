import api from './api';
import type { OrchestratorResponse } from '../types';

export const getRecommendations = async (userId: string): Promise<OrchestratorResponse> => {
  const response = await api.get<OrchestratorResponse>(`/api/recommendations?user_id=${userId}`);
  return response.data;
};
