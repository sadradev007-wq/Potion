/* آبگون‌ها: عرق‌ها و گلاب‌هایی که از قرع و انبیق می‌چکند، و اثر معجون‌ها بر تنِ خودت (بدون DOM) */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const A = node ? require('./alchemy.js') : root.A;

  /* از سه گیاه هم‌نام؛ low و high بازه‌ی درست حرارت (۰ تا ۱) */
  const LIST = {
    golab: { name: 'گلاب', herb: 'rose', color: '#e9a5b8', price: 15, low: .42, high: .62, use: 'تن را خوش‌بو و دل را نرم می‌کند', say: 'گلاب را به گردن و مچ‌هایت می‌زنی؛ باغی در راه پیدا می‌شود که نیست.' },
    nana: { name: 'عرق نعنا', herb: 'mint', color: '#a9d6a0', price: 10, low: .36, high: .6, use: 'دل‌پیچه را می‌خواباند و گرسنگی را آرام می‌کند', say: 'خنکی نعنا تا ته شکمت می‌رود و آنجا با همه آشتی می‌کند.' },
    gav: { name: 'عرق گاوزبان', herb: 'borage', color: '#8fa8e6', price: 16, low: .4, high: .58, use: 'خستگی تن را می‌برد', say: 'آبی است و بوی خیارِ شب‌مانده می‌دهد. شانه‌هایت پایین می‌آیند.' },
    sonbol: { name: 'عرق سنبل‌الطیب', herb: 'valerian', color: '#d9bfe0', price: 17, low: .34, high: .5, use: 'خواب‌آلودگی را سبک و جان را آرام می‌کند', say: 'پلک‌هایت سنگین می‌شود، اما نه از خستگی؛ از آسودگی.' },
    zafar: { name: 'آب زعفران', herb: 'saffron', color: '#f0b545', price: 14, low: .5, high: .7, use: 'نیروی جادو را بالا می‌برد', say: 'طلایی و تلخ. چیزی پشت چشم‌هایت روشن می‌شود.' },
    anarab: { name: 'آبِ انار', herb: 'anar', color: '#d9566a', price: 17, low: .38, high: .6, use: 'تشنگی را می‌نشاند و رنگ به رخ می‌آورد', say: 'ترش است و سرخ. لب‌هایت می‌سوزد و جان می‌گیری.' },
    khar: { name: 'عرق خارشتر', herb: 'thistle', color: '#c9d49a', price: 10, low: .46, high: .68, use: 'زخم را می‌بندد و بیماری را کوتاه می‌کند', say: 'مزه‌ی بیابان می‌دهد. درد کمی عقب می‌نشیند.' },
    ghar: { name: 'آبِ سماروغ', herb: 'mushroom', color: '#d8a987', price: 12, low: .44, high: .64, use: 'تن را از سرما و گرما به میانه برمی‌گرداند', say: 'بوی خاک پس از باران. لرزت می‌ایستد.' },
  };
  for (const id in LIST) LIST[id].id = id;
  const NEED = 3;
  const of = herb => Object.values(LIST).find(w => w.herb === herb);

  /* ---------- انبیق ----------
     heat دمای آتش، cool سردی آب تشت، fill پر شدن شیشه، good سهم قطره‌های پاک */
  const newRun = id => ({ id, heat: .1, blow: false, cool: 1, fill: 0, good: 0, bad: 0, flow: 0, burst: 0 });
  function tick(run, dt, steady = 0) {
    const w = LIST[run.id], wide = steady * .008, lo = w.low - wide, hi = w.high + wide;
    run.heat = Math.max(0, Math.min(1, run.heat + (run.blow ? .3 : -.13) * dt));
    run.cool = Math.max(0, run.cool - dt * (.018 + run.flow * .06));
    const over = run.heat > hi, inside = run.heat >= lo && !over;
    // بخار بی آبِ سرد نمی‌چکد و آتش تند، گیاه را به شیشه می‌پاشد
    run.flow = run.heat < lo * .75 ? 0 : (inside ? 1 : over ? 1.35 : .4) * Math.min(1, run.cool * 1.8);
    const d = run.flow * dt / 13; run.fill = Math.min(1, run.fill + d);
    if (inside && run.cool > .25) run.good += d; else run.bad += d * (over ? 1.4 : .6);
    run.burst = over ? Math.min(1, run.burst + dt * (run.heat - hi) * 1.6) : Math.max(0, run.burst - dt * .25);
    return { inside, over, done: run.fill >= 1, broke: run.burst >= 1 };
  }
  const refresh = run => { run.cool = 1; };
  const purity = run => run.good + run.bad ? run.good / (run.good + run.bad) : 0;
  const yieldOf = run => { const q = purity(run); return run.burst >= 1 ? 0 : q >= .85 ? 3 : q >= .5 ? 2 : 1; };

  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  /* نوشیدن یک پیمانه */
  function drink(S, id) {
    const l = S.life, n = l.need, w = LIST[id]; if (!w || !(S.waters && S.waters[id] > 0)) return null;
    S.waters[id]--; n.thirst = clamp(n.thirst - 22);
    if (id === 'golab') { n.clean = clamp(n.clean + 35); l.scent = S.day; }
    if (id === 'nana') { n.hunger = clamp(n.hunger - 12); if (l.ill && /دل|مسموم/.test(l.ill.name)) l.ill = null; }
    if (id === 'gav') n.fatigue = clamp(n.fatigue - 32);
    if (id === 'sonbol') { n.sleep = clamp(n.sleep - 24); n.mana = clamp(n.mana + 8); }
    if (id === 'zafar') n.mana = clamp(n.mana + 32);
    if (id === 'anarab') { n.thirst = clamp(n.thirst - 40); n.hp = clamp(n.hp + 6); }
    if (id === 'khar') { n.hp = clamp(n.hp + 14); if (l.ill) { l.ill.until--; if (l.ill.until <= S.day) l.ill = null; } }
    if (id === 'ghar') n.temp += (37 - n.temp) * .8;
    return w.say;
  }
  /* معجون‌ها فقط برای فروش نیستند؛ هر اثر پایه کاری با تن می‌کند */
  function tonic(S, p) {
    const l = S.life, n = l.need, out = [], roots = new Map();
    for (const e of p.effects) for (const r of A.rootsOf(e.id)) roots.set(r, Math.max(roots.get(r) || 0, e.tier));
    for (const [r, t] of roots) {
      if (r === 'heal') { n.hp = clamp(n.hp + 16 * t); if (l.ill && t >= 2) { out.push(`${l.ill.name} رفت`); l.ill = null; } else out.push('زخم‌هایت جمع می‌شود'); }
      if (r === 'frost') { n.temp = Math.min(n.temp, 37); n.thirst = clamp(n.thirst - 10 * t); out.push('خنکی در رگ‌هایت می‌دود'); }
      if (r === 'fire') { n.temp = Math.max(n.temp, 37); l.buff = { name: 'گرمای تن', until: S.day + 1 }; out.push('گرما از سینه‌ات بیرون می‌زند'); }
      if (r === 'sleep') { n.sleep = clamp(n.sleep - 22 * t); n.fatigue = clamp(n.fatigue - 8 * t); out.push('انگار یک شب کامل خوابیده‌ای'); }
      if (r === 'love') { l.charm = S.day; out.push('مردم امروز با تو نرم‌ترند'); }
      if (r === 'light') { n.mana = clamp(n.mana + 12 * t); out.push('سایه‌ها کم‌عمق می‌شوند'); }
      if (r === 'power') { n.fatigue = clamp(n.fatigue - 24 * t); out.push('بازوهایت سبک می‌شود'); }
      if (r === 'calm') { n.mana = clamp(n.mana + 18 * t); out.push('نفست بلند و آرام می‌شود'); }
      if (r === 'speed') { l.buff = { name: 'چابکی', until: S.day + 1 }; out.push('زمین زیر پایت کوتاه‌تر شده'); }
      if (r === 'wisdom') { l.skills.lore += 14 * t; out.push('چیزی را که سال‌ها نفهمیده بودی می‌فهمی'); }
    }
    return out.join('؛ ') + '.';
  }

  const api = { LIST, NEED, of, newRun, tick, refresh, purity, yieldOf, drink, tonic };
  if (node) module.exports = api; else root.AB = api;
})(this);
