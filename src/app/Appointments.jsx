// Écran Suivi (« Mes rendez-vous ») : « Avez-vous obtenu un rendez-vous ? » Oui, non, plus tard.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';

const LABELS = { oui: 'Oui', non: 'Non', 'plus-tard': 'Plus tard' };

function FollowUp({ referral }) {
  const { state, update } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const discreet = state.settings.discreet;

  async function respond(response) {
    setBusy(true);
    setError('');
    try {
      const res = await api.followup({ referralId: referral.id, response });
      update((s) => ({
        referrals: s.referrals.map((r) => (r.id === referral.id ? { ...r, followup: { response, nextStep: res.nextStep, at: new Date().toISOString() } } : r)),
      }));
    } catch {
      setError('Votre réponse n’a pas pu être envoyée. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  if (referral.followup && referral.followup.response !== 'plus-tard') {
    return (
      <div className="followup followup--done">
        <p><strong>Votre réponse : {LABELS[referral.followup.response]}</strong></p>
        <p>{referral.followup.nextStep}</p>
        {referral.followup.response === 'non' && (
          <Link className="btn btn--soft" to={`/app/professionnels?city=${encodeURIComponent(referral.professional.city)}`}>Voir d’autres professionnels</Link>
        )}
      </div>
    );
  }

  return (
    <div className="followup">
      <p className="notif" aria-label="Aperçu de la notification">
        <span className="notif__app">{discreet ? 'Mon espace' : 'hercircle'}</span>
        {discreet ? 'Vous avez un nouveau message.' : 'Comment allez-vous ? Une question sur votre démarche.'}
      </p>
      <p className="followup__q">Avez-vous obtenu un rendez-vous ?</p>
      {referral.followup?.response === 'plus-tard' && <p className="small muted">{referral.followup.nextStep}</p>}
      <div className="row">
        {Object.entries(LABELS).map(([value, label]) => (
          <button key={value} className={`btn ${value === 'oui' ? 'btn--primary' : 'btn--ghost'} grow`} disabled={busy} onClick={() => respond(value)}>
            {label}
          </button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export default function Appointments() {
  const { state } = useStore();

  return (
    <div className="screen">
      <p className="eyebrow">Étape 4 · Suivi</p>
      <h1>Mes rendez-vous</h1>
      {state.referrals.length === 0 ? (
        <div className="empty">
          <p>Vous n’avez pas encore choisi de professionnel.</p>
          <Link className="btn btn--primary" to="/app/professionnels">Trouver un professionnel</Link>
        </div>
      ) : (
        <>
          <p className="lead">Sept jours après votre choix, nous prenons de vos nouvelles avec un message discret.</p>
          <p className="note">Prototype : la question de suivi s’affiche tout de suite au lieu d’attendre sept jours.</p>
          <ul className="appt-list">
            {state.referrals.map((r) => (
              <li key={r.id} className="card">
                <h2 className="h3">{r.professional.name}</h2>
                <p className="pro__meta">{r.professional.professionLabel} · {r.professional.city}</p>
                <p className="small">Choisi le {new Date(r.createdAt).toLocaleDateString('fr-FR')} · <a href={`tel:${r.professional.phone.replace(/\s/g, '')}`}>{r.professional.phone}</a></p>
                <FollowUp referral={r} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
