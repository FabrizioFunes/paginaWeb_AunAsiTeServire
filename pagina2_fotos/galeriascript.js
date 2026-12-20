/* Galería — galeriascript.js */
(function () {
  'use strict';
  window.__ok = true; // avisa al HTML que el script cargó bien

  var R = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Pantalla de carga (mínimo 1 s para que se vea el libro) ---------- */
  var t0 = Date.now(), done = false;
  function start() {
    if (done) return;
    done = true;
    setTimeout(function () {
      R.classList.remove('is-loading');
      R.classList.add('ready');
    }, Math.max(0, 1000 - (Date.now() - t0)));
  }
  addEventListener('load', start);
  setTimeout(start, 5000); // por si alguna imagen tarda demasiado

  /* ---------- Luces que suben en el encabezado ---------- */
  var hs = $('.hero-sparks');
  if (hs && !calm) {
    for (var i = 0; i < (innerWidth < 700 ? 12 : 22); i++) {
      var s = document.createElement('span');
      s.style.cssText = '--x:' + rnd(0, 100) + '%;--s:' + rnd(3, 8) + 'px;--t:' + rnd(8, 16) + 's;--dl:-' + rnd(0, 16) + 's;--dx:' + rnd(-60, 60) + 'px';
      hs.appendChild(s);
    }
  }

  /* ---------- Estrellitas del footer ---------- */
  var STAR = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0c.8 7.2 4.8 11.2 12 12-7.2.8-11.2 4.8-12 12-.8-7.2-4.8-11.2-12-12C7.2 11.2 11.2 7.2 12 0z"/></svg>';
  $$('[data-sparkles]').forEach(function (box) {
    for (var i = 0; i < +box.dataset.sparkles; i++) {
      var s = document.createElement('span');
      s.innerHTML = STAR;
      s.style.cssText = 'left:' + rnd(2, 96) + '%;top:' + rnd(4, 92) + '%;--s:' + rnd(12, 28) + 'px;--dl:-' + rnd(0, 3) + 's';
      box.appendChild(s);
    }
  });

  /* ---------- Cada cuadro: etiqueta del capítulo + cantidad de fotos ---------- */
  var cuadros = $$('.cuadro');
  cuadros.forEach(function (c, i) {
    var links = $$('a', c), m = /CAPITULO\s+([^\/]+)\//i.exec(links[0].getAttribute('href') || '');
    var info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = '<b>Capítulo ' + (m ? m[1].replace(/\sY\s/i, ' y ') : i + 1) + '</b><span>' + links.length + ' foto' + (links.length > 1 ? 's' : '') + '</span>';
    c.appendChild(info);
    c.classList.add('reveal');
    c.style.setProperty('--d', (i % 3) * 0.08 + 's');
  });

  /* ---------- Aparición de elementos al hacer scroll ---------- */
  var io = ('IntersectionObserver' in window && !calm)
    ? new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add('vis');
          io.unobserve(el);
          // pasada la entrada, el hover vuelve a responder sin demora
          setTimeout(function () { el.style.setProperty('--d', '0s'); }, 1600);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })
    : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('vis'); });

  /* ---------- Scroll: barra de progreso + parallax del encabezado ---------- */
  var bar = $('#progress'), ov = $('.overlay'), tick = false;
  function onScroll() {
    tick = false;
    var y = scrollY, m = R.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, y / m) : 0) + ')';
    if (!calm && y < innerHeight) {
      ov.style.transform = 'translate3d(0,' + y * 0.25 + 'px,0)';
      ov.style.opacity = Math.max(0, 1 - y / (innerHeight * 0.6));
    }
  }
  addEventListener('scroll', function () {
    if (!tick) { tick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Visor de fotos: un grupo de GLightbox por capítulo ---------- */
  for (var g = 1; g <= 17; g++) {
    if ($('.grupo' + g)) {
      GLightbox({ selector: '.grupo' + g, loop: true, touchNavigation: true, openEffect: 'zoom', closeEffect: 'fade' });
    }
  }
})();