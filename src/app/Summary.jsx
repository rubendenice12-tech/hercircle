// Écran Résumé : besoin reformulé et modifiable, puis « Créer ma fiche ».
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QUESTIONS from '../../server/data/questions.json';
import { useStore } from '../lib/store.jsx';

const labelOf = (key, value) => QUESTIONS.find((q) => q.key === key)?.options.find((o) => o.value === value)?.label;

export default function Summary() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [text, setText] = useState(state.fiche?.fields?.situation || state.checkin?.summary || '');

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow">
        <h1>Pas encore de résumé</h1>
        <p>Faites d’abord le point en cinq questions.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  function createFiche() {
    const fiche = state.fiche || { id: null, hidden: [], fields: {} };
    update({ fiche: { ...fiche, fields: { ...fiche.fields, situation: text } } });
    navigate('/app/fiche');
  }

  return (
    <div className="screen screen--narrow">
      <p className="eyebrow">Résumé</p>
      <h1>Voici ce que nous avons compris</h1>

      <label className="field">
        <span>Votre besoin, en une phrase (vous pouvez le modifier)</span>
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={600} />
      </label>

      <div className="card card--soft">
        <h2 className="h3">Professionnels qui peuvent vous aider</h2>
        <ul className="tags">
          {state.checkin.recommended.map((r) => (
            <li key={r.profession}><Link to={`/app/professionnels?profession=${r.profession}`}>{r.label}</Link></li>
          ))}
        </ul>
      </div>

      <details className="answers">
        <summary>Revoir mes réponses</summary>
        <dl>
          {QUESTIONS.map((q) => (
            <div key={q.key}>
              <dt>{q.label}</dt>
              <dd>{labelOf(q.key, state.answers[q.key])}</dd>
            </div>
          ))}
        </dl>
        <Link to="/app/point">Modifier mes réponses</Link>
      </details>

      <button className="btn btn--primary btn--lg" onClick={createFiche}>Créer ma fiche</button>
    </div>
  );
}
