/**
 * Optional online lookup in the French horse register (IFCE – SIRE public records) through
 * API Équidés (https://api-equides.org, Collectif Pixel; no key, CORS open, ~50 req/s per IP).
 * Data: Licence Ouverte — the source and its update date are shown next to the search.
 * Everything here needs a connection; the app works without it.
 */

const BASE = 'https://api-equides.org/v1';

export interface EquideHit {
  id: string;
  nom: string;
  race?: string;
  sexe?: string;
  annee_naissance?: number;
}

export interface EquideRecord extends EquideHit {
  robe?: string;
  url?: string;
  pere?: { nom?: string };
  mere?: { nom?: string };
}

const getJson = async <T,>(path: string, signal?: AbortSignal): Promise<T> => {
  const res = await fetch(`${BASE}${path}`, { signal });
  if (!res.ok) throw new Error(res.status === 429 ? 'Trop de recherches, réessayez dans un instant.' : `Erreur ${res.status}`);
  return res.json() as Promise<T>;
};

/** Ranked suggestions for a name (accent- and case-insensitive prefixes). */
export const searchEquides = async (q: string, signal?: AbortSignal): Promise<EquideHit[]> =>
  (await getJson<{ resultats: EquideHit[] }>(`/search?q=${encodeURIComponent(q)}&limite=8`, signal)).resultats;

export const getEquide = (id: string, signal?: AbortSignal) =>
  getJson<EquideRecord>(`/equides/${encodeURIComponent(id)}`, signal);

/** Update date of the register extraction, for the source mention ("16 août 2026"). */
export const getRegisterDate = async (): Promise<string | null> => {
  try {
    const meta = await getJson<{ jeu_de_donnees?: { ingere_le?: string } }>('/meta');
    const d = meta.jeu_de_donnees?.ingere_le;
    return d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  } catch {
    return null;
  }
};

const PARTICLES = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'sur', 'sous']);

/** "FIDJI JAPPELOUP" → "Fidji Jappeloup", "QUABAR DES MONCEAUX" → "Quabar des Monceaux", "D'HUDSON" → "D'Hudson". */
export const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|[\s'’\-(])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase())
    .replace(/(\s)(\p{Lu}\p{Ll}*)(?=\s)/gu, (m, sp: string, word: string) =>
      PARTICLES.has(word.toLowerCase()) ? sp + word.toLowerCase() : m,
    );

// The register drops accents: put back the common ones in breed names.
const ACCENTS: [RegExp, string][] = [
  [/\bFrancais\b/g, 'Français'],
  [/\bFrancaise\b/g, 'Française'],
  [/\bEtranger\b/g, 'Étranger'],
  [/\bOrigine Non Constatee\b/gi, 'Origine non constatée'],
  [/\bIslandais\b/g, 'Islandais'],
  [/\bAnglo-Arabe\b/gi, 'Anglo-Arabe'],
];

/** "PONEY FRANCAIS DE SELLE" / "Poney Francais De Selle" → "Poney Français de Selle". */
export const prettyBreed = (race?: string) =>
  race ? ACCENTS.reduce((s, [re, to]) => s.replace(re, to), titleCase(race)) : undefined;

const SEX: Record<string, string> = { Male: 'Mâle', Femelle: 'Jument', Hongre: 'Hongre' };
export const sexLabel = (s?: string) => (s ? (SEX[s] ?? undefined) : undefined);
