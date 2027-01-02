// Écran Professionnels : ville, métier, tarif, remboursement, « Voir les coordonnées ».
// Interactif : recherche par nom, thèmes, tri, favoris, téléconsultation.
// Modèle hybride : les fiches viennent de l'Annuaire Santé (RPPS, données ouvertes) ; « Prendre rendez-vous »
// ouvre Doctolib quand le professionnel y réserve, et les partenaires proposent des créneaux réservés.
// Un partenariat ne fait jamais monter un professionnel dans la liste.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';
import { Avatar } from '../components/ui.jsx';
import { Pic } from '../components/Pic.jsx';

const PROFESSIONS = [
  ['', 'Tous les métiers'],
  ['sage-femme', 'Sage-femme'],
  ['psychologue', 'Psychologue'],
  ['gynecologue', 'Gynécologue'],
  ['medecin-generaliste', 'Médecin généraliste'],
  ['psychiatre', 'Psychiatre'],
];
const THEMES = { violences: 'Violences', pma: 'PMA', perte: 'Après une perte', 'post-partum': 'Après l’accouchement' };
// Lien vers la recherche Doctolib du métier dans la ville (pas d'extraction de données).
const doctolib = (p) => `https://www.doctolib.fr/${p.profession}/${p.city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}`;
// Créneaux fictifs proposés par un partenaire, calculés à partir d'aujourd'hui.
function slotsFor(p) {
  const out = [];
  const d = new Date();
  for (let i = 1; out.length < (p.slots || 3); i++) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    out.push(`${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à ${['9 h 30', '11 h', '14 h', '16 h 30', '18 h'][(i + p.id.length) % 5]}`);
    if (i > 14) break;
  }
  return out;
}
// Disponibilité convertie en nombre de jours pour le tri.
function availRank(a = '') {
  if (a.startsWith('Aujourd')) return 0;
  if (a === 'Demain') return 1;
  if (a === 'Cette semaine') return 4;
  const m = a.match(/(\d+)\s*(jour|semaine|mois)/);
  if (!m) return 99;
  return Number(m[1]) * ({ jour: 1, semaine: 7, mois: 30 })[m[2]];
}

