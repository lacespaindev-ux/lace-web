/* Idioma (ES/EN) y modo día/noche. Generado desde tools/ui.src.js con tools/build_i18n.py */
(function () {
  var D = __DICT__;
  var R = __RULES__.map(function (r) { return [new RegExp(r[0]), r[1]]; });
  var root = document.documentElement, lang = root.lang === 'en' ? 'en' : 'es';
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function tr(text) {
    var k = text.replace(/\s+/g, ' ').trim();
    if (!k) return text;
    var out = Object.prototype.hasOwnProperty.call(D, k) ? D[k] : null;
    for (var i = 0; out === null && i < R.length; i++) {
      var m = k.match(R[i][0]);
      if (m) out = R[i][1].replace(/\$(\d)/g, function (_, n) { return m[n] ? tr(m[n]) : ''; });
    }
    if (out === null) return text;
    if (/^Can't|^\w/.test(out)) out = out.charAt(0).toUpperCase() === out.charAt(0) || k.charAt(0) === k.charAt(0).toLowerCase() ? out : out.charAt(0).toUpperCase() + out.slice(1);
    return text.match(/^\s*/)[0] + out + text.match(/\s*$/)[0];
  }
  var ATTRS = ['placeholder', 'aria-label', 'alt', 'data-q', 'data-kind', 'title'];
  function skip(el) { return el && el.closest && el.closest('script,style,[data-no-i18n],.bubble.out'); }
  function walk(node) {
    if (node.nodeType === 3) {
      if (skip(node.parentNode)) return;
      var t = tr(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== 1 || skip(node)) return;
    ATTRS.forEach(function (a) {
      var v = node.getAttribute(a);
      if (v) { var t = tr(v); if (t !== v) node.setAttribute(a, t); }
    });
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function waText(href) {
    var i = href.indexOf('?text=');
    if (i < 0) return href;
    return href.slice(0, i + 6) + encodeURIComponent(decodeURIComponent(href.slice(i + 6)).split('\n').map(tr).join('\n'));
  }

  if (lang === 'en') {
    document.title = tr(document.title);
    walk(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') walk(m.target);
        else walk(m.target);
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // mensajes de WhatsApp en inglés
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
      if (a) a.href = waText(a.href);
    }, true);
    var open = window.open;
    window.open = function (url, t, f) { return open.call(window, typeof url === 'string' && url.indexOf('wa.me') > -1 ? waText(url) : url, t, f); };
  }
  root.classList.remove('i18n-wait');

  var nav = document.querySelector('.topbar .nav'), toggle = document.getElementById('menuToggle');
  if (!nav || !toggle) return;
  var tools = document.createElement('div'); tools.className = 'ui-tools'; tools.setAttribute('data-no-i18n', '');
  var bl = document.createElement('button'); bl.type = 'button'; bl.className = 'ui-btn';
  bl.textContent = lang === 'en' ? 'ES' : 'EN';
  bl.setAttribute('aria-label', lang === 'en' ? 'Ver la web en español' : 'View this site in English');
  bl.addEventListener('click', function () {
    store('laceLang', lang === 'en' ? 'es' : 'en');
    var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
  });
  var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'ui-btn ui-theme';
  function paint() {
    var dark = root.getAttribute('data-theme') === 'dark';
    bt.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.5Z"/></svg>';
    bt.setAttribute('aria-label', lang === 'en' ? (dark ? 'Switch to light mode' : 'Switch to dark mode') : (dark ? 'Cambiar a modo día' : 'Cambiar a modo noche'));
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0d0d0d' : '#ffffff';
  }
  bt.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store('laceTheme', next); paint();
  });
  paint();
  tools.appendChild(bl); tools.appendChild(bt); nav.insertBefore(tools, toggle);
})();
