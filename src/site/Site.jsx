// Site vitrine (partie 7.3 et annexe J) : Accueil, Comment ça marche, Ressources,
// Entreprises et mutuelles, Professionnels, Tarifs, Contact.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '../lib/store.jsx';
import { QuickExitButton, ThemeButton } from '../components/ui.jsx';

const NAV = [
  ['comment', 'Comment ça marche'],
  ['ressources', 'Ressources'],
  ['entreprises', 'Entreprises'],
  ['professionnels', 'Professionnels'],
  ['tarifs', 'Tarifs'],
  ['contact', 'Contact'],
];

const HERO_MESSAGES = [
  ['Psychologue · Lyon', 'Remboursé · cette semaine'],
  ['Sage-femme · Marseille', 'Secteur 1 · sous 3 jours'],
  ['Gynécologue · Paris', 'Téléconsultation possible'],
];

const STATS = [
  { value: 6, prefix: '1 sur ', label: 'jeune mère connaît une dépression post-partum.' },
  { value: 15, suffix: ' %', label: 'des grossesses connues s’arrêtent par une fausse couche.' },
  { value: 4, suffix: ' %', label: 'des bébés naissent après une aide médicale à la procréation.' },
];

const STEPS = [
  { t: 'Faites le point', d: 'Cinq questions simples, à votre rythme.' },
  { t: 'Préparez-vous', d: 'Une fiche d’une page, que vous modifiez comme vous voulez.' },
  { t: 'Trouvez quelqu’un', d: 'Des professionnels vérifiés, avec leurs tarifs.' },
  { t: 'Donnez des nouvelles', d: 'Un message discret sept jours après.' },
];

const QUOTES = [
  ['J’avais besoin de parler, mais je ne savais pas à qui. En dix minutes, j’avais un nom et un rendez-vous.', 'Léa, 34 ans · parcours de PMA'],
  ['La fiche m’a évité de tout oublier devant la sage-femme. J’ai enfin posé mes questions.', 'Sarah, 29 ans · après l’accouchement'],
  ['Le mode doux a tout changé : plus de photos de bébés après ma fausse couche.', 'Inès, 31 ans · après une perte'],
];

const FAQ = [
  ['Est-ce gratuit ?', 'L’orientation est gratuite. Le Premium ajoute des parcours complets, un suivi plus long et des groupes de parole.'],
  ['Dois-je créer un compte ?', 'Non. Vous pouvez faire le point sans compte. Vos réponses restent sur votre appareil.'],
  ['Le chatbot peut-il me dire ce que j’ai ?', 'Non. Il donne des informations générales et vous aide à trouver un professionnel. Il ne pose jamais de diagnostic.'],
  ['Mon employeur peut-il voir mes réponses ?', 'Non. Il ne sait pas non plus si vous utilisez le service.'],
  ['Comment les professionnels sont-ils choisis ?', 'Nous vérifions leur identité et leur enregistrement. Le classement dépend de vos critères, pas de leur abonnement.'],
  ['Et si quelqu’un regarde mon écran ?', 'Le bouton « Sortie rapide » (ou trois appuis sur Échap) quitte le site immédiatement. Le mode discret retire les mots de santé du titre et des notifications.'],
  ['Puis-je tout supprimer ?', 'Oui, en un geste depuis votre profil.'],
];

const PLANS = (yearly) => [
  { name: 'Gratuit', price: '0 €', for: 'Pour toutes', items: ['Faire le point', 'Fiche de rendez-vous', 'Annuaire de professionnels', 'Suivi à sept jours', 'Suivi de l’humeur'], cta: 'Commencer', to: '/app' },
  { name: 'Premium', price: yearly ? '4,99 € / mois' : '7,99 € / mois', sub: yearly ? 'soit 59,99 € par an' : 'sans engagement', for: 'Pour aller plus loin', items: ['Parcours complets', 'Suivi plus long', 'Groupes de parole modérés'], cta: 'Essayer (paiement simulé)', to: '/app', featured: true },
  { name: 'Professionnels', price: '39 € / mois', sub: 'sans commission', for: 'Sages-femmes, psychologues…', items: ['Fiche vérifiée', 'Disponibilités', 'Patientes mieux préparées'], cta: 'Nous écrire', href: '#contact' },
  { name: 'Entreprises', price: 'Dès 3 000 €', sub: 'offre pilote', for: 'Employeurs et mutuelles', items: ['Accès offert aux salariées', 'Bilan anonyme', 'Guide RH'], cta: 'Recevoir le dossier', href: '#contact' },
];

