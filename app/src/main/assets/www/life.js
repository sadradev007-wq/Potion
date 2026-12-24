/* «زندگی آزاد»: موتور شبیه‌ساز — زمان، بقا، اقتصاد، آشپزی، شکار، مردم، همراهان، کسب‌وکار (بدون DOM)
   S وضعیت کل بازی است (gold, day, seed, pos, rep) و S.life وضعیت این حالت */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const D = node ? require('./life-data.js') : root.LD, L = node ? require('./logic.js') : root.L, W = node ? require('./world.js') : root.W;
  const { FOOD, TOOLS, METHODS, RECIPES, MONSTERS, PLACES, PALS, GIFTS, SKILLS } = D;
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const pickBy = (h, list) => list[Math.min(list.length - 1, Math.floor(h * list.length))];
  const code = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
  const at = key => key.split(',').map(Number);
  const H = (S, key, ...n) => L.hash(S.seed, ...at(key), ...n);

  /* ---------- وضعیت آغاز ---------- */
  function fresh() {
    return {
      v: 1, made: false, scene: 0, c: { first: '', last: '', age: 24, sex: 'زن', race: 'human', land: D.LANDS[0], look: '', height: 170, weight: 65, trait: D.TRAITS[0], past: 'cook', weak: 'none', short: D.GOALS[0], long: D.GOALS[4], gifts: [] }, hard: false,
      min: 540, need: { hp: 100, hunger: 25, thirst: 25, fatigue: 10, sleep: 10, temp: 37, clean: 90, mana: 60 }, cloth: 100, ill: null, buff: null, fire: 0,
      skills: Object.fromEntries(Object.keys(SKILLS).map(k => [k, 0])), gifts: {}, pack: [], tools: {}, mats: {}, dishes: [], book: Object.values(RECIPES).filter(r => r.start).map(r => r.id), best: 0,
      npc: {}, pals: {}, party: [], quests: [], doneQ: {}, shops: [], contracts: [], brand: { name: '', fame: 0 }, traded: {}, shelfDay: [0, 0], seen: {}, slain: {}, log: [], falls: 0, contest: 0, next: 1, foraged: {}, depth: 0, told: {},
    };
  }
  /* پایان ساخت شخصیت: پیشینه و مهارت‌های ویژه اثر می‌کنند */
  function begin(S) {
    const l = S.life, c = l.c, past = D.PASTS[c.past];
    l.made = true; l.skills[past.skill] = 90;
    for (const g of c.gifts) l.gifts[g] = 0;
    S.gold = 45; add(l, 'bread', 2, S.day); add(l, 'water', 3, S.day); add(l, 'salt', 1, S.day);
    getTool(l, 'flint');
    if (c.past === 'cook') { getTool(l, 'knife'); getTool(l, 'pan'); l.book.push('ginger', 'halva', 'ash'); }
    if (c.past === 'trader') { S.gold = 110; S.biz.fleet.push({ id: S.biz.next++, type: 'cart', name: 'رهوار', level: 0, trip: null }); }
    if (c.past === 'hunter') { getTool(l, 'spear'); getTool(l, 'knife'); add(l, 'jerky', 3, S.day); }
    if (c.past === 'farmer') { getTool(l, 'hoe'); add(l, 'seed', 4, S.day); add(l, 'potato', 4, S.day); }
    if (c.past === 'scholar') { getTool(l, 'lamp'); for (const id of Object.keys(MONSTERS).slice(0, 10)) l.seen[id] = 1; }
    if (c.past === 'herder') { getTool(l, 'tent'); add(l, 'cheese', 2, S.day); }
    if (c.past === 'clerk') S.gold = 90;
    if (c.past === 'outlaw') { getTool(l, 'knife'); S.gold = 25; }
    if (c.past === 'attar') openAttar(S);
  }

  /* عطاری هم یک پیشه است: کلید دکان، کیف ابزار و چند دسته گیاه */
  function openAttar(S) { S.attar = 1; for (const [id, n] of [['mint', 4], ['saffron', 3], ['thistle', 3], ['mushroom', 3], ['rose', 3]]) S.inv[id] = (S.inv[id] || 0) + n; }
  /* مشتریِ عطار به اندازه‌ی مهارت و آوازه پول می‌دهد */
  const attarRate = S => .42 + Math.min(12, skill(S.life, 'attar')) * .035;

  /* ---------- مهارت ---------- */
  const lv = xp => Math.floor(Math.sqrt((xp || 0) / 10));
  const skill = (l, k) => lv(l.skills[k]);
  const gift = (l, k) => l.gifts[k] === undefined ? 0 : 1 + Math.min(9, Math.floor(Math.sqrt(l.gifts[k] / 6)));
  function learn(l, k, xp) { const a = skill(l, k); l.skills[k] += xp * (l.c.race === 'human' ? 1.1 : 1); return skill(l, k) > a ? `${SKILLS[k].icon} ${SKILLS[k].name} به سطح ${skill(l, k)} رسید.` : ''; }
  function useGift(l, k, xp = 1) { if (l.gifts[k] === undefined) return false; const c = GIFTS[k].cost; if (l.need.mana < c) return false; l.need.mana -= c; l.gifts[k] += xp; return true; }

  /* ---------- زمان، فصل، هوا ---------- */
  function date(day) { const d = day - 1, month = Math.floor(d % 360 / 30); return { year: 1 + Math.floor(d / 360), month, d: d % 30 + 1, week: d % 7, season: Math.floor(month / 3) }; }
  function weather(seed, day, x, y) {
    const s = date(day).season, h = L.hash(seed, Math.floor(x / 7), Math.floor(y / 7), day, 501);
    const odds = [[['clear', .45], ['cloud', .65], ['rain', .88], ['storm', .94], ['fog', 1]], [['clear', .55], ['heat', .85], ['cloud', .93], ['storm', 1]], [['clear', .35], ['cloud', .6], ['rain', .82], ['fog', .93], ['storm', 1]], [['clear', .3], ['cloud', .5], ['snow', .82], ['fog', .92], ['rain', 1]]][s];
    return odds.find(o => h <= o[1])[0];
  }
  function ambient(S) {
    const [x, y] = S.pos, b = W.tile(S.seed, x, y).biome, l = S.life, w = D.WEATHER[weather(S.seed, S.day, x, y)], sun = Math.cos((l.min / 60 - 14) / 24 * 6.283);
    return Math.round([17, 28, 15, 3][date(S.day).season] + { plain: 0, forest: -1, desert: 4, hills: -7, marsh: 0, orchard: 1 }[b] + w.temp + sun * (b === 'desert' ? 11 : 6));
  }
  const daylight = min => min >= 330 && min < 1170;

  /* ---------- انبار شخصی ---------- */
  function add(l, id, n, day) { const p = l.pack.find(x => x.id === id && x.born === day); if (p) p.n += n; else l.pack.push({ id, n, born: day }); }
  const have = (l, id) => l.pack.reduce((s, p) => s + (p.id === id ? p.n : 0), 0);
  /* کهنه‌ترین سالم اول مصرف می‌شود */
  function take(l, id, n) { if (have(l, id) < n) return false; const list = l.pack.filter(p => p.id === id).sort((a, b) => a.born - b.born); for (const p of list) { const k = Math.min(n, p.n); p.n -= k; n -= k; } l.pack = l.pack.filter(p => p.n > 0); return true; }
  const freshness = (S, p) => { const d = FOOD[p.id].days, k = [1, 1.4, 1, .7][date(S.day).season]; return clamp(1 - (S.day - p.born) * k / (d + 1), 0, 1); };
  const weight = l => l.pack.reduce((s, p) => s + p.n * FOOD[p.id].weight, 0) + Object.keys(l.tools).reduce((s, t) => s + TOOLS[t].weight, 0) + l.dishes.reduce((s, d) => s + d.n * 300, 0);
  const capacity = l => 16000 + (l.sack ? 8000 : 0) + (l.c.race === 'divzad' ? 8000 : 0) + (gift(l, 'pocket') ? 14000 + gift(l, 'pocket') * 8000 : 0) + (l.pals.tondar && l.pals.tondar.joined ? 6000 : 0);
  const waterMax = l => 4 + (l.tools.flask ? 5 : 0) + (l.pals.abrak && l.pals.abrak.joined ? 6 : 0);
  function getTool(l, id) { l.tools[id] = { w: TOOLS[id].wear * (l.c.race === 'dwarf' ? 2 : 1), q: 1 }; }
  /* فرسودن ابزار؛ وقتی تمام شد می‌شکند */
  function wear(l, id, n = 1) { const t = l.tools[id]; if (!t) return ''; t.w -= n / t.q; if (t.w <= 0) { delete l.tools[id]; return `${TOOLS[id].name} شکست!`; } return ''; }
  const power = (l, id) => l.tools[id] ? TOOLS[id].power * (1 + (l.tools[id].q - 1) * .35) : 0;

  /* ---------- گذر زمان و نیازها ----------
     opt: sleep, fire, shelter, walk, cared, onDay */
  function pass(S, minutes, opt = {}) {
    const l = S.life, n = l.need, out = [], weak = l.c.weak, sv = skill(l, 'survive');
    let left = Math.round(minutes);
    while (left > 0) {
      const step = Math.min(30, left, 1440 - l.min), h = step / 60; left -= step; l.min += step;
      if (opt.cared) { n.hunger = clamp(n.hunger + (30 - n.hunger) * h * .05); n.thirst = clamp(n.thirst + (20 - n.thirst) * h * .05); n.fatigue = clamp(n.fatigue - h * .6); n.sleep = clamp(n.sleep + (15 - n.sleep) * h * .05); n.mana = clamp(n.mana + h * 2); n.hp = clamp(n.hp + h * .5); }
      else {
        n.hunger = clamp(n.hunger + h * (opt.sleep ? 1.6 : opt.walk ? 4.2 : 3) * (weak === 'glutton' ? 1.25 : 1) * (l.c.race === 'divzad' ? 1.2 : 1) * (1 - Math.min(.3, sv * .02)));
        n.thirst = clamp(n.thirst + h * (opt.sleep ? 1.5 : opt.walk ? 4.8 : 3.1) * (l.c.race === 'mahi' ? .7 : 1) * (ambient(S) > 30 ? 1.5 : 1));
        n.fatigue = clamp(n.fatigue + h * (opt.sleep ? -11 : opt.rest ? -5 : opt.walk ? 5 : 2) * (opt.walk && l.tools.boots ? .75 : 1) * (opt.walk && weight(l) > capacity(l) ? 2 : 1));
        n.sleep = clamp(n.sleep + h * (opt.sleep ? -12.5 : 3.6 * (weak === 'sleepy' ? 1.25 : 1)));
        n.mana = clamp(n.mana + h * (opt.sleep ? 9 : 2.5) * (l.c.race === 'elf' ? 1.3 : 1));
        n.clean = clamp(n.clean - h * (opt.walk ? 1.6 : .7));
        // دمای تن به سوی دمای حس‌شده می‌رود
        const w = D.WEATHER[weather(S.seed, S.day, ...S.pos)], wet = opt.shelter ? 0 : w.wet * (l.tools.raincoat ? .2 : 1);
        const feel = (opt.shelter ? Math.max(ambient(S), 12) : ambient(S)) + 8 + (l.buff && /گرما/.test(l.buff.name) ? 10 : 0) + (l.tools.cloak ? 6 : 0) * Math.max(.4, l.cloth / 100) + (opt.fire || l.fire > 0 ? 14 : 0) + (opt.sleep && l.tools.bag ? 6 : 0) - wet * 4 + sv * .5 - (weak === 'cold' ? 4 : 0) + (l.buff && /گرما|سرما/.test(l.buff.name) && ambient(S) < 15 ? 8 : 0);
        const target = feel < 8 ? 37 - (8 - feel) * .16 : feel > 41 && !(l.buff && /گرما/.test(l.buff.name)) ? 37 + (feel - 41) * .13 * (l.c.race === 'mahi' ? 1.5 : 1) : 37;
        n.temp += (target - n.temp) * Math.min(1, h * .35);
        l.fire = Math.max(0, l.fire - step);
        if (opt.walk || wet) l.cloth = clamp(l.cloth - h * (opt.walk ? .25 : .1) - wet * h * .15);
        // آسیب و بهبود
        let hurt = 0;
        if (n.hunger >= 95) hurt += 2.5; if (n.thirst >= 95) hurt += 5; if (n.fatigue >= 98 || n.sleep >= 98) hurt += 1.5;
        if (n.temp < 35) hurt += (35 - n.temp) * 2.5; if (n.temp > 39) hurt += (n.temp - 39) * 2.5; if (l.ill) hurt += l.ill.hurt;
        if (hurt) n.hp = clamp(n.hp - hurt * h);
        else if (n.hunger < 70 && n.thirst < 70) n.hp = clamp(n.hp + h * (opt.sleep ? 2.4 : .6) * (weak === 'frail' ? .5 : 1));
        // چرک و سرما بیماری می‌آورند؛ یک بار در هر ساعت سنجیده می‌شود
        if (!l.ill && l.min % 60 < step && (n.clean < 15 || n.temp < 35.3) && L.hash(S.seed, S.day, l.min, 77) < .02) { sicken(S, n.temp < 35.3 ? 'سرماخوردگی' : 'تب چرک', 4, .7); out.push(`🤒 ${l.ill.name} گرفتی.`); }
      }
      if (l.min >= 1440) { l.min = 0; if (opt.onDay) opt.onDay(); else S.day++; out.push(...dayTurn(S)); }
      if (n.hp <= 0) { out.push(fall(S)); if (l.dead) return out; }
    }
    return out;
  }
  function sicken(S, name, days, hurt) { S.life.ill = { name, until: S.day + days, hurt }; }
  /* افتادن از پا: در حالت سخت پایان راه است، وگرنه بهایی سنگین دارد */
  function fall(S) {
    const l = S.life; l.falls++;
    if (l.hard) { l.dead = true; return '💀 چشم‌هایت را بستی و جهان بی‌تو ادامه یافت.'; }
    const lost = Math.floor(S.gold * .3), k = nearTown(S); S.gold -= lost; S.pos = at(k);
    l.pack = l.pack.filter((_, i) => i % 2); l.quests = l.quests.filter(q => q.until > S.day + 1);
    Object.assign(l.need, { hp: 35, hunger: 45, thirst: 35, fatigue: 40, sleep: 30, temp: 37 }); l.ill = null;
    return `از پا افتادی. رهگذری تو را به ${townName(S, k)} رساند؛ ${lost} سکه و نیمی از خوراکت از دست رفت.`;
  }
  function nearTown(S) { const [x, y] = S.pos; for (let r = 0; r < 14; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [r - Math.abs(dx), Math.abs(dx) - r]) if (isTown(S.seed, x + dx, y + dy)) return W.key(x + dx, y + dy); return '0,0'; }

  /* ---------- جاها ---------- */
  function place(seed, x, y) {
    const t = W.tile(seed, x, y); if (t.site) return null;
    const h = L.hash(seed, x, y, 601); if (h > .24) return null;
    const far = W.dist(x, y), pool = ['river', 'river', 'lake', 'magic', 'cave', 'magic'];
    if (far >= 3) pool.push('dungeon', 'castle', 'cave'); if (far >= 8) pool.push('forbidden', 'dungeon'); if (far >= 11) pool.push('dragon', 'dragon', 'forbidden');
    return PLACES[pickBy(L.hash(seed, x, y, 602), pool)];
  }
  const isTown = (seed, x, y) => { const s = W.tile(seed, x, y).site; if (s === 'village' || s === 'home') return true; const p = place(seed, x, y); return !!p && p.id === 'castle'; };
  const townName = (S, key) => { const t = W.tile(S.seed, ...at(key)); return t.site === 'home' ? 'کاریز' : t.name || (place(S.seed, ...at(key)) ? 'قلعه‌ی خان ' + pickBy(H(S, key, 603), D.HOUSES) : W.BIOMES[t.biome].name); };
  /* آبادی بی‌حضور بازیکن هم دگرگون می‌شود: رونق موج دارد و هر ده روز رویدادی ممکن است */
  function town(S, key) {
    const w = Math.floor((S.day + Math.floor(H(S, key, 610) * 10)) / 10), e = H(S, key, w, 611);
    const rich = .8 + H(S, key, 612) * .5 + .18 * Math.sin(S.day / 23 + H(S, key, 613) * 6.28), event = e < .42 ? pickBy(H(S, key, w, 614), D.EVENTS) : null;
    return { key, name: townName(S, key), rich, event, size: Math.round((8 + H(S, key, 615) * 7) * rich), people: 7 + Math.floor(H(S, key, 616) * 6), biome: W.tile(S.seed, ...at(key)).biome };
  }

  /* ---------- اقتصاد خوراک ---------- */
  const SEASONAL = { veg: [.9, .8, .95, 1.5], fruit: [1.1, .75, .8, 1.6], grain: [1.15, .95, .8, 1.1], dairy: [.85, 1, 1, 1.2], meat: [1, 1, .9, 1.15] };
  const base = id => FOOD[id] || TOOLS[id];
  const traded = (S, key, id) => { const r = S.life.traded[key + '|' + id]; return r ? r[0] * Math.pow(id === 'dish' ? .45 : .78, S.day - r[1]) : 0; };
  const trade = (S, key, id, n) => { S.life.traded[key + '|' + id] = [traded(S, key, id) + n, S.day]; };
  function price(S, key, id) {
    const t = town(S, key), f = base(id), c = f.cat || 'tool', ev = t.event ? (t.event[1][c] || t.event[1].all || 1) : 1, we = weather(S.seed, S.day, ...at(key));
    return Math.max(.5, f.price * (.72 + H(S, key, code(id), 620) * .56) * (SEASONAL[c] ? SEASONAL[c][date(S.day).season] : 1) * ev * (date(S.day).week === 4 ? .93 : 1) * (['storm', 'snow'].includes(we) ? 1.08 : 1) * clamp(1 + traded(S, key, id) * .03, .45, 2.2));
  }
  const haggle = l => Math.min(.22, skill(l, 'trade') * .012 + skill(l, 'nego') * .008 + gift(l, 'tongue') * .02 + (l.c.race === 'peri' ? .03 : 0));
  const buyAt = (S, key, id) => Math.max(1, Math.round(price(S, key, id) * (1 - haggle(S.life))));
  const sellAt = (S, key, id) => Math.max(0, Math.floor(price(S, key, id) * (.62 + haggle(S.life) / 2)));
  function stockOf(S, key, id) { const f = base(id), s = Math.round((3 + H(S, key, code(id), Math.floor(S.day / 3), 621) * 12) * (f.price > 25 ? .35 : 1) * town(S, key).rich); return Math.max(0, s - Math.round(Math.max(0, traded(S, key, id)))); }
  /* کالاهای بازار یک آبادی */
  function shelves(S, key, kind = 'food') {
    if (kind === 'tool') return Object.values(TOOLS).filter(t => t.where !== 'f' && H(S, key, code(t.id), Math.floor(S.day / 6), 622) < .72).map(t => t.id);
    return Object.values(FOOD).filter(f => f.where !== 'x' && f.where !== 'f' && (['bread', 'salt', 'onion', 'wood'].includes(f.id) || H(S, key, code(f.id), Math.floor(S.day / 4), 623) < .68)).map(f => f.id);
  }
  const mirrorPrice = id => Math.max(1, Math.round(base(id).price * 1.2));
  const mirrorLimit = l => 40 + gift(l, 'shelf') * 45;
  const mirrorLeft = S => mirrorLimit(S.life) - (S.life.shelfDay[0] === S.day ? S.life.shelfDay[1] : 0);

  /* ---------- آشپزی ---------- */
  const isKind = (id, tag) => { const f = FOOD[id], m = f.monster && MONSTERS[f.monster]; return tag === '@meat' ? f.cat === 'meat' && f.role === 'protein' && id !== 'egg' && !(m && m.meat === 'ماهی') && id !== 'fish' : tag === '@fish' ? !!m && m.meat === 'ماهی' : tag === '@dragon' ? !!m && m.lands.includes('dragon') : tag === '@spice' ? f.role === 'spice' : f.cat === tag.slice(1); };
  const fits = (id, w) => w[0] === '@' ? isKind(id, w) : id === w;
  /* آیا هر نیاز دستور با ماده‌ای جدا برآورده می‌شود؟ */
  function covers(items, need) { const go = (i, left) => i === need.length || left.some((id, k) => need[i].some(w => fits(id, w)) && go(i + 1, left.filter((_, j) => j !== k))); return go(0, items); }
  const match = (items, method) => Object.values(RECIPES).filter(r => r.methods.includes(method) && covers(items, r.need)).sort((a, b) => b.need.length - a.need.length)[0] || null;
  const canUse = (l, m) => m.id === 'flame' ? l.need.mana >= 15 : !m.tools.length || m.tools.some(t => l.tools[t]);
  const bestTool = (l, m) => m.tools.filter(t => l.tools[t]).sort((a, b) => power(l, b) - power(l, a))[0];
  /* بازه‌ی دمای درست؛ مهارت و دماسنج پهن‌ترش می‌کنند */
  function zone(l, m) { const w = (m.hi - m.lo) / 2 * (1 + skill(l, 'cook') * .04 + (l.tools.thermo ? .3 : 0) + (l.pals.akhgar && l.pals.akhgar.joined ? .25 : 0)), c = (m.lo + m.hi) / 2; return [c - w, c + w]; }
  /* plan: items[], method, wash, cut(0-2), rest(دقیقه)، clean(زهرگیری)، plate، run{acc,done} */
  function cook(S, plan) {
    const l = S.life, m = METHODS[plan.method], items = plan.items, f = items.map(id => FOOD[id]), run = plan.run || { acc: .6, done: 1 }, sk = skill(l, 'cook'), r = match(items, m.id);
    const fr = items.map(id => { const p = l.pack.filter(x => x.id === id).sort((a, b) => a.born - b.born)[0]; return p ? freshness(S, p) : 1; }), freshAvg = fr.reduce((a, b) => a + b, 0) / fr.length;
    const tool = bestTool(l, m), pw = tool ? power(l, tool) : 1, off = m.id === 'raw' ? 0 : Math.min(1, Math.abs(run.done - 1)), t = new Set(f.flatMap(x => [...x.taste])), roles = new Set(f.map(x => x.role)), cats = new Set(f.map(x => x.cat));
    const main = f.filter(x => ['protein', 'veg', 'grain', 'fruit', 'dairy'].includes(x.role)), wrong = main.filter(x => !m.good.includes(x.role)).length;
    const seasoned = (t.has('s') ? 8 : 0) + (roles.has('aroma') || roles.has('herb') ? 6 : 0) + (roles.has('spice') ? 5 : 0) + (roles.has('acid') ? 4 : 0) + (roles.has('fat') || t.has('f') ? 4 : 0) + (t.has('u') ? 6 : 0);
    const clash = (t.has('w') && t.has('s') && !r ? 5 : 0) + (t.has('b') && t.has('w') ? 3 : 0) + Math.max(0, items.length - 7) * 5;
    const rest = Math.min(1, (plan.rest || 0) / 90) * (roles.has('protein') ? 7 : 1), cut = plan.cut || 0, knife = l.tools.cleaver ? 2 : l.tools.knife ? 1 : 0, cutOk = Math.min(cut, knife);
    const rare = Math.max(0, ...f.map(x => x.monster ? MONSTERS[x.monster].power * 2 : x.id === 'truffle' ? 10 : x.id === 'zaferan' ? 6 : 0));
    const q = {
      taste: clamp(17 + seasoned + (r ? 14 : 0) + rest + rare * .8 + sk * 1.6 - clash - wrong * 7 - off * 50 + (freshAvg - .7) * 22),
      aroma: clamp(18 + (t.has('a') ? 14 : 0) + (roles.has('aroma') ? 9 : 0) + (roles.has('spice') ? 9 : 0) + (['kebab', 'smoke', 'grill', 'bake', 'flame'].includes(m.id) ? 12 : 4) + (r ? 8 : 0) + rare * .6 + sk * 1.4 - (run.done > 1.3 ? 26 : 0) - (freshAvg < .3 ? 15 : 0)),
      look: clamp(16 + cutOk * 11 + (plan.wash ? 7 : 0) + (plan.plate ? 11 : 0) + (l.tools.plate ? 12 : 0) + cats.size * 3 + sk * 1.5 - (run.done > 1.25 ? 24 : 0)),
      nutri: clamp(12 + Math.min(40, f.reduce((s, x) => s + x.fill, 0) * .5) + cats.size * 8 + freshAvg * 12 - (m.id === 'fry' ? 5 : 0)),
      craft: clamp(18 + run.acc * 26 + (1 - off * 1.6) * 22 + sk * 2.2 + pw * 4 + gift(l, 'hand') * 2 + (plan.wash ? 3 : -4) + cutOk * 3 + (l.tools.board ? 3 : 0) - (cut > knife ? 6 : 0)),
    };
    const score = Math.round(q.taste * .32 + q.aroma * .16 + q.look * .14 + q.nutri * .13 + q.craft * .25);
    for (const k in q) q[k] = Math.round(q[k]);
    const big = plan.batch || 1, sum = k => f.reduce((s, x) => s + x[k], 0) * big, fill = sum('fill'), portions = Math.max(1, Math.round(sum('weight') / 420)), cost = sum('price');
    const lead = main.sort((a, b) => b.price - a.price)[0] || f[0], second = f.find(x => x !== lead && ['protein', 'veg', 'grain', 'fruit', 'aroma'].includes(x.role));
    const noun = { kebab: 'کباب', fry: 'سرخ‌کرده‌ی', boil: 'آب‌پز', steam: 'بخارپز', bake: 'تنوری', slow: 'آرام‌پز', smoke: 'دودی', grill: 'گریل', stew: 'خورش', flame: 'شعله‌پز', raw: 'سالاد' }[m.id];
    const beasts = items.map(id => FOOD[id].monster).filter(Boolean), toxic = beasts.find(b => MONSTERS[b].poison), magic = beasts.map(b => MONSTERS[b].magic).filter(Boolean)[0] || '';
    const raw = roles.has('protein') && !items.every(id => ['jerky', 'sausage', 'tofu'].includes(id) || FOOD[id].role !== 'protein') && (m.id === 'raw' || run.done < .6);
    const risk = (toxic && !plan.clean ? .85 : 0) + (raw ? .5 : 0) + (freshAvg < .15 ? .5 : 0) + (plan.wash ? 0 : .05);
    return { name: r ? r.name : `${noun} ${lead.name}${second ? ' با ' + second.name : ''}`, recipe: r ? r.id : null, q, score, n: portions, fill: Math.round(fill / portions), water: Math.round(sum('water') / portions), taste: [...t].join('') + (m.id === 'smoke' || m.id === 'kebab' ? 'a' : ''),
      cost: +(cost / portions).toFixed(1), value: Math.max(1, Math.round(cost / portions * (.55 + score / 48) + score / 14)), born: S.day, magic, risk: Math.min(1, risk), why: toxic && !plan.clean ? 'زهر ' + MONSTERS[toxic].poison : raw ? 'نیم‌پز' : freshAvg < .15 ? 'ماده‌ی مانده' : '' };
  }
  /* زمان آماده‌سازی و پخت به دقیقه */
  function cookTime(l, plan) { const m = METHODS[plan.method], tool = bestTool(l, m); return Math.round((plan.wash ? 5 : 0) + [3, 10, 22][plan.cut || 0] * (1 - Math.min(.5, skill(l, 'cook') * .04)) + (plan.rest || 0) + (plan.clean ? 20 : 0) + (plan.plate ? 6 : 0) + ((plan.batch || 1) - 1) * 7 + m.min * (tool === 'pressure' ? .5 : 1)); }
  const grade = s => s >= 88 ? 'افسانه‌ای' : s >= 75 ? 'استادانه' : s >= 60 ? 'عالی' : s >= 45 ? 'خوب' : s >= 30 ? 'خوردنی' : 'فاجعه';
  function eat(S, dish, rnd = Math.random) {
    const l = S.life, n = l.need, old = S.day - dish.born;
    n.hunger = clamp(n.hunger - dish.fill * 1.6); n.thirst = clamp(n.thirst - dish.water); n.hp = clamp(n.hp + dish.score / 12); n.fatigue = clamp(n.fatigue - dish.score / 10);
    let text = dish.score >= 75 ? 'گرما از زبانت تا نوک انگشت‌ها می‌رود و برای لحظه‌ای هیچ غمی نداری.' : dish.score >= 50 ? 'خوش‌مزه است؛ همان چیزی که تن می‌خواست.' : dish.score >= 30 ? 'سیر می‌کند. بیشتر از این نگوییم.' : 'با چشم بسته قورت می‌دهی.';
    if (rnd() < dish.risk + (old > 2 && !gift(l, 'pocket') ? .15 * (old - 2) : 0)) { sicken(S, dish.why ? 'مسمومیت (' + dish.why + ')' : 'دل‌پیچه', 2, 1.4); text += ' اما چیزی درست نیست… شکمت پیچ می‌خورد.'; }
    if (dish.magic) { l.buff = { name: dish.magic, until: S.day + (dish.magic === 'نیروی همیشگی' ? 3 : 1) }; text += ` خاصیت جادویی «${dish.magic}» در رگ‌هایت می‌دود.`; if (dish.magic === 'سلامتی') n.hp = clamp(n.hp + 30); if (/نیرو/.test(dish.magic)) n.mana = 100; }
    return text;
  }
  function snack(S, id, rnd = Math.random) {
    const l = S.life, f = FOOD[id], p = l.pack.filter(x => x.id === id).sort((a, b) => a.born - b.born)[0]; if (!p) return '';
    const fr = freshness(S, p); take(l, id, 1);
    l.need.hunger = clamp(l.need.hunger - f.fill); l.need.thirst = clamp(l.need.thirst - f.water);
    const bad = f.role === 'protein' && !['jerky', 'sausage', 'tofu', 'egg'].includes(id) ? .55 : 0;
    if (rnd() < bad + (fr <= .05 ? .7 : 0) + (f.monster && MONSTERS[f.monster].poison ? .4 : 0)) { sicken(S, 'مسمومیت', 2, 1.6); return `${f.name} را خوردی… و زود پشیمان شدی.`; }
    return f.role === 'drink' || id === 'water' ? `${f.name} گلویت را تازه کرد.` : `${f.name} را خوردی.`;
  }

  /* ---------- شکار و نبرد ---------- */
  const partyPower = l => l.party.length * 2 + Object.entries(l.pals).reduce((s, [id, p]) => s + (p.joined && !p.away && p.hunger < 85 ? PALS[id].power * (.4 + p.bond / 160) : 0), 0);
  function spawn(S, land, danger, rnd = Math.random) { const far = W.dist(...S.pos), cap = 1 + danger + Math.floor(far / 4), pool = Object.values(MONSTERS).filter(m => m.lands.includes(land)); const ok = pool.filter(m => m.power <= cap); return pickBy(rnd(), ok.length ? ok : pool.sort((a, b) => a.power - b.power).slice(0, 1)).id; }
  const newHunt = (S, id, intro = '') => ({ id, hp: MONSTERS[id].hp, hidden: false, alert: false, turn: 0, log: [intro].filter(Boolean), end: null });
  const danger = (l, m) => clamp(Math.round(50 + (m.power * 9 + m.hp * .35 - skill(l, 'hunt') * 5 - Math.max(power(l, 'spear'), power(l, 'bow'), power(l, 'blade')) * 4 - partyPower(l) * 3)));
  function huntAct(S, h, act, rnd = Math.random) {
    const l = S.life, m = MONSTERS[h.id], sk = skill(l, 'hunt'), out = []; let dmg = 0, hit = true, noisy = true; h.turn++;
    const buff = l.buff && /زور|نیرو/.test(l.buff.name) ? 3 : l.c.race === 'divzad' ? 2 : 0, sneak = h.hidden ? 2 : 1;
    if (act === 'strike') { const w = l.tools.blade ? 'blade' : l.tools.spear ? 'spear' : l.tools.cleaver ? 'cleaver' : l.tools.knife ? 'knife' : null; dmg = (2 + (w ? power(l, w) * 1.5 : 0) + sk * 1.2 + buff) * (.6 + rnd() * .8) * sneak; hit = rnd() < .72 + sk * .02; out.push(hit ? `${w ? TOOLS[w].name : 'مشتت'} در تن ${m.name} نشست.` : 'ضربه هوا را شکافت.'); if (w) out.push(wear(l, w, 1)); }
    else if (act === 'shot') { if (!l.tools.bow) { h.turn--; return 'کمان نداری.'; } dmg = (4 + power(l, 'bow') * 1.5 + sk * 1.4 + buff) * (.6 + rnd() * .8) * (h.hidden ? 2.4 : 1); hit = rnd() < (h.alert ? .6 : .82) + sk * .02; out.push(hit ? 'زه نالید و تیر نشست.' : 'تیر میان علف‌ها گم شد.', wear(l, 'bow', 1)); }
    else if (act === 'magic') { if (l.need.mana < 14) { h.turn--; return 'نیرویت برای جادو کم است.'; } l.need.mana -= 14; dmg = (6 + skill(l, 'magic') * 2 + (l.c.race === 'elf' ? 3 : 0)) * (.7 + rnd() * .6); out.push('گلوله‌ای از شعله از کف دستت پر کشید.'); learn(l, 'magic', 5); }
    else if (act === 'pals') { dmg = partyPower(l) * (.8 + rnd()); hit = dmg > 0; out.push(hit ? 'همراهانت با هم یورش بردند.' : 'کسی کنارت نیست.'); }
    else if (act === 'hide') { h.hidden = rnd() < .5 + sk * .05 - (h.alert ? .2 : 0); noisy = !h.hidden; out.push(h.hidden ? 'پشت صخره نفس را حبس کردی. تو را نمی‌بیند.' : 'شاخه‌ای زیر پایت شکست.'); }
    else if (act === 'look') { l.seen[h.id] = 1; useGift(l, 'eye', 2); noisy = false; out.push(`${m.name}: توان ${m.power}، گوشت ${m.texture} با عطر ${m.aroma}.${m.poison ? ' زهر در ' + m.poison + '.' : ''}`); learn(l, 'lore', 4); }
    else if (act === 'feed') { const d = l.dishes[0], p = !d && l.pack.find(x => FOOD[x.id].fill > 8); if (!d && !p) { h.turn--; return 'خوراکی برای تعارف نداری.'; } if (d) { if (!--d.n) l.dishes.shift(); } else take(l, p.id, 1); if (rnd() < (d ? .35 + d.score / 160 : .3) - m.power * .04) { h.end = 'peace'; out.push(`${m.name} بو کشید، خورد، و آرام در تاریکی فرو رفت.`); learn(l, 'nego', 8); return out.join(' '); } out.push('بو کشید… و باز غرید.'); }
    else if (act === 'flee') { if (rnd() < .45 + sk * .03 + (h.hidden ? .35 : 0) + (l.buff && /چابکی|سبکی/.test(l.buff.name) ? .3 : 0) - m.power * .02) { h.end = 'flee'; return 'دویدی تا صدای نفسش پشت سرت خاموش شد.'; } out.push('راه گریز را بست.'); }
    else { h.turn--; return 'چه می‌کنی؟'; }
    if (hit && dmg) { h.hp = Math.max(0, h.hp - Math.round(dmg)); out.push(`(−${Math.round(dmg)})`); }
    if (dmg) h.hidden = false;
    if (h.hp <= 0) { h.end = 'win'; out.push(learn(l, 'hunt', 6 + m.power * 4)); return out.filter(Boolean).join(' '); }
    if (noisy) h.alert = true;
    if (h.alert && !h.hidden) {
      const def = (l.tools.shield ? power(l, 'shield') * 1.2 : 0) + sk * .4 + partyPower(l) * .25, bite = Math.max(1, Math.round((m.power * 3.1 + 3) * (.5 + rnd()) * (m.arcane ? 1 - gift(l, 'ward') * .07 : 1) - def));
      if (rnd() < .74 - sk * .012) { l.need.hp = clamp(l.need.hp - bite); if (l.tools.shield) wear(l, 'shield'); out.push(`${m.name} زخمی زد (−${bite}).`); } else out.push('از زیر ضربه‌اش لغزیدی.');
      if (l.need.hp <= 0) { h.end = 'dead'; out.push(fall(S)); }
    }
    return out.filter(Boolean).join(' ');
  }
  /* قصابی: گوشت و اجزای فروختنی */
  function butcher(S, id) {
    const l = S.life, m = MONSTERS[id], tool = l.tools.cleaver ? 1.3 : l.tools.knife ? 1 : .55, n = Math.max(1, Math.round((1 + m.hp / 13) * tool * (1 + gift(l, 'blade') * .12))), parts = Math.max(1, Math.round(m.parts.length * .6 * tool));
    add(l, 'm_' + id, n, S.day); l.mats[id] = (l.mats[id] || 0) + parts; l.seen[id] = 1; l.slain[id] = (l.slain[id] || 0) + 1; useGift(l, 'blade', 2);
    return { n, parts };
  }
  const matPrice = id => Math.round(4 + MONSTERS[id].power ** 1.9 * 2.2);

  /* ---------- مردم ---------- */
  function npc(S, key, i) {
    const h = (...k) => H(S, key, i, ...k), sex = i % 2 ? 'f' : 'm', castle = !W.tile(S.seed, ...at(key)).site, job = castle && i < 3 ? D.JOBS.noble : i === 0 ? D.JOBS.innkeep : i === 1 ? D.JOBS.smith : i === 2 ? D.JOBS.grocer : pickBy(h(1), Object.values(D.JOBS).filter(j => j.id !== 'noble' || h(9) < .3));
    const pair = i >= 2 && i + 1 < 40 ? (i % 2 ? i - 1 : i + 1) : null, wed = pair !== null && H(S, key, Math.min(i, pair), 8) < .5, house = pickBy(H(S, key, wed ? Math.min(i, pair) : i, 2), D.HOUSES);
    const id = key + '#' + i, m = S.life.npc[id] || { t: 0, k: 0, mem: [] }, span = Math.floor((S.day + h(3) * 40) / 40), fate = m.well > S.day ? .9 : H(S, key, i, span, 4);
    const now = fate < .07 ? 'سفر' : fate < .13 ? 'بیمار' : fate < .2 ? 'پولدار' : fate < .27 ? 'بدهکار' : fate < .33 ? 'عاشق' : '';
    return { id, key, i, name: `${pickBy(h(5), D.NAMES[sex])} ${house}`, sex, age: Math.floor(17 + h(6) * 52 + (S.day - 1) / 360), race: h(7) < .7 ? 'human' : pickBy(h(10), ['elf', 'dwarf', 'peri', 'divzad', 'mahi']), job, temper: pickBy(h(11), Object.values(D.TEMPERS)), past: pickBy(h(12), D.HISTORY), wish: pickBy(h(13), D.WISHES),
      wealth: clamp(job.wealth + (now === 'پولدار' ? 2 : now === 'بدهکار' ? -2 : 0), 0, 8), family: wed ? pair : null, kids: wed ? Math.floor(H(S, key, Math.min(i, pair), 14) * 4) : 0, now, away: now === 'سفر', trust: m.t, like: m.k, mem: m.mem, met: !!S.life.npc[id] };
  }
  const memo = (S, p, text, t = 0, k = 0) => { const l = S.life, m = l.npc[p.id] = l.npc[p.id] || { t: 0, k: 0, mem: [] }, slow = t > 0 && l.c.weak === 'shy' ? .6 : 1, warm = t > 0 ? 1 + gift(l, 'tongue') * .06 + (l.c.race === 'peri' ? .15 : 0) : 1; m.t = clamp(m.t + t * slow * warm, -100, 100); m.k = clamp(m.k + k * slow * warm, -100, 100); if (text) { m.mem.unshift([S.day, text]); m.mem.length = Math.min(8, m.mem.length); } };
  /* هرکس در هر ساعت جایی است */
  function whereIs(S, p) { const h = S.life.min / 60, w = date(S.day).week; if (p.away) return 'سفر'; if (h < 6 || h >= 22.5) return 'خانه (خواب)'; if (p.now === 'بیمار') return 'خانه'; if (h >= 18) return p.i % 3 ? 'مسافرخانه' : 'خانه'; if (w === 6) return p.i % 2 ? 'میدان' : 'خانه'; return { inn: 'مسافرخانه', workshop: 'ابزارخانه', market: 'بازار', field: 'کشتزار', guild: 'انجمن', temple: 'درمانگاه', gate: 'دروازه', castle: 'قلعه' }[p.job.place]; }
  const folk = (S, key) => Array.from({ length: town(S, key).people }, (_, i) => npc(S, key, i));
  const view = p => p.trust >= 60 ? 'دوست دیرین' : p.trust >= 30 ? 'آشنای معتمد' : p.trust >= 8 ? 'خوش‌بین' : p.trust > -8 ? (p.met ? 'بی‌تفاوت' : 'غریبه') : p.trust > -40 ? 'بدگمان' : 'دشمن';
  /* گفت‌وگو: موضوع + حافظه + خلق‌وخو. خروجی متن؛ اثرها در حافظه می‌مانند */
  function talk(S, p, topic, arg = {}) {
    const l = S.life, r = arg.rnd || Math.random, first = !p.met, any = a => pickBy(r(), a), last = p.mem[0], ago = last ? S.day - last[0] : 0, today = p.mem.some(m => m[0] === S.day && m[1] === 'گپ زدیم'), hi = first ? `«${p.temper.hi}»` : p.trust < -20 ? '«باز تو؟»' : p.trust >= 50 ? `«${l.c.first || 'دوست من'}! دلم برایت تنگ شده بود.»` : `«${p.temper.hi}»`;
    const recall = last && ago > 0 && r() < .7 ? ` «${ago === 1 ? 'دیروز' : ago + ' روز پیش'} را یادم هست: ${last[1]}.»` : '';
    const mood = { سفر: '', بیمار: ' رنگش پریده و سرفه می‌کند.', پولدار: ' انگشتری نو در دستش برق می‌زند.', بدهکار: ' مدام به در نگاه می‌کند، انگار منتظر طلبکار است.', عاشق: ' حواسش جای دیگری است و بی‌دلیل لبخند می‌زند.' }[p.now] || '';
    if (topic === 'greet') { memo(S, p, today ? '' : 'گپ زدیم', today ? 0 : 2, today ? 0 : 1); return hi + recall + mood; }
    if (topic === 'news') { const t = town(S, p.key); memo(S, p, '', 0, 0); return `«${t.event ? `${t.event[0]}؛ ${t.event[2]}.` : 'اینجا خبری نیست، شکر.'} ${any(D.RUMOR)}»`; }
    if (topic === 'self') { memo(S, p, 'از زندگی‌ام پرسیدی', today ? 0 : 2, 1); return `«${p.age} سال دارم و ${p.job.name}‌ام.» ${p.trust >= 8 || r() < .5 ? `بعد آهسته‌تر گفت: «${p.past[1]}… بگذریم.»` : 'بیشتر نگفت؛ هنوز تو را نمی‌شناسد.'}`; }
    if (topic === 'family') { memo(S, p, '', 0, 1); if (p.family === null) return '«تنها زندگی می‌کنم. یک گربه هست که گاهی می‌آید.»'; const q = npc(S, p.key, p.family); return `«همسرم ${q.name}، ${q.job.name} است${p.kids ? `. ${p.kids} بچه داریم و یک کاسه کم` : '. خانه‌مان ساکت است'}.»`; }
    if (topic === 'wish') { if (p.trust < 5) return '«هنوز آن‌قدر نمی‌شناسمت.»'; memo(S, p, 'آرزویم را به تو گفتم', today ? 0 : 1, 2); return `نگاهش دور شد: «همیشه خواسته‌ام… می‌دانی، ${p.wish[1]}.»`; }
    if (topic === 'joke') { const ok = r() < .45 + skill(l, 'nego') * .04 + (p.temper.id === 'jolly' ? .25 : p.temper.id === 'proud' ? -.25 : 0); memo(S, p, ok ? 'خندیدیم' : 'شوخی بی‌مزه‌ای کردی', today ? 0 : ok ? 3 : -2, ok ? 3 : -1); return ok ? 'زد زیر خنده و دستش را روی میز کوبید: «این را به همه می‌گویم!»' : 'سکوت. مگسی از میانتان گذشت.'; }
    if (topic === 'insult') { memo(S, p, 'به من توهین کردی', -14, -12); S.rep = Math.max(0, S.rep - 1); return p.temper.id === 'shy' ? 'چشم‌هایش پر شد و رفت.' : '«این را یادم می‌ماند.» و پشت کرد. چند نفر دیگر هم شنیدند.'; }
    if (topic === 'dish') { const d = arg.dish, gain = Math.round((d.score - 38) / 5) + (p.wish[2] === 'dish' ? 5 : 0); memo(S, p, `${d.name} را با من قسمت کردی`, gain, gain); return d.score >= 70 ? `لقمه‌ی اول را که خورد، ساکت شد. بعد: «${p.temper.thanks} این… این را کجا یاد گرفتی؟»` : d.score >= 40 ? `«${p.temper.thanks}» و ته کاسه را با نان پاک کرد.` : 'مؤدبانه جوید و زیرچشمی دنبال سگ گشت.'; }
    if (topic === 'gold') { const g = arg.n, up = Math.min(14, Math.round(g / Math.max(2, p.wealth * 2)) + (p.wish[2] === 'gold' ? 3 : 0)); memo(S, p, `${g} سکه کمکم کردی`, up, Math.ceil(up / 2)); return p.temper.id === 'proud' ? '«صدقه نمی‌خواهم… قرض حسابش می‌کنم.»' : `«${p.temper.thanks}» سکه‌ها را در مشت فشرد.`; }
    if (topic === 'recipe') { if (p.trust < 22) return '«دستور غذا؟ آن را به هرکسی نمی‌گویند.»'; const left = Object.keys(RECIPES).filter(x => !l.book.includes(x)); if (!left.length) return '«تو که همه را بلدی!»'; if (p.mem.some(m => m[1] === 'دستوری یادت دادم')) return '«همان یکی را داشتم.»'; const id = pickBy(H(S, p.key, p.i, 30), left); l.book.push(id); memo(S, p, 'دستوری یادت دادم', 2, 2); return `نزدیک‌تر آمد: «${RECIPES[id].name}. ${RECIPES[id].note}. مادرم ${RECIPES[id].need.map(n => n.map(needName).join(' یا ')).join('، ')} می‌ریخت.»`; }
    if (topic === 'join') { if (!['hunter', 'guard', 'minstrel', 'carter', 'cookhand'].includes(p.job.id)) return '«من؟ سفر؟ کارم اینجاست.»'; if (p.trust < 25) return '«هنوز جانم را به تو نمی‌سپارم.»'; if (l.party.length >= 3) return '«گروهت پر است.»'; if (l.party.some(x => x.id === p.id)) return '«همین حالا هم کنارت هستم!»'; l.party.push({ id: p.id, name: p.name, job: p.job.id, wage: 4 }); memo(S, p, 'همسفر شدیم', 5, 5); return '«روزی چهار سکه و سهمی از دیگ. کی راه می‌افتیم؟»'; }
    if (topic === 'partner') { if (p.trust < 45) return '«شراکت، نمک‌خوردن می‌خواهد. زود است.»'; if (p.partner || (l.npc[p.id] || {}).partner) return '«ما که شریکیم!»'; memo(S, p, 'شریک شدیم', 6, 4); l.npc[p.id].partner = 1; return `دستت را فشرد: «در ${townName(S, p.key)} هرچه بسازی، یک‌چهارم خرجش با من.»`; }
    if (topic === 'sorry') { memo(S, p, 'عذر خواستی', p.trust < 0 ? 6 : 1, 2); return p.trust < 0 ? '«…باشد. ولی چشمم به توست.»' : '«برای چه؟ بیا، فراموش کن.»'; }
    memo(S, p, '', 0, 0); return any(['«جالب است. ادامه بده.»', '«راستش نفهمیدم، ولی لحنت را دوست دارم.»', '«در این باره باید فکر کنم.»', '«اینجا کسی از این حرف‌ها نمی‌زند.»']);
  }
  const ez = n => /ه$/.test(n) ? n + '‌ی' : n;
  const needName = w => w[0] === '@' ? { '@meat': 'گوشت', '@veg': 'سبزی', '@fruit': 'میوه', '@grain': 'غله', '@spice': 'ادویه', '@fish': 'ماهی', '@dragon': 'گوشت اژدر' }[w] : FOOD[w].name;
  const partnerIn = (l, key) => Object.entries(l.npc).some(([id, m]) => m.partner && id.startsWith(key + '#'));

  /* ---------- مأموریت‌ها؛ فقط با پذیرفتن بازیکن آغاز می‌شوند ---------- */
  function board(S, key) {
    const span = Math.floor((S.day + H(S, key, 640) * 3) / 3), castle = !W.tile(S.seed, ...at(key)).site, out = [];
    for (let i = 0; i < 6; i++) {
      const h = (...k) => H(S, key, span, i, 641, ...k), p = npc(S, key, Math.floor(h(1) * town(S, key).people)), type = castle && i < 3 ? 'noble' : pickBy(h(2), ['fetch', 'hunt', 'herbs', 'dish', 'trade', 'explore', 'help', 'guild', 'fetch', 'dish']);
      const q = { id: `${key}|${span}|${i}`, key, who: p.name, npc: p.i, type, until: S.day + 6 + Math.floor(h(3) * 7) };
      if (type === 'fetch' || type === 'herbs') { const list = type === 'herbs' ? ['herbs', 'wildmush', 'berry'] : ['onion', 'rice', 'cheese', 'honey', 'lentil', 'egg', 'lamb', 'apple', 'flour']; q.item = pickBy(h(4), list); q.n = 3 + Math.floor(h(5) * 5); q.gold = Math.round(FOOD[q.item].price * q.n * 1.5 + 8); q.text = `${q.n} واحد ${FOOD[q.item].name} بیاور`; }
      else if (type === 'hunt' || type === 'guild') { const far = 1 + Math.floor(W.dist(...at(key)) / 5) + (type === 'guild' ? 2 : 1), pool = Object.values(MONSTERS).filter(m => m.power <= far); q.monster = pickBy(h(4), pool).id; q.n = type === 'guild' ? 2 : 1; q.from = -1; q.gold = Math.round((MONSTERS[q.monster].power ** 1.6 * 9 + 14) * q.n); q.text = `${q.n} ${MONSTERS[q.monster].name} شکار کن`; }
      else if (type === 'dish' || type === 'noble') { q.min = type === 'noble' ? 58 + Math.floor(h(4) * 22) : 32 + Math.floor(h(4) * 20); q.n = type === 'noble' ? 2 : 1; q.recipe = h(5) < .4 ? pickBy(h(6), Object.keys(RECIPES).slice(0, type === 'noble' ? 23 : 12)) : null; q.gold = Math.round(q.min * (type === 'noble' ? 2.4 : .55) + (q.recipe ? 18 : 0)); q.text = `${q.n} پرس ${q.recipe ? RECIPES[q.recipe].name : 'غذای گرم'} با کیفیت دست‌کم ${q.min}${type === 'noble' ? ' برای سفره‌ی خان' : ''}`; }
      else if (type === 'trade') { let to = null; for (let k = 0; k < 90 && !to; k++) { const [x, y] = at(key), nx = x + Math.floor(h(7, k) * 13) - 6, ny = y + Math.floor(h(8, k) * 13) - 6; if (isTown(S.seed, nx, ny) && (nx !== x || ny !== y)) to = W.key(nx, ny); } if (!to) continue; q.item = pickBy(h(4), ['salt', 'rice', 'honey', 'cheese', 'cumin']); q.n = 4; q.to = to; const [a, b] = [at(key), at(to)], d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); q.gold = Math.round(FOOD[q.item].price * q.n * 1.4 + d * 6); q.until += d; q.text = `${q.n} واحد ${FOOD[q.item].name} تهیه کن و به ${townName(S, to)} برسان`; }
      else if (type === 'explore') { const [x, y] = at(key); let to = null; for (let k = 0; k < 90 && !to; k++) { const nx = x + Math.floor(h(7, k) * 13) - 6, ny = y + Math.floor(h(8, k) * 13) - 6; const pl = place(S.seed, nx, ny); if (pl && pl.id !== 'castle') to = [nx, ny, pl.id]; } if (!to) continue; q.to = W.key(to[0], to[1]); q.place = to[2]; q.gold = 24 + PLACES[to[2]].danger * 14; q.text = `${ez(PLACES[to[2]].name)} نزدیک را بشناس و خبر بیاور`; }
      else { q.hours = 3 + Math.floor(h(4) * 4); q.gold = q.hours * 3; q.text = `${q.hours} ساعت به ${p.name} کمک کن`; }
      out.push(q);
    }
    return out.filter(q => !S.life.doneQ[q.id] && !S.life.quests.some(x => x.id === q.id));
  }
  function accept(S, id) { const q = board(S, W.key(...S.pos)).find(x => x.id === id); if (!q) return null; if (q.monster) q.from = S.life.slain[q.monster] || 0; S.life.quests.push(q); return q; }
  function ready(S, q) {
    const l = S.life, here = W.key(...S.pos);
    if (q.type === 'trade') return here === q.to && have(l, q.item) >= q.n; if (here !== q.key) return false;
    if (q.item) return have(l, q.item) >= q.n; if (q.monster) return (l.slain[q.monster] || 0) - q.from >= q.n;
    if (q.min) return l.dishes.filter(d => d.score >= q.min && (!q.recipe || d.recipe === q.recipe)).reduce((s, d) => s + d.n, 0) >= q.n;
    if (q.type === 'explore') return !!q.seen; return true;
  }
  function complete(S, id) {
    const l = S.life, q = l.quests.find(x => x.id === id); if (!q || !ready(S, q)) return '';
    if (q.item) take(l, q.item, q.n);
    if (q.min) { let n = q.n; for (const d of l.dishes) if (d.score >= q.min && (!q.recipe || d.recipe === q.recipe)) { const k = Math.min(n, d.n); d.n -= k; n -= k; } l.dishes = l.dishes.filter(d => d.n > 0); }
    l.quests = l.quests.filter(x => x !== q); l.doneQ[id] = S.day; S.gold += q.gold; S.rep += q.type === 'noble' ? 5 : 2;
    memo(S, npc(S, q.key, q.npc), 'قولت را نگه داشتی', 9, 6); if (q.min) l.brand.fame = clamp(l.brand.fame + 1.5, 0, 500);
    return learn(l, q.monster ? 'hunt' : q.min ? 'cook' : q.type === 'trade' ? 'trade' : 'nego', 10);
  }

  /* ---------- همراهان ---------- */
  function palMeet(S, ctx, rnd = Math.random) {
    const l = S.life, w = weather(S.seed, S.day, ...S.pos), b = W.tile(S.seed, ...S.pos).biome, p = place(S.seed, ...S.pos), un = id => !l.pals[id];
    if (un('akhgar') && ctx === 'fire' && S.day >= 2 && rnd() < .4) return 'akhgar';
    if (un('abrak') && ctx === 'walk' && (['rain', 'fog', 'cloud'].includes(w)) && (b === 'marsh' || p && ['river', 'lake'].includes(p.id)) && rnd() < .4) return 'abrak';
    if (un('tondar') && ctx === 'walk' && ['rain', 'storm'].includes(w) && (b === 'forest' || p && p.id === 'magic') && rnd() < .22) return 'tondar';
    return null;
  }
  function feedPal(S, id, dish) {
    const p = S.life.pals[id], q = PALS[id], love = dish.taste.includes(q.like), hate = dish.taste.includes(q.hate), up = Math.round(dish.score / 14 + (love ? 5 : 0) - (hate ? 7 : 0));
    p.hunger = clamp(p.hunger - dish.fill * 1.8 / q.hunger); p.bond = clamp(p.bond + up); p.mem.unshift([S.day, `${dish.name} (${dish.score})`]); p.mem.length = Math.min(6, p.mem.length); p.xp += 2;
    return hate ? `${q.name} یک لقمه خورد و کاسه را آرام پس زد. «نه. این نه.»` : love && dish.score > 55 ? `${q.name} چشم‌هایش را بست. مدت درازی چیزی نگفت و کاسه را تا ته پاک کرد.` : `${q.name} خورد و سری تکان داد.`;
  }

  /* ---------- کسب‌وکار ---------- */
  const SHOPS = { stall: { name: 'دکه‌ی غذا', cost: 140, rent: 3, seats: 9 }, rest: { name: 'رستوران', cost: 620, rent: 10, seats: 26 }, store: { name: 'مغازه‌ی خوراک', cost: 160, rent: 5, seats: 0 }, farm: { name: 'کشتزار', cost: 110, rent: 2, seats: 0 } };
  const shopCost = (S, key, type, level = 0) => Math.round(SHOPS[type].cost * (level ? .8 * (level + 1) : 1) * (.8 + town(S, key).rich * .25) * (partnerIn(S.life, key) ? .75 : 1));
  function openShop(S, key, type) { const l = S.life, c = shopCost(S, key, type); if (S.gold < c || l.shops.some(s => s.key === key && s.type === type)) return null; S.gold -= c; const s = { id: l.next++, key, type, lv: 1, menu: [], cooks: [], stock: {}, fame: 5, plot: null, box: 0, last: 'تازه باز شده' }; l.shops.push(s); return s; }
  const dishCost = m => m.cost * 1.1;
  /* یک روز کار، چه بازیکن آنجا باشد چه نباشد */
  function shopDay(S, s) {
    const l = S.life, t = town(S, s.key), T = SHOPS[s.type], w = weather(S.seed, S.day, ...at(s.key)), mg = skill(l, 'manage'); let net = -T.rent * s.lv;
    for (const c of s.cooks) net -= c.wage;
    if (s.type === 'stall' || s.type === 'rest') {
      const cap = T.seats * s.lv, hands = s.cooks.reduce((a, c) => a + 10 + c.skill, 0), folks = t.size * (.45 + (s.fame + l.brand.fame * .4) / 55) * (['storm', 'snow'].includes(w) ? .6 : 1) * (date(S.day).week === 4 ? 1.3 : 1) * (t.event && /جشن/.test(t.event[0]) ? 1.5 : 1);
      const n = !s.menu.length || !s.cooks.length ? 0 : Math.floor(Math.min(cap, hands, folks * (.75 + H(S, s.key, S.day, s.id) * .5)));
      if (n) {
        const q = s.cooks.reduce((a, c) => a + c.skill, 0) / s.cooks.length; let score = 0;
        for (let i = 0; i < n; i++) { const m = s.menu[i % s.menu.length], k = m.score * .72 + q * 2.4; score += k; net += Math.max(1, m.cost * ((s.type === 'rest' ? .7 : .52) + k / 85) + k / 20) * (s.type === 'rest' ? 1.5 : 1) * (1 + mg * .015) * Math.min(s.type === 'rest' ? 1.25 : 1.1, t.rich) - dishCost(m); }
        score /= n; s.fame = clamp(s.fame + (score - 46) / 22, 0, 100); l.brand.fame = clamp(l.brand.fame + (score - 50) / 160, 0, 500); s.last = `${n} مشتری، سود ${Math.round(net)}`; for (const c of s.cooks) c.skill = Math.min(20, c.skill + .03);
      } else { s.fame = clamp(s.fame - .5); s.last = !s.menu.length ? 'منو خالی است' : !s.cooks.length ? 'آشپز نداری' : 'بی‌مشتری'; }
    } else if (s.type === 'store') {
      let n = 6 * s.lv + Math.floor(mg / 2), sold = 0;
      for (const id of Object.keys(s.stock)) while (n > 0 && s.stock[id] > 0 && (H(S, s.key, S.day, code(id), n) < .85)) { s.stock[id]--; n--; sold++; net += price(S, s.key, id) * (1.05 + haggle(l)); }
      for (const id in s.stock) if (!s.stock[id]) delete s.stock[id];
      s.last = sold ? `${sold} قلم فروخت` : 'قفسه خالی است';
    } else if (s.plot) { const p = s.plot, se = date(S.day).season; if (se !== 3) p.grow += 1 + (weather(S.seed, S.day, ...at(s.key)) === 'rain' ? .4 : 0) - (weather(S.seed, S.day, ...at(s.key)) === 'heat' ? .3 : 0); s.last = p.grow >= 9 ? 'رسیده؛ درو کن' : `رشد ${Math.round(p.grow / 9 * 100)}٪`; }
    s.box += net; return net;
  }
  function harvest(S, s) { const l = S.life, p = s.plot; if (!p || p.grow < 9) return 0; const n = Math.round((8 + skill(l, 'farm') * 1.2) * s.lv * (l.tools.hoe ? 1.25 : 1)); add(l, p.crop, n, S.day); s.plot = null; learn(l, 'farm', 14); return n; }

  /* بهای هر پرس غذا سر گذر؛ فروش پیاپی آن را پایین می‌آورد */
  const dishPrice = (S, key, d) => Math.max(1, Math.round(d.value * town(S, key).rich * (.92 + haggle(S.life)) * clamp(1 + traded(S, key, 'dish') * .03, .4, 1) * (1 + Math.min(.4, S.life.brand.fame / 250))));
  /* آشپزهای جویای کار */
  const cooks = (S, key) => [0, 1, 2].map(i => { const h = (...k) => H(S, key, Math.floor(S.day / 5), i, 670, ...k), sk = Math.round(2 + h(1) * 9); return { id: `${key}~${Math.floor(S.day / 5)}~${i}`, name: `${pickBy(h(2), D.NAMES[i % 2 ? 'f' : 'm'])} ${pickBy(h(3), D.HOUSES)}`, skill: sk, wage: 3 + Math.round(sk * .55) }; });
  /* قرارداد هفتگی با کسی که به تو اعتماد دارد */
  function contract(S, p) {
    const l = S.life, item = pickBy(H(S, p.key, p.i, 671), ['rice', 'flour', 'cheese', 'onion', 'honey', 'egg', 'lentil', 'cumin']), n = 5 + Math.floor(H(S, p.key, p.i, 672) * 6);
    if (p.wealth < 3) return { text: '«من؟ قرارداد؟ پول نان خودم را هم به‌زور دارم.»' };
    if (p.trust < 18) return { text: '«قرارداد را با کسی می‌بندم که بشناسمش.»' };
    if (l.contracts.some(c => c.key === p.key && c.npc === p.i)) return { text: '«ما که قرارداد داریم.»' };
    return { item, n, gold: Math.round(FOOD[item].price * n * 1.55 + 4), key: p.key, npc: p.i, who: p.name, next: S.day + 7, done: 0, miss: 0 };
  }
  /* مسابقه‌ی آشپزی آرام‌روزها */
  const rivals = (S, key) => [0, 1, 2].map(i => { const p = npc(S, key, 3 + i); return { name: p.name, score: Math.round(38 + H(S, key, S.day, i, 673) * 34 + Math.min(14, W.dist(...at(key)) * .8)) }; });
  function contest(S, key, dish) {
    const l = S.life, list = [...rivals(S, key), { name: l.c.first || 'تو', score: dish.score, me: true }].sort((a, b) => b.score - a.score), rank = list.findIndex(x => x.me) + 1, prize = [60, 25, 10, 0][rank - 1];
    l.contest = S.day; S.gold += prize; S.rep += [6, 3, 1, 0][rank - 1]; l.brand.fame = clamp(l.brand.fame + [10, 4, 1, 0][rank - 1], 0, 500);
    return { list, rank, prize, learnt: learn(l, 'cook', 24 - rank * 4) };
  }

  /* ---------- بامداد ---------- */
  function dayTurn(S) {
    const l = S.life, out = [];
    if (gift(l, 'pocket') && weight(l) <= capacity(l)) { for (const p of l.pack) p.born++; for (const d of l.dishes) d.born++; }
    const rotten = l.pack.filter(p => freshness(S, p) <= 0 && FOOD[p.id].days < 400); if (rotten.length) { l.pack = l.pack.filter(p => !rotten.includes(p)); out.push(`🪰 گندید: ${rotten.map(p => FOOD[p.id].name).join('، ')}.`); }
    l.dishes = l.dishes.filter(d => S.day - d.born < 6);
    if (l.ill && S.day >= l.ill.until) { out.push(`${l.ill.name} گذشت.`); l.ill = null; }
    if (l.buff && S.day > l.buff.until) l.buff = null;
    for (const s of l.shops) shopDay(S, s);
    for (const c of l.contracts.slice()) if (S.day >= c.next) {
      if (take(l, c.item, c.n)) { S.gold += c.gold; c.done++; c.next += 7; out.push(`📜 پیک ${c.n} ${FOOD[c.item].name} را برد و ${c.gold} سکه آورد.`); memo(S, npc(S, c.key, c.npc), 'سر قرارداد ماندی', 3, 1); learn(l, 'trade', 6); }
      else { c.miss++; c.next += 7; memo(S, npc(S, c.key, c.npc), 'بار قرارداد نرسید', -10, -5); out.push(`📜 بار ${c.who} نرسید!`); if (c.miss > 1) { l.contracts = l.contracts.filter(x => x !== c); out.push('قرارداد لغو شد.'); } }
    }
    for (const q of l.quests.filter(q => S.day > q.until)) { memo(S, npc(S, q.key, q.npc), 'قولت را شکستی', -9, -5); S.rep = Math.max(0, S.rep - 1); out.push(`⌛ مهلت «${q.text}» گذشت.`); } l.quests = l.quests.filter(q => S.day <= q.until);
    for (const p of l.party.slice()) if (S.gold >= p.wage) S.gold -= p.wage; else { l.party = l.party.filter(x => x !== p); out.push(`${p.name} مزد نگرفت و رفت.`); }
    for (const [id, p] of Object.entries(l.pals)) {
      const q = PALS[id], h = L.hash(S.seed, S.day, code(id), 660);
      if (p.away) { if (S.day >= p.away) { p.away = 0; p.hunger = 40; out.push(`${q.name} برگشت و چیزی نگفت.`); } continue; }
      p.hunger = clamp(p.hunger + 14 * q.hunger); if (!p.joined) continue;
      if (p.hunger >= 95) { p.bond = clamp(p.bond - 6); if (p.bond < 12 || h < .3) { p.away = S.day + 3; out.push(`${q.name} گرسنه بود؛ شبانه رفت تا خودش چیزی پیدا کند.`); continue; } }
      if (id === 'abrak') { const k = waterMax(l) - have(l, 'water'); if (k > 0) add(l, 'water', Math.min(k, 3 + Math.floor(p.bond / 25)), S.day); l.need.clean = clamp(l.need.clean + 10); if (p.bond > 60) l.need.hp = clamp(l.need.hp + 12); }
      if (id === 'tondar' && h < .3) { const b = W.tile(S.seed, ...S.pos).biome, m = Object.values(MONSTERS).filter(x => x.lands.includes(b) && x.power <= 4); if (m.length) { const x = pickBy(L.hash(S.seed, S.day, 661), m); add(l, 'm_' + x.id, 2, S.day); out.push(`تندر سحر به شکار رفته بود؛ ${x.name} را کنار اجاق گذاشت.`); } }
      if (id === 'akhgar' && h < .25) { add(l, 'wood', 2, S.day); out.push('اخگرک هیزم آورد و گفت «اتفاقی پیدا شد».'); }
      p.xp++;
    }
    for (const k of Object.keys(l.traded)) if (Math.abs(l.traded[k][0] * Math.pow(.78, S.day - l.traded[k][1])) < .3) delete l.traded[k];
    return out;
  }
  /* خطر شب در طبیعت */
  function nightRisk(S) { const l = S.life, p = place(S.seed, ...S.pos); return clamp(.3 + (p ? p.danger * .05 : 0) + Math.min(.2, W.dist(...S.pos) * .01) - (l.fire > 0 ? .13 : 0) - (l.tools.tent ? .06 : 0) - skill(l, 'survive') * .015 - (l.pals.tondar && l.pals.tondar.joined ? .15 : 0) - l.party.length * .04, .02, .7); }

  /* ---------- فهم فرمان آزاد ----------
     جمله‌ی فارسی → { do, n, who, item, … }؛ اگر چیزی نفهمید do = null */
  const digits = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/[َُِّ]/g, '');
  const NUM = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10, نیم: .5 };
  function parse(text) {
    const s = ' ' + digits(text).replace(/[.،!؟?«»]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', has = (...w) => w.some(x => s.includes(x)), num = +(s.match(/\d+/) || [])[0] || Object.entries(NUM).map(([k, v]) => s.includes(` ${k} `) ? v : 0).find(Boolean) || 0;
    const plain = x => digits(x), find = (list, name = 'name') => list.filter(x => s.includes(plain(x[name]))).sort((a, b) => b[name].length - a[name].length)[0];
    const item = find(Object.values(FOOD)) || Object.values(FOOD).find(f => s.includes(` ${plain(f.name).split(' ')[0]} `) && !['سبزی', 'آب', 'سس'].includes(plain(f.name).split(' ')[0])) || (has(' آب ') ? FOOD.water : null), tool = find(Object.values(TOOLS)), pal = Object.entries(PALS).find(([, p]) => s.includes(plain(p.name)));
    const dir = has('شمال', 'بالا') ? [0, -1] : has('جنوب', 'پایین') ? [0, 1] : has('شرق', ' راست') ? [1, 0] : has('غرب', ' چپ') ? [-1, 0] : null;
    const r = (what, more = {}) => ({ do: what, n: num, item: item && item.id, tool: tool && tool.id, pal: pal && pal[0], dir, text: s.trim(), ...more });
    if (has('معجون', 'گلاب', 'عرق', 'آبگون') && has('بنوش', 'بخور', 'سر بکش')) return r('vials');
    if (has('بخواب', 'خوابید', 'می خوابم', 'چرت')) return r('sleep'); if (has('آتش روشن', 'آتش درست', 'اجاق روشن', 'آتیش')) return r('fire');
    if (has('اردو', 'کمپ', 'چادر بزن', 'چادر می زن')) return r('camp'); if (has('استراحت', 'بنشین', 'می نشینم', 'صبر', 'منتظر')) return r('rest');
    if (has('فحش', 'توهین', 'ناسزا', 'مسخره')) return r('talk', { topic: 'insult' }); if (has('جوک', 'شوخی', 'بخندان')) return r('talk', { topic: 'joke' }); if (has('عذر', 'ببخش', 'معذرت')) return r('talk', { topic: 'sorry' });
    if (has('شریک', 'شراکت')) return r('talk', { topic: 'partner' }); if (has('همسفر', 'همراهم بیا', 'با من بیا', 'استخدام کن') && !has('آشپز')) return r('talk', { topic: 'join' });
    if (has('آرزو')) return r('talk', { topic: 'wish' }); if (has('خانواده', 'همسر', 'بچه')) return r('talk', { topic: 'family' }); if (has('خبر', 'شایعه', 'چه خبر')) return r('talk', { topic: 'news' }); if (has('دستور') && has('یاد', 'بپرس', 'بگو')) return r('talk', { topic: 'recipe' });
    if (pal && has('غذا', 'بده', 'سیر')) return r('feedpal'); if (pal) return r('pal'); if (has('حرف بزن', 'صحبت', 'سلام', 'گپ', 'بپرس', 'گفتگو', 'گفت و گو')) return r('talk', { topic: 'greet' });
    if (has('گلاب', 'تقطیر', 'انبیق', 'عرق بگیر', 'آبگون')) return r('still'); if (has('معجون', 'کیمیا', 'هاون')) return r('brew'); if (has('عطار')) return r('shop'); if (has('ویرانه')) return r('ruin'); if (has('کنام')) return r('lair');
    if (has('تعمیر')) return r('repair'); if (has('بفروش', 'می فروش', 'فروختن')) return r('sell'); if (has('بخر', 'خرید', 'می خرم')) return r('buy');
    if (has('بپز', 'آشپزی', 'می پزم', 'درست کن', 'کباب کن', 'سرخ کن')) return r('cook'); if (has('بنوش', 'می نوشم', 'آب بخور')) return r('drink'); if (has('بخور', 'می خورم', 'خوردن')) return r('eat');
    if (has('ماهیگیری', 'ماهی بگیر', 'ماهی می گیر')) return r('fish'); if (has('آب بردار', 'مشک', 'آب پر')) return r('water'); if (has('هیزم', 'چوب جمع')) return r('wood');
    if (has('شکار', 'بجنگ', 'می جنگم', 'حمله')) return r('hunt'); if (has('بچین', 'جمع کن', 'بگرد', 'جست و جو', 'گیاه')) return r('forage'); if (has('حمام', 'خودم را بشور', 'شست و شو', 'دوش', 'آب تنی')) return r('wash');
    if (has('کلنگ', 'معدن', 'سنگ بشکن', 'بکن')) return r('mine'); if (has('مسابقه')) return r('board');
    if (has('کار کن', 'کار می کنم', 'مزد')) return r('work'); if (has('آواز', 'ساز', 'برقص', 'رقص', 'قصه')) return r('perform'); if (has('دزدی', 'بدزد', 'کش برو')) return r('steal'); if (has('تمرین', 'ورزش', 'مدیتیشن')) return r('train');
    if (has('دعا', 'نیایش')) return r('pray'); if (has('بکار', 'کاشت', 'می کارم')) return r('plant'); if (has('درو')) return r('reap'); if (has('سیاه چال', 'غار', 'وارد شو', 'داخل')) return r('enter'); if (has('مأموریت', 'ماموریت', 'سفارش')) return r('board');
    if (dir || has('برو', 'راه بیفت', 'سفر', 'قدم بزن')) return r('walk', { dir }); if (has('نگاه', 'ببین', 'اطراف')) return r('look'); if (has('بساز', 'مغازه', 'رستوران', 'دکه', 'کشتزار')) return r('found'); return r(null);
  }
  const api = { fresh, begin, openAttar, attarRate, lv, skill, gift, learn, useGift, date, weather, ambient, daylight, add, have, take, freshness, weight, capacity, waterMax, getTool, wear, power, pass, sicken, fall, nearTown, place, isTown, townName, town, base, trade, price, haggle, buyAt, sellAt, stockOf, shelves, mirrorPrice, mirrorLimit, mirrorLeft,
    fits, covers, match, canUse, bestTool, zone, cook, cookTime, grade, eat, snack, partyPower, spawn, newHunt, danger, huntAct, butcher, matPrice, npc, memo, whereIs, folk, view, talk, needName, partnerIn, board, accept, ready, complete, palMeet, feedPal, ez, contract, contest, rivals, dishPrice, cooks, SHOPS, shopCost, openShop, shopDay, harvest, dayTurn, nightRisk, parse, clamp };
  if (node) module.exports = api; else root.V = api;
})(this);
