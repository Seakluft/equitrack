import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { Horse, Lesson, Settings, Holiday, Competition, AppDocument } from '../types';
import { blobToDataUrl, dataUrlToBlob, deleteFile, getFile, listFileIds, putFile } from '../utils/docStore';
import { DEFAULT_HORSES, DEFAULT_SETTINGS } from '../constants';
import { DEFAULT_DISCIPLINE } from '../disciplines';
import holidaysByZone from '../data/holidays.json';

export interface BackupData {
  app: 'equitrack';
  version: 1 | 2 | 3;
  exportedAt: string;
  horses: Horse[];
  lessons: Lesson[];
  settings: Settings;
  competitions?: Competition[]; // since version 2
  documents?: (AppDocument & { data?: string })[]; // since version 3, files as data URLs
}

export interface Snapshot {
  horses: Horse[];
  lessons: Lesson[];
  settings: Settings;
  competitions: Competition[];
  documents: AppDocument[];
}

interface AppContextType {
  horses: Horse[];
  lessons: Lesson[];
  settings: Settings;
  holidays: Holiday[];
  competitions: Competition[];
  saveCompetition: (competition: Competition) => void;
  removeCompetition: (id: string) => void;
  documents: AppDocument[];
  saveDocument: (doc: AppDocument, file?: Blob) => Promise<void>;
  removeDocument: (id: string) => void;
  /** Backup including the documents' files (async: the files are read from IndexedDB). */
  exportFull: () => Promise<BackupData>;
  addLesson: (lesson: Lesson) => void;
  updateLesson: (lesson: Lesson) => void;
  updateSettings: (settings: Settings) => void;
  addHorse: (horse: Horse) => void;
  updateHorse: (horse: Horse) => void;
  removeHorse: (id: string) => void;
  removeLesson: (date: string) => void;
  addLessons: (lessons: Lesson[]) => void;
  /** A new lesson for `date`, pre-filled with the horse, discipline and duration of the latest one. */
  draftLesson: (date: string, isPresent?: boolean) => Lesson;
  /** Everything needed to undo an action, and to put it back. */
  snapshot: () => Snapshot;
  restore: (snapshot: Snapshot) => void;
  exportData: () => BackupData;
  importData: (data: unknown) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const load = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};

// Older versions stored icon URLs pointing to a website: drop them so the app never needs internet.
const offlineHorses = (horses: Horse[]): Horse[] =>
  horses.map((h) => (h.iconUrl && !h.iconUrl.startsWith('data:') ? { ...h, iconUrl: undefined } : h));

