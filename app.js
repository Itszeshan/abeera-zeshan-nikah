(() => {
'use strict';
const C = window.INVITE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reduced');
const hasGSAP = !!window.gsap;
if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
const motion = hasGSAP && !reduce;

/* ---------- helpers ---------- */
const start = new Date(C.dateISO);
const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: C.timezone, ...o }).format(d);
const fmtTime = d => fmt(d, { hour: '2-digit', minute: '2-digit', hour12: true }).replace(/\s/g, ' ').toLowerCase();
const longDate = d => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const intl = p => String(p).replace(/\D/g, '').replace(/^0/, '92');
const wa = (phone, text) => `https://wa.me/${intl(phone)}?text=${encodeURIComponent(text)}`;
const couple = `${C.bride.name} & ${C.groom.name}`;

/* ---------- bind config ---------- */
document.title = C.title;
$$('[data-bind]').forEach(el => { el.textContent = el.dataset.bind.split('.').reduce((o, k) => (o ? o[k] : ''), C) ?? ''; });
$$('[data-split]').forEach(el => {
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = [...el.textContent].map(c => `<span class="ch" aria-hidden="true">${esc(c)}</span>`).join('');
});
if ($('#thxHead')) { $('#thxHead').textContent = C.closing.heading; $('#thxNote').textContent = C.closing.note; $('#thxSign').textContent = C.closing.signoff; $('#thxFam').textContent = C.closing.families; }
const timeNice = fmt(start, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, ' ').replace(/\b(am|pm)\b/i, m => m.toUpperCase());
const closeTag = $('#closeTag');
if (closeTag) closeTag.innerHTML = `<span class="when-date">Thursday · ${longDate(start)}</span><span class="when-time">${timeNice}, InshaAllah</span>`;
const whenEl = $('#countWhen');
if (whenEl) whenEl.innerHTML = `<span class="when-date">Thursday, ${longDate(start)}</span><span class="when-time">${timeNice}, InshaAllah</span>`;
$('#uDay').textContent = fmt(start, { weekday: 'long' });
$('#uNum').textContent = fmt(start, { day: 'numeric' });
$('#uMonth').textContent = fmt(start, { month: 'long' }) + ' ' + fmt(start, { year: 'numeric' });
if ($('#uTime')) $('#uTime').innerHTML = `<span class="time-val">${timeNice}</span>, <span class="insha">InshaAllah</span>`;

// venue + calendar
$('#vName').textContent = C.venue.name;
$('#vAddr').textContent = C.venue.address;
const q = encodeURIComponent(C.venue.mapQuery);
$('#dirBtn').href = C.venue.mapUrl || `https://www.google.com/maps/search/?api=1&query=${q}`;
const end = new Date(start.getTime() + C.durationHours * 3600e3);
const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const details = `Together with their families, ${couple} invite you to witness their Nikkah.`;
if ($('#calBtn')) $('#calBtn').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
  + `&text=${encodeURIComponent(C.title)}&dates=${utc(start)}/${utc(end)}`
  + `&details=${encodeURIComponent(details)}&location=${encodeURIComponent(C.venue.name + ', ' + C.venue.address)}&ctz=${encodeURIComponent(C.timezone)}`;
const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AZ Nikah//EN', 'BEGIN:VEVENT', `UID:az-nikah-${utc(start)}@invite`, `DTSTAMP:${utc(new Date())}`,
  `DTSTART:${utc(start)}`, `DTEND:${utc(end)}`, `SUMMARY:${C.title}`, `DESCRIPTION:${details}`,
  `LOCATION:${(C.venue.name + ', ' + C.venue.address).replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
if ($('#icsBtn')) $('#icsBtn').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
const mapFrame = $('#mapFrame');
const loadMap = () => { if (!mapFrame.src) mapFrame.src = `https://maps.google.com/maps?q=${q}&z=15&output=embed`; };
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { loadMap(); io.disconnect(); } }, { rootMargin: '600px 0px' }); io.observe(mapFrame); } else loadMap();
// contacts
$('#contacts').innerHTML = (C.contacts || []).map(c => !c.phone ? `<li class="no-phone"><div><b>${esc(c.name)}</b></div></li>` : `<li><div><b>${esc(c.name)}</b><small>${esc(c.phone)}</small></div>
  <div class="acts"><a href="tel:+${intl(c.phone)}" aria-label="Call ${esc(c.name)}"><svg><use href="#phone"/></svg></a>
  <a href="${wa(c.phone, `Assalamu alaikum! Regarding the Nikkah of ${couple}…`)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(c.name)}"><svg><use href="#wa"/></svg></a></div></li>`).join('');

