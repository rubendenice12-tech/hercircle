// Écran Résumé : besoin reformulé et modifiable, puis « Créer ma fiche ».
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QUESTIONS from '../../server/data/questions.json';
import { useStore, useToast } from '../lib/store.jsx';
import { Pic } from '../components/Pic.jsx';

const labelOf = (key, value) => QUESTIONS.find((q) => q.key === key)?.options.find((o) => o.value === value)?.label;
const MAX = 600;

export default function Summary() {
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [text, setText] = useState(state.fiche?.fields?.situation || state.checkin?.summary || '');

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow empty">
        <div className="empty__icon" aria-hidden="true"><Pic e="📝" /></div>
        <h1>Pas encore de résumé</h1>
        <p>Faites d’abord le point en cinq questions.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  function createFiche() {
    const fiche = state.fiche || { id: null, hidden: [], fields: {} };
    update({ fiche: { ...fiche, fields: { ...fiche.fields, situation: text } } });
    toast('Votre fiche médicale est prête');
    navigate('/app/fiche');
  }

  return (
    <div className="screen screen--narrow">
      <p className="eyebrow">Résumé</p>
      <h1>Voici ce que nous avons compris</h1>

      <label className="field">
        <span>Votre besoin, en quelques mots (vous pouvez le modifier)</span>
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX} />
      </label>
      <p className="counter">{text.length} / {MAX}</p>

      <div className="card">
        <h2 className="h3">Professionnels qui peuvent vous aider</h2>
        <p className="small muted">Touchez un métier pour voir les professionnels près de chez vous.</p>
        <ul className="tags">
          {state.checkin.recommended.map((r) => (
            <li key={r.profession}><Link to={`/app/professionnels?profession=${r.profession}`}>{r.label} →</Link></li>
          ))}
        </ul>
      </div>

      {state.answers?.reason === 'violences' && (
        <div className="card vault-promo">
          <h2 className="h3"><Pic e="🛡️" /> Contacts et démarches</h2>
          <p className="small">Le 3919 vous écoute jour et nuit. La rubrique Violences explique comment consulter, garder des preuves et porter plainte.</p>
          <div className="row" style={{ marginBottom: 0 }}>
            <Link className="btn btn--primary btn--sm" to="/app/violences">Voir les démarches</Link>
          </div>
        </div>
      )}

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

      <div className="card">
        <h2 className="h3"><Pic e="🩺" /> Précisions pour votre médecin</h2>
        {Object.keys(state.details || {}).length > 0
          ? <p className="small">Vos précisions sont prêtes : âge, symptômes, antécédents, attentes. Elles seront traduites en langage médical dans votre fiche.</p>
          : <p className="small">Ajoutez votre âge, vos symptômes et vos attentes : la fiche sera plus complète pour votre médecin.</p>}
        <Link className="btn btn--soft btn--sm" to="/app/point/precisions">{Object.keys(state.details || {}).length > 0 ? 'Modifier mes précisions' : 'Ajouter des précisions'}</Link>
      </div>

      <button className="btn btn--primary btn--lg" onClick={createFiche}>Créer ma fiche médicale →</button>
    </div>
  );
}
