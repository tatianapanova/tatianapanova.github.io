// Mouse trail codec, shared by the tracker and the admin page.
// A position is stored relative to the page section under the pointer, not in pixels,
// so a trail recorded on a phone still lands on the right spot of a desktop layout.
// Format 2 (trail starts with "2:"): one sample = 5 characters in base64url: section index (1 char),
// then x and y inside that section as 0–4095 (2 chars each), i.e. finer than a pixel on any screen.
// Format 1 (older visits, no prefix): 3 characters, x and y as 0–63.
// A sample repeated n more times (pointer resting, 1 ≤ n ≤ 63) is written as "~" + one char.
// Samples are taken every TICK ms, so a resting pointer costs 2 characters per 12.6 s.
export const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const TICK = 200;
const q2 = f => { const n = Math.max(0, Math.min(4095, Math.floor(f * 4096))); return B64[n >> 6] + B64[n & 63]; };

export const sectionsOf = doc => [...doc.querySelectorAll('main > section, main > .strip, footer')];
export const nameOf = (el, i) => el.id || el.classList[0] || el.tagName.toLowerCase() + i;

/** Section index and fractions for a point in viewport coordinates, or null. */
export function locate(secs, cx, cy) {
  for (let i = 0; i < secs.length; i++) {
    const r = secs[i].getBoundingClientRect();
    if (cy >= r.top && cy < r.bottom && r.height > 0)
      return { s: i, fx: (cx - r.left) / r.width, fy: (cy - r.top) / r.height };
  }
  return null;
}

export class Trail {
  constructor() { this.done = '2:'; this.last = ''; this.run = 0; }
  push(p) {
    const code = B64[p.s] + q2(p.fx) + q2(p.fy);
    if (code === this.last && this.run < 63) { this.run++; return; }
    this.done += this.tail(); this.last = code; this.run = 0;
  }
  tail() { return this.last + (this.run ? '~' + B64[this.run] : ''); }
  toString() { return this.done + this.tail(); }
}

/** Decodes a trail into [section, x 0–1, y 0–1, count] with x and y at cell centres. */
export function decode(m) {
  const out = [], v2 = m.startsWith('2:'), n = c => B64.indexOf(c);
  for (let i = v2 ? 2 : 0; i < m.length;) {
    if (m[i] === '~') { out[out.length - 1][3] += n(m[i + 1]); i += 2; continue; }
    if (v2) { out.push([n(m[i]), ((n(m[i + 1]) << 6 | n(m[i + 2])) + .5) / 4096, ((n(m[i + 3]) << 6 | n(m[i + 4])) + .5) / 4096, 1]); i += 5; }
    else { out.push([n(m[i]), (n(m[i + 1]) + .5) / 64, (n(m[i + 2]) + .5) / 64, 1]); i += 3; }
  }
  return out;
}

/** What a click was on: contact kinds are what the admin page counts as a conversion. */
export function kindOf(el) {
  if (!el) return 'none';
  const h = el.getAttribute('href') || '';
  if (h.startsWith('mailto:')) return 'designer';
  if (h.includes('RestartClub')) return 'club';
  if (h.includes('t.me/')) return 'telegram';
  if (h.includes('instagram.com/tatiii')) return 'instagram';
  if (h.includes('instagram.com')) return 'wc-instagram';
  if (h.startsWith('#')) return 'nav';
  if (el.closest('#lang')) return 'lang';
  return el.tagName === 'A' ? 'link' : 'button';
}
export const CONTACT = new Set(['telegram', 'instagram', 'club']);
