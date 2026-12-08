export interface Horse {
  id: string;
  name: string;
  iconUrl?: string; // data URI (photo chosen on the phone); default icon when empty
}

/** A discipline id from src/disciplines.ts. */
export type Discipline = string;

export interface Lesson {
  id: string;
  date: string; // ISO format (YYYY-MM-DD)
  isPresent: boolean;
  horseId?: string;
  discipline?: Discipline;
  notes?: string;
  duration: number; // minutes
}

export interface Settings {
  licensePrice: number;
  forfaitPrice: number;
  zone: string; // 'Zone A' | 'Zone B' | 'Zone C', used when skipHolidays is true
  lessonDays: number[]; // days of the week with a lesson, 0 = Sunday … 6 = Saturday
  skipHolidays: boolean; // true: no lessons during school holidays of `zone`
  configured: boolean; // false until the first-launch setup is done
  weight: number; // rider weight in kg, for the calorie estimate
}

export interface Holiday {
  description: string;
  start_date: string;
  end_date: string;
}

/** A show the rider enters (CSO, dressage, endurance…). */
export interface Competition {
  id: string;
  date: string; // ISO format (YYYY-MM-DD)
  name: string; // place or show name, e.g. "Le Mans – Haras de la Vallée"
  discipline: Discipline;
  level?: string; // 'Poney' | 'Club' | 'Amateur' | 'Pro' | 'Autre'
  className?: string; // the class entered, e.g. "Club 2 Grand Prix"
  horseId?: string;
  rank?: number; // placing, once the show is over
  entries?: number; // number of starters
  score?: string; // free result: "0 pt", "68,5 %", "Sans faute"…
  notes?: string;
}
