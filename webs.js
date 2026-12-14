/* Animaciones de la página de webs. Va después de ui.js para que las palabras ya estén traducidas. */
(function () {
  var root = document.documentElement, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (sessionStorage.getItem('lacePw')) root.classList.add('no-load'); sessionStorage.setItem('lacePw', '1'); } catch (e) {}

  /* manifiesto: las palabras se encienden al bajar */
  var man = document.querySelector('.pw-words'), words = [];
  if (man) {
    [].slice.call(man.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) { words.push(n); return; }
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (!w.trim()) { f.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.textContent = w; s.setAttribute('data-no-i18n', ''); f.appendChild(s); words.push(s);
      });
      man.replaceChild(f, n);
    });
  }

  var floats = $$('.pw-floats img'), steps = document.querySelector('.pw-steps'), cards = $$('.pw-card'),
      dots = $$('.pw-dots li'), bar = document.querySelector('.pw-bar i'), incl = $$('.pw-incl li');
  function paint() {
    var h = innerHeight;
    if (!still) floats.forEach(function (f) { f.style.setProperty('--y', (scrollY * +f.getAttribute('data-speed')) + 'px'); });
    if (man) {
      var r = man.getBoundingClientRect(), p = (h * .82 - r.top) / (r.height + h * .3);
      words.forEach(function (w, i) { w.classList.toggle('on', i / words.length < p); });
    }
    if (steps) {
      var box = steps.getBoundingClientRect(), t = Math.min(1, Math.max(0, -box.top / (box.height - h)));
      var at = Math.min(cards.length - 1, Math.floor(t * cards.length));
      bar.style.setProperty('--p', t);
      dots.forEach(function (d, i) { d.classList.toggle('on', i === at); });
      cards.forEach(function (c, i) {
        var d = i - at;
        c.classList.toggle('top', d === 0);
        c.style.zIndex = cards.length - i;
        c.style.opacity = d < 0 ? 0 : d > 2 ? 0 : 1;
        c.style.transform = d < 0 ? 'translate(-120%,-40px) rotate(-14deg)' : 'translate(' + d * 10 + 'px,' + d * 8 + 'px) rotate(' + d * 2.5 + 'deg)';
      });
    }
    incl.forEach(function (li, i) { if (li.getBoundingClientRect().top < h * .92) { li.style.transitionDelay = (i * .08) + 's'; li.classList.add('on'); } });
  }
  var wait = false;
  addEventListener('scroll', function () { if (wait) return; wait = true; requestAnimationFrame(function () { wait = false; paint(); }); }, { passive: true });
  addEventListener('resize', paint); paint();

  /* estantería: filtros */
  var filters = $$('.pw-filters button'), spines = $$('.pw-spine[data-cat]');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      spines.forEach(function (s) { s.classList.toggle('dim', f !== 'all' && s.getAttribute('data-cat') !== f); });
      var first = spines.filter(function (s) { return !s.classList.contains('dim'); })[0];
      if (first && f !== 'all') first.click();
    });
  });

  /* planes */
  var tabs = $$('.pw-tabs button'), plans = $$('.pw-plan'), pill = document.querySelector('.pw-pill'), shown = 350;
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      plans.forEach(function (p, j) { p.hidden = i !== j; });
      pill.style.transform = 'translateX(' + i * 100 + '%)';
      var num = plans[i].querySelector('.pw-num'), to = +num.getAttribute('data-n'), from = shown, t0 = null;
      shown = to;
      if (still) return;
      num.textContent = from;
      requestAnimationFrame(function tick(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 500);
        num.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      });
    });
  });
})();
