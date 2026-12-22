/* عطارخانه‌ی سیمرغ — هسته‌ی بازی: ذخیره، منو، دکان، دو حالت داستانی و جهان باز */
'use strict';
const $ = s => document.querySelector(s);
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const { INGREDIENTS: ING, EFFECTS: EFF, SALTS } = L;
const KEYS = { story: 'simorgh-story', open: 'simorgh-open' };

const NAMES = ['بابا رحیم کشاورز', 'گلنار بازرگان', 'سهراب نگهبان', 'فرهاد شاعر', 'مسافر ناشناس', 'آیدا کوچولو'];
const REQUESTS = {
  heal: ['دستم موقع کار بریده و زخمش خوب نمی‌شود.', 'از پشت‌بام افتادم و همه‌جایم درد می‌کند.'],
  frost: ['ظهر تابستان دارم می‌پزم! چیزی بده خنک شوم.', 'تب دارم و پیشانی‌ام مثل تنور است.'],
  sleep: ['سه شب است پلک روی هم نگذاشته‌ام.', 'بچه‌ی همسایه تا صبح گریه می‌کند؛ می‌خواهم سنگین بخوابم.'],
  fire: ['شب‌های کویر از سرما دندان‌هایم به هم می‌خورد.', 'اجاق خانه خاموش است و استخوان‌هایم یخ زده.'],
  love: ['دلم پیش کسی است ولی او اصلاً مرا نمی‌بیند.', 'دو برادرم قهرند؛ می‌خواهم دل‌هایشان نرم شود.'],
  light: ['باید شب از قنات تاریک رد شوم.', 'شمع ندارم و نسخه‌ی خطی‌ام ناتمام مانده.'],
  power: ['فردا باید سنگ آسیاب را جابه‌جا کنم.', 'در زورخانه حریفم دو برابر من است!'],
  calm: ['دلم مثل سیر و سرکه می‌جوشد.', 'فردا باید پیش حاکم حرف بزنم و دست‌هایم می‌لرزد.'],
  speed: ['نامه باید پیش از غروب به شهر بعدی برسد.', 'بزم فرار کرده و هیچ‌کس به گردش نمی‌رسد.'],
  wisdom: ['پادشاه معمایی پرسیده که هیچ‌کس جوابش را نمی‌داند.', 'امتحان مکتب‌خانه نزدیک است و چیزی در سرم نمی‌ماند.'],
};
const UPGRADES = [
  { id: 'lens', name: 'ذره‌بین اسطرلاب', desc: 'دید بیشتر روی نقشه', price: 90 },
  { id: 'pestle', name: 'دسته‌ی هاون برنجی', desc: 'کوبیدن دو برابر تندتر', price: 70 },
  { id: 'beds', name: 'کرت‌های تازه', desc: 'گیاه بیشتر در باغچه', price: 120 },
  { id: 'bag', name: 'خورجین بزرگ', desc: 'توشه‌ی سفر ۲۰ تا', price: 140, mode: 'open' },
];
/* نشان‌های بی‌پایان جهان باز: هر بار که برسی، هدف بعدی بزرگ‌تر می‌شود */
const TRACKS = [
  { id: 'rep', name: 'آبرو', step: 10, value: () => S.rep },
  { id: 'sold', name: 'معجون فروخته‌شده', step: 8, value: () => S.sold },
  { id: 'far', name: 'دورترین سفر (فرسخ)', step: 5, value: () => S.far },
  { id: 'codex', name: 'معجون ترکیبی کشف‌شده', step: 5, value: () => S.known.length },
  { id: 'done', name: 'فرمان انجام‌شده', step: 3, value: () => S.contractN },
];
const NAV = {
  story: [['shop', '🏺 دکان'], ['lab', '⚗️ کارگاه'], ['devices', '⚙️ دستگاه‌ها'], ['garden', '🌿 باغچه'], ['market', '🐫 بازار'], ['book', '📖 دفتر']],
  open: [['world', '🧭 جهان'], ['shop', '🏺 مشتری‌ها'], ['lab', '⚗️ کارگاه'], ['devices', '⚙️ دستگاه‌ها'], ['garden', '🌿 چیدن'], ['market', '🐫 بازار'], ['book', '📖 دفتر']],
};

