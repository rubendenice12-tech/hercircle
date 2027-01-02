// Suivi de l'humeur : un geste par jour, courbe des 7 derniers jours. Gardé sur l'appareil.
import { useState } from 'react';
import { todayKey, useStore, useToast } from '../lib/store.jsx';
import { Pic } from './Pic.jsx';

export const MOODS = [
  { value: 1, emoji: '😣', label: 'Très dur' },
  { value: 2, emoji: '😔', label: 'Difficile' },
  { value: 3, emoji: '😐', label: 'Moyen' },
  { value: 4, emoji: '🙂', label: 'Bien' },
  { value: 5, emoji: '😊', label: 'Très bien' },
];

const MESSAGES = {
  1: 'Merci de l’avoir noté. Vous n’avez pas à traverser ça seule : un professionnel peut vous écouter.',
  2: 'Les journées difficiles comptent aussi. Un exercice de respiration peut aider sur le moment.',
  3: 'Noté. Prenez soin de vous aujourd’hui.',
  4: 'Contente de le lire.',
  5: 'Très bonne nouvelle !',
};

function last7() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: todayKey(d), label: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '') };
  });
}

export default function Mood() {
  const { state, update } = useStore();
  const toast = useToast();
  const [hover, setHover] = useState(null);
  const today = todayKey();
  const current = state.moods.find((m) => m.date === today)?.value;
  const days = last7();
  const byDay = Object.fromEntries(state.moods.map((m) => [m.date, m.value]));

  function pick(value) {
    update((s) => ({ moods: [...s.moods.filter((m) => m.date !== today), { date: today, value }].slice(-120) }));
    toast('Humeur du jour enregistrée sur votre appareil');
  }

  // Courbe SVG
  const W = 440, H = 130, padX = 16, padY = 14;
  const x = (i) => padX + (i * (W - 2 * padX)) / 6;
  const y = (v) => H - padY - ((v - 1) * (H - 2 * padY - 16)) / 4;
  const pts = days.map((d, i) => (byDay[d.key] ? { i, v: byDay[d.key], d } : null)).filter(Boolean);
  const path = pts.map((p, k) => `${k ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join(' ');
  const shown = hover ?? pts.at(-1);
  const avg = pts.length ? (pts.reduce((a, p) => a + p.v, 0) / pts.length).toFixed(1).replace('.', ',') : null;

  return (
    <div>
      <div className="card__head">
        <h2 className="h3">Comment vous sentez-vous aujourd’hui ?</h2>
      </div>
      <div className="mood-pick" role="group" aria-label="Humeur du jour">
        {MOODS.map((m) => (
          <button key={m.value} aria-pressed={current === m.value} onClick={() => pick(m.value)}>
            <span aria-hidden="true"><Pic e={m.emoji} /></span>{m.label}
          </button>
        ))}
      </div>
      {current && <p className="small muted" role="status">{MESSAGES[current]}</p>}

      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Humeur des 7 derniers jours${avg ? `, moyenne ${avg} sur 5` : ', pas encore de données'}`}>
        {[1, 3, 5].map((v) => <line key={v} className="grid" x1={padX} x2={W - padX} y1={y(v)} y2={y(v)} />)}
        {pts.length > 1 && <path className="line" d={path} />}
        {pts.map((p) => (
          <circle key={p.d.key} className={`pt${shown?.d.key === p.d.key ? ' on' : ''}`} cx={x(p.i)} cy={y(p.v)} r={5.5} onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)} onClick={() => setHover(p)} />
        ))}
        {days.map((d, i) => <text key={d.key} x={x(i)} y={H - 1} textAnchor="middle">{d.label}</text>)}
      </svg>
      <p className="chart-tip">
        {shown ? <>{shown.d.label} : <Pic e={MOODS[shown.v - 1].emoji} /> {MOODS[shown.v - 1].label}</> : 'Votre courbe apparaîtra ici jour après jour.'}
        {avg && pts.length > 1 && ` · moyenne de la semaine ${avg}/5`}
      </p>
    </div>
  );
}
