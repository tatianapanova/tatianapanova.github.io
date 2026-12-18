// Mouse trail codec, shared by the tracker and the admin page.
// A position is stored relative to the page section under the pointer, not in pixels,
// so a trail recorded on a phone still lands on the right spot of a desktop layout.
// One sample = 3 characters: section index, x and y inside that section, each 0–63 in base64url.
// A sample repeated n more times (pointer resting, 1 ≤ n ≤ 63) is written as "~" + one char.
// Samples are taken every TICK ms, so a resting pointer costs 2 characters per 12.6 s.
export const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const TICK = 200;
const q = f => B64[Math.max(0, Math.min(63, Math.floor(f * 64)))];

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
  constructor() { this.done = ''; this.last = ''; this.run = 0; }
  push(p) {
    const code = B64[p.s] + q(p.fx) + q(p.fy);
    if (code === this.last && this.run < 63) { this.run++; return; }
    this.done += this.tail(); this.last = code; this.run = 0;
  }
  tail() { return this.last + (this.run ? '~' + B64[this.run] : ''); }
  toString() { return this.done + this.tail(); }
}

/** Decodes a trail into [section, x 0–1, y 0–1, count] with x and y at cell centres. */
export function decode(m) {
  const out = [];
  for (let i = 0; i < m.length;) {
    if (m[i] === '~') { out[out.length - 1][3] += B64.indexOf(m[i + 1]); i += 2; continue; }
    out.push([B64.indexOf(m[i]), (B64.indexOf(m[i + 1]) + .5) / 64, (B64.indexOf(m[i + 2]) + .5) / 64, 1]);
    i += 3;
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
