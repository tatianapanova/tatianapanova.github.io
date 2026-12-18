// Usage statistics, only after the visitor accepts. No IP address, no fingerprint, no name:
// a random visitor id in localStorage, general browser info, the mouse trail and clicks.
import { firebaseConfig, SDK } from './firebase-config.js';
import { TICK, Trail, sectionsOf, nameOf, locate, kindOf, CONTACT } from './codec.js';

const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

const TEXT = {
  ru: ['Сайт собирает статистику посещений: движение мыши, клики и тип браузера. Без имён и IP-адресов.', 'Принять', 'Отказаться', 'Подробнее'],
  uk: ['Сайт збирає статистику відвідувань: рух миші, кліки й тип браузера. Без імен та IP-адрес.', 'Прийняти', 'Відмовитися', 'Докладніше'],
  en: ['This site collects visit statistics: mouse movement, clicks and browser type. No names or IP addresses.', 'Accept', 'Decline', 'Details'],
};
function banner() {
  const el = document.createElement('div');
  el.id = 'consent'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Statistics');
  const fill = () => {
    const [p, yes, no, more] = TEXT[document.documentElement.lang] || TEXT.en;
    el.innerHTML = `<p>${p} <a href="privacy.html">${more}</a></p><button data-c="no">${no}</button><button data-c="yes">${yes}</button>`;
  };
  fill();
  document.querySelectorAll('#lang button').forEach(b => b.addEventListener('click', fill));
  el.addEventListener('click', e => {
    const c = e.target.dataset?.c; if (!c) return;
    store.set('tp-consent', c); el.remove();
    if (c === 'yes') start();
  });
  document.body.append(el);
}

function rid(n) {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(n))].map(b => a[b % a.length]).join('');
}
function browser() {
  const ua = navigator.userAgent, ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const b = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const os = /iPhone|iPad|iPod/.test(ua) || ipad ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows'
    : /Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const dev = ipad || /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone/.test(ua) ? 'mobile' : 'desktop';
  return { b, os, dev };
}

async function start() {
  const [{ initializeApp }, { getFirestore, doc, setDoc, serverTimestamp }] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
  const db = getFirestore(initializeApp(firebaseConfig));
  let vid = store.get('tp-vid'); if (!vid) store.set('tp-vid', vid = rid(10));
  const ref = doc(db, 'visits', rid(20));

  const secs = sectionsOf(document), fine = matchMedia('(pointer:fine)').matches;
  const q = new URLSearchParams(location.search);
  const base = {
    v: 1, vid, start: Date.now(), ua: browser(), fine,
    vw: innerWidth, vh: innerHeight, sw: screen.width, sh: screen.height, dpr: devicePixelRatio,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    ref: document.referrer ? new URL(document.referrer).hostname : '',
    utm: [q.get('utm_source'), q.get('utm_medium'), q.get('utm_campaign')].filter(Boolean).join(' / '),
    secs: secs.map(nameOf),
  };
  const trail = new Trail(), clicks = [];
  let px = -1, py = -1, lastInput = Date.now(), samples = 0, depth = 0, dirty = true;

  const input = () => { lastInput = Date.now(); };
  addEventListener('mousemove', e => { px = e.clientX; py = e.clientY; input(); }, { passive: true });
  for (const t of ['scroll', 'keydown', 'touchstart', 'wheel']) addEventListener(t, input, { passive: true });

  // Pointer devices: where the pointer rests. Touch devices: what sits in the middle of the screen.
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastInput > 60000) return;
    const p = fine ? (px < 0 ? null : locate(secs, px, py)) : locate(secs, innerWidth / 2, innerHeight / 2);
    depth = Math.max(depth, Math.min(1, (scrollY + innerHeight) / document.documentElement.scrollHeight));
    if (p) { trail.push(p); samples++; dirty = true; }
  }, TICK);

  addEventListener('click', e => {
    const el = e.target.closest('a,button'), p = locate(secs, e.clientX, e.clientY);
    if (clicks.length >= 300) return;
    const k = kindOf(el);
    clicks.push({ t: Math.round((Date.now() - base.start) / 1000), k, s: p ? p.s : -1,
      x: p ? +p.fx.toFixed(3) : 0, y: p ? +p.fy.toFixed(3) : 0, l: (el?.textContent || '').trim().slice(0, 40) });
    dirty = true;
    if (CONTACT.has(k) || k === 'designer') flush();
  }, true);

  function flush() {
    if (!dirty) return; dirty = false;
    const m = trail.toString(); if (m.length > 380000) return;
    setDoc(ref, { ...base, lang: document.documentElement.lang, dur: Math.round((Date.now() - base.start) / 1000),
      active: Math.round(samples * TICK / 1000), depth: +depth.toFixed(2), m, clicks,
      contact: clicks.some(c => CONTACT.has(c.k)), ts: serverTimestamp() }).catch(() => {});
  }
  setInterval(flush, 10000);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('pagehide', flush);
  flush();
}

// Runs last: everything above must be initialised first.
const off = !firebaseConfig || window.top !== window || new URLSearchParams(location.search).has('notrack');
if (!off) {
  const c = store.get('tp-consent');
  if (c === 'yes') start(); else if (c !== 'no') banner();
}
