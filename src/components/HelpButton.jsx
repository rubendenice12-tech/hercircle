// Bouton « Besoin d'aide maintenant » : visible sur chaque écran de l'application (partie 7.3).
import { useEffect, useRef, useState } from 'react';

export const HELP_NUMBERS = [
  { number: '15', label: 'SAMU', detail: 'Urgence médicale' },
  { number: '17', label: 'Police secours', detail: 'Danger immédiat, violences' },
  { number: '112', label: 'Urgence', detail: 'Numéro d’urgence européen' },
  { number: '3114', label: 'Prévention du suicide', detail: 'Gratuit, jour et nuit' },
  { number: '3919', label: 'Violences femmes info', detail: 'Gratuit et anonyme' },
  { number: '114', label: 'Par SMS', detail: 'Personnes sourdes ou malentendantes', sms: true },
];

export function HelpPanel({ onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" role="presentation" onClick={onClose}>
      <div className="help-panel" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}>
        <div className="help-panel__head">
          <h2 id="help-title">Besoin d’aide maintenant</h2>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Fermer l’aide">✕</button>
        </div>
        <p>Si vous êtes en danger, appelez tout de suite. Ces numéros sont gratuits.</p>
        <ul className="help-list">
          {HELP_NUMBERS.map((h) => (
            <li key={h.number}>
              <a className="help-call" href={`${h.sms ? 'sms' : 'tel'}:${h.number}`}>
                <span className="help-call__num">{h.number}</span>
                <span>
                  <strong>{h.label}</strong>
                  <small>{h.detail}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="muted small">hercircle n’est pas un service d’urgence.</p>
      </div>
    </div>
  );
}

export default function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="help-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span aria-hidden="true">●</span><span>Besoin d’aide<span className="long"> maintenant</span></span>
      </button>
      {open && <HelpPanel onClose={() => setOpen(false)} />}
    </>
  );
}
