/* ============================================================
   LI Puzzles — theme switcher
   Standalone (no dependency on common.js) so it can run in <head>
   to apply the saved theme BEFORE first paint (no flash-of-wrong-theme),
   then mount a picker into the toolbar (game pages) or the hub.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'lipuz.theme';
  var THEMES = [
    { id: 'midnight',  name: 'Midnight' },
    { id: 'li-light',  name: 'LinkedIn Light' },
    { id: 'li-dark',   name: 'LinkedIn Dark' },
    { id: 'slate',     name: 'Slate' },
    { id: 'rose-pine', name: 'Rosé Pine' }
  ];

  function get() {
    var t = null;
    try { t = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
    return THEMES.some(function (x) { return x.id === t; }) ? t : 'midnight';
  }
  function apply(id) {
    var el = document.documentElement;
    if (id === 'midnight') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', id);
  }
  function set(id) {
    try { localStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
    apply(id);
  }

  // 1) apply immediately (this script is loaded in <head>, before <body> paints)
  apply(get());

  // 2) build the picker control
  function buildPicker() {
    var wrap = document.createElement('div');
    wrap.className = 'theme-picker';
    var sel = document.createElement('select');
    sel.id = 'theme-select';
    sel.setAttribute('aria-label', 'Colour theme');
    var current = get();
    THEMES.forEach(function (t) {
      var o = document.createElement('option');
      o.value = t.id; o.textContent = '🎨 ' + t.name;
      if (t.id === current) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { set(sel.value); });
    wrap.appendChild(sel);
    return wrap;
  }

  // 3) mount into the toolbar (game pages) or hub hero (index)
  function mount() {
    if (document.getElementById('theme-select')) return;
    var toolbar = document.querySelector('.toolbar');
    if (toolbar) { toolbar.appendChild(buildPicker()); return; }
    var hero = document.querySelector('.hub-hero');
    if (hero) {
      var bar = document.createElement('div');
      bar.className = 'hub-themebar';
      bar.appendChild(buildPicker());
      hero.parentNode.insertBefore(bar, hero.nextSibling);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  // expose for anything that wants it
  window.LiTheme = { get: get, set: set, apply: apply, list: THEMES };
})();
