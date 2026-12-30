// Écran « Premium » : l'essentiel est gratuit, le Premium couvre toute la santé (partie 1.8 du dossier).
// 7,99 € par mois ou 59,99 € par an, réservé aux personnes majeures. Résiliation en ligne avec récapitulatif
// puis confirmation (partie 3.9). Prototype : l'activation est simulée, aucun paiement n'est demandé.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';

export const PLANS = {
  mois: { label: 'Mensuel', price: '7,99 €', per: 'par mois', note: 'Sans engagement' },
  an: { label: 'Annuel', price: '59,99 €', per: 'par an', note: 'Soit 5 € par mois, 37 % moins cher' },
};

const ROWS = [
  ['Faire le point, aide d’urgence, mode doux', 'Oui', 'Oui'],
  ['Forum modéré et newsletter', 'Oui', 'Oui'],
  ['Annuaire vérifié et prise de rendez-vous', 'Oui', 'Oui'],
  ['Exercices, humeur, journal, groupes de parole', 'Oui', 'Oui'],
  ['Suivi du cycle et des règles', 'De base', 'Poussé : symptômes, humeur, bilans'],
  ['Fiche de rendez-vous', 'Version simple', 'Version détaillée, avec historique'],
  ['Suivi après le rendez-vous', 'Un message à sept jours', 'Suivi dans la durée'],
  ['Compagnon IA 24 h/24', 'Non', 'Oui, avec rappels des consignes du médecin'],
  ['Psy en ligne et Gynéco express (visio)', 'Non', 'Dès l’année 2'],
];

export default function Premium() {
  const { state, update } = useStore();
  const toast = useToast();
  const [plan, setPlan] = useState('an');
  const [adult, setAdult] = useState(false);
  const [cancelStep, setCancelStep] = useState(0);
  const sub = state.premium;

  function activate() {
    update({ premium: { since: new Date().toISOString(), plan } });
    toast('Premium activé (simulation, aucun paiement)');
  }

  function cancel() {
    update({ premium: null });
    setCancelStep(0);
    toast('Abonnement résilié. Vous gardez toutes les fonctions gratuites.', 'info');
  }

  return (
    <div className="screen pma-page">
      <p className="eyebrow">Premium</p>
      <h1>L’essentiel est gratuit. <em>Le Premium va plus loin.</em></h1>
      <p className="lead">Faire le point, le forum, l’annuaire et la prise de rendez-vous restent gratuits pour toutes. Le Premium ajoute un suivi poussé de votre santé, un compagnon disponible jour et nuit, puis des séances en visio.</p>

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
        <section className="card pma-card" aria-labelledby="sub-title">
          <span className="pma-tag">Activé</span>
          <h2 id="sub-title" className="h3">Votre abonnement {PLANS[sub.plan]?.label.toLowerCase() || ''}</h2>
          <p className="small">Depuis le {new Date(sub.since).toLocaleDateString('fr-FR')} · {PLANS[sub.plan]?.price} {PLANS[sub.plan]?.per}. Simulation : aucun paiement n’a été demandé.</p>
          <div className="row">
            <Link className="btn btn--primary" to="/app/cycle">Ouvrir mon suivi du cycle</Link>
            {cancelStep === 0 && <button className="btn btn--soft" onClick={() => setCancelStep(1)}>Résilier</button>}
          </div>
          {cancelStep === 1 && (
            <div className="card" role="alertdialog" aria-labelledby="cancel-title">
              <h3 id="cancel-title" className="h3">Récapitulatif avant résiliation</h3>
              <ul className="pma-list">
                <li>Vous perdez le suivi poussé, la fiche détaillée et le compagnon IA.</li>
                <li>Vous gardez tout le reste : faire le point, forum, annuaire, rendez-vous, suivi du cycle de base.</li>
                <li>Vos données restent sur votre appareil. Rien n’est supprimé.</li>
              </ul>
              <div className="row">
                <button className="btn btn--danger" onClick={cancel}>Confirmer la résiliation</button>
                <button className="btn btn--soft" onClick={() => setCancelStep(0)}>Garder mon abonnement</button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="card pma-card" aria-labelledby="plan-title">
          <h2 id="plan-title" className="h3">Choisir une formule</h2>
          <div className="plan-pick" role="radiogroup" aria-label="Formule">
            {Object.entries(PLANS).map(([k, p]) => (
              <button key={k} role="radio" aria-checked={plan === k} className={`plan-opt${plan === k ? ' on' : ''}`} onClick={() => setPlan(k)}>
                <span className="small">{p.label}</span>
                <strong>{p.price}</strong>
                <span className="small muted">{p.per} · {p.note}</span>
              </button>
            ))}
          </div>
          <label className="consent__check" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>J’ai 18 ans ou plus. Le Premium est réservé aux personnes majeures.</span>
          </label>
          <p className="small muted">Prix et durée affichés avant le paiement. Résiliation gratuite en ligne, à tout moment. Droit de rétractation de 14 jours.</p>
          <button className="btn btn--primary btn--lg" disabled={!adult} onClick={activate}>Activer le Premium (simulation)</button>
          <p className="small muted" style={{ marginBottom: 0 }}>Votre entreprise ou votre mutuelle propose hercircle ? L’accès Premium peut être offert.</p>
        </section>
      )}
      <p className="note">Prototype étudiant : l’activation est simulée et aucun paiement n’est demandé. Le compagnon IA et la visio sont prévus dans la version commerciale.</p>
    </div>
  );
}
