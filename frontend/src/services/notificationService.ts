import api from './api';
import type { Notification } from '../types';

export const getNotifications = async (userId: string): Promise<Notification[]> => {
  const response = await api.get<Notification[]>(`/api/notifications?user_id=${userId}`);
  return response.data;
};

export const markNotificationAsRead = async (notificationId: string): Promise<{ status: string; message: string }> => {
  const response = await api.put<{ status: string; message: string }>(`/api/notifications/${notificationId}/read`);
  return response.data;
};
