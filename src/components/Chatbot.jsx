// Chatbot scénarisé (partie 7.5). Les réponses viennent de l'API POST /chat.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { HelpPanel } from './HelpButton.jsx';

const SUGGESTIONS = ['Je ne sais pas qui appeler', 'Que mettre dans ma fiche ?', 'Est-ce que je fais une dépression ?', 'Quel médicament prendre ?'];

const WELCOME = {
  from: 'bot',
  text: 'Bonjour, je suis l’assistante de hercircle. Je peux vous aider à trouver une information, à remplir votre fiche ou à lancer le Relais. Je ne remplace pas un médecin et je ne pose pas de diagnostic.',
  actions: [],
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((m) => [...m, { from: 'me', text: message }]);
    setInput('');
    setBusy(true);
    try {
      const res = await api.chat(message);
      setMessages((m) => [...m, { from: 'bot', text: res.reply, actions: res.actions, category: res.category }]);
    } catch {
      setMessages((m) => [...m, { from: 'bot', text: 'Je n’arrive pas à répondre pour le moment. Si vous êtes en danger, appelez le 15 ou le 112.', actions: [] }]);
    } finally {
      setBusy(false);
    }
  }

  function runAction(a) {
    if (a.type === 'help') return setHelp(true);
    if (a.type === 'navigate') {
      navigate(a.to);
      if (window.matchMedia('(max-width: 700px)').matches) setOpen(false);
    }
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chatbot">
        {open ? 'Fermer' : 'Une question ?'}
      </button>
      {open && (
        <section id="chatbot" className="chat" aria-label="Assistante hercircle">
          <header className="chat__head">
            <div>
              <strong>Assistante hercircle</strong>
              <small>Réponses préparées · ne remplace pas un médecin</small>
            </div>
            <button className="icon-btn icon-btn--light" onClick={() => setOpen(false)} aria-label="Fermer l’assistante">✕</button>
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
              </li>
            ))}
            {busy && <li className="bubble bubble--bot bubble--typing" aria-label="L’assistante écrit">•••</li>}
          </ol>
          {messages.length === 1 && (
            <div className="chat__suggest">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}
          <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <label className="sr-only" htmlFor="chat-input">Votre message</label>
            <input id="chat-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Écrivez votre question…" autoComplete="off" />
            <button className="btn btn--primary" disabled={busy || !input.trim()}>Envoyer</button>
          </form>
        </section>
      )}
      {help && <HelpPanel onClose={() => setHelp(false)} />}
    </>
  );
}
