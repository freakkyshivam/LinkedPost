import api from '../../../lib/api';
import type { TopicSchedule, CreateSchedulePayload } from '../../../types';

export const schedulerService = {
  async getSchedules(): Promise<TopicSchedule[]> {
     const {data} = await api.get('/api/v1/user/schedule');
     console.log(data);
     
    return data?.results || [];
  },

  async createSchedule(payload: CreateSchedulePayload): Promise<any> {
    const { data } = await api.post(`/api/v1/automation/topics/${payload.topicId}/schedule`, {
      schedule_option: payload.schedule_option,
      hour: payload.hour,
      minute: payload.minute
    });
    return data && data.success ? data.data : data;
  },

  async toggleSchedule(topicId: string, isActive: boolean, payload?: CreateSchedulePayload): Promise<void> {
    if (isActive && payload) {
      await api.post(`/api/v1/automation/topics/${topicId}/schedule`, {
        schedule_option: payload.schedule_option,
        hour: payload.hour,
        minute: payload.minute
      });
    } else {
      await api.delete(`/api/v1/automation/topics/${topicId}/schedule`);
    }
  },

  async deleteSchedule(topicId: string): Promise<void> {
    await api.delete(`/api/v1/automation/topics/${topicId}/schedule`);
  },
};
