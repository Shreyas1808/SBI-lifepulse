import api from './api';
import type { TimelineEvent } from '../types';

export const getTimelineEvents = async (userId: string): Promise<TimelineEvent[]> => {
  const response = await api.get<TimelineEvent[]>(`/api/timeline?user_id=${userId}`);
  return response.data;
};
