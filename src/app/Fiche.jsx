// Écran Fiche : une page, champs modifiables et supprimables, « Enregistrer ou imprimer ».
// Interactif : brouillon gardé automatiquement, questions suggérées en un geste, copie, compteur.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';

const DEFAULT_QUESTIONS = [
  'Qu’est-ce qui m’inquiète le plus en ce moment ?',
  'Qu’est-ce que j’ai déjà essayé, et qu’est-ce qui a aidé ?',
  'Qu’est-ce que j’attends de ce rendez-vous ?',
].join('\n');

const SUGGESTIONS = {
  violences: ['Pouvez-vous constater mes blessures et me faire un certificat ?', 'Vers qui me tourner pour porter plainte ?', 'Pouvez-vous m’orienter vers une psychologue ou une association ?'],
  regles: ['Mes douleurs sont-elles normales ?', 'Faut-il faire des examens ?', 'Quelle contraception me conviendrait ?'],
  moral: ['Est-ce que je devrais voir un psychologue ?', 'Comment mieux dormir ?', 'Puis-je être arrêtée si je suis épuisée ?'],
  menopause: ['Ces symptômes viennent-ils de la ménopause ?', 'Quels traitements existent ?', 'Quels examens faire à mon âge ?'],
  pma: ['Quelles sont les prochaines étapes de mon parcours ?', 'Qu’est-ce qui est remboursé ?', 'Puis-je être accompagnée par un psychologue ?'],
  perte: ['Est-ce que c’est normal de me sentir comme ça ?', 'Ai-je droit à un arrêt de travail ?', 'Quand pourrai-je en reparler avec vous ?'],
  'post-partum': ['Est-ce que ma fatigue est normale ?', 'Comment savoir si c’est une dépression post-partum ?', 'Qui peut m’aider à la maison ?'],
  autre: ['Vers qui me tourner pour cette question ?', 'Que dois-je surveiller ?'],
};

const FIELDS = [
  { key: 'situation', label: 'Ma situation', rows: 3 },
  { key: 'questions', label: 'Mes questions pour le rendez-vous', rows: 5 },
  { key: 'current', label: 'Ce que j’ai déjà fait ou essayé', rows: 2 },
  { key: 'notes', label: 'Notes personnelles', rows: 3 },
];
const MAX = 1000;

export default function Fiche() {
  const { state, update } = useStore();
  const toast = useToast();
  const initial = state.fiche?.fields || {};
  const [fields, setFields] = useState({
    situation: initial.situation ?? state.checkin?.summary ?? '',
    questions: initial.questions ?? DEFAULT_QUESTIONS,
    current: initial.current ?? (state.answers?.hasPro === 'oui' ? 'J’ai déjà un professionnel que j’apprécie.' : ''),
    notes: initial.notes ?? '',
  });
  const [hidden, setHidden] = useState(state.fiche?.hidden || []);
  const [status, setStatus] = useState(state.fiche?.savedAt ? 'saved' : '');
  const [draftAt, setDraftAt] = useState(null);
  const first = useRef(true);

  // Brouillon automatique sur l'appareil, une seconde après la dernière frappe.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      update((s) => ({ fiche: { ...(s.fiche || {}), fields, hidden } }));
      setDraftAt(new Date());
      if (status === 'saved') setStatus('');
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, hidden]);

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow empty">
        <div className="empty__icon" aria-hidden="true">🗒️</div>
        <h1>Votre fiche</h1>
        <p>Votre fiche se remplit à partir de vos réponses. Commencez par faire le point.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  const visible = FIELDS.filter((f) => !hidden.includes(f.key));
  const suggestions = (SUGGESTIONS[state.answers?.reason] || SUGGESTIONS.autre).filter((s) => !fields.questions.includes(s));

  function addQuestion(q) {
    setFields((f) => ({ ...f, questions: f.questions.trim() ? `${f.questions.trim()}\n${q}` : q }));
    toast('Question ajoutée');
  }

  function removeField(f) {
    setHidden((h) => [...h, f.key]);
    toast(`« ${f.label} » retiré de la fiche`, 'info');
  }

  async function save() {
    setStatus('saving');
    const kept = Object.fromEntries(visible.map((f) => [f.key, fields[f.key]]));
    try {
      const res = await api.summary({ checkinId: state.checkin.id, answers: state.answers, fields: kept });
      update({ fiche: { id: res.id, fields, hidden, savedAt: res.createdAt } });
      setStatus('saved');
      toast('Fiche enregistrée');
    } catch {
      setStatus('error');
    }
  }

  async function copy() {
    const text = visible.map((f) => `${f.label}\n${fields[f.key]}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('Fiche copiée : vous pouvez la coller dans un message');
    } catch {
      toast('La copie n’est pas possible sur cet appareil', 'info');
    }
  }

  return (
    <div className="screen">
      <p className="eyebrow no-print">Étape 2 · Ma fiche</p>
      <h1 className="no-print">Ma fiche pour le rendez-vous</h1>
      <p className="lead no-print">Modifiez ce que vous voulez. Retirez ce que vous ne souhaitez pas montrer.</p>

      <article className="fiche" aria-label="Fiche de rendez-vous">
        <header className="fiche__head">
          <img src="/logo.png" alt="hercircle" />
          <span>Fiche de rendez-vous · {new Date().toLocaleDateString('fr-FR')}</span>
          <span className="small no-print" role="status">{draftAt ? `Brouillon gardé à ${draftAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : ''}</span>
        </header>
        {visible.map((f) => (
          <div key={f.key} className="fiche__field">
            <div className="fiche__label">
              <label htmlFor={`f-${f.key}`}>{f.label}</label>
              <button className="link-btn no-print" onClick={() => removeField(f)} aria-label={`Retirer le champ « ${f.label} »`}>Retirer</button>
            </div>
            <textarea id={`f-${f.key}`} rows={f.rows} value={fields[f.key]} maxLength={MAX} onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })} />
            <p className="counter no-print">{fields[f.key].length} / {MAX}</p>
            {f.key === 'questions' && suggestions.length > 0 && (
              <div className="fiche__suggest no-print">
                <span className="small muted">Idées :</span>
                {suggestions.map((s) => <button key={s} className="chip" onClick={() => addQuestion(s)}>+ {s}</button>)}
              </div>
            )}
            <p className="print-only">{fields[f.key]}</p>
          </div>
        ))}
        {hidden.length > 0 && (
          <p className="no-print small">
            Champs retirés : {hidden.map((k) => FIELDS.find((f) => f.key === k).label).join(', ')}.{' '}
            <button className="link-btn" onClick={() => setHidden([])}>Tout réafficher</button>
          </p>
        )}
      </article>

      <div className="row no-print">
        <button className="btn btn--primary grow" onClick={save} disabled={status === 'saving'}>
          {status === 'saving' ? 'Enregistrement…' : status === 'saved' ? '✓ Enregistrée' : 'Enregistrer'}
        </button>
        <button className="btn btn--ghost grow" onClick={() => window.print()}>Imprimer</button>
        <button className="btn btn--soft grow" onClick={copy}>Copier</button>
      </div>
      {status === 'error' && <p className="error no-print" role="alert">La fiche n’a pas pu être enregistrée. Réessayez.</p>}
      {status === 'saved' && (
        <Link className="btn btn--soft no-print" to={`/app/professionnels?profession=${state.checkin.recommended[0]?.profession || ''}`}>
          Étape 3 · Trouver un professionnel →
        </Link>
      )}
    </div>
  );
}
