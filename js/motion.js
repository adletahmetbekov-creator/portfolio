/* Портфолио · motion.js — GSAP + ScrollTrigger + Lenis.
   Без библиотек или при prefers-reduced-motion ничего не прячет: страница просто статична. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('motion-ok');

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var lenis = null;

  try { init(); } catch (err) {
    console.warn('[motion] отключено:', err);
    ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    gsap.globalTimeline.clear();
    gsap.set($$('[data-reveal], [data-reveal] *, [data-hero] *, [data-hero-word], [data-hero-shot]'), { clearProps: 'all' });
    if (lenis) lenis.destroy();
    root.classList.remove('motion-ok');
  }

  function init() {
    if (typeof window.Lenis === 'function') {
      lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    hero();
    reveals();
    marquee();
    tilt();
    magnetic();
    header();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !root.classList.contains('motion-ok')) return;
    var hash = a.getAttribute('href');
    if (hash.length < 2) return;
    var target = hash === '#top' ? 0 : doc.querySelector(hash);
    if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  });

  function splitWords(el) {
    if (el._w) return el._w;
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var o = doc.createElement('span'); o.className = 'split-w';
            var i = doc.createElement('span'); i.textContent = p;
            o.appendChild(i); frag.appendChild(o); words.push(i);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    })(el);
    el._w = words;
    return words;
  }

  /* Первый экран: буквы мега-слова, скриншот влетает, параллакс за курсором, уход при прокрутке */
  function hero() {
    var h = $('[data-hero]');
    if (!h) return;
    var word = $('[data-hero-word]', h);
    var shot = $('[data-hero-shot]', h);
    var letters = [];
    if (word) {
      var txt = word.textContent; word.textContent = '';
      txt.split('').forEach(function (c) {
        var s = doc.createElement('span'); s.className = 's-letter'; s.textContent = c;
        word.appendChild(s); letters.push(s);
      });
    }
    var tl = gsap.timeline({ delay: 0.15 });
    tl.from(letters, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.06 }, 0)
      .from(shot, { yPercent: 40, rotation: 12, autoAlpha: 0, scale: 0.8, duration: 1.6, ease: 'expo.out' }, 0.35)
      .from($$('[data-hero-item]', h), { autoAlpha: 0, y: 30, duration: 1.1, ease: 'power3.out', stagger: 0.1 }, 0.6);

    if (fine && shot) {
      var x = gsap.quickTo(shot, 'x', { duration: 1, ease: 'power3.out' });
      var y = gsap.quickTo(shot, 'y', { duration: 1, ease: 'power3.out' });
      var r = gsap.quickTo(shot, 'rotationY', { duration: 1, ease: 'power3.out' });
      h.addEventListener('pointermove', function (e) {
        var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        x(nx * 40); y(ny * 30); r(nx * 10);
      });
      h.addEventListener('pointerleave', function () { x(0); y(0); r(0); });
    }
    var out = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: 1 } });
    if (shot) out.to(shot, { yPercent: -25, rotation: -4, ease: 'none' }, 0);
    if (word) out.to(word, { xPercent: -12, ease: 'none' }, 0);
  }

  function reveals() {
    $$('[data-reveal]').forEach(function (el) {
      var type = el.getAttribute('data-reveal');
      var st = { trigger: el, start: 'top 86%', once: true };
      if (type === 'words') gsap.from(splitWords(el), { yPercent: 115, rotation: 3, duration: 1.25, ease: 'expo.out', stagger: 0.07, scrollTrigger: st });
      else if (type === 'fade') gsap.from(el, { autoAlpha: 0, y: 50, duration: 1.2, ease: 'power3.out', scrollTrigger: st });
      else if (type === 'stagger') gsap.from(el.children, { autoAlpha: 0, y: 60, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: st });
      else if (type === 'mask') {
        var img = $('img', el);
        var tl = gsap.timeline({ scrollTrigger: st });
        tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath' }, 0);
        if (img) tl.from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0);
      }
    });
  }

  function marquee() {
    var box = $('[data-marquee]'), track = box && $('[data-marquee-track]', box);
    if (!track) return;
    var pos = 0, dir = 1, boost = 0, skew = 0, skewT = 0, active = false;
    var setX = gsap.quickSetter(track, 'xPercent'), setSkew = gsap.quickSetter(track, 'skewX', 'deg');
    ScrollTrigger.create({
      trigger: box, start: 'top bottom', end: 'bottom top',
      onToggle: function (s) { active = s.isActive; },
      onUpdate: function (s) { var v = s.getVelocity(); dir = s.direction; boost = Math.min(Math.abs(v) / 110, 16); skewT = gsap.utils.clamp(-7, 7, -v / 260); }
    });
    gsap.ticker.add(function (t, dt) {
      if (!active) return;
      pos -= dir * (1.6 + boost) * (dt / 1000);
      if (pos <= -50) pos += 50;
      if (pos > 0) pos -= 50;
      boost *= 0.93; skewT *= 0.9; skew += (skewT - skew) * 0.12;
      setX(pos); setSkew(skew);
    });
  }

  function tilt() {
    if (!fine) return;
    $$('[data-tilt]').forEach(function (el) {
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  function magnetic() {
    if (!fine) return;
    $$('[data-magnetic]').forEach(function (el) {
      var x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      var y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.3); y((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener('pointerleave', function () { x(0); y(0); });
    });
  }

  function header() {
    var hd = $('[data-header]');
    if (!hd) return;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
      hd.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 300);
      hd.classList.toggle('is-scrolled', s.scroll() > 40);
    } });
  }
})();