// Compteur qui s'anime quand il apparaît à l'écran.
function CountUp({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
    if (reduce || !('IntersectionObserver' in window)) return setN(value);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1200);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return <span ref={ref} className="stat__num">{prefix}{n}{suffix}</span>;
}

function PhoneScreen({ step }) {
  if (step === 0) return (
    <div key="0">
      <div className="ph-progress">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i < 3 ? 'on' : ''} />)}</div>
      <span className="ph-eyebrow">Question 3 sur 5</span>
      <span className="ph-title">De quoi avez-vous le plus besoin ?</span>
      <span className="ph-opt">Comprendre ce qui m’arrive</span>
      <span className="ph-opt ph-opt--on">Parler à quelqu’un</span>
      <span className="ph-opt">Trouver un rendez-vous</span>
      <span className="ph-btn">Continuer</span>
    </div>
  );
  if (step === 1) return (
    <div key="1">
      <span className="ph-eyebrow">Ma fiche</span>
      <span className="ph-title">Fiche pour le rendez-vous</span>
      <div className="ph-card"><b>Ma situation</b><span className="ph-line" /><span className="ph-line" style={{ width: '70%' }} /></div>
      <div className="ph-card"><b>Mes questions</b><span className="ph-line" /><span className="ph-line" style={{ width: '85%' }} /><span className="ph-line" style={{ width: '60%' }} /></div>
      <span className="ph-btn">Enregistrer ou imprimer</span>
    </div>
  );
  if (step === 2) return (
    <div key="2">
      <span className="ph-eyebrow">Professionnels</span>
      <span className="ph-title">Psychologue · Lyon</span>
      <div className="ph-card"><b>Camille Rocher</b><span>50 € · Mon soutien psy</span><span className="ph-tag">✓ Vérifiée</span></div>
      <div className="ph-card"><b>Inès Valette</b><span>Sage-femme · 30 €</span><span className="ph-tag">✓ Vérifiée</span></div>
      <span className="ph-btn">Je choisis</span>
    </div>
  );
  return (
    <div key="3">
      <span className="ph-eyebrow">7 jours plus tard</span>
      <div className="ph-notif"><small>Mon espace · maintenant</small>Comment allez-vous ? Une question sur votre démarche.</div>
      <span className="ph-title">Avez-vous obtenu un rendez-vous ?</span>
      <div className="ph-row"><span>Oui</span><span>Non</span></div>
      <div className="ph-card"><b>Pas de réponse ?</b><span>On vous propose d’autres noms.</span></div>
    </div>
  );
}

