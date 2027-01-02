// Chatbot scénarisé (partie 7.5). Les réponses viennent de l'API POST /chat.
// Interactif : indicateur de saisie, suggestions après chaque réponse, avis sur les réponses,
// conversation gardée dans l'onglet (sessionStorage), effacement en un geste.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { HelpPanel } from './HelpButton.jsx';
import { Pic } from './Pic.jsx';

const KEY = 'hc-chat';
const FIRST = ['Je ne sais pas qui appeler', 'Que mettre dans ma fiche ?', 'Est-ce que je fais une dépression ?', 'Quel médicament prendre ?'];
const NEXT = ['C’est remboursé ?', 'Mes droits au travail', 'Je me sens seule', 'Trouver une sage-femme'];

const now = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const welcome = () => ({
  from: 'bot',
  text: 'Bonjour, je suis Cora. Je suis un assistant automatique. Je ne remplace pas un professionnel de santé et je ne pose pas de diagnostic. Je peux vous aider à trouver une information, à remplir votre fiche ou à lancer le Relais.',
  actions: [],
  at: now(),
});

function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    return Array.isArray(saved) && saved.length ? saved : [welcome()];
  } catch {
    return [welcome()];
  }
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadChat);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-40)));
  }, [messages]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function send(text) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((m) => [...m, { from: 'me', text: message, at: now() }]);
    setInput('');
    setBusy(true);
    const started = Date.now();
    let reply;
    try {
      const res = await api.chat(message);
      reply = { from: 'bot', text: res.reply, actions: res.actions, category: res.category, at: now() };
    } catch {
      reply = { from: 'bot', text: 'Je n’arrive pas à répondre pour le moment. Si vous êtes en danger, appelez le 15 ou le 112.', actions: [], at: now() };
    }
    // Petite pause pour que la réponse paraisse naturelle.
    const wait = Math.max(0, 650 - (Date.now() - started));
    setTimeout(() => {
      setMessages((m) => [...m, reply]);
      setBusy(false);
      if (reply.category === 'urgence') setHelp(true);
    }, wait);
  }

  function runAction(a) {
    if (a.type === 'help') return setHelp(true);
    if (a.type === 'navigate') {
      navigate(a.to);
      if (window.matchMedia('(max-width: 760px)').matches) setOpen(false);
    }
  }

  function rate(i, value) {
    setMessages((m) => m.map((x, k) => (k === i ? { ...x, rating: x.rating === value ? null : value } : x)));
  }

  const suggestions = messages.length === 1 ? FIRST : NEXT.filter((s) => !messages.some((m) => m.text === s));

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chatbot" aria-label={open ? 'Fermer l’assistante' : 'Une question ? Ouvrir l’assistante'}>
        <span className="chat-fab__icon" aria-hidden="true">{open ? '✕' : <Pic e="💬" />}</span>
        {!open && <span className="chat-fab__dot" aria-hidden="true" />}
        <span className="chat-fab__label" aria-hidden="true">{open ? 'Fermer' : 'Une question ?'}</span>
      </button>
      {open && (
        <section id="chatbot" className="chat" aria-label="Assistante hercircle">
          <header className="chat__head">
            <div className="chat__who">
              <span className="chat__avatar" aria-hidden="true">C</span>
              <div>
                <strong>Cora · assistante hercircle</strong>
                <small>Assistant automatique · ne remplace pas un professionnel de santé</small>
              </div>
            </div>
            <div className="chat__tools">
              <button className="icon-btn icon-btn--light" onClick={() => setMessages([welcome()])} aria-label="Effacer la conversation" title="Effacer la conversation">↺</button>
              <button className="icon-btn icon-btn--light" onClick={() => setOpen(false)} aria-label="Fermer l’assistante">✕</button>
            </div>
          </header>
          <ol className="chat__list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <li key={i} className={`bubble bubble--${m.from}${m.category === 'urgence' ? ' bubble--alert' : ''}`}>
                <p>{m.text}</p>
                {m.actions?.length > 0 && (
                  <div className="bubble__actions">
                    {m.actions.map((a) => (
                      <button key={a.label} className="chip" onClick={() => runAction(a)}>{a.label}</button>
                    ))}
                  </div>
                )}
                <time>{m.at}</time>
                {m.from === 'bot' && i > 0 && (
                  <div className="bubble__rate">
                    Utile ?
                    <button aria-pressed={m.rating === 'up'} aria-label="Réponse utile" onClick={() => rate(i, 'up')}><Pic e="👍" /></button>
                    <button aria-pressed={m.rating === 'down'} aria-label="Réponse pas utile" onClick={() => rate(i, 'down')}><Pic e="👎" /></button>
                    {m.rating && <span>Merci !</span>}
                  </div>
                )}
              </li>
            ))}
            {busy && <li className="bubble bubble--bot bubble--typing" aria-label="Cora écrit"><i /><i /><i /></li>}
          </ol>
          {suggestions.length > 0 && (
            <div className="chat__suggest" aria-label="Suggestions">
              {suggestions.map((s) => (
                <button key={s} className="chip" onClick={() => send(s)} disabled={busy}>{s}</button>
              ))}
            </div>
          )}
          <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <label className="sr-only" htmlFor="chat-input">Votre message</label>
            <input id="chat-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Écrivez votre question…" autoComplete="off" />
            <button className="btn btn--primary" disabled={busy || !input.trim()} aria-label="Envoyer">➤</button>
          </form>
        </section>
      )}
      {help && <HelpPanel onClose={() => setHelp(false)} />}
    </>
  );
}
