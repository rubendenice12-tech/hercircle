// Écran « Faire le point » : cinq questions, une par écran (partie 7.4).
// Interactif : passage automatique après un choix, raccourcis clavier 1 à 4, messages rassurants.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QUESTIONS from '../../server/data/questions.json';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';
import { HelpPanel } from '../components/HelpButton.jsx';
import { Pic } from '../components/Pic.jsx';

const REASSURE = {
  reason: 'Il n’y a pas de mauvaise réponse. Vous pourrez tout modifier ensuite.',
  since: 'Quel que soit le temps passé, il n’est jamais trop tard pour en parler.',
  need: 'Votre besoin peut changer, et c’est normal.',
  hasPro: 'Si vous avez déjà quelqu’un, nous vous aiderons à préparer ce rendez-vous.',
  safe: 'Cette question nous permet de vous montrer de l’aide tout de suite si besoin.',
};

export default function Checkin() {
  const { state, update } = useStore();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState('fwd');
  const [answers, setAnswers] = useState(state.answers || {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [consent, setConsent] = useState(state.healthConsent === true);
  const navigate = useNavigate();
  const autoTimer = useRef(null);

  const q = QUESTIONS[step];
  const value = answers[q.key];
  const last = step === QUESTIONS.length - 1;

  const submit = useCallback(async (all, save) => {
    setBusy(true);
    setError('');
    try {
      const res = await api.checkin(all);
      update({ healthConsent: save, answers: all, checkin: { id: res.id, urgent: res.urgent, summary: res.summary, recommended: res.recommended } });
      if (!res.urgent) navigate('/app/point/precisions');
    } catch {
      setError('Vos réponses n’ont pas pu être enregistrées. Vérifiez votre connexion et réessayez.');
    } finally {
      setBusy(false);
    }
  }, [navigate, update]);

  const goNext = useCallback((all, save = true) => {
    const v = all[q.key];
    if (!v) return;
    // Question 5 : aide urgente affichée tout de suite si nécessaire.
    if (q.key === 'safe' && v === 'non') setUrgent(true);
    if (!last) {
      setDir('fwd');
      setStep((s) => s + 1);
      return;
    }
    submit(all, save);
  }, [q.key, last, submit]);

  function choose(v) {
    const all = { ...answers, [q.key]: v };
    setAnswers(all);
    clearTimeout(autoTimer.current);
    // Passage automatique à la question suivante (pas sur la dernière : on laisse valider).
    if (!last) autoTimer.current = setTimeout(() => goNext(all), 420);
  }

  function back() {
    clearTimeout(autoTimer.current);
    setDir('back');
    setStep((s) => s - 1);
  }

  // Raccourcis clavier : 1 à 4 pour répondre, Entrée pour continuer, flèche gauche pour revenir.
  useEffect(() => {
    const onKey = (e) => {
      if (urgent || e.target.closest?.('input[type="text"], textarea, .chat')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) choose(q.options[n - 1].value);
      else if (e.key === 'Enter' && value && (!last || consent) && e.target.tagName !== 'BUTTON') goNext(answers);
      else if (e.key === 'ArrowLeft' && step > 0) back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => () => clearTimeout(autoTimer.current), []);

  return (
    <div className="screen screen--narrow">
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-valuenow={step + 1} aria-label={`Question ${step + 1} sur ${QUESTIONS.length}`}>
        {QUESTIONS.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}
      </div>
      <p className="eyebrow">Question {step + 1} sur {QUESTIONS.length}</p>

      <fieldset key={step} className={`question question--${dir}`}>
        <legend><h1>{q.label}</h1></legend>
        <div className="options">
          {q.options.map((o, i) => (
            <label key={o.value} className={`option${value === o.value ? ' option--on' : ''}`}>
              <input type="radio" name={q.key} value={o.value} checked={value === o.value} onChange={() => choose(o.value)} />
              <span>{o.label}</span>
              <span className="kbd" aria-hidden="true">{i + 1}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="reassure" key={`r-${step}`}><Pic e="💗" />{REASSURE[q.key]}</p>

      {error && <p className="error" role="alert">{error}</p>}

      {last && (
        <div className="consent">
          <p className="small">Vos réponses parlent de votre santé. Nous les utilisons seulement pour vous proposer une orientation et préparer votre fiche. Votre employeur et votre mutuelle ne les voient jamais. Vous pouvez les supprimer à tout moment.</p>
          <label className="consent__check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>J’accepte que hercircle utilise mes réponses de santé pour m’orienter.</span>
          </label>
        </div>
      )}

      <div className="row">
        {step > 0 && <button className="btn btn--ghost" onClick={back}>Retour</button>}
        <button className="btn btn--primary grow" onClick={() => goNext(answers, true)} disabled={!value || busy || (last && !consent)}>
          {last ? (busy ? 'Enregistrement…' : 'Continuer') : 'Continuer'}
        </button>
      </div>
      {last && (
        <button className="link-btn center-block" onClick={() => goNext(answers, false)} disabled={!value || busy}>
          Continuer sans enregistrer
        </button>
      )}
      <p className="muted small center">Aucun nom n’est demandé. Ensuite, quelques précisions (facultatives) pour préparer votre fiche médicale. Astuce : touches 1 à {q.options.length} pour répondre.</p>

      {urgent && (
        <HelpPanel
          onClose={() => {
            setUrgent(false);
            if (state.checkin || last) navigate('/app/point/precisions');
          }}
        />
      )}
    </div>
  );
}
