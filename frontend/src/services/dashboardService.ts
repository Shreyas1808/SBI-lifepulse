import api from './api';
import type { DashboardSummary } from '../types';

export const getDashboardSummary = async (userId: string): Promise<DashboardSummary> => {
  const response = await api.get<DashboardSummary>(`/api/dashboard?user_id=${userId}`);
  return response.data;
};