let S = null, MODE = null, screen = 'menu', modalOpen = false, pendingRecipe = null;

const isStory = () => MODE === 'story';
function fresh(mode) {
  const s = {
    v: 2, gold: 40, rep: 0, day: 1, sold: 0, inv: { mint: 4, saffron: 3, thistle: 3, mushroom: 3 },
    salts: {}, known: [], barrel: [], potions: [], recipes: [], found: [], seen: [[0, 0, 2.2]], up: {}, brew: L.newBrew(), mortar: null,
    plants: [], queue: 0, customer: null,
  };
  if (mode === 'story') Object.assign(s, { chapter: 0, done: [], flags: {}, view: 'story', ended: false });
  else Object.assign(s, { inv: { ...s.inv, rose: 2 }, seed: 1 + rand(1e9), pos: [0, 0], food: 12, far: 0, gathered: {}, served: {}, looted: {}, visited: { '0,0': 1 }, contract: null, contractN: 0, level: {} });
  return s;
}
const readSave = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
const save = () => { if (S) try { localStorage.setItem(KEYS[MODE], JSON.stringify(S)); } catch (e) { /* حافظه پر */ } };
/* پیشرفت نسخه‌ی اول به جهان باز منتقل می‌شود */
function oldSave() {
  const d = readSave('simorgh-v1');
  if (!d || !d.brew) return null;
  const s = fresh('open');
  for (const k of ['gold', 'rep', 'day', 'sold', 'inv', 'potions', 'recipes', 'found', 'seen', 'up']) if (d[k] !== undefined) s[k] = d[k];
  s.needDay = true;
  return s;
}
const loadSave = mode => readSave(KEYS[mode]) || (mode === 'open' ? oldSave() : null);

/* ---------- آنچه در این حالت باز است ---------- */
function unlocked(id) { if (ING[id].dried) return false; return isStory() ? STORY.unlocked(S.chapter).ing.includes(id) : S.rep >= ING[id].rep; }
function openEffects() { return isStory() ? STORY.unlocked(S.chapter).effects : Object.keys(EFF); }
function hasFeature(f) { return isStory() ? STORY.unlocked(S.chapter).features.includes(f) : true; }
const mapCtx = () => isStory() ? { effects: openEffects(), vortex: hasFeature('vortex') } : { seed: S.seed, vortex: true };
const here = () => W.tile(S.seed, S.pos[0], S.pos[1]);
const atHome = () => isStory() || (!S.pos[0] && !S.pos[1]);

