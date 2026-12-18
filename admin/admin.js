import { firebaseConfig, SDK } from '../firebase-config.js';
import { TICK, decode, sectionsOf, nameOf, CONTACT } from '../codec.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const demo = new URLSearchParams(location.search).has('demo');
let visits = [];


async function boot() {
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
  const app = initializeApp(firebaseConfig), a = auth.getAuth(app), db = fs.getFirestore(app);
  $('login').addEventListener('submit', async e => {
    e.preventDefault(); $('err').textContent = '';
    try { await auth.signInWithEmailAndPassword(a, $('email').value.trim(), $('pass').value); }
    catch (x) { $('err').textContent = x.code === 'auth/invalid-credential' ? 'Wrong email or password.' : x.code || x.message; }
  });
  $('out').onclick = () => auth.signOut(a);
  auth.onAuthStateChanged(a, async user => {
    $('login').hidden = !!user; $('app').hidden = !user;
    if (!user) return;
    try {
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'visits'), fs.orderBy('start', 'desc'), fs.limit(2000)));
      visits = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      show(user.email);
    } catch (x) { $('kpis').textContent = 'Could not read visits: ' + (x.code || x.message); }
  });
}

/* ---------- summary tables ---------- */
const sec = n => Math.round(n) + ' s';
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const dwell = v => { // seconds per section name
  const d = {}; for (const [s, , , c] of decode(v.m || '')) { const n = v.secs?.[s]; if (n) d[n] = (d[n] || 0) + c * TICK / 1000; } return d;
};

function show(who) {
  $('login').hidden = true; $('app').hidden = false; $('who').textContent = who;
  for (const v of visits) v._d = dwell(v);
  const n = visits.length, conv = visits.filter(v => v.contact);
  $('kpis').innerHTML = [
    [n, 'visits'], [new Set(visits.map(v => v.vid)).size, 'visitors'],
    [pct(conv.length, n), 'contacted Tatiana'], [sec(median(visits.map(v => v.active || 0))), 'median active time'],
    [pct(visits.filter(v => v.ua?.dev !== 'desktop').length, n), 'on phone or tablet'],
    [visits.reduce((a, v) => a + (v.clicks || []).filter(c => c.k === 'designer').length, 0), 'clicks on designer email'],
  ].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  sections(); table(); aggregate();
}

function sections() {
  const names = [...new Set(visits.flatMap(v => v.secs || []))];
  const conv = visits.filter(v => v.contact), rest = visits.filter(v => !v.contact);
  const avg = (vs, n) => vs.length ? vs.reduce((a, v) => a + (v._d[n] || 0), 0) / vs.length : 0;
  const rows = names.map(n => {
    const reached = visits.filter(v => v._d[n]);
    const clicks = visits.reduce((a, v) => a + (v.clicks || []).filter(c => CONTACT.has(c.k) && v.secs?.[c.s] === n).length, 0);
    const lift = conv.length && rest.length && avg(rest, n) ? (avg(conv, n) / avg(rest, n)).toFixed(1) : '–';
    return { n, reached: reached.length, t: avg(reached, n),
      rate: pct(reached.filter(v => v.contact).length, reached.length), clicks, lift };
  });
  const max = Math.max(1, ...rows.map(r => r.t));
  $('sections').innerHTML = `<thead><tr><th>Section</th><th class="n">Reached</th><th class="n">Avg time</th><th></th><th class="n">Contacted after reaching</th><th class="n">Contact clicks in it</th><th class="n">Time, contacted ÷ not</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${esc(r.n)}</td><td class="n">${pct(r.reached, visits.length)}</td><td class="n">${sec(r.t)}</td><td style="width:20%"><div class="meter" style="width:${100 * r.t / max}%"></div></td><td class="n">${r.rate}</td><td class="n">${r.clicks}</td><td class="n">${r.lift}</td></tr>`).join('') + '</tbody>';
}