/* ---------- personalised cover: ?to=Name → "For Name" ---------- */
(() => {
  const raw = params.get('to'); if (!raw) return;
  const name = raw.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f<>{}\[\]\\`"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!name) return;
  $('#guestName').textContent = name;
  $('#coverGuest').hidden = false;
})();

/* ---------- month calendar (event month, event day circled) ---------- */
(() => {
  const grid = $('#calGrid'); if (!grid) return;
  const y = +fmt(start, { year: 'numeric' }), m = +fmt(start, { month: 'numeric' }) - 1, day = +fmt(start, { day: 'numeric' });
  $('#calTitle').textContent = fmt(start, { month: 'long', year: 'numeric' });
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay(), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const head = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => `<span class="dow" role="columnheader" aria-label="${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i]}">${d}</span>`).join('');
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span class="d pad" aria-hidden="true"></span>';
  for (let d = 1; d <= days; d++) cells += d === day
    ? `<span class="d on" role="gridcell" aria-current="date" aria-label="${d} — Nikkah day"><b>${d}</b><svg viewBox="0 0 44 44" aria-hidden="true"><path class="ring" d="M22 3.5c10.6 0 19 7.9 19 18.3S32.4 41 21.6 40.6C11 40.2 3 32.4 3.4 21.6 3.8 11.4 12.2 3.2 23.5 3.9"/></svg></span>`
    : `<span class="d" role="gridcell">${d}</span>`;
  grid.innerHTML = head + cells;
})();

/* ---------- order of events: scroll-drawn gold path, travelling diya, icons that draw themselves ---------- */
(() => {
  const ol = $('#timeline'), sec = $('#events'); if (!ol || !sec) return;
  if ($('#eventsDate')) $('#eventsDate').textContent = `${fmt(start, { weekday: 'long' })}, ${longDate(start)}`;
  // Line icons, drawn on a 48×48 grid. Every path is pathLength=1 so the draw-on effect is one CSS rule.
  const P = (d, n) => `<path d="${d}" pathLength="1" style="--n:${n}"/>`;
  const ICONS = {
    lantern: P('M24 5v5', 0) + P('M18 15h12M20.5 10.5h7', 1) + P('M18 15c-3.4 5-3.4 14 0 19h12c3.4-5 3.4-14 0-19', 2) + P('M24 15v19', 3) + P('M19.5 34l1 4.5h7l1-4.5', 4) + P('M24 21.5c-2.2 3-2.2 5 0 6.2 2.2-1.2 2.2-3.2 0-6.2z', 5),
    rings: P('M9.5 29a9 9 0 1 0 18 0 9 9 0 1 0-18 0', 0) + P('M20.5 29a9 9 0 1 0 18 0 9 9 0 1 0-18 0', 1) + P('M24 12.5l3.6 4.3-3.6 5.2-3.6-5.2z', 2) + P('M34 13v5M31.5 15.5h5', 3) + P('M13 15.5v3M11.5 17h3', 4),
    dua: P('M7.5 25c.8 7.5 7.2 13 16.5 13s15.7-5.500 16.500-13', 0) + P('M7.500 25c-1.200-4.500 1.300-6.500 3.600-4.200L16 27', 1) + P('M40.500 25c1.200-4.500-1.300-6.500-3.600-4.200L32 27', 2) + P('M25.500 7.500a6 6 0 1 0 4.800 9.200 5 5 0 0 1-4.800-9.200z', 3) + P('M36 9v4M34 11h4', 4) + P('M15 12v3M13.500 13.500h3', 5),
    dinner: P('M6 37h36', 0) + P('M9.500 37c0-9.500 6-16 14.500-16s14.500 6.500 14.500 16', 1) + P('M24 21v-3.500M21.500 17.500h5', 2) + P('M16 31c1.200-3.500 3.500-5.700 6.800-6.800', 3) + P('M24 6v4M22 8h4', 4) + P('M35 11v3M33.500 12.500h3', 5),
    farewell: P('M28 11.5A12.5 12.5 0 1 0 28 36.5 9.2 9.2 0 1 1 28 11.5', 0) + P('M36.5 12.5l1.15 2.45 2.7.32-2.05 1.95.55 2.65L36.5 18.5l-2.35 1.37.55-2.65-2.05-1.95 2.7-.32z', 1) + P('M14 10.5v3M12.5 12h3', 2) + P('M39 32v3M37.5 33.5h3', 3)
  };
  const fallback = ['lantern', 'rings', 'dua', 'dinner', 'farewell'];
  const items = (C.events || []).map((e, i) => ({ ...e, icon: ICONS[e.icon] ? e.icon : fallback[i % fallback.length] }));
  ol.innerHTML = '<i class="tl-track" aria-hidden="true"><b class="tl-fill"></b></i><span class="tl-dot" aria-hidden="true"><s class="tl-halo"></s><s class="tl-flame"></s></span>'
    + items.map((e, i) => `<li class="tl-item${e.key ? ' key' : ''}" style="--i:${i}">
      <span class="tl-medal" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[e.icon]}</svg><s class="tl-ring"></s></span>
      <div class="tl-body"><time>${esc(e.time)}</time><b>${esc(e.title)}</b>${e.note ? `<small>${esc(e.note)}</small>` : ''}<svg class="tl-flourish" viewBox="0 0 120 8" aria-hidden="true"><path d="M2 4h46M72 4h46" pathLength="1"/><path d="M60 .5l3.5 3.5-3.5 3.5-3.5-3.5z" fill="currentColor" stroke="none"/></svg></div>
    </li>`).join('');
  // soft floating sparkles behind the timeline
  const SP = [[8, 12, 9, 0], [86, 18, 11, 1.4], [20, 38, 7, 2.6], [92, 46, 8, .8], [12, 63, 10, 3.4], [80, 71, 7, 2], [30, 88, 8, 1.1], [90, 92, 10, 3]];
  sec.insertAdjacentHTML('beforeend', SP.map(([x, y, s, d]) => `<span class="tl-sp" aria-hidden="true" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${-d}s"><svg><use href="#sparkle"/></svg></span>`).join(''));

  const els = $$('.tl-item', ol), fill = $('.tl-fill', ol), dot = $('.tl-dot', ol), track = $('.tl-track', ol);
  const staticMode = reduce || !('IntersectionObserver' in window);
  if (staticMode) { ol.classList.add('tl-static'); els.forEach(e => e.classList.add('on')); return; }

  let l0 = 0, l1 = 1, cs = [], cur = null, tgt = 0, raf = 0, live = false;
  const measure = () => {
    const o = ol.getBoundingClientRect();
    cs = $$('.tl-medal', ol).map(m => { const r = m.getBoundingClientRect(); return r.top - o.top + r.height / 2; });
    l0 = cs[0] || 0; l1 = cs[cs.length - 1] || 1;
    track.style.top = l0 + 'px'; track.style.height = Math.max(1, l1 - l0) + 'px';
    dot.style.top = l0 + 'px';
  };
  const calc = () => {
    const o = ol.getBoundingClientRect();
    tgt = Math.min(l1, Math.max(l0, innerHeight * .62 - o.top));
  };
  const frame = () => {
    raf = 0;
    if (cur === null) cur = tgt;
    cur += (tgt - cur) * .16;
    if (Math.abs(tgt - cur) < .3) cur = tgt;
    const k = l1 > l0 ? (cur - l0) / (l1 - l0) : 0;
    fill.style.transform = `scaleY(${k.toFixed(4)})`;
    dot.style.transform = `translate3d(0,${(cur - l0).toFixed(1)}px,0)`;
    els.forEach((e, i) => { if (!e.classList.contains('on') && cur >= cs[i] - 8) e.classList.add('on'); });
    if (cur !== tgt) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!live) return; calc(); if (!raf) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    live = e.isIntersecting; sec.classList.toggle('live', live);
    if (live) { measure(); kick(); }
  }), { rootMargin: '120px 0px 120px 0px' });
  io.observe(sec);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { measure(); kick(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); kick(); });
  measure();
})();

