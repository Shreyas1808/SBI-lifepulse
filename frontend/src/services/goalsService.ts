import api from './api';
import type { Goal } from '../types';

export const getGoals = async (userId: string): Promise<Goal[]> => {
  const response = await api.get<Goal[]>(`/api/goals?user_id=${userId}`);
  return response.data;
};

export const createGoal = async (goal: Omit<Goal, '_id'>): Promise<Goal> => {
  const response = await api.post<Goal>('/api/goals', goal);
  return response.data;
};

export const updateGoal = async (id: string, goal: Omit<Goal, '_id'>): Promise<Goal> => {
  const response = await api.put<Goal>(`/api/goals/${id}`, goal);
  return response.data;
};

export const deleteGoal = async (id: string): Promise<{ status: string; message: string }> => {
  const response = await api.delete<{ status: string; message: string }>(`/api/goals/${id}`);
  return response.data;
};

export interface GoalRecommendation {
  goal: string;
  recommended_amount: string;
  timeline: string;
}

export const getGoalRecommendations = async (userId: string): Promise<GoalRecommendation[]> => {
  const response = await api.get<GoalRecommendation[]>(`/api/goals/recommendations?user_id=${userId}`);
  return response.data;
};
