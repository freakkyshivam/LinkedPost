import api from './api';
import type { TopicSchedule, CreateSchedulePayload } from '../types';

export const schedulerService = {
  async getSchedules(): Promise<TopicSchedule[]> {
    // In a real app, you would fetch from the backend:
    // const { data } = await api.get('/api/user/schedules');
    // return data;
    
    // Returning dummy data for now
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            topicId: 't1',
            topicName: 'AI & Machine Learning',
            frequency: 'daily',
            time: '09:00',
            isActive: true,
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            topicId: 't2',
            topicName: 'Leadership Tips',
            frequency: 'weekly',
            daysOfWeek: [1, 3, 5],
            time: '14:30',
            isActive: true,
            createdAt: new Date().toISOString(),
          }
        ]);
      }, 500);
    });
  },

  async createSchedule(payload: CreateSchedulePayload): Promise<TopicSchedule> {
    // const response = await api.post('/api/user/schedules', payload);
    // return response.data;
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: Math.random().toString(36).substring(7),
          topicId: payload.topicId,
          topicName: 'Newly Scheduled Topic', // Backend would fetch natural topic name
          frequency: payload.frequency,
          time: payload.time,
          daysOfWeek: payload.daysOfWeek,
          isActive: true,
          createdAt: new Date().toISOString(),
        });
      }, 500);
    });
  },

  async toggleSchedule(id: string, isActive: boolean): Promise<void> {
    // await api.patch(`/api/user/schedules/${id}`, { isActive });
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 300);
    });
  },

  async deleteSchedule(id: string): Promise<void> {
    // await api.delete(`/api/user/schedules/${id}`);
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 300);
    });
  },
};
