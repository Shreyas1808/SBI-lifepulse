import api from './api';

export interface ChatRequest {
  message: string;
  user_id?: string;
}

export interface ChatResponse {
  response: string;
}

// Fixed minor typo: str -> string
export const sendChatMessage = async (message: string, userId?: string): Promise<ChatResponse> => {
  const response = await api.post<ChatResponse>('/api/chat', {
    message,
    user_id: userId,
  });
  return response.data;
};
