/* قوانین بازی «عطارخانه‌ی سیمرغ» — بدون وابستگی به DOM تا با Node قابل آزمایش باشد. */
(function (root) {
  'use strict';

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

  // لکه‌های زهرآگین: عبور از آن‌ها معجون را خراب می‌کند
  const HAZARDS = [
    [2.3,-1.9,.7],[-2.0,-2.0,.65],[2.0,2.1,.75],[-2.5,1.8,.7],
    [5.5,1.7,.9],[5.4,-2.4,.85],[-5.2,.4,1.0],[1.6,5.0,.9],[-1.8,-4.9,.9],
    [2.0,-5.6,.8],[-6.4,-2.2,.8],
  ];

  const BASE_GRIND = 0.5;   // بدون کوبیدن فقط نیمی از مسیر طی می‌شود
  const TIER = [[3, .28], [2, .6], [1, 1.0]];
  const MAX_EFFECTS = 3;

  function newBrew() {
    return { x: 0, y: 0, path: [], hp: 1, effects: [], used: {} };
  }

  /* نقاط مسیر یک ماده نسبت به مبدأ، تا کسر f از طول کل */
  function ingredientPoints(id, f) {
    const seg = INGREDIENTS[id].seg;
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

  function addIngredient(b, id, grind) {
    const [ex, ey] = pathEnd(b);
    const f = BASE_GRIND + (1 - BASE_GRIND) * grind;
    for (const [px, py] of ingredientPoints(id, f)) b.path.push([ex + px, ey + py]);
    b.used[id] = (b.used[id] || 0) + 1;
  }

  function hazardAt(x, y) {
    return HAZARDS.some(([hx, hy, r]) => Math.hypot(x - hx, y - hy) < r);
  }

  function damage(b, dist) {
    if (hazardAt(b.x, b.y)) b.hp = Math.max(0, b.hp - dist * .7);
  }

  /* هم‌زدن: معجون به اندازه‌ی dist روی مسیر جلو می‌رود */
  function stir(b, dist) {
    let moved = 0;
    while (dist > 1e-9 && b.path.length && b.hp > 0) {
      const [tx, ty] = b.path[0];
      const d = Math.hypot(tx - b.x, ty - b.y);
      const s = Math.min(dist, .05, d);
      if (d > 1e-9) { b.x += (tx - b.x) / d * s; b.y += (ty - b.y) / d * s; }
      if (d - s < 1e-6) b.path.shift();
      dist -= s; moved += s;
      damage(b, s);
    }
    return moved;
  }

  /* آب: معجون (همراه با مسیرش) مستقیم به سوی مرکز برمی‌گردد */
  function water(b, dist) {
    let moved = 0;
    while (dist > 1e-9 && b.hp > 0) {
      const d = Math.hypot(b.x, b.y);
      if (d < 1e-6) break;
      const s = Math.min(dist, .05, d);
      const dx = -b.x / d * s, dy = -b.y / d * s;
      b.x += dx; b.y += dy;
      for (const p of b.path) { p[0] += dx; p[1] += dy; }
      dist -= s; moved += s;
      damage(b, s);
    }
    return moved;
  }

  /* اثری که اکنون زیر شیشه است، با درجه‌ی آن */
  function touching(b) {
    let best = null;
    for (const id in EFFECTS) {
      const d = Math.hypot(b.x - EFFECTS[id].x, b.y - EFFECTS[id].y);
      const t = TIER.find(([, r]) => d <= r);
      if (t && (!best || d < best.d)) best = { id, tier: t[0], d };
    }
    return best;
  }

  /* دَمیدن: اثر را در معجون می‌نشاند */
  function imbue(b) {
    const t = touching(b);
    if (!t || b.hp <= 0) return null;
    const old = b.effects.find(e => e.id === t.id);
    if (old) {
      if (t.tier <= old.tier) return null;
      old.tier = t.tier;
      return t;
    }
    if (b.effects.length >= MAX_EFFECTS) return null;
    b.effects.push({ id: t.id, tier: t.tier });
    return t;
  }

  const TIER_MULT = [0, 1, 1.5, 2.2];
  function potionValue(effects) {
    return Math.round(effects.reduce((s, e, i) =>
      s + EFFECTS[e.id].price * TIER_MULT[e.tier] * (i ? .8 : 1), 0));
  }

  const api = { INGREDIENTS, EFFECTS, HAZARDS, BASE_GRIND, MAX_EFFECTS, newBrew, ingredientPoints,
    pathEnd, addIngredient, hazardAt, stir, water, touching, imbue, potionValue };
  if (typeof module !== 'undefined') module.exports = api; else root.L = api;
})(this);
