/* Aun así... Te serviré — script.js */
(function () {
  'use strict';
  window.__ok = true; // avisa al index que el script cargó bien

  var R = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Pantalla de carga (mínimo 1.1 s para que se vea el libro) ---------- */
  var t0 = Date.now(), done = false;
  function start() {
    if (done) return;
    done = true;
    setTimeout(function () {
      R.classList.remove('is-loading');
      R.classList.add('ready');
    }, Math.max(0, 1100 - (Date.now() - t0)));
  }
  addEventListener('load', start);
  setTimeout(start, 4500); // por si el video de YouTube tarda en cargar

  /* ---------- Luces que suben en el encabezado ---------- */
  var hs = $('.hero-sparks');
  if (hs && !calm) {
    for (var i = 0; i < (innerWidth < 700 ? 14 : 26); i++) {
      var s = document.createElement('span');
      s.style.cssText = '--x:' + rnd(0, 100) + '%;--s:' + rnd(3, 8) + 'px;--t:' + rnd(9, 20) + 's;--dl:-' + rnd(0, 20) + 's;--dx:' + rnd(-60, 60) + 'px';
      hs.appendChild(s);
    }
  }

  /* ---------- Estrellitas que titilan en las tarjetas ---------- */
  var STAR = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 0c.8 7.2 4.8 11.2 12 12-7.2.8-11.2 4.8-12 12-.8-7.2-4.8-11.2-12-12C7.2 11.2 11.2 7.2 12 0z"/></svg>';
  $$('[data-sparkles]').forEach(function (box) {
    for (var i = 0; i < +box.dataset.sparkles; i++) {
      var s = document.createElement('span');
      s.innerHTML = STAR;
      s.style.cssText = 'left:' + rnd(2, 96) + '%;top:' + rnd(4, 92) + '%;--s:' + rnd(12, 28) + 'px;--dl:-' + rnd(0, 3) + 's';
      box.appendChild(s);
    }
  });

  /* ---------- Aparición de elementos al hacer scroll ---------- */
  var io = ('IntersectionObserver' in window && !calm)
    ? new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' })
    : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('vis'); });

  /* ---------- Scroll: barra de progreso + parallax ---------- */
  var bar = $('#progress'), ov = $('.overlay'), decos = $$('[data-p]'), tick = false;
  function onScroll() {
    tick = false;
    var y = scrollY, m = R.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, y / m) : 0) + ')';
    if (calm) return;
    if (y < innerHeight * 1.2) {
      ov.style.transform = 'translate3d(0,' + y * 0.3 + 'px,0)';
      ov.style.opacity = Math.max(0, 1 - y / (innerHeight * 0.8));
    }
    decos.forEach(function (d) {
      var r = d.parentNode.getBoundingClientRect();
      if (r.bottom > -300 && r.top < innerHeight + 300) {
        d.style.transform = 'translate3d(0,' + (-(r.top + r.height / 2 - innerHeight / 2) * d.dataset.p) + 'px,0)';
      }
    });
  }
  addEventListener('scroll', function () {
    if (!tick) { tick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Inclinación 3D (libro y tarjeta de donaciones) ---------- */
  if (fine && !calm) {
    $$('.tilt-zone').forEach(function (z) {
      var t = $('.tilt', z);
      z.addEventListener('pointermove', function (e) {
        var r = z.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--ry', (x - 0.5) * 20 + 'deg');
        t.style.setProperty('--rx', (0.5 - y) * 20 + 'deg');
        t.style.setProperty('--gx', x * 100 + '%');
        t.style.setProperty('--gy', y * 100 + '%');
      });
      z.addEventListener('pointerleave', function () {
        t.style.setProperty('--rx', '0deg');
        t.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Copiar datos de donación ---------- */
  var toast = $('#toast'), tt;
  function say(m) {
    toast.textContent = m;
    toast.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('on'); }, 2000);
  }
  function flash(b) {
    b.classList.add('ok');
    setTimeout(function () { b.classList.remove('ok'); }, 2000);
  }
  function copy(txt) {
    return (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).catch(function () {
      var a = document.createElement('textarea'), ok = false;
      a.value = txt;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(a);
      a.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove();
      if (!ok) throw 0;
    });
  }
  function fail() { alert('No se pudo copiar. Intenta manualmente.'); }

  function copiarTexto() {
    var txt = $$('#info-donacion .dato').map(function (d) {
      return $('dt', d).textContent + ': ' + $('dd', d).textContent.trim();
    }).concat($('.mp').textContent.trim()).join('\n');
    copy(txt).then(function () { flash($('.btn-copiar')); say('¡Datos copiados!'); }, fail);
  }
  window.copiarTexto = copiarTexto;
  $('.btn-copiar').addEventListener('click', copiarTexto);

  $$('.copy-mini').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.closest('.dato');
      copy($('dd', d).textContent.trim()).then(function () {
        flash(b);
        say($('dt', d).textContent + ' copiado');
      }, fail);
    });
  });

  /* ---------- Carrusel (pausa cuando no está en pantalla) ---------- */
  var c = $('#multiImageCarousel');
  if (c && window.bootstrap) {
    var car = bootstrap.Carousel.getOrCreateInstance(c, { interval: 3500, ride: 'carousel', pause: 'hover' });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        e[0].isIntersecting ? car.cycle() : car.pause();
      }).observe(c);
    }
  }
})();