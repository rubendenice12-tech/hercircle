// Écran « Premium » : un pack qui relie les services en un parcours personnalisé, avec des rappels
// (partie 9.B du dossier). L'essentiel reste gratuit. Prix du dossier (1.8) : 7,99 € par mois ou 59,99 € par an.
// Résiliation en ligne avec récapitulatif puis confirmation, et rétractation gratuite pendant 14 jours
// (partie 7.5). Prototype : l'essai est simulé, sans paiement.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';

const ROWS = [
  ['Faire le point, aide d’urgence, rubrique Violences', 'Oui', 'Oui'],
  ['Annuaire, prise de rendez-vous, créneaux des partenaires', 'Oui', 'Oui'],
  ['Forum, groupes de parole, articles, assistant Cora', 'Oui', 'Oui'],
  ['Exercices, humeur, journal', 'Oui', 'Oui'],
  ['Suivi après le rendez-vous', 'Un message à sept jours', 'Suivi dans la durée'],
  ['Articles choisis selon votre situation', 'Non', 'Oui'],
  ['Un parcours qui relie articles, groupes et démarches', 'Non', 'Oui'],
  ['Rappels réguliers', 'Non', 'Oui, réglables'],
  ['Un rendez-vous plus rapide', 'Non', 'Non, jamais'],
];

const REMINDERS = [
  ['parcours', 'Me rappeler la prochaine étape de mon parcours', 'Une fois par semaine'],
  ['rdv', 'Me rappeler de prendre ou de confirmer un rendez-vous', 'Trois jours après mon choix'],
  ['humeur', 'M’inviter à noter mon humeur', 'Chaque soir à 20 h'],
  ['groupe', 'Me rappeler mes groupes de parole', 'La veille et une heure avant'],
];

// Étapes du parcours, selon ce qui amène l'utilisatrice (Mon point) et ce qu'elle a déjà fait.
function parcours(state) {
  const reason = state.answers?.reason;
  const first = {
    violences: [['Lire les contacts et les démarches', '/app/violences', false], ['Lire l’article sur la plainte', '/app/ressources/res-13', (state.readArticles || []).includes('res-13')]],
    moral: [['Faire un exercice pour souffler', '/app/exercices', Object.keys(state.exercisesDone || {}).length > 0]],
    regles: [['Lire « Règles douloureuses : quand consulter ? »', '/app/ressources?article=res-11', state.readArticles.includes('res-11')]],
    menopause: [['Lire « Ménopause : à qui en parler ? »', '/app/ressources?article=res-12', state.readArticles.includes('res-12')]],
  }[reason] || [];
  return [
    ['Faire le point', '/app/point', !!state.checkin],
    ...first,
    ['Préparer ma fiche de rendez-vous', '/app/fiche', !!state.fiche?.savedAt],
    ['Choisir un professionnel', '/app/professionnels', state.referrals.length > 0],
    ['Rejoindre un groupe de parole', '/app/groupes', (state.groups || []).length > 0],
    ['Lire un article pour moi', '/app/ressources', state.readArticles.length > 0],
    ['Noter mon humeur trois jours', '/app/humeur', (state.moods || []).length >= 3],
  ].map(([label, to, done]) => ({ label, to, done }));
}

