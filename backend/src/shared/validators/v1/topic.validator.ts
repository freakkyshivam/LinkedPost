import z from 'zod'

export const topicValidators = z.object({
  topic_name: z.string().min(1, { message: "Topic name is required" }),
  expiry_till: z.number({ message:  'Please enter number of days' })
    .min(1, 'Minimum 1 day')
    .max(365, 'Maximum 365 days'), 
})

export type TopicInput = z.infer<typeof topicValidators>