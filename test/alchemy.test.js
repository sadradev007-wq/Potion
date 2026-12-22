// آزمون آمیزش و دستگاه‌ها
const test = require('node:test');
const assert = require('node:assert');
const L = require('../app/src/main/assets/www/logic.js');
const A = require('../app/src/main/assets/www/alchemy.js');
const one = (id, tier = 1) => ({ effects: [{ id, tier }], used: { mint: 1 } });

test('هر جفت اثر پایه یک معجون یکتا دارد', () => {
  const ids = Object.keys(L.EFFECTS);
  for (const a of ids) for (const b of ids) if (a !== b) {
    const r = A.mix(one(a), one(b));
    assert.strictEqual(r.kind, 'react', a + b);
    assert.ok(A.INFO[r.potion.effects[0].id].name);
  }
  const names = Object.values(A.INFO).map(e => e.name);
  assert.strictEqual(new Set(names).size, names.length);
  assert.strictEqual(names.length, 67);
});

test('همه‌ی اکسیرها از آمیزش ساخته می‌شوند', () => {
  const make = id => {
    const c = A.COMPOUNDS[id];
    return c ? A.mix(make(c.parents[0]), make(c.parents[1])).potion : one(id);
  };
  for (const id in A.COMPOUNDS) assert.strictEqual(make(id).effects[0].id, id);
});

test('غلیظ‌کردن، درجه و مواد', () => {
  const r = A.mix(one('heal', 2), one('heal', 1));
  assert.strictEqual(r.potion.effects[0].tier, 3);
  assert.strictEqual(r.potion.used.mint, 2);
  assert.ok(A.mix(one('heal', 3), one('heal')).error);
  assert.strictEqual(A.mix(one('heal', 3), one('fire', 2)).potion.effects[0].tier, 2);
});

test('کوره و تخمیر', () => {
  assert.strictEqual(A.forge(one('heal'), true).effects[0].tier, 2);
  assert.strictEqual(A.forge(one('heal'), false), null);
  assert.ok(!A.canForge(one('heal', 3)));
  const p = one('heal+frost');
  assert.ok(L.potionValue(A.age(p).effects) > L.potionValue(p.effects));
});

test('گیاه خشک مسیر بلندتر دارد و نمک‌های تازه کار می‌کنند', () => {
  const end = id => L.ingredientPoints(id, 1).at(-1);
  assert.ok(Math.abs(end('dry_mint')[1] - end('mint')[1] * 1.6) < 1e-9);
  const b = L.newBrew();
  L.addIngredient(b, 'saffron', 1);
  const x = b.path.at(-1)[0];
  L.useSalt(b, 'mirror'); assert.ok(Math.abs(b.path.at(-1)[0] + x) < 1e-9);
  L.useSalt(b, 'long'); assert.ok(Math.abs(b.path.at(-1)[0] + x * 1.4) < 1e-9);
});
