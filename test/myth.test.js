// آزمون ۳۰٬۰۰۰ ماده، بیش از دو میلیون معجون، موجودات، نبرد و پیر دستورفروش
const test = require('node:test');
const assert = require('node:assert');
const dir = '../app/src/main/assets/www/';
const [R, L, A, M, W, STORY] = ['rare', 'logic', 'alchemy', 'myth', 'world', 'story'].map(f => require(dir + f + '.js'));
const one = (id, tier = 1) => ({ effects: [{ id, tier, pure: 1 }], used: {} });
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('۳۰٬۰۰۰ ماده: نام و مسیر هر کدام یکتاست', () => {
  assert.strictEqual(R.NOUNS.length, 50); assert.strictEqual(R.TITLES.length, 50); assert.strictEqual(R.TOTAL, 30000);
  const names = new Set(), paths = new Set();
  for (let i = 0; i < R.TOTAL; i++) {
    const g = L.ing('g' + i);
    names.add(g.name); paths.add(JSON.stringify(g.seg));
    assert.ok(g.price > 0 && g.seg.every(p => p.every(Number.isFinite)));
  }
  assert.strictEqual(names.size, 30000);
  assert.strictEqual(paths.size, 30000);
  assert.strictEqual(R.rare('g30000'), undefined);
  assert.strictEqual(R.rare('mint'), undefined);
});

test('بیش از یک میلیون معجون یکتا که همه با طلسم ساخته می‌شوند', () => {
  assert.strictEqual(A.TOTAL, 67 * 30000);
  assert.strictEqual(new Set(A.BASES.map(b => A.info(b).name)).size, 67);
  let count = 0;
  for (let b = 0; b < 67; b++) {
    const names = new Set();
    for (let i = 0; i < R.TOTAL; i++) {
      const id = A.potionId(b * R.TOTAL + i), c = A.info(id);
      assert.ok(c.price > 0 && c.name.includes(A.INFO[c.base].name.slice(0, 3)));
      names.add(c.name);
    }
    count += names.size;
  }
  assert.strictEqual(count, 2010000);
  for (let k = 0; k < 500; k++) { // دستور هر معجون واقعاً همان را می‌سازد
    const id = A.potionId(Math.floor(k / 500 * A.TOTAL) + k), c = A.info(id);
    assert.strictEqual(A.enchant(one(c.base), c.ing).potion.effects[0].id, id);
  }
});

test('طلسم: قواعد', () => {
  const p = A.enchant(one('heal', 2), 'g7').potion;
  assert.strictEqual(p.used.g7, 1);
  assert.ok(A.enchant(p, 'g8').error);
  assert.ok(A.enchant(one('heal'), 'mint').error);
  assert.ok(L.potionValue(p.effects) > L.potionValue(one('heal', 2).effects));
  assert.strictEqual(STORY.reject({ want: ['heal'], tier: 2 }, p), null);
  assert.strictEqual(STORY.reject({ want: ['heal+frost'] }, p), 'wrong');
  assert.deepStrictEqual(A.rootsOf('*life~5').sort(), ['calm', 'heal', 'light']);
});

const withTrait = t => 'g' + R.join(0, R.ADJS.findIndex(a => a[3] === t), 0);
test('خاصیت مواد کمیاب', () => {
  const run = (id, opt, map) => { const b = L.newBrew(); L.addIngredient(b, id, 1, opt); L.stir(b, 99, map); return b; };
  // گذرنده: از دل زهر سالم می‌گذرد
  const [hx, hy] = L.HAZARDS[0], cross = mark => { const b = L.newBrew(); b.x = hx - 1; b.y = hy; b.path = [mark ? [hx + 1, hy, mark] : [hx + 1, hy]]; L.stir(b, 9); return b.hp; };
  assert.ok(cross(0) < 1); assert.strictEqual(cross(1), 1);
  const g = L.newBrew(); L.addIngredient(g, withTrait('ghost'), 1); assert.ok(g.path.every(p => p[2] === 1));
  const h = L.newBrew(); h.hp = .5; h.path = [[0, -1, 2]]; L.stir(h, 1); assert.ok(h.hp > .6);
  assert.ok(Math.hypot(run(withTrait('moon'), { moon: 4 }).x + run(withTrait('moon'), { moon: 0 }).x) < 1e-6);
  const a = L.newBrew(), b = L.newBrew(); b.used = { mint: 3 };
  L.addIngredient(a, withTrait('swell'), 1); L.addIngredient(b, withTrait('swell'), 1);
  assert.ok(Math.hypot(...b.path.at(-1)) > Math.hypot(...a.path.at(-1)) * 1.3);
  const m = L.newBrew(); L.addIngredient(m, 'mint', 1, { mirror: true }); const s = L.newBrew(); L.addIngredient(s, 'saffron', 1, { mirror: true });
  assert.ok(m.path.at(-1)[1] < 0 && s.path.at(-1)[0] < 0);
});