/* ---------- gold dust ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], raf = 0;
const COLORS = ['#e3cc94', '#d4b062', '#c5a059', '#f3e6c4', '#fffaf0', '#b8954f'];
function sizeFx() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', sizeFx); sizeFx();
function burst(x, y, n = 80, power = 1) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.3, v = (3 + Math.random() * 7) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .12 + Math.random() * .08, w: 4 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .2,
      sw: Math.random() * 6.28, vs: .04 + Math.random() * .06, life: 1, decay: .006 + Math.random() * .005, col: COLORS[(Math.random() * COLORS.length) | 0], kind: Math.random() < .5 ? 0 : (Math.random() < .5 ? 1 : 2) });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function draw(p) {
  const s = p.w; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = Math.max(p.life, 0); cx.fillStyle = p.col; cx.beginPath();
  if (p.kind === 2) { cx.arc(0, 0, s / 5, 0, 6.29); cx.shadowColor = '#f3d98f'; cx.shadowBlur = 6; }
  else { cx.scale(1, Math.cos(p.sw)); if (p.kind) cx.rect(-s / 5, -s / 2, s / 2.5, s); else { cx.moveTo(0, -s); cx.bezierCurveTo(s * .9, -s * .7, s * .8, s * .5, 0, s); cx.bezierCurveTo(-s * .8, s * .5, -s * .9, -s * .7, 0, -s); } }
  cx.fill(); cx.restore();
}
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) { p.vx *= .99; p.vy += p.g; p.vy *= .985; p.x += p.vx + Math.sin(p.sw) * .5; p.y += p.vy; p.rot += p.vr; p.sw += p.vs; p.life -= p.decay; draw(p); }
  raf = parts.length ? requestAnimationFrame(tick) : 0;
}

/* ---------- ambient gold dust: slow drifting motes + a few petals, behind the content ---------- */
const amb = (() => {
  const cv = $('#amb'); if (!cv || reduce) { if (cv) cv.style.display = 'none'; return { start() {}, n: 0 }; }
  const g = cv.getContext('2d'); let w = 0, h = 0, ps = [], raf = 0, last = 0, running = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function size() { const r = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); }
  function make(init) {
    const k = Math.random(); const kind = k < .62 ? 'dust' : k < .86 ? 'spark' : 'petal';
    return { kind, x: rnd(0, w), y: init ? rnd(0, h) : rnd(-40, -4), r: kind === 'petal' ? rnd(4, 7) : kind === 'spark' ? rnd(2.4, 4) : rnd(.8, 2.2),
      vy: kind === 'petal' ? rnd(14, 26) : rnd(6, 17), sw: rnd(0, 6.28), sv: rnd(.25, .7), sa: rnd(8, 22), rot: rnd(0, 6.28), vr: rnd(-.5, .5),
      tw: rnd(0, 6.28), tv: rnd(.6, 1.6), a: kind === 'petal' ? rnd(.28, .45) : rnd(.3, .72), bx: 0 };
  }
  function draw(p, t) {
    const x = p.x + Math.sin(p.sw) * p.sa, tw = .55 + .45 * Math.sin(p.tw); g.globalAlpha = p.a * (p.kind === 'petal' ? 1 : tw);
    if (p.kind === 'dust') { const gr = g.createRadialGradient(x, p.y, 0, x, p.y, p.r * 2.6); gr.addColorStop(0, 'rgba(206,168,92,.95)'); gr.addColorStop(.4, 'rgba(214,180,106,.4)'); gr.addColorStop(1, 'rgba(214,180,106,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, p.y, p.r * 2.6, 0, 6.29); g.fill(); }
    else if (p.kind === 'spark') { g.save(); g.translate(x, p.y); g.rotate(p.rot * .3); g.fillStyle = 'rgba(201,160,84,.95)'; const s = p.r; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(.18 * s, -.18 * s, s, 0); g.quadraticCurveTo(.18 * s, .18 * s, 0, s); g.quadraticCurveTo(-.18 * s, .18 * s, -s, 0); g.quadraticCurveTo(-.18 * s, -.18 * s, 0, -s); g.fill(); g.restore(); }
    else { g.save(); g.translate(x, p.y); g.rotate(p.rot); g.scale(1, .55 + .45 * Math.cos(p.sw * 1.3)); const s = p.r; g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .9, -s * .6, s * .7, s * .6, 0, s); g.bezierCurveTo(-s * .7, s * .6, -s * .9, -s * .6, 0, -s); const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, '#f6e7c6'); gr.addColorStop(1, '#dcbc7c'); g.fillStyle = gr; g.fill(); g.lineWidth = .6; g.strokeStyle = 'rgba(176,138,66,.5)'; g.stroke(); g.restore(); }
  }
  function tick(ts) {
    raf = requestAnimationFrame(tick); if (document.hidden) { last = 0; return; }
    const dt = last ? Math.min((ts - last) / 1000, .05) : .016; last = ts; g.clearRect(0, 0, w, h);
    for (const p of ps) {
      p.y += p.vy * dt; p.sw += p.sv * dt; p.tw += p.tv * dt; p.rot += p.vr * dt;
      if (p.y > h + 30) Object.assign(p, make(false)); else draw(p, ts);
    }
    g.globalAlpha = 1;
  }
  return { get n() { return ps.length; }, start() {
    if (running) return; running = true; size();
    const n = Math.round(Math.min(w, 480) / 480 * 26) + 12; ps = Array.from({ length: n }, () => make(true));
    addEventListener('resize', size); cv.classList.add('on'); raf = requestAnimationFrame(tick);
  } };
})();
window.__amb = amb;
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); }

