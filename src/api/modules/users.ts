import { apiClient } from '../client'

export interface UpdateProfileData {
  full_name: string
  city?: string
  bio?: string
  photo?: File
}

export interface PasswordChangeData {
  password: string
  password_confirmation: string
}

export const updateProfile = (formData: FormData) => 
  apiClient.post('/api/user', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const changePassword = (passwordData: PasswordChangeData) => 
  apiClient.patch('/api/user/password', passwordData)