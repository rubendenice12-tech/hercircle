// Écran Suivi (« Mes rendez-vous ») : « Avez-vous obtenu un rendez-vous ? » Oui, non, plus tard.
// Interactif : frise du suivi, notification simulée, ajout d'un rappel au calendrier.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';
import { Avatar } from '../components/ui.jsx';
import { Pic } from '../components/Pic.jsx';

const LABELS = { oui: 'Oui', non: 'Non', 'plus-tard': 'Plus tard' };

// Rappel au format iCalendar, créé sur l'appareil (aucun envoi).
function downloadReminder(referral, discreet) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  const fmt = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(d.getTime() + 15 * 60000);
  const title = discreet ? 'Appel à passer' : `Appeler ${referral.professional.name}`;
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hercircle//prototype//FR', 'BEGIN:VEVENT',
    `UID:${referral.id}@hercircle`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(d)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`, `DESCRIPTION:${discreet ? '' : `Prendre rendez-vous au ${referral.professional.phone}`}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rappel.ics';
  a.click();
  URL.revokeObjectURL(url);
}

function FollowUp({ referral }) {
  const { state, update } = useStore();
  const toast = useToast();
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
      toast(response === 'oui' ? 'Super nouvelle ! Merci de nous l’avoir dit.' : 'Merci pour votre réponse');
    } catch {
      setError('Votre réponse n’a pas pu être envoyée. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  if (referral.followup && referral.followup.response !== 'plus-tard') {
    return (
      <div className="followup followup--done">
        <p><strong>{referral.followup.response === 'oui' && <><Pic e="🎉" /> </>}Votre réponse : {LABELS[referral.followup.response]}</strong></p>
        <p>{referral.followup.nextStep}</p>
        <div className="row" style={{ marginBottom: 0 }}>
          {referral.followup.response === 'non' && (
            <Link className="btn btn--soft" to={`/app/professionnels?city=${encodeURIComponent(referral.professional.city)}`}>Voir d’autres professionnels</Link>
          )}
          {referral.followup.response === 'oui' && <Link className="btn btn--soft" to="/app/fiche">Relire ma fiche avant le rendez-vous</Link>}
          <button className="link-btn" onClick={() => update((s) => ({ referrals: s.referrals.map((r) => (r.id === referral.id ? { ...r, followup: null } : r)) }))}>Modifier ma réponse</button>
        </div>
      </div>
    );
  }

  return (
    <div className="followup">
      <p className="notif" aria-label="Aperçu de la notification">
        <span className="notif__app">{discreet ? 'Mon espace' : 'hercircle'} · maintenant</span>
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

function stage(r) {
  if (r.followup?.response === 'oui') return 4;
  if (r.followup && r.followup.response !== 'plus-tard') return 3;
  return 2;
}

export default function Appointments() {
  const { state, update } = useStore();
  const toast = useToast();

  function remove(r) {
    update((s) => ({ referrals: s.referrals.filter((x) => x.id !== r.id) }));
    toast(`${r.professional.name} retiré·e de la liste`, 'info');
  }

  return (
    <div className="screen">
      <p className="eyebrow">Étape 4 · Suivi</p>
      <h1>Mes rendez-vous</h1>
      {state.referrals.length === 0 ? (
        <div className="empty">
          <div className="empty__icon" aria-hidden="true"><Pic e="📅" /></div>
          <p>Vous n’avez pas encore choisi de professionnel.</p>
          <Link className="btn btn--primary" to="/app/professionnels">Trouver un professionnel</Link>
        </div>
      ) : (
        <>
          <p className="lead">Sept jours après votre choix, nous prenons de vos nouvelles avec un message discret.</p>
          <p className="note">Prototype : la question de suivi s’affiche tout de suite au lieu d’attendre sept jours.</p>
          <ul className="appt-list" style={{ marginTop: 16 }}>
            {state.referrals.map((r) => {
              const s = stage(r);
              return (
                <li key={r.id} className="card">
                  <div className="pro__main">
                    <div className="pro__who">
                      <Avatar name={r.professional.name} />
                      <div>
                        <h2 className="pro__name">{r.professional.name}</h2>
                        <p className="pro__meta">{r.professional.professionLabel} · {r.professional.city}</p>
                        {r.slot && <p className="small" style={{ margin: '4px 0 0' }}><Pic e="🤝" /> Créneau réservé : <strong>{r.slot}</strong></p>}
                      </div>
                    </div>
                    <button className="icon-btn" onClick={() => remove(r)} aria-label={`Retirer ${r.professional.name} de la liste`} title="Retirer">✕</button>
                  </div>
                  <ol className="timeline" aria-label="Avancement du suivi">
                    {['Choisi', 'Appel', 'Nouvelles', 'Rendez-vous'].map((t, i) => (
                      <li key={t} className={i < s ? 'on' : ''}><span />{t}</li>
                    ))}
                  </ol>
                  <p className="small">
                    Choisi le {new Date(r.createdAt).toLocaleDateString('fr-FR')} ·{' '}
                    <a href={`tel:${r.professional.phone.replace(/\s/g, '')}`}><Pic e="📞" /> {r.professional.phone}</a> ·{' '}
                    <button className="link-btn" onClick={() => { downloadReminder(r, state.settings.discreet); toast('Rappel créé : ouvrez le fichier pour l’ajouter à votre agenda'); }}>Ajouter un rappel à mon agenda</button>
                  </p>
                  <FollowUp referral={r} />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
