import api from "./api";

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
};