/* ---------- scratch heart (gold glitter) ---------- */
const heartBox = $('#scratch'), scv = $('#scratchCv'), sctx = scv.getContext('2d');
let scratched = false, W = 0, H = 0, drawing = false, last = null, cells = [], hit = new Set();
const HP = 'M50 90C20 68 2 52 2 28 2 13 13 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c14 0 25 11 25 26 0 24-18 40-48 62Z';
const BR = 20;
function heartPath() { const p = new Path2D(); p.addPath(new Path2D(HP), new DOMMatrix().scale(W / 100, H / 92)); return p; }
function paintFoil() {
  const r = Math.min(devicePixelRatio || 1, 2); W = heartBox.clientWidth; H = heartBox.clientHeight;
  scv.width = W * r; scv.height = H * r; sctx.setTransform(r, 0, 0, r, 0, 0);
  sctx.globalCompositeOperation = 'source-over'; sctx.clearRect(0, 0, W, H);
  const hp = heartPath(); sctx.save(); sctx.clip(hp);
  const g = sctx.createRadialGradient(W * .45, H * .35, 4, W / 2, H / 2, W * .7);
  g.addColorStop(0, '#dcc082'); g.addColorStop(.5, '#bf9c55'); g.addColorStop(1, '#93733a');
  sctx.fillStyle = g; sctx.fillRect(0, 0, W, H);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const v = rnd(); sctx.fillStyle = v < .45 ? `rgba(255,243,205,${.25 + rnd() * .6})` : v < .8 ? `rgba(110,80,30,${rnd() * .35})` : `rgba(255,255,255,${rnd() * .9})`; const s = .6 + rnd() * 1.6; sctx.fillRect(rnd() * W, rnd() * H, s, s); }
  sctx.fillStyle = '#fffaf0'; sctx.textAlign = 'center'; sctx.font = '600 11px Montserrat, sans-serif';
  if ('letterSpacing' in sctx) sctx.letterSpacing = '1.5px';
  sctx.shadowColor = 'rgba(80,55,15,.5)'; sctx.shadowBlur = 3; sctx.fillText('SCRATCH TO REVEAL', W / 2, H * .47);
  sctx.restore();
  cells = []; hit = new Set();
  const GX = 18, GY = 16;
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const px = (x + .5) * W / GX, py = (y + .5) * H / GY; if (sctx.isPointInPath(hp, px * r, py * r)) cells.push([px, py]); }
}
const pos = e => { const b = scv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function scratchTo(p) {
  sctx.globalCompositeOperation = 'destination-out'; sctx.lineCap = 'round'; sctx.lineJoin = 'round'; sctx.lineWidth = BR * 2;
  const a = last || p; sctx.beginPath(); sctx.moveTo(a.x, a.y); sctx.lineTo(p.x, p.y + .01); sctx.stroke();
  cells.forEach(([cxp, cyp], i) => { if (hit.has(i)) return; const dx = p.x - a.x, dy = p.y - a.y, L = dx * dx + dy * dy || 1; let t = ((cxp - a.x) * dx + (cyp - a.y) * dy) / L; t = Math.max(0, Math.min(1, t)); const ex = a.x + t * dx - cxp, ey = a.y + t * dy - cyp; if (ex * ex + ey * ey < BR * BR) hit.add(i); });
  last = p;
  if (!scratched && hit.size / cells.length > .5) reveal();
}
function reveal() {
  if (scratched) return; scratched = true;
  const b = heartBox.getBoundingClientRect();
  burst(b.left + b.width / 2, b.top + b.height * .45, 110, 1);
  if (hasGSAP) {
    gsap.to(scv, { opacity: 0, duration: reduce ? 0 : .45, ease: 'power2.out', onComplete: () => { scv.style.display = 'none'; } });
    if (!reduce) gsap.fromTo('#dateUnder > *', { scale: .94, y: 4 }, { scale: 1, y: 0, duration: .55, ease: 'power2.out', stagger: .04 });
  } else scv.style.display = 'none';
  $('#scratchSkip').style.visibility = 'hidden';
  heartBox.dataset.revealed = '1';
  if (navigator.vibrate) navigator.vibrate(20);
}
scv.addEventListener('pointerdown', e => { if (scratched) return; drawing = true; last = null; try { scv.setPointerCapture(e.pointerId); } catch (_) {} scratchTo(pos(e)); e.preventDefault(); });
scv.addEventListener('pointermove', e => { if (drawing && !scratched) scratchTo(pos(e)); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => scv.addEventListener(t, () => { drawing = false; last = null; }));
$('#scratchSkip').addEventListener('click', reveal);
paintFoil();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!scratched && !hit.size) paintFoil(); });
let rw = innerWidth; addEventListener('resize', () => { if (!scratched && innerWidth !== rw) { rw = innerWidth; paintFoil(); } });

