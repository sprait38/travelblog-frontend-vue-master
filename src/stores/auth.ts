import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiClient } from '../api/client'
import type { User, AuthResponse } from '@/types';
import type { RegisterData } from '@/api/modules/auth';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(true)

  let resolveInitialized: () => void
  const initializedPromise = new Promise<void>((resolve) => {
    resolveInitialized = resolve
  })

  const fetchUser = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      loading.value = false
      resolveInitialized()
      return
    }
    try {
      const res = await apiClient.get<User>('/api/user')
      user.value = res.data
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      loading.value = false
      resolveInitialized()
    }
  }

  const login = async (email: string, password: string) => {
    const res = await apiClient.post<AuthResponse>('/api/login', { email, password });
    const { token, user: userData } = res.data;
    localStorage.setItem('token', token);
    user.value = userData;
    return userData;
  };

  const register = async (data: RegisterData) => {
    const res = await apiClient.post<AuthResponse>('/api/register', data)
    const { token, user: userData } = res.data
    localStorage.setItem('token', token)
    user.value = userData as User
    return userData
  }

  const logout = async () => {
    await apiClient.get('/api/logout')
    localStorage.removeItem('token')
    user.value = null
  }

  const updateUser = (newData: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...newData }
    }
  }

  fetchUser()

  return {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    fetchUser,
    isAuthenticated: computed(() => !!user.value),
    initialized: () => initializedPromise
  }
})