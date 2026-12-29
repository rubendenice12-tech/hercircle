// Écran « Faire le point » : cinq questions, une par écran (partie 7.4).
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QUESTIONS from '../../server/data/questions.json';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';
import { HelpPanel } from '../components/HelpButton.jsx';

export default function Checkin() {
  const { state, update } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(state.answers || {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [urgent, setUrgent] = useState(false);
  const navigate = useNavigate();

  const q = QUESTIONS[step];
  const value = answers[q.key];
  const last = step === QUESTIONS.length - 1;

  async function next() {
    if (!value) return;
    // Question 5 : aide urgente affichée tout de suite si nécessaire.
    if (q.key === 'safe' && value === 'non') setUrgent(true);
    if (!last) return setStep(step + 1);
    setBusy(true);
    setError('');
    try {
      const res = await api.checkin(answers);
      update({ answers, checkin: { id: res.id, urgent: res.urgent, summary: res.summary, recommended: res.recommended } });
      if (!res.urgent) navigate('/app/resume');
    } catch {
      setError('Vos réponses n’ont pas pu être enregistrées. Vérifiez votre connexion et réessayez.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="screen screen--narrow">
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-valuenow={step + 1} aria-label={`Question ${step + 1} sur ${QUESTIONS.length}`}>
        {QUESTIONS.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}
      </div>
      <p className="eyebrow">Question {step + 1} sur {QUESTIONS.length}</p>

      <fieldset className="question">
        <legend><h1>{q.label}</h1></legend>
        <div className="options">
          {q.options.map((o) => (
            <label key={o.value} className={`option${value === o.value ? ' option--on' : ''}`}>
              <input type="radio" name={q.key} value={o.value} checked={value === o.value} onChange={() => setAnswers({ ...answers, [q.key]: o.value })} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="row">
        {step > 0 && <button className="btn btn--ghost" onClick={() => setStep(step - 1)}>Retour</button>}
        <button className="btn btn--primary grow" onClick={next} disabled={!value || busy}>
          {last ? (busy ? 'Enregistrement…' : 'Voir mon résumé') : 'Continuer'}
        </button>
      </div>
      <p className="muted small center">Aucun nom ni détail médical n’est demandé.</p>

      {urgent && (
        <HelpPanel
          onClose={() => {
            setUrgent(false);
            if (state.checkin || last) navigate('/app/resume');
          }}
        />
      )}
    </div>
  );
}
