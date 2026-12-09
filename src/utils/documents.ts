import { addYears, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';
import { Award, BookOpen, FileText, HeartPulse, IdCard, ShieldCheck, type LucideIcon } from 'lucide-react';
import type { AppDocument } from '../types';
import { blobToDataUrl, getFile } from './docStore';

interface DocType {
  type: string;
  icon: LucideIcon;
  /** Usual end of validity for a document issued today, if it has one. */
  suggestExpiry?: (today: Date) => string;
}

const ymd = (d: Date) => format(d, 'yyyy-MM-dd');

export const DOC_TYPES: DocType[] = [
  // The FFE licence runs for the calendar year.
  { type: 'Licence FFE', icon: IdCard, suggestExpiry: (t) => `${t.getFullYear()}-12-31` },
  { type: 'Certificat médical', icon: HeartPulse, suggestExpiry: (t) => ymd(addYears(t, 1)) },
  { type: 'Assurance', icon: ShieldCheck, suggestExpiry: (t) => ymd(addYears(t, 1)) },
  { type: 'Livret du cheval', icon: BookOpen },
  { type: 'Diplôme / Galop', icon: Award },
  { type: 'Autre', icon: FileText },
];

export const docType = (type: string) => DOC_TYPES.find((d) => d.type === type) ?? DOC_TYPES[DOC_TYPES.length - 1];

/** Days before the end of validity from which the document is flagged. */
export const SOON_DAYS = 30;

export type ExpiryState =
  | { kind: 'none' }
  | { kind: 'ok' | 'soon' | 'expired'; days: number; label: string; date: string };

export const expiryState = (doc: AppDocument, today = startOfDay(new Date())): ExpiryState => {
  if (!doc.expires) return { kind: 'none' };
  const end = parseISO(doc.expires);
  const days = differenceInCalendarDays(end, today);
  const date = format(end, 'd MMMM yyyy', { locale: fr });
  if (days < 0) return { kind: 'expired', days, date, label: `Expiré depuis le ${format(end, 'd MMMM', { locale: fr })}` };
  if (days === 0) return { kind: 'soon', days, date, label: "Expire aujourd'hui" };
  if (days <= SOON_DAYS) return { kind: 'soon', days, date, label: `Expire dans ${days} jour${days > 1 ? 's' : ''}` };
  return { kind: 'ok', days, date, label: `Valable jusqu'au ${date}` };
};

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} Ko` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`;

/**
 * Opens the file with the phone's viewer (PDF reader, gallery…). In a browser, opens it in a new tab.
 */
export const openDocument = async (doc: AppDocument) => {
  const file = await getFile(doc.id);
  if (!file) throw new Error('Fichier introuvable sur ce téléphone.');
  if (Capacitor.isNativePlatform()) {
    const safeName = doc.fileName.replace(/[^\w.-]+/g, '_');
    const { uri } = await Filesystem.writeFile({
      path: `documents/${safeName}`,
      data: (await blobToDataUrl(file)).split(',')[1],
      directory: Directory.Cache,
      recursive: true,
    });
    await FileOpener.open({ filePath: uri, contentType: doc.mime, openWithDefault: true });
    return;
  }
  const url = URL.createObjectURL(file);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
