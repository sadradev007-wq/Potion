/* تجارت: نرخ شهرها، ارابه و کشتی، کاروان‌سرا و رشد دکان (بدون DOM) */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const L = node ? require('./logic.js') : root.L, W = node ? require('./world.js') : root.W, R = node ? require('./rare.js') : root.R;

  const GOODS = {
    salt: { name: 'نمک', icon: '🧂', price: 5 }, dates: { name: 'خرما', icon: '🌴', price: 7 }, copper: { name: 'مس', icon: '🥘', price: 11 },
    spice: { name: 'ادویه', icon: '🌶️', price: 15 }, turquoise: { name: 'فیروزه', icon: '💠', price: 20 }, silk: { name: 'ابریشم', icon: '🧵', price: 24 },
    china: { name: 'چینی', icon: '🏺', price: 27 }, carpet: { name: 'قالی', icon: '🟥', price: 30 }, pearl: { name: 'مروارید', icon: '⚪', price: 38 },
  };
  const HERBS = Object.keys(L.INGREDIENTS).filter(id => !L.INGREDIENTS[id].dried);
  const item = id => GOODS[id] || L.ing(id);
  // کم = ارزان در آن شهر، خواهان = گران. days: رفت‌وبرگشت
  const CITIES = [
    { id: 'kariz', name: 'کاریز', x: 330, y: 190, by: 'home', cheap: ['carpet', 'copper', 'mint', 'saffron', 'thistle'], dear: ['spice', 'silk', 'pearl', 'crystal'] },
    { id: 'esfahan', name: 'اصفهان', x: 215, y: 215, by: 'cart', days: 2, risk: .08, cheap: ['copper', 'china', 'rose'], dear: ['dates', 'turquoise', 'saffron', 'feather'] },
    { id: 'ray', name: 'ری', x: 225, y: 110, by: 'cart', days: 2, risk: .1, cheap: ['salt', 'anar', 'mushroom'], dear: ['copper', 'dates', 'mint', 'spice'] },
    { id: 'neyshabur', name: 'نیشابور', x: 440, y: 105, by: 'cart', days: 3, risk: .12, cheap: ['turquoise', 'crystal', 'borage'], dear: ['copper', 'dates', 'anar', 'china'] },
    { id: 'tabriz', name: 'تبریز', x: 95, y: 70, by: 'cart', days: 4, risk: .16, cheap: ['carpet', 'silk', 'valerian'], dear: ['copper', 'pearl', 'mint', 'crystal'] },
    { id: 'marv', name: 'مرو', x: 545, y: 60, by: 'cart', days: 4, risk: .2, cheap: ['silk', 'thistle', 'feather'], dear: ['carpet', 'copper', 'rose', 'dates'] },
    { id: 'balkh', name: 'بلخ', x: 650, y: 125, by: 'cart', days: 5, risk: .24, cheap: ['copper', 'spice', 'mushroom'], dear: ['turquoise', 'pearl', 'saffron', 'carpet'] },
    { id: 'siraf', name: 'سیراف', x: 250, y: 330, by: 'ship', days: 3, risk: .1, cheap: ['pearl', 'dates'], dear: ['copper', 'mushroom', 'borage', 'silk'] },
    { id: 'hormoz', name: 'هرمز', x: 380, y: 335, by: 'ship', days: 3, risk: .1, cheap: ['pearl', 'salt', 'spice'], dear: ['carpet', 'saffron', 'rose', 'turquoise'] },
    { id: 'basra', name: 'بصره', x: 100, y: 285, by: 'ship', days: 4, risk: .14, cheap: ['dates', 'anar'], dear: ['silk', 'china', 'valerian', 'copper'] },
    { id: 'zangbar', name: 'زنگبار', x: 130, y: 430, by: 'ship', days: 7, risk: .24, cheap: ['spice', 'feather'], dear: ['copper', 'china', 'carpet', 'mint'] },
    { id: 'gojarat', name: 'گجرات', x: 545, y: 325, by: 'ship', days: 6, risk: .2, cheap: ['spice', 'silk', 'borage'], dear: ['carpet', 'pearl', 'turquoise', 'thistle'] },
    { id: 'sarandib', name: 'سرندیب', x: 540, y: 435, by: 'ship', days: 8, risk: .26, cheap: ['pearl', 'spice', 'crystal'], dear: ['dates', 'salt', 'copper', 'saffron'] },
    { id: 'chin', name: 'چین', x: 670, y: 385, by: 'ship', days: 10, risk: .3, cheap: ['china', 'silk'], dear: ['turquoise', 'carpet', 'pearl', 'feather', 'saffron'] },
  ];
  const city = id => CITIES.find(c => c.id === id);

  const EVENTS = [
    ['عروسی شاهزاده است', ['silk', 'pearl', 'rose'], 1.6], ['تب همه‌گیر شده', ['mint', 'valerian', 'borage', 'spice'], 1.7], ['خشکسالی است', ['dates', 'anar', 'mint', 'mushroom'], 1.6],
    ['کشتی‌های پُربار رسیده‌اند', ['china', 'spice', 'silk'], .6], ['معدن تازه‌ای یافته‌اند', ['turquoise', 'copper', 'crystal', 'salt'], .6], ['نوروز نزدیک است', ['carpet', 'copper', 'rose', 'saffron'], 1.45],
    ['محصول فراوان بوده', ['saffron', 'thistle', 'mint', 'anar', 'dates'], .6], ['بیم جنگ است', ['salt', 'copper', 'dates', 'thistle'], 1.55], ['راهزنان راه را بسته‌اند', ['silk', 'spice', 'china', 'carpet'], 1.5],
    ['حاکم مالیات را بخشیده', ['carpet', 'silk', 'salt', 'pearl'], .75], ['کیمیاگران گرد آمده‌اند', ['crystal', 'feather', 'mushroom', 'valerian'], 1.6], ['جشنواره‌ی گل است', ['rose', 'borage', 'saffron'], 1.5],
  ];
  /* خبر چهارروزه‌ی یک جا؛ place آرایه‌ای از عددهاست */
  function event(seed, place, day) {
    const w = Math.floor((day + Math.floor(L.hash(seed, ...place, 70) * 4)) / 4);
    return L.hash(seed, ...place, w, 71) < .3 ? EVENTS[Math.floor(L.hash(seed, ...place, w, 72) * EVENTS.length)] : null;
  }
  const code = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
  /* ضریب نرخ یک قلم در یک جا: بومی ارزان، کمیاب گران، با نوسان روز و خبر بازار و اشباع */
  function rate(seed, place, id, day, cheap, dear, glut = 0) {
    if (GOODS[id]) glut *= .2;   // بازار کالای عمده دیرتر اشباع می‌شود
    const h = L.hash(seed, ...place, code(id), 73);
    const base = cheap ? .64 + h * .16 : dear ? 1.4 + h * .3 : .9 + h * .25;
    const ev = event(seed, place, day);
    return base * (1 + .1 * Math.sin(day * .8 + h * 6.28)) * (ev && ev[1].includes(id) ? ev[2] : 1) * Math.pow(.955, glut);
  }
  const SPREAD = .85;   // خرده‌فروشی: دلال سهمش را برمی‌دارد
  const buyAt = r => Math.max(1, Math.round(r)), sellAt = r => Math.max(1, Math.floor(r * SPREAD));
  function cityRate(seed, id, what, day, glut) {
    const i = CITIES.findIndex(c => c.id === id), c = CITIES[i], raw = what.replace('dry_', '');
    return item(what).price * rate(seed, [900 + i], what, day, c.cheap.includes(raw), c.dear.includes(raw), glut) * (c.dear.includes(raw) ? 1 + (c.days || 0) * .025 : 1);   // دورتر = مشتاق‌تر
  }
  /* نرخ مواد اولیه در یک آبادی: گیاه بومی زیست‌بوم ارزان است */
  function townRate(seed, t, id, day, glut) {
    const g = L.ing(id), native = g.rare === undefined ? W.BIOMES[t.biome].gather.includes(id.replace('dry_', '')) : R.LANDS[t.biome].includes(R.ORIGINS[R.split(g.rare).o]);
    const far = Math.min(.35, W.dist(t.x, t.y) * .012);
    return g.price * (rate(seed, [t.x, t.y], id, day, native, false, glut) + (native ? 0 : far + .15 * L.hash(seed, t.x, t.y, code(id), 74)));
  }

  /* ---------- رشد کسب‌وکار ---------- */
  const LEVELS = [
    { name: 'دکان کوچک', cost: 0, store: 30, fleet: 1, guests: 0, bonus: 0 },
    { name: 'حجره‌ی بازار', cost: 250, store: 70, fleet: 2, guests: 1, bonus: 0 },
    { name: 'تیمچه', cost: 900, store: 140, fleet: 3, guests: 1, bonus: .05 },
    { name: 'تجارت‌خانه', cost: 2600, store: 280, fleet: 5, guests: 2, bonus: .1 },
    { name: 'شاه‌بندر', cost: 7000, store: 600, fleet: 8, guests: 3, bonus: .15 },
  ];
  const VEHICLES = {
    cart: { name: 'ارابه', cost: 130, cap: 12, level: 0, wage: 3, base: 4 },
    ship: { name: 'کشتی', cost: 700, cap: 36, level: 1, wage: 5, base: 12 },
  };
  const NAMES = { cart: ['رهوار', 'گردباد', 'سنگ‌پشت', 'زرین‌چرخ', 'صبا', 'شبدیز', 'کوه‌پیما', 'دشت‌نورد'], ship: ['ناهید', 'سیمرغ دریا', 'مروارید', 'ناخدا رستم', 'آناهیتا', 'نهنگ', 'هما', 'باد موافق'] };
  const capacity = v => Math.round(VEHICLES[v.type].cap * (1 + .5 * v.level));
  const upgradeCost = v => Math.round(VEHICLES[v.type].cost * (.8 + v.level * .8));
  const STAFF = {
    clerk: { name: 'شاگرد', wage: 4, cost: 60, desc: 'هر روز ارزان‌ترین معجون قفسه را می‌فروشد' },
    guard: { name: 'سرنگهبان', wage: 5, cost: 90, desc: 'خطر همه‌ی سفرهای تجاری نصف می‌شود' },
    teller: { name: 'نقّال', wage: 4, cost: 80, desc: 'روزی یک مشتری بیشتر و هر سه روز یک آبرو' },
  };
  const innCost = (count, level = 0) => level ? 160 * (level + 1) + 60 * count : 180 + 110 * count;
  const innIncome = (days, level) => level * (6 + Math.min(14, days + 1));
  /* اشباع بازار: فروش بالا می‌برد، خرید پایین؛ هر روز ۱٫۵ واحد به تعادل برمی‌گردد. rec = [مقدار، روز] */
  const glutNow = (rec, day, id) => { if (!rec) return 0; const g = Math.max(0, Math.abs(rec[0]) - (GOODS[id] ? 6 : 1.5) * (day - rec[1])); return rec[0] < 0 ? -g : g; };

  /* ---------- سفر تجاری ---------- */
  const LOST = { cart: ['راهزنان گردنه را بسته بودند', 'چرخ ارابه در سیلاب شکست', 'توفان شن بار را پراکند', 'خراج‌گیر دروازه زورگو بود'], ship: ['توفان دریا بخشی از بار را برد', 'دزدان دریایی از مه بیرون آمدند', 'کشتی به صخره‌ی مرجانی سایید', 'آب شور به انبار کشتی نشست'] };
  const LUCK = ['خریداری شتاب‌زده همه را گران‌تر برداشت', 'جشن شهر بود و دست‌ها در جیب', 'رقیب نرسیده بود و بازار از آنِ ما شد', 'حاکم خودش برای بازدید بار آمد'];
  // متن، گزینه‌ی نخست [ضریب سود، خطر، روز]، گزینه‌ی دوم
  const DILEMMAS = {
    cart: [
      ['سر دوراهی: گردنه‌ی کوتاه پر از برف است و دشت دراز امن.', 'از گردنه', [1.15, .3, -1], 'از دشت', [1, 0, 1]],
      ['پیرزنی می‌خواهد تا شهر با ارابه بیاید و بقچه‌ای سنگین دارد.', 'سوارش کن', [1.12, .12, 0], 'عذر بخواه', [1, 0, 0]],
      ['کاروانی تشنه حاضر است نیمی از بار را همین‌جا گران بخرد.', 'بفروش', [1.18, .1, 0], 'نگه دار', [1, 0, 0]],
      ['چرخ جیرجیر می‌کند؛ نجار روستا یک روز وقت می‌خواهد.', 'تعمیر کن', [1, 0, 1], 'ادامه بده', [1.05, .3, 0]],
      ['دیده‌بان گرد سواران ناشناس را در افق می‌بیند.', 'پنهان شو', [1, 0, 1], 'با آن‌ها معامله کن', [1.3, .4, 0]],
    ],
    ship: [
      ['ناخدا می‌گوید باد تندی می‌آید: بادبان را بکشیم یا جمع کنیم؟', 'بکش!', [1.12, .3, -2], 'جمع کن', [1, 0, 1]],
      ['جزیره‌ای بی‌نام پیداست که از آن دود برمی‌خیزد.', 'پهلو بگیر', [1.35, .35, 1], 'بگذر', [1, 0, 0]],
      ['صدای آواز از زیر آب می‌آید و جاشوها گیج شده‌اند.', 'با موم گوش‌ها را ببند', [1, 0, 0], 'دنبال آواز برو', [1.4, .45, 0]],
      ['غواصی پیشنهاد می‌کند به‌جای کرایه، مروارید بگیرد.', 'بپذیر', [1.15, .15, 0], 'سکه بده', [1, 0, 0]],
      ['کشتی شکسته‌ای پیداست؛ سرنشینانش کمک می‌خواهند.', 'نجاتشان بده', [1.2, .1, 2], 'راهت را برو', [1, .05, 0]],
    ],
  };
  /* plan = { v, city, cargo:{قلم:شمار}, ret, guard } */
  const count = cargo => Object.values(cargo).reduce((a, b) => a + b, 0);
  const tripCost = (type, days, guard) => VEHICLES[type].base + VEHICLES[type].wage * days + (guard ? 6 + days * 2 : 0);
  const tripDays = (c, inn) => Math.max(1, c.days - (inn >= 2 ? 1 : 0));
  /* فروش یک بار در شهر؛ هر واحد نرخ همان قلم را ۱٪ می‌کاهد */
  function sellCargo(seed, cityId, cargo, day, bonus = 0) {
    let sum = 0;
    for (const [id, n] of Object.entries(cargo)) { const r = cityRate(seed, cityId, id, day) * .9 * (1 + bonus); for (let i = 0; i < n; i++) sum += r * Math.pow(.99, i); }
    return Math.round(sum);
  }
  function depart(plan, day, opt = {}) {
    const c = city(plan.city), days = tripDays(c, opt.inn), trip = { city: plan.city, cargo: { ...plan.cargo }, ret: plan.ret || null, start: day, back: day + days, risk: c.risk * (plan.guard ? .5 : 1) * (opt.guard ? .5 : 1) * (opt.inn ? .5 : 1), mult: 1, ask: null };
    if (days >= 2 && L.hash(opt.seed || 1, day, days, count(plan.cargo)) < .6) trip.ask = { day: day + Math.max(1, Math.floor(days / 2)), i: Math.floor(L.hash(opt.seed || 1, day, 5) * DILEMMAS[c.by].length) };
    return trip;
  }
  function answer(trip, second) {
    const d = DILEMMAS[city(trip.city).by][trip.ask.i], [m, risk, days] = d[second ? 4 : 2];
    trip.mult *= m; trip.risk = Math.min(.8, trip.risk + risk); trip.back += days; trip.ask = null;
  }
  /* پایان سفر. خروجی: { gold, back:{قلم:شمار}, lost, text } */
  function settle(seed, v, trip, rnd = Math.random, bonus = 0) {
    const c = city(trip.city), r = { gold: 0, back: {}, lost: 0, text: '' }, cargo = { ...trip.cargo };
    const x = rnd();
    let mult = trip.mult;
    if (x < trip.risk) {
      const part = .3 + rnd() * .3;
      for (const id in cargo) { const n = Math.ceil(cargo[id] * part); cargo[id] -= n; r.lost += n; }
      r.text = LOST[c.by][Math.floor(rnd() * 4)];
    } else if (x > .85) { mult *= 1.25; r.text = LUCK[Math.floor(rnd() * 4)]; }
    r.gold = Math.round(sellCargo(seed, trip.city, cargo, Math.floor((trip.start + trip.back) / 2), bonus) * mult);
    if (trip.ret) {
      const p = buyAt(cityRate(seed, trip.city, trip.ret, trip.back)), n = Math.min(capacity(v), Math.floor(r.gold / p));
      if (n > 0) { r.back[trip.ret] = n; r.gold -= n * p; }
    }
    return r;
  }
  const api = { GOODS, HERBS, CITIES, EVENTS, LEVELS, VEHICLES, NAMES, STAFF, DILEMMAS, item, city, event, rate, buyAt, sellAt, cityRate, townRate, capacity, upgradeCost, innCost, innIncome, glutNow, count, tripCost, tripDays, sellCargo, depart, answer, settle };
  if (node) module.exports = api; else root.T = api;
})(this);
