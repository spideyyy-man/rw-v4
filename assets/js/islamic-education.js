/* Rightway v4 · islamic-education.js — page-only behaviour (loads after common.js).
   Listening room: the Listen buttons are hidden on the public site (data-supply) until the school confirms each
   recording. In review mode common.js shows the real clip (data-audio) in a native player that never autoplays and
   hides its own Play button. If the clip cannot be shown (no native player), pressing Play says
   "Recording to be added" instead of a loading error. */
(function () {
  'use strict';
  const d = document, RW = window.RW;
  if (!RW) return;
  const items = window.RW_LISTEN || {};
  let current = null;
  const msg = () => (RW.lang() === 'ta' ? RW.t('isl.toAdd', 'Recording to be added. Nothing plays yet.') : 'Recording to be added. Nothing plays yet.');

  d.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-listen]');
    if (opener) { current = items[opener.getAttribute('data-listen')] || null; return; }
    if (e.target.closest('[data-listen-play], [data-listen-restart]') && current && !current.src &&
        !d.querySelector('#rw-listen [data-listen-review]')) {
      /* runs after common.js's own handler (registered first), so this message replaces its error text */
      const st = d.querySelector('[data-listen-status]');
      if (st) st.textContent = msg();
    }
  });
  RW.on('dialog-close', () => { current = null; });
})();
