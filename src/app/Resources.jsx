// Écran Ressources : articles relus et datés. Le mode doux masque les contenus sur la grossesse.
// Interactif : recherche, filtres par thème, articles lus et enregistrés, barre de progression de lecture.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore, useToast } from '../lib/store.jsx';
import { Pic } from '../components/Pic.jsx';

const TAGS = { violences: 'Violences', sexualite: 'Vie sexuelle et contraception', regles: 'Règles et cycle', menopause: 'Ménopause', stress: 'Stress et anxiété', sommeil: 'Sommeil', moral: 'Moral', travail: 'Travail et charge mentale', pma: 'PMA', perte: 'Après une perte', 'post-partum': 'Après l’accouchement', droits: 'Droits' };

function ReadingBar() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setW(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div className="reading-bar" style={{ width: `${w}%` }} aria-hidden="true" />;
}

export default function Resources() {
  const { state, update, toggleIn } = useStore();
  const toast = useToast();
  const gentle = state.settings.gentle;
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [params, setParams] = useSearchParams();
  const [tag, setTag] = useState(params.get('tag') || '');
  const [onlySaved, setOnlySaved] = useState(false);
  const openId = params.get('article');

  useEffect(() => {
    api.resources(gentle).then(setItems).catch(() => setError('Les articles n’ont pas pu être chargés.'));
  }, [gentle]);

  const urlTag = params.get('tag');
  useEffect(() => { if (urlTag) setTag(urlTag); }, [urlTag]);

  const article = items.find((r) => r.id === openId);

  useEffect(() => {
    if (article && !state.readArticles.includes(article.id)) update((s) => ({ readArticles: [...s.readArticles, article.id] }));
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article?.id]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((r) =>
      (!tag || r.tags.includes(tag)) &&
      (!onlySaved || state.savedArticles.includes(r.id)) &&
      (!q || `${r.title} ${r.summary} ${r.body.join(' ')}`.toLowerCase().includes(q)));
  }, [items, query, tag, onlySaved, state.savedArticles]);

  function save(id) {
    const was = state.savedArticles.includes(id);
    toggleIn('savedArticles', id);
    toast(was ? 'Retiré de vos articles enregistrés' : 'Article enregistré pour plus tard', was ? 'info' : 'ok');
  }

  if (article) {
    const saved = state.savedArticles.includes(article.id);
    const others = items.filter((r) => r.id !== article.id && r.tags.some((t) => article.tags.includes(t))).slice(0, 2);
    return (
      <article className="screen screen--narrow">
        <ReadingBar />
        <button className="link-btn" onClick={() => setParams({})}>← Toutes les ressources</button>
        <ul className="tags tags--small" style={{ marginTop: 16 }}>{article.tags.map((t) => <li key={t}>{TAGS[t]}</li>)}</ul>
        <h1>{article.title}</h1>
        <p className="muted small">Relu le {new Date(article.reviewedAt).toLocaleDateString('fr-FR')} · {article.reviewedBy} · {article.readingMinutes} min de lecture</p>
        <div className="row">
          <button className="btn btn--soft btn--sm" aria-pressed={saved} onClick={() => save(article.id)}>{saved ? '★ Enregistré' : '☆ Enregistrer'}</button>
        </div>
        <div className="article">{article.body.map((p, i) => <p key={i}>{p}</p>)}</div>
        {article.sources?.length > 0 && (
          <div className="card sources">
            <h2 className="h3">Pour aller plus loin</h2>
            <ul>{article.sources.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul>
          </div>
        )}
        <div className="card">
          <p>Cet article donne des informations générales. Il ne remplace pas l’avis d’un professionnel.</p>
          <Link className="btn btn--primary btn--sm" to="/app/professionnels">Trouver un professionnel</Link>
        </div>
        {others.length > 0 && (
          <>
            <h2 className="h3">À lire ensuite</h2>
            <div className="mini-res">
              {others.map((o) => <button key={o.id} onClick={() => setParams({ article: o.id })}>{o.title}<small>{o.readingMinutes} min →</small></button>)}
            </div>
          </>
        )}
      </article>
    );
  }

  const readCount = items.filter((r) => state.readArticles.includes(r.id)).length;

  return (
    <div className="screen">
      <p className="eyebrow">Ressources</p>
      <h1>Comprendre ce que vous vivez</h1>
      <p className="lead">{items.length ? `Vous avez lu ${readCount} article${readCount > 1 ? 's' : ''} sur ${items.length}.` : 'Chargement des articles…'}</p>
      {gentle && <p className="note">Mode doux activé : les contenus sur la grossesse et les bébés sont masqués.</p>}

      <label className="search" style={{ display: 'block', margin: '16px 0 12px' }}>
        <span className="sr-only">Rechercher un article</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher : stress, sommeil, arrêt de travail, psychologue…" />
      </label>
      <div className="filter-chips" role="group" aria-label="Filtrer par thème">
        <button className="chip" aria-pressed={!tag && !onlySaved} onClick={() => { setTag(''); setOnlySaved(false); }}>Tout</button>
        {Object.entries(TAGS).map(([k, l]) => <button key={k} className="chip" aria-pressed={tag === k} onClick={() => setTag(tag === k ? '' : k)}>{l}</button>)}
        <button className="chip" aria-pressed={onlySaved} onClick={() => setOnlySaved((v) => !v)}>★ Enregistrés ({state.savedArticles.length})</button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <ul className="res-list">
        {list.map((r, i) => {
          const read = state.readArticles.includes(r.id);
          const saved = state.savedArticles.includes(r.id);
          return (
            <li key={r.id} className="res" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="res__top">
                <ul className="tags tags--small">{r.tags.map((t) => <li key={t}>{TAGS[t]}</li>)}</ul>
                {read && <span className="res__read">✓ Lu</span>}
              </div>
              <h2 className="h3">{r.title}</h2>
              <p>{r.summary}</p>
              <p className="muted small">Relu le {new Date(r.reviewedAt).toLocaleDateString('fr-FR')} · {r.readingMinutes} min</p>
              <div className="row" style={{ marginBottom: 0 }}>
                <button className="btn btn--ghost btn--sm" onClick={() => setParams({ article: r.id })} aria-label={`Lire « ${r.title} »`}>{read ? 'Relire' : 'Lire'}</button>
                <button className="btn btn--soft btn--sm" aria-pressed={saved} onClick={() => save(r.id)} aria-label={saved ? `Retirer « ${r.title} » des enregistrés` : `Enregistrer « ${r.title} »`}>{saved ? '★' : '☆'}</button>
              </div>
            </li>
          );
        })}
      </ul>
      {items.length > 0 && list.length === 0 && (
        <div className="empty">
          <div className="empty__icon" aria-hidden="true"><Pic e="📚" /></div>
          <p>Aucun article ne correspond.</p>
          <button className="btn btn--soft" onClick={() => { setQuery(''); setTag(''); setOnlySaved(false); }}>Tout afficher</button>
        </div>
      )}
    </div>
  );
}
