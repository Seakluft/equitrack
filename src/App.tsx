import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChartNoAxesColumn, ChevronLeft, ChevronRight, Settings2, Trophy } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { currentSeasonYear, getLessonDates, isHolidayDate, seasonBounds, seasonLabel } from './utils/dateUtils';
import { WEEKDAYS } from './constants';
import CalendarView, { SCROLL_TO_NEXT } from './components/CalendarView';
import { ToastProvider } from './context/ToastContext';
import { haptic } from './utils/haptics';
import { autoBackupIfDue } from './utils/backup';
import StatsView from './components/StatsView';
import CompetitionsView from './components/CompetitionsView';
import SettingsView from './components/SettingsView';
import SetupScreen from './components/SetupScreen';
import Celebration from './components/Celebration';
import Horseshoe from './components/Horseshoe';
import Art from './components/Art';
import type { ArtName } from './assets/art';
import type { Competition } from './types';

type Tab = 'calendar' | 'competitions' | 'stats' | 'settings';

const TABS: { id: Tab; label: string; icon: typeof CalendarDays }[] = [
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
  { id: 'competitions', label: 'Concours', icon: Trophy },
  { id: 'stats', label: 'Statistiques', icon: ChartNoAxesColumn },
  { id: 'settings', label: 'Réglages', icon: Settings2 },
];

/** Calendar header follows the time of year; summer keeps the original dawn arena. */
const seasonalCalendarArt = (month = new Date().getMonth()): ArtName => {
  if (month === 11 || month <= 1) return 'header-calendar-winter';
  if (month <= 4) return 'header-calendar-spring';
  if (month <= 7) return 'header-calendar';
  return 'header-calendar-autumn';
};

const artFor = (tab: Tab): ArtName => {
  if (tab === 'calendar') return seasonalCalendarArt();
  if (tab === 'competitions') return 'header-competitions';
  return `header-${tab}`;
};

const competitionsLabel = (list: Competition[]) => {
  if (!list.length) return 'Engagements, résultats et classements';
  const podiums = list.filter((c) => c.rank && c.rank <= 3).length;
  return `${list.length} concours${podiums ? ` · ${podiums} podium${podiums > 1 ? 's' : ''}` : ''}`;
};

const daysLabel = (days: number[]) => {
  const names = WEEKDAYS.filter((d) => days.includes(d.value)).map((d) => d.long);
  // "mercredi", "mercredi et le samedi", "lundi, le mercredi et le samedi"
  const withArticle = names.map((n, i) => (i ? `le ${n}` : n));
  return withArticle.length > 1
    ? `${withArticle.slice(0, -1).join(', ')} et ${withArticle[withArticle.length - 1]}`
    : withArticle[0];
};

const AppContent: React.FC = () => {
  const { settings, holidays, competitions, exportFull } = useApp();
  const [tab, setTab] = useState<Tab>('calendar');
  const [seasonYear, setSeasonYear] = useState(currentSeasonYear);
  // Direction of the last move, so views and the season label slide the right way.
  const [tabDir, setTabDir] = useState<'left' | 'right'>('right');
  const [seasonDir, setSeasonDir] = useState<'up' | 'down'>('up');
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  const goTo = (next: Tab) => {
    if (next === tab) {
      // Tapping the current tab again: calendar → back to the next lesson, others → top.
      if (tab === 'calendar') window.dispatchEvent(new Event(SCROLL_TO_NEXT));
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    haptic();
    setTabDir(TABS.findIndex((t) => t.id === next) > tabIndex ? 'right' : 'left');
    setTab(next);
  };

  const shiftSeason = (delta: number) => {
    setSeasonDir(delta > 0 ? 'up' : 'down');
    setSeasonYear((y) => y + delta);
  };

  // Weekly copy in Documents/EquiTrack, a few seconds after launch (Android only).
  useEffect(() => {
    if (!settings.configured || !settings.autoBackup) return;
    const t = setTimeout(async () => void autoBackupIfDue(await exportFull()), 4000);
    return () => clearTimeout(t);
    // Once per launch: later changes wait for next week's backup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.configured, settings.autoBackup]);

  // The calendar scrolls itself to the next lesson; other tabs start at the top.
  useEffect(() => {
    if (tab !== 'calendar') window.scrollTo({ top: 0 });
  }, [tab]);

  const lessonDates = useMemo(() => {
    const { start, end } = seasonBounds(seasonYear);
    return getLessonDates(start, end, settings.lessonDays).filter((d) => !isHolidayDate(d, holidays));
  }, [seasonYear, settings.lessonDays, holidays]);

  if (!settings.configured) return <SetupScreen />;

  return (
    <div className="shell">
      <header className="hero">
        {/* One illustration per tab; the active one fades in over the others. */}
        <div className="hero-art" aria-hidden="true">
          {TABS.map(({ id }) => (
            <Art key={id} name={artFor(id)} className={tab === id ? 'is-active' : ''} />
          ))}
        </div>
        <div className="hero-top">
          <div className="brand">
            <span className="brand-mark">
              <Horseshoe size={18} />
            </span>
            EquiTrack
          </div>
          {(tab === 'calendar' || tab === 'stats') && (
            <div className="season-switch">
              <button aria-label="Saison précédente" onClick={() => shiftSeason(-1)}>
                <ChevronLeft size={18} />
              </button>
              <span className="season-label">
                <span key={seasonYear} className={`season-${seasonDir}`}>
                  {seasonLabel(seasonYear)}
                </span>
              </span>
              <button aria-label="Saison suivante" onClick={() => shiftSeason(1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
        <h1 className="hero-title title-in" key={tab}>
          {tab === 'calendar' && (
            <>
              Ma saison <em>à cheval</em>
            </>
          )}
          {tab === 'competitions' && (
            <>
              Mes <em>concours</em>
            </>
          )}
          {tab === 'stats' && (
            <>
              Mes <em>progrès</em>
            </>
          )}
          {tab === 'settings' && (
            <>
              Mon <em>écurie</em>
            </>
          )}
        </h1>
        <p className="hero-sub">
          {tab === 'competitions' ? (
            competitionsLabel(competitions)
          ) : (
            <>
              Le {daysLabel(settings.lessonDays)} ·{' '}
              {settings.skipHolidays ? settings.zone.replace('Zone', 'zone') : 'toute l’année'} · {lessonDates.length} cours
            </>
          )}
        </p>
      </header>

      <main key={`${tab}-${seasonYear}`} className={`view view-${tabDir}`}>
        {tab === 'calendar' && <CalendarView dates={lessonDates} range={seasonBounds(seasonYear)} />}
        {tab === 'competitions' && <CompetitionsView />}
        {tab === 'stats' && (
          <div style={{ paddingTop: 28 }}>
            <StatsView seasonYear={seasonYear} dates={lessonDates} />
          </div>
        )}
        {tab === 'settings' && (
          <div style={{ paddingTop: 28 }}>
            <SettingsView />
          </div>
        )}
      </main>

      <Celebration />

      <nav className="nav" aria-label="Navigation">
        <span className="nav-pill" style={{ transform: `translateX(${tabIndex * 100}%)` }} />
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={tab === id ? 'active' : ''} aria-current={tab === id} onClick={() => goTo(id)}>
            <Icon size={20} strokeWidth={tab === id ? 2.3 : 1.9} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
};

const App: React.FC = () => (
  <AppProvider>
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  </AppProvider>
);

export default App;
