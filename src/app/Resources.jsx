// Écran Ressources : articles relus et datés. Le mode doux masque les contenus sur la grossesse.
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';

const TAGS = { pma: 'PMA', perte: 'Après une perte', 'post-partum': 'Après l’accouchement', droits: 'Droits' };

export default function Resources() {
  const { state } = useStore();
  const gentle = state.settings.gentle;
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const openId = params.get('article');

  useEffect(() => {
    api.resources(gentle).then(setItems).catch(() => setError('Les articles n’ont pas pu être chargés.'));
  }, [gentle]);

  const article = items.find((r) => r.id === openId);

  if (article) {
    return (
      <article className="screen screen--narrow">
        <button className="link-btn" onClick={() => setParams({})}>← Toutes les ressources</button>
        <h1>{article.title}</h1>
        <p className="muted small">Relu le {new Date(article.reviewedAt).toLocaleDateString('fr-FR')} · {article.reviewedBy}</p>
        {article.body.map((p, i) => <p key={i}>{p}</p>)}
        <div className="card card--soft">
          <p>Cet article donne des informations générales. Il ne remplace pas l’avis d’un professionnel.</p>
          <Link to="/app/professionnels">Trouver un professionnel</Link>
        </div>
      </article>
    );
  }

  return (
    <div className="screen">
      <p className="eyebrow">Ressources</p>
      <h1>Des articles relus et datés</h1>
      {gentle && <p className="note">Mode doux activé : les contenus sur la grossesse et les bébés sont masqués.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="res-list">
        {items.map((r) => (
          <li key={r.id} className="res">
            <ul className="tags tags--small">{r.tags.map((t) => <li key={t}>{TAGS[t]}</li>)}</ul>
            <h2 className="h3">{r.title}</h2>
            <p>{r.summary}</p>
            <p className="muted small">Relu le {new Date(r.reviewedAt).toLocaleDateString('fr-FR')} · {r.readingMinutes} min</p>
            <button className="btn btn--ghost" onClick={() => setParams({ article: r.id })} aria-label={`Lire « ${r.title} »`}>Lire</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
