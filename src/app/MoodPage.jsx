// Onglet « Mon humeur » : l'humeur du jour, une note, et les 30 derniers jours en un coup d'œil.
// Ce n'est pas un diagnostic : si les journées difficiles s'enchaînent, on propose d'en parler à quelqu'un.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Mood, { MOODS } from '../components/Mood.jsx';
import { todayKey, useStore, useToast } from '../lib/store.jsx';
import { Pic } from '../components/Pic.jsx';

function lastDays(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: todayKey(d), d };
  });
}

export default function MoodPage() {
  const { state, update } = useStore();
  const toast = useToast();
  const today = todayKey();
  const todayMood = state.moods.find((m) => m.date === today);
  const [note, setNote] = useState(todayMood?.note || '');
  const byDay = Object.fromEntries(state.moods.map((m) => [m.date, m]));
  const days = lastDays(30);
  const week = lastDays(7).map((d) => byDay[d.key]).filter(Boolean);
  const hardDays = week.filter((m) => m.value <= 2).length;
  const filled = days.filter((d) => byDay[d.key]);
  const counts = MOODS.map((m) => ({ ...m, n: filled.filter((d) => byDay[d.key].value === m.value).length }));

  function saveNote(e) {
    e.preventDefault();
    update((s) => ({ moods: s.moods.map((m) => (m.date === today ? { ...m, note: note.trim() } : m)) }));
    toast('Note enregistrée sur votre appareil');
  }

  return (
    <div className="screen">
      <p className="eyebrow">Mon humeur</p>
      <h1>Comment allez-vous, vraiment ?</h1>
      <p className="lead">Un geste par jour suffit. Avec le temps, vous verrez ce qui vous fait du bien, et ce qui pèse.</p>

      <div className="dash">
        <section className="card span-4"><Mood /></section>
        <section className="card span-2">
          <h2 className="h3">Un mot sur aujourd’hui</h2>
          {todayMood ? (
            <form onSubmit={saveNote}>
              <label>
                <span className="sr-only">Note du jour</span>
                <textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ce qui a compté aujourd’hui…" />
              </label>
              <button className="btn btn--soft btn--sm" style={{ marginTop: 8 }}>Enregistrer la note</button>
            </form>
          ) : (
            <p className="small muted">Choisissez d’abord votre humeur du jour, puis ajoutez une note si vous le souhaitez.</p>
          )}
        </section>

        {hardDays >= 4 && (
          <section className="card span-6 mood-alert" role="status">
            <h2 className="h3">Plusieurs journées difficiles cette semaine</h2>
            <p>Vous avez noté {hardDays} journées difficiles sur les 7 derniers jours. Ce n’est pas un diagnostic, mais vous n’avez pas à porter ça seule : en parler à un professionnel peut aider.</p>
            <div className="row">
              <Link className="btn btn--primary" to="/app/point">Faire le point</Link>
              <Link className="btn btn--ghost" to="/app/professionnels?profession=psychologue">Trouver un psychologue</Link>
            </div>
          </section>
        )}

        <section className="card span-6" aria-labelledby="month-title">
          <div className="card__head">
            <h2 id="month-title" className="h3">Mes 30 derniers jours</h2>
            <span className="badge">{filled.length} / 30 jours notés</span>
          </div>
          <ol className="mood-month">
            {days.map(({ key, d }) => {
              const m = byDay[key];
              return (
                <li key={key} className={`mood-day${m ? ` mood-day--${m.value}` : ''}${key === today ? ' mood-day--today' : ''}`} title={m?.note || ''}>
                  <span className="mood-day__n">{d.getDate()}</span>
                  <span aria-hidden="true">{m ? <Pic e={MOODS[m.value - 1].emoji} /> : '·'}</span>
                  <span className="sr-only">{d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} : {m ? MOODS[m.value - 1].label : 'pas noté'}</span>
                </li>
              );
            })}
          </ol>
          <ul className="mood-legend">
            {counts.map((c) => <li key={c.value}><span aria-hidden="true"><Pic e={c.emoji} /></span> {c.label} : {c.n}</li>)}
          </ul>
        </section>

        <section className="card span-6">
          <h2 className="h3">Quand c’est difficile</h2>
          <div className="filter-chips">
            <Link className="chip" to="/app/exercices?ex=respiration"><Pic e="🌬️" /> Respirer une minute</Link>
            <Link className="chip" to="/app/journal"><Pic e="📓" /> Écrire ce que je ressens</Link>
            <Link className="chip" to="/app/groupes"><Pic e="🫶" /> Parler à d’autres femmes</Link>
            <Link className="chip" to="/app/accompagnements">Tous les accompagnements →</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