function Demo() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 5000);
    return () => clearTimeout(t);
  }, [step, paused]);

  return (
    <div className={`demo${paused ? ' demo--paused' : ''}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div>
        <div className="section__head reveal">
          <p className="eyebrow">Comment ça marche</p>
          <h2>Le Relais, en quatre étapes</h2>
          <p className="lead">Cliquez sur une étape pour voir l’écran correspondant.</p>
        </div>
        <div className="demo__steps" role="tablist" aria-label="Étapes du Relais">
          {STEPS.map((s, i) => (
            <button key={s.t} role="tab" id={`tab-${i}`} aria-selected={step === i} aria-controls="demo-screen" className="demo__step reveal" onClick={() => setStep(i)} onFocus={() => setPaused(true)}>
              <span className="demo__n">{i + 1}</span>
              <span><span className="demo__t">{s.t}</span><span className="demo__d">{s.d}</span></span>
              <span className="demo__bar" aria-hidden="true"><span key={`${i}-${step}`} /></span>
            </button>
          ))}
        </div>
      </div>
      <div className="demo__visual reveal reveal-d2">
        <div className="phone" id="demo-screen" role="tabpanel" aria-labelledby={`tab-${step}`}>
          <div className="phone__screen"><PhoneScreen step={step} /></div>
        </div>
      </div>
    </div>
  );
}

function Quotes() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((x) => (x + 1) % QUOTES.length), 6500);
    return () => clearTimeout(t);
  }, [i]);
  const [text, who] = QUOTES[i];
  return (
    <div className="quotes reveal">
      <p className="eyebrow">Elles l’ont testé</p>
      <blockquote key={i} className="quote" aria-live="polite">{text}</blockquote>
      <p className="quote__who">{who}</p>
      <div className="quotes__dots">
        {QUOTES.map((q, k) => (
          <button key={k} aria-label={`Témoignage ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} />
        ))}
      </div>
      <p className="source">Témoignages fictifs, écrits pour le prototype.</p>
    </div>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [who, setWho] = useState('particuliere');
  if (sent) {
    return <div className="contact-form"><p className="success" role="status">✓ Merci ! Ce site est un prototype étudiant : votre message n’a pas été envoyé ni enregistré.</p></div>;
  }
  return (
    <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="field">
        <span id="who-label">Vous êtes</span>
        <div className="segmented" role="group" aria-labelledby="who-label">
          {[['particuliere', 'Utilisatrice'], ['pro', 'Professionnel·le'], ['entreprise', 'Entreprise']].map(([v, l]) => (
            <button type="button" key={v} aria-pressed={who === v} onClick={() => setWho(v)}>{l}</button>
          ))}
        </div>
      </div>
      <label className="field">
        <span>Votre message</span>
        <textarea rows={4} placeholder={who === 'entreprise' ? 'Nombre de salariées, mutuelle actuelle…' : who === 'pro' ? 'Votre métier et votre ville…' : 'Merci de ne pas écrire d’information médicale.'} maxLength={1000} required />
      </label>
      <button className="btn btn--primary">Envoyer</button>
      <p className="muted small" style={{ marginTop: 12 }}>Prototype : aucun message n’est réellement envoyé.</p>
    </form>
  );
}

