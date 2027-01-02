// Site vitrine (partie 7.3 et annexe J) : Accueil, Comment ça marche, L'application, Ressources,
// Entreprises et mutuelles, Professionnels, Tarifs, Contact.
// Positionnement : une application consacrée avant tout à la santé mentale des femmes (18-45 ans surtout),
// qui les aide à trouver vite le bon professionnel, à échanger entre elles et à agir face aux violences.
// L'essentiel est gratuit ; le Premium relie tout en un parcours personnalisé.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '../lib/store.jsx';
import { Icon, QuickExitButton, ThemeButton } from '../components/ui.jsx';
import Chatbot from '../components/Chatbot.jsx';
import { Pic } from '../components/Pic.jsx';

const NAV = [
  ['comment', 'Comment ça marche'],
  ['application', 'L’application'],
  ['ressources', 'Ressources'],
  ['entreprises', 'Entreprises'],
  ['professionnels', 'Professionnels'],
  ['tarifs', 'Tarifs'],
  ['contact', 'Contact'],
];

const HERO_MESSAGES = [
  ['Gynécologue partenaire · Cannes', 'Créneau réservé · cette semaine'],
  ['Psychologue · Lyon', 'Remboursé · cette semaine'],
  ['Sage-femme · Cannes', 'Secteur 1 · sous 3 jours'],
];

const STATS = [
  { value: 22, suffix: ' jours', label: 'de délai médian pour un rendez-vous chez un gynécologue, contre 3 jours chez un généraliste.' },
  { value: 70, suffix: ' %', label: 'des rendez-vous chez un gynécologue sont obtenus après plus de sept jours.' },
  { value: 53, suffix: ' %', label: 'des femmes interrogées ont déjà reporté ou abandonné des soins gynécologiques.' },
];

const STEPS = [
  { t: 'Faites le point', d: 'Cinq questions simples, à votre rythme.' },
  { t: 'Préparez-vous', d: 'Une fiche d’une page, que vous modifiez comme vous voulez.' },
  { t: 'Prenez rendez-vous', d: 'Des professionnels vérifiés, avec leurs tarifs. Gratuit.' },
  { t: 'Donnez des nouvelles', d: 'Un message discret sept jours après.' },
];

const QUOTES = [
  ['J’étais épuisée et anxieuse depuis des mois. En dix minutes, j’avais un nom de psychologue et un rendez-vous.', 'Camille, 27 ans · stress et anxiété'],
  ['Je ne savais pas par où commencer pour porter plainte. La rubrique Violences m’a expliqué chaque étape, à mon rythme.', 'Lou, 26 ans · violences dans le couple'],
  ['La fiche m’a évité de tout oublier devant la sage-femme. J’ai enfin posé mes questions.', 'Sarah, 29 ans · après l’accouchement'],
  ['Le mode doux a tout changé : plus de photos de bébés après ma fausse couche.', 'Inès, 31 ans · après une perte'],
];

const FAQ = [
  ['Est-ce gratuit ?', 'L’essentiel, oui : faire le point, l’annuaire et la prise de rendez-vous, le forum, les groupes de parole, les articles et la rubrique Violences sont gratuits. Le Premium, un pack qui relie tout en un parcours personnalisé avec des rappels, coûte 7,99 € par mois ou 59,99 € par an, sans engagement.'],
  ['À qui s’adresse hercircle ?', 'Aux femmes adultes, surtout de 18 à 45 ans : stress, moral, violences, suivi gynécologique, désir d’enfant et PMA, grossesse, après une perte, ménopause. Le service est réservé aux personnes majeures.'],
  ['Dois-je créer un compte ?', 'Non. Vous pouvez faire le point sans compte. Vos réponses restent sur votre appareil.'],
  ['Le chatbot est-il une intelligence artificielle ?', 'Non. Cora répond avec des messages écrits à l’avance, à faire relire par des professionnels. Elle vous dirige au bon endroit de l’application et répond aux questions simples. Elle ne pose jamais de diagnostic.'],
  ['Que fait hercircle face aux violences ?', 'La rubrique Violences donne les bons contacts (17, 3919, 116 006…) et explique les démarches : consulter un médecin, garder des preuves, porter plainte. hercircle n’enregistre ni photo ni récit ; pour garder des preuves, il oriente vers Mémo de Vie, l’espace gratuit de France Victimes. hercircle oriente ; il ne remplace ni les urgences ni la police.'],
  ['Mon employeur peut-il voir mes réponses ?', 'Non. Il ne sait pas non plus si vous utilisez le service.'],
  ['Comment les professionnels sont-ils choisis ?', 'Nous partons de l’Annuaire Santé officiel (données ouvertes RPPS) et vérifions leur identité. Certains sont partenaires et réservent des créneaux à nos utilisatrices ; ce partenariat ne change pas leur place dans la liste. Quand un professionnel réserve sur Doctolib, le bouton « Prendre rendez-vous » y mène directement.'],
  ['Et si quelqu’un regarde mon écran ?', 'Le bouton « Sortie rapide » (ou trois appuis sur Échap) quitte le site immédiatement. Le mode discret retire les mots de santé du titre et des notifications.'],
  ['Puis-je tout supprimer ?', 'Oui, en un geste depuis votre profil.'],
];