/* ---------- کمک‌ها ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}
const modalQueue = [];
function modal(html) {
  if (modalOpen) { modalQueue.push(html); return; }
  modalOpen = true; $('#modalBox').innerHTML = html; $('#modalBox').scrollTop = 0; $('#modal').hidden = false;
}
function closeModal() {
  cancelFurnace();
  cancelAnimationFrame(haggleRaf); $('#modalBox').onpointerdown = $('#modalBox').onclick = null;
  modalOpen = false; $('#modal').hidden = true;
  if (modalQueue.length) modal(modalQueue.shift());
}
const clearModals = () => { modalQueue.length = 0; closeModal(); };
const chip = e => `<span class="chip" style="background:${A.INFO[e.id].color}">${A.INFO[e.id].glyph} ${A.INFO[e.id].name} ${fa(e.tier)}${e.pure > 1 ? ' · خالص ×' + fa(e.pure) : ''}</span>`;
const potionName = p => p.effects.map(e => A.INFO[e.id].name).join(' و ');
const usedText = used => Object.entries(used).map(([k, n]) => `${ING[k].name} ×${fa(n)}`).join('، ');
function give(id, n = 1) { S.inv[id] = (S.inv[id] || 0) + n; }

function checkTracks() {
  if (isStory()) return;
  for (const t of TRACKS) {
    const lv = S.level[t.id] || 1;
    if (t.value() >= t.step * lv) {
      const reward = 20 + lv * 15;
      S.level[t.id] = lv + 1; S.gold += reward;
      toast(`🏅 ${t.name} به ${fa(t.step * lv)} رسید — ${fa(reward)} سکه`); Sound.play('magic');
    }
  }
}
function refresh() {
  if (screen === 'menu') return drawMenu();
  checkTracks();
  $('#gold').textContent = fa(S.gold); $('#rep').textContent = fa(S.rep); $('#day').textContent = fa(S.day);
  $('#modeInfo').textContent = isStory() ? STORY.CHAPTERS[S.chapter].title : `توشه ${fa(S.food)}`;
  $('#soundBtn').textContent = Sound.on ? 'صدا: روشن' : 'صدا: خاموش';
  ({ shop: drawShop, lab: drawLab, garden: drawGarden, market: drawMarket, book: drawBook, world: drawWorld, devices: drawDevices })[screen]();
  save();
}
function go(name) {
  screen = name; swirling = watering = false;
  $('#stage').classList.toggle('inMenu', name === 'menu');
  document.querySelectorAll('.screen').forEach(e => e.classList.toggle('active', e.id === name));
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.go === name));
  refresh();
}

/* ---------- منو و شروع ---------- */
function drawMenu() {
  const s = loadSave('story'), o = loadSave('open');
  const info = (d, txt) => d ? `<button class="green" data-act="play" data-mode="${txt.mode}">ادامه — ${txt.line}</button><button class="ghost" data-act="askNew" data-mode="${txt.mode}">شروع از نو</button>`
    : `<button class="green" data-act="newGame" data-mode="${txt.mode}">شروع</button>`;
  $('#menu').innerHTML = `<h1>عطارخانه‌ی سیمرغ</h1><div class="modes">
    <div class="panel mode"><div class="big">📜</div><h2>حالت داستانی</h2><p>دفتر گمشده‌ی بی‌بی ترنج، آبِ رفته‌ی کاریز و سیمرغی بیمار. شش فصل، انتخاب‌هایی که پایان را عوض می‌کنند.</p>
      ${info(s, { mode: 'story', line: s ? STORY.CHAPTERS[s.chapter].title.split(':')[0] : '' })}</div>
    <div class="panel mode"><div class="big">🧭</div><h2>جهان باز بی‌پایان</h2><p>با کاروانت سفر کن. آبادی‌ها، ویرانه‌ها، فرمان‌ها و نقشه‌ی کیمیایی که هیچ‌وقت تمام نمی‌شود.</p>
      ${info(o, { mode: 'open', line: o ? 'روز ' + fa(o.day) : '' })}</div></div>`;
}
function play(mode) {
  clearModals(); picked = []; device = 'mix'; pendingRecipe = null;
  MODE = mode; S = Object.assign(fresh(mode), loadSave(mode));
  if (S.needDay) { delete S.needDay; newDay(false); }
  document.querySelector('#nav').innerHTML = NAV[mode].map(([id, label]) => `<button data-go="${id}">${label}</button>`).join('');
  $('#nav').style.gridTemplateColumns = `repeat(${NAV[mode].length},1fr)`;
  mortarDirty(); pan = [0, 0];
  go(mode === 'story' ? 'shop' : 'world');
}
function newGame(mode) {
  clearModals(); MODE = mode; S = fresh(mode); newDay(false); save(); play(mode);
  if (mode === 'story') showIntro();
  else modal(`<h2>🧭 جهان باز</h2><ul>
    <li>روی خانه‌های نقشه بزن تا سفر کنی؛ هر گام <b>توشه</b> می‌خواهد. «اردو» توشه می‌دهد و روز را جلو می‌برد.</li>
    <li>در آبادی‌ها مشتری و بازار هست؛ هرچه دورتر، پول بیشتر. بیرون آبادی گیاه بچین.</li>
    <li><b>فرمان</b> بپذیر، معجون را بساز و به مقصد برسان.</li>
    <li>نقشه‌ی کیمیا هم بی‌پایان است: دورترها «اثر خالص» با ارزش بیشتر دارند.</li></ul>
    <div class="row"><button class="green" data-act="close">راه بیفتیم</button><button data-act="help">آموزش کارگاه</button></div>`);
}
function showIntro() {
  const c = STORY.CHAPTERS[S.chapter];
  modal(`<h2>${c.title}</h2>${c.intro.map(p => `<p>${p}</p>`).join('')}
    <div class="row"><button class="green" data-act="close">ادامه</button>${S.chapter ? '' : '<button data-act="help">آموزش کارگاه</button>'}</div>`);
}
function showHelp() {
  modal(`<h2>کارگاه کیمیا</h2><ul>
    <li>ماده را در هاون <b>بکوب</b>، «ریختن در دیگ» را بزن و دیگ را <b>دایره‌وار هم بزن</b>.</li>
    <li><b>آب</b> شیشه را به سمت مرکز برمی‌گرداند. از لکه‌های ☠ دوری کن.</li>
    <li>روی نشان اثر <b>دَمیدن</b> را بزن. هرچه دقیق‌تر، درجه بالاتر.</li>
    <li><b>گرداب:</b> شیشه را داخلش ببر و دکمه‌ی دَمیدن را <b>نگه دار</b> تا به جای دوری پرتاب شوی.</li>
    <li><b>تقطیر:</b> از گیاهان نمک بگیر؛ مسیر را بچرخان، از روی زهر بپر یا معجون را ترمیم کن.</li></ul>
    <p>برای شروع: نعنا را کامل بکوب و هم بزن تا به نشان شمالی برسی. کمی زعفران درجه را بالاتر می‌برد.</p>
    <div class="row"><button class="green" data-act="close">فهمیدم</button></div>`);
}

