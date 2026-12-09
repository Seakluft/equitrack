import React, { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { getRegisterDate } from '../utils/equides';
import Sheet from './Sheet';
import Horseshoe from './Horseshoe';

/** Build number set by the GitHub workflow (VITE_BUILD); "dev" when built locally. */
const BUILD = import.meta.env.VITE_BUILD ?? 'dev';

const Credit: React.FC<{ title: string; children: React.ReactNode; href?: string; link?: string }> = ({
  title,
  children,
  href,
  link,
}) => (
  <div className="credit">
    <strong>{title}</strong>
    <p>{children}</p>
    {href && (
      <a href={href} target="_blank" rel="noreferrer">
        {link ?? href.replace(/^https?:\/\//, '')} <ExternalLink size={12} />
      </a>
    )}
  </div>
);

/** About the app, and the sources of the data it uses (as their licences require). */
const AboutSheet: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  // The register date comes from the API; without a connection it simply isn't shown.
  const [registerDate, setRegisterDate] = useState<string | null>(null);
  useEffect(() => {
    getRegisterDate().then(setRegisterDate);
  }, []);

  return (
    <Sheet onClose={onClose} tall>
      {(close) => (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="eyebrow">À propos</div>
              <h2 style={{ textTransform: 'none' }}>EquiTrack</h2>
              <p>Version 1.0.{BUILD}</p>
            </div>
            <button className="icon-btn" aria-label="Fermer" onClick={close}>
              <X size={20} />
            </button>
          </div>

          <div className="sheet-body">
            <div className="about-intro">
              <Horseshoe size={34} />
              <p>
                Le carnet de bord du cavalier : cours, concours et progrès, sans compte et sans connexion. Vos données
                restent sur votre téléphone.
              </p>
            </div>

            <div className="sheet-section">
              <span className="field-label">Données utilisées</span>
              <Credit
                title="Fichier des équidés"
                href="https://infochevaux.ifce.fr"
                link="infochevaux.ifce.fr"
              >
                Recherche de chevaux : fiches publiques du fichier des équidés, Institut français du cheval et de
                l'équitation (IFCE) – département SIRE
                {registerDate ? `, extraction du ${registerDate}` : ''}. Données consultées via API Équidés (Collectif
                Pixel), service indépendant de l'IFCE. Licence Ouverte. Les fiches de l'IFCE font seules autorité.
              </Credit>
              <Credit
                title="Calendrier scolaire"
                href="https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire/"
                link="data.education.gouv.fr"
              >
                Vacances scolaires des zones A, B et C : ministère de l'Éducation nationale, jeu de données « Le
                calendrier scolaire », extrait le 8 décembre 2026 et inclus dans l'application. Licence Ouverte.
              </Credit>
              <Credit title="Estimation des calories">
                Calcul indicatif à partir des équivalents métaboliques (MET) inspirés du Compendium of Physical
                Activities, de votre poids et de la durée des séances.
              </Credit>
            </div>

            <div className="sheet-section">
              <span className="field-label">Création</span>
              <Credit title="Illustrations">Peintures générées avec Google Gemini pour EquiTrack.</Credit>
              <Credit title="Polices" href="https://fonts.google.com/specimen/Fraunces" link="Fraunces & Inter">
                Fraunces (Undercase Type) et Inter (Rasmus Andersson), sous licence SIL Open Font License, incluses dans
                l'application.
              </Credit>
              <Credit title="Icônes" href="https://lucide.dev" link="lucide.dev">
                Lucide, sous licence ISC.
              </Credit>
            </div>

            <p className="hint" style={{ textAlign: 'center', marginTop: 26 }}>
              Fait avec soin pour les cavaliers · EquiTrack
            </p>
          </div>
        </>
      )}
    </Sheet>
  );
};

export default AboutSheet;
