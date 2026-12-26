import { apiClient } from '../client'
import type { User, AuthResponse } from '@/types';

export interface RegisterData {
  email: string
  password: string
  password_confirmation: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export const login = (credentials: { email: string; password: string }) =>
  apiClient.post<AuthResponse>('/api/login', credentials);

export const register = (userData: { email: string; password: string; password_confirmation: string }) =>
  apiClient.post<AuthResponse>('/api/register', userData);

export const logout = () =>
  apiClient.get('/api/logout')

export const getCurrentUser = () =>
  apiClient.get<User>('/api/user')