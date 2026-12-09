import React, { useEffect, useState } from 'react';
import { ChevronRight, Search, WifiOff } from 'lucide-react';
import type { Horse } from '../types';
import { getEquide, prettyBreed, searchEquides, sexLabel, titleCase, type EquideHit } from '../utils/equides';

interface Props {
  /** Fields read from the register, merged into the horse being edited. */
  onPick: (fields: Partial<Horse>) => void;
}

type State = { kind: 'idle' } | { kind: 'loading' } | { kind: 'done'; hits: EquideHit[] } | { kind: 'error'; message: string };

/**
 * Optional search in the French horse register (IFCE – SIRE, via API Équidés) to fill in the
 * horse's profile. Needs a connection; without one it says so and the form stays usable.
 */
const HorseLookup: React.FC<Props> = ({ onPick }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [picking, setPicking] = useState<string | null>(null);

  // Debounced search, cancelled when the query changes.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setState({ kind: 'loading' });
      try {
        setState({ kind: 'done', hits: await searchEquides(q, ctrl.signal) });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setState({
          kind: 'error',
          message: navigator.onLine ? (e as Error).message : 'Pas de connexion : remplissez la fiche à la main.',
        });
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const pick = async (hit: EquideHit) => {
    setPicking(hit.id);
    try {
      const r = await getEquide(hit.id);
      const parents = [r.pere?.nom, r.mere?.nom].filter(Boolean).map((n) => titleCase(n!));
      onPick({
        name: titleCase(r.nom),
        breed: prettyBreed(r.race),
        coat: r.robe,
        birthYear: r.annee_naissance,
        sex: sexLabel(r.sexe),
        pedigree: parents.length === 2 ? `Par ${parents[0]} et ${parents[1]}` : undefined,
        ifceUrl: r.url,
      });
      setOpen(false);
      setQuery('');
      setState({ kind: 'idle' });
    } catch (e) {
      setState({ kind: 'error', message: (e as Error).message });
    } finally {
      setPicking(null);
    }
  };

  if (!open) {
    return (
      <button className="lookup-open" onClick={() => setOpen(true)}>
        <Search size={17} />
        <span>
          <strong>Retrouver ce cheval dans le fichier IFCE</strong>
          <small>Race, robe, âge et origines remplis automatiquement · facultatif</small>
        </span>
        <ChevronRight size={18} />
      </button>
    );
  }

  const showResults = query.trim().length >= 2;

  return (
    <div className="lookup">
      <div className="input-suffix">
        <input
          className="input"
          autoFocus
          placeholder="Nom du cheval (ex. Quabar des Monceaux)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length < 2) setState({ kind: 'idle' });
          }}
        />
        <span>
          <Search size={18} />
        </span>
      </div>

      {showResults && state.kind === 'loading' && <p className="hint">Recherche…</p>}
      {showResults && state.kind === 'error' && (
        <p className="hint lookup-error">
          <WifiOff size={14} /> {state.message}
        </p>
      )}
      {showResults && state.kind === 'done' && !state.hits.length && (
        <p className="hint">Aucun cheval trouvé à ce nom. Vérifiez l'orthographe ou remplissez la fiche à la main.</p>
      )}
      {showResults && state.kind === 'done' && state.hits.length > 0 && (
        <div className="lookup-list">
          {state.hits.map((h) => (
            <button key={h.id} className="lookup-item" onClick={() => pick(h)} disabled={!!picking}>
              <span>
                <strong>{titleCase(h.nom)}</strong>
                <small>{[prettyBreed(h.race), sexLabel(h.sexe), h.annee_naissance].filter(Boolean).join(' · ')}</small>
              </span>
              {picking === h.id ? <span className="lookup-wait">…</span> : <ChevronRight size={18} />}
            </button>
          ))}
        </div>
      )}

      <button className="btn-link" onClick={() => setOpen(false)}>
        Fermer la recherche
      </button>
    </div>
  );
};

export default HorseLookup;
