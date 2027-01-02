// Petits composants partagés : icônes, bouton de thème, sortie rapide, avatar.
import { useEffect } from 'react';
import { quickExit, useStore } from '../lib/store.jsx';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Icon = {
  home: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>),
  point: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></svg>),
  calendar: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>),
  book: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M4 21V5M8 7h7" /></svg>),
  compass: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>),
  leaf: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" /><path d="M5 19l8-8" /></svg>),
  drop: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z" /></svg>),
  chat: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M4 5h16v11H9l-5 4z" /></svg>),
  heart: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M12 20s-7-4.5-9-9a4.5 4.5 0 018-3 4.5 4.5 0 018 3c-2 4.5-7 9-7 9z" /></svg>),
  shield: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z" /></svg>),
  people: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><circle cx="9" cy="8" r="3.5" /><circle cx="17" cy="9" r="2.5" /><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M15.5 14.5c2.5 0 4.5 1.5 5.5 4.5" /></svg>),
  note: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h5" /></svg>),
  more: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>),
  user: () => (<svg viewBox="0 0 24 24" aria-hidden="true" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>),
};

export function ThemeButton() {
  const { state, setSetting } = useStore();
  const { theme } = state.settings;
  const dark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <button
      className="theme-btn"
      onClick={() => setSetting('theme', dark ? 'light' : 'dark')}
      aria-label={dark ? 'Passer en thème clair' : 'Passer en thème nuit'}
      title={dark ? 'Thème clair' : 'Thème nuit'}
    >
      <span aria-hidden="true">{dark ? '☀︎' : '☾'}</span>
    </button>
  );
}

// Bouton « Sortie rapide » + raccourci : appuyer trois fois sur Échap.
export function QuickExitButton() {
  useEffect(() => {
    let hits = [];
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      const now = Date.now();
      hits = [...hits.filter((t) => now - t < 1200), now];
      if (hits.length >= 3) quickExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <button className="exit-btn" onClick={quickExit} aria-label="Sortie rapide : quitter le site" title="Quitte le site tout de suite (ou appuyez 3 fois sur Échap)">
      Sortie rapide
    </button>
  );
}

const COLORS = ['#752E57', '#96456B', '#C2577A', '#7B0E25', '#A8577E', '#5E3A6E'];
export function Avatar({ name }) {
  const clean = name.replace(/^Dr\s+/, '');
  const initials = clean.split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
  const color = COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  return <span className="avatar" style={{ background: color }} aria-hidden="true">{initials}</span>;
}
