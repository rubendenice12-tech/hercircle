// Exercice de respiration guidée (cohérence cardiaque simplifiée : 4 s inspirer, 2 s retenir, 6 s expirer).
import { useEffect, useRef, useState } from 'react';
import { useStore, useToast } from '../lib/store.jsx';

const PHASES = [
  { key: 'in', label: 'Inspirez', secs: 4 },
  { key: 'hold', label: 'Retenez', secs: 2 },
  { key: 'out', label: 'Expirez', secs: 6 },
];
const CYCLES = 5;

export default function Breathe() {
  const { update } = useStore();
  const toast = useToast();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(PHASES[0].secs);
  const [cycle, setCycle] = useState(1);
  const timer = useRef(null);

  useEffect(() => {
    if (!running) return;
    timer.current = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      const nextPhase = (phase + 1) % PHASES.length;
      if (nextPhase === 0) {
        if (cycle >= CYCLES) {
          setRunning(false);
          setPhase(0);
          setLeft(PHASES[0].secs);
          setCycle(1);
          update((s) => ({ breathSessions: s.breathSessions + 1 }));
          toast('Exercice terminé. Bravo d’avoir pris ce temps pour vous.');
          return;
        }
        setCycle(cycle + 1);
      }
      setPhase(nextPhase);
      setLeft(PHASES[nextPhase].secs);
    }, 1000);
    return () => clearTimeout(timer.current);
  }, [running, left, phase, cycle, update, toast]);

  function toggle() {
    if (running) {
      setRunning(false);
      setPhase(0);
      setLeft(PHASES[0].secs);
      setCycle(1);
    } else setRunning(true);
  }

  const p = PHASES[phase];
  return (
    <div className="breathe">
      <h2 className="h3">Une minute pour souffler</h2>
      <div className={`breathe__circle ${running ? p.key : ''}`} aria-hidden="true">
        <span className="breathe__label">{running ? p.label : 'Prête ?'}</span>
      </div>
      <p className="breathe__count" aria-live="polite">
        {running ? `${p.label} · ${left} s · cycle ${cycle}/${CYCLES}` : `${CYCLES} respirations lentes, environ une minute`}
      </p>
      <button className={`btn ${running ? 'btn--ghost' : 'btn--primary'} btn--sm`} onClick={toggle}>
        {running ? 'Arrêter' : 'Commencer'}
      </button>
    </div>
  );
}
