{
// Paste a form endpoint (accepts a JSON POST) to have callback requests sent straight through.
// While it is empty, the form opens the visitor's email app with the request filled in.
const CALLBACK_ENDPOINT = '';
const EMAIL = 'contact@buckleydigital.com.au';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Film: scroll scrubs the renovation ---------- */
const film = $('#film'), reel = $('#reel'), ctx = reel.getContext('2d'), beats = $$('.beats li');
const small = innerWidth < 700, COUNT = small ? 70 : 93, dir = small ? 'film/m/' : 'film/d/';
const frames = Array(COUNT), ready = new Set();
// Where the film should be (0-1) at each point of the scroll, so each caption gets its scene.
const CUES = [[0, 0], [.1, .02], [.24, .15], [.4, .27], [.56, .4], [.64, .52], [.76, .66], [.88, .8], [1, 1]];
const cue = p => { for (let i = 1; i < CUES.length; i++) if (p <= CUES[i][0]) { const [a, x] = CUES[i - 1], [b, y] = CUES[i]; return x + (y - x) * (p - a) / (b - a); } return 1; };
let pos = -1, shown = '';
function load(i) {
  if (frames[i]) return; const im = frames[i] = new Image();
  im.onload = () => { ready.add(i); shown = ''; }; im.src = dir + String(i).padStart(3, '0') + '.webp';
}
let started = false;
function start() {
  if (started) return; started = true;
  if (calm) { load(COUNT - 14); return; }
  // Coarse pass first, so a fast scroll always has something close to show.
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < COUNT; i += step) load(i);
}
const nearest = i => { for (let d = 0; d < COUNT; d++) { if (ready.has(i - d)) return i - d; if (ready.has(i + d)) return i + d; } return -1; };
function paint(i, alpha) {
  const im = frames[i], W = reel.width, H = reel.height, s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
  ctx.globalAlpha = alpha; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
}
function draw() {
  const f = pos * (COUNT - 1), i = Math.floor(f), a = nearest(i), b = ready.has(i + 1) ? i + 1 : -1, mix = a === i && b > 0 ? Math.round((f - i) * 12) / 12 : 0;
  const key = a + ':' + mix + ':' + reel.width; if (a < 0 || key === shown) return; shown = key;
  paint(a, 1); if (mix) paint(b, mix);
}
new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 1.5); reel.width = reel.clientWidth * d; reel.height = reel.clientHeight * d; shown = ''; }).observe(reel);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { start(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(film);

const nav = $('#nav'), track = $('#track');
function tick() {
  nav.classList.toggle('on', scrollY > innerHeight * .6 && !(film.getBoundingClientRect().top <= 0 && film.getBoundingClientRect().bottom > innerHeight * .5));
  const r = film.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) {
    if (calm) { pos = (COUNT - 14) / (COUNT - 1); }
    else {
      const p = clamp(-r.top / (r.height - innerHeight)), goal = cue(p);
      pos = pos < 0 ? goal : pos + (goal - pos) * .14; track.style.transform = `scaleX(${p})`;
      const n = Math.min(4, Math.floor(p * 5)); beats.forEach((b, i) => b.classList.toggle('on', i === n));
    }
    draw();
  }
  requestAnimationFrame(tick);
}
tick();

/* ---------- Soft reveals ---------- */
if (!calm) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('main>section:not(.hero):not(.film) :is(h2,dl>div,article,.steps li,.own-grid>div,.sites a,form)').forEach(e => { e.classList.add('rise'); io.observe(e); });
}

/* ---------- Callback form ---------- */
$$('[data-plan]').forEach(a => a.addEventListener('click', () => { $('#cPlan').value = a.dataset.plan; }));
$('#cb').onsubmit = async e => {
  e.preventDefault();
  const f = e.currentTarget, msg = $('#cbMsg'), data = Object.fromEntries(new FormData(f));
  const bad = [[f.elements.name, data.name.trim().length > 1], [f.elements.phone, data.phone.replace(/\D/g, '').length >= 8]].filter(([i, ok]) => (i.setAttribute('aria-invalid', !ok), !ok));
  if (bad.length) { msg.textContent = 'Add your name and a phone number we can ring.'; bad[0][0].focus(); return; }
  if (CALLBACK_ENDPOINT) {
    const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Sending…';
    try { const r = await fetch(CALLBACK_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); if (!r.ok) throw r.status; msg.textContent = `Thanks ${data.name.trim().split(' ')[0]}. We’ll ring you during business hours (AEST).`; f.reset(); }
    catch { msg.textContent = `That didn’t send. Please try again, or email ${EMAIL}.`; }
    b.disabled = false; b.textContent = 'Request a callback'; return;
  }
  const body = `Name: ${data.name}\nPhone: ${data.phone}\nBusiness: ${data.business}\nTrade: ${data.trade}\nBuild: ${data.plan}`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Callback request')}&body=${encodeURIComponent(body)}`;
  msg.textContent = `Your email app should open with the request ready to send. If it doesn’t, email ${EMAIL}.`;
};
}
