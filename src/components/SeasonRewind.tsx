import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toPng } from 'html-to-image';
import { RotateCcw, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { GROUP_ART } from '../disciplines';
import type { ArtName } from '../assets/art';
import { computeRewind } from '../utils/rewind';
import { rankLabel } from '../utils/competitions';
import { shareImage } from '../utils/backup';
import { useCountUp } from '../utils/useCountUp';
import { haptic } from '../utils/haptics';
import Art from './Art';
import HorseAvatar from './HorseAvatar';
import Horseshoe from './Horseshoe';

const SLIDE_MS = 6000;

let openRewinds = 0;

const Big: React.FC<{ value: number; suffix?: string }> = ({ value, suffix }) => {
  const v = useCountUp(value, 1400);
  return (
    <div className="rw-big">
      {Math.round(v).toLocaleString('fr-FR')}
      {suffix && <small>{suffix}</small>}
    </div>
  );
};

interface Slide {
  id: string;
  art: ArtName;
  tone: 'forest' | 'leather';
  body: React.ReactNode;
}

/** "Ma saison en selle": a story-style recap of the season, ending on a card to share. */
const SeasonRewind: React.FC<{ seasonYear: number; onClose: () => void }> = ({ seasonYear, onClose }) => {
  const { lessons, horses, competitions, settings } = useApp();
  const toast = useToast();
  const r = useMemo(
    () => computeRewind(seasonYear, lessons, horses, competitions, settings),
    [seasonYear, lessons, horses, competitions, settings],
  );
  const [index, setIndex] = useState(0);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  const slides = useMemo(() => {
    const list: Slide[] = [
      {
        id: 'intro',
        art: 'welcome',
        tone: 'forest',
        body: (
          <>
            <div className="rw-kicker">EquiTrack · Rewind</div>
            <h1 className="rw-title">
              Ta saison
              <br />
              <em>{r.season}</em>
              <br />
              en selle
            </h1>
            <p className="rw-text">{r.sessions ? 'On remonte le temps ensemble ?' : 'Pas encore de séance cette saison.'}</p>
          </>
        ),
      },
    ];
    if (!r.sessions) return list;
    list.push({
      id: 'sessions',
      art: 'header-calendar',
      tone: 'forest',
      body: (
        <>
          <div className="rw-kicker">Cette saison, tu es monté·e</div>
          <Big value={r.sessions} />
          <div className="rw-label">séance{r.sessions > 1 ? 's' : ''}</div>
          <p className="rw-text">
            Soit <strong>{r.hours} heure{r.hours > 1 ? 's' : ''}</strong> à cheval
            {r.firstDate ? `, depuis le ${r.firstDate}` : ''}.
          </p>
        </>
      ),
    });
    if (r.horse) {
      list.push({
        id: 'horse',
        art: 'header-settings',
        tone: 'leather',
        body: (
          <>
            <div className="rw-kicker">Le cheval le plus monté</div>
            <div className="rw-horse">
              <HorseAvatar horse={r.horse.horse} size={168} />
            </div>
            <h2 className="rw-name">{r.horse.horse?.name ?? 'Un cheval disparu'}</h2>
            <p className="rw-text">
              <strong>{r.horse.count} séances</strong> ensemble, soit {r.horse.share} % de ta saison
              {r.horsesCount > 1 ? `, parmi ${r.horsesCount} chevaux` : ''}.
            </p>
          </>
        ),
      });
    }
    if (r.discipline) {
      list.push({
        id: 'discipline',
        art: GROUP_ART[r.discipline.info.group],
        tone: 'forest',
        body: (
          <>
            <div className="rw-kicker">La discipline la plus pratiquée</div>
            <h2 className="rw-name">{r.discipline.info.label}</h2>
            <p className="rw-text">
              <strong>{r.discipline.count} séances</strong>
              {r.disciplinesCount > 1 ? `, et ${r.disciplinesCount - 1} autre${r.disciplinesCount > 2 ? 's' : ''} discipline${r.disciplinesCount > 2 ? 's' : ''} explorée${r.disciplinesCount > 2 ? 's' : ''}` : ''}.
            </p>
          </>
        ),
      });
    }
    list.push({
      id: 'streak',
      art: 'header-stats',
      tone: 'leather',
      body: (
        <>
          <div className="rw-kicker">Ta plus belle série</div>
          <Big value={r.streak} />
          <div className="rw-label">séance{r.streak > 1 ? 's' : ''} d'affilée sans en manquer une</div>
          {r.busiestMonth && (
            <p className="rw-text">
              Ton mois le plus intense : <strong>{r.busiestMonth.label}</strong>, avec {r.busiestMonth.count} séance
              {r.busiestMonth.count > 1 ? 's' : ''}.
            </p>
          )}
        </>
      ),
    });
    if (r.shows.count) {
      list.push({
        id: 'shows',
        art: 'header-competitions',
        tone: 'forest',
        body: (
          <>
            <div className="rw-kicker">Sur les terrains de concours</div>
            <Big value={r.shows.count} />
            <div className="rw-label">concours couru{r.shows.count > 1 ? 's' : ''}</div>
            {r.shows.best && (
              <div className="rw-medal">
                <span className={`rank rank-${Math.min(r.shows.best, 3)}`}>
                  <strong>{rankLabel(r.shows.best)}</strong>
                </span>
                <p className="rw-text">
                  meilleure place
                  {r.shows.podiums ? ` · ${r.shows.podiums} podium${r.shows.podiums > 1 ? 's' : ''}` : ''}
                </p>
              </div>
            )}
          </>
        ),
      });
    }
    list.push({
      id: 'falls',
      art: 'discipline-bases',
      tone: 'forest',
      body: r.falls ? (
        <>
          <div className="rw-kicker">Les chutes</div>
          <Big value={r.falls} />
          <div className="rw-label">chute{r.falls > 1 ? 's' : ''} cette saison</div>
          <p className="rw-text">
            Et à chaque fois, tu es remonté·e en selle. <strong>{r.cleanSessions} séances</strong> sans aucune chute.
          </p>
        </>
      ) : (
        <>
          <div className="rw-kicker">Les chutes</div>
          <Big value={0} />
          <div className="rw-label">chute cette saison</div>
          <p className="rw-text">
            <strong>{r.cleanSessions} séances</strong> sans jamais quitter la selle. Bravo.
          </p>
        </>
      ),
    });
    list.push({
      id: 'fun',
      art: 'empty',
      tone: 'leather',
      body: (
        <>
          <div className="rw-kicker">Le saviez-vous ?</div>
          <Big value={r.calories} suffix="kcal" />
          <p className="rw-text">
            Brûlées en selle, soit l'équivalent de <strong>{r.croissants} croissants</strong>. Bien mérités.
          </p>
        </>
      ),
    });
    list.push({ id: 'card', art: 'celebration', tone: 'leather', body: null });
    return list;
  }, [r]);

  const last = slides.length - 1;
  const go = useCallback(
    (to: number) => {
      setIndex(Math.max(0, Math.min(last, to)));
      haptic();
    },
    [last],
  );

  // Auto-advance like stories; the final card stays.
  useEffect(() => {
    if (index >= last) return;
    const t = setTimeout(() => setIndex((i) => Math.min(last, i + 1)), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, last]);

  // Android back button and Escape close the rewind. Like the sheets, the history entry is
  // removed after a tick, so React StrictMode's unmount/remount keeps it.
  useEffect(() => {
    openRewinds += 1;
    if (!history.state?.rewind) history.pushState({ rewind: true }, '');
    const onPop = () => closeRef.current();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      openRewinds -= 1;
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      setTimeout(() => {
        if (openRewinds === 0) {
          document.body.style.overflow = '';
          if (history.state?.rewind) history.back();
        }
      }, 0);
    };
  }, []);

  const share = async () => {
    if (!cardRef.current) return;
    setSharing(true);
    try {
      const png = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      await shareImage(png, `equitrack-saison-${r.season.replace("–", "-")}.png`, 'Ma saison en selle');
    } catch (e) {
      toast(`Partage impossible : ${(e as Error).message}`);
    } finally {
      setSharing(false);
    }
  };

  const slide = slides[index];

  return createPortal(
    <div className={`rewind tone-${slide.tone}`} role="dialog" aria-modal="true" aria-label="Ma saison en selle">
      <div className="rw-bg" key={`bg-${slide.id}`}>
        <Art name={slide.art} />
      </div>

      <div className="rw-progress">
        {slides.map((s, i) => (
          <span key={s.id} className={i < index ? 'done' : i === index ? 'now' : ''}>
            <i style={i === index && index < last ? { animationDuration: `${SLIDE_MS}ms` } : undefined} />
          </span>
        ))}
      </div>
      <button className="rw-close" aria-label="Fermer" onClick={onClose}>
        <X size={22} />
      </button>

      {slide.id !== 'card' ? (
        <>
          <div className="rw-slide" key={slide.id}>
            {slide.body}
          </div>
          <button className="rw-tap rw-prev" aria-label="Précédent" onClick={() => go(index - 1)} />
          <button className="rw-tap rw-next" aria-label="Suivant" onClick={() => go(index + 1)} />
        </>
      ) : (
        <div className="rw-slide rw-final" key="card">
          <div className="rw-card" ref={cardRef}>
            <div className="rw-card-head">
              <Horseshoe size={22} />
              <span>EquiTrack</span>
            </div>
            <div className="rw-card-title">
              Ma saison <em>{r.season}</em>
            </div>
            {r.horse && (
              <div className="rw-card-horse">
                <HorseAvatar horse={r.horse.horse} size={74} />
                <div>
                  <small>Cheval le plus monté</small>
                  <strong>{r.horse.horse?.name ?? '—'}</strong>
                </div>
              </div>
            )}
            <div className="rw-card-grid">
              <div>
                <strong>{r.sessions}</strong>
                <small>séances</small>
              </div>
              <div>
                <strong>{r.hours} h</strong>
                <small>à cheval</small>
              </div>
              <div>
                <strong>{r.streak}</strong>
                <small>série record</small>
              </div>
              <div>
                <strong>{r.shows.podiums}</strong>
                <small>podium{r.shows.podiums > 1 ? 's' : ''}</small>
              </div>
            </div>
            {r.discipline && (
              <div className="rw-card-foot">
                Discipline la plus pratiquée · <strong>{r.discipline.info.label}</strong>
              </div>
            )}
          </div>
          <div className="rw-actions">
            <button className="btn btn-primary" onClick={share} disabled={sharing}>
              <Share2 size={18} /> {sharing ? 'Préparation…' : 'Partager'}
            </button>
            <button className="btn btn-ghost" onClick={() => go(0)}>
              <RotateCcw size={18} /> Revoir
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
};

export default SeasonRewind;
