{
/* ---------- Settings ---------- */
// Paste a form endpoint (accepts a JSON POST) to have callback requests sent straight through.
// While it is empty, the form opens the visitor's email app with the request filled in.
const CALLBACK_ENDPOINT = '';
const EMAIL = 'contact@buckleydigital.com.au';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Sound: each string is a note (Karplus-Strong pluck) ---------- */
let audio = null, soundOn = false, lastNote = 0;
const NOTES = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];
const buffers = {};
function pluckSound(k, vol) {
  if (!soundOn || !audio || audio.currentTime - lastNote < .025) return;
  lastNote = audio.currentTime;
  const f = NOTES[k % NOTES.length];
  if (!buffers[f]) {
    const sr = audio.sampleRate, n = Math.round(sr / f), b = audio.createBuffer(1, sr * 1.4, sr), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = i < n ? Math.random() * 2 - 1 : (d[i - n] + d[Math.max(0, i - n - 1)]) * .497;
    buffers[f] = b;
  }
  const s = audio.createBufferSource(), g = audio.createGain();
  s.buffer = buffers[f]; g.gain.value = clamp(vol, .04, .22); s.connect(g).connect(audio.destination); s.start();
}

/* ---------- The string house ---------- */
const rect = (a, b, c, d) => [[a, b], [b, c], [c, d], [d, a]];
function houseModel(ox = 0, oz = 0, s = 1, detail = true) {
  const P = (x, y, z) => [ox + x * s, y * s, oz + z * s], L = [], W = 3, D = 2, H = 2.2, R = 3.9, e = .45;
  const add = (...l) => L.push(...l), n = detail ? 10 : 5;
  if (detail) for (const z of [-D, D]) add([P(-W - 1.3, 0, z), P(W + 1.3, 0, z)]);
  if (detail) for (const x of [-W, W]) add([P(x, 0, -D - 1.1), P(x, 0, D + 1.1)]);
  if (!detail) add(...rect(P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D)));
  for (const x of [-W, W]) for (const z of [-D, D]) add([P(x, 0, z), P(x, H, z)]);
  add(...rect(P(-W, H, -D), P(W, H, -D), P(W, H, D), P(-W, H, D)));
  const eave = H - e * (R - H) / D;
  for (let i = 0; i <= n; i++) { const x = lerp(-W - .35, W + .35, i / n); add([P(x, R, 0), P(x, eave, D + e)], [P(x, R, 0), P(x, eave, -D - e)]); }
  add([P(-W - .35, R, 0), P(W + .35, R, 0)]);
  if (detail) for (const x of [-W, W]) for (const z of [-D, D]) add([P(x, R, 0), P(x, H, z)]);
  for (const z of [D + e, -D - e]) add([P(-W - .35, eave, z), P(W + .35, eave, z)]);
  const fills = [], win = (x0, x1, y0, y1) => { const q = [P(x0, y0, D), P(x1, y0, D), P(x1, y1, D), P(x0, y1, D)]; add(...rect(...q)); fills.push(q); if (detail) add([P((x0 + x1) / 2, y0, D), P((x0 + x1) / 2, y1, D)]); };
  win(-2.4, -.9, .7, 1.65); win(1.0, 2.4, .7, 1.65);
  add([P(-.35, 0, D), P(-.35, 1.7, D)], [P(-.35, 1.7, D), P(.45, 1.7, D)], [P(.45, 1.7, D), P(.45, 0, D)]);
  if (detail) for (const x of [-W, W]) for (const z of [-1.2, -.4, .4, 1.2]) add([P(x, 0, z), P(x, H + (R - H) * (1 - Math.abs(z) / D), z)]);
  return { L, fills };
}

