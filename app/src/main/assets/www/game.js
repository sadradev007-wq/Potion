/* سیمرغ — هسته‌ی بازی: یک زندگی، یک ذخیره؛ منو، نوارها، دکان عطاری و ماجرای بی‌بی ترنج */
'use strict';
const $ = s => document.querySelector(s);
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const { INGREDIENTS: ING, EFFECTS: EFF, SALTS, ing } = L;
const KEY = 'simorgh-game';

const UPGRADES = [
  { id: 'lens', name: 'ذره‌بین اسطرلاب', desc: 'دید بیشتر روی نقشه', price: 90 },
  { id: 'pestle', name: 'دسته‌ی هاون برنجی', desc: 'کوبیدن دو برابر تندتر', price: 70 },
  { id: 'beds', name: 'کرت‌های تازه', desc: 'گیاه بیشتر در باغچه', price: 120 },
  { id: 'bag', name: 'خورجین بزرگ', desc: 'هشت کیلو بار بیشتر', price: 140 },
];
/* نشان‌های بی‌پایان: هر بار که برسی، هدف بعدی بزرگ‌تر می‌شود */
const TRACKS = [
  { id: 'rep', name: 'آبرو', step: 10, value: () => S.rep },
  { id: 'sold', name: 'معجون فروخته‌شده', step: 8, value: () => S.sold },
  { id: 'far', name: 'دورترین سفر (فرسخ)', step: 5, value: () => S.far },
  { id: 'codex', name: 'معجون ترکیبی کشف‌شده', step: 5, value: () => S.known.length },
  { id: 'charm', name: 'معجون طلسم‌شده‌ی تازه', step: 5, value: () => S.charms.length },
  { id: 'beast', name: 'موجود رام یا مغلوب', step: 3, value: () => beaten() },
  { id: 'trade', name: 'سود تجارت', step: 200, value: () => S.biz.earned },
  { id: 'inn', name: 'کاروان‌سرای ساخته‌شده', step: 2, value: () => Object.keys(S.biz.inns).length },
  { id: 'done', name: 'فرمان انجام‌شده', step: 3, value: () => S.contractN },
];
/* نوار کناری؛ پیشه‌ها در را به کارگاه‌های دیگر باز می‌کند */
const RAIL = [['lLive', 'fire', 'زندگی'], ['lMap', 'road', 'راه‌ها'], ['lTown', 'home', 'آبادی'], ['jobs', 'craft', 'پیشه‌ها'], ['lCook', 'bowl', 'آشپزی'], ['lBag', 'bag', 'خورجین'], ['lSelf', 'self', 'من']];
/* اتاق‌های هر پیشه؛ صفحه‌های DEEP تمام‌قاب‌اند */
const ROOMS = {
  attar: ['عطاری', [['shop', 'coin', 'پیشخوان'], ['lab', 'mortar', 'هاون و دیگ'], ['still', 'still', 'آبگون'], ['devices', 'flask', 'تالار کیمیا'], ['garden', 'herb', 'گیاه‌چینی'], ['market', 'basket', 'بازار گیاه'], ['book', 'book', 'دفتر نسخه']]],
  trade: ['بازرگانی', [['trade', 'ship', 'کاروان و کشتی'], ['market', 'basket', 'بازار گیاه']]],
  myth: ['افسانه‌ها', [['myth', 'dragon', 'موجودات و گنج‌نامه']]],
};
const DEEP = ['lab', 'still', 'devices'];
let guild = '';

let S = null, screen = 'menu', modalOpen = false, pendingRecipe = null;

const newBiz = () => ({ level: 0, goods: {}, fleet: [], staff: {}, inns: {}, next: 0, log: [], earned: 0 });
function fresh() {
  return {
    v: 3, gold: 0, rep: 0, day: 1, sold: 0, inv: {}, waters: {}, attar: 0,
    salts: {}, known: [], barrel: [], potions: [], recipes: [], found: [], seen: [[0, 0, 2.2]], up: {}, brew: L.newBrew(), mortar: null,
    plants: [], luck: 1 + rand(1e9), beasts: {}, pet: null, curse: null, charms: [], oldman: null, spun: 0, jam: 0,
    tale: { n: 0, e: {} }, debts: [], glut: {}, biz: newBiz(),
    seed: 1 + rand(1e9), pos: [0, 0], far: 0, gathered: {}, served: {}, looted: {}, visited: { '0,0': 1 }, beaten: {}, contract: null, contractN: 0, level: {},
    saga: false, chapter: 0, done: [], flags: {}, view: 'day', ended: false, life: V.fresh(),
  };
}
const readSave = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
const save = () => { if (S) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* حافظه پر */ } };
/* زندگی‌های نسخه‌ی ۶ همان‌جا که بودند ادامه می‌یابند */
function loadSave() {
  const d = readSave(KEY) || readSave('simorgh-life'); if (!d || !d.life) return null;
  const s = Object.assign(fresh(), d); s.life = Object.assign(V.fresh(), d.life); if (s.up.bag) s.life.sack = 1; s.life.skills = { ...V.fresh().skills, ...d.life.skills };
  return s;
}
/* دستاوردهای «داستان» و «جهان باز» پیشین میراثِ زندگی تازه می‌شوند */
function heirloom() {
  const o = readSave('simorgh-open'), t = readSave('simorgh-story'), v = readSave('simorgh-v1'), d = [o, t, v].filter(x => x && x.brew).sort((a, b) => (b.known || []).length + b.sold - (a.known || []).length - a.sold)[0];
  return d ? { d, story: t && t.brew ? t : null } : null;
}
function inherit(h) {
  for (const k of ['inv', 'salts', 'known', 'potions', 'recipes', 'found', 'seen', 'up', 'beasts', 'pet', 'charms', 'barrel']) if (h.d[k]) S[k] = h.d[k];
  if (S.barrel) for (const b of S.barrel) b.day = S.day;
  S.gold += Math.min(150, Math.round((h.d.gold || 0) * .1)); S.rep += Math.min(20, Math.round((h.d.rep || 0) * .5)); S.attar = 1; if (S.up.bag) life().sack = 1;
  if (h.story && (h.story.chapter || (h.story.done || []).length)) Object.assign(S, { saga: true, chapter: h.story.chapter, done: h.story.done, flags: h.story.flags || {}, ended: !!h.story.ended, view: h.story.ended ? 'day' : 'story' });
}

