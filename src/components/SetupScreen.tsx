import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { useApp } from '../context/AppContext';
import ScheduleFields from './ScheduleFields';
import Horseshoe from './Horseshoe';
import Art from './Art';

/** Shown on first launch: lesson days, holidays and zone. Everything can be changed later. */
const SetupScreen: React.FC = () => {
  const { settings, updateSettings } = useApp();
  const [schedule, setSchedule] = useState({
    lessonDays: settings.lessonDays,
    skipHolidays: settings.skipHolidays,
    zone: settings.zone,
  });

  return (
    <div className="setup">
      <div className="setup-hero">
        <Art name="welcome" className="setup-art" />
        <div className="brand">
          <span className="brand-mark">
            <Horseshoe size={18} />
          </span>
          EquiTrack
        </div>
        <h1 className="fade-up">
          Votre saison
          <br />
          <em>à cheval.</em>
        </h1>
        <p className="fade-up" style={{ animationDelay: '80ms' }}>
          Trois questions pour préparer votre calendrier de cours.
        </p>
      </div>

      <div className="setup-body">
        <div className="setup-block fade-up" style={{ animationDelay: '120ms' }}>
          <div className="step">
            <b>1</b>
            <h3>Quels jours montez-vous ?</h3>
          </div>
          <div className="card">
            <ScheduleFields value={schedule} onChange={setSchedule} parts={['days']} />
          </div>
        </div>

        <div className="setup-block fade-up" style={{ animationDelay: '180ms' }}>
          <div className="step">
            <b>2</b>
            <h3>Et pendant les vacances ?</h3>
          </div>
          <ScheduleFields value={schedule} onChange={setSchedule} parts={['holidays']} />
        </div>

        {schedule.skipHolidays && (
          <div className="setup-block fade-up">
            <div className="step">
              <b>3</b>
              <h3>Votre zone scolaire</h3>
            </div>
            <div className="card">
              <ScheduleFields value={schedule} onChange={setSchedule} parts={['zone']} />
            </div>
          </div>
        )}

        <div className="setup-foot">
          <button
            className="btn btn-primary btn-block"
            style={{ padding: 16, fontSize: '1.05rem' }}
            onClick={() => {
              const finish = () => flushSync(() => updateSettings({ ...settings, ...schedule, configured: true }));
              // The transition is decorative: if the browser aborts it, the settings are still saved.
              if (document.startViewTransition) document.startViewTransition(finish).ready.catch(() => {});
              else finish();
            }}
          >
            Commencer
          </button>
          <p>Tout reste modifiable dans les réglages.</p>
        </div>
      </div>
    </div>
  );
};

export default SetupScreen;