/* ---------- countdown ---------- */
const cEls = { D: $('#cD'), H: $('#cH'), M: $('#cM'), S: $('#cS') }, prev = {};
function setUnit(k, v) { const s = pad(v); if (prev[k] === s) return; prev[k] = s; cEls[k].textContent = s; }
function updateClock() {
  const ms = start - Date.now();
  if (ms <= 0) { ['D', 'H', 'M', 'S'].forEach(k => setUnit(k, 0)); $('#countDone').hidden = false; return; }
  const s = Math.floor(ms / 1000);
  setUnit('D', Math.floor(s / 86400)); setUnit('H', Math.floor(s % 86400 / 3600)); setUnit('M', Math.floor(s % 3600 / 60)); setUnit('S', s % 60);
}
updateClock(); setInterval(updateClock, 1000);

/* ---------- nasheed hook ---------- */
const bgm = $('#bgm'), mbtn = $('#music');
const hasAudio = !!(C.audio && C.audio.src);
if (hasAudio) { bgm.src = C.audio.src; bgm.preload = 'auto'; bgm.volume = C.audio.volume ?? .45; mbtn.hidden = false; }
function setMusic(on) {
  if (!hasAudio) return;
  if (on) bgm.play().then(() => { mbtn.classList.add('on'); mbtn.setAttribute('aria-pressed', 'true'); }).catch(() => {});
  else { bgm.pause(); mbtn.classList.remove('on'); mbtn.setAttribute('aria-pressed', 'false'); }
}
mbtn.addEventListener('click', () => setMusic(!mbtn.classList.contains('on')));

