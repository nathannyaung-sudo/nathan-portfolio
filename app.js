/* Contact details: fill these in and the buttons appear by themselves. */
const CONTACT = { email: '', linkedin: 'https://www.linkedin.com/in/nathan-nyaung/' };

const PHOTOS = [
  // file, width/height, alt, caption, gathered [x, y, rotation, width], scattered [x, y, rotation]
  ['DSC07058', 2/3, 'Three graduates spraying champagne on a lawn beside a tall clock tower', 'Graduation, Berkeley', [-370, -40, -5, 250], [-900, -150, -16]],
  ['DSC07631', 3/2, 'Thirteen friends and graduates lined up under autumn trees', 'Group photo', [175, -165, 3, 360], [420, -430, 14]],
  ['DSC09148', 2/3, 'Smiling woman in a brown top with her hands on her hips', 'Portrait', [420, 20, 5, 235], [1000, 40, 18]],
  ['DSC08227', 3/2, 'Team in dark suits laughing and play fighting under an archway', 'Team photo', [-190, 170, 2, 350], [-640, 430, -12]],
  ['DSC00111', 2/3, 'Graduate sitting on a stone ledge with a clock tower behind', 'Graduation, Berkeley', [-140, -110, -2, 225], [-380, -460, 9]],
  ['DSC08168', 3/2, 'Four teammates in suits and sunglasses, each balancing on one leg', 'Team photo', [205, 185, -4, 340], [760, 420, 10]],
  ['DSC09844', 2/3, 'Man in sunglasses and a navy suit pointing at the camera', 'Headshot', [250, 25, 6, 220], [820, -300, -14]],
  ['DSC08570', 2/3, 'Man in a black suit and sunglasses making two peace signs', 'Headshot', [45, 20, 2, 255], [120, 620, -9]]
];

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* contact */
{
  const box = $('contactLinks'), foot = $('elsewhere');
  const add = (parent, href, text, cls) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text; a.className = cls || '';
    if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    parent.append(a);
  };
  if (CONTACT.email) add(box, 'mailto:' + CONTACT.email, CONTACT.email, 'pill');
  if (CONTACT.linkedin) { add(box, CONTACT.linkedin, 'Connect on LinkedIn', 'pill'); add(foot, CONTACT.linkedin, 'LinkedIn'); }
}

/* lens-ring ticks used in the nav, the sky and the footer clock */
{
  const ticks = (n, from, short, long, half) => Array.from({ length: n }, (_, i) => {
    const a = half ? Math.PI * (i + .5) / n : Math.PI * 2 * i / n, r = i % 2 ? short : long;
    const c = Math.cos(a), s = Math.sin(a);
    return `<path d="M${(c * from).toFixed(1)} ${(s * from).toFixed(1)}L${(c * r).toFixed(1)} ${(s * r).toFixed(1)}"/>`;
  }).join('');
  $('navTicks').innerHTML = '<circle r="21"/>' + ticks(36, 28, 38, 46);
  $('dialTicks').innerHTML = ticks(36, 84, 118, 146);
  $('clockTicks').innerHTML = ticks(19, 130, 185, 232, true);
}

/* marquee: [logo file, height] where there is a logo, plain Arial text where there is none */
{
  const names = [['Berkeley SkyDeck', 'skydeck.webp', 25], ['Capsule'], ['Berkeley Haas', 'haas.webp', 38], ['Capital Bridge Partners', 'capital-bridge.webp', 48], ['Microsoft for Startups', 'microsoft-startups.webp', 50], ['IKONA Partners', 'ikona.svg', 44], ['Berkeley Career Engagement', 'career.webp', 46], ['Somerset Capital'], ['Microfinance at Berkeley', 'mfb.webp', 62], ['DAIRE Real Estate']];
  const run = names.map(([n, f, h]) => f ? `<img src="logos/${f}" alt="${n}" style="height:${h}px">` : `<span>${n}</span>`).join('');
  $('track').innerHTML = `<div style="display:flex">${run}</div><div style="display:flex" aria-hidden="true">${run}</div>`;
}

/* sun follows the hour in California; click it to change the time of day */
{
  const looks = [['#ffb347', '#ffe3b0'], ['#2ec9ff', '#a9e6fb'], ['#ff8a5c', '#ffd2bd'], ['#5f9dff', '#c3dcff']];
  const hour = +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Los_Angeles' }).format(new Date());
  let i = hour < 5 || hour >= 20 ? 3 : hour < 9 ? 0 : hour < 17 ? 1 : 2;
  const paint = () => { const s = document.documentElement.style; s.setProperty('--sun', looks[i][0]); s.setProperty('--sun2', looks[i][1]); };
  paint();
  $('sun').addEventListener('click', () => { i = (i + 1) % looks.length; paint(); });
}

/* live clock and photo stamp */
{
  const la = o => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', ...o });
  const t = la({ hour: 'numeric', minute: '2-digit' }), d = la({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const tick = () => {
    const now = new Date(), p = Object.fromEntries(d.formatToParts(now).map(x => [x.type, x.value]));
    $('time').textContent = t.format(now);
    $('stamp').textContent = `${p.year}/${p.month}/${p.day}  ${p.hour}:${p.minute}:${p.second}`;
  };
  tick(); setInterval(tick, 1000);
}

/* menu */
{
  const nav = $('nav'), b = $('navToggle');
  const set = open => { nav.classList.toggle('open', open); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; };
  b.addEventListener('click', () => set(!nav.classList.contains('open')));
  $('navLinks').addEventListener('click', e => e.target.closest('a') && set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); b.focus(); } });
  matchMedia('(min-width: 761px)').addEventListener('change', () => set(false));
}

