// Interactions du site vitrine hercircle (version WordPress, sans dépendance).
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  // Thème clair / nuit, gardé sur l'appareil.
  var themeBtn = $('[data-theme-toggle]');
  function paintThemeBtn() {
    if (!themeBtn) return;
    var dark = root.dataset.theme === 'dark';
    themeBtn.firstElementChild.textContent = dark ? '☀︎' : '☾';
    themeBtn.setAttribute('aria-label', dark ? 'Passer en thème clair' : 'Passer en thème nuit');
  }
  paintThemeBtn();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('hc-site-theme', next); } catch (e) {}
    paintThemeBtn();
  });

  // Sortie rapide : bouton ou trois appuis sur Échap.
  function quickExit() {
    try { sessionStorage.clear(); } catch (e) {}
    window.location.replace('https://www.google.com/search?q=m%C3%A9t%C3%A9o');
  }
  var exitBtn = $('[data-exit]');
  if (exitBtn) exitBtn.addEventListener('click', quickExit);
  var hits = [];
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var now = Date.now();
    hits = hits.filter(function (t) { return now - t < 1200; });
    hits.push(now);
    if (hits.length >= 3) quickExit();
  });

  // Liens vers l'application ou GitHub : ouverts dans la fenêtre entière (jamais dans un cadre).
  $$('a[href^="http"]').forEach(function (a) {
    if (a.host !== window.location.host) a.target = '_top';
  });

  // En-tête : ombre au défilement, menu téléphone.
  var header = $('[data-header]');
  function onScroll() { if (header) header.classList.toggle('site__top--scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  var burger = $('[data-burger]');
  var nav = $('#site-nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = !nav.classList.contains('site__nav--open');
      nav.classList.toggle('site__nav--open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.textContent = open ? 'Fermer' : 'Menu';
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('site__nav--open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = 'Menu';
      });
    });
  }

  var hasIO = 'IntersectionObserver' in window;

  // Rubrique visible surlignée dans le menu.
  if (hasIO && nav) {
    var links = $$('a', nav);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.hash === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = a.hash && document.getElementById(a.hash.slice(1)); if (t) io.observe(t); });
  }

  // Apparition au défilement.
  var reveals = $$('.reveal');
  if (!hasIO || reduce) reveals.forEach(function (el) { el.classList.add('is-visible'); });
  else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); rio.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  }

  // Chiffres qui se comptent.
  $$('[data-count]').forEach(function (el) {
    var value = Number(el.dataset.count), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce || !hasIO) return;
    el.textContent = pre + '0' + suf;
    var cio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      cio.disconnect();
      var start = performance.now();
      (function tick(t) {
        var p = Math.min(1, (t - start) / 1200);
        el.textContent = pre + Math.round(value * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.5 });
    cio.observe(el);
  });

  // Messages qui défilent dans le cercle de l'accueil.
  $$('[data-rotate]').forEach(function (el) {
    var items = JSON.parse(el.dataset.rotate), i = 0;
    setInterval(function () {
      i = (i + 1) % items.length;
      var clone = el.cloneNode(false);
      clone.innerHTML = '';
      clone.appendChild(document.createTextNode(items[i][0]));
      var small = document.createElement('small');
      small.textContent = items[i][1];
      clone.appendChild(small);
      el.replaceWith(clone);
      el = clone;
    }, 3200);
  });

  // Démonstration interactive du Relais.
  $$('[data-demo]').forEach(function (demo) {
    var tabs = $$('[role="tab"]', demo), screens = $$('[data-screen]', demo), panel = $('[role="tabpanel"]', demo);
    var step = 0, timer = null, paused = false;
    function show(n) {
      step = n;
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === n));
        var bar = $('.demo__bar span', t);
        var fresh = bar.cloneNode(false);
        bar.replaceWith(fresh);
      });
      screens.forEach(function (s, k) {
        if (k === n) { s.hidden = false; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
        else s.hidden = true;
      });
      panel.setAttribute('aria-labelledby', tabs[n].id);
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(function () { show((step + 1) % tabs.length); }, 5000);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); });
      t.addEventListener('focus', function () { paused = true; demo.classList.add('demo--paused'); clearTimeout(timer); });
    });
    demo.addEventListener('mouseenter', function () { paused = true; demo.classList.add('demo--paused'); clearTimeout(timer); });
    demo.addEventListener('mouseleave', function () { paused = false; demo.classList.remove('demo--paused'); schedule(); });
    schedule();
  });

  // Témoignages en carrousel.
  $$('[data-quotes]').forEach(function (box) {
    var quotes = $$('[data-quote]', box), dots = $$('.quotes__dots button', box), i = 0, timer;
    function show(n) {
      i = n;
      quotes.forEach(function (q, k) { q.hidden = k !== n; });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', String(k === n)); });
      clearTimeout(timer);
      timer = setTimeout(function () { show((i + 1) % quotes.length); }, 6500);
    }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    show(0);
  });

  // Tarifs mensuels ou annuels.
  $$('[data-pricing]').forEach(function (sec) {
    var btns = $$('[data-period]', sec), save = $('[data-save]', sec);
    function set(period) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.period === period)); });
      $$('[data-price-month]', sec).forEach(function (el) { el.textContent = el.dataset['price' + (period === 'year' ? 'Year' : 'Month')]; });
      $$('[data-sub-month]', sec).forEach(function (el) { el.textContent = el.dataset['sub' + (period === 'year' ? 'Year' : 'Month')]; });
      if (save) save.hidden = period !== 'year';
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.period); }); });
  });

  // Formulaire de contact (prototype : rien n'est envoyé).
  $$('[data-contact]').forEach(function (form) {
    var whos = $$('[data-who]', form), area = $('textarea', form);
    whos.forEach(function (b) {
      b.addEventListener('click', function () {
        whos.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        area.placeholder = b.dataset.who;
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.innerHTML = '<p class="success" role="status">✓ Merci ! Ce site est un prototype étudiant : votre message n’a pas été envoyé ni enregistré.</p>';
    });
  });
})();