export default function Site() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [msg, setMsg] = useState(0);
  const [yearly, setYearly] = useState(true);
  const [active, setActive] = useState('');
  useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % HERO_MESSAGES.length), 3200);
    return () => clearInterval(t);
  }, []);

  // Surligne la rubrique visible dans le menu.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className={`site__top${scrolled ? ' site__top--scrolled' : ''}`}>
        <div className="wrap site__bar">
          <a href="#accueil" className="site__logo"><img src="/logo.png" alt="hercircle, accueil" /></a>
          <nav id="site-nav" className={`site__nav${menu ? ' site__nav--open' : ''}`} aria-label="Navigation du site">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={active === id ? 'is-active' : ''} onClick={() => setMenu(false)}>{label}</a>
            ))}
          </nav>
          <div className="site__tools">
            <QuickExitButton />
            <ThemeButton />
            <Link className="btn btn--primary btn--sm" to="/app">Ouvrir l’application</Link>
            <button className="site__burger" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((m) => !m)}>
              {menu ? 'Fermer' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      <main id="contenu">
        <section id="accueil" className="hero">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">PMA · Fausse couche · Après l’accouchement</p>
              <h1>Trouvez <em>vers qui vous tourner.</em></h1>
              <p className="lead">hercircle vous aide à préparer votre rendez-vous, à trouver un professionnel et à ne pas rester seule ensuite.</p>
              <div className="row">
                <Link className="btn btn--primary btn--lg" to="/app/point">Faire le point gratuitement</Link>
                <a className="btn btn--ghost btn--lg" href="#comment">Voir comment ça marche</a>
              </div>
              <div className="trust-row"><span>Sans compte</span><span>Réponses gardées sur votre appareil</span><span>2 minutes</span></div>
            </div>
            <div className="orbit" aria-hidden="true">
              <div className="orbit__ring">
                <span className="orbit__dot orbit__dot--1">🌱</span>
                <span className="orbit__dot orbit__dot--2">💬</span>
                <span className="orbit__dot orbit__dot--3">🤝</span>
                <span className="orbit__dot orbit__dot--4">📝</span>
              </div>
              <div className="orbit__ring orbit__ring--2" />
              <div className="orbit__center">
                <p className="orbit__q">Vers qui me tourner ?</p>
                <p key={msg} className="orbit__msg">{HERO_MESSAGES[msg][0]}<small>{HERO_MESSAGES[msg][1]}</small></p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="stats-title">
          <div className="wrap">
            <div className="section__head reveal">
              <p className="eyebrow">Pourquoi hercircle</p>
              <h2 id="stats-title">Ce n’est pas rare. Et pourtant, on reste souvent seule.</h2>
            </div>
            <div className="stats">
              {STATS.map((s, i) => (
                <div key={s.label} className={`stat reveal reveal-d${i + 1}`}>
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
                  <p>{s.label}</p>
                </div>
              ))}
            </div>
            <p className="source">Ordres de grandeur arrondis : Santé publique France (Enquête nationale périnatale 2021), The Lancet (2021), Agence de la biomédecine.</p>
          </div>
        </section>

        <section id="comment" className="section section--tint">
          <div className="wrap"><Demo /></div>
        </section>

        <section className="section">
          <div className="wrap trust">
            {[
              ['🔒', 'Nous ne vendons pas vos données.', 'Vos réponses restent sur votre appareil. Vous pouvez tout effacer en un geste.'],
              ['⚖️', 'Personne ne paie pour être en haut.', 'Le classement des professionnels dépend de vos critères, pas de leur abonnement.'],
              ['🩺', 'Le chatbot ne remplace pas un médecin.', 'Il informe et oriente. Il ne pose jamais de diagnostic et ne conseille aucun médicament.'],
            ].map(([icon, t, d], i) => (
              <div key={t} className={`trust__item reveal reveal-d${i + 1}`}>
                <div className="trust__icon" aria-hidden="true">{icon}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section section--tint">
          <div className="wrap"><Quotes /></div>
        </section>

        <section id="ressources" className="section">
          <div className="wrap">
            <div className="section__head reveal">
              <p className="eyebrow">Ressources</p>
              <h2>Des articles relus et datés</h2>
            </div>
            <div className="cards3">
              {[
                ['res-01', 'PMA : par où commencer ?', 'Les premières démarches et les questions à poser.', '3 min'],
                ['res-02', 'Après une fausse couche : à qui en parler ?', 'Votre peine est légitime. Voici vers qui vous tourner.', '3 min'],
                ['res-05', 'Vos droits au travail', 'Absences, arrêt, confidentialité : les bases.', '4 min'],
              ].map(([id, t, d, min], i) => (
                <Link key={id} className={`card card--link reveal reveal-d${i + 1}`} to={`/app/ressources?article=${id}`}>
                  <h3>{t}</h3><p>{d}</p><span className="card__meta">Lecture {min} · Relu par le comité santé →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="entreprises" className="section section--tint">
          <div className="wrap split">
            <div className="reveal">
              <p className="eyebrow">Entreprises et mutuelles</p>
              <h2>Soutenir vos salariées, sans entrer dans leur vie privée</h2>
              <p>Vous offrez hercircle à vos salariées. Vous recevez un bilan anonyme et un guide RH. Vous ne savez jamais qui utilise le service, ni pourquoi.</p>
              <p><strong>Tarif du pilote : 3 000 €.</strong> Écrivez-nous pour recevoir le dossier de deux pages.</p>
              <a className="btn btn--primary" href="#contact">Découvrir l’offre pilote</a>
            </div>
            <ul className="checks reveal reveal-d2">
              <li>Accès offert à toutes les salariées</li>
              <li>Bilan anonyme trimestriel</li>
              <li>Guide RH : PMA, fausse couche, retour de congé</li>
              <li>Aucune donnée individuelle transmise</li>
            </ul>
          </div>
        </section>

        <section id="professionnels" className="section">
          <div className="wrap split">
            <div className="reveal">
              <p className="eyebrow">Professionnels</p>
              <h2>Recevez des patientes mieux préparées</h2>
              <p>Sages-femmes, psychologues, gynécologues : vos patientes arrivent avec une fiche d’une page qui résume leur besoin et leurs questions.</p>
              <p>Abonnement fixe de 39 € par mois. Aucune commission sur les consultations, aucun classement payant.</p>
              <a className="btn btn--ghost" href="#contact">Rejoindre l’annuaire</a>
            </div>
            <ul className="checks reveal reveal-d2">
              <li>Identité et enregistrement vérifiés</li>
              <li>Vos tarifs et le remboursement affichés clairement</li>
              <li>Vos disponibilités mises à jour par vous</li>
            </ul>
          </div>
        </section>

        <section id="tarifs" className="section section--tint">
          <div className="wrap">
            <div className="section__head reveal">
              <p className="eyebrow">Tarifs</p>
              <h2>L’orientation est gratuite</h2>
            </div>
            <div className="pricing__toggle">
              <div className="segmented" role="group" aria-label="Période de facturation">
                <button aria-pressed={!yearly} onClick={() => setYearly(false)}>Mensuel</button>
                <button aria-pressed={yearly} onClick={() => setYearly(true)}>Annuel</button>
              </div>
              {yearly && <span className="save">−37 % sur le Premium</span>}
            </div>
            <div className="plans">
              {PLANS(yearly).map((p, i) => (
                <div key={p.name} className={`plan reveal reveal-d${(i % 3) + 1}${p.featured ? ' plan--featured' : ''}`}>
                  {p.featured && <span className="plan__flag">Le plus choisi</span>}
                  <h3>{p.name}</h3>
                  <p className="plan__for">{p.for}</p>
                  <p className="plan__price">{p.price}{p.sub && <small>{p.sub}</small>}</p>
                  <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  {p.to ? <Link className={`btn ${p.featured ? 'btn--primary' : 'btn--ghost'}`} to={p.to}>{p.cta}</Link> : <a className="btn btn--ghost" href={p.href}>{p.cta}</a>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap faq">
            <h2 className="reveal">Questions fréquentes</h2>
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section id="contact" className="section section--tint">
          <div className="wrap split">
            <div className="reveal">
              <p className="eyebrow">Contact</p>
              <h2>Écrivez-nous</h2>
              <p>Une question sur le service, l’offre entreprise ou l’annuaire ? Nous répondons sous deux jours ouvrés.</p>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="cta-band reveal">
              <div>
                <h2>Deux minutes pour savoir vers qui vous tourner.</h2>
                <p>Sans compte, sans jugement, à votre rythme.</p>
              </div>
              <Link className="btn btn--lg" to="/app/point">Faire le point</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site__foot">
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <img src="/logo.png" alt="hercircle" className="foot-logo" />
              <p className="foot-alert"><strong>hercircle n’est pas un service d’urgence.</strong> En cas de danger immédiat, appelez le 15 ou le 112. Le 3114 est gratuit et ouvert jour et nuit.</p>
            </div>
            <div>
              <h3>Le service</h3>
              <ul>
                <li><Link to="/app">Ouvrir l’application</Link></li>
                <li><Link to="/app/point">Faire le point</Link></li>
                <li><Link to="/app/ressources">Ressources</Link></li>
              </ul>
            </div>
            <div>
              <h3>En savoir plus</h3>
              <ul>
                <li><a href="#entreprises">Entreprises et mutuelles</a></li>
                <li><a href="#professionnels">Professionnels</a></li>
                <li><a href="https://github.com/rubendenice12-tech/hercircle">Code source</a></li>
                <li><Link to="/app/mentions-legales">Mentions légales</Link></li>
              </ul>
            </div>
          </div>
          <p className="muted small">Prototype réalisé dans le cadre de la SAE « Développement d’un projet digital », BUT Techniques de Commercialisation, IUT de Cannes, 2026-2027. Données fictives.</p>
        </div>
      </footer>
    </div>
  );
}
