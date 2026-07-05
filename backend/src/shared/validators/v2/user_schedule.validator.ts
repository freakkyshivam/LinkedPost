import { z } from "zod";

export const scheduleValidator = z.object({
  frequency: z
    .enum(["daily", "every_2_days", "weekly"])
    .optional(),

  hour: z
    .coerce.number()
    .int()
    .min(0)
    .max(23)
    .optional(),

  minute: z
    .coerce.number()
    .int()
    .min(0)
    .max(59)
    .optional(),

  timezone: z
    .string()
    .optional(),

  is_active: z
    .coerce.boolean()
    .optional(),
});