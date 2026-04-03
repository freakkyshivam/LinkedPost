import api from './api';
import type { TopicSchedule, CreateSchedulePayload } from '../types';

export const schedulerService = {
  async getSchedules(): Promise<TopicSchedule[]> {
    const { data } = await api.get('/api/user/schedules');
    return data && data.success ? data.data : data;
  },

  async createSchedule(payload: CreateSchedulePayload): Promise<TopicSchedule> {
    const { data } = await api.post('/api/user/schedules', payload);
    return data && data.success ? data.data : data;
  },

  async toggleSchedule(id: string, isActive: boolean): Promise<void> {
    await api.patch(`/api/user/schedules/${id}`, { isActive });
  },

  async deleteSchedule(id: string): Promise<void> {
    await api.delete(`/api/user/schedules/${id}`);
  },
};