/* ---------- آنچه باز است ---------- */
const sagaHas = id => S.saga && STORY.unlocked(S.chapter).ing.includes(id);
function unlocked(id) { return !ing(id).dried && (S.rep >= ing(id).rep || sagaHas(id)); }
const openEffects = () => Object.keys(EFF);
const hasFeature = () => true;
const pet = id => S.pet === id;
const cursed = id => !!S.curse && S.curse.id === id && S.day < S.curse.until;
const mapCtx = () => ({ seed: S.seed, vortex: true, ward: pet('simorgh') ? .5 : 1 });
const brewOpt = () => ({ moon: M.moon(S.day), mirror: cursed('mirror'), map: mapCtx() });
const here = () => W.tile(S.seed, S.pos[0], S.pos[1]);
const atHome = () => !S.pos[0] && !S.pos[1];

/* ---------- کمک‌ها ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}
const modalQueue = [];
function modal(html) {
  if (modalOpen) { modalQueue.push(html); return; }
  modalOpen = true; dressBox(html); $('#modalBox').innerHTML = html; $('#modalBox').scrollTop = 0; $('#modal').hidden = false;
}
/* صحنه‌های گفت‌وگو و نبرد قاب پهن می‌خواهند */
const dressBox = html => { $('#modalBox').className = /class="scene/.test(html) ? 'wide' : ''; };
function closeModal() {
  cancelFurnace(); cancelFight();
  cancelAnimationFrame(haggleRaf); $('#modalBox').onpointerdown = $('#modalBox').onclick = null;
  modalOpen = false; $('#modal').hidden = true;
  if (modalQueue.length) modal(modalQueue.shift());
}
const clearModals = () => { modalQueue.length = 0; closeModal(); };
const chip = e => `<span class="chip" style="background:${A.info(e.id).color}">${A.info(e.id).glyph} ${A.info(e.id).name} ${fa(e.tier)}${e.pure > 1 ? ' · خالص ×' + fa(e.pure) : ''}</span>`;
const potionName = p => p.effects.map(e => A.info(e.id).short || A.info(e.id).name).join(' و ');
const usedText = used => Object.entries(used).map(([k, n]) => `${ing(k).name} ×${fa(n)}`).join('، ');
function give(id, n = 1) { S.inv[id] = (S.inv[id] || 0) + n; }

function checkTracks() {
  if (!life().made) return;
  for (const t of TRACKS) {
    const lv = S.level[t.id] || 1;
    if (t.value() >= t.step * lv) {
      const reward = 8 + lv * 7;
      S.level[t.id] = lv + 1; S.gold += reward;
      toast(`🏅 ${t.name} به ${fa(t.step * lv)} رسید — ${fa(reward)} سکه`); Sound.play('magic');
    }
  }
}
/* خورشید یا ماه روی کمان روز */
function dial() {
  const m = life().min, day = V.daylight(m), t = day ? (m - 330) / 840 : ((m < 330 ? m + 1440 : m) - 1170) / 600, a = Math.PI * (1 - Math.max(0, Math.min(1, t))), x = 26 + Math.cos(a) * 21, y = 27 - Math.sin(a) * 21;
  return `<svg class="dial ${day ? '' : 'night'}" viewBox="0 0 52 34"><path d="M5 27a21 21 0 0 1 42 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 4"/><path d="M1 28h50" stroke="currentColor" stroke-width="1.5"/>${day ? `<circle cx="${x}" cy="${y}" r="5.5" class="orb"/>` : `<path d="M${x + 3} ${y - 5}a6 6 0 1 0 0 10a5 5 0 0 1 0-10z" class="orb"/>`}</svg>`;
}
const dateText = () => { const d = V.date(S.day); return `${LD.WEEK[d.week]} ${fa(d.d)} ${LD.MONTHS[d.month]}`; };
function drawBars() {
  const l = life(), sky = V.weather(S.seed, S.day, ...S.pos), low = l.need.hp < 35 || l.need.hunger > 80 || l.need.thirst > 80;
  $('#top').innerHTML = `${dial()}<div class="when"><b>${clockText(l.min)}</b><small>${dateText()}، روز ${fa(S.day)}</small></div><div class="sky">${gl(SKY_GL[sky])}${fa(V.ambient(S))}°</div><div class="placeName">${landName()}</div><div class="grow"></div>${low ? `<button class="warn" data-go="lLive">${gl('heart')} حالت خوب نیست</button>` : ''}${oldManHere() ? '<button data-act="oldman" id="oldBtn">پیر دستورفروش آمده</button>' : ''}<div class="stat">${gl('star')}<b>${fa(S.rep)}</b></div><div class="stat gold">${gl('coin')}<b>${fa(S.gold)}</b></div><button class="ico" data-act="tunes" aria-label="صدا و موسیقی">${gl('music')}</button><button class="ico" data-act="help" aria-label="راهنما">${gl('help')}</button>`;
  $('#rail').innerHTML = `<button class="emblem" data-act="menu" aria-label="منو">${gl('ward')}<span>سیمرغ</span></button>` + RAIL.map(([id, g, t]) => `<button data-go="${id}" class="${screen === id || guild && id === 'jobs' ? 'on' : ''}">${gl(g)}<span>${t}</span></button>`).join('');
  const r = ROOMS[guild], deep = DEEP.includes(screen);
  $('#rooms').innerHTML = r ? `<button class="back" data-go="jobs">${gl('back')} ${r[0]}</button><nav>${r[1].map(([id, g, t]) => `<button data-go="${id}" class="${id === screen ? 'on' : ''}">${gl(g)}${t}</button>`).join('')}</nav>${deep ? `<span class="mini">${clockText(l.min)}</span><span class="mini">${gl('coin')}${fa(S.gold)}</span>` : ''}` : '';
}
const DRAW = { shop: () => drawShop(), lab: () => drawLab(), still: () => drawStill(), garden: () => drawGarden(), market: () => drawMarket(), trade: () => drawTrade(), book: () => drawBook(), devices: () => drawDevices(), myth: () => drawMyth(), jobs: () => drawJobs(), lLive: () => drawLive(), lMap: () => drawLMap(), lTown: () => drawTown(), lCook: () => drawCook(), lBag: () => drawBag(), lSelf: () => drawSelf() };
function refresh() {
  if (screen === 'menu') return drawMenu();
  checkTracks(); drawBars(); DRAW[screen](); save();
}
function go(name) {
  if (S && S.life.made && DEEP.includes(name) && !S.attar) name = 'shop';
  screen = name; swirling = watering = false;
  if (!ROOMS[guild] || !ROOMS[guild][1].some(r => r[0] === name)) guild = Object.keys(ROOMS).find(k => ROOMS[k][1].some(r => r[0] === name)) || '';
  const st = $('#stage').classList; st.toggle('inMenu', name === 'menu'); st.toggle('deep', DEEP.includes(name)); st.toggle('roomy', !!guild); if (name === 'menu') st.remove('making');
  document.querySelectorAll('.screen').forEach(e => e.classList.toggle('active', e.id === name));
  refresh();
}

/* ---------- منو و شروع ---------- */
function drawMenu() {
  const l = loadSave(), on = l && l.life.made, d = on ? V.date(l.day) : null;
  $('#menu').innerHTML = `<div class="titleBox"><h1>سیمرغ</h1><p class="sub">یک جهان، یک زندگی، هر راهی که خودت بروی</p>
    ${on ? `<button class="big" data-act="play">${gl('path')}<span>ادامه بده<small>${l.life.c.first}، روز ${fa(l.day)} · ${LD.MONTHS[d.month]} سال ${fa(d.year)} · ${fa(l.gold)} سکه</small></span></button><button class="line" data-act="askNew">زندگی تازه</button>` : `<button class="big" data-act="newGame">${gl('spark')}<span>چشم باز کن<small>آشپز، عطار، بازرگان، شکارچی یا هیچ‌کدام</small></span></button>`}
    <button class="line" data-act="tunes">موسیقی و صدا</button></div>`;
}
function play() {
  clearModals(); picked = []; device = 'hall'; pendingRecipe = null; guild = ''; townTab = 'square';
  S = loadSave() || fresh(); charmP = charmG = null; run = null;
  if (!S.plants.length) S.plants = homePlants();
  mortarDirty(); pan = [0, 0]; go('lLive');
}
function newGame() { clearModals(); S = fresh(); S.plants = homePlants(); save(); play(); }
function showIntro() {
  const c = STORY.CHAPTERS[S.chapter];
  modal(`<h2>${c.title}</h2><div class="tale">${c.intro.map(p => `<p>${p}</p>`).join('')}</div><div class="row"><button class="green" data-act="close">ادامه</button></div>`);
}
function showHelp() {
  modal(`<h2>هاون و دیگ</h2><ul class="list">
    <li>گیاهی از سینی بردار و در هاون بینداز. دسته را <b>بالا ببر و بکوب</b>، یا دایره‌وار <b>بسای</b>. هرچه نرم‌تر، راهش روی نقشه بلندتر.</li>
    <li>در دیگ بریز و با ملاقه <b>دایره‌وار هم بزن</b> تا معجون روی نقشه راه بیفتد.</li>
    <li><b>آب</b> معجون را به میانه برمی‌گرداند. لکه‌های تیره زهرند.</li>
    <li>روی نشان هر اثر <b>دَم</b> را بزن تا اثر بنشیند. دقیق‌تر، درجه بالاتر. در گرداب دَم را نگه دار.</li>
    <li>در <b>آبگون</b> از سه دسته گیاه عرق و گلاب بگیر: آتش را در بازه نگه دار و آب تشت را تازه کن.</li>
    <li>معجون فقط برای فروش نیست؛ خودت هم می‌توانی بنوشی.</li></ul>
    <p>برای شروع: نعنا را کامل بکوب و هم بزن تا به نشان شمالی برسی.</p><div class="row"><button class="green" data-act="close">فهمیدم</button></div>`);
}

/* ---------- روز، مشتری، باغچه ---------- */
function sprout(pool, count) {
  const slots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) slots.push([c, r]);
  slots.sort(() => Math.random() - .5);
  return slots.slice(0, count).map(([c, r]) => ({ id: pick(pool), x: 60 + c * 118 + rand(28), y: 175 + r * 112 + rand(16) }));
}
function homePlants() {
  const pool = Object.keys(ING).filter(id => ing(id).garden && unlocked(id)).flatMap(id => Array(ing(id).garden).fill(id));
  return sprout(pool, (S.up.beds ? 14 : 10) + (pet('barmaye') ? 3 : 0));
}
/* نام، پیچش و درجه‌ی سفارش را از سناریو کامل می‌کند */
function dress(o) {
  const tw = o.sc === undefined || o.beast ? null : TALE.scene(o.sc).twist;
  return { ...o, who: o.beast ? M.BEASTS[o.beast].name : o.who || 'مشتری', tw, tier: Math.max(o.tier || 0, tw && tw.tier || 0) || undefined };
}

