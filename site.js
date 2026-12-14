(function () {
  var header = document.querySelector('.topbar');
  var toggle = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  function setMenu(open) {
    document.documentElement.classList.toggle('no-scroll', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var bar = document.getElementById('threadBar');
  var wa = document.getElementById('waFloat');
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    if (wa) wa.classList.toggle('show', scrollY > innerHeight * 0.6);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var targets = document.querySelectorAll('.b3-card, .beliefs3 article, .steps3 article, .case, .benefit, .figure, .beliefs li, .section-head, .problem-card, .step-card, .offer, .timeline, .live-webs, .price-card, .contact, .service, .skill, .projects-list li, .study article, .faq, .cta-band');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();

/* Webs en directo (móvil) */
(function () {
  var frame = document.getElementById('phoneFrame');
  if (!frame) return;
  var loading = document.getElementById('phoneLoading');
  var open = document.getElementById('phoneOpen');
  var picks = document.querySelectorAll('.web-pick');
  var view = document.getElementById('phoneView');
  function show(btn) {
    picks.forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
    var src = btn ? btn.getAttribute('data-src') : frame.getAttribute('data-src');
    loading.classList.remove('hide');
    frame.src = src; open.href = src;
  }
  function fit() {
    var s = view.clientWidth / 430;
    frame.style.transform = 'scale(' + s + ')';
    frame.style.height = (view.clientHeight / s) + 'px';
  }
  fit(); addEventListener('resize', fit);
  frame.addEventListener('load', function () { if (frame.src) loading.classList.add('hide'); });
  picks.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
  if ('IntersectionObserver' in window) {
    var once = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { show(picks[0] || null); once.disconnect(); } }, { rootMargin: '300px' });
    once.observe(frame);
  } else { show(picks[0] || null); }
})();

/* Móviles extra (un bloque por cliente en trabajos.html) */
(function () {
  document.querySelectorAll('iframe.phone-frame').forEach(function (frame) {
    var view = frame.parentNode;
    var loading = view.querySelector('.phone-loading');
    function fit() {
      var s = view.clientWidth / 430;
      frame.style.transform = 'scale(' + s + ')';
      frame.style.height = (view.clientHeight / s) + 'px';
    }
    fit(); addEventListener('resize', fit);
    frame.addEventListener('load', function () { if (frame.src && loading) loading.classList.add('hide'); });
    function load() { frame.src = frame.getAttribute('data-src'); }
    if ('IntersectionObserver' in window) {
      var once = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { load(); once.disconnect(); } }, { rootMargin: '300px' });
      once.observe(frame);
    } else { load(); }
  });
})();

/* Chat con IA en directo */
(function () {
  var log = document.getElementById('demoLog');
  if (!log) return;
  var msgs = document.getElementById('demoMsgs');
  var form = document.getElementById('demoForm');
  var input = document.getElementById('demoInput');
  var chips = document.querySelectorAll('.sample-questions .chip');
  var PROXY_URL = 'https://lace-chat-proxy.lacespaindev.workers.dev';
  var FALLBACK = 'Perdona, ahora mismo no puedo responder bien. Escríbeme por WhatsApp al +34 614 44 38 90 y te contesto en el momento.';
  var history = [];
  var sessionId = null;
  try { sessionId = sessionStorage.getItem('laceChatSession'); } catch (e) {}
  if (!sessionId) {
    sessionId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('s' + Date.now() + Math.random().toString(36).slice(2, 10));
    try { sessionStorage.setItem('laceChatSession', sessionId); } catch (e) {}
  }
  function scrollBottom() { msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' }); }
  function timeNow() { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function addBubble(text, cls) {
    var div = document.createElement('div');
    div.className = 'bubble' + (cls ? ' ' + cls : '');
    div.textContent = text;
    var t = document.createElement('span'); t.className = 't'; t.textContent = timeNow();
    div.appendChild(t); log.appendChild(div); scrollBottom();
  }
  function ask(q) {
    q = (q || '').trim(); if (!q) return;
    addBubble(q, 'out'); input.value = '';
    history.push({ role: 'user', content: q });
    var typing = document.createElement('div');
    typing.className = 'bubble typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(typing); scrollBottom();
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 20000);
    var sent = history.slice(-8);
    if (document.documentElement.lang === 'en') {
      /* El proxy responde en español si no se le dice otra cosa; la nota solo viaja en la petición */
      sent[sent.length - 1] = { role: 'user', content: q + '\n\n(The visitor is browsing the site in English. Reply in English.)' };
    }
    fetch(PROXY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: sent, sessionId: sessionId }), signal: ctrl.signal })
      .finally(function () { clearTimeout(timer); })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) { var reply = (data && data.reply) ? data.reply : FALLBACK; typing.remove(); addBubble(reply, ''); history.push({ role: 'assistant', content: reply }); })
      .catch(function () { typing.remove(); addBubble(FALLBACK, ''); history.push({ role: 'assistant', content: FALLBACK }); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  chips.forEach(function (chip) { chip.addEventListener('click', function () { ask(chip.getAttribute('data-q')); }); });
})();

