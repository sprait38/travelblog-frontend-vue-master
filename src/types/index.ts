export interface User {
  id?: number;
  email?: string;
  full_name?: string;
  city?: string;
  bio?: string;
  photo?: string;
}

export interface Post {
  id: number;
  title: string;
  description: string;
  country: string;
  city: string;
  photo?: string;
  excerpt?: string;
  userInfo?: User;
  comments?: Comment[];
}

export interface Comment {
  author_name: string;
  comment: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User; 
}