// « Mon point », deuxième partie : précisions pour le médecin.
// Les questions changent selon le motif choisi. Les réponses servent à rédiger la fiche de consultation.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { detailQuestions, needsHelp } from '../lib/medical.js';
import { HelpPanel } from '../components/HelpButton.jsx';
import { Pic } from '../components/Pic.jsx';

const isEmpty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

export default function Details() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const questions = detailQuestions(state.answers?.reason);
  const [details, setDetails] = useState(state.details || {});
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState('fwd');
  const [help, setHelp] = useState(false);
  const [helpShown, setHelpShown] = useState(false);

  if (!state.checkin) {
    return (
      <div className="screen screen--narrow empty">
        <div className="empty__icon" aria-hidden="true"><Pic e="📝" /></div>
        <h1>Commencez par faire le point</h1>
        <p>Les précisions pour votre médecin dépendent de vos premières réponses.</p>
        <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
      </div>
    );
  }

  const q = questions[step];
  const value = details[q.key];
  const last = step === questions.length - 1;
  const invalidNumber = q.type === 'number' && !isEmpty(value) && (value < q.min || value > q.max);
  const canGo = !invalidNumber && (q.optional || !isEmpty(value));

  function set(v) {
    const next = { ...details, [q.key]: v };
    setDetails(next);
    update({ details: next, fiche: state.fiche ? { ...state.fiche, generated: false } : null });
    if (q.safety && needsHelp(next) && !helpShown) {
      setHelp(true);
      setHelpShown(true);
    }
  }

  function toggle(v) {
    const list = Array.isArray(value) ? value : [];
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  }

  function next() {
    if (last) return navigate('/app/resume');
    setDir('fwd');
    setStep((s) => s + 1);
  }

  return (
    <div className="screen screen--narrow">
      <div className="progress" style={{ gridTemplateColumns: `repeat(${questions.length}, 1fr)` }} role="progressbar" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={step + 1} aria-label={`Précision ${step + 1} sur ${questions.length}`}>
        {questions.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}
      </div>
      <p className="eyebrow">Mon point · Pour votre médecin · {step + 1} sur {questions.length}</p>

      <fieldset key={q.key} className={`question question--${dir}`}>
        <legend><h1>{q.label}</h1></legend>
        {q.hint && <p className="muted">{q.hint}</p>}

        {q.type === 'single' && (
          <div className="options">
            {q.options.map((o) => (
              <label key={o.value} className={`option${value === o.value ? ' option--on' : ''}`}>
                <input type="radio" name={q.key} checked={value === o.value} onChange={() => set(o.value)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        )}

        {q.type === 'multi' && (
          <div className="options">
            {q.options.map((o) => {
              const on = Array.isArray(value) && value.includes(o.value);
              return (
                <label key={o.value} className={`option${on ? ' option--on' : ''}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(o.value)} />
                  <span>{o.label}</span>
                </label>
              );
            })}
          </div>
        )}

        {q.type === 'scale' && (
          <div className="scale" role="radiogroup" aria-label={q.label}>
            {Array.from({ length: 11 }, (_, n) => (
              <button key={n} type="button" role="radio" aria-checked={value === n} className={`scale__btn${value === n ? ' scale__btn--on' : ''}`} style={{ '--lvl': n }} onClick={() => set(n)}>{n}</button>
            ))}
          </div>
        )}

        {q.type === 'number' && (
          <label className="field field--inline">
            <input type="number" inputMode="numeric" min={q.min} max={q.max} value={value ?? ''} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} onKeyDown={(e) => e.key === 'Enter' && canGo && next()} aria-describedby={invalidNumber ? `${q.key}-err` : undefined} autoFocus />
            <span>{q.unit}</span>
          </label>
        )}
        {invalidNumber && <p className="error" id={`${q.key}-err`} role="alert">Entrez un nombre entre {q.min} et {q.max}.</p>}

        {q.type === 'date' && (
          <label className="field">
            <input type="date" value={value ?? ''} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set(e.target.value)} />
          </label>
        )}

        {q.type === 'text' && (
          <label className="field">
            <textarea rows={3} maxLength={q.max} value={value ?? ''} onChange={(e) => set(e.target.value)} autoFocus />
            <span className="counter">{(value || '').length} / {q.max}</span>
          </label>
        )}
      </fieldset>

      <p className="reassure"><Pic e="💗" />Vous choisissez ce que vous montrez : tout reste modifiable dans la fiche, et rien n’est envoyé sans vous.</p>

      <div className="row">
        {step > 0 ? <button className="btn btn--ghost" onClick={() => { setDir('back'); setStep((s) => s - 1); }}>Retour</button>
          : <Link className="btn btn--ghost" to="/app/point">Retour</Link>}
        <button className="btn btn--primary grow" onClick={next} disabled={!canGo}>
          {last ? 'Voir mon résumé' : isEmpty(value) && q.optional ? 'Passer' : 'Continuer'}
        </button>
      </div>
      <button className="link-btn center-block" onClick={() => navigate('/app/resume')}>Terminer plus tard</button>

      {help && <HelpPanel onClose={() => setHelp(false)} />}
    </div>
  );
}