function stringScene(canvas, { models, view, target }) {
  const ctx = canvas.getContext('2d');
  const segs = models.flatMap(m => m.L), fills = models.flatMap(m => m.fills), N = segs.length;
  const amp = new Float32Array(N), age = new Float32Array(N), pos = segs.map(() => [0, 0, 0, 0, 1]);
  let W, H, yaw = 0, yawT = 0, t = calm ? 1 : 0, last = 0, seen = false, live = false, ptr = null;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (calm) draw(0); };
  const ease = x => x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9);
  function project(p, v) {
    const c = Math.cos(v.yaw + yaw), s = Math.sin(v.yaw + yaw), x = p[0] * c - p[2] * s, z = p[0] * s + p[2] * c;
    const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), y2 = p[1] * cp - z * sp, z2 = p[1] * sp + z * cp, k = v.dist / (v.dist - z2);
    return [v.cx + x * k * v.scale, v.cy - y2 * k * v.scale, k];
  }
  function draw(dt) {
    const v = view(W, H);
    ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
    const up = clamp((t - .75) * 4);
    if (up > 0) { ctx.fillStyle = '#dcf53f'; ctx.globalAlpha = up; for (const q of fills) { ctx.beginPath(); q.forEach((p, i) => { const a = project(p, v); i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); }); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.strokeStyle = '#fff';
    for (let i = 0; i < N; i++) {
      const a = project(segs[i][0], v), b = project(segs[i][1], v), q = pos[i];
      const e = ease(clamp(t * 1.7 - (i / N) * .7)), lx = W * (i / N) * 1.04 - W * .02, lx2 = lx + W / N * 1.1 + 4;
      q[0] = lerp(lx, a[0], e); q[1] = lerp(v.line, a[1], e); q[2] = lerp(lx2, b[0], e); q[3] = lerp(v.line, b[1], e); q[4] = (a[2] + b[2]) / 2;
      const len = Math.hypot(q[2] - q[0], q[3] - q[1]) || 1;
      let o = 0;
      if (amp[i] > .15) { age[i] += dt; amp[i] *= Math.exp(-2.4 * dt); o = amp[i] * Math.sin(age[i] * (26 + 2600 / (len + 40))) * 2; }
      const nx = -(q[3] - q[1]) / len, ny = (q[2] - q[0]) / len;
      ctx.lineWidth = lerp(4, v.w * q[4] * q[4], clamp(e));
      ctx.beginPath(); ctx.moveTo(q[0], q[1]);
      ctx.quadraticCurveTo((q[0] + q[2]) / 2 + nx * o, (q[1] + q[3]) / 2 + ny * o, q[2], q[3]); ctx.stroke();
    }
  }
  function frame(now) {
    if (!live) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const goal = target(); t += clamp(goal - t, -dt * 1.6, dt * .55);
    yaw += (yawT - yaw) * Math.min(1, dt * 3);
    draw(dt); requestAnimationFrame(frame);
  }
  const cross = (a, b, c, d, e, f, g, h) => { const o = (p, q, r, s, t, u) => (r - p) * (u - q) - (s - q) * (t - p); return o(a, b, c, d, e, f) * o(a, b, c, d, g, h) < 0 && o(e, f, g, h, a, b) * o(e, f, g, h, c, d) < 0; };
  function move(ev) {
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (ev.pointerType === 'mouse') yawT = (x / W - .5) * .55;
    if (ptr) { const sp = Math.hypot(x - ptr[0], y - ptr[1]); for (let i = 0; i < N; i++) { const q = pos[i]; if (cross(ptr[0], ptr[1], x, y, q[0], q[1], q[2], q[3])) { const len = Math.hypot(q[2] - q[0], q[3] - q[1]); amp[i] = Math.min(4 + sp * .35, len * .09, 20); age[i] = 0; pluckSound(Math.round(11 - clamp(len / 420) * 10) + 11, sp / 260); } } }
    ptr = [x, y];
  }
  if (!calm) {
    const host = canvas.parentElement;
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerdown', e => { ptr = null; move(e); }, { passive: true });
    host.addEventListener('pointerleave', () => { ptr = null; yawT = 0; });
    new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(canvas);
  }
  new ResizeObserver(size).observe(canvas); size();
  return { strum() { for (let i = 0; i < N; i++) setTimeout(() => { amp[i] = 9; age[i] = 0; if (i % 5 === 0) pluckSound(i / 5 | 0, .12); }, i * 11); } };
}

