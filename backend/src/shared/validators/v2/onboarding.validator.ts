import { z } from 'zod';

export const onboardingValidator = z.object({
  role: z.string().min(1, "Please enter your role"),

  goal: z.string().min(1, "Please enter your goal of post"),

  focus: z.string().min(1, "Please enter what is the focus of your post"),
});