/* ---------- سفارش‌ها و دکان ---------- */
const storyQuest = () => S.saga && !S.ended && atHome() ? STORY.CHAPTERS[S.chapter].quests.map((q, i) => ({ ...q, i })).find(q => !S.done.includes(q.i)) : null;
function villageState() {
  const t = here(), k = W.key(t.x, t.y);
  let sv = S.served[k];
  if (!sv || sv.day !== S.day) sv = S.served[k] = { day: S.day, n: 0 };
  return { t, sv, list: W.orders(S.seed, t, S.day, S.rep, (sv.extra || 0) + (atHome() ? guests() : 0)) };
}
/* سفارشی که اکنون روی پیشخوان است */
function currentOrder() {
  const q = S.view === 'story' && storyQuest(); if (q) return { ...q, story: true };
  const t = here();
  if (t.site !== 'village' && t.site !== 'home') return null;
  const { sv, list } = villageState(), o = list[sv.n];
  if (!o) return o;
  // سناریوی این مشتری یک بار ساخته و نگه داشته می‌شود
  if (sv.at !== sv.n) { sv.at = sv.n; sv.sc = TALE.next(S.luck, S.tale, o.want[0]); }
  const sc = TALE.scene(sv.sc), base = { ...o, sc: sv.sc, face: sc.face, who: sc.who };
  // معجون‌های کشف‌شده گاهی سفارش داده می‌شوند
  if (S.known.length && L.hash(S.seed, t.x, t.y, S.day, sv.n, 9) < .25) {
    const id = S.known[Math.floor(L.hash(S.seed, S.day, sv.n, 10) * S.known.length)];
    return dress({ sc: sv.sc, face: sc.face, who: sc.who, want: [id], line: TALE.rumor(sv.sc, A.info(id).name) });
  }
  // گاهی موجودی افسانه‌ای مشتری است و با ماده‌ی کمیاب انعام می‌دهد
  const beast = L.hash(S.seed, t.x, t.y, S.day, sv.n, 11) < .15 ? M.beastFor(L.hash(S.seed, S.day, sv.n, 12), .1, 6, t.biome) : undefined;
  const more = o.want.slice(1).map(w => 'راستی… ' + TALE.CAUSES[w][sv.sc % 20]);
  return dress({ ...base, beast, line: [beast ? sc.cause : sc.text, ...more].join('\n') });
}
function conditions(o) {
  const c = [];
  if (o.want.length > 1) c.push(o.want.length > 2 ? 'هر سه اثر در یک شیشه' : 'هر دو اثر در یک شیشه');
  if (o.tier) c.push(`دست‌کم درجه‌ی ${fa(o.tier)}`);
  if (o.without) c.push(`بدون ${ing(o.without).name}`);
  if (o.beast) c.push('انعام: یک ماده‌ی کمیاب');
  if (o.avoid) c.push(`پاداش ۴۰٪ اگر بدون ${ing(o.avoid).name} باشد`);
  if (o.tw && o.tw.note) c.push(o.tw.note);
  return c.join(' • ');
}
const potionList = (act, extra) => '<div id="potions">' + (S.potions.length
  ? S.potions.map((p, i) => `<button class="potion" data-act="${act}" data-i="${i}">${bottle(p.effects)}<span>${potionName(p)}</span><small>درجه ${p.effects.map(e => fa(e.tier)).join('،')} · ${fa(L.potionValue(p.effects))}</small></button>`).join('')
  : `<div class="empty">${extra}</div>`) + '</div>';