const copy = $('.hero-copy'), h1 = $('h1');
const heroEl = $('#top'), boot = performance.now();
const hero = stringScene($('#house'), {
  models: [houseModel()],
  view: (W, H) => W > 820
    ? { cx: W * .7, cy: H - 186, scale: Math.min(W * .073, H * .112), yaw: .62, pitch: .2, dist: 15, w: 2.7, line: H - 3 }
    : { cx: W * .5, cy: copy.offsetTop - 34 - W * .075, scale: Math.min(W * .098, (copy.offsetTop - h1.offsetTop - h1.offsetHeight) / 6), yaw: .62, pitch: .2, dist: 15, w: 2, line: H - 3 },
  target: () => performance.now() - boot < 450 ? 0 : 1 - clamp((scrollY / heroEl.offsetHeight - .3) / .45),
});
const street = $('#street');
stringScene(street, {
  models: [-2, -1, 0, 1, 2].map(i => houseModel(i * 8.6, 0, i % 2 ? .92 : 1.08, false)),
  view: (W, H) => ({ cx: W * .5, cy: H - 26, scale: W > 820 ? Math.min(W * .0235, H * .17) : W * .042, yaw: .16, pitch: .1, dist: 46, w: 2.6, line: H - 3 }),
  target: () => street.getBoundingClientRect().top < innerHeight * .82 ? 1 : 0,
});
$('#sound').onclick = e => {
  soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', soundOn); e.currentTarget.textContent = soundOn ? 'Sound off' : 'Pluck the house with sound';
  if (soundOn) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); hero.strum(); }
};
if (calm) $('#sound').hidden = true;

/* ---------- Put your name on it ---------- */
const TRADES = {
  'Solar + battery': { co: 'Your Solar Co', img: 'solar', ad: 'Paying too much for power? Get a free solar and battery quote for your home.', head: 'Free solar quote', job: 'solar and battery',
    q: [['Do you own your home?', ['Yes, I own it', 'I’m buying one', 'I rent']], ['What’s your quarterly power bill?', ['Under $300', '$300–$600', '$600–$1,000', '$1,000+']], ['When would you like it installed?', ['ASAP', 'In 1–3 months', 'Just looking']]], k: ['Homeowner', 'Power bill', 'Timing'], d: [0, 2, 0] },
  'Roofing': { co: 'Your Roofing Co', img: 'roof', ad: 'Roof looking tired? Get a free restoration quote before the next big storm.', head: 'Free roof quote', job: 'roof restoration',
    q: [['Do you own the home?', ['Yes, I own it', 'I manage it', 'I rent']], ['What does the roof need?', ['Full restoration', 'New roof', 'Repairs']], ['When do you want it done?', ['ASAP', 'In 1–3 months', 'Just looking']]], k: ['Homeowner', 'Job', 'Timing'], d: [0, 0, 1] },
  'Air con': { co: 'Your Air Con Co', img: 'aircon', ad: 'Beat the summer rush. Get a free quote on ducted or split system air con.', head: 'Free air con quote', job: 'air con',
    q: [['Do you own your home?', ['Yes, I own it', 'I’m buying one', 'I rent']], ['What are you after?', ['Ducted', 'Split system', 'Not sure yet']], ['When do you need it?', ['ASAP', 'In 1–3 months', 'Just looking']]], k: ['Homeowner', 'System', 'Timing'], d: [0, 0, 0] },
  'Bathrooms': { co: 'Your Bathroom Co', img: 'bathroom', ad: 'Planning a new bathroom? Tell us about it and get a free design and quote.', head: 'Free bathroom quote', job: 'bathroom renovation',
    q: [['Do you own your home?', ['Yes, I own it', 'I’m buying one', 'I rent']], ['What’s the job?', ['Full renovation', 'New ensuite', 'A refresh']], ['When do you want to start?', ['ASAP', 'In 1–3 months', 'Just looking']]], k: ['Homeowner', 'Job', 'Timing'], d: [0, 0, 1] },
};
const COLOURS = [['Blue', '#1457d9', '#fff'], ['Red', '#d42a1f', '#fff'], ['Orange', '#ff8a1f', '#0f2a22'], ['Green', '#14794a', '#fff'], ['Purple', '#6a35c9', '#fff'], ['Black', '#17191c', '#fff']];
let trade = 'Solar + battery', step = 3, ans = [...TRADES[trade].d], colour = 0, run = 0;
const biz = $('#biz'), name = () => biz.value.trim() || TRADES[trade].co;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

