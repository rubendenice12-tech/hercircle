// État de l'application, gardé sur l'appareil (localStorage). Rien n'est envoyé sans action de l'utilisatrice.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'hc-state-v1';

export const EMPTY = {
  answers: {},
  checkin: null, // { id, urgent, summary, recommended }
  fiche: null, // { id, fields, hidden: [] }
  referrals: [], // { id, professional, profession, city, createdAt, followup }
  settings: { gentle: false, discreet: false },
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Mode discret : un titre d'onglet neutre, sans mot de santé.
  useEffect(() => {
    document.title = state.settings.discreet ? 'Mon espace' : 'hercircle · Trouvez vers qui vous tourner';
  }, [state.settings.discreet]);

  const value = useMemo(
    () => ({
      state,
      update: (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })),
      setSetting: (key, val) => setState((s) => ({ ...s, settings: { ...s.settings, [key]: val } })),
      reset: () => {
        localStorage.removeItem(KEY);
        setState(EMPTY);
      },
    }),
    [state],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
