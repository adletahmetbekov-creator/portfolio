// Портфолио · site.js — работает без библиотек.
// Номер WhatsApp берётся из <meta name="contact-whatsapp">: пусто — кнопки не видно.
(function () {
  'use strict';
  var meta = document.querySelector('meta[name="contact-whatsapp"]');
  var num = meta ? meta.content.replace(/\D/g, '') : '';
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    if (!num) return;
    a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent('Здравствуйте! Хочу сайт для своего бизнеса.');
    a.target = '_blank';
    a.rel = 'noopener';
    a.hidden = false;
  });
})();