// Chatbot Cora sur le site vitrine (partie 7.5) : le même chatbot que dans l'application,
// qui répond par l'API hercircle (POST /chat), avec des réponses écrites à l'avance, sans IA.
(function () {
  'use strict';
  var API = 'https://hercircle-eight.vercel.app/api';
  var APP = 'https://hercircle-eight.vercel.app';
  var KEY = 'hc-site-chat';
  var FIRST = ['Je ne sais pas qui appeler', 'Que mettre dans ma fiche ?', 'Est-ce que je fais une dépression ?', 'C’est remboursé ?'];
  var HELP = [['15', 'SAMU, urgence médicale'], ['17', 'Police secours, danger immédiat'], ['112', 'Numéro d’urgence européen'], ['3114', 'Prévention du suicide, jour et nuit'], ['3919', 'Violences faites aux femmes, gratuit et anonyme'], ['114', 'Urgence par SMS']];
  var WELCOME = 'Bonjour, je suis Cora. Je suis un assistant automatique. Je ne remplace pas un professionnel de santé et je ne pose pas de diagnostic. Je peux vous orienter vers le bon espace de l’application.';
  var token = null, tokenEnd = 0, busy = false, open = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function now() { return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function load() { try { var m = JSON.parse(sessionStorage.getItem(KEY)); return Array.isArray(m) && m.length ? m : null; } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-40))); } catch (e) {} }
  var messages = load() || [{ from: 'bot', text: WELCOME, actions: [], at: now() }];

  function post(path, body, auth) {
    var headers = { 'content-type': 'application/json' };
    if (auth) headers.authorization = 'Bearer ' + auth;
    return fetch(API + path, { method: 'POST', headers: headers, body: JSON.stringify(body) }).then(function (r) {
      return r.json().then(function (d) { if (!r.ok) throw new Error(d && d.error || 'Erreur'); return d; });
    });
  }
  function session() {
    if (token && Date.now() < tokenEnd) return Promise.resolve(token);
    return post('/auth/login', { mode: 'guest' }).then(function (s) { token = s.token; tokenEnd = new Date(s.expiresAt).getTime() - 60000; return token; });
  }

  var fab = el('button', 'chat-fab');
  fab.type = 'button';
  fab.setAttribute('aria-controls', 'chatbot');
  var fabIcon = el('span', 'chat-fab__icon'); fabIcon.setAttribute('aria-hidden', 'true');
  var fabDot = el('span', 'chat-fab__dot'); fabDot.setAttribute('aria-hidden', 'true');
  var fabLabel = el('span', 'chat-fab__label'); fabLabel.setAttribute('aria-hidden', 'true');
  fab.appendChild(fabIcon); fab.appendChild(fabDot); fab.appendChild(fabLabel);

  var box = el('section', 'chat'); box.id = 'chatbot'; box.setAttribute('aria-label', 'Assistante hercircle'); box.hidden = true;
  var head = el('header', 'chat__head');
  var who = el('div', 'chat__who');
  var av = el('span', 'chat__avatar', 'C'); av.setAttribute('aria-hidden', 'true');
  var idt = el('div'); idt.appendChild(el('strong', '', 'Cora · assistante hercircle')); idt.appendChild(el('small', '', 'Assistant automatique · ne remplace pas un professionnel de santé'));
  who.appendChild(av); who.appendChild(idt);
  var tools = el('div', 'chat__tools');
  var reset = el('button', 'icon-btn icon-btn--light', '↺'); reset.type = 'button'; reset.setAttribute('aria-label', 'Effacer la conversation');
  var close = el('button', 'icon-btn icon-btn--light', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'Fermer l’assistante');
  tools.appendChild(reset); tools.appendChild(close);
  head.appendChild(who); head.appendChild(tools);
  var list = el('ol', 'chat__list'); list.setAttribute('aria-live', 'polite');
  var suggest = el('div', 'chat__suggest'); suggest.setAttribute('aria-label', 'Suggestions');
  var form = el('form', 'chat__form');
  var lab = el('label', 'sr-only', 'Votre message'); lab.htmlFor = 'chat-input';
  var input = el('input'); input.id = 'chat-input'; input.maxLength = 500; input.placeholder = 'Écrivez votre question…'; input.autocomplete = 'off';
  var sendBtn = el('button', 'btn btn--primary', '➤'); sendBtn.setAttribute('aria-label', 'Envoyer');
  form.appendChild(lab); form.appendChild(input); form.appendChild(sendBtn);
  box.appendChild(head); box.appendChild(list); box.appendChild(suggest); box.appendChild(form);
  document.body.appendChild(fab); document.body.appendChild(box);

  function runAction(a) {
    if (a.type === 'help') { messages.push({ from: 'bot', text: 'Numéros d’aide, gratuits :', help: true, actions: [], at: now() }); return render(); }
    if (a.type === 'navigate' && a.to) window.open(APP + a.to, '_top');
  }
  function render() {
    list.textContent = '';
    messages.forEach(function (m) {
      var li = el('li', 'bubble bubble--' + m.from + (m.category === 'urgence' ? ' bubble--alert' : ''));
      li.appendChild(el('p', '', m.text));
      if (m.help) {
        var ul = el('div', 'bubble__actions');
        HELP.forEach(function (h) { var a = el('a', 'chip', h[0] + ' · ' + h[1]); a.href = (h[0] === '114' ? 'sms:' : 'tel:') + h[0]; ul.appendChild(a); });
        li.appendChild(ul);
      }
      if (m.actions && m.actions.length) {
        var acts = el('div', 'bubble__actions');
        m.actions.forEach(function (a) { var b = el('button', 'chip', a.label); b.type = 'button'; b.addEventListener('click', function () { runAction(a); }); acts.appendChild(b); });
        li.appendChild(acts);
      }
      li.appendChild(el('time', '', m.at));
      list.appendChild(li);
    });
    if (busy) { var t = el('li', 'bubble bubble--bot bubble--typing'); t.setAttribute('aria-label', 'Cora écrit'); t.innerHTML = '<i></i><i></i><i></i>'; list.appendChild(t); }
    suggest.textContent = '';
    var sug = messages.length === 1 ? FIRST : [];
    suggest.hidden = !sug.length;
    sug.forEach(function (s) { var b = el('button', 'chip', s); b.type = 'button'; b.disabled = busy; b.addEventListener('click', function () { send(s); }); suggest.appendChild(b); });
    sendBtn.disabled = busy || !input.value.trim();
    list.scrollTop = list.scrollHeight;
    save();
  }
  function send(text) {
    var msg = (text || '').trim();
    if (!msg || busy) return;
    messages.push({ from: 'me', text: msg, at: now() });
    input.value = ''; busy = true; render();
    var started = Date.now();
    session().then(function (t) { return post('/chat', { message: msg }, t); }).then(function (r) {
      return { from: 'bot', text: r.reply, actions: r.actions || [], category: r.category, help: r.category === 'urgence', at: now() };
    }, function () {
      return { from: 'bot', text: 'Je n’arrive pas à répondre pour le moment. Si vous êtes en danger, appelez le 15 ou le 112.', actions: [], help: true, at: now() };
    }).then(function (reply) {
      setTimeout(function () { messages.push(reply); busy = false; render(); }, Math.max(0, 650 - (Date.now() - started)));
    });
  }
  function setOpen(v) {
    open = v; box.hidden = !v;
    fab.setAttribute('aria-expanded', String(v));
    fab.setAttribute('aria-label', v ? 'Fermer l’assistante' : 'Une question ? Ouvrir l’assistante');
    fabIcon.innerHTML = v ? '✕' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>'; fabLabel.textContent = v ? 'Fermer' : 'Une question ?'; fabDot.hidden = v;
    if (v) { render(); input.focus(); }
  }
  fab.addEventListener('click', function () { setOpen(!open); });
  close.addEventListener('click', function () { setOpen(false); });
  reset.addEventListener('click', function () { messages = [{ from: 'bot', text: WELCOME, actions: [], at: now() }]; render(); });
  input.addEventListener('input', function () { sendBtn.disabled = busy || !input.value.trim(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });
  setOpen(false);
})();
