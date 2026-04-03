 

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

export const getNextRunTime = (
  hour: number,
  minute: number,
  scheduleOption: string
): Date => {
  const now  = new Date()
  const next = new Date()

  next.setHours(hour, minute, 0, 0)

  switch (scheduleOption) {
    case 'daily':
      // if time passed today → tomorrow
      if (next <= now) next.setDate(next.getDate() + 1)
      break

    case 'every_2_days':
      // if time passed today → 2 days from now
      if (next <= now) next.setDate(next.getDate() + 2)
      else next.setDate(next.getDate() + 1)  // still add 1 since it hasn't run yet today
      break

    case 'weekly':
      // next Monday
      const daysUntilMonday = (8 - now.getDay()) % 7 || 7
      next.setDate(now.getDate() + daysUntilMonday)
      next.setHours(hour, minute, 0, 0)
      break

    case 'weekdays':
      // next weekday (Mon-Fri)
      next.setDate(next.getDate() + 1)
      while (next.getDay() === 0 || next.getDay() === 6) {
        next.setDate(next.getDate() + 1)  // skip Saturday and Sunday
      }
      next.setHours(hour, minute, 0, 0)
      break

    default:
      // fallback — tomorrow
      if (next <= now) next.setDate(next.getDate() + 1)
  }

  return next
}