/* ---------- روز، مشتری، باغچه ---------- */
function sprout(pool, count) {
  const slots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) slots.push([c, r]);
  slots.sort(() => Math.random() - .5);
  return slots.slice(0, count).map(([c, r]) => ({ id: pick(pool), x: 70 + c * 125 + rand(30), y: 175 + r * 112 + rand(16) }));
}
function homePlants() {
  const pool = Object.keys(ING).filter(id => ING[id].garden && unlocked(id)).flatMap(id => Array(ING[id].garden).fill(id));
  return sprout(pool, S.up.beds ? 14 : 10);
}
function newDay(advance = true) {
  if (advance) S.day++;
  S.plants = homePlants();
  if (isStory()) { S.queue = 4; nextCustomer(); }
}
function nextCustomer() {
  if (S.queue <= 0) { S.customer = null; return; }
  S.queue--;
  const ids = openEffects();
  const want = ids[rand(ids.length)];
  S.customer = { face: rand(6) + 1, want: [want], line: pick(REQUESTS[want]) };
  if (S.chapter >= 2 && Math.random() < .3) S.customer.avoid = pick(['mint', 'saffron', 'thistle', 'mushroom']);
  if (S.known.length && Math.random() < .25) { const id = pick(S.known); S.customer.want = [id]; S.customer.line = compoundLine(id); }
}

const compoundLine = id => `آوازه‌ی «${A.INFO[id].name}» به گوشم رسیده. داری؟`;

/* ---------- سفارش‌ها و دکان ---------- */
const storyQuest = () => isStory() && !S.ended ? STORY.CHAPTERS[S.chapter].quests.map((q, i) => ({ ...q, i })).find(q => !S.done.includes(q.i)) : null;
function villageState() {
  const t = here(), k = W.key(t.x, t.y);
  let sv = S.served[k];
  if (!sv || sv.day !== S.day) sv = S.served[k] = { day: S.day, n: 0 };
  return { t, sv, list: W.orders(S.seed, t, S.day, S.rep) };
}
/* سفارشی که اکنون روی پیشخوان است */
function currentOrder() {
  if (isStory()) {
    const q = storyQuest();
    if (q && S.view === 'story') return { ...q, story: true };
    return S.customer && { ...S.customer, who: NAMES[S.customer.face - 1] };
  }
  const t = here();
  if (t.site !== 'village' && t.site !== 'home') return null;
  const { sv, list } = villageState(), o = list[sv.n];
  if (!o) return o;
  // معجون‌های کشف‌شده گاهی سفارش داده می‌شوند
  if (S.known.length && L.hash(S.seed, t.x, t.y, S.day, sv.n, 9) < .25) {
    const id = S.known[Math.floor(L.hash(S.seed, S.day, sv.n, 10) * S.known.length)];
    return { face: o.face, want: [id], who: NAMES[o.face - 1], line: compoundLine(id) };
  }
  return { ...o, who: NAMES[o.face - 1], line: o.want.map((w, i) => REQUESTS[w][(sv.n + S.day + i) % 2]).join('\nراستی… ') };
}
function conditions(o) {
  const c = [];
  if (o.want.length > 1) c.push(o.want.length > 2 ? 'هر سه اثر در یک شیشه' : 'هر دو اثر در یک شیشه');
  if (o.tier) c.push(`دست‌کم درجه‌ی ${fa(o.tier)}`);
  if (o.without) c.push(`بدون ${ING[o.without].name}`);
  if (o.avoid) c.push(`پاداش ۴۰٪ اگر بدون ${ING[o.avoid].name} باشد`);
  return c.join(' • ');
}
const potionList = (act, extra) => '<div id="potions" class="panel">' + (S.potions.length
  ? S.potions.map((p, i) => `<button class="potion" data-act="${act}" data-i="${i}">${bottle(p.effects)}<span>${potionName(p)}</span><span>درجه ${p.effects.map(e => fa(e.tier)).join('،')} · ${fa(L.potionValue(p.effects))}</span></button>`).join('')
  : `<div class="empty">${extra}</div>`) + '</div>';

