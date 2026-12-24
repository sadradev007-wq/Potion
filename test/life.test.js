// آزمون حالت زندگی آزاد: داده‌ها، زمان، آشپزی، بازار، شکار و مغازه
const test = require('node:test');
const assert = require('node:assert');
const dir = '../app/src/main/assets/www/';
global.LD = require(dir + 'life-data.js'); global.L = require(dir + 'logic.js'); global.W = require(dir + 'world.js');
const LD = global.LD, V = require(dir + 'life.js');

const born = (past = 'cook', seed = 7) => {
  const S = { seed, luck: seed, day: 1, gold: 500, rep: 0, pos: [0, 0], visited: {}, biz: { fleet: [] } };
  S.life = V.fresh(); Object.assign(S.life.c, { past, race: Object.keys(LD.RACES)[0], gifts: ['hand', 'eye'] }); V.begin(S); S.life.made = 1;
  return S;
};
const finite = o => typeof o === 'number' ? Number.isFinite(o) : !o || typeof o !== 'object' || Object.values(o).every(finite);
const plan = (items, more) => ({ items, method: 'kebab', wash: true, cut: 1, rest: 0, clean: false, plate: true, batch: 1, run: { acc: .8, done: 1 }, ...more });
const kebab = ['lamb', 'onion', 'salt'];
const stocked = () => { const S = born(); for (const t of Object.keys(LD.TOOLS)) V.getTool(S.life, t); for (const f of Object.keys(LD.FOOD)) V.add(S.life, f, 9, S.day); return S; };

test('هر دستور با خوراک‌های موجود پختنی است و همه‌ی عددها درست‌اند', () => {
  const S = stocked();
  for (const r of Object.values(LD.RECIPES)) for (const method of r.methods) {
    const items = [];
    for (const n of r.need) { const id = Object.keys(LD.FOOD).find(f => !items.includes(f) && n.some(w => V.fits(f, w))); assert.ok(id, r.id); items.push(id); }
    const d = V.cook(S, plan(items, { method }));
    assert.ok(finite(d) && d.value > 0 && d.score >= 0 && d.score <= 100, r.id + ' ' + method);
  }
});

test('پخت بزرگ پرس بیشتر می‌دهد، نه غذای بهتر یا پرس گران‌تر', () => {
  const S = stocked(), a = V.cook(S, plan(kebab)), b = V.cook(S, plan(kebab, { batch: 4 }));
  assert.ok(b.n >= a.n * 3); assert.strictEqual(b.score, a.score);
  // گرد شدن شمار پرس‌ها کمی جابه‌جا می‌کند، اما ارزش کل نباید باد کند
  assert.ok(Math.abs(b.cost * b.n - 4 * a.cost * a.n) < 1); assert.ok(b.value * b.n <= 4 * a.value * a.n * 1.1);
  assert.ok(V.cookTime(S.life, plan(kebab, { batch: 4 })) > V.cookTime(S.life, plan(kebab)));
});

test('اجرای بد، نشستن و زهر پیامد دارند', () => {
  const S = stocked(), good = V.cook(S, plan(kebab));
  assert.ok(V.cook(S, plan(kebab, { run: { acc: .1, done: 1.6 } })).score < good.score - 15);
  assert.ok(V.cook(S, plan(kebab, { run: { acc: .8, done: .3 } })).risk > .3);
  const m = Object.values(LD.MONSTERS).find(x => x.poison), id = Object.keys(LD.FOOD).find(f => LD.FOOD[f].monster === m.id);
  assert.ok(V.cook(S, plan([id, 'salt'])).risk > V.cook(S, plan([id, 'salt'], { clean: true })).risk);
});

test('فروش پیاپی غذا نرخ را می‌اندازد و تقاضا در چند روز برمی‌گردد', () => {
  const S = stocked(), d = V.cook(S, plan(kebab)); d.value = 100;
  const first = V.dishPrice(S, '0,0', d); V.trade(S, '0,0', 'dish', -10);
  const low = V.dishPrice(S, '0,0', d); assert.ok(low < first * .85);
  S.life.traded['0,0|dish'][1] -= 4; assert.ok(V.dishPrice(S, '0,0', d) > first * .95);
});

test('خرید و فروش بی‌درنگ هیچ خوراکی سود ندارد', () => {
  const S = born('trader'); S.life.skills.trade = S.life.skills.nego = 5000;
  for (const id of Object.keys(LD.FOOD)) assert.ok(V.sellAt(S, '0,0', id) <= V.buyAt(S, '0,0', id), id);
});

test('زمان می‌گذرد، روز ورق می‌خورد و گرسنگی واقعی است', () => {
  const S = born(), h = S.life.need.hunger; let days = 0;
  V.pass(S, 3 * 1440, { onDay: () => { S.day++; days++; } });
  assert.strictEqual(days, 3); assert.ok(S.life.min >= 0 && S.life.min < 1440);
  assert.ok(S.life.need.hunger > h && finite(S.life.need));
});

test('مردم ثابت‌اند و یادشان می‌ماند', () => {
  const S = born(), a = V.npc(S, '0,0', 1), t = a.trust; V.memo(S, a, 'کمکم کردی', 10, 5);
  const b = V.npc(S, '0,0', 1); assert.strictEqual(b.name, a.name); assert.ok(b.trust > t);
});

test('هر شکار پایان دارد و شکار بزرگ برای تازه‌کار مرگبار است', () => {
  let x = 1; const rnd = () => (x = x * 48271 % 2147483647) / 2147483647;   // تصادف ثابت
  const wins = id => { let w = 0; for (let i = 0; i < 60; i++) { const S = born('hunter', i + 1), h = V.newHunt(S, id); let k = 0; while (!h.end && k++ < 200) V.huntAct(S, h, 'strike', rnd); assert.ok(h.end, id); w += h.end === 'win'; } return w; };
  assert.ok(wins('dashtgoraz') > 30); assert.ok(wins('ajdarak') < 6);
});

test('جمله‌های آزاد به کار درست می‌رسند و جمله‌ی ناشناخته رد می‌شود', () => {
  for (const [text, act] of [['آب بنوش', 'drink'], ['شکار کن', 'hunt'], ['آتش روشن کن', 'fire']]) assert.strictEqual(V.parse(text).do, act, text);
  assert.ok(!V.parse('قغقغ زپرتک').do);
});

test('قرارداد، مسابقه، رقیب و آشپز داده‌ی درست می‌دهند', () => {
  const S = stocked(), l = S.life; l.dishes.push({ ...V.cook(S, plan(kebab)), n: 3 });
  assert.ok(V.cooks(S, '0,0').length > 0 && finite(V.cooks(S, '0,0')));
  assert.ok(finite(V.rivals(S, '0,0')));
  const c = V.contract(S, V.npc(S, '0,0', 0)); assert.ok(c && (c.text || c.item || c.id) && finite(c));
  const gold = S.gold, r = V.contest(S, '0,0', l.dishes[0]); assert.ok(r && finite(r) && S.gold >= gold);
});
