import React from 'react';
import type { Settings } from '../types';
import { WEEKDAYS, ZONES } from '../constants';

type Schedule = Pick<Settings, 'lessonDays' | 'skipHolidays' | 'zone'>;
type Part = 'days' | 'holidays' | 'zone';

interface Props {
  value: Schedule;
  onChange: (value: Schedule) => void;
  /** Render only some parts (the setup screen shows them as separate steps). */
  parts?: Part[];
}

/** Lesson days, holidays yes/no and school zone: shared by the setup screen and the settings. */
const ScheduleFields: React.FC<Props> = ({ value, onChange, parts = ['days', 'holidays', 'zone'] }) => {
  const toggleDay = (day: number) => {
    const has = value.lessonDays.includes(day);
    // Keep at least one day, otherwise the calendar would be empty.
    if (has && value.lessonDays.length === 1) return;
    const lessonDays = has ? value.lessonDays.filter((d) => d !== day) : [...value.lessonDays, day];
    onChange({ ...value, lessonDays });
  };

  return (
    <>
      {parts.includes('days') && (
        <div className="week" role="group" aria-label="Jours de cours">
          {WEEKDAYS.map((d) => (
            <button
              key={d.value}
              type="button"
              aria-pressed={value.lessonDays.includes(d.value)}
              aria-label={d.long}
              className={value.lessonDays.includes(d.value) ? 'on' : ''}
              onClick={() => toggleDay(d.value)}
            >
              <span>{d.short.charAt(0)}</span>
              <small>{d.short}</small>
            </button>
          ))}
        </div>
      )}

      {parts.includes('holidays') && (
        <div role="radiogroup" aria-label="Pendant les vacances scolaires" style={{ marginTop: parts[0] === 'holidays' ? 0 : 18 }}>
          <button
            type="button"
            role="radio"
            aria-checked={value.skipHolidays}
            className={`option ${value.skipHolidays ? 'on' : ''}`}
            onClick={() => onChange({ ...value, skipHolidays: true })}
          >
            <span className="radio" />
            <span>
              <strong>Pas de cours pendant les vacances</strong>
              <small>Les vacances scolaires sont retirées du calendrier</small>
            </span>
            
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!value.skipHolidays}
            className={`option ${!value.skipHolidays ? 'on' : ''}`}
            onClick={() => onChange({ ...value, skipHolidays: false })}
          >
            <span className="radio" />
            <span>
              <strong>Cours toute l'année</strong>
              <small>Vacances scolaires comprises</small>
            </span>
            
          </button>
        </div>
      )}

      {parts.includes('zone') && value.skipHolidays && (
        <div style={{ marginTop: parts[0] === 'zone' ? 0 : 18 }}>
          {parts.length > 1 && <span className="field-label">Zone de vacances scolaires</span>}
          <div className="strip" role="group" aria-label="Zone">
            {ZONES.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={value.zone === z}
                className={value.zone === z ? 'on' : ''}
                onClick={() => onChange({ ...value, zone: z })}
              >
                {z}
              </button>
            ))}
          </div>
          <p className="hint">
            Le samedi qui ouvre les vacances garde son cours ; les jours suivants sont masqués jusqu'à la rentrée.
          </p>
        </div>
      )}
    </>
  );
};

export default ScheduleFields;
