// آزمون ۴۰ میلیون سناریو، نرخ شهرها و تجارت
const test = require('node:test');
const assert = require('node:assert');
const dir = '../app/src/main/assets/www/';
const [L, W, S, T] = ['logic', 'world', 'scenes', 'trade'].map(f => require(dir + f + '.js'));

test('دست‌کم ۲۰ میلیون سناریوی یکتا', () => {
  assert.ok(S.TOTAL >= 20e6, String(S.TOTAL));
  assert.deepStrictEqual(S.EFFECTS.sort(), Object.keys(L.EFFECTS).sort());
  // پاره‌ها یکتا باشند و متن هر شماره از همان پاره‌ها ساخته شود، پس متن‌ها هم یکتایند
  const uniq = (a, n) => { assert.strictEqual(a.length, n); assert.strictEqual(new Set(a).size, n); };
  uniq(S.FOLK.map(f => f.name), 50); uniq(S.OPENINGS, 20); uniq(S.STAKES, 20); uniq(S.TWISTS.map(t => t.line), 10); uniq(Object.values(S.CAUSES).flat(), 200);
  const seen = new Set();
  for (let i = 0; i < 200000; i++) {
    const id = Math.floor(i * S.TOTAL / 200000), c = S.scene(id);
    assert.strictEqual(S.encode(S.decode(id)), id);
    assert.ok(c.face >= 1 && c.face <= 6 && c.text.includes(c.cause));
    seen.add(c.who + '|' + c.text);
  }
  assert.strictEqual(seen.size, 200000);
  assert.strictEqual(S.scene(S.TOTAL - 1).id, S.TOTAL - 1);
});

test('مشتری‌های پی‌درپی تکراری نیستند', () => {
  const m = { n: 0, e: {} }, seen = new Set(), last = {};
  for (let i = 0; i < 3000; i++) {
    const effect = S.EFFECTS[i % 10], c = S.scene(S.next(77, m, effect));
    assert.strictEqual(c.effect, effect);
    assert.ok(!seen.has(c.id)); seen.add(c.id);
    (last[effect] = last[effect] || []).push(c.cause);
  }
  // تا هر بیست ماجرای یک اثر گفته نشود، هیچ‌کدام بازنمی‌گردد
  for (const list of Object.values(last)) for (let k = 0; k + 20 <= list.length; k += 20) assert.strictEqual(new Set(list.slice(k, k + 20)).size, 20);
  const names = Array.from({ length: 50 }, (_, i) => S.scene(S.next(5, i ? names0 : (names0 = { n: 0, e: {} }), 'heal')).who);
  assert.strictEqual(new Set(names).size, 50);
});
let names0;

test('ماجراهای راه کامل‌اند', () => {
  const keys = ['gold', 'rep', 'food', 'salt', 'rare', 'herb', 'curse'];
  for (const [text, ...opts] of S.ROAD) {
    assert.ok(text && opts.length === 2);
    for (const [label, p, win, lose, good, bad] of opts) {
      assert.ok(label && good && p > 0 && p <= 1);
      assert.ok(p === 1 || bad, text);
      for (const k of [...Object.keys(win), ...Object.keys(lose)]) assert.ok(keys.includes(k));
    }
  }
  const m = {}; for (let i = 0; i < 100; i++) assert.ok(S.ROAD[S.road(3, m).q]);
});

test('یک قلم در جایی ارزان و در جایی گران است، ولی در یک جا سود رایگان نیست', () => {
  for (const id of [...Object.keys(T.GOODS), ...T.HERBS]) {
    const r = T.CITIES.map(c => T.cityRate(9, c.id, id, 5));
    assert.ok(Math.max(...r) / Math.min(...r) > 1.3, id);
    for (let day = 1; day < 40; day++) for (const c of T.CITIES) {
      // پس از خرید، بها بالا می‌رود (glut منفی) و همان لحظه فروختن زیان دارد
      assert.ok(T.sellAt(T.cityRate(9, c.id, id, day, -1)) <= T.buyAt(T.cityRate(9, c.id, id, day, 0)), id + c.id);
    }
  }
  for (const c of T.CITIES) for (const id of [...c.cheap, ...c.dear]) assert.ok(T.item(id), c.id + id);
  for (const [, ids] of T.EVENTS) for (const id of ids) assert.ok(T.item(id), id);
});

