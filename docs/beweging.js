// Beweging voor Licht op jouw Ziel. Geen bibliotheken. Zonder dit script blijft de pagina volledig leesbaar.
(() => {
  const d = document.documentElement, $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const klem = (x, a, b) => Math.min(b, Math.max(a, x)), beweegt = d.classList.contains('js');

  // Menu, formulier en knoppen
  const nav = $('nav'), menu = $('.menu');
  const balk = () => nav.classList.toggle('vast', scrollY > 40); addEventListener('scroll', balk, { passive: true }); balk();
  $$('.menu a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
  $$('[data-bericht]').forEach(a => a.addEventListener('click', () => { const t = $('textarea'); if (!t.value) t.value = a.dataset.bericht; }));
  $('form').addEventListener('submit', e => { e.preventDefault(); $('.melding').textContent = 'Dit is een werkversie, er wordt niets verstuurd.'; });
  const links = $$('.links a');
  const hier = new IntersectionObserver(l => l.forEach(e => { const a = links.find(x => x.hash === '#' + e.target.id); if (a) a.classList.toggle('hier', e.isIntersecting); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(e => hier.observe(e));

  // Pendelkaart: een halve cirkel met een vak per stap, de pendel slaat uit naar de gekozen stap
  const waaier = $('.waaier'), NS = 'http://www.w3.org/2000/svg', X = 300, Y = 316, R = 280, r = 108;
  const el = (n, o, w, t) => { const e = document.createElementNS(NS, n); for (const k in o) e.setAttribute(k, o[k]); if (t) e.textContent = t; w.append(e); return e; };
  const pt = (h, s) => [X + s * Math.sin(h), Y - s * Math.cos(h)].map(v => v.toFixed(1)).join(' ');
  let vakken = [], items = [], midden = [], doel = 0, hoek = 0, snel = 0, draad, nu = -1, zichtbaar = false;
  const teken = () => { draad.setAttribute('transform', `rotate(${(hoek * 57.2958).toFixed(2)} ${X} ${Y})`); };
  function stap(k) {
    if (k === nu) return; nu = k; doel = midden[k];
    vakken.forEach((v, i) => v.classList.toggle('aan', i === k)); items.forEach((v, i) => v.classList.toggle('aan', i === k));
    if (!beweegt) { hoek = doel; teken(); } else start();
  }
  function kies(naam) {
    $$('.keuze button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kies === naam));
    $$('.reeks').forEach(x => x.classList.toggle('toon', x.dataset.reeks === naam)); // elke reeks langs, anders blijft de cursus staan na terug naar sessie
    const reeks = $(`.reeks[data-reeks="${naam}"]`);
    items = $$('li', reeks); const n = items.length, b = Math.PI / n; midden = items.map((_, i) => -Math.PI / 2 + b * (i + .5)); vakken = []; nu = -1;
    waaier.textContent = ''; const svg = el('svg', { viewBox: '10 16 580 330' }, waaier);
    items.forEach((li, i) => {
      const h0 = -Math.PI / 2 + b * i, h1 = h0 + b, g = el('g', {}, svg);
      vakken.push(el('path', { class: 'vak', d: `M${pt(h0, r)}L${pt(h0, R)}A${R} ${R} 0 0 1 ${pt(h1, R)}L${pt(h1, r)}A${r} ${r} 0 0 0 ${pt(h0, r)}Z` }, g));
      const [tx, ty] = pt(midden[i], (R + r) / 2 + 15).split(' ').map(Number);
      el('text', { class: 'nr', x: tx, y: ty - 18 }, g, String(i + 1)); el('text', { x: tx, y: ty + 8 }, g, $('b', li).textContent);
      g.addEventListener('pointerenter', () => stap(i)); g.addEventListener('click', () => stap(i));
      li.onpointerenter = () => stap(i);
    });
    for (let i = 0; i <= 60; i++) { const h = -Math.PI / 2 + Math.PI * i / 60; el('path', { class: 'streep', d: `M${pt(h, R + 5)}L${pt(h, R + (i % 5 ? 9 : 14))}` }, svg); }
    const def = el('defs', {}, svg), v = el('linearGradient', { id: 'gd' }, def);
    [['0', '#f7e3ab'], ['.5', '#cf9f4c'], ['1', '#8d6420']].forEach(([o, k]) => el('stop', { offset: o, 'stop-color': k }, v));
    draad = el('g', { 'pointer-events': 'none' }, svg);
    el('path', { d: `M${X} ${Y}V${Y - 84}`, stroke: '#a67a2c', 'stroke-width': 1.4 }, draad);
    el('path', { d: `M${X} ${Y - 132}C${X + 5} ${Y - 120} ${X + 13} ${Y - 108} ${X + 13} ${Y - 98}C${X + 13} ${Y - 89} ${X + 6} ${Y - 84} ${X} ${Y - 83}C${X - 6} ${Y - 84} ${X - 13} ${Y - 89} ${X - 13} ${Y - 98}C${X - 13} ${Y - 108} ${X - 5} ${Y - 120} ${X} ${Y - 132}Z`, fill: 'url(#gd)' }, draad);
    el('circle', { cx: X, cy: Y, r: 5, fill: '#cf9f4c' }, svg);
    if (hoek === 0 && beweegt) hoek = midden[0] + .9; stap(0); teken();
  }
  $$('.keuze button').forEach(b => b.addEventListener('click', () => kies(b.dataset.kies)));

  // Het raam: lucht, veld, man en bloemen bewegen elk op hun eigen diepte
  const raam = $('.raam'), [lucht, veld, man, voor] = ['lucht', 'veld', 'man', 'voor'].map(k => $('.tafereel .' + k));
  const muis = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let mx = 0, my = 0, tx = 0, ty = 0, raamZicht = true, bezig = 0, t0 = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  function diepte(t, dt) {
    const z = muis ? .16 : .62, k = 1 - Math.exp(-dt * 3.2), s = klem(scrollY / innerHeight, 0, 1);
    mx += (tx - mx) * k; my += (ty - my) * k;
    const x = klem(mx * .84 + Math.sin(t * .42) * z, -1, 1), y = klem(my * .8 + Math.sin(t * .31 + 1) * z * .6 + s * .6, -1, 1);
    const b = `translate(${(x * 1.02).toFixed(3)}%,${(y * .6).toFixed(3)}%)`;
    lucht.style.transform = b; veld.style.transform = `${b} skewX(${(x * -8.1).toFixed(3)}deg) scaleY(${(1.02 - y * .07).toFixed(4)})`;
    man.style.transform = `translate(${(x * -.05).toFixed(3)}%,${(y * .18).toFixed(3)}%)`; voor.style.transform = `translate(${(x * -6).toFixed(3)}%,${(y * -2.2).toFixed(3)}%) scale(1.05)`;
  }
  function beeld(ms) {
    const t = ms / 1000, dt = klem(t - t0, .001, .05); t0 = t; bezig = 0; let door = false;
    if (raamZicht) { diepte(t, dt); door = true; }
    if (zichtbaar && draad) { // gedempte slinger, met een zucht beweging zodat hij nooit doods hangt
      const richt = doel + Math.sin(t * 1.1) * .012; snel += ((richt - hoek) * 17 - snel * 2.1) * dt; hoek += snel * dt; teken(); door = true;
    }
    if (door) start();
  }
  function start() { if (beweegt && !bezig && !document.hidden) bezig = requestAnimationFrame(beeld); }
  document.addEventListener('visibilitychange', start);
  new IntersectionObserver(l => { raamZicht = l[l.length - 1].isIntersecting; start(); }).observe(raam);
  new IntersectionObserver(l => { zichtbaar = l[l.length - 1].isIntersecting; start(); }, { threshold: .15 }).observe(waaier);
  kies('sessie');

  // De achtergrond schuift heel langzaam mee met het scrollen
  const halmen = $('.halmen');
  const rol = () => { const m = d.scrollHeight - innerHeight; halmen.style.transform = `translateY(${(-klem(scrollY / Math.max(1, m), 0, 1) * (halmen.offsetHeight - innerHeight)).toFixed(1)}px)`; };
  if (beweegt) { addEventListener('scroll', rol, { passive: true }); addEventListener('resize', rol); rol(); }

  // De spreuk verschijnt woord voor woord, met een korte pauze tussen de twee zinnen
  if (beweegt) { let n = 0; $$('.spreuk .r').forEach((r, k) => { n += k ? 3 : 0; r.innerHTML = r.textContent.split(' ').map(w => `<span class="w" style="--i:${n++}">${w}</span>`).join(' '); }); }
  const kijk = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); kijk.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.op, main h2, .ankh, .spreuk').forEach(e => kijk.observe(e));
  d.classList.add('klaar'); start();
})();
