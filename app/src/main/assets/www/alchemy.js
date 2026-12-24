/* آمیزش معجون‌ها و کار دستگاه‌ها (بدون DOM) */
(function (root) {
  'use strict';
  const L = typeof module !== 'undefined' ? require('./logic.js') : root.L;
  const R = typeof module !== 'undefined' ? require('./rare.js') : root.R;
  const BASE = L.EFFECTS;

  // هر جفت از ده اثر پایه یک معجون ترکیبی دارد
  const PAIRS = `
    heal frost مرهم_خنک|heal sleep خواب‌درمان|heal fire گرم‌دارو|heal love دلجویی|heal light بینادارو|heal power تن‌ساز|heal calm نوش‌دارو|heal speed زودبهبود|heal wisdom طبیب‌یار
    frost sleep خواب_زمستانی|frost fire مه_جادو|frost love دل‌خنک|frost light بلور_تابان|frost power رویین‌یخ|frost calm نسیم_سحر|frost speed باد_شمال|frost wisdom سرِ_سرد
    sleep fire کرسی_خواب|sleep love رؤیای_یار|sleep light خواب_روشن|sleep power پهلوان‌خواب|sleep calm لالایی|sleep speed خواب‌گردی|sleep wisdom رؤیابینی
    fire love شوریدگی|fire light فانوس‌جان|fire power دم_آهنگر|fire calm گرمای_دل|fire speed شهاب|fire wisdom جرقه‌ی_اندیشه
    love light مهتاب_دل|love power وفاداری|love calm آشتی|love speed تپش|love wisdom همدلی
    light power زره_آفتاب|light calm سپیده‌دم|light speed آذرخش|light wisdom چشم_دل
    power calm کوه‌منشی|power speed توفان|power wisdom جهان‌پهلوان
    calm speed سبک‌بالی|calm wisdom فرزانگی
    speed wisdom تیزهوشی`;
  // اکسیرها: از دو معجون ترکیبی
  const GRAND = [
    ['nush', 'نوش‌داروی کامل', 'heal+frost', 'heal+fire'],
    ['season', 'اکسیر چهارفصل', 'frost+fire', 'light+calm'],
    ['jam', 'جام جم', 'light+wisdom', 'sleep+wisdom'],
    ['heart', 'دلِ سیمرغ', 'love+calm', 'light+calm'],
    ['steel', 'رویین‌تنی', 'heal+power', 'light+power'],
    ['wing', 'بالِ سیمرغ', 'power+speed', 'calm+speed'],
    ['life', 'آب حیات', 'heal+calm', 'heal+light'],
    ['yalda', 'شب یلدا', 'sleep+fire', 'sleep+calm'],
    ['spring', 'بهار جاودان', 'heal+love', 'love+light'],
    ['crown', 'فرّ شاهی', 'light+power', 'love+power'],
    ['mind', 'خرد ناب', 'speed+wisdom', 'calm+wisdom'],
  ];
  const GREAT = [['stone', 'سنگ کیمیا', '*jam', '*life']];

  const mixColor = (a, b) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
  const pairKey = (a, b) => [a, b].sort().join('|');

  const COMPOUNDS = {}, RECIPES = {};
  const INFO = Object.assign({}, BASE);
  function register(id, name, a, b, grade) {
    const A = INFO[a], B = INFO[b];
    COMPOUNDS[id] = INFO[id] = {
      name, parents: [a, b], grade, color: mixColor(A.color, B.color),
      glyph: grade === 1 ? A.glyph + B.glyph : grade === 2 ? '✦' : '♛',
      price: Math.round((A.price + B.price) * 1.35),
    };
    RECIPES[pairKey(a, b)] = id;
  }
  PAIRS.split(/[|\n]/).map(s => s.trim()).filter(Boolean).forEach(s => {
    const [a, b, name] = s.split(' ');
    register(a + '+' + b, name.replace(/_/g, ' '), a, b, 1);
  });
  GRAND.forEach(([id, name, a, b]) => register('*' + id, name, a, b, 2));
  GREAT.forEach(([id, name, a, b]) => register('*' + id, name, a, b, 3));

  /* ---------- طلسم: هر یک از ۶۷ معجون × هر یک از ۳۰٬۰۰۰ ماده = یک معجون یکتا ('heal~123') ---------- */
  const BASES = Object.keys(INFO), TOTAL = BASES.length * R.TOTAL;
  const charms = new Map();
  function info(id) {
    if (INFO[id]) return INFO[id];
    if (charms.has(id)) return charms.get(id);
    const [base, n] = id.split('~'), b = INFO[base], g = R.rare('g' + n), p = R.split(+n);
    const c = { name: `${R.TITLES[p.n]}؛ ${R.ez(b.name)} ${R.ez(R.ADJS[p.a][0])} ${R.ORIGINS[p.o]}`, short: `${R.TITLES[p.n]}؛ ${b.name}`,
      base, ing: 'g' + n, trait: g.trait, color: mixColor(b.color, g.color), glyph: '❂' + b.glyph, price: Math.round(b.price * 1.15 + g.price) };
    if (charms.size > 5000) charms.clear();
    charms.set(id, c);
    return c;
  }
  L.info = info;
  const potionId = i => BASES[Math.floor(i / R.TOTAL)] + '~' + i % R.TOTAL;
  /* اثرهای پایه‌ی درون هر معجون */
  function rootsOf(id) {
    const base = id.split('~')[0], c = COMPOUNDS[base];
    return c ? [...new Set(c.parents.flatMap(rootsOf))] : [base];
  }
  function enchant(p, g, bonus = 1) {
    if (p.effects.length !== 1) return { error: 'فقط معجون تک‌اثر طلسم می‌پذیرد.' };
    const e = p.effects[0];
    if (e.id.includes('~')) return { error: 'این معجون پیش‌تر طلسم شده.' };
    if (!R.rare(g)) return { error: 'یک ماده‌ی کمیاب لازم است.' };
    return { potion: { ...p, effects: [{ ...e, id: e.id + '~' + g.slice(1), pure: +((e.pure || 1) * bonus).toFixed(2) }], used: { ...p.used, [g]: (p.used[g] || 0) + 1 } } };
  }

  /* آمیختن دو معجون. خروجی: { potion, kind } یا { error } */
  function mix(p, q) {
    const used = { ...p.used };
    for (const k in q.used) used[k] = (used[k] || 0) + q.used[k];
    const out = (effects, kind) => ({ kind, potion: { effects, used } });
    if (p.effects.length === 1 && q.effects.length === 1) {
      const a = p.effects[0], b = q.effects[0];
      const pure = Math.max(a.pure || 1, b.pure || 1);
      if (a.id === b.id) {
        const top = Math.max(a.tier, b.tier);
        if (top >= 3) return { error: 'بالاتر از درجه‌ی سه نمی‌شود.' };
        return out([{ id: a.id, tier: top + 1, pure }], 'thicken');
      }
      const id = RECIPES[pairKey(a.id, b.id)];
      if (id) return out([{ id, tier: Math.min(a.tier, b.tier), pure }], 'react');
    }
    const effects = p.effects.map(e => ({ ...e }));
    for (const e of q.effects) {
      const old = effects.find(x => x.id === e.id);
      if (!old) effects.push({ ...e });
      else if (e.tier > old.tier) old.tier = e.tier;
    }
    if (effects.length > L.MAX_EFFECTS) return { error: 'بیش از سه اثر در یک شیشه جا نمی‌شود.' };
    if (effects.length === Math.max(p.effects.length, q.effects.length)) return { error: 'این آمیزش چیزی به معجون اضافه نمی‌کند.' };
    return out(effects, 'blend');
  }

  /* کوره: ضعیف‌ترین اثر یک درجه بالا (موفق) یا پایین (سوخته) می‌رود؛ null یعنی نابود شد */
  function forge(p, success) {
    const effects = p.effects.map(e => ({ ...e }));
    const weak = effects.reduce((a, b) => (b.tier < a.tier ? b : a));
    weak.tier += success ? 1 : -1;
    const left = effects.filter(e => e.tier > 0);
    return left.length ? { ...p, effects: left } : null;
  }
  const canForge = p => p.effects.some(e => e.tier < 3);

  const AGE_DAYS = 2, AGE_BONUS = 1.5;
  /* تخمیر: اثرها خالص‌تر می‌شوند؛ هر معجون فقط یک بار */
  const age = p => ({ ...p, aged: true, effects: p.effects.map(e => ({ ...e, pure: +((e.pure || 1) * AGE_BONUS).toFixed(2) })) });

  const api = { BASES, TOTAL, info, potionId, rootsOf, enchant, COMPOUNDS, INFO, RECIPES, mix, forge, canForge, age, AGE_DAYS };
  if (typeof module !== 'undefined') module.exports = api; else root.A = api;
})(this);