const PLANS = [
  { name: 'Gratuit', price: '0 €', for: 'Pour toutes les femmes', items: ['Faire le point et aide d’urgence', 'Rubrique Violences et aide d’urgence', 'Forum, groupes de parole, articles', 'Annuaire et prise de rendez-vous', 'Fiche de rendez-vous'], cta: 'Commencer', to: '/app' },
  { name: 'Premium', price: '7,99 € / mois', sub: 'ou 59,99 € par an, sans engagement', for: 'Un parcours rien que pour vous', items: ['Articles choisis selon votre situation', 'Un parcours qui relie articles, groupes et démarches', 'Rappels réguliers', 'Offert par certaines entreprises et mutuelles'], cta: 'Essayer le Premium', to: '/app/premium', featured: true },
  { name: 'Professionnels', price: '39 € / mois', sub: 'sans commission', for: 'Gynécologues, sages-femmes, psys…', items: ['Fiche vérifiée (RPPS)', 'Lien vers votre page Doctolib', 'Partenariat : créneaux réservés'], cta: 'Nous écrire', href: '#contact' },
  { name: 'Entreprises', price: 'Dès 3 000 €', sub: 'offre pilote', for: 'Employeurs et mutuelles', items: ['Accès Premium offert aux salariées', 'Bilan anonyme', 'Guide RH'], cta: 'Recevoir le dossier', href: '#contact' },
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
              <p className="eyebrow">La santé mentale des femmes</p>
              <h1>Un cercle de soutien, <em>à chaque étape.</em></h1>
              <p className="lead">Faire le point, trouver vite le bon professionnel, échanger avec d’autres femmes et savoir quoi faire face aux violences : hercircle prend soin de votre moral, à chaque étape de votre vie.</p>
              <div className="row">
                <Link className="btn btn--primary btn--lg" to="/app/point">Faire le point gratuitement</Link>
                <a className="btn btn--ghost btn--lg" href="#application">Découvrir l’application</a>
              </div>
              <div className="trust-row"><span>Rendez-vous gratuits</span><span>Sans compte</span><span>Réponses gardées sur votre appareil</span></div>
            </div>
            <div className="orbit" aria-hidden="true">
              <div className="orbit__ring">
                <span className="orbit__dot orbit__dot--1"><Icon.shield /></span>
                <span className="orbit__dot orbit__dot--2"><Icon.chat /></span>
                <span className="orbit__dot orbit__dot--3"><Icon.people /></span>
                <span className="orbit__dot orbit__dot--4"><Icon.note /></span>
              </div>
              <div className="orbit__ring orbit__ring--2" />
              <div className="orbit__center">
                <p className="orbit__q">Vers qui me tourner&nbsp;?</p>
                <p key={msg} className="orbit__msg">{HERO_MESSAGES[msg][0]}<small>{HERO_MESSAGES[msg][1]}</small></p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="stats-title">
          <div className="wrap">
            <div className="section__head reveal">
              <p className="eyebrow">Pourquoi hercircle</p>
              <h2 id="stats-title">Trouver vite le bon professionnel reste difficile.</h2>
            </div>
            <div className="stats">
              {STATS.map((s, i) => (
                <div key={s.label} className={`stat reveal reveal-d${i + 1}`}>
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
                  <p>{s.label}</p>
                </div>
              ))}
            </div>
            <p className="source">Sources : Fondation Jean-Jaurès, analyse de données Doctolib, données 2023 (délais observés sur la plateforme) ; enquête IFOP pour Qare, 2025 (déclaratif). Ces chiffres ne mesurent pas la même chose et ne se comparent pas directement.</p>
          </div>
        </section>

        <section id="comment" className="section section--tint">
          <div className="wrap"><Demo /></div>
        </section>

        <section id="application" className="section" aria-labelledby="app-title">
          <div className="wrap pma">
            <div className="pma__copy reveal">
              <p className="eyebrow">L’application</p>
              <h2 id="app-title">Votre moral d’abord, <em>et le bon professionnel</em></h2>
              <p>hercircle se concentre sur l’essentiel : la santé mentale, l’accès rapide à un professionnel et l’aide face aux violences. Pour tout le reste, des articles écrits par des professionnels.</p>
              <ul className="checks">
                <li>Un espace pour le moral : forum, groupes de parole suggérés pour vous, exercices et journal</li>
                <li>Une rubrique Violences : les bons contacts, les démarches pour porter plainte et où garder des preuves en sécurité</li>
                <li>Un annuaire de gynécologues, sages-femmes, psychologues et psychiatres, avec réservation sur Doctolib</li>
                <li>Des médecins partenaires qui réservent des créneaux aux utilisatrices</li>
                <li>Des articles sourcés sur tous les sujets : cycle, contraception, grossesse, ménopause, PMA</li>
              </ul>
              <p className="pma__price"><strong>L’essentiel est gratuit.</strong> Le Premium relie tout en un parcours personnalisé, avec des rappels.</p>
              <div className="row">
                <Link className="btn btn--primary" to="/app/accompagnements">Voir tous les accompagnements</Link>
                <Link className="btn btn--ghost" to="/app/violences">La rubrique Violences</Link>
              </div>
            </div>
            <ol className="pma__steps reveal reveal-d2" aria-label="Les besoins accompagnés">
              {[
                ['Le moral', 'Stress, anxiété, charge mentale, solitude'],
                ['Les violences', 'Contacts, plainte, preuves'],
                ['Le suivi gynécologique', 'Trouver vite un rendez-vous'],
                ['Les grandes étapes', 'Désir d’enfant, PMA, grossesse, après une perte'],
                ['La ménopause', 'Moral, sommeil, à qui en parler'],
              ].map(([t, d], i) => (
                <li key={t}><span className="pma__n">{i + 1}</span><span><b>{t}</b><small>{d}</small></span></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className="wrap trust">
            {[
              ['🔒', 'Nous ne vendons pas vos données.', 'Vos réponses restent sur votre appareil. Vous pouvez tout effacer en un geste.'],
              ['⚖️', 'Personne ne paie pour être en haut.', 'Le classement des professionnels dépend de vos critères, pas de leur abonnement.'],
              ['🩺', 'Cora n’est pas une intelligence artificielle.', 'Ses réponses sont écrites à l’avance avec des professionnels. Elle oriente, sans jamais poser de diagnostic.'],
            ].map(([icon, t, d], i) => (
              <div key={t} className={`trust__item reveal reveal-d${i + 1}`}>
                <div className="trust__icon" aria-hidden="true"><Pic e={icon} /></div>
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
              <h2>Des articles relus, datés et sourcés</h2>
            </div>
            <div className="cards3">
              {[
                ['res-06', 'Mon soutien psy : comment ça marche ?', 'Des séances chez un psychologue, remboursées.', '3 min'],
                ['res-13', 'Violences : les démarches pour porter plainte', 'Se mettre à l’abri, se faire soigner, garder des preuves.', '4 min'],
                ['res-14', 'Vie sexuelle et contraception : les bonnes sources', 'Où trouver une information fiable, écrite par des professionnels.', '3 min'],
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
              <li>Accès Premium offert à toutes les salariées</li>
              <li>Bilan anonyme trimestriel</li>
              <li>Guide RH : violences, charge mentale, endométriose, ménopause, PMA</li>
              <li>Aucune donnée individuelle transmise</li>
            </ul>
          </div>
        </section>

        <section id="professionnels" className="section">
          <div className="wrap split">
            <div className="reveal">
              <p className="eyebrow">Professionnels</p>
              <h2>Rejoignez notre réseau de partenaires</h2>
              <p>Gynécologues, sages-femmes, psychologues, psychiatres : gagnez en visibilité, et recevez des patientes qui arrivent avec une fiche d’une page. Vous êtes installé·e depuis peu ? Le réseau vous aide à vous faire connaître.</p>
              <p>Abonnement fixe de 39 € par mois, pour le service et le référencement. Aucune commission sur les consultations, aucun classement payant.</p>
              <a className="btn btn--ghost" href="#contact">Devenir partenaire</a>
            </div>
            <ul className="checks reveal reveal-d2">
              <li>Fiche créée à partir de l’Annuaire Santé (RPPS)</li>
              <li>Lien vers votre page de réservation Doctolib</li>
              <li>Convention de partenariat : quelques créneaux réservés par semaine</li>
              <li>Premier déploiement prévu à Cannes</li>
            </ul>
          </div>
        </section>

        <section id="tarifs" className="section section--tint">
          <div className="wrap">
            <div className="section__head reveal">
              <p className="eyebrow">Tarifs</p>
              <h2>L’essentiel est gratuit</h2>
              <p className="lead">Pour toutes les femmes. Le Premium vous accompagne pas à pas, et votre entreprise ou votre mutuelle peut vous l’offrir.</p>
            </div>
            <div className="plans">
              {PLANS.map((p, i) => (
                <div key={p.name} className={`plan reveal reveal-d${(i % 3) + 1}${p.featured ? ' plan--featured' : ''}`}>
                  {p.featured && <span className="plan__flag">Le plus complet</span>}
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
                <p>Gratuit, sans compte, sans jugement, à votre rythme.</p>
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
              <p className="foot-alert"><strong>hercircle n’est pas un service d’urgence.</strong> En cas de danger immédiat, appelez le 15, le 17 ou le 112. Le 3114 (détresse) et le 3919 (violences) sont gratuits, jour et nuit.</p>
            </div>
            <div>
              <h3>Le service</h3>
              <ul>
                <li><Link to="/app">Ouvrir l’application</Link></li>
                <li><Link to="/app/point">Faire le point</Link></li>
                <li><Link to="/app/violences">Violences</Link></li>
                <li><Link to="/app/premium">Premium</Link></li>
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
      <Chatbot />
    </div>
  );
}