function table() {
  const fmt = new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Warsaw' });
  $('visits').innerHTML = `<thead><tr><th>When</th><th>Visitor</th><th>Lang</th><th>Device</th><th>Window</th><th>From</th><th class="n">Time</th><th class="n">Active</th><th class="n">Scrolled</th><th>Clicks</th></tr></thead><tbody>` +
    visits.map((v, i) => `<tr data-i="${i}"><td>${fmt.format(v.start)}</td><td>${esc(v.vid)}</td><td>${esc(v.lang)}</td><td>${esc(`${v.ua?.dev} · ${v.ua?.os} · ${v.ua?.b}`)}</td><td>${v.vw}×${v.vh}</td><td>${esc([v.ref, v.utm].filter(Boolean).join(' · ') || 'direct')}</td><td class="n">${sec(v.dur || 0)}</td><td class="n">${sec(v.active || 0)}</td><td class="n">${Math.round(100 * (v.depth || 0))}%</td><td>${
      (v.clicks || []).filter(c => !['nav', 'lang'].includes(c.k)).map(c => `<span class="tag ${CONTACT.has(c.k) ? 'contact' : c.k === 'designer' ? 'designer' : ''}" title="${esc(c.l)} · ${c.t}s">${esc(c.k)}</span>`).join('')}</td></tr>`).join('') + '</tbody>';
  $('visits').onclick = e => {
    const tr = e.target.closest('tr[data-i]'); if (!tr) return;
    $('visits').querySelectorAll('tr.on').forEach(r => r.classList.remove('on')); tr.classList.add('on');
    const v = visits[+tr.dataset.i];
    viewer($('one'), `Visit ${esc(v.vid)} · ${fmt.format(v.start)}`, [v], v.lang, true);
    $('one').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
}

function aggregate() {
  const f = $('filter').value, pick = {
    all: () => true, contact: v => v.contact, nocontact: v => !v.contact, fine: v => v.fine, touch: v => !v.fine }[f];
  const vs = visits.filter(pick);
  viewer($('all'), `${vs.length} visits`, vs, 'en', false);
  $('filter').onchange = aggregate;
}

/* ---------- heatmap viewer: the live page at 50 % with a heat layer drawn inside it ----------
   The page is rendered at the visitor's own window size: the layout is not proportional,
   so only the same width puts every point back on the element it was recorded over. */
const clampSize = (w, h) => ({ w: Math.max(320, Math.min(2560, w || 1280)), h: Math.max(480, Math.min(1600, h || 800)) });
function commonSize(vs) {
  const n = new Map(); let best = null, bc = 0;
  for (const v of vs) { const k = v.vw + 'x' + v.vh, c = (n.get(k) || 0) + 1; n.set(k, c); if (c > bc && v.vw) { bc = c; best = v; } }
  return best ? clampSize(best.vw, best.vh) : clampSize(1440, 900);
}
function viewer(host, title, vs, lang, closable) {
  const own = vs.length === 1 ? clampSize(vs[0].vw, vs[0].vh) : commonSize(vs);
  const sizes = [[own, (vs.length === 1 ? "Visitor's window " : 'Most common window ') + own.w + '×' + own.h],
    [clampSize(1440, 900), 'Desktop 1440×900'], [clampSize(390, 844), 'Phone 390×844']];
  host.innerHTML = `<div class="viewer"><div class="bar"><b>${title}</b>
    <span class="legend">less <i></i> more · <span class="dot"></span> contact click</span>
    <span><select>${sizes.map(([, l], i) => `<option value="${i}">${l}</option>`).join('')}</select>
    ${closable ? '<button class="ghost">Close</button>' : ''}</span></div>
    <div class="frame"><iframe title="Heatmap" src="../?notrack&lang=${esc(lang || 'en')}"></iframe></div></div>`;
  const frame = host.querySelector('.frame'), iframe = host.querySelector('iframe');
  const size = ({ w, h }) => {
    Object.assign(iframe.style, { width: w + 'px', height: h + 'px' });
    Object.assign(frame.style, { width: w / 2 + 'px', height: Math.min(h / 2, 800) + 'px' });
  };
  size(own);
  host.querySelector('select').onchange = e => { size(sizes[+e.target.value][0]); iframe.src = iframe.src; };
  if (closable) host.querySelector('button').onclick = () => { host.innerHTML = ''; };
  iframe.onload = async () => {
    const doc = iframe.contentDocument;
    doc.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
    await doc.fonts.ready; await new Promise(r => setTimeout(r, 300));
    paint(doc, vs);
  };
}

let palette;
function ramp() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0);
  ['#2b59ff', '#20d0ff', '#5ef06b', '#ffe14a', '#ff3b2f'].forEach((col, i) => g.addColorStop(i / 4, col));
  x.fillStyle = g; x.fillRect(0, 0, 256, 1); return x.getImageData(0, 0, 256, 1).data;
}