/* کلید عطارخانه: بخر یا با شاگردی به دست بیاور */
function lockedShop() {
  const past = S.life.apprentice || 0;
  return `<div id="customer"><div id="portrait" style="background-image:url(img/c2.jpg)"></div><div id="speech" class="panel"><h2>گلنار، نگهدار کلید</h2>${atHome()
    ? `<p>«عطارخانه‌ی بی‌بی ترنج سال‌هاست بسته است. کلیدش دست من است. به کسی می‌دهم که یا پولش را بدهد، یا نشان بدهد دستش بوی گیاه می‌گیرد.»</p><p><small>عطاری یکی از پیشه‌هاست؛ اگر دلت نخواست، هیچ‌وقت سراغش نیا.</small></p>
    <div class="row"><button class="green" data-act="attarBuy" ${S.gold >= 35 ? '' : 'disabled'}>کلید را بخر، ۳۵ سکه</button><button data-act="attarLearn">شاگردی کن، ۳ ساعت (${fa(past)} از ۳ بار)</button></div>`
    : `<p>عطارخانه در کاریز است و کلیدش پیش گلنار. ${direction(-S.pos[0], -S.pos[1])} فرسخ راه تا آنجا.</p><div class="row"><button class="green" data-act="lwalk" data-x="0" data-y="0">به کاریز برو</button></div>`}</div></div>`;
}
function drawShop() {
  const el = $('#shop'); if (!S.attar) { el.innerHTML = lockedShop(); return; }
  const o = currentOrder(), q = storyQuest(), t = here(), town = ['village', 'home'].includes(t.site);
  const letter = atHome() && !S.saga && !S.ended;
  const tabs = q || letter ? `<div class="subTabs center"><button data-act="view" data-v="day" class="${S.view !== 'story' ? 'on' : ''}">مشتری‌های امروز</button><button data-act="view" data-v="story" class="${S.view === 'story' ? 'on' : ''}">${letter ? 'دفتر روی طاقچه' : 'ماجرای بی‌بی ترنج'}</button></div>` : '';
  let body = '', pic = '';
  if (letter && S.view === 'story') { pic = 'img/simorgh.jpg'; body = `<h2>دفتری با برگ‌های کنده</h2><p>روی طاقچه، زیر سه انگشت خاک، دفتری مانده. روی جلدش نوشته: «برای کسی که بعد از من بیاید. برگ‌ها دست مردم است. آب هم به آن‌ها بسته است.»</p><p><small>اگر بخوانی‌اش، ماجرایی شش‌فصلی آغاز می‌شود. اگر نه، همان‌جا می‌ماند.</small></p><div class="row"><button class="green" data-act="sagaOn">باز کن و بخوان</button><button class="ghost" data-act="view" data-v="day">بگذار بماند</button></div>`; }
  else if (o) {
    const cond = conditions(o), asked = o.story ? null : villageState().sv.asked || [];
    pic = o.beast ? PIC.of(o.beast) : `img/${o.simorgh ? 'simorgh' : 'c' + o.face}.jpg`;
    body = `<h2>${o.who}</h2><p>${o.story ? o.line : '«' + o.line.replace('\n', '<br>') + '»'}</p>${asked ? asked.map(([k, x]) => `<p class="asked"><b>${k === 'why' ? '«چرا همین؟»' : TALK.ASK[k].q}</b> ${x}</p>`).join('') : ''}
      ${cond ? `<small class="cond">${cond}</small>` : ''}
      ${asked && !o.beast && asked.length < 3 ? `<div class="replies">${['since', 'tried', 'why', 'more'].filter(k => !asked.some(a => a[0] === k)).map(k => `<button data-act="askC" data-k="${k}">${k === 'why' ? '«چرا همین؟»' : TALK.ASK[k].q}</button>`).join('')}</div>` : ''}
      <div class="row"><button data-act="hint">راهنمایی، ۵ سکه</button>${o.choice ? `<button class="red" data-act="choiceNo">${STORY.CHOICE.options.refuse}</button>` : o.story ? '' : '<button class="ghost" data-act="refuse">بعداً بیا</button>'}</div>`;
  } else body = town ? `<h2>پیشخوان خلوت است</h2><p>${pick(['امروز دیگر کسی نمی‌آید. بوی گلاب مانده و صدای یک مگس.', 'آخرین مشتری در را نیمه‌باز گذاشته. باد برگ‌های دفتر را ورق می‌زند.'])}</p><div class="row"><button class="green" data-go="lab">سراغ دیگ برو</button><button data-act="lido" data-do="sleep">تا فردا بخواب</button></div>` : '<h2>بیابان و راه</h2><p>اینجا مشتری نیست. مشتری‌ها در آبادی‌اند.</p><div class="row"><button data-go="lMap">راه‌ها را ببین</button></div>';
  const c = S.contract;
  if (c && c.x === S.pos[0] && c.y === S.pos[1]) body = `<h2>فرمان ${c.name}</h2><p>معجون ${EFF[c.want[0]].name} با دست‌کم درجه‌ی ${fa(c.tier)}، پاداش ${fa(c.reward)} سکه. از قفسه انتخابش کن.</p>` + (o ? `<small class="cond">یا به مشتری بده: ${o.who} «${o.line.split('\n')[0]}»</small>` : '');
  el.innerHTML = `${tabs}<div id="customer">${pic ? `<div id="portrait" class="${o && o.simorgh ? 'simorgh' : ''}" style="background-image:url(${pic})"></div>` : ''}<div id="speech" class="panel">${body}</div></div>` + potionList('offer', 'قفسه خالی است. در «هاون و دیگ» چیزی بساز.');
}