// Settings saved by older versions have no lessonDays: they were Saturday-only with holidays
// skipped, which the defaults reproduce. `configured` stays false so the setup screen shows once.
const cleanSettings = (s: Partial<Settings>): Settings => ({
  licensePrice: Number(s.licensePrice ?? DEFAULT_SETTINGS.licensePrice),
  forfaitPrice: Number(s.forfaitPrice ?? DEFAULT_SETTINGS.forfaitPrice),
  zone: s.zone ?? DEFAULT_SETTINGS.zone,
  lessonDays: Array.isArray(s.lessonDays) && s.lessonDays.length ? s.lessonDays : DEFAULT_SETTINGS.lessonDays,
  skipHolidays: s.skipHolidays ?? DEFAULT_SETTINGS.skipHolidays,
  configured: s.configured ?? false,
  weight: Number(s.weight ?? DEFAULT_SETTINGS.weight),
  autoBackup: s.autoBackup ?? DEFAULT_SETTINGS.autoBackup,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [horses, setHorses] = useState<Horse[]>(() => offlineHorses(load('equitrack_horses', DEFAULT_HORSES)));
  const [lessons, setLessons] = useState<Lesson[]>(() => load('equitrack_lessons', []));
  const [settings, setSettings] = useState<Settings>(() => cleanSettings(load('equitrack_settings', DEFAULT_SETTINGS)));
  const [competitions, setCompetitions] = useState<Competition[]>(() => load('equitrack_competitions', []));
  const [documents, setDocuments] = useState<AppDocument[]>(() => load('equitrack_documents', []));

  useEffect(() => {
    localStorage.setItem('equitrack_documents', JSON.stringify(documents));
  }, [documents]);

  // Files whose document was deleted (and not restored with "Annuler") are cleaned at launch.
  useEffect(() => {
    const keep = new Set(load<AppDocument[]>('equitrack_documents', []).map((d) => d.id));
    listFileIds()
      .then((ids) => ids.forEach((id) => !keep.has(String(id)) && deleteFile(String(id))))
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('equitrack_competitions', JSON.stringify(competitions));
  }, [competitions]);

  useEffect(() => {
    localStorage.setItem('equitrack_horses', JSON.stringify(horses));
  }, [horses]);

  useEffect(() => {
    localStorage.setItem('equitrack_lessons', JSON.stringify(lessons));
  }, [lessons]);

  useEffect(() => {
    localStorage.setItem('equitrack_settings', JSON.stringify(settings));
  }, [settings]);

  // School holidays ship with the app (src/data/holidays.json, see scripts/update-holidays.py).
  const holidays = useMemo<Holiday[]>(
    () => (settings.skipHolidays ? (holidaysByZone as Record<string, Holiday[]>)[settings.zone] ?? [] : []),
    [settings.skipHolidays, settings.zone],
  );

  const addLesson = (lesson: Lesson) => {
    setLessons((prev) => [...prev.filter((l) => l.date !== lesson.date), lesson]);
  };

  const updateLesson = (lesson: Lesson) => {
    setLessons((prev) => prev.map((l) => (l.id === lesson.id ? lesson : l)));
  };

  const updateSettings = (newSettings: Settings) => setSettings(newSettings);
  const addHorse = (horse: Horse) => setHorses((prev) => [...prev, horse]);
  const updateHorse = (horse: Horse) => setHorses((prev) => prev.map((h) => (h.id === horse.id ? horse : h)));
  // Lessons keep their horseId: stats then show the horse as "Cheval supprimé".
  const removeHorse = (id: string) => setHorses((prev) => prev.filter((h) => h.id !== id));
  const removeLesson = (date: string) => setLessons((prev) => prev.filter((l) => l.date !== date));
  const addLessons = (added: Lesson[]) => {
    const dates = new Set(added.map((l) => l.date));
    setLessons((prev) => [...prev.filter((l) => !dates.has(l.date)), ...added]);
  };

  const draftLesson = (date: string, isPresent = true): Lesson => {
    const latest = [...lessons].sort((a, b) => b.date.localeCompare(a.date)).find((l) => l.isPresent);
    const horseStillThere = latest?.horseId && horses.some((h) => h.id === latest.horseId);
    return {
      id: crypto.randomUUID(),
      date,
      isPresent,
      duration: latest?.duration ?? 60,
      discipline: latest?.discipline ?? DEFAULT_DISCIPLINE,
      horseId: horseStillThere ? latest!.horseId : undefined,
    };
  };

  const saveCompetition = (c: Competition) =>
    setCompetitions((prev) => [...prev.filter((x) => x.id !== c.id), c].sort((a, b) => a.date.localeCompare(b.date)));
  const removeCompetition = (id: string) => setCompetitions((prev) => prev.filter((c) => c.id !== id));

  const saveDocument = async (doc: AppDocument, file?: Blob) => {
    if (file) await putFile(doc.id, file);
    setDocuments((prev) => [...prev.filter((d) => d.id !== doc.id), doc]);
  };
  // The file stays in IndexedDB until the next launch, so "Annuler" can bring the document back.
  const removeDocument = (id: string) => setDocuments((prev) => prev.filter((d) => d.id !== id));

  const snapshot = (): Snapshot => ({ horses, lessons, settings, competitions, documents });
  const restore = (s: Snapshot) => {
    setHorses(s.horses);
    setLessons(s.lessons);
    setSettings(s.settings);
    setCompetitions(s.competitions);
    setDocuments(s.documents);
  };

  const exportData = (): BackupData => ({
    app: 'equitrack',
    version: 3,
    exportedAt: new Date().toISOString(),
    horses,
    lessons,
    settings,
    competitions,
  });

  const importData = async (data: unknown) => {
    const d = data as Partial<BackupData>;
    if (!d || d.app !== 'equitrack' || !Array.isArray(d.horses) || !Array.isArray(d.lessons) || !d.settings) {
      throw new Error("Ce fichier n'est pas une sauvegarde EquiTrack.");
    }
    setHorses(offlineHorses(d.horses));
    setLessons(d.lessons);
    setSettings(cleanSettings(d.settings));
    // Backups made before version 2 have no competitions: keep an empty list.
    setCompetitions(Array.isArray(d.competitions) ? d.competitions : []);
    // Documents (version 3): put the files back in IndexedDB, keep only the descriptions in the data.
    const docs = Array.isArray(d.documents) ? d.documents : [];
    for (const doc of docs) if (doc.data) await putFile(doc.id, await dataUrlToBlob(doc.data));
    setDocuments(
      docs.map((doc) => {
        const meta = { ...doc };
        delete meta.data;
        return meta;
      }),
    );
  };

  const exportFull = async (): Promise<BackupData> => ({
    ...exportData(),
    documents: await Promise.all(
      documents.map(async (doc) => {
        const file = await getFile(doc.id).catch(() => undefined);
        return file ? { ...doc, data: await blobToDataUrl(file) } : doc;
      }),
    ),
  });

  return (
    <AppContext.Provider
      value={{
        horses,
        lessons,
        settings,
        holidays,
        competitions,
        saveCompetition,
        removeCompetition,
        documents,
        saveDocument,
        removeDocument,
        exportFull,
        addLesson,
        updateLesson,
        updateSettings,
        addHorse,
        updateHorse,
        removeHorse,
        removeLesson,
        addLessons,
        draftLesson,
        snapshot,
        restore,
        exportData,
        importData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
