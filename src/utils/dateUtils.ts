import { eachDayOfInterval, format, startOfDay, parseISO } from 'date-fns';
import type { Holiday } from '../types';

/** Every date between start and end that falls on one of `weekdays` (0 = Sunday … 6 = Saturday). */
export const getLessonDates = (start: string, end: string, weekdays: number[]): Date[] => {
  const interval = { start: parseISO(start), end: parseISO(end) };
  return eachDayOfInterval(interval)
    .filter((date) => weekdays.includes(date.getDay()))
    .map((date) => startOfDay(date));
};

/** Season starting in September of `startYear` and ending in June of the next year. */
export const seasonBounds = (startYear: number) => ({
  start: `${startYear}-09-01`,
  end: `${startYear + 1}-06-30`,
});

/** From August on, the coming season is the current one. */
export const currentSeasonYear = (today = new Date()): number =>
  today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1;

export const seasonLabel = (startYear: number) => `${startYear}–${startYear + 1}`;

/**
 * Holiday dates are Paris local days (YYYY-MM-DD), so parsing gives local midnight.
 * start_date is the first day off and end_date the day classes resume (or, for a one-day
 * entry such as a bridge Friday, the same day as start_date).
 * Holidays usually start on the Saturday after the last day of class: that Saturday still
 * has its lesson, as in the original app.
 */
export const isHolidayDate = (date: Date, holidays: Holiday[]): boolean => {
  const day = startOfDay(date).getTime();
  return holidays.some((h) => {
    const start = parseISO(h.start_date).getTime();
    const end = parseISO(h.end_date).getTime();
    const inside = start === end ? day === start : day >= start && day < end;
    if (!inside) return false;
    return !(day === start && parseISO(h.start_date).getDay() === 6);
  });
};

export const formatID = (date: Date): string => format(date, 'yyyy-MM-dd');
