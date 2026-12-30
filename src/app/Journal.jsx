// Onglet « Journal » : écrire pour vider son sac. Privé, gardé uniquement sur l'appareil.
import { useState } from 'react';
import { useStore, useToast } from '../lib/store.jsx';

const PROMPTS = [
  'Ce qui me pèse en ce moment, c’est…',
  'Aujourd’hui, une chose qui m’a fait du bien :',
  'Ce que j’aimerais dire, sans oser le dire :',
  'Trois choses pour lesquelles je suis reconnaissante :',
  'Ce dont j’aurais besoin cette semaine :',
  'Une chose dont je suis fière, même petite :',
];

export default function Journal() {
  const { state, update } = useStore();
  const toast = useToast();
  const entries = state.journal || [];
  const [prompt, setPrompt] = useState('');
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(null);

  function save(e) {
    e.preventDefault();
    if (!text.trim()) return;
    update((s) => ({ journal: [{ id: Date.now().toString(36), date: new Date().toISOString(), prompt, text: text.trim() }, ...(s.journal || [])].slice(0, 200) }));
    setText('');
    setPrompt('');
    toast('Enregistré sur votre appareil, personne d’autre ne peut le lire');
  }

  function remove(id) {
    update((s) => ({ journal: (s.journal || []).filter((j) => j.id !== id) }));
    setConfirm(null);
    toast('Page supprimée', 'info');
  }

  return (
    <div className="screen screen--narrow">
      <p className="eyebrow">Journal</p>
      <h1>Vider mon sac</h1>
      <p className="lead">Écrire aide à mettre de l’ordre dans ce qu’on ressent. Ce journal reste sur votre appareil : ni hercircle, ni votre employeur, ni un professionnel ne peut le lire.</p>

      <form className="card" onSubmit={save}>
        <p className="small muted" style={{ marginTop: 0 }}>Besoin d’un point de départ ? Choisissez une phrase.</p>
        <div className="filter-chips" role="group" aria-label="Phrases pour commencer">
          {PROMPTS.map((p) => <button type="button" key={p} className="chip" aria-pressed={prompt === p} onClick={() => setPrompt(prompt === p ? '' : p)}>{p}</button>)}
        </div>
        <label style={{ display: 'block', marginTop: 14 }}>
          <span className="sr-only">Votre texte</span>
          {prompt && <strong className="journal__prompt">{prompt}</strong>}
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Écrivez librement, sans vous relire." />
        </label>
        <div className="row">
          <button className="btn btn--primary" disabled={!text.trim()}>Enregistrer</button>
          <span className="small muted">{text.length ? `${text.trim().split(/\s+/).length} mots` : ''}</span>
        </div>
      </form>

      <h2 className="h3">Mes pages ({entries.length})</h2>
      {entries.length === 0 && <p className="muted">Vos pages apparaîtront ici.</p>}
      <ul className="journal">
        {entries.map((j) => (
          <li key={j.id} className="card">
            <div className="card__head">
              <span className="small muted">{new Date(j.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              {confirm === j.id ? (
                <span className="row" style={{ margin: 0 }}>
                  <button className="btn btn--danger btn--sm" onClick={() => remove(j.id)}>Supprimer</button>
                  <button className="btn btn--soft btn--sm" onClick={() => setConfirm(null)}>Annuler</button>
                </span>
              ) : (
                <button className="link-btn small" onClick={() => setConfirm(j.id)} aria-label="Supprimer cette page">Supprimer</button>
              )}
            </div>
            {j.prompt && <strong className="journal__prompt">{j.prompt}</strong>}
            <p className="journal__text">{j.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
