// آزمون مکانیسم‌های تازه، داستان و جهان باز
const test = require('node:test');
const assert = require('node:assert');
const L = require('../app/src/main/assets/www/logic.js');
const S = require('../app/src/main/assets/www/story.js');
const W = require('../app/src/main/assets/www/world.js');
const A = require('../app/src/main/assets/www/alchemy.js');

const clone = b => JSON.parse(JSON.stringify(b));

/* از حالت start، با مواد مجاز، اثر target را با درجه‌ی دست‌کم tier بنشان */
function reach(start, target, tier, ing, map) {
  const e = L.EFFECTS[target];
  let frontier = [start];
  for (let depth = 0; depth < 8; depth++) {
    const next = new Map();
    for (const node of frontier) for (const id of ing) for (const g of [1, 0]) {
      const b = clone(node);
      L.addIngredient(b, id, g);
      while (b.path.length && b.hp > 0) {
        L.stir(b, .1, map);
        const w = clone(b); w.path = [];
        for (let k = 0; k < 100 && w.hp > .3; k++) {
          const t = L.touching(w, map);
          if (t && t.id === target && t.tier >= tier) { L.imbue(w, map); return w; }
          if (!L.water(w, .1, map)) break;
        }
      }
      if (b.hp > .5) next.set(`${Math.round(b.x * 3)},${Math.round(b.y * 3)}`, b);
    }
    const d = b => Math.hypot(b.x - e.x, b.y - e.y);
    frontier = [...next.values()].sort((a, c) => d(a) - d(c)).slice(0, 80);
  }
  return null;
}

S.CHAPTERS.forEach((c, i) => {
  const u = S.unlocked(i), map = { effects: u.effects, vortex: u.features.includes('vortex') };
  for (const q of c.quests) test(`${c.title} — سفارش ${q.who} شدنی است`, () => {
    let b = L.newBrew();
    if (A.COMPOUNDS[q.want[0]]) { // ترکیبی: هر جزء جدا ساخته و در خمره آمیخته می‌شود
      assert.ok(u.features.includes('mix'), 'خمره هنوز باز نشده');
      const [x, y] = A.COMPOUNDS[q.want[0]].parents.map(p => {
        assert.ok(u.effects.includes(p), 'اثر هنوز باز نشده: ' + p);
        const made = reach(L.newBrew(), p, 1, u.ing, map);
        assert.ok(made, p);
        return made;
      });
      assert.strictEqual(S.reject(q, A.mix(x, y).potion), null);
      return;
    }
    for (const want of q.want) {
      assert.ok(u.effects.includes(want), 'اثر هنوز باز نشده: ' + want);
      b = reach(b, want, q.tier || 1, u.ing, map);
      assert.ok(b, 'دست‌نیافتنی: ' + want);
    }
    assert.strictEqual(S.reject(q, b), null);
  });
});

test('شرط‌های سفارش', () => {
  const p = { effects: [{ id: 'heal', tier: 1 }], used: { mint: 1 } };
  assert.strictEqual(S.reject({ want: ['fire'] }, p), 'wrong');
  assert.strictEqual(S.reject({ want: ['heal', 'fire'] }, p), 'partial');
  assert.strictEqual(S.reject({ want: ['heal'], tier: 2 }, p), 'weak');
  assert.strictEqual(S.reject({ want: ['heal'], without: 'mint' }, p), 'banned');
});

test('گرداب معجون و مسیرش را به مقصد می‌برد', () => {
  const v = L.VORTEXES[0], b = L.newBrew();
  b.x = v.x + .5; b.y = v.y; b.path = [[b.x + 1, b.y]];
  let r;
  for (let i = 0; i < 200 && r !== 'warp'; i++) r = L.swirl(b, .05);
  assert.strictEqual(r, 'warp');
  assert.deepStrictEqual([b.x, b.y].map(n => +n.toFixed(3)), v.to);
  assert.ok(Math.hypot(b.path[0][0] - b.x, b.path[0][1] - b.y) > .5);
});

test('گرداب‌ها و مقصدشان روی زهر نیستند', () => {
  for (const v of L.VORTEXES) { assert.ok(!L.hazardAt(v.x, v.y)); assert.ok(!L.hazardAt(...v.to)); }
});

test('نمک‌ها', () => {
  const b = L.newBrew();
  assert.ok(!L.useSalt(b, 'sun'));
  assert.ok(!L.useSalt(b, 'nabat'));
  L.addIngredient(b, 'mint', 1);
  L.useSalt(b, 'sun');
  assert.ok(b.path.at(-1)[0] > .5);
  L.useSalt(b, 'moon');
  assert.ok(Math.abs(b.path.at(-1)[0]) < 1e-9);
  L.useSalt(b, 'stone');
  assert.ok(Math.abs(b.y + 1.5) < 1e-6 && b.hp === 1);
});

test('جهان و نقشه‌ی بی‌انتا از بذر تکرارپذیرند', () => {
  assert.deepStrictEqual(W.tile(7, 100, -250), W.tile(7, 100, -250));
  const f = () => L.features({ seed: 7, vortex: true }, 60, 40, 12, 12);
  assert.deepStrictEqual(f(), f());
  assert.ok(f().effects.some(e => e.pure > 2), 'اثر خالص در دوردست نیست');
});

test('فرمان‌ها همیشه یک آبادی دارند و پایان ندارند', () => {
  for (let seed = 1; seed <= 15; seed++) for (const n of [0, 1, 5, 20, 100]) {
    const c = W.contract(seed, n, 30), t = W.tile(seed, c.x, c.y);
    assert.strictEqual(t.site, 'village');
    assert.ok(L.EFFECTS[c.want[0]] && c.reward > 0);
  }
});
