import api from './api';
import type { AgentInsights } from '../types';

export const getAgentInsights = async (userId: string): Promise<AgentInsights> => {
  const response = await api.get<AgentInsights>(`/api/agent-insights?user_id=${userId}`);
  return response.data;
};
