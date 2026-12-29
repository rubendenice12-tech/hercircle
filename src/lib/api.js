// Client de l'API. La session (jeton) reste dans l'onglet (sessionStorage) et expire après 30 minutes.
const TOKEN_KEY = 'hc-token';

function getToken() {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const { token, expiresAt } = JSON.parse(raw);
    return new Date(expiresAt) > new Date() ? token : null;
  } catch {
    return null;
  }
}

function saveToken(session) {
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token: session.token, expiresAt: session.expiresAt }));
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function raw(method, path, body, token) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(res.status, data?.error || 'Erreur');
  return data;
}

export async function loginGuest() {
  const session = await raw('POST', '/auth/login', { mode: 'guest' });
  saveToken(session);
  return session;
}

export async function loginDemo(email, password) {
  const session = await raw('POST', '/auth/login', { email, password });
  saveToken(session);
  return session;
}

// Appel protégé : ouvre une session invitée si besoin, et réessaie une fois si elle a expiré.
async function authed(method, path, body) {
  let token = getToken() || (await loginGuest()).token;
  try {
    return await raw(method, path, body, token);
  } catch (err) {
    if (err.status !== 401) throw err;
    token = (await loginGuest()).token;
    return raw(method, path, body, token);
  }
}

export const api = {
  checkin: (answers) => authed('POST', '/checkins', { answers }),
  summary: (payload) => authed('POST', '/summaries', payload),
  professionals: (params) => raw('GET', `/professionals?${new URLSearchParams(params)}`),
  resources: (gentle) => raw('GET', `/resources?gentle=${gentle ? 'true' : 'false'}`),
  referral: (payload) => authed('POST', '/referrals', payload),
  followup: (payload) => authed('POST', '/followups', payload),
  chat: (message) => authed('POST', '/chat', { message }),
  deleteMe: async () => {
    const token = getToken();
    if (token) await raw('DELETE', '/me', null, token).catch(() => {});
    clearSession();
  },
};