/* ---------- cover: tap → video → light bloom → hero ---------- */
const cover = $('#cover'), vid = $('#coverVid'), invite = $('#invite');
let coverState = 'idle', vidFailed = false, watchdog = 0, lastT = -1, stall = 0;
document.documentElement.classList.add('locked');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

function prepHero() {
  if (!motion) return;
  gsap.set('.hero-img', { scale: 1.12, filter: 'blur(5px) brightness(1.15)' });
  gsap.set('.hero-bismillah, .hero-eyebrow, .scroll-cue', { autoAlpha: 0, y: 12 });
  gsap.set('.hero-names .ch', { autoAlpha: 0, y: 10, filter: 'blur(4px)' });
  gsap.set('.hero-names .amp', { autoAlpha: 0, scale: .7 });
}
function heroIntro() {
  if (!motion) return;
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.hero-img', { scale: 1, filter: 'blur(0px) brightness(1)', duration: .7, ease: 'power2.out' }, 0)
    .to('.hero-bismillah', { autoAlpha: 1, y: 0, duration: .55 }, .04)
    .to('.hero-eyebrow', { autoAlpha: 1, y: 0, duration: .55 }, .12)
    .to('.hero-names .nm:first-child .ch', { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .55, stagger: .025 }, .15)
    .to('.hero-names .amp', { autoAlpha: 1, scale: 1, duration: .4 }, .32)
    .to('.hero-names .nm:last-child .ch', { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .55, stagger: .025 }, .38)
    .to('.scroll-cue', { autoAlpha: 1, y: 0, duration: .5 }, .7);
}
function unlock() {
  cover.style.display = 'none'; cover.setAttribute('aria-hidden', 'true');
  invite.removeAttribute('aria-hidden');
  document.documentElement.classList.remove('locked');
  vid.pause(); vid.removeAttribute('src'); $$('source', vid).forEach(s => s.remove()); vid.load();
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  mbtn.classList.add('show');
  amb.start();
  window.__coverDone = true;
}
function finishCover(how = 'ended') {
  if (coverState === 'done') return; coverState = 'done';
  window.__coverHow = how; clearInterval(watchdog);
  if (hasAudio && C.audio.playOnOpen && how !== 'instant') setMusic(true);
  if (!motion || how === 'instant') { unlock(); heroIntro(); return; }
  gsap.timeline()
    .to('.cover-flash', { opacity: 1, duration: .12, ease: 'sine.in' }, 0)
    .to(cover, { opacity: 0, duration: .28, ease: 'power2.inOut' }, .02)
    .add(heroIntro, .02)
    .add(unlock);
}
function openCover() {
  if (coverState !== 'idle') return; coverState = 'playing';
  if (hasAudio && C.audio.playOnOpen) setMusic(true);
  if (vidFailed) { finishCover('fallback'); return; }
  cover.classList.add('playing');
  let p; try { p = vid.play(); } catch (_) { finishCover('fallback'); return; }
  Promise.resolve(p).then(() => {
    watchdog = setInterval(() => { if (vid.currentTime === lastT) { if (++stall > 8) finishCover('stalled'); } else { stall = 0; lastT = vid.currentTime; } }, 500);
    const watchEnd = () => {
      if (coverState !== 'playing') return;
      if (vid.duration && vid.duration - vid.currentTime < .30) { finishCover('ended'); return; }
      requestAnimationFrame(watchEnd);
    };
    requestAnimationFrame(watchEnd);
  }).catch(() => finishCover('fallback'));
}
vid.addEventListener('timeupdate', () => { if (coverState === 'playing' && vid.duration && vid.duration - vid.currentTime < .30) finishCover('ended'); });
vid.addEventListener('ended', () => finishCover('ended'));
vid.addEventListener('error', () => { vidFailed = true; if (coverState === 'playing') finishCover('fallback'); }, true);
$('#skipBtn').addEventListener('click', e => { e.stopPropagation(); finishCover('skip'); });
$('#openBtn').addEventListener('click', openCover);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && coverState !== 'done') finishCover('skip'); });