function drawShop() {
  const o = currentOrder(), q = storyQuest();
  const tabs = q && (S.customer || S.view !== 'story') ? `<div id="tabs"><button data-act="view" data-v="story" class="${S.view === 'story' ? 'on' : ''}">📜 ماجرای فصل</button><button data-act="view" data-v="day" class="${S.view !== 'story' ? 'on' : ''}">🏺 مشتری‌های روز</button></div>` : '';
  let body = '', face = 0;
  if (o) {
    face = o.face;
    const cond = conditions(o);
    body = `<h2>${o.who}</h2><p>${o.story ? o.line : '«' + o.line.replace('\n', '<br>') + '»'}</p>
      ${cond ? `<small class="cond">شرط: ${cond}</small>` : ''}
      <div class="row"><button data-act="hint">راهنمایی (۵ سکه)</button>${o.choice ? `<button class="red" data-act="choiceNo">${STORY.CHOICE.options.refuse}</button>`
      : o.story ? '' : '<button class="ghost" data-act="refuse">بعداً بیا</button>'}</div>`;
  } else if (isStory()) {
    body = `<h2>دکان خلوت شد</h2><p>آفتاب غروب کرده. استراحت کن تا فردا باغچه دوباره سبز شود.</p>
      <div class="row"><button class="green" data-act="sleep">🌙 خواب تا فردا</button></div>`;
  } else {
    const t = here();
    body = t.site === 'village' || t.site === 'home'
      ? `<h2>${t.name || W.SITES[t.site]}</h2><p>امروز دیگر مشتری نیست. فردا دوباره سر بزن.</p><div class="row"><button class="green" data-act="camp">🌙 استراحت تا فردا</button><button data-go="world">🧭 سفر</button></div>`
      : `<h2>بیابان و راه</h2><p>اینجا مشتری نیست. به یک آبادی برو.</p><div class="row"><button data-go="world">🧭 سفر</button></div>`;
  }
  const c = !isStory() && S.contract;
  if (c && c.x === S.pos[0] && c.y === S.pos[1]) body = `<h2>فرمان: ${c.name}</h2><p>معجون ${EFF[c.want[0]].name} با دست‌کم درجه‌ی ${fa(c.tier)} — پاداش ${fa(c.reward)} سکه. از قفسه انتخابش کن.</p>` + (o ? `<small class="cond">یا به مشتری بده: ${o.who} «${o.line.split('\n')[0]}»</small>` : '');
  const title = !isStory() && here().name ? `<div id="place" class="panel">${here().name} · نرخ ×${fa(W.priceMult(...S.pos))}</div>` : '';
  $('#shop').innerHTML = `${tabs}${title}<div id="customer"><div id="speech" class="panel">${body}</div>${face ? `<div id="portrait" class="${o.simorgh ? 'simorgh' : ''}" style="background-image:url(img/${o.simorgh ? 'simorgh' : 'c' + face}.jpg)"></div>` : ''}</div>` +
    potionList('offer', 'هنوز معجونی نداری — به ⚗️ کارگاه برو و بساز.');
}

