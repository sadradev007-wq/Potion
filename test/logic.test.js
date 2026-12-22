// آزمون: هر اثر با درجه‌ی ۳ و بدون خراب‌شدن معجون قابل دستیابی است.
const test = require('node:test');
const assert = require('node:assert');
const L = require('../app/src/main/assets/www/logic.js');

const clone = b => JSON.parse(JSON.stringify(b));

/* جست‌وجو: افزودن ماده (کامل‌کوبیده یا نکوبیده)، هم‌زدن، و در صورت نیاز آب */
function solve(target, maxDepth, rep = Infinity) {
  const e = L.EFFECTS[target];
  let frontier = [{ b: L.newBrew(), steps: [] }];
  for (let depth = 0; depth < maxDepth; depth++) {
    const next = new Map();
    for (const node of frontier) {
      for (const id of Object.keys(L.INGREDIENTS).filter(i => L.INGREDIENTS[i].rep <= rep)) for (const g of [1, 0]) {
        const b = clone(node.b);
        L.addIngredient(b, id, g);
        // در طول هم‌زدن و سپس آب ریختن، نزدیک‌ترین نقطه را بررسی کن
        while (b.path.length && b.hp > 0) {
          L.stir(b, .1);
          const w = clone(b); w.path = [];
          for (let k = 0; k < 90 && w.hp > 0; k++) {
            const t = L.touching(w);
            if (w.hp > 0 && t && t.id === target && t.tier === 3)
              return [...node.steps, id + (g ? '' : '(raw)'), `water:${(k * .1).toFixed(1)}`];
            if (!L.water(w, .1)) break;
          }
        }
        if (b.hp > .5) {
          const key = `${Math.round(b.x * 2)},${Math.round(b.y * 2)}`;
          if (!next.has(key)) next.set(key, { b, steps: [...node.steps, id + (g ? '' : '(raw)')] });
        }
      }
    }
    frontier = [...next.values()].sort((a, c) =>
      Math.hypot(a.b.x - e.x, a.b.y - e.y) - Math.hypot(c.b.x - e.x, c.b.y - e.y)).slice(0, 80);
  }
  return null;
}

for (const id in L.EFFECTS) {
  test(`اثر ${id} قابل ساخت است`, () => {
    const s = solve(id, 6);
    assert.ok(s, id + ' دست‌نیافتنی است');
    console.log(id, s.join(' → '));
  });
  test(`اثر ${id} روی لکه‌ی زهر نیست`, () => {
    assert.ok(!L.hazardAt(L.EFFECTS[id].x, L.EFFECTS[id].y));
  });
}

test('آب معجون را به مرکز برمی‌گرداند', () => {
  const b = L.newBrew();
  L.addIngredient(b, 'mint', 1); L.stir(b, 10);
  assert.ok(Math.abs(b.y + 2.4) < 1e-6);
  L.water(b, 10);
  assert.ok(Math.hypot(b.x, b.y) < 1e-6);
});

test('کوبیدن مسیر را بلندتر می‌کند', () => {
  const a = L.ingredientPoints('mint', .5).at(-1)[1], c = L.ingredientPoints('mint', 1).at(-1)[1];
  assert.ok(Math.abs(c) > Math.abs(a));
});

// مشتری اثر شماره‌ی i را فقط از آبروی مشخصی می‌خواهد (همان فرمول nextCustomer)
Object.keys(L.EFFECTS).forEach((id, i) => {
  const rep = Math.max(0, (i - 3) * 3);
  test(`اثر ${id} با مواد بازشده در آبروی ${rep} ساختنی است`, () => {
    const s = solve(id, 7, rep);
    assert.ok(s, id);
  });
});
