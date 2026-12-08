import React, { useMemo, useState } from 'react';
import { format, startOfDay } from 'date-fns';
import { useApp } from '../context/AppContext';
import { getDiscipline } from '../disciplines';
import { seasonBounds, seasonLabel } from '../utils/dateUtils';
import HorseAvatar from './HorseAvatar';
import GroupThumb from './GroupThumb';
import SeasonRewind from './SeasonRewind';
import Art from './Art';
import { useCountUp } from '../utils/useCountUp';
import { rankLabel } from '../utils/competitions';

interface Props {
  seasonYear: number;
  dates: Date[]; // lesson dates of the season shown in the calendar
}

const fmt = (n: number, digits = 0) =>
  n.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

const StatsView: React.FC<Props> = ({ seasonYear, dates }) => {
  const { lessons, horses, settings, competitions } = useApp();
  const [scope, setScope] = useState<'season' | 'all'>('season');
  const [horseFilter, setHorseFilter] = useState('');
  const [rewind, setRewind] = useState(false);

  const stats = useMemo(() => {
    const { start, end } = seasonBounds(seasonYear);
    const inSeason = (date: string) => date >= start && date <= end;
    const scoped = lessons.filter((l) => scope === 'all' || inSeason(l.date));
    const present = scoped.filter((l) => l.isPresent && (!horseFilter || l.horseId === horseFilter));
    // A lesson cancelled by the club is neither attended nor missed.
    const absent = scoped.filter((l) => !l.isPresent && !l.cancelled).length;
    const presentAll = scoped.filter((l) => l.isPresent).length;

    const minutes = present.reduce((sum, l) => sum + l.duration, 0);
    // kcal = MET × weight (kg) × hours
    const calories = present.reduce(
      (sum, l) => sum + getDiscipline(l.discipline).met * settings.weight * (l.duration / 60),
      0,
    );

    const count = (key: (l: (typeof present)[number]) => string | undefined) => {
      const map = new Map<string, number>();
      present.forEach((l) => {
        const k = key(l);
        if (k) map.set(k, (map.get(k) ?? 0) + 1);
      });
      return [...map.entries()].sort((a, b) => b[1] - a[1]);
    };

    // Cost per lesson: season price spread over the lessons attended this season.
    const attendedThisSeason = lessons.filter((l) => l.isPresent && inSeason(l.date)).length;
    const seasonCost = settings.licensePrice + settings.forfaitPrice;

    const today = format(startOfDay(new Date()), 'yyyy-MM-dd');
    const cancelledDates = new Set(lessons.filter((l) => l.cancelled).map((l) => l.date));
    const plannedDates = dates.map((d) => format(d, 'yyyy-MM-dd')).filter((d) => !cancelledDates.has(d));
    const pastPlanned = plannedDates.filter((d) => d <= today).length;

    return {
      present: present.length,
      absent,
      minutes,
      calories,
      byHorse: count((l) => l.horseId),
      byDiscipline: count((l) => l.discipline),
      costPerLesson: attendedThisSeason ? seasonCost / attendedThisSeason : null,
      attendance: absent + presentAll ? presentAll / (absent + presentAll) : null,
      falls: present.reduce((sum, l) => sum + (l.falls ?? 0), 0),
      cleanShare: present.length ? Math.round((present.filter((l) => !l.falls).length / present.length) * 100) : null,
      planned: plannedDates.length,
      pastPlanned,
    };
  }, [lessons, scope, horseFilter, seasonYear, dates, settings]);

  const present = useCountUp(stats.present);
  const hours = useCountUp(stats.minutes / 60);
  const calories = useCountUp(stats.calories, 1100);
  const cost = useCountUp(stats.costPerLesson ?? 0);
  const attendance = useCountUp((stats.attendance ?? 0) * 100);

  // Shows already run, in the same scope (season or all time) and for the selected horse.
  const { start: seasonStart, end: seasonEnd } = seasonBounds(seasonYear);
  const todayStr = format(startOfDay(new Date()), 'yyyy-MM-dd');
  const ran = competitions.filter(
    (c) =>
      c.date < todayStr &&
      (scope === 'all' || (c.date >= seasonStart && c.date <= seasonEnd)) &&
      (!horseFilter || c.horseId === horseFilter),
  );
  const ranks = ran.map((c) => c.rank).filter((r): r is number => !!r && r > 0);
  const shows = {
    count: ran.length,
    podiums: ranks.filter((r) => r <= 3).length,
    best: ranks.length ? Math.min(...ranks) : null,
  };

  const maxHorse = stats.byHorse[0]?.[1] ?? 1;
  const maxDiscipline = stats.byDiscipline[0]?.[1] ?? 1;
  const progress = scope === 'season' && stats.planned ? Math.min(1, stats.present / stats.planned) : null;

  return (
    <div className="content">
      <button className="rewind-entry fade-up" onClick={() => setRewind(true)}>
        <Art name="header-stats" />
        <div>
          <small>Rewind · saison {seasonLabel(seasonYear)}</small>
          <strong>Ma saison en selle</strong>
          <span>Ton cheval le plus monté, ta série record, tes podiums…</span>
        </div>
      </button>
      {rewind && <SeasonRewind seasonYear={seasonYear} onClose={() => setRewind(false)} />}

      <div className="filters" style={{ marginTop: 0 }}>
        <button className={`chip ${scope === 'season' ? 'on' : ''}`} onClick={() => setScope('season')}>
          Saison {seasonLabel(seasonYear)}
        </button>
        <button className={`chip ${scope === 'all' ? 'on' : ''}`} onClick={() => setScope('all')}>
          Tout
        </button>
        {horses.length > 1 &&
          horses.map((h) => (
            <button
              key={h.id}
              className={`chip ${horseFilter === h.id ? 'on' : ''}`}
              onClick={() => setHorseFilter(horseFilter === h.id ? '' : h.id)}
            >
              {h.name}
            </button>
          ))}
      </div>

      <div className="section">
        <div className="stat-hero fade-up">
          <div className="eyebrow">Séances montées</div>
          <div className="stat-hero-value">
            {Math.round(present)}
            {progress !== null && <small>/ {stats.planned}</small>}
          </div>
          {progress !== null && (
            <>
              <div className="progress">
                <div style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="stat-hero-foot">
                <span>{Math.round(progress * 100)} % de la saison</span>
                <span>{stats.planned - stats.pastPlanned} cours à venir</span>
              </div>
            </>
          )}
        </div>

        <div className="stat-grid">
          <div className="stat rise">
            <div className="stat-value">{fmt(hours, stats.minutes % 60 ? 1 : 0)} h</div>
            <div className="stat-label">à cheval</div>
          </div>
          <div className="stat rise">
            <div className="stat-value">{fmt(calories)}</div>
            <div className="stat-label">kcal dépensées (est.)</div>
          </div>
          <div className="stat rise">
            <div className="stat-value">{stats.costPerLesson === null ? '—' : `${fmt(cost, 2)} €`}</div>
            <div className="stat-label">par séance cette saison</div>
          </div>
          <div className="stat rise">
            <div className="stat-value">{stats.attendance === null ? '—' : `${Math.round(attendance)} %`}</div>
            <div className="stat-label">de présence</div>
          </div>
          <div className="stat rise">
            <div className="stat-value">{stats.falls}</div>
            <div className="stat-label">chute{stats.falls > 1 ? 's' : ''}</div>
          </div>
          <div className="stat rise">
            <div className="stat-value">{stats.cleanShare === null ? '—' : `${stats.cleanShare} %`}</div>
            <div className="stat-label">de séances sans chute</div>
          </div>
        </div>
      </div>

      {shows.count > 0 && (
        <div className="section">
          <div className="section-label">Concours</div>
          <div className="stat-grid three">
            <div className="stat rise">
              <div className="stat-value">{shows.count}</div>
              <div className="stat-label">concours courus</div>
            </div>
            <div className="stat rise">
              <div className="stat-value">{shows.podiums}</div>
              <div className="stat-label">podium{shows.podiums > 1 ? 's' : ''}</div>
            </div>
            <div className="stat rise">
              <div className="stat-value">{shows.best ? rankLabel(shows.best) : '—'}</div>
              <div className="stat-label">meilleure place</div>
            </div>
          </div>
        </div>
      )}

      <div className="section">
        <div className="section-label">Par cheval</div>
        <div className="card">
          {stats.byHorse.length ? (
            <div className="bars">
              {stats.byHorse.map(([id, n], i) => {
                const horse = horses.find((h) => h.id === id);
                return (
                  <div className="bar-row" key={id} style={{ '--i': i } as React.CSSProperties}>
                    <HorseAvatar horse={horse} size={36} />
                    <div className="bar-main">
                      <div className="bar-top">
                        <span>{horse?.name ?? 'Cheval supprimé'}</span>
                        <span>{n} séance{n > 1 ? 's' : ''}</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${(n / maxHorse) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="hint" style={{ margin: 0 }}>Choisissez un cheval sur vos séances pour le voir ici.</p>
          )}
        </div>
      </div>

      <div className="section">
        <div className="section-label">Par discipline</div>
        <div className="card">
          {stats.byDiscipline.length ? (
            <div className="bars">
              {stats.byDiscipline.map(([id, n], i) => {
                const d = getDiscipline(id);
                return (
                  <div className="bar-row" key={id} style={{ '--i': i } as React.CSSProperties}>
                    <GroupThumb group={d.group} size={36} />
                    <div className="bar-main">
                      <div className="bar-top">
                        <span>{d.label}</span>
                        <span>{n}</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill alt" style={{ width: `${(n / maxDiscipline) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="hint" style={{ margin: 0 }}>Aucune séance pour l'instant.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsView;
