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
