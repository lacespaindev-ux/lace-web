(function () {
  var header = document.querySelector('.topbar');
  var toggle = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  function setMenu(open) {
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
    fetch(PROXY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-8), sessionId: sessionId }), signal: ctrl.signal })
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

/* Gancho de la portada: muestra gratis -> WhatsApp */
(function () {
  var f = document.getElementById('hookForm');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('hookName').value.trim();
    var text = 'Hola Rubén, quiero una muestra gratis para mi negocio' + (name ? ': ' + name : '') + '.';
    window.location.href = 'https://wa.me/34614443890?text=' + encodeURIComponent(text);
  });
})();

/* Desplegable de servicios: hover + clic en escritorio, acordeón en el menú móvil */
(function () {
  var drop = document.getElementById('navDrop');
  var btn = document.getElementById('navDropBtn');
  if (!drop || !btn) return;
  var hover = window.matchMedia('(hover: hover) and (min-width: 641px)');
  var timer;
  function set(open) {
    clearTimeout(timer);
    drop.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    // con ratón ya se abrió al pasar por encima: el clic no debe cerrarlo
    if (hover.matches) set(true); else set(!drop.classList.contains('open'));
  });
  drop.addEventListener('mouseenter', function () { if (hover.matches) set(true); });
  drop.addEventListener('mouseleave', function () {
    if (!hover.matches) return;
    clearTimeout(timer);
    timer = setTimeout(function () { set(false); }, 250);
  });
  drop.addEventListener('focusout', function (e) { if (hover.matches && !drop.contains(e.relatedTarget)) set(false); });
  document.addEventListener('click', function (e) { if (!drop.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
  // al cerrar el menú móvil, el acordeón vuelve a cerrarse
  var toggle = document.getElementById('menuToggle');
  if (toggle) toggle.addEventListener('click', function () { set(false); });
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

/* Botón de WhatsApp con texto giratorio */
(function () {
  var wa = document.getElementById('waFloat');
  if (!wa) return;
  var icon = wa.querySelector('svg');
  var core = document.createElement('span'); core.className = 'core'; core.appendChild(icon);
  wa.textContent = '';
  wa.insertAdjacentHTML('afterbegin', '<svg class="ring" viewBox="0 0 104 104" aria-hidden="true"><path id="waPath" fill="none" d="M52 52m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0"/><text><textPath href="#waPath" textLength="248">ESCRÍBEME · MUESTRA GRATIS ·</textPath></text></svg>');
  wa.appendChild(core);
  wa.classList.add('wa-round');
})();
