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
}

// Topic Types
export interface Topic {
  id: string;
  topic_name: string;
  user_id: string;
  expiry_till : string;
  created_at: string;
  post_count?: number;
}

export interface CreateTopicPayload {
  topic_name: string;
  expiry_till : number
}

// Scheduler Types
export interface TopicSchedule {
  id: string;
  topicId: string;
  topicName: string;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string; // e.g., '09:00'
  daysOfWeek?: number[]; // 0-6 for Sunday-Saturday if weekly/custom
  isActive: boolean;
  createdAt: string;
}

export interface CreateSchedulePayload {
  topicId: string;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string;
  daysOfWeek?: number[];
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
export type AIProvider = 'openai' | 'gemini' | 'claude';

export interface APIKeys {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
  hasKeys : boolean
}

export interface CreateAPIKeysPayload {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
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

export interface session {
 device: string,   
      ip: string,
      started: string,
}