/**
 * Every riding discipline offered in the selector.
 * `id` is what lessons store: the first six keep the ids of the earlier versions
 * (Jumping, Dressage, Flatwork, Trail, Vaulting, Other) so saved lessons stay valid.
 * `met` is the metabolic equivalent used for the calorie estimate.
 */
export interface DisciplineInfo {
  id: string;
  label: string;
  emoji: string;
  met: number;
  group: DisciplineGroup;
}

export type DisciplineGroup =
  | 'Les bases'
  | 'Olympiques & sportives'
  | 'Extérieur & nature'
  | 'Jeux & sports collectifs'
  | 'Traditions & styles'
  | 'Artistique & attelage'
  | 'Autour du cheval';

export const DISCIPLINE_GROUPS: DisciplineGroup[] = [
  'Les bases',
  'Olympiques & sportives',
  'Extérieur & nature',
  'Jeux & sports collectifs',
  'Traditions & styles',
  'Artistique & attelage',
  'Autour du cheval',
];

export const DISCIPLINES: DisciplineInfo[] = [
  // Les bases
  { id: 'Flatwork', label: 'Travail sur le plat', emoji: '🐎', met: 3.5, group: 'Les bases' },
  { id: 'Gymnastique', label: 'Gymnastique / barres au sol', emoji: '📏', met: 4.5, group: 'Les bases' },
  { id: 'Longe', label: 'Travail à la longe', emoji: '🌀', met: 3.0, group: 'Les bases' },
  { id: 'TravailPied', label: 'Travail à pied', emoji: '🚶', met: 2.5, group: 'Les bases' },
  { id: 'Ethologie', label: 'Équitation éthologique', emoji: '🤝', met: 2.5, group: 'Les bases' },

  // Olympiques & sportives
  { id: 'Jumping', label: "Saut d'obstacles (CSO)", emoji: '🏇', met: 5.5, group: 'Olympiques & sportives' },
  { id: 'Dressage', label: 'Dressage', emoji: '🎩', met: 4.0, group: 'Olympiques & sportives' },
  { id: 'CCE', label: 'Concours complet (CCE)', emoji: '🏆', met: 6.0, group: 'Olympiques & sportives' },
  { id: 'Cross', label: 'Cross', emoji: '🌳', met: 6.5, group: 'Olympiques & sportives' },
  { id: 'Hunter', label: 'Hunter', emoji: '🎯', met: 5.0, group: 'Olympiques & sportives' },
  { id: 'ParaDressage', label: 'Para-dressage', emoji: '♿', met: 3.5, group: 'Olympiques & sportives' },
  { id: 'Endurance', label: 'Endurance', emoji: '⏱️', met: 6.0, group: 'Olympiques & sportives' },
  { id: 'Courses', label: 'Courses / galop', emoji: '💨', met: 7.0, group: 'Olympiques & sportives' },

  // Extérieur & nature
  { id: 'Trail', label: 'Balade / randonnée', emoji: '🌲', met: 3.0, group: 'Extérieur & nature' },
  { id: 'TREC', label: 'TREC', emoji: '🧭', met: 4.0, group: 'Extérieur & nature' },
  { id: 'MountainTrail', label: 'Mountain trail', emoji: '⛰️', met: 4.0, group: 'Extérieur & nature' },
  { id: 'Plage', label: 'Galop sur la plage', emoji: '🌊', met: 5.5, group: 'Extérieur & nature' },
  { id: 'SkiJoering', label: 'Ski-joëring', emoji: '⛷️', met: 6.0, group: 'Extérieur & nature' },

  // Jeux & sports collectifs
  { id: 'PonyGames', label: 'Pony-games', emoji: '🎪', met: 6.0, group: 'Jeux & sports collectifs' },
  { id: 'HorseBall', label: 'Horse-ball', emoji: '🏐', met: 7.0, group: 'Jeux & sports collectifs' },
  { id: 'Polo', label: 'Polo', emoji: '🏑', met: 7.0, group: 'Jeux & sports collectifs' },
  { id: 'Polocrosse', label: 'Polocrosse', emoji: '🥍', met: 6.5, group: 'Jeux & sports collectifs' },
  { id: 'Equifun', label: 'Equifun', emoji: '🎈', met: 4.5, group: 'Jeux & sports collectifs' },
  { id: 'TirArc', label: "Tir à l'arc à cheval", emoji: '🏹', met: 4.5, group: 'Jeux & sports collectifs' },
  { id: 'TentPegging', label: 'Tent pegging', emoji: '🗡️', met: 5.0, group: 'Jeux & sports collectifs' },

  // Traditions & styles
  { id: 'Western', label: 'Western', emoji: '🤠', met: 4.0, group: 'Traditions & styles' },
  { id: 'Reining', label: 'Reining', emoji: '🌪️', met: 5.0, group: 'Traditions & styles' },
  { id: 'Barrel', label: 'Barrel racing', emoji: '🛢️', met: 6.0, group: 'Traditions & styles' },
  { id: 'EquitationTravail', label: 'Équitation de travail', emoji: '🐂', met: 4.5, group: 'Traditions & styles' },
  { id: 'Camarguaise', label: 'Équitation camarguaise', emoji: '🦩', met: 4.0, group: 'Traditions & styles' },
  { id: 'Islandaise', label: 'Équitation islandaise (tölt)', emoji: '🧊', met: 4.0, group: 'Traditions & styles' },
  { id: 'Amazone', label: 'Monte en amazone', emoji: '👒', met: 3.5, group: 'Traditions & styles' },
  { id: 'TraditionFrancaise', label: 'Tradition française / haute école', emoji: '⚜️', met: 4.0, group: 'Traditions & styles' },

  // Artistique & attelage
  { id: 'Vaulting', label: 'Voltige', emoji: '🤸', met: 5.0, group: 'Artistique & attelage' },
  { id: 'Spectacle', label: 'Équitation de spectacle', emoji: '🎭', met: 4.0, group: 'Artistique & attelage' },
  { id: 'Liberte', label: 'Travail en liberté', emoji: '🕊️', met: 2.5, group: 'Artistique & attelage' },
  { id: 'Attelage', label: 'Attelage', emoji: '🐴', met: 2.5, group: 'Artistique & attelage' },

  // Autour du cheval
  { id: 'Hippologie', label: 'Théorie / hippologie', emoji: '📚', met: 1.5, group: 'Autour du cheval' },
  { id: 'Soins', label: 'Soins & pansage', emoji: '🧽', met: 2.5, group: 'Autour du cheval' },
  { id: 'Other', label: 'Autre', emoji: '⭐', met: 3.5, group: 'Autour du cheval' },
];

/** Illustration shown at the top of the lesson sheet for each family (see src/assets/art). */
export const GROUP_ART = {
  'Les bases': 'discipline-bases',
  'Olympiques & sportives': 'discipline-sport',
  'Extérieur & nature': 'discipline-nature',
  'Jeux & sports collectifs': 'discipline-jeux',
  'Traditions & styles': 'discipline-traditions',
  'Artistique & attelage': 'discipline-attelage',
  'Autour du cheval': 'discipline-soins',
} as const satisfies Record<DisciplineGroup, string>;

const BY_ID = new Map(DISCIPLINES.map((d) => [d.id, d]));
const FALLBACK = BY_ID.get('Other')!;

export const getDiscipline = (id?: string): DisciplineInfo => (id && BY_ID.get(id)) || FALLBACK;

export const DEFAULT_DISCIPLINE = 'Flatwork';
