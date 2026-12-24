/* قوانین بازی «عطارخانه‌ی سیمرغ» — بدون وابستگی به DOM تا با Node قابل آزمایش باشد. */
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' ? require('./rare.js') : root.R;

  // مسیر هر ماده: فهرست بردارهای کوچک روی نقشه (x به شرق، y به جنوب)
  const INGREDIENTS = {
    mint:     { name: 'نعنا',          price: 4,  rep: 0,  garden: 5, seg: [[0,-.6],[0,-.6],[0,-.6],[0,-.6]] },
    saffron:  { name: 'زعفران',        price: 6,  rep: 0,  garden: 4, seg: [[.6,.2],[.6,-.2],[.6,.2],[.6,-.2]] },
    thistle:  { name: 'خارشتر',        price: 4,  rep: 0,  garden: 5, seg: [[-.5,-.35],[-.5,.35],[-.5,-.35],[-.5,.35]] },
    mushroom: { name: 'قارچ کوهی',     price: 5,  rep: 0,  garden: 4, seg: [[0,.6],[0,.6],[0,.6],[0,.6]] },
    rose:     { name: 'گل محمدی',      price: 7,  rep: 0,  garden: 3, seg: [[-.15,-.6],[-.3,-.5],[-.5,-.35],[-.6,-.1]] },
    borage:   { name: 'گل گاوزبان',    price: 7,  rep: 3,  garden: 3, seg: [[.6,-.1],[.5,-.35],[.35,-.5],[.1,-.6]] },
    valerian: { name: 'سنبل‌الطیب',    price: 8,  rep: 3,  garden: 2, seg: [[-.1,.6],[-.3,.5],[-.5,.35],[-.6,.1]] },
    anar:     { name: 'دانه‌ی انار',   price: 8,  rep: 5,  garden: 2, seg: [[.1,.6],[.3,.5],[.5,.35],[.6,.1]] },
    crystal:  { name: 'بلور کویر',     price: 16, rep: 8,  garden: 0, seg: [[1,0],[1,0],[1,0],[1,0]] },
    feather:  { name: 'پر سیمرغ',      price: 30, rep: 15, garden: 0, seg: [[-.9,-.5],[-.9,-.5],[-.9,-.5],[-.9,-.5]] },
  };

  const EFFECTS = {
    heal:   { name: 'شفا',       glyph: '✚', color: '#c0392b', x: .5,   y: -3.0, price: 18 },
    frost:  { name: 'خنکی',      glyph: '❄', color: '#3b8fc2', x: -3.2, y: -.3,  price: 20 },
    sleep:  { name: 'خواب',      glyph: '☾', color: '#5b4b8a', x: -.6,  y: 3.4,  price: 20 },
    fire:   { name: 'گرما',      glyph: '♨', color: '#d35400', x: 3.6,  y: .4,   price: 22 },
    love:   { name: 'مهر',       glyph: '♥', color: '#c2437a', x: -3.6, y: -3.4, price: 34 },
    light:  { name: 'روشنایی',   glyph: '☀', color: '#d4a017', x: 3.8,  y: -3.7, price: 36 },
    power:  { name: 'زور',       glyph: '⚒', color: '#7a4a21', x: 4.0,  y: 3.9,  price: 38 },
    calm:   { name: 'آرامش',     glyph: '❀', color: '#3f8f6b', x: -4.4, y: 3.4,  price: 40 },
    speed:  { name: 'چابکی',     glyph: '➶', color: '#148f8f', x: 7.2,  y: -.8,  price: 60 },
    wisdom: { name: 'خرد',       glyph: '✵', color: '#2c3e8f', x: -6.8, y: -4.6, price: 85 },
  };

  // گونه‌ی خشک هر گیاه: مسیر ۶۰٪ بلندتر
  for (const id of Object.keys(INGREDIENTS)) {
    const g = INGREDIENTS[id];
    INGREDIENTS['dry_' + id] = { name: g.name + ' خشک', price: g.price * 2, rep: g.rep, garden: 0, dried: id, seg: g.seg.map(([x, y]) => [x * 1.6, y * 1.6]) };
  }

  /* هر ماده‌ای: ده گیاه پایه، خشک‌ها و ۳۰٬۰۰۰ ماده‌ی کمیاب */
  const ing = id => INGREDIENTS[id] || R.rare(id);

  // لکه‌های زهرآگین: عبور از آن‌ها معجون را خراب می‌کند
  const HAZARDS = [
    [2.3,-1.9,.7],[-2.0,-2.0,.65],[2.0,2.1,.75],[-2.5,1.8,.7],
    [5.5,1.7,.9],[5.4,-2.4,.85],[-5.2,.4,1.0],[1.6,5.0,.9],[-1.8,-4.9,.9],
    [2.0,-5.6,.8],[-6.4,-2.2,.8],
  ];

  // گرداب‌ها: با دَمیدنِ پیوسته معجون را می‌بلعند و جای دیگری بیرون می‌دهند
  const VORTEXES = [
    { x: 0, y: -5.2, r: .9, to: [6.0, -3.9] },
    { x: -5.6, y: 2.0, r: .9, to: [-6.2, -5.6] },
    { x: 3.2, y: 6.0, r: .9, to: [8.0, 2.6] },
  ];

  // نمک‌های کیمیا که با قرع و انبیق از گیاهان گرفته می‌شوند
  const SALTS = {
    sun:   { name: 'نمک آفتاب', desc: 'مسیر را یک گام ساعت‌گرد می‌چرخاند', cost: { saffron: 3 }, color: '#e8a02c' },
    moon:  { name: 'نمک مهتاب', desc: 'مسیر را یک گام پادساعت‌گرد می‌چرخاند', cost: { thistle: 3 }, color: '#8fa6d8' },
    stone: { name: 'نمک سنگ',   desc: 'روی مسیر می‌جهد، بی‌آسیب از زهر', cost: { mushroom: 3 }, color: '#8d8177' },
    mirror:{ name: 'نمک آینه',  desc: 'مسیر را چپ و راست وارونه می‌کند', cost: { mint: 2, mushroom: 2 }, color: '#cfd8e0' },
    long:  { name: 'نمک کشش',   desc: 'مسیر باقی‌مانده را ۴۰٪ بلندتر می‌کند', cost: { thistle: 2, saffron: 2 }, color: '#d98a9e' },
    nabat: { name: 'نبات',      desc: 'سلامت معجون را ترمیم می‌کند', cost: { rose: 2, mint: 1 }, color: '#f4d35e' },
  };
  const TURN = Math.PI / 8, LEAP = 1.5;
  const CHUNK = 5, WILD = 9;   // فراتر از شعاع WILD نقشه‌ی بی‌انتها تولید می‌شود

  function hash(...n) {
    let h = 2166136261;
    for (const v of n) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); }
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  }

  /* سرزمین‌های یک تکه از نقشه‌ی بی‌انتها؛ با بذر یکسان همیشه یکسان است */
  const cache = new Map();
  function chunk(seed, cx, cy) {
    const key = seed + ':' + cx + ':' + cy;
    let c = cache.get(key);
    if (c) return c;
    c = { hazards: [], vortexes: [], essences: [] };
    const h = i => hash(seed, cx, cy, i);
    const at = i => [(cx + .15 + .7 * h(i)) * CHUNK, (cy + .15 + .7 * h(i + 1)) * CHUNK];
    const far = p => Math.hypot(p[0], p[1]) > WILD;
    const clear = (p, gap) => c.hazards.every(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) > r + gap);
    for (let i = 0; i < 2; i++) { const p = at(10 + i * 3); if (far(p) && h(12 + i * 3) < .65) c.hazards.push([p[0], p[1], .5 + h(30 + i) * .5]); }
    const e = at(40);
    if (far(e) && h(42) < .4 && clear(e, .4)) {
      const ids = Object.keys(EFFECTS), d = Math.hypot(e[0], e[1]);
      c.essences.push({ id: ids[Math.floor(h(43) * ids.length)], x: e[0], y: e[1], pure: +(1 + d / 18).toFixed(2) });
    }
    const v = at(50);
    if (far(v) && h(52) < .12 && clear(v, .9)) {
      const a = h(53) * Math.PI * 2, d = 5 + h(54) * 6;
      c.vortexes.push({ x: v[0], y: v[1], r: .9, to: [v[0] + Math.cos(a) * d, v[1] + Math.sin(a) * d] });
    }
    if (cache.size > 4000) cache.clear();
    cache.set(key, c);
    return c;
  }

  /* map = { seed?, effects?: [شناسه‌ها], vortex: bool } */
  const FULL = { vortex: true };
  function features(map, x, y, rx = 1.5, ry = 1.5) {
    const allow = map.effects;
    const out = {
      hazards: HAZARDS.slice(),
      vortexes: map.vortex ? VORTEXES.slice() : [],
      effects: Object.keys(EFFECTS).filter(id => !allow || allow.includes(id))
        .map(id => ({ id, x: EFFECTS[id].x, y: EFFECTS[id].y, pure: 1 })),
    };
    if (map.seed === undefined) return out;
    for (let cx = Math.floor((x - rx) / CHUNK); cx <= Math.floor((x + rx) / CHUNK); cx++)
      for (let cy = Math.floor((y - ry) / CHUNK); cy <= Math.floor((y + ry) / CHUNK); cy++) {
        const c = chunk(map.seed, cx, cy);
        out.hazards.push(...c.hazards); out.effects.push(...c.essences);
        if (map.vortex) out.vortexes.push(...c.vortexes);
      }
    return out;
  }

  const BASE_GRIND = 0.5;   // بدون کوبیدن فقط نیمی از مسیر طی می‌شود
  const TIER = [[3, .28], [2, .6], [1, 1.0]];
  const MAX_EFFECTS = 3;

  function newBrew() {
    return { x: 0, y: 0, path: [], hp: 1, effects: [], used: {} };
  }

  /* نقاط مسیر یک ماده نسبت به مبدأ، تا کسر f از طول کل */
  function ingredientPoints(id, f) {
    const seg = ing(id).seg;
    const n = seg.length * Math.max(0, Math.min(1, f));
    const pts = [];
    let x = 0, y = 0;
    for (let i = 0; i < seg.length && i < n - 1e-9; i++) {
      const k = Math.min(1, n - i);
      x += seg[i][0] * k; y += seg[i][1] * k;
      pts.push([x, y]);
    }
    return pts;
  }

  function pathEnd(b) {
    return b.path.length ? b.path[b.path.length - 1] : [b.x, b.y];
  }

  const POINT = { ghost: 1, heal: 2 };   // نشانِ سوم هر نقطه: بی‌آسیب از زهر / ترمیم‌کننده
  /* مسیری که ماده از سر مسیر کنونی می‌سازد، با خاصیت ماده و نفرین. opt = { moon: ۰..۷, mirror, map } */
  function placed(b, id, grind, opt = {}) {
    const g = ing(id), [ex, ey] = pathEnd(b), mark = POINT[g.trait];
    const turn = g.trait === 'moon' ? (opt.moon || 0) * Math.PI / 4 : 0, c = Math.cos(turn), s = Math.sin(turn);
    const k = g.trait === 'swell' ? 1 + .12 * Math.min(8, Object.values(b.used).reduce((x, y) => x + y, 0)) : 1;
    const pts = ingredientPoints(id, BASE_GRIND + (1 - BASE_GRIND) * grind).map(([x, y]) => {
      const p = [ex + (x * c - y * s) * k * (opt.mirror ? -1 : 1), ey + (x * s + y * c) * k];
      if (mark) p.push(mark);
      return p;
    });
    if (g.trait === 'magnet') {
      const [x, y] = pts[pts.length - 1];
      const near = features(opt.map || FULL, x, y, 3, 3).effects.map(e => ({ e, d: Math.hypot(e.x - x, e.y - y) })).filter(o => o.d < 3 && o.d > .01).sort((p, q) => p.d - q.d)[0];
      if (near) { const m = Math.min(1, .9 / near.d); pts.push([x + (near.e.x - x) * m, y + (near.e.y - y) * m]); }
    }
    return pts;
  }

  function addIngredient(b, id, grind, opt) {
    b.path.push(...placed(b, id, grind, opt));
    b.used[id] = (b.used[id] || 0) + 1;
  }

  function hazardAt(x, y, map = FULL) {
    return features(map, x, y).hazards.some(([hx, hy, r]) => Math.hypot(x - hx, y - hy) < r);
  }

  function damage(b, dist, map) {
    if (hazardAt(b.x, b.y, map)) b.hp = Math.max(0, b.hp - dist * .7 * (map.ward || 1));
  }

  /* هم‌زدن: معجون به اندازه‌ی dist روی مسیر جلو می‌رود */
  function stir(b, dist, map = FULL, safe = false) {
    let moved = 0;
    while (dist > 1e-9 && b.path.length && b.hp > 0) {
      const [tx, ty, mark] = b.path[0];
      const d = Math.hypot(tx - b.x, ty - b.y);
      const s = Math.min(dist, .05, d);
      if (d > 1e-9) { b.x += (tx - b.x) / d * s; b.y += (ty - b.y) / d * s; }
      if (d - s < 1e-6) b.path.shift();
      dist -= s; moved += s;
      if (mark === 2) b.hp = Math.min(1, b.hp + s * .15);
      if (!safe && mark !== 1) damage(b, s, map);
    }
    return moved;
  }

  /* جابه‌جایی معجون همراه با مسیرش */
  function shift(b, dx, dy) {
    b.x += dx; b.y += dy;
    for (const p of b.path) { p[0] += dx; p[1] += dy; }
  }

  /* آب: معجون مستقیم به سوی مرکز برمی‌گردد */
  function water(b, dist, map = FULL) {
    let moved = 0;
    while (dist > 1e-9 && b.hp > 0) {
      const d = Math.hypot(b.x, b.y);
      if (d < 1e-6) break;
      const s = Math.min(dist, .05, d);
      shift(b, -b.x / d * s, -b.y / d * s);
      dist -= s; moved += s;
      damage(b, s, map);
    }
    return moved;
  }

  function vortexAt(b, map = FULL) {
    return features(map, b.x, b.y).vortexes.find(v => Math.hypot(b.x - v.x, b.y - v.y) < v.r) || null;
  }

  /* چرخیدن در گرداب؛ با رسیدن به مرکز 'warp' برمی‌گرداند */
  function swirl(b, dt, map = FULL) {
    const v = vortexAt(b, map);
    if (!v || b.hp <= 0) return null;
    const dx = b.x - v.x, dy = b.y - v.y;
    const r = Math.hypot(dx, dy) - dt * .45;
    if (r <= .06) {
      shift(b, v.to[0] - b.x, v.to[1] - b.y);
      return 'warp';
    }
    const a = Math.atan2(dy, dx) + dt * 3.2;
    shift(b, v.x + Math.cos(a) * r - b.x, v.y + Math.sin(a) * r - b.y);
    return 'spin';
  }

  function rotate(b, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const p of b.path) {
      const x = p[0] - b.x, y = p[1] - b.y;
      p[0] = b.x + x * c - y * s; p[1] = b.y + x * s + y * c;
    }
  }

  /* کاربرد نمک؛ اگر بی‌فایده باشد false (تا هدر نرود) */
  function useSalt(b, id, map = FULL) {
    if (id === 'nabat') { if (b.hp >= 1) return false; b.hp = Math.min(1, b.hp + .4); return true; }
    if (!b.path.length) return false;
    if (id === 'sun') rotate(b, TURN);
    else if (id === 'moon') rotate(b, -TURN);
    else if (id === 'mirror') for (const p of b.path) p[0] = 2 * b.x - p[0];
    else if (id === 'long') for (const p of b.path) { p[0] = b.x + (p[0] - b.x) * 1.4; p[1] = b.y + (p[1] - b.y) * 1.4; }
    else stir(b, LEAP, map, true);
    return true;
  }

  /* اثری که اکنون زیر شیشه است، با درجه‌ی آن */
  function touching(b, map = FULL) {
    let best = null;
    for (const e of features(map, b.x, b.y).effects) {
      const d = Math.hypot(b.x - e.x, b.y - e.y);
      const t = TIER.find(([, r]) => d <= r);
      if (t && (!best || d < best.d)) best = { id: e.id, tier: t[0], pure: e.pure, d };
    }
    return best;
  }

  /* دَمیدن: اثر را در معجون می‌نشاند */
  function imbue(b, map = FULL) {
    const t = touching(b, map);
    if (!t || b.hp <= 0) return null;
    const old = b.effects.find(e => e.id === t.id);
    if (old) {
      const pure = old.pure || 1;
      if (t.tier < old.tier || (t.tier === old.tier && t.pure <= pure)) return null;
      old.tier = t.tier; old.pure = Math.max(pure, t.pure);
      return t;
    }
    if (b.effects.length >= MAX_EFFECTS) return null;
    b.effects.push({ id: t.id, tier: t.tier, pure: t.pure });
    return t;
  }

  const TIER_MULT = [0, 1, 1.5, 2.2];
  function potionValue(effects) {
    return Math.round(effects.reduce((s, e, i) =>
      s + (api.info ? api.info(e.id) : EFFECTS[e.id]).price * TIER_MULT[e.tier] * (e.pure || 1) * (i ? .8 : 1), 0));
  }

  const api = { INGREDIENTS, ing, placed, EFFECTS, HAZARDS, BASE_GRIND, MAX_EFFECTS, VORTEXES, SALTS, WILD, hash, features, vortexAt, swirl, useSalt, newBrew, ingredientPoints,
    pathEnd, addIngredient, hazardAt, stir, water, touching, imbue, potionValue };
  if (typeof module !== 'undefined') module.exports = api; else root.L = api;
})(this);
