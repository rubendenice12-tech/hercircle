// Onglet « Besoin d'aide maintenant » : les numéros d'aide et un plan de sécurité personnel.
// Le plan de sécurité reste sur l'appareil. hercircle n'est pas un service d'urgence.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HELP_NUMBERS } from '../components/HelpButton.jsx';
import { useStore, useToast } from '../lib/store.jsx';

const MORE_NUMBERS = [
  { number: '17', label: 'Police secours', detail: 'En cas de violence ou de danger' },
  { number: '09 72 39 40 50', tel: '0972394050', label: 'SOS Amitié', detail: 'Écoute anonyme, jour et nuit' },
  { number: '0 800 235 236', tel: '0800235236', label: 'Fil Santé Jeunes', detail: 'Gratuit et anonyme, pour les 12-25 ans' },
];

const PLAN = [
  { key: 'signes', label: 'Les signes qui me montrent que ça ne va pas', ph: 'Je ne dors plus, je m’isole, je pleure souvent…' },
  { key: 'apaise', label: 'Ce qui m’apaise, seule', ph: 'Marcher, prendre une douche chaude, la respiration guidée…' },
  { key: 'proches', label: 'Les personnes que je peux appeler', ph: 'Prénom et numéro d’une amie, d’une sœur, d’un proche…' },
  { key: 'pros', label: 'Les professionnels qui me suivent', ph: 'Ma psychologue, mon médecin, ma sage-femme…' },
  { key: 'raisons', label: 'Ce qui compte pour moi', ph: 'Ce qui me donne envie de tenir, même les jours difficiles.' },
];

function Call({ h }) {
  return (
    <li>
      <a className="help-call" href={`${h.sms ? 'sms' : 'tel'}:${h.tel || h.number}`}>
        <span className={`help-call__num${h.number.length > 5 ? ' help-call__num--long' : ''}`}>{h.number}</span>
        <span>
          <strong>{h.label}</strong>
          <small>{h.detail}</small>
        </span>
      </a>
    </li>
  );
}

export default function Help() {
  const { state, update } = useStore();
  const toast = useToast();
  const [plan, setPlan] = useState(state.safetyPlan || {});
  const filled = PLAN.filter((p) => plan[p.key]?.trim()).length;

  function save(e) {
    e.preventDefault();
    update({ safetyPlan: plan });
    toast('Plan de sécurité enregistré sur votre appareil');
  }

  return (
    <div className="screen">
      <p className="eyebrow">Besoin d’aide maintenant</p>
      <h1>Vous n’êtes pas seule</h1>
      <p className="lead">Si vous êtes en danger, ou si vous pensez à vous faire du mal, appelez tout de suite. Ces personnes sont là pour vous écouter.</p>

      <div className="dash">
        <section className="card span-3 help-urgent" aria-labelledby="urg-title">
          <h2 id="urg-title" className="h3">Urgence</h2>
          <ul className="help-list">{HELP_NUMBERS.map((h) => <Call key={h.number} h={h} />)}</ul>
        </section>
        <section className="card span-3" aria-labelledby="ecoute-title">
          <h2 id="ecoute-title" className="h3">Être écoutée</h2>
          <ul className="help-list">{MORE_NUMBERS.map((h) => <Call key={h.number} h={h} />)}</ul>
          <p className="small muted">Pas prête à appeler ? Une respiration guidée peut aider à passer le moment.</p>
          <Link className="btn btn--soft btn--sm" to="/app/exercices?ex=respiration">Respirer une minute</Link>
        </section>

        <form className="card span-6" onSubmit={save} aria-labelledby="plan-title">
          <div className="card__head">
            <h2 id="plan-title" className="h3">Mon plan de sécurité</h2>
            <span className="badge">{filled} / {PLAN.length}</span>
          </div>
          <p className="small">À remplir quand vous allez assez bien, pour le retrouver les jours difficiles. Vous pouvez le préparer avec un professionnel. Il reste sur votre appareil.</p>
          <div className="plan-grid">
            {PLAN.map((p) => (
              <label key={p.key}>
                <span className="plan-label">{p.label}</span>
                <textarea rows={3} value={plan[p.key] || ''} onChange={(e) => setPlan({ ...plan, [p.key]: e.target.value })} placeholder={p.ph} />
              </label>
            ))}
          </div>
          <div className="row">
            <button className="btn btn--primary">Enregistrer mon plan</button>
          </div>
        </form>
      </div>
      <p className="note" style={{ marginTop: 20 }}>hercircle n’est pas un service d’urgence. En cas de danger immédiat, appelez le 15 ou le 112.</p>
    </div>
  );
}
