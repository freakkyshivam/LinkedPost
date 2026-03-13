// Auth Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Topic Types
export interface Topic {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
  postCount?: number;
}

export interface CreateTopicPayload {
  name: string;
}

// Post Types
export type PostStatus = 'posted' | 'pending' | 'failed';

export interface Post {
  id: string;
  topicId: string;
  topicName: string;
  content: string;
  status: PostStatus;
  postedAt?: string;
  scheduledAt?: string;
  createdAt: string;
}

// API Keys Types
export type AIProvider = 'openai' | 'gemini';

export interface APIKeys {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
}

export interface CreateAPIKeysPayload {
  linkedinApiKey: string;
  aiApiKey: string;
  aiProvider: AIProvider;
}

export interface UpdateAPIKeysPayload {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
}

// Dashboard Stats
export interface DashboardStats {
  totalTopics: number;
  totalPosts: number;
  lastGeneratedPost?: Post;
  nextScheduledPost?: Post;
}

// API Response
export interface APIError {
  message: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
