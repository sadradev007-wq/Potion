/* جهان باز بی‌انتها: از روی بذر، هر خانه همیشه همان است (بدون DOM) */
(function (root) {
  'use strict';
  const L = typeof module !== 'undefined' ? require('./logic.js') : root.L;

  const BIOMES = {
    plain:  { name: 'دشت',      color: '#c9b26b', cost: 1, gather: ['mint', 'saffron', 'thistle'] },
    forest: { name: 'جنگل',     color: '#6f8f55', cost: 1, gather: ['mushroom', 'rose', 'valerian'] },
    desert: { name: 'کویر',     color: '#e0b873', cost: 1, gather: ['thistle', 'saffron', 'crystal'] },
    hills:  { name: 'کوهستان',  color: '#9b8468', cost: 2, gather: ['borage', 'crystal', 'feather'] },
    marsh:  { name: 'نیزار',    color: '#5f8d82', cost: 2, gather: ['valerian', 'mushroom', 'anar'] },
    orchard:{ name: 'باغستان',  color: '#a9b45e', cost: 1, gather: ['anar', 'rose', 'borage'] },
  };
  const FIRST = ['کلاته', 'ده', 'چشمه', 'قلعه', 'باغ', 'تَل', 'آب', 'سرای'];
  const LAST = ['نار', 'سبز', 'مراد', 'گلشن', 'بادام', 'سنگی', 'زرین', 'نو', 'کبود', 'شیرین'];
  const SITES = { home: 'کاریز (خانه)', village: 'آبادی', ruin: 'ویرانه', spring: 'چشمه', lair: 'کنام' };
  const REGROW = 3;

  const dist = (x, y) => Math.abs(x) + Math.abs(y);
  const key = (x, y) => x + ',' + y;

  function tile(seed, x, y) {
    const h = i => L.hash(seed, x, y, i);
    // زیست‌بوم‌ها در تکه‌های ۳×۳ با کمی آشفتگی مرز
    const bx = Math.floor((x + (h(1) < .3 ? 1 : 0)) / 3), by = Math.floor((y + (h(2) < .3 ? 1 : 0)) / 3);
    const kinds = Object.keys(BIOMES);
    const t = { x, y, biome: kinds[Math.floor(L.hash(seed, bx, by, 3) * kinds.length)], site: null };
    if (!x && !y) { t.biome = 'plain'; t.site = 'home'; }
    else {
      const r = h(4);
      if (r < .09) t.site = 'village';
      else if (r < .15) t.site = 'ruin';
      else if (r < .19) t.site = 'spring';
      else if (r < .26) t.site = 'lair';
    }
    if (t.site === 'village') t.name = FIRST[Math.floor(h(5) * FIRST.length)] + ' ' + LAST[Math.floor(h(6) * LAST.length)];
    return t;
  }

  /* هرچه دورتر، پول بیشتر */
  const priceMult = (x, y) => +(1 + dist(x, y) * .05).toFixed(2);

  /* بازار آبادی: چند قلم از گیاهان زیست‌بوم‌های پیرامون */
  function stock(seed, t) {
    const all = Object.keys(L.INGREDIENTS).filter(id => !L.INGREDIENTS[id].dried);
    if (t.site === 'home') return all.slice(0, 8);
    return all.filter((id, i) => BIOMES[t.biome].gather.includes(id) || L.hash(seed, t.x, t.y, 20 + i) < .2);
  }

  /* مشتریان امروز یک آبادی */
  function orders(seed, t, day, renown, extra = 0) {
    const ids = Object.keys(L.EFFECTS);
    const reach = Math.min(ids.length, 4 + Math.floor(renown / 4) + Math.floor(dist(t.x, t.y) / 4));
    const n = (t.site === 'home' ? 3 : 2) + extra;
    return Array.from({ length: n }, (_, i) => {
      const h = k => L.hash(seed, t.x, t.y, day, i, k);
      const want = [ids[Math.floor(h(1) * reach)]];
      const o = { want, face: 1 + Math.floor(h(2) * 6) };
      if (renown >= 12 && h(3) < .2) { const w = ids[Math.floor(h(4) * reach)]; if (w !== want[0]) want.push(w); }
      if (renown >= 6 && h(5) < .25) o.tier = 2;
      // شرط اختیاری با پاداش
      else if (h(6) < .25) o.avoid = ['mint', 'saffron', 'thistle', 'mushroom'][Math.floor(h(7) * 4)];
      return o;
    });
  }

  /* فرمان: سفارش تحویل به یک آبادی دور؛ شماره‌ی n همیشه فرمان یکسانی است */
  function contract(seed, n, renown) {
    const want = Math.min(10, 4 + Math.floor(n / 2) + Math.floor(renown / 8));
    const radius = 3 + Math.min(n, 12);
    let target = null;
    for (let k = 0; !target && k < 600; k++) {
      const r = radius + Math.floor(k / 60);
      const x = Math.floor(L.hash(seed, n, k, 1) * (2 * r + 1)) - r;
      const y = Math.floor(L.hash(seed, n, k, 2) * (2 * r + 1)) - r;
      const t = tile(seed, x, y);
      if (t.site === 'village' && dist(x, y) >= 2) target = t;
    }
    const ids = Object.keys(L.EFFECTS);
    const effect = ids[Math.floor(L.hash(seed, n, 3) * want)];
    const tier = n > 2 && L.hash(seed, n, 4) < .5 ? 2 : 1;
    const reward = Math.round((L.EFFECTS[effect].price * tier + 20 + dist(target.x, target.y) * 8) * (1 + n * .04));
    return { n, x: target.x, y: target.y, name: target.name, want: [effect], tier, reward };
  }

  const api = { BIOMES, SITES, REGROW, tile, dist, key, priceMult, stock, orders, contract };
  if (typeof module !== 'undefined') module.exports = api; else root.W = api;
})(this);
