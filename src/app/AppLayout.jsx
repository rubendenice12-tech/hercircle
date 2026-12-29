import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import HelpButton from '../components/HelpButton.jsx';
import Chatbot from '../components/Chatbot.jsx';
import { Icon, QuickExitButton, ThemeButton } from '../components/ui.jsx';
import { useStore } from '../lib/store.jsx';

// Rubriques de l'application (partie 7.3)
const NAV = [
  { to: '/app', label: 'Accueil', icon: Icon.home, end: true },
  { to: '/app/point', label: 'Mon point', icon: Icon.point },
  { to: '/app/rendez-vous', label: 'Rendez-vous', icon: Icon.calendar, dot: true },
  { to: '/app/ressources', label: 'Ressources', icon: Icon.book },
  { to: '/app/profil', label: 'Profil', icon: Icon.user },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const { state } = useStore();
  const pendingFollowup = state.referrals.some((r) => !r.followup || r.followup.response === 'plus-tard');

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
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="app__navlink">
            <span aria-hidden="true" className="app__navicon"><n.icon /></span>
            <span>{n.label}</span>
            {n.dot && pendingFollowup && <span className="app__navdot" aria-label="Une question vous attend" />}
          </NavLink>
        ))}
      </nav>
      <main id="app-main" className="app__main" tabIndex={-1}>
        <Outlet />
      </main>
      <Chatbot />
    </div>
  );
}