const REJECT = {
  wrong: '«نه، این به کارم نمی‌آید.»', partial: '«این فقط بخشی از خواسته‌ام است.»',
  weak: '«این خیلی ضعیف است. درجه‌ی بالاتری می‌خواهم.»', banned: '«در این چیزی هست که گفتم نباشد.»',
};
function offer(i) {
  const p = S.potions[i], c = S.contract;
  if (c && c.x === S.pos[0] && c.y === S.pos[1] && !STORY.reject(c, p)) {
    S.potions.splice(i, 1); S.gold += c.reward; S.rep += 2 + c.tier; S.sold++; S.contractN++; S.contract = null; skillUp('attar', 14);
    Sound.play('coin'); toast(`فرمان انجام شد! ${fa(c.reward)} سکه و ${fa(2 + c.tier)} آبرو`); return refresh();
  }
  const o = currentOrder();
  if (!o) return toast('الان مشتری نداری.');
  const why = STORY.reject(o, p);
  if (why) { Sound.play('bad'); return toast(`${o.who}: ${REJECT[why]}`); }
  let price = L.potionValue(p.effects) * (o.want.length > 1 ? 1.3 : 1) * (o.tier ? 1.2 : 1);
  if (o.avoid && !p.used[o.avoid]) price *= 1.4;
  price *= W.priceMult(...S.pos) * V.attarRate(S);
  if (o.tw) price *= o.tw.id === 'coin' ? (Math.random() < .5 ? 2 : .5) : o.tw.mult;
  price *= 1 + T.LEVELS[S.biz.level].bonus;
  const asked = o.story ? [] : villageState().sv.asked || []; price *= 1 + asked.length * .04; // کسی که گوش می‌دهد بیشتر می‌گیرد
  if (o.choice) price *= 3;
  if (pet('homa')) price *= 1.2;
  if (cursed('mute')) price *= .8;
  const best = Math.max(...p.effects.filter(e => o.want.some(w => STORY.match(e.id, w))).map(e => e.tier));
  const finish = final => {
    const tw = o.tw ? o.tw.id : '';
    S.potions.splice(S.potions.indexOf(p), 1); S.sold++;
    if (tw === 'debt') S.debts.push({ day: S.day + 2, gold: final, who: o.who }); else S.gold += final;
    const gain = best >= 3 ? 3 : best >= 2 ? 2 : 1;
    S.rep += gain; Sound.play('coin'); skillUp('attar', 8 + best * 3);
    say(`${o.who} شیشه را در شال پیچید و رفت. ${final} سکه${tw === 'debt' ? ' نسیه' : ''}.`);
    const said = TALE.THANKS[o.want[0]], bonus = twistGift(tw);
    toast(`${tw === 'debt' ? '📒 نسیه: ' : ''}${fa(final)} سکه، ${fa(gain)} آبرو${bonus ? ' · ' + bonus : ''}${said && !o.story && !o.beast ? ` — «${pick(said)}»` : ''}`);
    if (o.beast) { record(o.beast); toast(`${o.who} ${fa(final)} سکه داد و ${giveRare(1)} انعام!`); }
    if (o.story) completeQuest(o);
    else { const { sv } = villageState(); sv.n++; sv.asked = []; }
    refresh();
    if (tw === 'gossip') gossip(o.who);
  };
  // سفارش داستان، مشتری شتاب‌زده و شیر یا خط چانه ندارند
  if (o.story || o.tw && ['haste', 'coin'].includes(o.tw.id)) finish(Math.max(1, Math.round(price)));
  else haggle(Math.round(price), finish);
}
/* هدیه‌ی پیچش‌ها؛ متن کوتاهی برای پیام برمی‌گرداند */
function twistGift(id) {
  if (id === 'poor') { const g = Object.keys(ING).filter(k => unlocked(k) && ING[k].garden); return 'گیاه: ' + [0, 1, 2].map(() => { const k = pick(g); give(k); return ing(k).name; }).join('، '); }
  if (id === 'gift') { const k = pick(Object.keys(SALTS)); S.salts[k] = (S.salts[k] || 0) + 1; return SALTS[k].name; }
  if (id === 'fame') { S.rep += 3; return '۳ آبروی دیگر'; }
  if (id === 'friend') { const { sv } = villageState(); sv.extra = (sv.extra || 0) + 1; return 'دوستش در راه است'; }
  return '';
}
function completeQuest(q) {
  S.done.push(q.i);
  if (q.choice) { S.flags[q.choice] = 'sell'; S.rep = Math.max(0, S.rep - 3); }
  if (!q.simorgh) modal(`<h2>${q.who}</h2><p>${q.thanks}</p><div class="row"><button class="green" data-act="close">ادامه</button></div>`);
  finishChapter();
}
function finishChapter() {
  const c = STORY.CHAPTERS[S.chapter];
  if (storyQuest()) return;
  S.gold += c.reward; Sound.play('magic');
  if (S.chapter === STORY.CHAPTERS.length - 1) {
    S.ended = true; S.view = 'day';
    modal(`<h2>پایان ماجرای بی‌بی ترنج</h2><p>${c.quests[0].thanks}</p><p>${STORY.ENDINGS[S.flags.shadow === 'sell' ? 'shadow' : 'bright']}</p>
      <p><small>داستان تمام شد، زندگی نه. فردا هم مشتری هست، و راه، و دیگ.</small></p><div class="row"><button class="green" data-act="close">به زندگی برگرد</button></div>`);
    return;
  }
  S.chapter++; S.done = []; S.view = 'story';
  const added = STORY.CHAPTERS[S.chapter].add;
  added.ing.forEach(id => give(id, 3));
  S.plants = homePlants();
  modal(`<h2>${c.title} تمام شد ✓</h2><p>پاداش: ${fa(c.reward)} سکه${added.ing.length ? ` — و سه تا از هر کدام: ${added.ing.map(id => ing(id).name).join('، ')}` : ''}</p><div class="row"><button class="green" data-act="close">ادامه</button></div>`);
  showIntro();
}

