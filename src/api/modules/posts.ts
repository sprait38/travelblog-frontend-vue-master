import { apiClient } from '../client'
import type { Post} from '@/types';

export interface CreatePostData {
  title: string
  description: string
  country: string
  city: string
  photo: File
}

export interface AddCommentData {
  name: string
  comment: string
}

export const getPosts = () => apiClient.get<Post[]>('/api/posts');
export const getPost = (id: number | string) => apiClient.get<Post>(`/api/posts/${id}`);

export const createPost = (formData: FormData) =>
  apiClient.post('/api/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const addComment = (postId: number | string, commentData: AddCommentData) =>
  apiClient.post(`/api/posts/${postId}/comments`, commentData)