function paint(doc, vs) {
  palette ||= ramp();
  const win = doc.defaultView, S = .5, R = 26;
  const boxes = {}; sectionsOf(doc).forEach((el, i) => {
    const r = el.getBoundingClientRect(); boxes[nameOf(el, i)] = { x: r.left, y: r.top + win.scrollY, w: r.width, h: r.height };
  });
  const W = doc.documentElement.clientWidth, H = doc.documentElement.scrollHeight;
  const cv = doc.createElement('canvas'); cv.width = Math.ceil(W * S); cv.height = Math.ceil(H * S);
  Object.assign(cv.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', zIndex: 40, pointerEvents: 'none', opacity: .72 });
  doc.querySelector('canvas[data-heat]')?.remove(); cv.dataset.heat = ''; doc.body.append(cv);
  const ctx = cv.getContext('2d'), at = (n, fx, fy) => { const b = boxes[n]; return b && [(b.x + fx * b.w) * S, (b.y + fy * b.h) * S]; };

  const bins = new Map();
  for (const v of vs) for (const [s, fx, fy, c] of decode(v.m || '')) {
    const n = v.secs?.[s], k = n + '|' + fx + '|' + fy; if (n) bins.set(k, (bins.get(k) || 0) + c);
  }
  const max = Math.max(1, ...bins.values()), stamp = doc.createElement('canvas');
  stamp.width = stamp.height = 2 * R;
  const sx = stamp.getContext('2d'), g = sx.createRadialGradient(R, R, 0, R, R, R);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 2 * R, 2 * R);
  for (const [k, c] of bins) {
    const [n, fx, fy] = k.split('|'), p = at(n, +fx, +fy); if (!p) continue;
    ctx.globalAlpha = .06 + .94 * Math.log1p(c) / Math.log1p(max);
    ctx.drawImage(stamp, p[0] - R, p[1] - R);
  }
  const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for (let i = 3; i < d.length; i += 4) {
    const a = d[i]; if (!a) continue; const j = a * 4;
    d[i - 3] = palette[j]; d[i - 2] = palette[j + 1]; d[i - 1] = palette[j + 2]; d[i] = Math.min(255, 60 + a);
  }
  ctx.putImageData(img, 0, 0); ctx.globalAlpha = 1;

  for (const v of vs) for (const c of v.clicks || []) {
    const p = c.s >= 0 && at(v.secs?.[c.s], c.x, c.y); if (!p) continue;
    const contact = CONTACT.has(c.k);
    ctx.beginPath(); ctx.arc(p[0], p[1], contact ? 7 : 4, 0, 7);
    ctx.fillStyle = contact ? '#962733' : c.k === 'designer' ? '#dcb076' : '#fff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = contact ? '#fff' : '#0c0a09'; ctx.stroke();
  }
}

/* ---------- ?demo: made-up visits, to try the page without Firebase ---------- */
function fake(n) {
  const secs = ['top', 'about', 'mani', 'sessions', 'more', 'club', 'strip', 'dates', 'black', 'after', 'contact', 'footer'];
  const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', r = k => Math.floor(Math.random() * k);
  return Array.from({ length: n }, (_, i) => {
    let m = '', s = 0, x = 20 + r(24), y = r(64), active = 0;
    const contact = Math.random() < .25, deep = contact ? 11 : r(12);
    while (s <= deep) {
      x = Math.max(0, Math.min(63, x + r(9) - 4)); y += r(4);
      if (y > 63) { y = 0; s++; if (s > deep) break; }
      const rest = s === 3 || s === 5 ? 1 + r(20) : r(3);
      m += B[s] + B[x] + B[y] + (rest ? '~' + B[rest] : ''); active += (1 + rest) * TICK / 1000;
    }
    const clicks = contact ? [{ t: 90, k: ['telegram', 'instagram', 'club'][r(3)], s: [3, 5, 10][r(3)], x: .3 + Math.random() * .3, y: .5 + Math.random() * .4, l: 'demo' }] : [];
    if (Math.random() < .08) clicks.push({ t: 120, k: 'designer', s: 11, x: .85, y: .5, l: 'demo' });
    return { id: 'demo' + i, vid: 'demo' + r(30), start: Date.now() - i * 3.6e6, lang: ['ru', 'uk', 'en'][r(3)], fine: Math.random() < .6,
      ua: { dev: ['desktop', 'mobile', 'tablet'][r(3)], os: 'demo', b: 'demo' }, vw: 1440, vh: 900, ref: ['', 'instagram.com', 't.me'][r(3)], utm: '',
      dur: Math.round(active * 1.4), active: Math.round(active), depth: (deep + 1) / 12, secs, m, clicks, contact: !!clicks.find(c => CONTACT.has(c.k)) };
  });
}

// Runs last: everything above must be initialised first.
if (demo) { visits = fake(60); show('demo'); }
else if (!firebaseConfig) $('nocfg').hidden = false;
else boot();
