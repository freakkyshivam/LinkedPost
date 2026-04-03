 

type ScheduleOption = 'daily' | 'every_2_days' | 'weekly' | 'weekdays'

export const toCronExpression = (
  option: ScheduleOption,
  hour: number,
  minute: number
): string => {
  const h = hour
  const m = minute

  const map: Record<ScheduleOption, string> = {
    daily:       `${m} ${h} * * *`,      // every day at h:m
    every_2_days:`${m} ${h} */2 * *`,    // every 2 days at h:m
    weekly:      `${m} ${h} * * 1`,      // every Monday at h:m
    weekdays:    `${m} ${h} * * 1-5`,    // Mon-Fri at h:m
  }

  return map[option]
}

export const toHumanReadable = (option: ScheduleOption): string => {
  const map: Record<ScheduleOption, string> = {
    daily:        'Every day',
    every_2_days: 'Every 2 days',
    weekly:       'Every week',
    weekdays:     'Weekdays only (Mon–Fri)',
  }
  return map[option]
}

export const getNextRunTime = (cronExpression: string): Date => {
  const now = new Date()
  const parts = cronExpression.split(' ')  // "0 9 * * *" → ["0", "9", "*", "*", "*"]

  const minute = parts[0] !== '*' ? parseInt(parts[0]!) : now.getMinutes()
  const hour   = parts[1] !== '*' ? parseInt(parts[1]!) : now.getHours()

  const next = new Date()
  next.setHours(hour, minute, 0, 0)

 
  if (next <= now) {
    next.setDate(next.getDate() + 1)
  }

  return next
}