/* Formulario de contacto -> WhatsApp */
(function () {
  var f = document.getElementById('contact-form');
  if (!f) return;
  f.addEventListener('submit', function (event) {
    event.preventDefault();
    var form = new FormData(f);
    var name = String(form.get('name') || '').trim();
    var email = String(form.get('email') || '').trim();
    var service = String(form.get('service') || '').trim();
    var message = String(form.get('message') || '').trim();
    var body = 'Hola, soy ' + name + '.' + (email ? ' Mi email es ' + email + '.' : '') + (service ? ' Me interesa: ' + service + '.' : '') + '\n\n' + message;
    window.open('https://wa.me/34614443890?text=' + encodeURIComponent(body), '_blank', 'noopener,noreferrer');
  });
})();

/* Pestañas de beneficios */
(function () {
  var tabs = document.querySelectorAll('.tabs .tab');
  if (!tabs.length) return;
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n); n.focus();
      }
    });
  });
})();

/* Trabajos: flechas del carrusel */
(function () {
  var rail = document.getElementById('workRail');
  if (!rail) return;
  var btns = document.querySelectorAll('.work-arrow');
  function step() { var s = rail.querySelector('.work-slide'); return s ? s.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 24) : 340; }
  function update() {
    var max = rail.scrollWidth - rail.clientWidth - 2;
    btns.forEach(function (b) { b.disabled = b.dataset.dir < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max; });
    rail.parentNode.classList.toggle('is-static', max <= 0);
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { rail.scrollBy({ left: step() * b.dataset.dir, behavior: 'smooth' }); }); });
  rail.addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
})();

/* Carrusel curvo de webs */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-arc]').forEach(function (arc) {
    var stage = arc.querySelector('.arc-stage');
    var cards = [].slice.call(stage.querySelectorAll('.arc-card'));
    var name = arc.querySelector('.arc-name b'), kind = arc.querySelector('.arc-name span');
    var n = cards.length, pos = 0, target = null, speed = still ? 0 : 0.22;
    var drag = null, moved = 0, hover = false, focus = false, visible = true, last = null, current = -1;
    function wrap(d) { return ((d % n) + n + n / 2) % n - n / 2; }
    function draw() {
      var w = cards[0].offsetWidth, gap = w * 0.97;
      cards.forEach(function (c, i) {
        var d = wrap(i - pos), a = Math.abs(d);
        c.style.transform = 'translate3d(' + (d * gap) + 'px,0,' + (a * a * 55 - 60) + 'px) rotateY(' + (-d * 24) + 'deg)';
        c.style.opacity = a > 2.4 ? 0 : 1;
        c.style.visibility = a > 2.6 ? 'hidden' : 'visible';
        c.style.zIndex = Math.round(10 - a * 2);
        c.tabIndex = a < 1.5 ? 0 : -1;
      });
      var near = ((Math.round(pos) % n) + n) % n;
      if (near !== current) { current = near; name.textContent = cards[near].dataset.name; kind.textContent = cards[near].dataset.kind; }
    }
    function tick(t) {
      var dt = last === null ? 0 : Math.min((t - last) / 1000, 0.05); last = t;
      if (target !== null) {
        pos += (target - pos) * Math.min(dt * 8, 1);
        if (Math.abs(target - pos) < 0.002) { pos = target; target = null; }
      } else if (!drag && !hover && !focus) pos += speed * dt;
      draw();
      if (visible) requestAnimationFrame(tick); else last = null;
    }
    stage.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, pos: pos }; moved = 0; target = null; });
    addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
      pos = drag.pos - dx / (cards[0].offsetWidth * 0.97);
      if (moved > 6) stage.classList.add('is-drag');
    });
    function end() { if (!drag) return; drag = null; stage.classList.remove('is-drag'); if (moved > 6) target = Math.round(pos); }
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        var d = wrap(i - pos);
        if (moved > 6) { e.preventDefault(); return; }
        if (Math.abs(d) > 0.5) { e.preventDefault(); target = pos + d; }
      });
      c.addEventListener('focus', function () { if (c.matches(':focus-visible')) { focus = true; target = pos + wrap(i - pos); } });
      c.addEventListener('blur', function () { focus = false; });
      c.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var was = visible; visible = en[0].isIntersecting;
        if (visible && !was) requestAnimationFrame(tick);
      }).observe(arc);
    }
    addEventListener('resize', draw); draw(); requestAnimationFrame(tick);
  });
})();

/* Línea de pasos */
(function () {
  var lists = document.querySelectorAll('.steps3');
  if (!('IntersectionObserver' in window)) { lists.forEach(function (l) { l.classList.add('go'); }); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  lists.forEach(function (l) { io.observe(l); });
})();

/* Botón flotante: icono de WhatsApp */
(function () {
  var wa = document.getElementById('waFloat');
  if (!wa) return;
  wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  wa.setAttribute('href', 'https://wa.me/34614443890?text=Hola%2C%20quiero%20hablar%20sobre%20mi%20negocio');
})();
