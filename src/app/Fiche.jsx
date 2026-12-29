// Écran Fiche : une page, champs modifiables et supprimables, « Enregistrer ou imprimer ».
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';

const DEFAULT_QUESTIONS = [
  'Qu’est-ce qui m’inquiète le plus en ce moment ?',
  'Qu’est-ce que j’ai déjà essayé, et qu’est-ce qui a aidé ?',
  'Qu’est-ce que j’attends de ce rendez-vous ?',
].join('\n');

const FIELDS = [
  { key: 'situation', label: 'Ma situation', rows: 3 },
  { key: 'questions', label: 'Mes questions pour le rendez-vous', rows: 4 },
  { key: 'current', label: 'Ce que j’ai déjà fait ou essayé', rows: 2 },
  { key: 'notes', label: 'Notes personnelles', rows: 3 },
];

export default function Fiche() {
  const { state, update } = useStore();
  const initial = state.fiche?.fields || {};
  const [fields, setFields] = useState({
    situation: initial.situation ?? state.checkin?.summary ?? '',
    questions: initial.questions ?? DEFAULT_QUESTIONS,
    current: initial.current ?? (state.answers?.hasPro === 'oui' ? 'J’ai déjà un professionnel que j’apprécie.' : ''),
    notes: initial.notes ?? '',
  });
  const [hidden, setHidden] = useState(state.fiche?.hidden || []);
  const [status, setStatus] = useState('');

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow">
        <h1>Votre fiche</h1>
        <p>Votre fiche se remplit à partir de vos réponses. Commencez par faire le point.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  const visible = FIELDS.filter((f) => !hidden.includes(f.key));

  async function save() {
    setStatus('saving');
    const kept = Object.fromEntries(visible.map((f) => [f.key, fields[f.key]]));
    try {
      const res = await api.summary({ checkinId: state.checkin.id, answers: state.answers, fields: kept });
      update({ fiche: { id: res.id, fields, hidden, savedAt: res.createdAt } });
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="screen">
      <p className="eyebrow no-print">Étape 2 · Ma fiche</p>
      <h1 className="no-print">Ma fiche pour le rendez-vous</h1>
      <p className="lead no-print">Modifiez ce que vous voulez. Supprimez ce que vous ne souhaitez pas montrer.</p>

      <article className="fiche" aria-label="Fiche de rendez-vous">
        <header className="fiche__head">
          <img src="/logo.png" alt="hercircle" />
          <span>Fiche de rendez-vous · {new Date().toLocaleDateString('fr-FR')}</span>
        </header>
        {visible.map((f) => (
          <div key={f.key} className="fiche__field">
            <div className="fiche__label">
              <label htmlFor={`f-${f.key}`}>{f.label}</label>
              <button className="link-btn no-print" onClick={() => setHidden([...hidden, f.key])} aria-label={`Supprimer le champ « ${f.label} »`}>
                Supprimer
              </button>
            </div>
            <textarea id={`f-${f.key}`} rows={f.rows} value={fields[f.key]} maxLength={1000} onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })} />
            <p className="print-only fiche__print">{fields[f.key]}</p>
          </div>
        ))}
        {hidden.length > 0 && (
          <p className="no-print small">
            Champs supprimés : {hidden.map((k) => FIELDS.find((f) => f.key === k).label).join(', ')}.{' '}
            <button className="link-btn" onClick={() => setHidden([])}>Tout réafficher</button>
          </p>
        )}
      </article>

      <div className="row no-print">
        <button className="btn btn--primary grow" onClick={save} disabled={status === 'saving'}>
          {status === 'saving' ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        <button className="btn btn--ghost grow" onClick={() => window.print()}>Imprimer</button>
      </div>
      <p className="no-print" role="status">
        {status === 'saved' && '✓ Fiche enregistrée.'}
        {status === 'error' && 'La fiche n’a pas pu être enregistrée. Réessayez.'}
      </p>
      {status === 'saved' && (
        <Link className="btn btn--soft no-print" to={`/app/professionnels?profession=${state.checkin.recommended[0]?.profession || ''}`}>
          Étape 3 · Trouver un professionnel →
        </Link>
      )}
    </div>
  );
}
