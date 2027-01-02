// Rubrique « Accompagnements » : tout ce que hercircle propose, rangé par besoin.
// L'utilisatrice clique sur ce dont elle a besoin et arrive directement sur le bon onglet.
// Elle peut épingler ses accompagnements favoris et retrouve ceux ouverts récemment.
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';
import { CATEGORIES, supportById, visibleSupports } from '../lib/supports.js';
import { Pic } from '../components/Pic.jsx';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function useOpenSupport() {
  const { update } = useStore();
  return (id) => update((s) => ({ recentSupports: [id, ...(s.recentSupports || []).filter((x) => x !== id)].slice(0, 4) }));
}

export function SupportCard({ s, pinned, onPin, onOpen }) {
  return (
    <li className={`sup sup--${s.cat}`}>
      <Link to={s.to} className="sup__link" onClick={() => onOpen(s.id)}>
        <span className="sup__emoji" aria-hidden="true"><Pic e={s.emoji} /></span>
        <span className="sup__body">
          <strong>{s.title}{s.badge && <span className="sup__badge">{s.badge}</span>}</strong>
          <small>{s.text}</small>
        </span>
        <span className="sup__go" aria-hidden="true">→</span>
      </Link>
      {onPin && (
        <button className="sup__pin" aria-pressed={pinned} onClick={() => onPin(s.id)} aria-label={pinned ? `Retirer « ${s.title} » de mes raccourcis` : `Épingler « ${s.title} » dans mes raccourcis`}>
          {pinned ? '★' : '☆'}
        </button>
      )}
    </li>
  );
}

export default function Supports() {
  const { state, toggleIn } = useStore();
  const toast = useToast();
  const open = useOpenSupport();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const cat = params.get('cat') || '';
  const all = visibleSupports(state.settings.gentle);
  const pinned = state.pinnedSupports || [];
  const recent = (state.recentSupports || []).map(supportById).filter((s) => s && all.includes(s));

  function pin(id) {
    const was = pinned.includes(id);
    toggleIn('pinnedSupports', id);
    toast(was ? 'Retiré de vos raccourcis' : 'Ajouté à vos raccourcis, sur l’accueil', was ? 'info' : 'ok');
  }

  const list = useMemo(() => {
    const q = norm(query.trim());
    return all.filter((s) => (!cat || s.cat === cat) && (!q || norm(`${s.title} ${s.text} ${s.keywords}`).includes(q)));
  }, [all, cat, query]);

  const groups = CATEGORIES.map((c) => ({ ...c, items: list.filter((s) => s.cat === c.id) })).filter((g) => g.items.length);
  const filtering = cat || query.trim();

  return (
    <div className="screen screen--wide">
      <p className="eyebrow">Accompagnements</p>
      <h1>De quoi avez-vous besoin ?</h1>
      <p className="lead">Tout ce que hercircle vous propose, au même endroit. Touchez ce qui vous parle : vous arrivez directement au bon endroit. Revenez ici quand vous voulez.</p>

      <label className="search" style={{ display: 'block', margin: '18px 0 12px' }}>
        <span className="sr-only">Rechercher un accompagnement</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Décrivez ce que vous vivez : stress, je dors mal, PMA, seule…" />
      </label>
      <div className="filter-chips" role="group" aria-label="Filtrer par besoin">
        <button className="chip" aria-pressed={!cat} onClick={() => setParams({})}>Tout</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setParams(cat === c.id ? {} : { cat: c.id })}>{c.label}</button>
        ))}
      </div>

      {!filtering && (pinned.length > 0 || recent.length > 0) && (
        <div className="sup-mine">
          {pinned.length > 0 && (
            <section aria-labelledby="pinned-title">
              <h2 id="pinned-title" className="h3">★ Mes raccourcis</h2>
              <ul className="sup-grid">
                {pinned.map(supportById).filter((s) => s && all.includes(s)).map((s) => <SupportCard key={s.id} s={s} pinned onPin={pin} onOpen={open} />)}
              </ul>
            </section>
          )}
          {recent.length > 0 && (
            <section aria-labelledby="recent-title">
              <h2 id="recent-title" className="h3">Ouverts récemment</h2>
              <div className="filter-chips">
                {recent.map((s) => <Link key={s.id} className="chip" to={s.to} onClick={() => open(s.id)}><Pic e={s.emoji} /> {s.title}</Link>)}
              </div>
            </section>
          )}
        </div>
      )}

      {groups.map((g) => (
        <section key={g.id} className="sup-group" aria-labelledby={`g-${g.id}`}>
          <div className="sup-group__head">
            <h2 id={`g-${g.id}`} className="h3">{g.label}</h2>
            <span className="muted small">{g.hint}</span>
          </div>
          <ul className="sup-grid">
            {g.items.map((s) => <SupportCard key={s.id} s={s} pinned={pinned.includes(s.id)} onPin={pin} onOpen={open} />)}
          </ul>
        </section>
      ))}

      {list.length === 0 && (
        <div className="empty">
          <div className="empty__icon" aria-hidden="true"><Pic e="🔎" /></div>
          <p>Rien ne correspond à « {query} ». Cora, notre assistante, peut vous orienter, ou vous pouvez faire le point.</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
            <button className="btn btn--soft" onClick={() => { setQuery(''); setParams({}); }}>Tout afficher</button>
          </div>
        </div>
      )}

      {state.settings.gentle && <p className="note" style={{ marginTop: 20 }}>Mode doux activé : les accompagnements liés à la grossesse et aux bébés sont masqués.</p>}
    </div>
  );
}
