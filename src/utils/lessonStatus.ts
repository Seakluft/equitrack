import { startOfDay } from 'date-fns';
import type { Lesson } from '../types';

export type LessonStatus = 'present' | 'absent' | 'cancelled' | 'upcoming' | 'todo';

export const lessonStatus = (date: Date, lesson?: Lesson, today = startOfDay(new Date())): LessonStatus => {
  if (lesson?.cancelled) return 'cancelled';
  if (lesson) return lesson.isPresent ? 'present' : 'absent';
  return date >= today ? 'upcoming' : 'todo';
};

export const STATUS_LABEL: Record<LessonStatus, string> = {
  present: 'Présent',
  absent: 'Absent',
  cancelled: 'Annulé',
  upcoming: 'À venir',
  todo: 'À renseigner',
};

/** Kinds of off-schedule sessions offered when adding one. */
export const EXTRA_KINDS = ['Stage', 'Rattrapage', 'Balade', 'Particulier', 'Autre'];
