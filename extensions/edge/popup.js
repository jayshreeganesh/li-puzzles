/* LI Puzzles launcher — opens a bundled game page in a full browser tab.
   CSP-safe (no inline handlers). Works on Chrome/Edge/Opera (chrome.*) and
   Firefox/Safari (browser.*) via this shim. */
(function () {
  'use strict';
  // Cross-browser WebExtension API handle.
  var ext = (typeof browser !== 'undefined') ? browser
          : (typeof chrome !== 'undefined') ? chrome : null;

  function openPage(page) {
    var url = ext && ext.runtime && ext.runtime.getURL ? ext.runtime.getURL(page) : page;
    if (ext && ext.tabs && ext.tabs.create) {
      ext.tabs.create({ url: url });
      window.close();               // close the popup once the tab opens
    } else {
      // fallback (e.g. opened as a normal page)
      window.open(url, '_blank');
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-page]');
    if (btn) openPage(btn.getAttribute('data-page'));
  });
})();
