/* موجودات افسانه‌ای، نبرد، پیر دستورفروش، ماه و نفرین‌ها (بدون DOM) */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const L = node ? require('./logic.js') : root.L, A = node ? require('./alchemy.js') : root.A, R = node ? require('./rare.js') : root.R;

  const TRICKS = {
    dark: ['شبیخون', 'در تاریکی می‌جنگد؛ عقربه گاهی ناپدید می‌شود.'],
    fire: ['دَم آتشین', 'هر ضربه‌اش دو جان می‌گیرد.'],
    riddle: ['چیستان', 'یک نوبت در میان معما می‌پرسد.'],
    opposite: ['وارونه‌کاری', 'هرچه بخواهی، وارونه‌اش را می‌کند!'],
    armor: ['رویین‌تنی', 'در هر نوبت بیش از دو زخم برنمی‌دارد.'],
    blind: ['کوری', 'نام معجون‌ها و نقطه‌ضعفش از چشمت پنهان است.'],
    shift: ['دگردیسی', 'نقطه‌ضعفش هر نوبت عوض می‌شود.'],
    pack: ['یورش گله', 'حتی پس از ضربه‌ی گرز هم حمله می‌کنند؛ فقط نقطه‌ضعف میخکوبشان می‌کند.'],
    steal: ['غارت', 'با هر حمله یک ماده از خورجینت می‌برد.'],
    grow: ['رویش', 'هر نوبت یک جان تازه می‌گیرد؛ زود تمامش کن.'],
    echo: ['تقلید', 'یک کار را دو بار پشت سر هم نکن؛ یاد می‌گیرد.'],
    stone: ['سنگ‌شدن', 'گرز بر او کارگر نیست، فقط معجون.'],
    cling: ['چسبیدن', 'بر گرده‌ات سوار است؛ راه گریز نداری.'],
  };
  const CURSES = {
    mirror: ['نفرین وارونگی', 'مسیر مواد روی نقشه‌ی کیمیا چپ و راست می‌شود.'],
    blind: ['نفرین کوری', 'روی نقشه‌ی کیمیا فقط دور شیشه را می‌بینی.'],
    snakes: ['مارهای دوش', 'هر روز دو ماده از خورجینت می‌خورند.'],
    heavy: ['پای سنگین', 'هر گام سفر یک توشه بیشتر می‌خواهد.'],
    mute: ['زبان‌بند', 'مشتری‌ها ۲۰٪ کمتر می‌پردازند.'],
  };
  const S = 'شاهنامه', F = 'افسانه‌ها';
  const BEASTS = {
    // ---- یاران: با معجون دلخواهشان همراه می‌شوند ----
    simorgh: { name: 'سیمرغ', src: S, friend: 1, power: 3, land: 'hills', weak: ['light', 2], lore: 'پرورنده‌ی زال و دانای البرزکوه؛ همان که زخم‌های رستم و رخش را بست و راز تیر گز را گفت.', gift: 'زهر نقشه نصف می‌شود' },
    rakhsh: { name: 'رخش', src: S, friend: 1, power: 2, land: 'plain', weak: ['speed', 1], lore: 'اسب رستم، با تنی چون گلبرگ سرخ بر زعفران. در خوان نخست، شیر را به‌تنهایی از پا انداخت.', gift: 'یک گام در میان، سفر بی‌توشه؛ یک جان بیشتر در نبرد' },
    barmaye: { name: 'گاو برمایه', src: S, friend: 1, power: 1, land: 'orchard', weak: ['calm', 1], lore: 'گاوی که هر مویش رنگی دیگر داشت و فریدون خردسال را دور از چشم ضحاک شیر داد.', gift: 'سه گیاه بیشتر در باغچه' },
    haftvad: { name: 'کرم هفتواد', src: S, friend: 1, power: 2, land: 'desert', weak: ['heal', 1], lore: 'دختر هفتواد آن را در سیبی یافت؛ از آن روز دوکش نخ بی‌پایان ریسید و بخت خاندان بلند شد.', gift: 'هر روز ۱۵ سکه می‌ریسد، ولی یک ماده می‌خورد' },
    behzad: { name: 'شبرنگ بهزاد', src: S, friend: 1, power: 2, land: 'plain', weak: ['love', 1], lore: 'اسب سیاه سیاوش. پس از مرگ او به کسی رام نشد تا کیخسرو آمد و گیو زین پدر را نشانش داد.', gift: 'دید شبانه: مه نقشه دورتر می‌رود' },
    homa: { name: 'هما', src: F, friend: 1, power: 2, land: 'hills', weak: ['light', 1], lore: 'سایه‌اش بر سر هر که افتد به پادشاهی می‌رسد. استخوان می‌خورد و جانوری نمی‌آزارد.', gift: 'فروش ۲۰٪ گران‌تر' },
    phoenix: { name: 'ققنوس', src: F, friend: 1, power: 3, land: 'desert', weak: ['fire', 2], lore: 'هزار سال آواز می‌خواند، در آتش خود می‌سوزد و از خاکسترش جوجه‌ای برمی‌خیزد.', gift: 'روزی یک بار معجون سوخته را زنده می‌کند' },
    shirdal: { name: 'شیردال', src: F, friend: 1, power: 3, land: 'hills', weak: ['power', 1], lore: 'تن شیر، سر و بال دال. نگهبان گنج‌ها بر سنگ‌نگاره‌های کهن ایران.', gift: 'هر روز یک ماده‌ی کمیاب می‌آورد' },
    gopat: { name: 'گوپت‌شاه', src: F, friend: 1, power: 2, land: 'marsh', weak: ['wisdom', 1], lore: 'نیمی گاو و نیمی مرد؛ بر کرانه‌ی دریا می‌نشیند و آب‌ها را پاس می‌دارد.', gift: 'هر روز یک پیمانه نمک کیمیا' },
    shahmaran: { name: 'شاهماران', src: F, friend: 1, power: 2, land: 'marsh', weak: ['calm', 2], lore: 'بانوی مارها که راز همه‌ی گیاهان را می‌داند و در غاری زیر زمین فرمان می‌راند.', gift: 'پیر دستورفروش بیشتر می‌آید و نصف‌قیمت می‌فروشد' },
    peri: { name: 'پری', src: F, friend: 1, power: 1, land: 'forest', weak: ['love', 2], lore: 'از پشت کوه قاف می‌آید، از بوی خوش جان می‌گیرد و دشمن دیوان است.', gift: 'معجون‌های طلسم‌شده ۲۰٪ خالص‌تر' },
    // ---- دشمنان شاهنامه ----
    shir: { name: 'شیر خوان نخست', src: S, power: 1, land: 'marsh', weak: ['fire'], trick: 'dark', lore: 'شبانه از نیزار بر رستم خفته تاخت، اما رخش بیدار بود.' },
    azhdaha: { name: 'اژدهای خوان سوم', src: S, power: 4, land: 'desert', weak: ['frost'], trick: 'fire', lore: 'دو بار پدیدار شد و ناپدید؛ بار سوم رخش زمین را چنان کَند که رستم در تاریکی دیدش.' },
    zanjadoo: { name: 'زن جادو', src: S, power: 2, land: 'orchard', weak: ['light'], trick: 'riddle', curse: 'mute', lore: 'در خوان چهارم با سفره و تنبور آمد؛ نام یزدان را که شنید چهره‌ی راستینش پیدا شد.' },
    arzhang: { name: 'ارژنگ دیو', src: S, power: 3, land: 'forest', weak: ['power'], trick: 'armor', curse: 'heavy', lore: 'سپهسالار مازندران در خوان ششم، که رستم سرش را میان لشکر دیوان انداخت.' },
    sepid: { name: 'دیو سپید', src: S, power: 6, land: 'hills', weak: ['light'], trick: 'blind', curse: 'blind', lore: 'کاووس و سپاهش را کور کرد. خون جگرش داروی همان کوری بود؛ خوان هفتم رستم.' },
    akvan: { name: 'اکوان دیو', src: S, power: 4, land: 'plain', weak: ['wisdom'], trick: 'opposite', curse: 'mirror', lore: 'به پیکر گورخری زرین در گله افتاد. از رستم پرسید به کوهت اندازم یا دریا؟ و رستم وارونه گفت، چون او وارونه‌کار است.' },
    zahhak: { name: 'ضحاک ماردوش', src: S, power: 6, land: 'hills', weak: ['calm', 'light', 'heal', 'power'], trick: 'shift', curse: 'snakes', lore: 'ابلیس بر دوشش بوسه زد و دو مار رویید. فریدون او را در دماوند به بند کشید.' },
    puladvand: { name: 'پولادوند دیو', src: S, power: 5, land: 'hills', weak: ['speed'], trick: 'armor', curse: 'heavy', lore: 'به یاری افراسیاب آمد و چند پهلوان ایران را از زین کشید تا رستم با او کشتی گرفت.' },
    gorg: { name: 'گرگ‌های شاخ‌دار', src: S, power: 2, land: 'forest', weak: ['sleep'], trick: 'pack', lore: 'نر و ماده، با شاخ‌هایی چون گوزن؛ خوان نخست اسفندیار در راه رویین‌دژ.' },
    goraz: { name: 'گرازان ارمان', src: S, power: 2, land: 'forest', weak: ['power'], trick: 'steal', lore: 'کشتزار ارمانیان را زیر و رو کردند تا بیژن به جنگشان رفت؛ همان سفری که به منیژه و چاه کشید.' },
    kashaf: { name: 'اژدهای کشف‌رود', src: S, power: 5, land: 'marsh', weak: ['frost'], trick: 'grow', lore: 'از کشف‌رود سر برآورد و از شهر تا شهر را گرفت؛ سام با یک زخم گرز گاوسر از پایش انداخت.' },
    kapi: { name: 'شیر کپی', src: S, power: 4, land: 'hills', weak: ['speed'], trick: 'echo', lore: 'جانوری کوه‌نشین، بزرگ‌تر از اسب با دو گیسوی سیاه چون کمند، که بهرام چوبینه کشتش.' },
    pil: { name: 'پیل سپید', src: S, power: 3, land: 'plain', weak: ['sleep'], trick: 'armor', lore: 'شبی بند گسست و در کوی افتاد. رستم، هنوز کودک، گرز نیایش سام را برداشت.' },
    siah: { name: 'دیو سیاه', src: S, power: 3, land: 'desert', weak: ['light'], trick: 'dark', curse: 'blind', lore: 'بچه‌ی اهریمن که سیامک را کشت. هوشنگ با سپاهی از ددان و پریان کین پدر گرفت.' },
    sagsar: { name: 'سگسار', src: S, power: 2, land: 'marsh', weak: ['fire'], trick: 'pack', lore: 'مردمان سگ‌سرِ مرزهای مازندران که در لشکرها کنار دیوان می‌جنگند.' },
    shahmaz: { name: 'شاه مازندران', src: S, power: 5, land: 'forest', weak: ['wisdom'], trick: 'stone', curse: 'heavy', lore: 'از بیم نیزه‌ی رستم به جادو تخته‌سنگی شد. رستم سنگ را بر دوش گرفت و پیش کاووس انداخت.' },
    // ---- دشمنان افسانه‌ها ----
    davalpa: { name: 'دوالپا', src: F, power: 2, land: 'orchard', weak: ['speed'], trick: 'cling', curse: 'heavy', lore: 'پیرمردی کنار راه می‌نالد؛ به دوشش که گرفتی، پاهای تسمه‌ای‌اش دور کمرت می‌پیچد.' },
    aal: { name: 'آل', src: F, power: 1, land: 'orchard', weak: ['light'], trick: 'steal', lore: 'زنی لاغر با موی سرخ و بینی گِلی که شب‌ها کنار زائوها می‌آید و از آهن می‌ترسد.' },
    bakhtak: { name: 'بختک', src: F, power: 1, land: 'desert', weak: ['calm'], trick: 'dark', curse: 'mute', lore: 'شب روی سینه‌ی خفتگان می‌نشیند. بینی‌اش را بگیری، جای گنج را می‌گوید.' },
    ghoul: { name: 'غول بیابانی', src: F, power: 3, land: 'desert', weak: ['frost'], trick: 'grow', lore: 'با آوازی آشنا مسافر را از راه می‌بَرد و هر لحظه بلندتر می‌شود.' },
    mardazma: { name: 'مردآزما', src: F, power: 2, land: 'plain', weak: ['wisdom', 'calm', 'fire'], trick: 'shift', lore: 'در راه‌های خلوت به هر شکلی درمی‌آید تا دل مسافر را بیازماید.' },
    fuladzereh: { name: 'مادر فولادزره', src: F, power: 4, land: 'hills', weak: ['love'], trick: 'armor', curse: 'snakes', lore: 'جادوگر قصه‌ی امیرارسلان؛ پسر دیوش را طلسم کرده که هیچ تیغی جز یکی بر او کارگر نباشد.' },
    kargadan: { name: 'کرگدن', src: F, power: 3, land: 'plain', weak: ['sleep'], trick: 'pack', lore: 'در عجایب‌نامه‌ها پیل را بر تک‌شاخش می‌برد؛ تنها آوای قمری آرامش می‌کند.' },
  };

  const RIDDLES = [ // پاسخ درست همیشه نخستین است؛ هنگام پرسیدن جابه‌جا می‌شود
    ['هرچه از آن برداری بزرگ‌تر می‌شود.', 'چاله', 'کیسه', 'کوزه'],
    ['بی‌پا می‌دود و بی‌دهان آواز می‌خواند.', 'رود', 'سنگ', 'چراغ'],
    ['روز پنهان است و شب پیدا؛ هزار چشم دارد و هیچ نمی‌بیند.', 'آسمان پرستاره', 'چاه', 'جغد'],
    ['هرچه بیشتر خشک کند، خودش خیس‌تر می‌شود.', 'دستمال', 'آفتاب', 'نمک'],
    ['یک درخت، دوازده شاخه، هر شاخه سی برگ.', 'سال', 'بلوط', 'لشکر'],
    ['همه‌جا با تو می‌آید؛ نور که رفت، او هم می‌رود.', 'سایه', 'باد', 'اسب'],
    ['کدام پهلوان را سیمرغ پرورد؟', 'زال', 'گیو', 'توس'],
    ['بر دوش کدام شاه دو مار رویید؟', 'ضحاک', 'جمشید', 'فریدون'],
    ['درفش کاوه از چه بود؟', 'پیش‌بند چرمی', 'پرده‌ی حریر', 'پوست پلنگ'],
    ['راز تیر گز را که به رستم گفت؟', 'سیمرغ', 'اسفندیار', 'گشتاسپ'],
    ['اسفندیار از کجا زخم‌پذیر بود؟', 'چشم', 'پاشنه', 'سینه'],
    ['مادر سهراب که بود؟', 'تهمینه', 'رودابه', 'منیژه'],
  ];
  // دیو وارونه‌کار: نخستین گزینه را بخواه تا وارونه‌ی نیکش را بکند
  const OPPOSITES = [
    ['«به کجا بیندازمت؟»', 'به کوه بکوب', 'به دریا بینداز'],
    ['«با تو چه کنم؟»', 'به بندم بکش', 'رهایم کن'],
    ['«بر چه بنشانمت؟»', 'بر آتش', 'بر فرش ابریشم'],
    ['«سنگ را کجا بزنم؟»', 'بر سر من', 'بر سر خودت'],
  ];
  function makeAsk(list, rnd) {
    const [q, ...opts] = list[Math.floor(rnd() * list.length)], ok = opts[0];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { q, opts, ok: opts.indexOf(ok) };
  }

  /* ---------- ماه ---------- */
  const MOONS = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
  const moon = day => day % 8;

  /* ---------- نبرد ---------- */
  const hearts = b => 3 + Math.round(b.power * 1.5);
  function newFight(id, me = 4, rnd = Math.random) {
    const b = BEASTS[id], f = { id, hp: hearts(b), max: hearts(b), me, meMax: me, turn: 0, weak: b.weak[0], last: null, bonus: 0, ask: null, done: null };
    prompt(f, rnd);
    return f;
  }
  function prompt(f, rnd) {
    const t = BEASTS[f.id].trick;
    if (f.turn % 2 === 0) f.ask = t === 'riddle' ? makeAsk(RIDDLES, rnd) : t === 'opposite' ? makeAsk(OPPOSITES, rnd) : null;
  }
  /* یک نوبت. a = { answer:i } | { mace:bool } | { potion }. خروجی: رخدادها برای نمایش */
  function act(f, a, day = 0, rnd = Math.random) {
    if (f.done || (f.ask && a.answer === undefined)) return null;
    const trick = BEASTS[f.id].trick, r = { dmg: 0, hurt: 0, weak: false, echo: false, stolen: false };
    let stun = false, tag;
    if (a.answer !== undefined) {
      if (!f.ask) return null;
      stun = a.answer === f.ask.ok; r.dmg = stun ? 2 : 0; r.right = stun; f.ask = null;
    } else if (a.potion) {
      const hit = a.potion.effects.find(e => A.rootsOf(e.id).includes(f.weak));
      r.dmg = 1; tag = 'p' + a.potion.effects.map(e => e.id).sort();
      if (hit) { r.weak = stun = true; r.dmg = 1 + hit.tier + ((hit.pure || 1) >= 1.5 ? 1 : 0) + (A.rootsOf(hit.id).length > 1 ? 1 : 0); }
      for (const t of new Set(a.potion.effects.map(e => A.info(e.id).trait).filter(Boolean))) {
        r.trait = t;
        if (t === 'ghost') stun = true;
        if (t === 'heal') f.me = Math.min(f.meMax, f.me + 1);
        if (t === 'moon') r.dmg += Math.max(0, 2 - Math.abs(moon(day) - 4));
        if (t === 'magnet') f.bonus += 25;
        if (t === 'swell') r.dmg += Math.min(3, f.turn);
      }
    } else {
      tag = 'mace';
      if (a.mace) { stun = true; r.dmg = trick === 'stone' ? 0 : 1; }
    }
    if (trick === 'echo' && tag && tag === f.last && (a.mace !== false)) { r.echo = true; r.dmg = 0; stun = false; }
    if (tag) f.last = tag;
    if (trick === 'armor') r.dmg = Math.min(2, r.dmg);
    f.hp = Math.max(0, f.hp - r.dmg); f.turn++;
    if (!f.hp) { f.done = 'win'; return r; }
    if (!stun || (trick === 'pack' && !r.weak)) {
      r.hurt = trick === 'fire' ? 2 : 1; r.stolen = trick === 'steal'; f.me = Math.max(0, f.me - r.hurt);
      if (!f.me) { f.done = 'lose'; return r; }
    }
    if (trick === 'grow') f.hp = Math.min(f.max + 4, f.hp + 1);
    if (trick === 'shift') f.weak = BEASTS[f.id].weak[f.turn % BEASTS[f.id].weak.length];
    prompt(f, rnd);
    return r;
  }
  /* آیا این معجون خواسته‌ی یک یار را برمی‌آورد؟ */
  const pleases = (id, potion) => { const [w, tier] = BEASTS[id].weak; return potion.effects.some(e => A.rootsOf(e.id).includes(w) && e.tier >= tier); };

  const maxRarity = rep => rep >= 30 ? 3 : rep >= 15 ? 2 : rep >= 5 ? 1 : 0;
  /* موجودی که پیش رویت سبز می‌شود */
  function beastFor(h1, h2, reach, land, tamed = []) {
    const pool = Object.keys(BEASTS).filter(id => BEASTS[id].power <= Math.max(1, reach) && !tamed.includes(id));
    const local = pool.filter(id => BEASTS[id].land === land);
    const from = local.length && h2 < .7 ? local : pool;
    return from[Math.floor(h1 * from.length)];
  }

  /* ---------- پیر دستورفروش ---------- */
  // نسخه‌ی درستِ هر اثر پایه با گیاه تازه (آزمون آن‌ها را روی نقشه می‌آزماید)؛ «~» یعنی نکوبیده، w مقدار آب
  const BOOK = {
    heal: ['mint', '~mint', 'saffron', 'w.4'], frost: ['thistle', 'thistle'], sleep: ['mushroom', '~mushroom', 'thistle'], fire: ['saffron', 'saffron', 'w.4'],
    love: ['thistle', 'rose', 'mint'], light: ['saffron', 'borage', 'mint'], power: ['crystal', 'mushroom', 'mushroom'],
    calm: ['valerian', 'valerian', '~thistle', 'valerian', 'w1.6'], speed: ['crystal', 'crystal', 'mint', 'w.7'], wisdom: ['feather', 'feather', 'mint', 'w.2'],
  };
  function usedFor(id) {
    const [base, g] = id.split('~'), used = {}, add = (k, n = 1) => { used[k] = (used[k] || 0) + n; };
    if (g !== undefined) add('g' + g);
    const c = A.COMPOUNDS[base];
    if (c) c.parents.forEach(p => Object.entries(usedFor(p)).forEach(([k, n]) => add(k, n)));
    else BOOK[base].filter(s => s[0] !== 'w').forEach(s => add(s.replace('~', '')));
    return used;
  }
  const oldManComes = (seed, day, often) => day === 2 || L.hash(seed, day, 77) < (often ? .55 : .3);
  /* سه دستور آماده: ساده، ترکیبی، طلسم‌شده. opt = { effects, open(ماده), mix, rep } */
  function oldManOffers(seed, day, opt) {
    const h = i => L.hash(seed, day, 78, i), sellable = id => A.rootsOf(id).every(r => opt.effects.includes(r)) && Object.keys(usedFor(id)).every(opt.open);
    const base = Object.keys(L.EFFECTS).filter(sellable), comp = opt.mix ? Object.keys(A.COMPOUNDS).filter(sellable) : [];
    const from = (list, i) => list[Math.floor(h(i) * list.length)];
    const ids = [from(base, 1), from(comp.length ? comp : base, 2), from(opt.rep < 15 ? base : base.concat(comp), 3) + '~' + R.choose(h(4), h(5), h(6), Math.max(1, maxRarity(opt.rep))).slice(1)];
    return ids.map((id, i) => {
      const effects = [{ id, tier: 1 + Math.floor(h(10 + i) * (opt.rep < 5 ? 2 : 3)), pure: 1 }];
      return { effects, used: usedFor(id), price: Math.round(L.potionValue(effects) * 1.3) };
    });
  }

  const api = { BEASTS, TRICKS, CURSES, RIDDLES, OPPOSITES, BOOK, MOONS, moon, hearts, makeAsk, newFight, act, pleases, maxRarity, beastFor, usedFor, oldManComes, oldManOffers };
  if (node) module.exports = api; else root.M = api;
})(this);