export default function Premium() {
  const { state, update } = useStore();
  const toast = useToast();
  const [params] = useSearchParams();
  const sub = state.premium;
  // Rétractation possible pendant 14 jours après l'activation.
  const canWithdraw = Boolean(sub) && Date.now() - new Date(sub.since).getTime() < 14 * 86_400_000;
  const [cancelStep, setCancelStep] = useState(() => (params.get('action') === 'resilier' ? 1 : params.get('action') === 'retracter' ? 2 : 0));
  const steps = parcours(state);
  const done = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);
  const reminders = sub?.reminders || { parcours: true, rdv: true };

  function activate() {
    update({ premium: { since: new Date().toISOString(), reminders: { parcours: true, rdv: true } } });
    toast('Premium activé (essai simulé, aucun paiement)');
  }

  function toggleReminder(k) {
    update((s) => ({ premium: { ...s.premium, reminders: { ...reminders, [k]: !reminders[k] } } }));
  }

  function cancel() {
    update({ premium: null });
    setCancelStep(0);
    toast('Premium arrêté. Vous gardez toutes les fonctions gratuites.', 'info');
  }

  function withdraw() {
    update({ premium: null });
    setCancelStep(0);
    toast('Rétractation enregistrée : vous seriez remboursée en totalité sous 14 jours (simulation).', 'info');
  }

  return (
    <div className="screen pma-page">
      <p className="eyebrow">Premium</p>
      <h1>L’essentiel est gratuit. <em>Le Premium vous accompagne pas à pas.</em></h1>
      <p className="lead">Faire le point, l’annuaire, le forum, les groupes, les articles et la rubrique Violences restent gratuits pour toutes. Le Premium est un pack qui relie tout cela en un parcours fait pour vous, avec des rappels pour ne pas lâcher en route.</p>

      {sub && (
        <section className="card" aria-labelledby="path-title">
          <div className="card__head">
            <h2 id="path-title" className="h3">Mon parcours</h2>
            <span className="badge">{done} / {steps.length}</span>
          </div>
          {next && <p className="small">Prochaine étape : <strong>{next.label}</strong></p>}
          <ol className="path">
            {steps.map((s, i) => (
              <li key={s.label} className={s.done ? 'done' : ''}>
                <Link to={s.to}><span className="relay__dot">{s.done ? '✓' : i + 1}</span>{s.label}</Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {sub && (
        <section className="card" aria-labelledby="rem-title">
          <h2 id="rem-title" className="h3">Mes rappels</h2>
          <ul className="toggles">
            {REMINDERS.map(([k, label, when]) => (
              <li key={k}>
                <label className="toggle-row">
                  <span><strong>{label}</strong><small className="muted">{when}</small></span>
                  <input type="checkbox" role="switch" checked={!!reminders[k]} onChange={() => toggleReminder(k)} />
                </label>
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ marginBottom: 0 }}>Les rappels restent discrets : ils ne mentionnent jamais votre situation. En mode discret, ils disent seulement « hercircle ».</p>
        </section>
      )}

      <div className="card">
        <table className="cmp">
          <thead><tr><th scope="col">Fonction</th><th scope="col">Gratuit</th><th scope="col">Premium</th></tr></thead>
          <tbody>
            {ROWS.map(([f, a, b]) => (
              <tr key={f}><th scope="row">{f}</th><td className={a === 'Non' ? 'muted' : ''}>{a}</td><td><strong>{b}</strong></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {sub ? (
        <section id="abonnement" className="card pma-card" aria-labelledby="sub-title">
          <span className="pma-tag">Activé</span>
          <h2 id="sub-title" className="h3">Votre Premium</h2>
          <p className="small">Depuis le {new Date(sub.since).toLocaleDateString('fr-FR')}. Essai simulé : aucun paiement n’a été demandé.</p>
          {cancelStep === 0 && (
            <div className="row">
              <button className="btn btn--soft" onClick={() => setCancelStep(1)}>Résilier votre contrat</button>
              {canWithdraw && <button className="btn btn--soft" onClick={() => setCancelStep(2)}>Me rétracter (14 jours)</button>}
            </div>
          )}
          {cancelStep === 2 && canWithdraw && (
            <div className="card" role="alertdialog" aria-labelledby="withdraw-title">
              <h3 id="withdraw-title" className="h3">Vous rétracter</h3>
              <ul className="pma-list">
                <li>Vous avez activé le Premium il y a moins de 14 jours : vous pouvez changer d’avis sans donner de raison.</li>
                <li>Vous seriez remboursée en totalité, sous 14 jours au plus (simulation : aucun paiement n’a été fait).</li>
                <li>Vous gardez toutes les fonctions gratuites et vos données.</li>
              </ul>
              <div className="row">
                <button className="btn btn--danger" onClick={withdraw}>Confirmer la rétractation</button>
                <button className="btn btn--soft" onClick={() => setCancelStep(0)}>Garder le Premium</button>
              </div>
            </div>
          )}
          {cancelStep === 1 && (
            <div className="card" role="alertdialog" aria-labelledby="cancel-title">
              <h3 id="cancel-title" className="h3">Récapitulatif avant la résiliation</h3>
              <ul className="pma-list">
                <li>Vous perdez le parcours personnalisé, les rappels et le suivi dans la durée.</li>
                <li>Vous gardez tout le reste : faire le point, annuaire, forum, groupes, articles et Violences.</li>
                <li>Vos données restent sur votre appareil. Rien n’est supprimé.</li>
              </ul>
              <div className="row">
                <button className="btn btn--danger" onClick={cancel}>Confirmer la résiliation</button>
                <button className="btn btn--soft" onClick={() => setCancelStep(0)}>Garder le Premium</button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="card pma-card" aria-labelledby="plan-title">
          <h2 id="plan-title" className="h3">Essayer le Premium</h2>
          <p className="pma-price"><strong>7,99 €</strong> par mois, ou <strong>59,99 €</strong> par an (soit 5 € par mois).</p>
          <p className="small">Sans engagement. Résiliation gratuite en ligne, à tout moment, et droit de rétractation de 14 jours.</p>
          <button className="btn btn--primary btn--lg" onClick={activate}>Essayer le Premium (simulation)</button>
          <p className="small muted" style={{ marginBottom: 0 }}>Votre entreprise ou votre mutuelle propose hercircle ? Le Premium peut vous être offert.</p>
        </section>
      )}
      <p className="note">Prototype étudiant : l’essai est simulé et aucun paiement n’est demandé. Les rappels s’affichent dans l’application ; les notifications du téléphone sont prévues dans la version commerciale.</p>
    </div>
  );
}
