import { startOfDay } from 'date-fns';
import type { Lesson } from '../types';

export type LessonStatus = 'present' | 'absent' | 'upcoming' | 'todo';

export const lessonStatus = (date: Date, lesson?: Lesson, today = startOfDay(new Date())): LessonStatus => {
  if (lesson) return lesson.isPresent ? 'present' : 'absent';
  return date >= today ? 'upcoming' : 'todo';
};

export const STATUS_LABEL: Record<LessonStatus, string> = {
  present: 'Présent',
  absent: 'Absent',
  upcoming: 'À venir',
  todo: 'À renseigner',
};
