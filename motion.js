/* Nader Absy — motion layer. Does nothing under reduced motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.hasAttribute('data-motion')) return;
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  /* ---------- split the name into letters ---------- */
  /* Screen readers get the original text via aria-label; the spans are presentational. */
  var hero = document.querySelector('.hero');
  var name = document.querySelector('.hero h1');
  if (hero && name) {
    var text = name.textContent.trim(), c = 0;
    name.setAttribute('aria-label', text);
    name.textContent = '';
    text.split(/\s+/).forEach(function (word, i) {
      if (i) name.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.setProperty('--c', c++);
        w.appendChild(s);
      });
      name.appendChild(w);
    });
    name.classList.add('split');
    // entrance: 80ms + c*40ms delay, .9s duration
    setTimeout(function () { name.classList.add('settled'); }, 80 + c * 40 + 950);

    /* ---------- the name reacts to the pointer ---------- */
    var chars = Array.from(name.querySelectorAll('.ch')), raf = 0, ev = null;
    var wave = function () {
      raf = 0;
      if (!name.classList.contains('settled')) return;
      var boxes = chars.map(function (ch) { return ch.getBoundingClientRect(); });
      chars.forEach(function (ch, i) {
        var r = boxes[i];
        var dx = ev ? ev.clientX - (r.left + r.width / 2) : 9999;
        var dy = ev ? ev.clientY - (r.top + r.height / 2) : 9999;
        var k = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 260);  // 1 under the pointer, 0 beyond 260px
        k = k * k * (3 - 2 * k);                                       // smoothstep, so the wave has soft edges
        ch.style.setProperty('--k', k.toFixed(3));
        ch.style.setProperty('--lift', (-k * 0.1 * r.height).toFixed(1) + 'px');
        ch.style.setProperty('--grow', (1 + k * .08).toFixed(3));
        ch.style.setProperty('--tilt', (clamp(-dx / 40, -1, 1) * k * -5).toFixed(2) + 'deg');
      });
    };
    hero.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(wave); });
    hero.addEventListener('pointerleave', function () { ev = null; if (!raf) raf = requestAnimationFrame(wave); });
  }

  /* ---------- reading progress ---------- */
  var bar = document.querySelector('.scroll-progress'), scheduled = false;
  var onScroll = function () {
    scheduled = false;
    var max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
  };
  window.addEventListener('scroll', function () { if (!scheduled) { scheduled = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
