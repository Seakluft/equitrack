import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** Saves the backup: share sheet on Android (Drive, Files, mail…), download in a browser. */
export const saveBackup = async (data: unknown) => {
  const json = JSON.stringify(data, null, 2);
  const fileName = `equitrack-${new Date().toISOString().slice(0, 10)}.json`;

  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: json,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: 'Sauvegarde EquiTrack', files: [uri] });
    return;
  }

  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
};

/** Reads a picked image and shrinks it to a small square data URI, stored with the horse. */
export const imageToIcon = (file: File, size = 128): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('canvas'));
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Impossible de lire l'image."));
    };
    img.src = url;
  });

// ───────────── Weekly automatic backup (Android) ─────────────

const AUTO_KEY = 'equitrack_autobackup';
const FOLDER = 'EquiTrack';
const WEEK = 7 * 24 * 3600 * 1000;
const KEEP = 4; // dated weekly copies kept, besides the "latest" file

export interface AutoBackupState {
  at?: string; // ISO date of the last successful backup
  error?: string;
}

export const readAutoBackupState = (): AutoBackupState => {
  try {
    return JSON.parse(localStorage.getItem(AUTO_KEY) ?? '{}');
  } catch {
    return {};
  }
};

export const autoBackupAvailable = () => Capacitor.isNativePlatform();

/**
 * Writes Documents/EquiTrack/equitrack-derniere-sauvegarde.json and a dated copy, keeping the
 * last four dated copies. Files in the public Documents folder survive an uninstall; they can be
 * restored with "Restaurer" (file picker). Does nothing in a browser.
 */
export const runAutoBackup = async (data: unknown): Promise<AutoBackupState> => {
  if (!autoBackupAvailable()) return readAutoBackupState();
  try {
    const perm = await Filesystem.checkPermissions();
    if (perm.publicStorage !== 'granted') {
      const asked = await Filesystem.requestPermissions();
      if (asked.publicStorage !== 'granted') throw new Error('Autorisation de stockage refusée');
    }
    const json = JSON.stringify(data, null, 2);
    const day = new Date().toISOString().slice(0, 10);
    const write = (path: string) =>
      Filesystem.writeFile({ path, data: json, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
    await write(`${FOLDER}/equitrack-derniere-sauvegarde.json`);
    await write(`${FOLDER}/equitrack-${day}.json`);

    // Remove dated copies beyond the newest KEEP.
    const { files } = await Filesystem.readdir({ path: FOLDER, directory: Directory.Documents });
    const dated = files
      .map((f) => f.name)
      .filter((n) => /^equitrack-\d{4}-\d{2}-\d{2}\.json$/.test(n))
      .sort()
      .reverse();
    for (const name of dated.slice(KEEP)) {
      await Filesystem.deleteFile({ path: `${FOLDER}/${name}`, directory: Directory.Documents }).catch(() => {});
    }

    const state = { at: new Date().toISOString() };
    localStorage.setItem(AUTO_KEY, JSON.stringify(state));
    return state;
  } catch (e) {
    const state = { ...readAutoBackupState(), error: (e as Error).message };
    localStorage.setItem(AUTO_KEY, JSON.stringify(state));
    return state;
  }
};

/** Runs the backup if the last one is more than a week old. */
export const autoBackupIfDue = async (data: unknown) => {
  const { at } = readAutoBackupState();
  if (at && Date.now() - new Date(at).getTime() < WEEK) return;
  await runAutoBackup(data);
};

/** Shares a PNG (data URL): share sheet on Android, download in a browser. */
export const shareImage = async (dataUrl: string, fileName: string, title: string) => {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: dataUrl.split(',')[1],
      directory: Directory.Cache,
    });
    await Share.share({ title, files: [uri] });
    return;
  }
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  a.click();
};