let haggleRaf;
function haggle(base, done) {
  let bonus = 0, tries = 3, pos = 0, dir = 1, zoneAt = 20 + rand(55), last = performance.now();
  const width = 16;
  modal(`<h2>چانه‌زنی</h2><p>وقتی عقربه روی بخش طلایی است «چانه بزن» را لمس کن. سه فرصت داری.</p>
    <div id="bar"><div id="zone"></div><div id="needle"></div></div>
    <p id="hInfo"></p>
    <div class="row"><button data-h="hit" class="red">چانه بزن!</button><button data-h="deal" class="green">🤝 معامله</button></div>`);
  const info = () => { $('#zone').style.cssText = `left:${zoneAt}%;width:${width}%`; $('#hInfo').textContent = `قیمت: ${fa(Math.round(base * (1 + bonus)))} سکه — فرصت: ${fa(tries)}`; };
  info();
  const tick = now => {
    pos += dir * Math.min(50, now - last) * .075; last = now;
    if (pos > 99) { pos = 99; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
    const n = $('#needle'); if (!n) return;
    n.style.left = pos + '%';
    haggleRaf = requestAnimationFrame(tick);
  };
  haggleRaf = requestAnimationFrame(tick);
  $('#modalBox').onpointerdown = ev => {
    if (!ev.target.closest('[data-h=hit]') || !tries) return;
    tries--;
    if (pos >= zoneAt - 1 && pos <= zoneAt + width) { bonus += .12; Sound.play('coin'); } else { bonus -= .06; Sound.play('bad'); }
    zoneAt = 8 + rand(70); info();
  };
  // «معامله» با click تا لمس به دکمه‌ی زیر پنجره نرسد
  $('#modalBox').onclick = ev => {
    if (!ev.target.closest('[data-h=deal]')) return;
    ev.stopPropagation(); closeModal(); done(Math.round(base * (1 + bonus)));
  };
}

/* ---------- باغچه، بازار، دفتر ---------- */
function drawGarden() {
  const t = here();
  let title, plants;
  if (atHome()) { plants = S.plants; title = plants.length ? 'باغچه‌ی کاریز؛ روی گیاه‌ها بزن تا بچینی' : 'باغچه خالی است؛ فردا دوباره می‌روید'; }
  else {
    const g = gatherState();
    plants = g.plants;
    title = `${W.BIOMES[t.biome].name}: ` + (plants.length ? 'گیاهان خودرو را بچین' : `چیزی نمانده؛ ${fa(W.REGROW)} روز دیگر برگرد`);
  }
  const el = $('#garden');
  el.style.background = atHome() ? '' : `radial-gradient(ellipse at 50% 70%, ${W.BIOMES[t.biome].color}, #3b2a1c)`;
  el.innerHTML = `<div class="title panel">${title}</div>` +
    plants.map((p, i) => `<button class="plant" data-act="harvest" data-i="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${ing(p.id).name}">${icon(p.id)}</button>`).join('');
}
/* گیاهان خانه‌ی کنونی؛ چند روز پس از چیدن دوباره می‌رویند */
function gatherState() {
  const t = here(), k = W.key(t.x, t.y);
  let g = S.gathered[k];
  if (!g || S.day - g.day >= W.REGROW) {
    const rares = Array.from({ length: 1 + rand(2) }, () => R.choose(Math.random(), Math.random(), Math.random(), M.maxRarity(S.rep), t.biome));
    const pool = W.BIOMES[t.biome].gather.flatMap(id => Array(id === 'feather' ? 1 : id === 'crystal' ? 2 : 5).fill(id));
    g = S.gathered[k] = { day: S.day, plants: sprout(pool, 4 + rand(3)).map((p, i) => i < rares.length ? { ...p, id: rares[i] } : p) };
  }
  return g;
}
const market = () => ['home', 'village'].includes(here().site) ? W.stock(S.seed, here()) : null;
const canBrew = r => Object.entries(r.used).every(([k, n]) => (S.inv[k] || 0) >= n);
function journal() {
  const c = S.saga && STORY.CHAPTERS[S.chapter], tale = c ? `<h2>${c.title}</h2><ul class="list">` + c.quests.map((q, i) => `<li>${S.done.includes(i) || S.ended ? '✓' : '○'} ${q.who}: ${q.want.map(w => A.info(w).name).join(' و ')}${q.tier ? ' (درجه‌ی ' + fa(q.tier) + ')' : ''}</li>`).join('') + '</ul><button data-act="intro">خواندن دوباره‌ی این فصل</button>' : '';
  return tale + '<h2>نشان‌ها</h2><ul class="list">' + TRACKS.map(t => `<li>${t.name}: ${fa(t.value())} از ${fa(t.step * (S.level[t.id] || 1))}</li>`).join('') + '</ul>';
}
function drawBook() {
  $('#book').innerHTML = `<div class="scroll panel">${journal()}<h2 style="margin-top:14px">دفتر نسخه‌ها</h2>` + (S.recipes.length
    ? '<div class="grid">' + S.recipes.map((r, i) => `<div class="card">${bottle(r.effects)}<div>${r.effects.map(chip).join('')}<br>${usedText(r.used)}</div>
      <div style="flex:none"><button class="green" data-act="rebrew" data-i="${i}" ${canBrew(r) ? '' : 'disabled'}>بساز</button><br><button class="ghost" data-act="forget" data-i="${i}">حذف</button></div></div>`).join('') + '</div>'
    : '<p>هنوز نسخه‌ای ثبت نکرده‌ای. وقتی معجونی را شیشه کردی، «ثبت نسخه» را بزن.</p>') + '</div>';
}

/* ---------- کنش‌ها ---------- */
const ACTIONS = {
  play, newGame,
  askNew: () => modal('<h2>زندگی تازه؟</h2><p>این زندگی با همه‌ی آدم‌ها و خاطره‌هایش پاک می‌شود.</p><div class="row"><button class="red" data-act="newGame">بله، از نو</button><button data-act="close">نه</button></div>'),
  menu: () => { clearModals(); save(); go('menu'); },
  help: () => { if (ROOMS[guild] && guild === 'attar') return showHelp(); if (life().made) { selfTab = 'guide'; go('lSelf'); } }, intro: showIntro, close: () => closeModal(),
  sound: () => { Sound.on = !Sound.on; try { localStorage.setItem('simorgh-sound', Sound.on ? '1' : '0'); } catch (e) { /* */ } $('#modalBox').innerHTML = tunesHtml(); },
  sagaOn: () => { S.saga = true; S.view = 'story'; say('دفتر بی‌بی ترنج را باز کردی. بویش بوی زعفران و نم است.', 'up'); refresh(); showIntro(); },
  attarBuy: () => { if (S.gold < 35 || !atHome()) return; S.gold -= 35; getKey('کلید سنگین‌تر از آن است که به نظر می‌آید. گلنار سکه‌ها را نشمرد.'); },
  attarLearn: () => { if (!atHome()) return; spend(180, { rest: true }); if (life().dead) return after(); const n = life().apprentice = (life().apprentice || 0) + 1; say(['برگ‌ها را از ساقه جدا می‌کنی تا انگشت‌هایت سبز شود. گلنار فقط نگاه می‌کند.', 'امروز هاون سابیدی. دستت تاول زد و بوی نعنا گرفت.', 'گلنار پیاله‌ای جلویت گذاشت: «چیست؟» بو کشیدی. «گاوزبان. کمی مانده.» کلید را روی میز گذاشت.'][Math.min(2, n - 1)]); skillUp('attar', 20); if (n >= 3) return getKey('کلید حالا مال توست. هنوز گرم است.'); after(); },
  askC: d => { const o = currentOrder(); if (!o || o.story) return; const { sv } = villageState(); sv.asked = [...(sv.asked || []), [d.k, TALK.customer(d.k, o.want[0])]]; spend(3); refresh(); },
  view: d => { S.view = d.v; refresh(); },
  offer: d => offer(+d.i),
  hint: () => {
    const o = currentOrder();
    if (!o) return;
    if (S.gold < 5) return toast('سکه کافی نداری.');
    const id = o.want.find(w => !S.potions.some(p => p.effects.some(e => STORY.match(e.id, w)))) || o.want[0], e = A.info(id);
    if (e.parents) { S.gold -= 5; toast(`در خمره‌ی آمیزش: ${e.parents.map(p => A.info(p).name).join(' + ')}`); return refresh(); }
    const dir = [Math.abs(e.y) > 1.5 ? (e.y < 0 ? 'شمال' : 'جنوب') : '', Math.abs(e.x) > 1.5 ? (e.x < 0 ? 'غرب' : 'شرق') : ''].filter(Boolean).join(' ');
    S.gold -= 5; toast(`دنبال «${e.name}» بگرد؛ سمت ${dir} نقشه.`); refresh();
  },
  refuse: () => { const { sv } = villageState(); sv.n++; sv.asked = []; toast('مشتری رفت.'); refresh(); },
  choiceNo: () => {
    const q = storyQuest();
    if (!q || !q.choice) return;
    S.flags[q.choice] = 'refuse'; S.done.push(q.i); S.rep += 6;
    toast('غریبه زیر لب گفت: «عطار درستکار…» و رفت.'); finishChapter(); refresh();
  },
  harvest: d => {
    const list = atHome() ? S.plants : gatherState().plants, p = list.splice(+d.i, 1)[0];
    if (!p) return;
    give(p.id); Sound.play('tap'); toast(`+۱ ${ing(p.id).name}`); skillUp('attar', 1); if (!passTime(6)) refresh();
  },
  upgrade: d => { const u = UPGRADES.find(x => x.id === d.id); if (S.up[u.id] || S.gold < u.price) return; S.gold -= u.price; S.up[u.id] = true; if (u.id === 'bag') life().sack = 1; Sound.play('magic'); refresh(); },
  saveRecipe: () => {
    if (pendingRecipe) { S.recipes.push(pendingRecipe); pendingRecipe = null; }
    closeModal(); refresh(); toast('در دفتر ثبت شد.');
  },
  rebrew: d => {
    const r = S.recipes[+d.i]; if (!canBrew(r)) return;
    for (const [k, n] of Object.entries(r.used)) S.inv[k] -= n;
    const made = { effects: r.effects.map(e => ({ ...e })), used: { ...r.used } };
    S.potions.push(made); made.effects.forEach(e => { if (EFF[e.id] && !S.found.includes(e.id)) S.found.push(e.id); });
    Sound.play('magic'); toast(`معجون ${potionName(r)} ساخته شد.`); skillUp('attar', 4); discover(made); if (!passTime(25)) refresh();
  },
  forget: d => { S.recipes.splice(+d.i, 1); refresh(); },
};

document.addEventListener('click', ev => {
  const nav = ev.target.closest('[data-go]');
  if (nav) { Sound.play('tap'); return go(nav.dataset.go); }
  const el = ev.target.closest('[data-act]');
  if (el && !el.disabled) ACTIONS[el.dataset.act](el.dataset);
});

const getKey = text => { V.openAttar(S); say(text, 'up'); Sound.play('magic'); refresh(); modal(`<h2>عطارخانه باز شد</h2><p>${text}</p><p>در کیفت چند دسته گیاه، هاون و دیگ سفری هست. هر جا باشی می‌توانی معجون بسازی؛ مشتری در آبادی‌ها پیدا می‌شود.</p><div class="row"><button class="green" data-act="help">هاون و دیگ چطور کار می‌کند؟</button><button data-act="close">خودم می‌فهمم</button></div>`); };

/* دکمه‌ی بازگشت اندروید */
window.onBack = () => {
  if (modalOpen && hunt) { toast('از نبرد نمی‌شود این‌طور گذشت؛ بگریز یا بجنگ.'); return true; }
  if (modalOpen) { closeModal(); return true; }
  if (screen === 'menu') return false;
  if (screen === 'devices' && device !== 'hall') { device = 'hall'; refresh(); return true; }
  if (screen === 'lTown' && townTab !== 'square') { townTab = 'square'; refresh(); return true; }
  go(guild ? 'jobs' : screen === 'lLive' ? 'menu' : 'lLive'); return true;
};

function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `translate(${(innerWidth - 1280 * k) / 2}px,${(innerHeight - 720 * k) / 2}px) scale(${k})`;
}
addEventListener('resize', fit);
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
