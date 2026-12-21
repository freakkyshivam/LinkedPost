// Auth Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  twoFactorEnabled ?: boolean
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

export type ScheduleOption = "daily" | "every_2_days" | "weekly" | "weekdays";

export interface TopicSchedule {
  id: string; // will just use topicId as the unique id on frontend
  topicId: string;
  topicName: string;
  schedule_option: ScheduleOption;
  time: string; // e.g., '09:00'
  hour: number;
  minute: number;
  isActive: boolean;
}

export interface CreateSchedulePayload {
  topicId: string;
  schedule_option: ScheduleOption;
  hour: number;
  minute: number;
}

// Post Types
export type PostStatus = 'published' | 'draft' | 'failed' | 'archived' | 'posted' | 'pending' | 'scheduled';

export interface Post {
  id: string;
  topicId?: string;
  topicName?: string;
  content: string;
  status: PostStatus;
  postedAt?: string;
  scheduledAt?: string;
  createdAt: string;
  images?: string[];
  linkedinPostUrn?: string;
}

// API Keys Types
export type AIProvider = 'openai' | 'gemini' | 'claude' | 'groq';

export interface APIKeys {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
  modelName?: string;
  hasKeys : boolean
}

export interface CreateAPIKeysPayload {
  aiApiKey?: string;
  aiProvider?: AIProvider;
  modelName?: string;
}

export interface UpdateAPIKeysPayload {
  linkedinApiKey?: string;
  aiApiKey?: string;
  aiProvider?: AIProvider;
  modelName?: string;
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