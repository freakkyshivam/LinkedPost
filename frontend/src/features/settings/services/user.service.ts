import api from "../../../lib/api";

export const userService = {

  /** Step 1   request an 8-char OTP sent to email */
  async requestSetPasswordOtp(): Promise<{ success: boolean; msg?: string }> {
    const { data } = await api.post(
      "api/v2/user/set-password/request-otp",
      {},
      { withCredentials: true }
    );
    return data;
  },

  /** Step 2   submit OTP + new password */
  async setPassword(
    otp: string,
    password: string
  ): Promise<{ success: boolean; msg?: string }> {
    const { data } = await api.post(
      "api/v2/user/set-password",
      { otp, password },
      { withCredentials: true }
    );
    return data;
  },

  /** Update password   */
  async updatePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; msg?: string }> {
    const { data } = await api.patch(
      "api/v2/user/update-password",
      { currentPassword, newPassword },
      { withCredentials: true }
    );
    return data;
  },

  /** Get user schedule (V2) */
  async getUserSchedule(): Promise<any> {
    const { data } = await api.get("/api/v2/user/schedule");
    return data?.result || data?.data || data;
  },

  /** Update user schedule (V2) */
  async updateUserSchedule(payload: {
    frequency?: string;
    hour?: number;
    minute?: number;
    timezone?: string;
    is_active?: boolean;
  }): Promise<any> {
    const { data } = await api.patch("/api/v2/user/schedule", payload);
    return data;
  },
};