Object.keys(TRADES).forEach(k => { const b = el('button', '', k); b.type = 'button'; b.onclick = () => { trade = k; ans = [...TRADES[k].d]; step = 3; $('#cTrade').value = k; render(); swing(1.4); }; $('#trades').append(b); });
COLOURS.forEach(([n, c], i) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.onclick = () => { colour = i; render(); swing(1); }; $('#swatches').append(b); });
[...Object.keys(TRADES), 'Kitchens', 'Painting', 'Something else'].forEach(k => $('#cTrade').append(el('option', '', k)));
$('#maker').onsubmit = e => e.preventDefault();
biz.oninput = () => { render(); $('#cBiz').value = biz.value; swing(.35); };

function render(animate) {
  const T = TRADES[trade], n = name(), root = document.documentElement.style;
  root.setProperty('--brand', COLOURS[colour][1]); root.setProperty('--onbrand', COLOURS[colour][2]);
  biz.placeholder = T.co;
  [...$('#trades').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === trade));
  [...$('#swatches').children].forEach((b, i) => b.setAttribute('aria-pressed', i === colour));
  $$('[data-biz]').forEach(e => e.textContent = n);
  $$('[data-initials]').forEach(e => e.textContent = n.split(/\s+/).filter(w => /[a-z0-9]/i.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join(''));
  $('#adText').textContent = T.ad; $('#adHead').textContent = T.head;
  const img = $('#adImg'), src = `images/tiles/${T.img}.webp`; if (img.getAttribute('src') !== src) img.src = src;
  $('#url').textContent = (n.toLowerCase().replace(/[^a-z0-9]/g, '') || 'yourbusiness') + '.com.au';
  funnel(T); thread(T, n, animate); lead(T, n, animate);
}
function funnel(T) {
  const f = $('#funnel'); f.replaceChildren();
  const bar = el('div', 'bar'), fill = el('i'); fill.style.width = (step / 3 * 100 || 6) + '%'; bar.append(fill); f.append(bar);
  if (step < 3) {
    f.append(el('strong', '', T.q[step][0]));
    T.q[step][1].forEach((o, i) => { const b = el('button', '', o); b.type = 'button'; b.onclick = () => answer(i); f.append(b); });
  } else {
    f.append(el('strong', '', 'Thanks Sam. We’ll text you now to book a call.'));
    f.append(el('span', '', 'Sam agreed to hear from ' + name() + ', and nobody else.'));
    const b = el('button', 'again', 'Answer it yourself'); b.type = 'button'; b.onclick = () => { step = 0; funnel(T); swing(.5, 1); $('#funnel button')?.focus({ preventScroll: true }); }; f.append(b);
  }
}
const goTo = i => { const s = $('#lineScroll'); if (s.scrollWidth > s.clientWidth + 8) s.scrollTo({ left: $$('.hang')[i].offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); };
function answer(i) {
  ans[step++] = i; swing(.6, 1);
  if (step < 3) { funnel(TRADES[trade]); $('#funnel button')?.focus({ preventScroll: true }); return; }
  render(true); setTimeout(() => goTo(2), 700);
}
const renter = () => ans[0] === 2;
function thread(T, n, animate) {
  const box = $('#thread'), id = ++run;
  const msgs = renter()
    ? [['', `Hi Sam, thanks for getting in touch with ${n}. We can only quote homeowners, so please ask your landlord to reach out.`]]
    : [['', `Hi Sam, it’s ${n}. Thanks for asking about ${T.job}. When’s a good time to call?`], ['me', 'After 3 today works'], ['', 'Booked in for 3:15 pm. Talk soon!']];
  box.replaceChildren();
  msgs.forEach(([c, m], i) => { const add = () => { if (id !== run) return; const p = el('p', c + (animate ? ' pop' : ''), m); box.append(p); if (animate) swing(.5, 2); }; animate ? setTimeout(add, 500 + i * 1100) : add(); });
}
function lead(T, n, animate) {
  const box = $('#lead'), id = run;
  const fill = () => {
    if (id !== run) return; box.replaceChildren();
    const out = renter();
    box.append(el('span', 'new', out ? 'Filtered out' : 'New lead'), el('p', 'who', 'Sam Taylor'));
    const dl = el('dl'); [['Trade', trade], ...T.k.map((k, i) => [k, T.q[i][1][ans[i]].replace('Yes, I own it', 'Yes').replace('I’m buying one', 'Buying').replace('I rent', 'Renting').replace('I manage it', 'Manager')]), ['Sent to', n]].forEach(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d); });
    box.append(dl, el('p', 'call', out ? 'No call needed' : 'Call Sam at 3:15 pm'));
    if (animate) swing(2.2, 3);
  };
  if (animate) { box.replaceChildren(el('span', 'new', 'Waiting for Sam…')); setTimeout(fill, renter() ? 1300 : 3300); } else fill();
}
$('#adBtn').onclick = () => { step = 0; funnel(TRADES[trade]); swing(.8, 1); goTo(1); };

