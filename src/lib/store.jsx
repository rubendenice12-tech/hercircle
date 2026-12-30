// État de l'application, gardé sur l'appareil (localStorage). Rien n'est envoyé sans action de l'utilisatrice.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const KEY = 'hc-state-v1';

export const EMPTY = {
  answers: {},
  checkin: null, // { id, urgent, summary, recommended }
  fiche: null, // { id, fields, hidden: [] }
  referrals: [], // { id, professional, createdAt, followup }
  moods: [], // { date: 'AAAA-MM-JJ', value: 1..5, note }
  favorites: [], // identifiants de professionnels
  readArticles: [],
  savedArticles: [],
  breathSessions: 0,
  premium: null, // abonnement Premium simulé : { since, plan: 'mois' | 'an' }
  cycle: { periods: [], symptoms: {} }, // débuts de règles (AAAA-MM-JJ) et symptômes notés par jour
  forumPosts: [], // messages écrits sur ce prototype (restent sur l'appareil)
  forumLikes: [],
  pinnedSupports: [], // accompagnements épinglés (raccourcis)
  recentSupports: [], // accompagnements ouverts récemment
  exercisesDone: {}, // { idExercice: nombre de fois }
  journal: [], // { id, date, prompt, text }
  safetyPlan: {}, // plan de sécurité personnel
  groups: [], // groupes de parole réservés (simulation)
  settings: { name: '', gentle: false, discreet: false, theme: 'auto', largeText: false, reduceMotion: false },
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw);
    const { pmaPlan, ...rest } = saved; // ancienne version : le parcours PMA payant devient le Premium
    return { ...EMPTY, ...rest, premium: rest.premium ?? pmaPlan ?? null, cycle: { ...EMPTY.cycle, ...rest.cycle }, settings: { ...EMPTY.settings, ...saved.settings } };
  } catch {
    return EMPTY;
  }
}

export const todayKey = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

const StoreContext = createContext(null);
const ToastContext = createContext(() => {});

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  useEffect(() => {
    // Sans accord (annexe 3.6), les réponses de santé restent en mémoire le temps de la visite, sans être enregistrées.
    const { answers, checkin, ...rest } = state;
    localStorage.setItem(KEY, JSON.stringify(state.healthConsent === false ? rest : state));
  }, [state]);

  // Mode discret : un titre d'onglet neutre, sans mot de santé.
  useEffect(() => {
    document.title = state.settings.discreet ? 'Mon espace' : 'hercircle · L’application santé tout-en-un des femmes';
  }, [state.settings.discreet]);

  // Thème (clair, nuit, automatique), grand texte, animations réduites.
  useEffect(() => {
    const root = document.documentElement;
    const { theme, largeText, reduceMotion } = state.settings;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && mq.matches);
      root.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1c1218' : '#752E57');
    };
    apply();
    root.classList.toggle('large-text', largeText);
    root.classList.toggle('reduce-motion', reduceMotion);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.settings.theme, state.settings.largeText, state.settings.reduceMotion]);

  const toast = useCallback((text, kind = 'ok') => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const value = useMemo(
    () => ({
      state,
      update: (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })),
      setSetting: (key, val) => setState((s) => ({ ...s, settings: { ...s.settings, [key]: val } })),
      toggleIn: (listKey, id) =>
        setState((s) => ({ ...s, [listKey]: s[listKey].includes(id) ? s[listKey].filter((x) => x !== id) : [...s[listKey], id] })),
      reset: () => {
        localStorage.removeItem(KEY);
        setState(EMPTY);
      },
    }),
    [state],
  );

  return (
    <StoreContext.Provider value={value}>
      <ToastContext.Provider value={toast}>
        {children}
        <div className="toasts" aria-live="polite" role="status">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`}>
              <span aria-hidden="true">{t.kind === 'ok' ? '✓' : 'ℹ'}</span> {t.text}
            </div>
          ))}
        </div>
      </ToastContext.Provider>
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
export const useToast = () => useContext(ToastContext);

// Fait apparaître les éléments .reveal quand ils entrent à l'écran.
export function useReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add('is-visible'), io.unobserve(en.target))),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Sortie rapide : quitte le site vers une page neutre, sans retour possible avec « Précédent ».
export function quickExit() {
  try {
    sessionStorage.clear();
  } catch {}
  window.location.replace('https://www.google.com/search?q=m%C3%A9t%C3%A9o');
}