export default function Professionals() {
  const [params, setParams] = useSearchParams();
  const { state, update, toggleIn } = useStore();
  const toast = useToast();
  const [data, setData] = useState({ results: [], cities: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('pertinence');
  const [onlyFav, setOnlyFav] = useState(false);
  const [onlyTele, setOnlyTele] = useState(false);
  const [onlyPartner, setOnlyPartner] = useState(false);

  const city = params.get('city') || '';
  const profession = params.get('profession') || '';
  const theme = params.get('theme') || '';
  const reimbursed = params.get('reimbursed') === 'true';

  useEffect(() => {
    setLoading(true);
    setError('');
    const q = { city, profession, ...(theme ? { theme } : {}), ...(reimbursed ? { reimbursed: 'true' } : {}) };
    api
      .professionals(q)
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

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let r = data.results.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q)) &&
      (!onlyFav || state.favorites.includes(p.id)) &&
      (!onlyTele || p.teleconsultation) &&
      (!onlyPartner || p.partner));
    if (sort === 'prix') r = [...r].sort((a, b) => a.price - b.price);
    if (sort === 'dispo') r = [...r].sort((a, b) => availRank(a.availability) - availRank(b.availability));
    return r;
  }, [data.results, query, onlyFav, onlyTele, onlyPartner, sort, state.favorites]);

  const chosenIds = state.referrals.map((r) => r.professional.id);

  async function choose(p, slot) {
    try {
      const res = await api.referral({ checkinId: state.checkin?.id, profession: p.profession, city: p.city, professionalId: p.id });
      update((s) => ({
        referrals: [
          { id: res.id, professional: { id: p.id, name: p.name, professionLabel: p.professionLabel, city: p.city, phone: p.phone, address: p.address }, ...(slot ? { slot } : {}), createdAt: new Date().toISOString(), followUpInDays: res.followUpInDays, followup: null },
          ...s.referrals,
        ],
      }));
      toast(slot ? `Créneau réservé : ${slot} (simulation)` : `${p.name} ajouté·e à vos rendez-vous`);
    } catch {
      setError('Votre choix n’a pas pu être enregistré. Réessayez.');
    }
  }

  function fav(p) {
    const was = state.favorites.includes(p.id);
    toggleIn('favorites', p.id);
    toast(was ? 'Retiré des favoris' : 'Ajouté aux favoris', was ? 'info' : 'ok');
  }

  const resetAll = () => { setParams({}, { replace: true }); setQuery(''); setOnlyFav(false); setOnlyTele(false); setOnlyPartner(false); };

  return (
    <div className="screen">
      <p className="eyebrow">Étape 3 · Professionnels</p>
      <h1>Trouver un professionnel</h1>
      <p className="lead">Gynécologues, sages-femmes, psychologues, psychiatres et médecins, avec leurs tarifs. Le classement dépend de vos critères : personne ne paie pour apparaître plus haut.</p>
      <p><span className="free-note">✓ Prise de rendez-vous gratuite</span> <span className="free-note free-note--partner"><Pic e="🤝" /> Partenaires : créneaux réservés aux utilisatrices</span></p>

      <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filtres de recherche">
        <label className="search">
          <span className="sr-only">Rechercher un nom ou une ville</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un nom ou une ville…" />
        </label>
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
      </form>

      <div className="filter-chips" role="group" aria-label="Filtres rapides">
        <button className="chip" aria-pressed={reimbursed} onClick={() => setFilter('reimbursed', reimbursed ? '' : 'true')}><Pic e="💶" /> Remboursé</button>
        <button className="chip" aria-pressed={onlyTele} onClick={() => setOnlyTele((v) => !v)}><Pic e="💻" /> Téléconsultation</button>
        <button className="chip" aria-pressed={onlyPartner} onClick={() => setOnlyPartner((v) => !v)}><Pic e="🤝" /> Partenaires</button>
        <button className="chip" aria-pressed={onlyFav} onClick={() => setOnlyFav((v) => !v)}>♥ Mes favoris ({state.favorites.length})</button>
        {Object.entries(THEMES).map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={theme === k} onClick={() => setFilter('theme', theme === k ? '' : k)}>{l}</button>
        ))}
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="list-head">
        <p className="muted small" role="status">{loading ? 'Chargement…' : `${list.length} professionnel${list.length > 1 ? 's' : ''} (fictifs)`}</p>
        <label className="small">
          Trier par{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="pertinence">pertinence</option>
            <option value="prix">tarif le plus bas</option>
            <option value="dispo">disponibilité</option>
          </select>
        </label>
      </div>

      <ul className="pro-list">
        {list.map((p, i) => {
          const isFav = state.favorites.includes(p.id);
          const chosen = chosenIds.includes(p.id);
          return (
            <li key={p.id} className="pro" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <div className="pro__main">
                <div className="pro__who">
                  <Avatar name={p.name} />
                  <div>
                    <h2 className="pro__name">{p.name}</h2>
                    <p className="pro__meta">{p.professionLabel} · {p.city}</p>
                  </div>
                </div>
                <div className="pro__side">
                  {p.partner ? <span className="badge badge--partner" title="Convention de partenariat : créneaux réservés aux utilisatrices"><Pic e="🤝" /> Partenaire</span> : <span className="badge" title="Identité et numéro RPPS vérifiés">✓ Vérifiée</span>}
                  <button className="fav" aria-pressed={isFav} aria-label={isFav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`} onClick={() => fav(p)}>{isFav ? '♥' : '♡'}</button>
                </div>
              </div>
              <dl className="pro__facts">
                <div><dt>Tarif</dt><dd>{p.price} €</dd></div>
                <div><dt>Remboursement</dt><dd>{p.reimbursement}</dd></div>
                <div><dt>Disponibilité</dt><dd>{p.availability}</dd></div>
                {p.teleconsultation && <div><dt>Téléconsultation</dt><dd>Oui</dd></div>}
                {p.partner && <div><dt>Créneaux réservés</dt><dd>{p.slots} cette semaine</dd></div>}
              </dl>
              {p.themes?.length > 0 && <div className="pro__themes">{p.themes.map((t) => <span key={t}>{THEMES[t] || t}</span>)}</div>}
              {open === p.id ? (
                <div className="pro__contact">
                  <p>{p.address}<br /><a href={`tel:${p.phone.replace(/\s/g, '')}`}>{p.phone}</a></p>
                  {chosen ? (
                    <p className="success">✓ {state.referrals.find((r) => r.professional.id === p.id)?.slot ? `Créneau réservé : ${state.referrals.find((r) => r.professional.id === p.id).slot} (simulation).` : 'Enregistré.'} Nous prendrons de vos nouvelles dans 7 jours. <Link to="/app/rendez-vous">Voir mes rendez-vous</Link></p>
                  ) : p.partner ? (
                    <>
                      <p className="small"><strong>Réserver un créneau prioritaire</strong> (réservé aux utilisatrices de hercircle) :</p>
                      <div className="slot-list">
                        {slotsFor(p).map((sl) => <button key={sl} className="chip" onClick={() => choose(p, sl)}>{sl}</button>)}
                      </div>
                      <div className="row">
                        <button className="btn btn--ghost btn--sm" onClick={() => choose(p)}>Je préfère appeler</button>
                        {state.fiche?.savedAt && <Link className="btn btn--soft btn--sm" to="/app/fiche">Revoir ma fiche</Link>}
                      </div>
                    </>
                  ) : (
                    <div className="row">
                      <a className="btn btn--primary" href={doctolib(p)} target="_blank" rel="noopener noreferrer" onClick={() => choose(p)}>Prendre rendez-vous sur Doctolib ↗</a>
                      <button className="btn btn--soft" onClick={() => choose(p)}>J’appelle moi-même</button>
                      {state.fiche?.savedAt && <Link className="btn btn--soft" to="/app/fiche">Revoir ma fiche</Link>}
                    </div>
                  )}
                </div>
              ) : (
                <button className="btn btn--ghost" onClick={() => setOpen(p.id)} aria-expanded="false">Voir les coordonnées</button>
              )}
            </li>
          );
        })}
      </ul>
      {!loading && list.length === 0 && (
        <div className="empty">
          <div className="empty__icon" aria-hidden="true"><Pic e="🔎" /></div>
          <p>Aucun résultat avec ces critères.</p>
          <button className="btn btn--soft" onClick={resetAll}>Effacer les filtres</button>
        </div>
      )}
      <p className="note" style={{ marginTop: 20 }}>Prototype étudiant : les professionnels, les partenariats et les créneaux sont fictifs. Dans la version réelle, les fiches viennent de l’Annuaire Santé (données ouvertes RPPS) et le bouton Doctolib n’apparaît que si le professionnel y propose la réservation.</p>
    </div>
  );
}
