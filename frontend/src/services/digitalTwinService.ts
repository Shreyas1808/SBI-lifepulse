import api from './api';
import type { DigitalTwin } from '../types';

export const getDigitalTwin = async (userId: string): Promise<DigitalTwin> => {
  const response = await api.get<DigitalTwin>(`/api/digital-twin?user_id=${userId}`);
  return response.data;
};
