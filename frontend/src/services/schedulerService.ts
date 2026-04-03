import api from './api';
import type { TopicSchedule, CreateSchedulePayload } from '../types';

export const schedulerService = {
  async getSchedules(): Promise<TopicSchedule[]> {
    // Backend doesn't currently provide a route to fetch all schedules.
    // Returning an empty array prevents UI failures until it's implemented.
    return [];
  },

  async createSchedule(payload: CreateSchedulePayload): Promise<any> {
    const { data } = await api.post(`/api/automation/topics/${payload.topicId}/schedule`, {
      schedule_option: payload.schedule_option,
      hour: payload.hour,
      minute: payload.minute
    });
    return data && data.success ? data.data : data;
  },

  async toggleSchedule(topicId: string, isActive: boolean, payload?: CreateSchedulePayload): Promise<void> {
    if (isActive && payload) {
      await api.post(`/api/automation/topics/${topicId}/schedule`, {
        schedule_option: payload.schedule_option,
        hour: payload.hour,
        minute: payload.minute
      });
    } else {
      await api.delete(`/api/automation/topics/${topicId}/schedule`);
    }
  },

  async deleteSchedule(topicId: string): Promise<void> {
    await api.delete(`/api/automation/topics/${topicId}/schedule`);
  },
};