test('گیاه بومی آبادی ارزان‌تر از گیاه بیگانه است', () => {
  let native = 0, other = 0, a = 0, b = 0;
  for (let x = -20; x < 20; x++) for (let y = -20; y < 20; y++) {
    const t = W.tile(4, x, y); if (t.site !== 'village') continue;
    for (const id of T.HERBS) { const k = T.townRate(4, t, id, 3) / L.ing(id).price; if (W.BIOMES[t.biome].gather.includes(id)) { native += k; a++; } else { other += k; b++; } }
    assert.ok(T.townRate(4, t, 'g17', 3) > 0 && T.townRate(4, t, 'dry_mint', 3) > 0);
  }
  assert.ok(native / a < .85 && other / b > 1.1);
});

test('هر شهر دست‌کم یک صادرات سودده از کاریز دارد', () => {
  for (const c of T.CITIES.slice(1)) {
    const cap = T.VEHICLES[c.by].cap;
    const best = Math.max(...Object.keys(T.GOODS).map(id => {
      let sum = 0;
      for (let d = 1; d <= 40; d++) { let cost = T.tripCost(c.by, c.days); for (let i = 0; i < cap; i++) cost += T.buyAt(T.cityRate(9, 'kariz', id, d, -i)); sum += T.sellCargo(9, c.id, { [id]: cap }, d + 1) * (1 - c.risk * .45) - cost; }
      return sum / 40;
    }));
    assert.ok(best > 0, `${c.name}: ${best}`);
  }
});

test('سفر: راهی شدن، پیام، بازگشت با کالا و زیان', () => {
  const v = { id: 0, type: 'cart', level: 0 };
  const trip = T.depart({ city: 'marv', cargo: { carpet: 12 }, ret: 'silk', guard: false }, 10, { seed: 3 });
  assert.strictEqual(trip.back, 14);
  const ok = T.settle(3, v, trip, () => .5), bad = T.settle(3, v, { ...trip, ret: null }, () => 0), good = T.settle(3, v, { ...trip, ret: null }, () => .99);
  assert.ok(ok.back.silk > 0 && ok.back.silk <= 12 && ok.gold >= 0);
  assert.ok(bad.lost > 0 && bad.text && good.gold > bad.gold);
  assert.deepStrictEqual(trip.cargo, { carpet: 12 });   // بار اصلی دست نمی‌خورد
  for (const type of ['cart', 'ship']) for (let i = 0; i < T.DILEMMAS[type].length; i++) for (const second of [false, true]) {
    const t = { city: type === 'cart' ? 'ray' : 'chin', mult: 1, risk: .1, back: 9, ask: { i } };
    T.answer(t, second);
    assert.ok(t.ask === null && t.mult >= 1 && t.risk <= .8 && Number.isFinite(t.back));
  }
  const safe = T.depart({ city: 'chin', cargo: { carpet: 1 }, guard: true }, 1, { inn: 2, guard: true, seed: 1 });
  assert.ok(safe.risk < T.city('chin').risk / 7 && safe.back === 10);
});

test('اشباع بازار با گذر روزها از میان می‌رود', () => {
  assert.strictEqual(T.glutNow([6, 1], 1, 'mint'), 6);
  assert.strictEqual(T.glutNow([-6, 1], 3, 'mint'), -3);
  assert.strictEqual(T.glutNow([6, 1], 9, 'mint'), 0);
  assert.strictEqual(T.glutNow(undefined, 9, 'mint'), 0);
});
