import { z } from 'zod';

export const onboardingValidator = z.object({
   role: z.enum([
    "Student",
    "Developer",
    "Job Seeker",
    "Intern",
    "HR",
    "Founder",
    "Freelancer",
    "Other",
  ], {
    message: "Please select a valid role",
  }),
  
  goal: z.string().min(1, "Please enter your goal of post"),

  focus: z.string().min(1, "Please enter what is the focus of your post"),
});