/* ---------- Cards swing on the line ---------- */
const cards = $$('.hang .card'), ang = cards.map(() => 0), vel = cards.map(() => 0);
function swing(f, i) { if (calm) return; cards.forEach((_, k) => { if (i == null || i === k) vel[k] += f * 26 * (k % 2 ? 1 : -1); }); }
cards.forEach((c, i) => c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') vel[i] += clamp(e.movementX, -12, 12) * 1.3; }));
const path = $('#lineSvg path');
function string() {
  const s = $('#lineSvg').getBoundingClientRect(), y = 48; let d = `M-10 18`, px = -10, py = 18;
  cards.forEach(c => { const r = c.parentElement.getBoundingClientRect(), x = r.left + r.width / 2 - s.left; d += ` Q${(px + x) / 2} ${(py + y) / 2 - 7} ${x} ${y}`; px = x; py = y; });
  path.setAttribute('d', d + ` Q${(px + s.width) / 2} ${y - 8} ${s.width + 10} 18`);
}
new ResizeObserver(string).observe($('#line'));

/* ---------- Scroll: nav, level bubble, steps line, card swing ---------- */
const nav = $('#nav'), bubble = $('#bubble'), steps = $('#stepList');
let sy = scrollY, sv = 0, bx = 0, bv = 0;
render();
function tick() {
  const d = scrollY - sy; sy = scrollY; sv += (d - sv) * .2;
  nav.classList.toggle('on', sy > heroEl.offsetHeight - 70);
  if (!calm) {
    bv += (-clamp(sv * .5, -13, 13) - bx) * .06; bv *= .86; bx += bv; bubble.style.transform = `translateX(${bx.toFixed(2)}px)`;
    cards.forEach((c, i) => { vel[i] += clamp(d, -60, 60) * .045 * (i % 2 ? 1 : -1); vel[i] += -ang[i] * 38 * .016; vel[i] *= .972; ang[i] = clamp(ang[i] + vel[i] * .016, -9, 9); c.style.transform = Math.abs(ang[i]) < .01 ? '' : `rotate(${ang[i].toFixed(3)}deg)`; });
    const r = steps.getBoundingClientRect(); steps.style.setProperty('--p', clamp((innerHeight * .7 - r.top) / r.height));
  }
  requestAnimationFrame(tick);
}
tick();

/* ---------- Cut us loose ---------- */
const tag = (list, items) => items.forEach((t, i) => { const li = el('li', '', t); li.style.cssText = `--drop:${[34, 58, 42, 66, 38][i % 5]}px;--d:${-i * .9}s;--f:${i * .09}s;--r:${[-40, 28, -18, 50, -30][i % 5]}deg`; $(list).append(li); });
tag('.own', ['Your ad accounts', 'Your campaigns and ads', 'Your landing page and funnel', 'Your brand and copy', 'Every lead you’ve had']);
tag('.ours', ['Daily campaign management', 'AI text follow-up', 'Dashboard and pipeline', 'New ad creative', 'Your account manager']);
$('#cut').onclick = e => {
  const on = $('#tags').classList.toggle('cut'); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'String us back up' : 'Cut us loose';
  $('#cutStatus').textContent = on ? 'That’s everything you’d still have. Run it yourself, or hand it to someone else.' : 'Pink tags are yours for good. Green tags are what we run while you’re with us.';
};
$$('.strings').forEach(s => { for (let i = 0; i < +s.dataset.n; i++) s.append(el('i')); });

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
