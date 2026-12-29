// Écran Professionnels : ville, métier, tarif, remboursement, « Voir les coordonnées ».
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';

const PROFESSIONS = [
  ['', 'Tous les métiers'],
  ['sage-femme', 'Sage-femme'],
  ['psychologue', 'Psychologue'],
  ['gynecologue', 'Gynécologue'],
  ['medecin-generaliste', 'Médecin généraliste'],
  ['psychiatre', 'Psychiatre'],
];

export default function Professionals() {
  const [params, setParams] = useSearchParams();
  const { state, update } = useStore();
  const [data, setData] = useState({ results: [], cities: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [chosen, setChosen] = useState(null);

  const city = params.get('city') || '';
  const profession = params.get('profession') || '';
  const theme = params.get('theme') || '';
  const reimbursed = params.get('reimbursed') === 'true';

  useEffect(() => {
    setLoading(true);
    setError('');
    const query = { city, profession, ...(theme ? { theme } : {}), ...(reimbursed ? { reimbursed: 'true' } : {}) };
    api
      .professionals(query)
      .then(setData)
      .catch(() => setError('La liste n’a pas pu être chargée. Réessayez dans un instant.'))
      .finally(() => setLoading(false));
  }, [city, profession, theme, reimbursed]);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  async function choose(p) {
    try {
      const res = await api.referral({ checkinId: state.checkin?.id, profession: p.profession, city: p.city, professionalId: p.id });
      update((s) => ({
        referrals: [
          { id: res.id, professional: { id: p.id, name: p.name, professionLabel: p.professionLabel, city: p.city, phone: p.phone, address: p.address }, createdAt: new Date().toISOString(), followUpInDays: res.followUpInDays, followup: null },
          ...s.referrals,
        ],
      }));
      setChosen(p.id);
    } catch {
      setError('Votre choix n’a pas pu être enregistré. Réessayez.');
    }
  }

  return (
    <div className="screen">
      <p className="eyebrow">Étape 3 · Professionnels</p>
      <h1>Trouver un professionnel</h1>
      <p className="lead">Professionnels vérifiés, avec leurs tarifs. Le classement dépend de vos critères : personne ne paie pour apparaître plus haut.</p>

      <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filtres de recherche">
        <label className="field">
          <span>Ville</span>
          <select value={city} onChange={(e) => setFilter('city', e.target.value)}>
            <option value="">Toutes les villes</option>
            {data.cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Métier</span>
          <select value={profession} onChange={(e) => setFilter('profession', e.target.value)}>
            {PROFESSIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={reimbursed} onChange={(e) => setFilter('reimbursed', e.target.checked ? 'true' : '')} />
          <span>Remboursé uniquement</span>
        </label>
      </form>

      {theme && (
        <p className="small">Filtré sur le thème « {theme} ». <button className="link-btn" onClick={() => setFilter('theme', '')}>Retirer</button></p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <p className="muted small" role="status">{loading ? 'Chargement…' : `${data.count} professionnel${data.count > 1 ? 's' : ''} (fictifs)`}</p>

      <ul className="pro-list">
        {data.results.map((p) => (
          <li key={p.id} className="pro">
            <div className="pro__main">
              <div>
                <h2 className="pro__name">{p.name}</h2>
                <p className="pro__meta">{p.professionLabel} · {p.city}</p>
              </div>
              <span className="badge" title="Identité et enregistrement vérifiés">✓ Vérifiée</span>
            </div>
            <dl className="pro__facts">
              <div><dt>Tarif</dt><dd>{p.price} €</dd></div>
              <div><dt>Remboursement</dt><dd>{p.reimbursement}</dd></div>
              <div><dt>Disponibilité</dt><dd>{p.availability}</dd></div>
              {p.teleconsultation && <div><dt>Téléconsultation</dt><dd>Oui</dd></div>}
            </dl>
            {open === p.id ? (
              <div className="pro__contact">
                <p>{p.address}<br /><a href={`tel:${p.phone.replace(/\s/g, '')}`}>{p.phone}</a></p>
                {chosen === p.id ? (
                  <p className="success">✓ Enregistré. Nous prendrons de vos nouvelles dans 7 jours. <Link to="/app/rendez-vous">Voir mes rendez-vous</Link></p>
                ) : (
                  <button className="btn btn--primary" onClick={() => choose(p)}>Je choisis ce professionnel</button>
                )}
              </div>
            ) : (
              <button className="btn btn--ghost" onClick={() => setOpen(p.id)}>Voir les coordonnées</button>
            )}
          </li>
        ))}
      </ul>
      {!loading && data.count === 0 && <p>Aucun résultat avec ces critères. Essayez une autre ville ou un autre métier.</p>}
    </div>
  );
}