prepHero();
if (reduce || params.has('open')) finishCover('instant');
else {
  vid.poster = C.cover.poster;
  vid.innerHTML = `<source src="${C.cover.webm}" type='video/webm; codecs="vp9"'><source src="${C.cover.mp4}" type="video/mp4">`;
  $$('source', vid).at(-1).addEventListener('error', () => { vidFailed = true; if (coverState === 'playing') finishCover('fallback'); });
  vid.load();
  if (params.has('autoplay')) setTimeout(openCover, 300);
}

/* ---------- scroll reveals (soft fade-up, like the original) ---------- */
if (motion && window.ScrollTrigger) {
  const once = (trigger, s = 'top 86%') => ({ trigger, start: s, once: true });
  const up = (sel, trig, s, extra = {}) => gsap.from(sel, { autoAlpha: 0, y: 16, duration: .6, ease: 'power3.out', stagger: .04, scrollTrigger: once(trig, s), ...extra });
  gsap.to('.hero-img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('[data-reveal]').forEach(el => up(el, el, 'top 90%'));
  $$('.sec .script-h').forEach(h => { up(h, h, 'top 90%'); const d = h.nextElementSibling; if (d && d.classList.contains('divider')) gsap.from(d, { scaleX: 0, duration: .55, ease: 'power2.out', scrollTrigger: once(h, 'top 88%') }); });
  up('.unit, .clock i', '#clock', 'top 92%', { stagger: .04 });
  const arch = gsap.timeline({ scrollTrigger: once('.arch-card', 'top 78%') });
  arch.from('.arch-art', { autoAlpha: 0, y: 18, duration: .7, ease: 'power3.out' }).from('.arch-copy > *', { autoAlpha: 0, y: 8, duration: .55, stagger: .04, ease: 'power3.out' }, .12);
  up('.heart, #uTime, #scratchSkip', '.heart', 'top 92%');
  up('.arch-invite > *', '.arch-invite', 'top 92%');
  up('.venue-name, .venue-addr', '#venue', 'top 75%');
  up('#beginning .eyebrow, .begin-lead, .begin-note', '#beginning', 'top 80%');
  up('.events-date', '#events', 'top 80%');
  up('.qubool-copy > *', '.qubool-copy', 'top 88%', { stagger: .08 });
  up('.presence-lead', '#presence', 'top 80%');
  up('.dress-intro, .dress-avoid li, .dress-lead', '.dress-card', 'top 85%', { stagger: .07 });
  gsap.from('.swatch', { autoAlpha: 0, scale: .8, y: 8, duration: .45, stagger: .05, ease: 'back.out(1.6)', scrollTrigger: once('.swatches', 'top 90%') });
  up('.host', '.hosts', 'top 90%');
  up('#dirBtn', '#dirBtn', 'top 95%');
  up('.contact-note, .contacts li', '#contact', 'top 85%');
  const cl = gsap.timeline({ scrollTrigger: once('#closing', 'top 78%') });
  cl.from('.closing > :not(.close-flora)', { autoAlpha: 0, y: 14, duration: .6, stagger: .05, ease: 'power3.out' })
    .from('.close-flora', { autoAlpha: 0, y: 24, duration: .7, ease: 'power3.out' }, .1);
}

/* ---------- dress code ---------- */
(() => {
  const D = C.dressCode; if (!D || !$('#dresscode')) return;
  $('#dcEyebrow').textContent = D.eyebrow || '';
  $('#dcTitle').textContent = D.title || 'Dress Code';
  $('#dcIntro').textContent = D.intro || '';
  $('#dcLead').textContent = D.paletteLead || '';
  $('#dcAvoid').innerHTML = (D.avoid || []).map(t => {
    const m = String(t).match(/^(No [^—–-]+?)\s*([—–-])\s*(.*)$/);
    const body = m ? `<span><b>${esc(m[1])}</b> ${esc(m[2])} ${esc(m[3])}</span>` : `<span>${esc(t)}</span>`;
    return `<li><svg class="no-ic" aria-hidden="true"><use href="#i-no"/></svg>${body}</li>`;
  }).join('');
  $('#dcSwatches').innerHTML = (D.colours || []).map(c => `<li class="swatch" style="--sw:${esc(c.hex)};--ink:${esc(c.ink || '#2a1a10')}">${esc(c.name)}</li>`).join('');
})();

/* ---------- section navigator: dot rail + jump-to bottom sheet ---------- */
(() => {
  const rail = $('#secRail'), nav = $('#secNav'), btn = $('#jumpBtn'), wrap = $('#jump'), sheet = $('#jumpSheet'), list = $('#jumpList');
  if (!rail || !nav || !btn || !wrap) return;
  const NAV = [
    { id: 'families', label: 'Invitation' },
    { id: 'beginning', label: 'A Blessed Beginning' },
    { id: 'countdown', label: 'Countdown' },
    { id: 'date', label: 'Nikkah Date & Events' },
    { id: 'calendar', label: 'Save the Date' },
    { id: 'venue', label: 'Venue & Location' },
    { id: 'dresscode', label: 'Dress Code' },
    { id: 'contact', label: 'Contact' },
    { id: 'closing', label: 'Thank You' }
  ].filter(n => document.getElementById(n.id));
  const chev = '<svg class="jl-go" viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.2" transform="rotate(-90 7 4)"/></svg>';
  rail.innerHTML = NAV.map((n, i) => `<button class="rail-dot" type="button" data-i="${i}" aria-label="Go to ${esc(n.label)}"><i></i><span aria-hidden="true">${esc(n.label)}</span></button>`).join('');
  list.innerHTML = NAV.map((n, i) => `<li data-i="${i}"><a href="#${n.id}"><span class="jl-n">${String(i + 1).padStart(2, '0')}</span><span class="jl-t">${esc(n.label)}</span>${chev}</a></li>`).join('');
  const dots = $$('.rail-dot', rail), items = $$('li', list);
  const targets = NAV.map(n => document.getElementById(n.id));

  /* active section = the last nav section whose top has passed 45% of the viewport */
  let active = -1;
  const setActive = i => {
    if (i === active) return; active = i;
    dots.forEach((d, k) => { d.classList.toggle('on', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    items.forEach((li, k) => li.classList.toggle('on', k === i));
  };
  const compute = () => {
    const line = innerHeight * 0.45; let cur = 0;
    targets.forEach((el, i) => { if (el.getBoundingClientRect().top <= line) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = targets.length - 1;
    setActive(cur);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(compute, { rootMargin: '-45% 0px -55% 0px', threshold: 0 });
    targets.forEach(el => io.observe(el));
  }
  let tick = 0;
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; compute(); }); }, { passive: true });
  addEventListener('resize', compute);

  const goTo = i => {
    const el = targets[i]; if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActive(i);
  };
  dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.i)));

  /* bottom sheet */
  let lastFocus = null, closeT = 0;
  const openSheet = () => {
    clearTimeout(closeT); lastFocus = document.activeElement;
    wrap.hidden = false; document.documentElement.classList.add('nav-open');
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
    setTimeout(() => sheet.focus({ preventScroll: true }), reduce ? 0 : 60);
  };
  const closeSheet = (after) => {
    wrap.classList.remove('open'); document.documentElement.classList.remove('nav-open');
    btn.setAttribute('aria-expanded', 'false');
    closeT = setTimeout(() => { wrap.hidden = true; if (typeof after === 'function') after(); }, reduce ? 0 : 460);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  btn.addEventListener('click', openSheet);
  $('#jumpBackdrop').addEventListener('click', () => closeSheet());
  $('#jumpClose').addEventListener('click', () => closeSheet());
  list.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const i = +a.parentElement.dataset.i;
    closeSheet(() => goTo(i));
  });
  document.addEventListener('keydown', e => {
    if (wrap.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); }
    if (e.key === 'Tab') { // simple focus trap inside the sheet
      const f = $$('a,button', sheet).filter(x => x.offsetParent !== null); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);

  /* only after the envelope is opened */
  const reveal = () => {
    nav.hidden = false; compute();
    setTimeout(() => { nav.classList.add("show"); }, reduce ? 0 : 600);
  };
  if (window.__coverDone) reveal();
  else { const t = setInterval(() => { if (window.__coverDone) { clearInterval(t); reveal(); } }, 200); }
})();
/* ---------- scroll-down cue on the first screen ---------- */
(() => {
  const dock = $('#cueDock'), cue = $('#scrollCue');
  if (!dock || !cue) return;
  let shown = false;
  const update = () => { if (shown) dock.classList.toggle('away', scrollY > 40); };
  const reveal = () => { if (shown) return; shown = true; dock.classList.add('show'); update(); };
  if (window.__coverDone) setTimeout(reveal, reduce ? 0 : 500);
  else { const t = setInterval(() => { if (window.__coverDone) { clearInterval(t); setTimeout(reveal, reduce ? 0 : 700); } }, 200); }
  addEventListener('scroll', update, { passive: true });
  cue.addEventListener('click', e => {
    e.preventDefault();
    const next = $('#beginning');
    if (next) next.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
})();

})();
