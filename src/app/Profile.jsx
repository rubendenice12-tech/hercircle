// Écran Profil : mode doux, mode discret, export, suppression.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';

function Toggle({ id, label, help, checked, onChange }) {
  return (
    <div className="toggle">
      <div>
        <strong id={`${id}-label`} className="toggle__label">{label}</strong>
        <p className="small muted" id={`${id}-help`}>{help}</p>
      </div>
      <button id={id} role="switch" aria-checked={checked} aria-labelledby={`${id}-label`} aria-describedby={`${id}-help`} className={`switch${checked ? ' switch--on' : ''}`} onClick={() => onChange(!checked)}>
      </button>
    </div>
  );
}

export default function Profile() {
  const { state, setSetting, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const navigate = useNavigate();

  function exportData() {
    const blob = new Blob([JSON.stringify({ exporteLe: new Date().toISOString(), ...state }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mes-donnees-hercircle.json';
    a.click();
    URL.revokeObjectURL(url);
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
        <Toggle
          id="gentle"
          label="Mode doux"
          help="Masque les contenus sur la grossesse et les bébés, sans compte à rebours. Utile après une perte."
          checked={state.settings.gentle}
          onChange={(v) => setSetting('gentle', v)}
        />
        <Toggle
          id="discreet"
          label="Mode discret"
          help="Aucun mot de santé dans le titre de l’onglet ni dans les notifications."
          checked={state.settings.discreet}
          onChange={(v) => setSetting('discreet', v)}
        />
      </section>

      <section className="card">
        <h2 className="h3">Mes données</h2>
        <p className="small">Vos réponses et votre fiche sont gardées sur cet appareil. Vous pouvez les récupérer ou tout effacer.</p>
        <div className="row">
          <button className="btn btn--ghost grow" onClick={exportData}>Exporter mes données</button>
          <button className="btn btn--danger grow" onClick={() => setConfirm(true)}>Tout supprimer</button>
        </div>
        {deleted && <p className="success" role="status">✓ Toutes vos données ont été supprimées.</p>}
      </section>

      {confirm && (
        <div className="overlay" role="presentation" onClick={() => setConfirm(false)}>
          <div className="help-panel" role="alertdialog" aria-modal="true" aria-labelledby="del-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="del-title">Supprimer toutes vos données ?</h2>
            <p>Vos réponses, votre fiche et vos rendez-vous seront effacés de cet appareil et de nos serveurs. Cette action est définitive.</p>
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