test('دستورهای پیرمرد روی نقشه درجه‌ی ۳ می‌دهند', () => {
  for (const id in L.EFFECTS) {
    const b = L.newBrew();
    let water = 0;
    for (const s of M.BOOK[id]) {
      if (s[0] === 'w') { water = +s.slice(1); continue; }
      L.addIngredient(b, s.replace('~', ''), s[0] === '~' ? 0 : 1);
    }
    let ok = false;
    while (b.path.length && b.hp > 0 && !ok) {
      L.stir(b, .1);
      const w = JSON.parse(JSON.stringify(b)); w.path = []; L.water(w, water);
      const t = L.touching(w); ok = w.hp > 0 && t && t.id === id && t.tier === 3;
    }
    assert.ok(ok, id);
  }
});

test('پیر دستورفروش گاه‌گاه می‌آید و فقط چیز باز می‌فروشد', () => {
  let n = 0;
  for (let d = 3; d < 1003; d++) n += M.oldManComes(5, d) ? 1 : 0;
  assert.ok(n > 220 && n < 380, String(n));
  assert.ok(M.oldManComes(5, 2));
  STORY.CHAPTERS.forEach((c, ch) => {
    const u = STORY.unlocked(ch), open = k => k[0] === 'g' || u.ing.includes(k);
    for (let d = 1; d < 60; d++) for (const o of M.oldManOffers(9, d, { effects: u.effects, open, mix: u.features.includes('mix'), rep: 0 })) {
      assert.ok(o.price > 0 && Object.keys(o.used).every(open));
      assert.ok(A.rootsOf(o.effects[0].id).every(r => u.effects.includes(r)));
    }
  });
});

test('موجودات: داده‌ها کامل‌اند و هر دشمن شکست‌پذیر است', () => {
  const ids = Object.keys(M.BEASTS), shah = ids.filter(id => M.BEASTS[id].src === 'شاهنامه');
  assert.ok(ids.length >= 34 && shah.length >= 20);
  for (const id of ids) {
    const b = M.BEASTS[id];
    assert.ok(b.name && b.lore && W.BIOMES[b.land] && L.EFFECTS[b.weak[0]], id);
    if (b.friend) { assert.ok(b.gift); assert.ok(M.pleases(id, one(b.weak[0], b.weak[1]))); assert.ok(!M.pleases(id, one(b.weak[0], b.weak[1] - 1))); continue; }
    assert.ok(M.TRICKS[b.trick], id); assert.ok(!b.curse || M.CURSES[b.curse], id);
    assert.ok(b.weak.every(w => L.EFFECTS[w]), id);
    // با معجون درست (و پاسخ درست) برد؛ بی هیچ کاری باخت
    let f = M.newFight(id, 4, seeded(3)), k = 0;
    while (!f.done && k++ < 40) M.act(f, f.ask ? { answer: f.ask.ok } : b.trick === 'echo' && k % 2 ? { mace: true } : { potion: one(f.weak, 1 + k % 3) }, 1, seeded(k + 1));
    assert.strictEqual(f.done, 'win', id);
    f = M.newFight(id, 4, seeded(3)); k = 0;
    while (!f.done && k++ < 40) M.act(f, f.ask ? { answer: 1 - f.ask.ok } : { mace: false }, 1, seeded(k + 1));
    assert.strictEqual(f.done, 'lose', id);
  }
});

test('نیرنگ‌ها', () => {
  const f = M.newFight('kapi'); M.act(f, { mace: true });
  assert.strictEqual(M.act(f, { mace: true }).echo, true);
  assert.strictEqual(M.act(M.newFight('shahmaz'), { mace: true }).dmg, 0);
  assert.strictEqual(M.act(M.newFight('arzhang'), { potion: one('power', 3) }).dmg, 2);
  const a = M.newFight('akvan'); assert.ok(a.ask); assert.strictEqual(M.act(a, { mace: true }), null);
  const s = M.newFight('goraz'); assert.ok(M.act(s, { mace: false }).stolen);
  const g = M.newFight('shir', 4); g.me = 2; M.act(g, { potion: A.enchant(one('power'), withTrait('heal')).potion }); assert.strictEqual(g.me, 2);
});

test('هر موجود جایی در جهان پیدا می‌شود', () => {
  const seen = new Set();
  let k = 0;
  for (const land in W.BIOMES) for (let i = 0; i < 400; i++) seen.add(M.beastFor(L.hash(1, k++), L.hash(2, k), 6, land));
  assert.strictEqual(seen.size, Object.keys(M.BEASTS).length);
  assert.ok(M.BEASTS[M.beastFor(.99, .1, 1, 'hills')].power <= 1);
  let lairs = 0;
  for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) lairs += W.tile(7, x, y).site === 'lair' ? 1 : 0;
  assert.ok(lairs > 60);
});
