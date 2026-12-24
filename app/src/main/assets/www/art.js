/* آیکن‌های برداری دست‌ساز و صداهای تولیدشده با WebAudio */
'use strict';
const ink = '#33231a';
function svg(body, vb = '0 0 64 64') {
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><g stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const flower = (cx, cy, r, c, n, core) =>
  many(n, i => { const a = i / n * Math.PI * 2; return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${r * .8}" fill="${c}"/>`; }) +
  `<circle cx="${cx}" cy="${cy}" r="${r * .6}" fill="${core}"/>`;
const leaf = (x, y, rot, c = '#5f8a4a') =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C6-10 18-10 24 0C18 10 6 10 0 0Z" fill="${c}"/><path d="M2 0H18" fill="none" stroke-width="1.2"/></g>`;

const ICONS = {
  mint: svg(`<path d="M32 60V14" fill="none"/>${leaf(32, 46, -160)}${leaf(32, 46, -20)}${leaf(32, 30, -155, '#6fa05a')}${leaf(32, 30, -25, '#6fa05a')}${leaf(32, 18, -90, '#83b56b')}`),
  saffron: svg(`<path d="M32 62C30 48 33 40 32 34" fill="none"/><path d="M32 36C8 34 12 10 20 10C28 14 32 24 32 36Z" fill="#8f6bb3"/><path d="M32 36C56 34 52 10 44 10C36 14 32 24 32 36Z" fill="#8f6bb3"/><path d="M32 36C22 24 24 8 32 4C40 8 42 24 32 36Z" fill="#a882c9"/><path d="M32 30Q28 18 22 16M32 30Q33 16 32 12M32 30Q37 20 44 17" fill="none" stroke="#c0392b" stroke-width="3.5"/>`),
  thistle: svg(`<path d="M32 62V38" fill="none"/>${leaf(32, 52, -150)}${leaf(32, 48, -30)}<path d="M18 26L8 18L20 20L16 6L27 16L32 3L37 16L48 6L44 20L56 18L46 26Z" fill="#9a5fa8"/><ellipse cx="32" cy="31" rx="14" ry="11" fill="#7d9460"/><path d="M22 27L42 37M42 27L22 37" fill="none" stroke-width="1.2"/>`),
  mushroom: svg(`<path d="M24 34Q22 56 20 60H42Q38 50 38 34Z" fill="#e8d9b5"/><path d="M6 34C8 4 56 4 58 34Q32 42 6 34Z" fill="#a4553a"/><circle cx="22" cy="20" r="4" fill="#efe2c2"/><circle cx="38" cy="15" r="3" fill="#efe2c2"/><circle cx="46" cy="27" r="4" fill="#efe2c2"/>`),
  rose: svg(`<path d="M32 62Q28 50 32 38" fill="none"/>${leaf(31, 52, -150)}${leaf(31, 48, -20)}${flower(32, 24, 11, '#d96b86', 6, '#f0b23c')}`),
  borage: svg(`<path d="M32 62Q36 46 30 34" fill="none"/>${leaf(34, 52, -30)}<path d="M30 4L36 19L53 17L42 29L51 43L35 39L26 53L23 37L6 35L21 27L14 12L28 19Z" fill="#4f6fc4"/><circle cx="30" cy="29" r="5" fill="#2d2350"/>`),
  valerian: svg(`<path d="M32 62V30M32 40L18 24M32 38L46 22" fill="none"/>${leaf(32, 56, -155)}${leaf(32, 52, -25)}${flower(18, 22, 5, '#e7c9e0', 5, '#b77ab0')}${flower(46, 20, 5, '#e7c9e0', 5, '#b77ab0')}${flower(32, 18, 7, '#f1dcea', 6, '#b77ab0')}`),
  anar: svg(`<path d="M24 14L20 3L28 9L32 2L36 9L44 3L40 14Z" fill="#a8362a"/><circle cx="32" cy="36" r="23" fill="#b93a32"/><path d="M28 24Q46 28 44 50Q28 50 22 38Z" fill="#f2d7b0"/>${many(8, i => `<circle cx="${29 + (i % 3) * 5.5}" cy="${31 + Math.floor(i / 3) * 6.5}" r="2.8" fill="#d7263d" stroke-width="1"/>`)}`),
  crystal: svg(`<path d="M24 58L14 28L24 6L36 24L34 58Z" fill="#b9e3e6"/><path d="M34 58L36 30L48 18L56 34L46 58Z" fill="#8fcdd6"/><path d="M8 58L6 40L14 34L22 58Z" fill="#d7f0f0"/><path d="M24 6L24 40M48 18L45 44" fill="none" stroke-width="1.2"/><path d="M4 58H60" fill="none"/>`),
  feather: svg(`<path d="M54 6C24 6 10 28 14 52C38 50 58 34 54 6Z" fill="#e08a2e"/><path d="M50 12C32 18 22 30 19 44C34 40 48 30 50 12Z" fill="#f4c04a"/><path d="M6 62Q24 36 50 12" fill="none" stroke-width="3"/><circle cx="40" cy="22" r="6" fill="#1f8a8a"/><circle cx="40" cy="22" r="2.5" fill="#17306b"/>`),
};

/* ماده‌های کمیاب: شکل از جنس، رنگ از حال، ستاره از کمیابی */
const RARE_ART = {
  root: c => `<path d="M30 14C16 20 20 34 28 40Q22 50 12 58M30 40Q32 52 30 62M34 38Q46 46 52 58M34 14C50 20 46 32 34 40H28" fill="none" stroke-width="7"/><path d="M30 14C16 20 20 34 28 40Q22 50 12 58M30 40Q32 52 30 62M34 38Q46 46 52 58" fill="none" stroke="${c}" stroke-width="3.5"/><path d="M22 14H42L40 38H26Z" fill="${c}"/><path d="M32 14Q26 6 18 4M32 14V2M32 14Q38 6 46 4" fill="none" stroke="#4f7a3a" stroke-width="4"/>`,
  leaf: c => `<path d="M32 62V40" fill="none"/><path d="M32 48C6 44 8 16 32 4C56 16 58 44 32 48Z" fill="${c}"/><path d="M32 48V12M32 40L18 30M32 40L46 30M32 28L22 20M32 28L42 20" fill="none" stroke-width="1.3"/>`,
  flower: c => `<path d="M32 62V38" fill="none"/>${leaf(32, 54, -25)}${flower(32, 24, 13, c, 7, '#f0c94a')}`,
  seed: c => many(6, i => `<ellipse cx="${18 + (i % 3) * 14}" cy="${24 + Math.floor(i / 3) * 20 + i % 2 * 4}" rx="6" ry="10" fill="${c}" transform="rotate(${i * 34} ${18 + (i % 3) * 14} ${24 + Math.floor(i / 3) * 20})"/>`),
  berry: c => `<path d="M32 6Q30 20 20 30M32 6Q36 20 44 28M32 6V40" fill="none"/>${leaf(32, 8, -20)}<circle cx="19" cy="36" r="10" fill="${c}"/><circle cx="46" cy="35" r="10" fill="${c}"/><circle cx="32" cy="48" r="11" fill="${c}"/>`,
  drop: c => `<path d="M32 4C40 22 52 30 52 44C52 56 42 62 32 62C22 62 12 56 12 44C12 30 24 22 32 4Z" fill="${c}"/><path d="M20 44Q20 34 28 28" fill="none" stroke="#fff" stroke-width="3"/>`,
  gem: c => `<path d="M16 10H48L60 26L32 60L4 26Z" fill="${c}"/><path d="M4 26H60M16 10L24 26L32 60L40 26L48 10M24 26L32 10L40 26" fill="none" stroke-width="1.4"/><path d="M12 24L18 13" stroke="#fff" fill="none"/>`,
  plume: c => `<path d="M54 6C24 6 10 28 14 52C38 50 58 34 54 6Z" fill="${c}"/><path d="M6 62Q24 36 50 12M20 44L34 44M26 34L42 32M34 24L48 20" fill="none"/>`,
  horn: c => `<path d="M10 56C8 30 24 8 54 6C42 18 38 30 34 54Q22 62 10 56Z" fill="${c}"/><path d="M12 44Q24 50 36 42M16 32Q28 38 39 30M24 20Q32 26 44 18" fill="none" stroke-width="1.6"/>`,
  shell: c => `<path d="M32 58C10 54 2 30 10 16Q32 0 54 16C62 30 54 54 32 58Z" fill="${c}"/><path d="M32 58V9M32 58L18 12M32 58L46 12M32 58L8 26M32 58L56 26" fill="none" stroke-width="1.4"/>`,
  powder: c => `<path d="M6 54Q20 48 32 20Q44 48 58 54Q32 62 6 54Z" fill="${c}"/><path d="M22 46h.1M30 38h.1M38 48h.1M32 52h.1M46 53h.1M18 54h.1" stroke-width="3.4"/>`,
  cap: c => `<path d="M24 34Q22 56 20 60H44Q40 50 40 34Z" fill="#e8d9b5"/><path d="M6 36C8 4 56 4 58 36Q32 44 6 36Z" fill="${c}"/><circle cx="24" cy="22" r="4" fill="#fff6"/><circle cx="42" cy="26" r="3" fill="#fff6"/>`,
  web: c => `<path d="M32 4V60M8 18L56 46M56 18L8 46" fill="none" stroke-width="1.8"/>${[9, 17, 25].map(r => `<path d="M${[0, 1, 2, 3, 4, 5].map(i => { const a = (i * 60 - 90) * Math.PI / 180; return `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z" fill="none" stroke="${c}" stroke-width="3"/>`).join('')}`,
};
const rareIcons = new Map();
function icon(id) {
  const g = L.ing(id);
  if (g.rare === undefined) return ICONS[g.dried || id];
  const key = g.shape + g.color + g.rarity;
  if (!rareIcons.has(key)) rareIcons.set(key, svg(RARE_ART[g.shape](g.color) + many(g.rarity, i => `<path transform="translate(${8 + i * 11} 56) scale(.55)" d="M0-9L3-3L9-3L4 2L6 9L0 5L-6 9L-4 2L-9-3L-3-3Z" fill="#ffd24a" stroke-width="3"/>`)));
  return rareIcons.get(key);
}

function bottle(effects) {
  const cols = effects.length ? effects.map(e => L.info(e.id).color) : ['#9ec5d1'];
  const h = 34 / cols.length;
  const id = 'c' + Math.random().toString(36).slice(2, 8);
  const shape = 'M26 8H38V22C50 26 56 34 56 44C56 55 46 62 32 62C18 62 8 55 8 44C8 34 14 26 26 22Z';
  return svg(`<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#e6efe8"/>` +
    `<g clip-path="url(#${id})" stroke="none">${cols.map((c, i) => `<rect x="0" y="${28 + i * h}" width="64" height="${h + 1}" fill="${c}"/>`).join('')}</g>` +
    `<path d="${shape}" fill="none"/><rect x="24" y="2" width="16" height="8" rx="2" fill="#9b6b3f"/><path d="M16 40Q18 31 25 28" fill="none" stroke="#fff"/>`);
}

const Sound = {
  on: true, ctx: null,
  play(type) {
    if (!this.on) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx; if (c.state === 'suspended') c.resume();
      const tone = (f, at, len, wave = 'sine', vol = .12, to) => {
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
        o.type = wave; o.frequency.setValueAtTime(f, t);
        if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len);
      };
      if (type === 'tap') tone(520, 0, .07, 'triangle');
      if (type === 'grind') tone(90 + Math.random() * 50, 0, .09, 'sawtooth', .07);
      if (type === 'bubble') tone(220 + Math.random() * 260, 0, .12, 'sine', .09, 700);
      if (type === 'drip') tone(1150 + Math.random() * 500, 0, .1, 'sine', .05, 480);
      if (type === 'coin') { tone(990, 0, .15, 'square', .06); tone(1320, .08, .3, 'square', .06); }
      if (type === 'magic') [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .09, .4, 'triangle'));
      if (type === 'bad') tone(220, 0, .45, 'sawtooth', .09, 80);
      if (type === 'fire') tone(120, 0, .5, 'sawtooth', .08, 420);
    } catch (e) { /* دستگاه بدون صدا */ }
  },
};
