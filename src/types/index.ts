export interface Horse {
  id: string;
  name: string;
  iconUrl?: string; // data URI (photo chosen on the phone); default icon when empty
  // Optional profile: fill in what you know.
  birthYear?: number;
  breed?: string; // race, e.g. "Selle Français"
  coat?: string; // robe, e.g. "Bai"
  temperament?: string; // caractère
  tips?: string; // what works well with this horse
  sex?: string; // 'Mâle' | 'Jument' | 'Hongre'
  pedigree?: string; // "Par X et Y", from the IFCE register
  ifceUrl?: string; // public IFCE record, when the horse was found in the register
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
  /** Set for a session outside the regular days: 'Stage', 'Rattrapage', 'Balade'… */
  extra?: string;
  /** The club cancelled this lesson: it counts neither as attended nor as missed. */
  cancelled?: boolean;
  /** Number of falls during the session. */
  falls?: number;
}

export interface Settings {
  licensePrice: number;
  forfaitPrice: number;
  zone: string; // 'Zone A' | 'Zone B' | 'Zone C', used when skipHolidays is true
  lessonDays: number[]; // days of the week with a lesson, 0 = Sunday … 6 = Saturday
  skipHolidays: boolean; // true: no lessons during school holidays of `zone`
  configured: boolean; // false until the first-launch setup is done
  weight: number; // rider weight in kg, for the calorie estimate
  autoBackup: boolean; // weekly copy in Documents/EquiTrack (Android)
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
  falls?: number; // number of falls during the show
  notes?: string;
}

/** A file kept in the "Documents" space (its bytes are in IndexedDB, see utils/docStore). */
export interface AppDocument {
  id: string;
  type: string; // 'Licence FFE' | 'Certificat médical' | 'Assurance' | 'Livret du cheval' | 'Diplôme / Galop' | 'Autre'
  title: string;
  fileName: string;
  mime: string;
  size: number; // bytes
  addedAt: string; // ISO date
  expires?: string; // YYYY-MM-DD, when the document has a validity date
  horseId?: string; // for a horse's papers
}
