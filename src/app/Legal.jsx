// Mentions légales et confidentialité (accessibles depuis le Profil et le pied du site).
import { useEffect } from 'react';
import { LEGAL } from '../site/legal.js';

export default function Legal() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="legal">
      <p className="eyebrow">Informations</p>
      <h1>Mentions légales et confidentialité</h1>
      <p className="muted small">Dernière mise à jour : {LEGAL.maj}</p>
      {LEGAL.sections.map((s) => (
        <section key={s.titre} className="card legal__block">
          <h2 className="h3">{s.titre}</h2>
          {s.lignes.map((l) => <p key={l}>{l}</p>)}
        </section>
      ))}
    </div>
  );
}
