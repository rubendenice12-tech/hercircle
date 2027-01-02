// Écran Fiche : fiche de consultation rédigée en langage médical à partir de « Mon point ».
// Chaque section reste modifiable ou retirable. Envoi au médecin par e-mail, partage, PDF ou copie.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';
import { buildMedicalFiche, FICHE_DISCLAIMER, FICHE_SECTIONS, ficheText } from '../lib/medical.js';
import { Pic } from '../components/Pic.jsx';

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
const MAX = 1000;

function generate(state) {
  return { ...buildMedicalFiche(state.answers, state.details), questions: state.fiche?.fields?.questions ?? '' };
}

export default function Fiche() {
  const { state, update } = useStore();
  const toast = useToast();
  const saved = state.fiche;
  const fresh = saved?.fields?.motif !== undefined && saved.generated !== false;
  const [fields, setFields] = useState(() => (fresh ? { ...generate(state), ...saved.fields } : generate(state)));
  const [notes, setNotes] = useState(saved?.notes ?? '');
  const [hidden, setHidden] = useState(fresh ? saved?.hidden || [] : []);
  const [doctor, setDoctor] = useState(saved?.doctor ?? '');
  const [status, setStatus] = useState(saved?.savedAt && fresh ? 'saved' : '');
  const first = useRef(true);

  // Brouillon automatique sur l'appareil, peu après la dernière frappe.
  useEffect(() => {
    if (!state.checkin) return undefined;
    const t = setTimeout(() => {
      update((s) => ({ fiche: { ...(s.fiche || {}), fields, hidden, notes, doctor, generated: true } }));
      if (!first.current && status === 'saved') setStatus('');
      first.current = false;
    }, first.current ? 0 : 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, hidden, notes, doctor]);

  // Chaque zone de texte s'agrandit pour montrer tout son contenu, sans barre de défilement.
  const ficheRef = useRef(null);
  useEffect(() => {
    const fit = () => ficheRef.current?.querySelectorAll('textarea').forEach((t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; });
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  });

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow empty">
        <div className="empty__icon" aria-hidden="true"><Pic e="🗒️" /></div>
        <h1>Votre fiche médicale</h1>
        <p>Votre fiche se rédige à partir de vos réponses. Commencez par faire le point.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  const sections = FICHE_SECTIONS.filter((s) => !hidden.includes(s.key) && (fields[s.key]?.trim() || s.key === 'questions'));
  const suggestions = (SUGGESTIONS[state.answers?.reason] || SUGGESTIONS.autre).filter((s) => !fields.questions.includes(s));
  const noDetails = Object.keys(state.details || {}).length === 0;
  const text = ficheText(fields, hidden);

  function addQuestion(q) {
    setFields((f) => ({ ...f, questions: f.questions.trim() ? `${f.questions.trim()}\n${q}` : q }));
    toast('Question ajoutée');
  }

  function regenerate() {
    setFields(generate(state));
    setHidden([]);
    toast('Fiche rédigée à nouveau à partir de vos réponses');
  }

  async function save() {
    setStatus('saving');
    const kept = Object.fromEntries(sections.map((s) => [s.key, fields[s.key]]));
    try {
      const res = await api.summary({ checkinId: state.checkin.id, answers: state.answers, fields: kept });
      update((s) => ({ fiche: { ...(s.fiche || {}), id: res.id, savedAt: res.createdAt } }));
      setStatus('saved');
      toast('Fiche enregistrée');
    } catch {
      setStatus('error');
    }
  }

  function email() {
    const subject = `Fiche de consultation du ${new Date().toLocaleDateString('fr-FR')}`;
    const to = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doctor.trim()) ? encodeURIComponent(doctor.trim()) : '';
    const body = `Bonjour Docteur,\n\nVoici quelques informations pour préparer notre rendez-vous.\n\n${text}\n\nBien cordialement.`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast('Fiche copiée : collez-la dans un message à votre médecin');
    } catch {
      toast('La copie n’est pas possible sur cet appareil', 'info');
    }
  }

  async function share() {
    try {
      await navigator.share({ title: 'Fiche de consultation', text });
    } catch (e) {
      if (e?.name !== 'AbortError') copy();
    }
  }

  return (
    <div className="screen">
      <p className="eyebrow no-print">Étape 2 · Ma fiche médicale</p>
      <h1 className="no-print">Ma fiche pour mon médecin</h1>
      <p className="lead no-print">Vos réponses sont traduites en langage médical. Relisez, modifiez ou retirez ce que vous voulez, puis envoyez-la.</p>

      {noDetails && (
        <div className="card no-print">
          <p className="small">Votre fiche est courte : ajoutez votre âge, vos symptômes et vos antécédents pour qu’elle soit utile à votre médecin.</p>
          <Link className="btn btn--soft btn--sm" to="/app/point/precisions">Ajouter des précisions</Link>
        </div>
      )}

      <article className="fiche" aria-label="Fiche de consultation" ref={ficheRef}>
        <header className="fiche__head">
          <img src="/logo.png" alt="hercircle" />
          <span>Fiche de consultation · {new Date().toLocaleDateString('fr-FR')}</span>
        </header>
        {sections.map((s) => (
          <div key={s.key} className={`fiche__field${s.key === 'alerte' ? ' fiche__alert' : ''}`}>
            <div className="fiche__label">
              <label htmlFor={`f-${s.key}`}>{s.label}</label>
              <button className="link-btn no-print" onClick={() => setHidden((h) => [...h, s.key])} aria-label={`Retirer « ${s.label} »`}>Retirer</button>
            </div>
            <textarea id={`f-${s.key}`} rows={s.rows} value={fields[s.key]} maxLength={MAX} onChange={(e) => setFields({ ...fields, [s.key]: e.target.value })}
              placeholder={s.key === 'questions' ? 'Une question par ligne' : undefined} />
            {s.key === 'questions' && suggestions.length > 0 && (
              <div className="fiche__suggest no-print">
                <span className="small muted">Idées :</span>
                {suggestions.map((q) => <button key={q} className="chip" onClick={() => addQuestion(q)}>+ {q}</button>)}
              </div>
            )}
            <p className="print-only">{fields[s.key]}</p>
          </div>
        ))}
        {hidden.length > 0 && (
          <p className="no-print small">
            Retiré : {hidden.map((k) => FICHE_SECTIONS.find((s) => s.key === k)?.label).join(', ')}.{' '}
            <button className="link-btn" onClick={() => setHidden([])}>Tout réafficher</button>
          </p>
        )}
        <p className="fiche__foot">{FICHE_DISCLAIMER}</p>
      </article>

      <div className="fiche__private no-print">
        <label className="field" htmlFor="f-notes">
          <span>Mes notes personnelles (jamais envoyées)</span>
          <textarea id="f-notes" rows={2} value={notes} maxLength={MAX} onChange={(e) => setNotes(e.target.value)} />
        </label>
      </div>

      <section className="card no-print" aria-labelledby="send-title">
        <h2 className="h3" id="send-title">Envoyer à mon médecin</h2>
        <label className="field">
          <span>Adresse e-mail de votre médecin (facultatif)</span>
          <input type="email" value={doctor} onChange={(e) => setDoctor(e.target.value)} placeholder="cabinet@exemple.fr" autoComplete="off" />
        </label>
        <div className="row" style={{ marginBottom: 0 }}>
          <button className="btn btn--primary grow" onClick={email}><Pic e="✉️" /> Envoyer par e-mail</button>
          {typeof navigator !== 'undefined' && navigator.share && <button className="btn btn--soft grow" onClick={share}>Partager</button>}
          <button className="btn btn--ghost grow" onClick={() => window.print()}>Imprimer ou PDF</button>
          <button className="btn btn--ghost grow" onClick={copy}>Copier</button>
        </div>
        <p className="small muted">L’e-mail s’ouvre dans votre messagerie : vous le relisez avant de l’envoyer. Pour plus de confidentialité, envoyez le PDF par la messagerie sécurisée de Mon espace santé.</p>
      </section>

      <div className="row no-print">
        <button className="btn btn--soft grow" onClick={save} disabled={status === 'saving'}>
          {status === 'saving' ? 'Enregistrement…' : status === 'saved' ? '✓ Enregistrée' : 'Enregistrer la fiche'}
        </button>
        <button className="btn btn--ghost grow" onClick={regenerate}>Rédiger à nouveau</button>
        <Link className="btn btn--ghost grow" to="/app/point/precisions">Modifier mes réponses</Link>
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