const REJECT = {
  wrong: '«نه، این به کارم نمی‌آید.»', partial: '«این فقط بخشی از خواسته‌ام است.»',
  weak: '«این خیلی ضعیف است. درجه‌ی بالاتری می‌خواهم.»', banned: '«در این چیزی هست که گفتم نباشد.»',
};
function offer(i) {
  const p = S.potions[i], c = !isStory() && S.contract;
  if (c && c.x === S.pos[0] && c.y === S.pos[1] && !STORY.reject(c, p)) {
    S.potions.splice(i, 1); S.gold += c.reward; S.rep += 2 + c.tier; S.sold++; S.contractN++; S.contract = null;
    Sound.play('coin'); toast(`فرمان انجام شد! ${fa(c.reward)} سکه و ${fa(2 + c.tier)} آبرو`); return refresh();
  }
  const o = currentOrder();
  if (!o) return toast('الان مشتری نداری.');
  const why = STORY.reject(o, p);
  if (why) { Sound.play('bad'); return toast(`${o.who}: ${REJECT[why]}`); }
  let price = L.potionValue(p.effects) * (o.want.length > 1 ? 1.3 : 1) * (o.tier ? 1.2 : 1);
  if (o.avoid && !p.used[o.avoid]) price *= 1.4;
  if (!isStory()) price *= W.priceMult(...S.pos);
  if (o.choice) price *= 3;
  const best = Math.max(...p.effects.filter(e => o.want.includes(e.id)).map(e => e.tier));
  const finish = final => {
    S.potions.splice(S.potions.indexOf(p), 1); S.gold += final; S.sold++;
    const gain = best >= 3 ? 3 : best >= 2 ? 2 : 1;
    S.rep += gain; Sound.play('coin'); toast(`فروخته شد! ${fa(final)} سکه و ${fa(gain)} آبرو`);
    if (o.story) completeQuest(o);
    else if (isStory()) nextCustomer();
    else villageState().sv.n++;
    refresh();
  };
  if (o.story) finish(Math.round(price)); // سفارش‌های داستان چانه ندارند
  else haggle(Math.round(price), finish);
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
    modal(`<h2>🦅 پایان داستان</h2><p>${c.quests[0].thanks}</p><p>${STORY.ENDINGS[S.flags.shadow === 'sell' ? 'shadow' : 'bright']}</p>
      <p><small>می‌توانی همین دکان را ادامه بدهی، یا جهان باز را امتحان کنی.</small></p><div class="row"><button class="green" data-act="close">ادامه‌ی دکان‌داری</button><button data-act="menu">منوی اصلی</button></div>`);
    return;
  }
  S.chapter++; S.done = []; S.view = 'story';
  const added = STORY.CHAPTERS[S.chapter].add;
  added.ing.forEach(id => give(id, 3));
  S.plants = homePlants();
  modal(`<h2>${c.title} تمام شد ✓</h2><p>پاداش: ${fa(c.reward)} سکه${added.ing.length ? ` — و سه تا از هر کدام: ${added.ing.map(id => ING[id].name).join('، ')}` : ''}</p><div class="row"><button class="green" data-act="close">ادامه</button></div>`);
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
  const t = isStory() ? { site: 'home' } : here();
  let title, plants;
  if (atHome()) { plants = S.plants; title = plants.length ? 'روی گیاه‌ها بزن تا بچینی' : 'باغچه خالی است؛ فردا دوباره می‌روید'; }
  else {
    const g = gatherState();
    plants = g.plants;
    title = `${W.BIOMES[t.biome].name}: ` + (plants.length ? 'گیاهان خودرو را بچین' : `چیزی نمانده؛ ${fa(W.REGROW)} روز دیگر برگرد`);
  }
  const el = $('#garden');
  el.style.background = atHome() ? '' : `radial-gradient(ellipse at 50% 70%, ${W.BIOMES[t.biome].color}, #3b2a1c)`;
  el.innerHTML = `<div class="title panel">${title}</div>` +
    plants.map((p, i) => `<button class="plant" data-act="harvest" data-i="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${ING[p.id].name}">${ICONS[p.id]}</button>`).join('');
}
/* گیاهان خانه‌ی کنونی؛ چند روز پس از چیدن دوباره می‌رویند */
function gatherState() {
  const t = here(), k = W.key(t.x, t.y);
  let g = S.gathered[k];
  if (!g || S.day - g.day >= W.REGROW) {
    const pool = W.BIOMES[t.biome].gather.flatMap(id => Array(id === 'feather' ? 1 : id === 'crystal' ? 2 : 5).fill(id));
    g = S.gathered[k] = { day: S.day, plants: sprout(pool, 3 + rand(3)) };
  }
  return g;
}
const market = () => isStory() ? Object.keys(ING).filter(unlocked) : (['home', 'village'].includes(here().site) ? W.stock(S.seed, here()) : null);
const priceOf = id => Math.round(ING[id].price * (isStory() || atHome() ? 1 : 1.15));
function drawMarket() {
  const old = $('#market .scroll'), top = old ? old.scrollTop : 0, list = market();
  if (!list) { $('#market').innerHTML = '<div class="scroll panel"><h2>اینجا بازاری نیست</h2><p>به یک آبادی برو.</p></div>'; return; }
  $('#market').innerHTML = `<div class="scroll panel"><h2>🐫 بازار</h2><div class="grid">` +
    list.map(id => `<div class="card">${ICONS[id]}<div><b>${ING[id].name}</b><br>${unlocked(id) ? `داری: ${fa(S.inv[id] || 0)}` : `🔒 آبرو ${fa(ING[id].rep)}`}</div>
      <button data-act="buy" data-id="${id}" ${unlocked(id) && S.gold >= priceOf(id) ? '' : 'disabled'}>${fa(priceOf(id))} سکه</button></div>`).join('') +
    (atHome() ? `</div><h2>ابزارها</h2><div class="grid">` + UPGRADES.filter(u => !u.mode || u.mode === MODE).map(u => `<div class="card"><div><b>${u.name}</b><br>${u.desc}</div>
      <button data-act="upgrade" data-id="${u.id}" ${!S.up[u.id] && S.gold >= u.price ? '' : 'disabled'}>${S.up[u.id] ? 'خریده شد' : fa(u.price) + ' سکه'}</button></div>`).join('') : '') +
    '</div></div>';
  $('#market .scroll').scrollTop = top;
}
const canBrew = r => Object.entries(r.used).every(([k, n]) => (S.inv[k] || 0) >= n);
function journal() {
  if (isStory()) {
    const c = STORY.CHAPTERS[S.chapter];
    return `<h2>📜 ${c.title}</h2><ul class="list">` + c.quests.map((q, i) => `<li>${S.done.includes(i) || S.ended ? '✅' : '⬜'} ${q.who}: ${q.want.map(w => A.INFO[w].name).join(' و ')}${q.tier ? ' (درجه‌ی ' + fa(q.tier) + ')' : ''}</li>`).join('') +
      `</ul><button data-act="intro">خواندن دوباره‌ی داستان فصل</button>`;
  }
  return '<h2>🏅 نشان‌ها</h2><ul class="list">' + TRACKS.map(t => `<li>${t.name}: ${fa(t.value())} از ${fa(t.step * (S.level[t.id] || 1))}</li>`).join('') + '</ul>';
}
function drawBook() {
  $('#book').innerHTML = `<div class="scroll panel">${journal()}<h2 style="margin-top:14px">📖 دفتر نسخه‌ها</h2>` + (S.recipes.length
    ? '<div class="grid">' + S.recipes.map((r, i) => `<div class="card">${bottle(r.effects)}<div>${r.effects.map(chip).join('')}<br>${usedText(r.used)}</div>
      <div style="flex:none"><button class="green" data-act="rebrew" data-i="${i}" ${canBrew(r) ? '' : 'disabled'}>بساز</button><br><button class="ghost" data-act="forget" data-i="${i}">حذف</button></div></div>`).join('') + '</div>'
    : '<p>هنوز نسخه‌ای ثبت نکرده‌ای. وقتی معجونی را شیشه کردی، «ثبت نسخه» را بزن.</p>') + '</div>';
}

