import api from './api';
import type { Transaction } from '../types';

export const getTransactions = async (userId: string, limit?: number): Promise<Transaction[]> => {
  const limitParam = limit ? `&limit=${limit}` : '';
  const response = await api.get<Transaction[]>(`/api/transactions?user_id=${userId}${limitParam}`);
  return response.data;
};

export const createTransaction = async (transaction: Omit<Transaction, '_id'>): Promise<Transaction> => {
  const response = await api.post<Transaction>('/api/transactions', transaction);
  return response.data;
};
