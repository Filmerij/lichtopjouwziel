// Contactformulier. Los van beweging.js, want het werkt ook met "minder beweging".
// Overgenomen van Leef je licht. Op GitHub Pages en lokaal is er geen server: dan zegt het dat het een werkversie is.
(() => {
  const f = document.querySelector('#contact form'); if (!f) return;
  const knop = f.querySelector('button'), melding = f.querySelector('.melding'), tekst = knop.textContent;
  const start = performance.now();
  const MISLUKT = 'Het versturen is niet gelukt. Mail gerust naar contact@lichtopjouwziel.nu of bel 06 52 07 01 64.';
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (knop.disabled) return;
    if (!/(^|\.)lichtopjouwziel\.nu$/.test(location.hostname)) { melding.textContent = 'Dit is een werkversie, hier wordt niets verstuurd.'; return; }
    knop.disabled = true; knop.textContent = 'Bezig met versturen'; melding.textContent = '';
    const stop = new AbortController(), klok = setTimeout(() => stop.abort(), 20000);
    try {
      const data = new URLSearchParams(new FormData(f)); data.set('duur', Math.round(performance.now() - start));
      const r = await fetch('verstuur.php', { method: 'POST', body: data, headers: { 'X-Formulier': '1' }, signal: stop.signal });
      const j = await r.json();
      melding.textContent = j.melding; if (j.ok) f.reset();
    } catch { melding.textContent = MISLUKT; }
    clearTimeout(klok); knop.disabled = false; knop.textContent = tekst;
  });
})();