/* ---------- کنش‌ها ---------- */
const ACTIONS = {
  play: d => play(d.mode), newGame: d => newGame(d.mode),
  askNew: d => modal(`<h2>پیشرفت ${d.mode === 'story' ? 'داستان' : 'جهان باز'} پاک شود؟</h2><div class="row"><button class="red" data-act="newGame" data-mode="${d.mode}">بله، از نو</button><button data-act="close">نه</button></div>`),
  menu: () => { clearModals(); save(); go('menu'); },
  help: showHelp, intro: showIntro, close: () => closeModal(),
  sound: () => { Sound.on = !Sound.on; try { localStorage.setItem('simorgh-sound', Sound.on ? '1' : '0'); } catch (e) { /* */ } refresh(); },
  view: d => { S.view = d.v; refresh(); },
  offer: d => offer(+d.i),
  hint: () => {
    const o = currentOrder();
    if (!o) return;
    if (S.gold < 5) return toast('سکه کافی نداری.');
    const id = o.want.find(w => !S.potions.some(p => p.effects.some(e => e.id === w))) || o.want[0], e = A.INFO[id];
    if (e.parents) { S.gold -= 5; toast(`در خمره‌ی آمیزش: ${e.parents.map(p => A.INFO[p].name).join(' + ')}`); return refresh(); }
    const dir = [Math.abs(e.y) > 1.5 ? (e.y < 0 ? 'شمال' : 'جنوب') : '', Math.abs(e.x) > 1.5 ? (e.x < 0 ? 'غرب' : 'شرق') : ''].filter(Boolean).join(' ');
    S.gold -= 5; toast(`دنبال «${e.name}» بگرد؛ سمت ${dir} نقشه.`); refresh();
  },
  refuse: () => { if (isStory()) nextCustomer(); else villageState().sv.n++; toast('مشتری رفت.'); refresh(); },
  choiceNo: () => {
    const q = storyQuest();
    if (!q || !q.choice) return;
    S.flags[q.choice] = 'refuse'; S.done.push(q.i); S.rep += 6;
    toast('غریبه زیر لب گفت: «عطار درستکار…» و رفت.'); finishChapter(); refresh();
  },
  sleep: () => { newDay(); toast(`صبح بخیر! روز ${fa(S.day)}`); refresh(); },
  harvest: d => {
    const list = atHome() ? S.plants : gatherState().plants, p = list.splice(+d.i, 1)[0];
    if (!p) return;
    give(p.id); Sound.play('tap'); toast(`+۱ ${ING[p.id].name}`); refresh();
  },
  buy: d => { const cost = priceOf(d.id); if (S.gold < cost) return; S.gold -= cost; give(d.id); Sound.play('coin'); refresh(); },
  upgrade: d => { const u = UPGRADES.find(x => x.id === d.id); if (S.up[u.id] || S.gold < u.price) return; S.gold -= u.price; S.up[u.id] = true; Sound.play('magic'); refresh(); },
  saveRecipe: () => {
    if (pendingRecipe) { S.recipes.push(pendingRecipe); pendingRecipe = null; }
    closeModal(); refresh(); toast('در دفتر ثبت شد.');
  },
  rebrew: d => {
    const r = S.recipes[+d.i]; if (!canBrew(r)) return;
    for (const [k, n] of Object.entries(r.used)) S.inv[k] -= n;
    S.potions.push({ effects: r.effects.map(e => ({ ...e })), used: { ...r.used } });
    Sound.play('magic'); toast(`معجون ${potionName(r)} ساخته شد.`); refresh();
  },
  forget: d => { S.recipes.splice(+d.i, 1); refresh(); },
};

document.addEventListener('click', ev => {
  const nav = ev.target.closest('[data-go]');
  if (nav) { Sound.play('tap'); return go(nav.dataset.go); }
  const el = ev.target.closest('[data-act]');
  if (el && !el.disabled) ACTIONS[el.dataset.act](el.dataset);
});

/* دکمه‌ی بازگشت اندروید */
window.onBack = () => {
  if (modalOpen) { closeModal(); return true; }
  if (screen === 'menu') return false;
  const home = isStory() ? 'shop' : 'world';
  go(screen === home ? 'menu' : home); return true;
};

function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `translate(${(innerWidth - 1280 * k) / 2}px,${(innerHeight - 720 * k) / 2}px) scale(${k})`;
}
addEventListener('resize', fit);
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
