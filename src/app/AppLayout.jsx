import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import HelpButton from '../components/HelpButton.jsx';
import Chatbot from '../components/Chatbot.jsx';
import { Icon, QuickExitButton, ThemeButton } from '../components/ui.jsx';
import { useStore } from '../lib/store.jsx';
import { supportById } from '../lib/supports.js';
import { Pic } from '../components/Pic.jsx';

// Rubriques de l'application (partie 7.3). Sur téléphone, la barre du bas garde 4 rubriques (desk: false)
// et un onglet « Plus » qui ouvre la liste de toutes les autres.
const NAV = [
  { to: '/app', label: 'Accueil', icon: Icon.home, end: true },
  { to: '/app/accompagnements', label: 'Accompagnements', short: 'Pour moi', icon: Icon.compass },
  { to: '/app/point', label: 'Mon point', icon: Icon.point },
  { to: '/app/forum', label: 'Forum', icon: Icon.chat },
  { to: '/app/violences', label: 'Violences', icon: Icon.shield, desk: true },
  { to: '/app/humeur', label: 'Mon humeur', icon: Icon.heart, desk: true },
  { to: '/app/groupes', label: 'Groupes de parole', icon: Icon.people, desk: true },
  { to: '/app/exercices', label: 'Exercices', icon: Icon.leaf, desk: true },
  { to: '/app/rendez-vous', label: 'Rendez-vous', icon: Icon.calendar, dot: true, desk: true },
  { to: '/app/ressources', label: 'Ressources', icon: Icon.book, desk: true },
  { to: '/app/profil', label: 'Profil', icon: Icon.user, desk: true },
  { to: '/app/aide', label: 'Aide et numéros', icon: Icon.drop, desk: true, moreOnly: true },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const { state } = useStore();
  const pinned = (state.pinnedSupports || []).map(supportById).filter(Boolean).slice(0, 5);
  const pendingFollowup = state.referrals.some((r) => !r.followup || r.followup.response === 'plus-tard');
  const [more, setMore] = useState(false);
  const moreBtn = useRef(null);
  const moreItems = NAV.filter((n) => n.desk);
  const moreActive = moreItems.some((n) => pathname.startsWith(n.to));

  // Fermer la liste « Plus » avec Échap, et à chaque changement de page.
  useEffect(() => setMore(false), [pathname]);
  useEffect(() => {
    if (!more) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setMore(false); moreBtn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [more]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('app-main')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className={`app${state.settings.gentle ? ' app--gentle' : ''}`}>
      <a className="skip" href="#app-main">Aller au contenu</a>
      <header className="app__top">
        <Link to="/" className="app__logo" aria-label="Retour au site hercircle">
          {state.settings.discreet ? <span className="discreet-mark">Mon espace</span> : <img src="/logo.png" alt="hercircle" />}
        </Link>
        <div className="app__actions">
          <QuickExitButton />
          <ThemeButton />
          <HelpButton />
        </div>
      </header>
      <nav className="app__nav" aria-label="Navigation de l’application">
        {NAV.filter((n) => !n.moreOnly).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={`app__navlink${n.desk ? ' app__navlink--desk' : ''}`}>
            <span aria-hidden="true" className="app__navicon"><n.icon /></span>
            {n.short ? <span><span className="nav-long">{n.label}</span><span className="nav-short">{n.short}</span></span> : <span>{n.label}</span>}
            {n.dot && pendingFollowup && <span className="app__navdot" aria-label="Une question vous attend" />}
          </NavLink>
        ))}
        <button ref={moreBtn} type="button" className={`app__navlink app__navmore${moreActive || more ? ' active' : ''}`} aria-expanded={more} aria-controls="more-sheet" onClick={() => setMore((m) => !m)}>
          <span aria-hidden="true" className="app__navicon"><Icon.more /></span>
          <span>Plus</span>
          {pendingFollowup && <span className="app__navdot" aria-label="Une question vous attend" />}
        </button>
        {pinned.length > 0 && (
          <div className="app__shortcuts">
            <p className="app__navtitle">★ Mes raccourcis</p>
            {pinned.map((p) => <Link key={p.id} to={p.to} className="app__shortcut"><span aria-hidden="true"><Pic e={p.emoji} /></span>{p.title}</Link>)}
          </div>
        )}
      </nav>
      {more && (
        <div className="overlay overlay--sheet" role="presentation" onClick={() => setMore(false)}>
          <div id="more-sheet" className="more-sheet" role="dialog" aria-modal="true" aria-labelledby="more-title" onClick={(e) => e.stopPropagation()}>
            <div className="more-sheet__head">
              <h2 id="more-title">Toutes les rubriques</h2>
              <button className="icon-btn" onClick={() => setMore(false)} aria-label="Fermer la liste" autoFocus>✕</button>
            </div>
            <ul className="more-sheet__list">
              {moreItems.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="more-sheet__link">
                    <span aria-hidden="true" className="app__navicon"><n.icon /></span>
                    <span>{n.label}</span>
                    {n.dot && pendingFollowup && <span className="more-sheet__badge">1 question</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <main id="app-main" className="app__main" tabIndex={-1}>
        <Outlet />
      </main>
      <Chatbot />
    </div>
  );
}
