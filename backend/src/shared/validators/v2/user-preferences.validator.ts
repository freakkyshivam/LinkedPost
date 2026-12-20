import z from "zod";

export const userPreferencesValidator = z.object({
  auto_publish_enabled: z.boolean().optional(),
  email_notification_enabled: z.boolean().optional(),
  review_windows_hours: z.coerce.number().int().min(1).max(72).optional(),
});
