import { DateTime, type DurationLikeObject } from "luxon";

export const calculateNextRunAt = (
  frequency: "daily" | "every_2_days" | "weekly",
  hour: number,
  minute: number,
  timezone: string
): Date => {
  const now = DateTime.now().setZone(timezone);

  let next = now.set({
    hour,
    minute,
    second: 0,
    millisecond: 0,
  });

  const increment: DurationLikeObject =
    frequency === "daily"
      ? { days: 1 }
      : frequency === "every_2_days"
      ? { days: 2 }
      : { weeks: 1 };

  while (next <= now) {
    next = next.plus(increment);
  }

  return next.toUTC().toJSDate();
};