/* carousels: arrow buttons and arrow keys */
{
  const go = (el, dir) => {
    const w = el.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0);
    const max = el.scrollWidth - el.clientWidth;
    let to = el.scrollLeft + dir * w;
    if (el.id === 'slides') { if (to > max + 5) to = 0; if (to < -5) to = max; }
    el.scrollTo({ left: to, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('[data-scroll]').forEach(b => b.addEventListener('click', () => go($(b.dataset.scroll), +b.dataset.dir)));
  ['cards', 'slides'].forEach(id => $(id).addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go($(id), e.key === 'ArrowRight' ? 1 : -1); }
  }));
}

/* photo prints: gather on scroll, drag, open */
const prints = [];
{
  const pile = $('pile');
  let top = PHOTOS.length;
  PHOTOS.forEach(([f, ar, alt, cap, home, away], i) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'print'; el.style.zIndex = i + 1;
    el.setAttribute('aria-label', 'Open photo: ' + alt);
    const img = new Image(); img.src = `photos/${f}-sm.webp`; img.alt = ''; img.loading = 'lazy'; img.draggable = false;
    el.append(img); pile.append(el);
    const p = { el, ar, home: [...home], away, dx: 0, dy: 0 };
    prints.push(p);
    let start = null, moved = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; start = [e.clientX - p.dx, e.clientY - p.dy, e.clientX, e.clientY]; moved = false; el.style.zIndex = ++top; });
    el.addEventListener('pointermove', e => {
      if (!start) return;
      if (!moved && Math.hypot(e.clientX - start[2], e.clientY - start[3]) > 6) { moved = true; el.setPointerCapture(e.pointerId); el.classList.add('drag'); }
      if (moved) { p.dx = e.clientX - start[0]; p.dy = e.clientY - start[1]; place(); }
    });
    const end = () => { start = null; el.classList.remove('drag'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); return; } openPhoto(i); });
  });
  $('shuffle').addEventListener('click', () => {
    const spots = prints.map(p => p.home.slice(0, 3)).sort(() => Math.random() - .5);
    prints.forEach((p, i) => { p.home.splice(0, 3, ...spots[i]); p.dx = p.dy = 0; p.el.style.zIndex = 1 + Math.floor(Math.random() * 8); p.el.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)'; });
    place(); setTimeout(() => prints.forEach(p => p.el.style.transition = ''), 850);
  });
}
function place() {
  const r = $('pile').getBoundingClientRect(), vh = innerHeight, vw = Math.min(innerWidth, 1440);
  const k = innerWidth < 760 ? Math.max(.5, vw / 720) : Math.min(1, vw / 1180), sx = innerWidth < 760 ? vw / 1080 : k;
  const go = calm.matches ? 1 : clamp((vh * 1.05 - r.top) / (vh * .85), 0, 1), e = 1 - (1 - go) ** 3;
  for (const p of prints) {
    const [x, y, a, w0] = p.home, w = w0 * k, h = w / p.ar;
    p.el.style.width = w + 'px'; p.el.style.height = h + 'px';
    const X = (p.away[0] + (x - p.away[0]) * e) * sx + p.dx - w / 2, Y = (p.away[1] + (y - p.away[1]) * e) * (innerWidth < 760 ? .95 : k) + p.dy - h / 2;
    p.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${(p.away[2] + (a - p.away[2]) * e).toFixed(2)}deg)`;
  }
}

/* full size viewer */
let shown = 0;
function openPhoto(i) {
  shown = (i + PHOTOS.length) % PHOTOS.length;
  const [f, , alt, cap] = PHOTOS[shown];
  $('boxImg').src = `photos/${f}-lg.webp`; $('boxImg').alt = alt; $('boxCap').textContent = cap;
  if (!$('box').open) { $('box').showModal(); document.body.style.overflow = 'hidden'; }
}
{
  const box = $('box');
  $('boxPrev').addEventListener('click', () => openPhoto(shown - 1));
  $('boxNext').addEventListener('click', () => openPhoto(shown + 1));
  $('boxClose').addEventListener('click', () => box.close());
  box.addEventListener('click', e => e.target === box && box.close());
  box.addEventListener('close', () => { document.body.style.overflow = ''; prints[shown].el.focus({ preventScroll: true }); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') openPhoto(shown + 1); if (e.key === 'ArrowLeft') openPhoto(shown - 1); });
}

/* scroll: nav color, ring rotation, current link, prints */
{
  const dark = [...document.querySelectorAll('.band, .night')], nav = $('nav');
  const links = [...document.querySelectorAll('#navLinks a')], secs = links.map(a => document.querySelector(a.hash));
  let queued = false, last = scrollY;
  const run = () => {
    queued = false;
    if (Math.abs(scrollY - last) > 6) { nav.classList.toggle('away', scrollY > last && scrollY > 200); last = scrollY; }
    nav.classList.toggle('light', dark.some(s => { const r = s.getBoundingClientRect(); return r.top < 30 && r.bottom > 60; }));
    if (!calm.matches) { $('navTicks').style.transform = `rotate(${scrollY / 12}deg)`; $('dialTicks').style.transform = `rotate(${scrollY / 30}deg)`; }
    { const h = document.getElementById('hub').getBoundingClientRect(); nav.classList.toggle('solid', h.top < 90 && h.bottom > 20); }
    let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    place();
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); run();
}
