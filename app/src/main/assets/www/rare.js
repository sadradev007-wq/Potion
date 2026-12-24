/* ۳۰٬۰۰۰ ماده‌ی کمیاب = ۵۰ جنس × ۲۰ حال × ۳۰ سرزمین. چیزی ذخیره نمی‌شود؛ هر ماده از شماره‌اش ساخته می‌شود (بدون DOM) */
(function (root) {
  'use strict';
  // جنس:شکل نقاشی
  const NOUNS = `ریشه‌ی مهرگیاه:root|ریشه‌ی شیرین‌بیان:root|ریشه‌ی زنجبیل:root|ریشه‌ی ریواس:root|
    برگ سرو:leaf|برگ چنار:leaf|برگ مورد:leaf|برگ سدر:leaf|برگ رازیانه:leaf|برگ بید:leaf|
    گل نیلوفر:flower|گل لاله:flower|گل نرگس:flower|گل یاس:flower|گل همیشه‌بهار:flower|غنچه‌ی نسترن:flower|
    تخم اسپند:seed|تخم گشنیز:seed|دانه‌ی کنجد:seed|دانه‌ی زیره:seed|هسته‌ی خرما:seed|
    زرشک:berry|سنجد:berry|عناب:berry|توت:berry|انجیر:berry|
    صمغ سقز:drop|شیره‌ی گز:drop|کهربا:drop|شبنم:drop|انگبین:drop|
    فیروزه:gem|لعل:gem|یاقوت:gem|عقیق:gem|لاجورد:gem|زمرد:gem|
    پر هدهد:plume|پر باز:plume|پر طاووس:plume|پر کلاغ:plume|
    شاخ گوزن:horn|دندان گراز:horn|چنگال پلنگ:horn|
    فلس ماهی:shell|صدف:shell|
    نمک آبی:powder|گوگرد:powder|
    قارچ دنبلان:cap|تار عنکبوت:web`.split('|').map(s => s.trim().split(':'));
  // حال:رنگ:کمیابی:خاصیت
  const ADJS = `سبز:#5f8a4a:0:|زرد:#d9b23a:0:|سرخ:#b93a32:0:|کبود:#4a6fa5:0:|سپید:#e6e0cf:0:|سیاه:#3d3a3a:0:|تلخ:#7d7a3c:0:|
    سیمین:#b9c3cc:1:|زرین:#d9a02c:1:|شبرنگ:#3b3560:1:ghost|نوشین:#d98a9e:1:heal|ماه‌زده:#8fa6d8:1:moon|رباینده:#7a4a6a:1:magnet|
    سایه‌پوش:#544a66:2:ghost|جان‌بخش:#6fbf8a:2:heal|جوشان:#d2562b:2:swell|مهتابی:#c8d6f0:2:moon|
    اهورایی:#f0c94a:3:heal|آتش‌زاد:#e2572b:3:swell|کیانی:#8a3fa0:3:magnet`.split('|').map(s => s.trim().split(':'));
  const LANDS = {
    plain: ['سیستان', 'مرو', 'توس', 'نیشابور', 'ری'],
    forest: ['مازندران', 'گیلان', 'گرگان', 'هیرکان', 'ارسباران'],
    desert: ['لوت', 'یزد', 'کرمان', 'زابلستان', 'طبس'],
    hills: ['البرز', 'دماوند', 'قاف', 'الوند', 'سبلان'],
    marsh: ['هامون', 'کارون', 'ارس', 'جیحون', 'هیرمند'],
    orchard: ['کابل', 'سمنگان', 'شیراز', 'کاشان', 'سغد'],
  };
  const ORIGINS = Object.values(LANDS).flat();
  // هر جنس، نامی به معجون طلسم‌شده می‌دهد
  const TITLES = `راز جمشید|جام کیخسرو|خشم رستم|اشک سهراب|مهر تهمینه|دم سیمرغ|نفس رخش|گرز سام|کمان آرش|درفش کاوه|
    کابوس ضحاک|بند فریدون|خرد زال|گیسوی رودابه|داغ سیاوش|وفای فرنگیس|چشم اسفندیار|نوای باربد|ناز شیرین|تیشه‌ی فرهاد|
    بزم بهرام|تاج کیقباد|پرواز کاووس|دژ بهمن|رای پیران|زین شبدیز|دل گردآفرید|نیرنگ سودابه|تیر گز|زره گیو|
    چاه بیژن|اشک منیژه|سوگ ایرج|رزم گودرز|پند بزرگمهر|آتش آذرگشسب|خون دیو سپید|سایه‌ی هما|آواز ققنوس|گنج بادآورد|
    گنج افراسیاب|نگین جم|آب حیوان|بازوبند رستم|پیمان مهر|باغ ارم|بهار خسرو|چله‌ی بزرگ|هفت‌خوان|فرّ کیانی`.split('|').map(s => s.trim());
  const TRAITS = {
    ghost:  { icon: '👻', name: 'گذرنده', desc: 'مسیرش از زهر آسیب نمی‌بیند', power: 'ضربه‌ی موجود را بی‌اثر می‌کند' },
    heal:   { icon: '💚', name: 'شفابخش', desc: 'هم‌زدنش معجون را ترمیم می‌کند', power: 'در نبرد یک جان برمی‌گرداند' },
    moon:   { icon: '🌙', name: 'ماه‌گرد', desc: 'مسیرش با چهره‌ی ماه می‌چرخد', power: 'نزدیک ماه کامل، ضربه‌ی سنگین‌تر' },
    magnet: { icon: '🧲', name: 'رباینده', desc: 'سر مسیرش به نزدیک‌ترین اثر کشیده می‌شود', power: '۲۵ سکه از موجود می‌رباید' },
    swell:  { icon: '🌋', name: 'جوشان', desc: 'هر ماده‌ی پیش از آن، مسیرش را ۱۲٪ بلندتر می‌کند', power: 'هر نوبت نبرد، قوی‌تر' },
  };
  const RARITY = ['ساده', 'کمیاب', 'نایاب', 'افسانه‌ای'];
  const NEED = [0, 5, 15, 30], PRICE = [6, 14, 30, 64], STEP = [.46, .56, .7, .88];
  const N = NOUNS.length, A = ADJS.length, O = ORIGINS.length, TOTAL = N * A * O;

  /* کسره‌ی اضافه */
  const ez = w => /[^ا]ه$/.test(w) ? w + '‌ی' : /ا$/.test(w) || (/و$/.test(w) && !/(سرو|گیو)$/.test(w)) ? w + 'ی' : w;
  const split = i => ({ n: i % N, a: Math.floor(i / N) % A, o: Math.floor(i / N / A) });
  const join = (n, a, o) => n + N * (a + A * o);

  /* شکل مسیر از جنس، جهت از سرزمین و حال، بلندی از کمیابی */
  function seg({ n, a, o }, rarity) {
    const form = n % 6, bend = .16 + .035 * Math.floor(n / 6), s = STEP[rarity] * (1 + n * .003);
    let ang = (o * 12 + a * 3.1) * Math.PI / 180;
    const out = [];
    for (let k = 0; k < 5; k++) {
      const turn = [0, bend, -bend, (k % 2 ? -1 : 1) * bend * 3, k > 2 ? bend * 3.2 : 0, bend * (k + 1) * .6][form];
      const t = ang + (form === 3 ? turn : 0);
      if (form !== 3) ang += turn;
      out.push([+(Math.cos(form === 3 ? t : ang) * s).toFixed(3), +(Math.sin(form === 3 ? t : ang) * s).toFixed(3)]);
    }
    return out;
  }
  const cache = new Map();
  /* 'g123' ← ماده‌ی شماره‌ی ۱۲۳ */
  function rare(id) {
    if (cache.has(id)) return cache.get(id);
    const i = +String(id).slice(1);
    if (id[0] !== 'g' || !(i >= 0 && i < TOTAL && Number.isInteger(i))) return undefined;
    const p = split(i), [noun, shape] = NOUNS[p.n], [adj, color, r, trait] = ADJS[p.a], rarity = +r;
    const g = { name: `${ez(noun)} ${ez(adj)} ${ORIGINS[p.o]}`, price: PRICE[rarity] + p.n % 7, rep: NEED[rarity], garden: 0,
      seg: seg(p, rarity), rare: i, rarity, trait: trait || null, color, shape };
    if (cache.size > 5000) cache.clear();
    cache.set(id, g);
    return g;
  }
  /* انتخاب ماده از سه عدد تصادفی ۰..۱ */
  function choose(h1, h2, h3, max = 3, land) {
    const adjs = ADJS.map((x, i) => [i, +x[2]]).filter(x => x[1] <= max);
    const lands = land ? LANDS[land] : ORIGINS;
    return 'g' + join(Math.floor(h1 * N), adjs[Math.floor(h2 * adjs.length)][0], ORIGINS.indexOf(lands[Math.floor(h3 * lands.length)]));
  }
  const api = { NOUNS, ADJS, LANDS, ORIGINS, TITLES, TRAITS, RARITY, TOTAL, ez, split, join, rare, choose };
  if (typeof module !== 'undefined') module.exports = api; else root.R = api;
})(this);
