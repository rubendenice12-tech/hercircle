// Écran Profil : prénom, apparence, mode doux, mode discret, accessibilité, statistiques, export, suppression.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';

function Toggle({ id, label, help, checked, onChange }) {
  return (
    <div className="toggle">
      <div>
        <strong id={`${id}-label`} className="toggle__label">{label}</strong>
        <p className="small muted" id={`${id}-help`}>{help}</p>
      </div>
      <button id={id} role="switch" aria-checked={checked} aria-labelledby={`${id}-label`} aria-describedby={`${id}-help`} className={`switch${checked ? ' switch--on' : ''}`} onClick={() => onChange(!checked)} />
    </div>
  );
}

export default function Profile() {
  const { state, update, setSetting, reset } = useStore();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const navigate = useNavigate();
  const s = state.settings;

  const set = (key, label) => (v) => {
    setSetting(key, v);
    toast(`${label} ${v ? 'activé' : 'désactivé'}`, 'info');
  };

  function exportData() {
    const blob = new Blob([JSON.stringify({ exporteLe: new Date().toISOString(), ...state }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mes-donnees-hercircle.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Vos données ont été exportées');
  }

  async function deleteAll() {
    await api.deleteMe();
    reset();
    setConfirm(false);
    setDeleted(true);
  }

  return (
    <div className="screen screen--narrow">
      <p className="eyebrow">Profil</p>
      <h1>Mes choix</h1>

      <section className="card">
        <label className="field">
          <span>Comment souhaitez-vous qu’on vous appelle ? (facultatif)</span>
          <input value={s.name} maxLength={30} onChange={(e) => setSetting('name', e.target.value)} placeholder="Votre prénom ou un surnom" autoComplete="off" />
        </label>
        <p className="small muted" style={{ marginTop: -8, marginBottom: 0 }}>Gardé uniquement sur cet appareil.</p>
      </section>

      <section className="card">
        <h2 className="h3">Apparence</h2>
        <div className="segmented" role="group" aria-label="Thème">
          {[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Nuit']].map(([v, l]) => (
            <button key={v} aria-pressed={s.theme === v} onClick={() => setSetting('theme', v)}>{l}</button>
          ))}
        </div>
        <Toggle id="largeText" label="Texte plus grand" help="Agrandit tous les textes de l’application." checked={s.largeText} onChange={set('largeText', 'Texte plus grand')} />
        <Toggle id="reduceMotion" label="Moins d’animations" help="Supprime les mouvements à l’écran." checked={s.reduceMotion} onChange={set('reduceMotion', 'Moins d’animations')} />
      </section>

      <section className="card">
        <h2 className="h3">Protection</h2>
        <Toggle id="gentle" label="Mode doux" help="Masque les contenus sur la grossesse et les bébés, sans compte à rebours. Utile après une perte." checked={s.gentle} onChange={set('gentle', 'Mode doux')} />
        <Toggle id="discreet" label="Mode discret" help="Aucun mot de santé dans le titre de l’onglet ni dans les notifications." checked={s.discreet} onChange={set('discreet', 'Mode discret')} />
        <p className="small muted" style={{ marginBottom: 0 }}>Astuce : le bouton « Sortie rapide », ou trois appuis sur Échap, quitte l’application immédiatement.</p>
      </section>

      <section className="card">
        <h2 className="h3">Mon parcours</h2>
        <div className="stat-row">
          <div><b>{state.moods.length}</b><span>jour{state.moods.length > 1 ? 's' : ''} d’humeur notée{state.moods.length > 1 ? 's' : ''}</span></div>
          <div><b>{state.readArticles.length}</b><span>article{state.readArticles.length > 1 ? 's' : ''} lu{state.readArticles.length > 1 ? 's' : ''}</span></div>
          <div><b>{state.breathSessions}</b><span>respiration{state.breathSessions > 1 ? 's' : ''}</span></div>
        </div>
      </section>

      <section className="card" aria-labelledby="abo-title">
        <h2 id="abo-title" className="h3">Mon abonnement</h2>
        {state.premium ? (
          <>
            <p className="small">Premium activé le {new Date(state.premium.since).toLocaleDateString('fr-FR')}. Arrêter est gratuit, en deux clics.</p>
            <div className="row">
              <Link className="btn btn--soft" to="/app/premium?action=resilier">Résilier votre contrat</Link>
              {Date.now() - new Date(state.premium.since).getTime() < 14 * 86_400_000 && (
                <Link className="btn btn--soft" to="/app/premium?action=retracter">Me rétracter (14 jours)</Link>
              )}
            </div>
          </>
        ) : (
          <p className="small muted">Version gratuite. <Link to="/app/premium">Voir le Premium</Link></p>
        )}
      </section>

      <section className="card">
        <h2 className="h3">Mes données</h2>
        <p className="small">Vos réponses, votre fiche et votre humeur sont gardées sur cet appareil. Vous pouvez les récupérer ou tout effacer.</p>
        <div className="row">
          <button className="btn btn--ghost grow" onClick={exportData}>Exporter mes données</button>
          <button className="btn btn--danger grow" onClick={() => setConfirm(true)}>Tout supprimer</button>
        </div>
        {deleted && <p className="success" role="status">✓ Toutes vos données ont été supprimées.</p>}
        {state.healthConsent === true && (
          <p className="small">Vous avez accepté que vos réponses de santé soient gardées pour vous orienter. <button className="link-btn" onClick={() => { update({ healthConsent: false }); toast('Accord retiré : vos réponses ne sont plus enregistrées'); }}>Retirer mon accord</button></p>
        )}
        <p className="small" style={{ marginTop: 12 }}><Link to="/app/mentions-legales">Mentions légales et confidentialité</Link></p>
      </section>

      {confirm && (
        <div className="overlay" role="presentation" onClick={() => setConfirm(false)}>
          <div className="help-panel" role="alertdialog" aria-modal="true" aria-labelledby="del-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="del-title">Supprimer toutes vos données ?</h2>
            <p>Vos réponses, votre fiche, votre humeur et vos rendez-vous seront effacés de cet appareil et de nos serveurs. Cette action est définitive.</p>
            <div className="row">
              <button className="btn btn--ghost grow" onClick={() => setConfirm(false)} autoFocus>Annuler</button>
              <button className="btn btn--danger grow" onClick={deleteAll}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      <button className="link-btn" onClick={() => navigate('/')}>← Retour au site</button>
    </div>
  );
}
