/* عطارخانه‌ی سیمرغ — رابط بازی */
'use strict';
const $ = s => document.querySelector(s);
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const SAVE = 'simorgh-v1';
const { INGREDIENTS: ING, EFFECTS: EFF } = L;

const NAMES = ['بابا رحیم کشاورز', 'گلنار بازرگان', 'سهراب نگهبان', 'فرهاد شاعر', 'مسافر ناشناس', 'آیدا کوچولو'];
const REQUESTS = {
  heal: ['دستم موقع کار بریده و زخمش خوب نمی‌شود.', 'از پشت‌بام افتادم و همه‌جایم درد می‌کند.'],
  frost: ['ظهر تابستان دارم می‌پزم! چیزی بده خنک شوم.', 'تب دارم و پیشانی‌ام مثل تنور است.'],
  sleep: ['سه شب است پلک روی هم نگذاشته‌ام.', 'همسایه‌ام تا صبح خروپف می‌شنود و من بیدارم. خودم هم می‌خواهم بی‌خبر شوم!'],
  fire: ['شب‌های کویر از سرما دندان‌هایم به هم می‌خورد.', 'اجاق خانه خاموش است و استخوان‌هایم یخ زده.'],
  love: ['دلم پیش کسی است ولی او اصلاً مرا نمی‌بیند.', 'دو برادرم قهرند؛ می‌خواهم دل‌هایشان نرم شود.'],
  light: ['باید شب از قنات تاریک رد شوم.', 'شمع ندارم و نسخه‌ی خطی‌ام ناتمام مانده.'],
  power: ['فردا باید سنگ آسیاب را جابه‌جا کنم.', 'در زورخانه حریفم دو برابر من است!'],
  calm: ['دلم مثل سیر و سرکه می‌جوشد.', 'فردا باید پیش حاکم حرف بزنم و دست‌هایم می‌لرزد.'],
  speed: ['نامه باید پیش از غروب به شهر بعدی برسد.', 'بزم فرار کرده و هیچ‌کس به گردش نمی‌رسد.'],
  wisdom: ['پادشاه معمایی پرسیده که هیچ‌کس جوابش را نمی‌داند.', 'امتحان مکتب‌خانه نزدیک است و چیزی در سرم نمی‌ماند.'],
};
const GOALS = [
  { text: 'اولین اثر را روی نقشه کشف کن', reward: 15, done: () => S.found.length >= 1 },
  { text: 'اولین معجونت را بفروش', reward: 20, done: () => S.sold >= 1 },
  { text: 'یک معجون درجه‌ی ۳ بساز', reward: 30, done: () => S.best3 },
  { text: 'یک نسخه در دفتر ثبت کن', reward: 20, done: () => S.recipes.length >= 1 },
  { text: 'معجونی با دو اثر بساز', reward: 50, done: () => S.duo },
  { text: 'پنج اثر کشف کن', reward: 60, done: () => S.found.length >= 5 },
  { text: 'آبرویت را به ۱۵ برسان', reward: 80, done: () => S.rep >= 15 },
  { text: 'هر ده اثر را کشف کن', reward: 150, done: () => S.found.length >= 10 },
  { text: 'آبرو ۴۰ و استاد عطاران شهر شو', reward: 500, done: () => S.rep >= 40 },
];
const UPGRADES = [
  { id: 'lens', name: 'ذره‌بین اسطرلاب', desc: 'دید بیشتر روی نقشه', price: 90 },
  { id: 'pestle', name: 'دسته‌ی هاون برنجی', desc: 'کوبیدن دو برابر تندتر', price: 70 },
  { id: 'beds', name: 'کرت‌های تازه', desc: 'گیاه بیشتر در باغچه', price: 120 },
  { id: 'sign', name: 'تابلوی فیروزه‌ای', desc: 'هر روز دو مشتری بیشتر', price: 150 },
];

let S, screen = 'shop', mortar = null, zoom = 62, pan = [0, 0], modalOpen = false;

function fresh() {
  const s = {
    gold: 40, rep: 0, day: 1, sold: 0, best3: false, duo: false, sound: true, help: false,
    inv: { mint: 4, saffron: 3, thistle: 3, mushroom: 3, rose: 2 },
    potions: [], recipes: [], found: [], seen: [[0, 0, 2.2]], goals: [], up: {},
    brew: L.newBrew(), plants: [], queue: 0, customer: null,
  };
  return s;
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE));
    S = d && d.brew ? Object.assign(fresh(), d) : null;
  } catch (e) { S = null; }
  if (!S) { S = fresh(); newDay(false); }
  Sound.on = S.sound;
}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* حافظه پر */ } };

/* ---------- روز، مشتری، باغچه ---------- */
function unlocked(id) { return S.rep >= ING[id].rep; }
function newDay(advance = true) {
  if (advance) S.day++;
  S.queue = 3 + (S.up.sign ? 2 : 0);
  const pool = Object.keys(ING).filter(id => unlocked(id) && ING[id].garden)
    .flatMap(id => Array(ING[id].garden).fill(id));
  const count = S.up.beds ? 14 : 9;
  const slots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) slots.push([c, r]);
  slots.sort(() => Math.random() - .5);
  S.plants = slots.slice(0, count).map(([c, r]) => ({ id: pick(pool), x: 70 + c * 125 + rand(30), y: 195 + r * 112 + rand(16) }));
  nextCustomer();
}
function nextCustomer() {
  if (S.queue <= 0) { S.customer = null; return; }
  S.queue--;
  // مشتری‌ها به تدریج خواسته‌های سخت‌تر دارند
  const order = Object.keys(EFF);
  const reach = Math.min(order.length, 4 + Math.floor(S.rep / 3));
  const want = S.sold === 0 && S.rep === 0 ? 'heal' : order[rand(reach)];
  const want2 = S.rep >= 12 && Math.random() < .25 ? pick(order.slice(0, reach).filter(e => e !== want)) : null;
  S.customer = { face: rand(6) + 1, want, want2, line: pick(REQUESTS[want]) + (want2 ? '\nراستی… ' + pick(REQUESTS[want2]) : '') };
}

/* ---------- کمک‌ها ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function modal(html) { modalOpen = true; $('#modalBox').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { modalOpen = false; $('#modal').hidden = true; cancelAnimationFrame(haggleRaf); }
const chip = e => `<span class="chip" style="background:${EFF[e.id].color}">${EFF[e.id].glyph} ${EFF[e.id].name} ${fa(e.tier)}</span>`;
const potionName = p => p.effects.map(e => EFF[e.id].name).join(' و ');

function checkGoals() {
  GOALS.forEach((g, i) => {
    if (!S.goals.includes(i) && g.done()) {
      S.goals.push(i); S.gold += g.reward;
      toast(`📜 ${g.text} ✓  پاداش: ${fa(g.reward)} سکه`); Sound.play('magic');
    }
  });
}
function refresh() {
  checkGoals();
  $('#gold').textContent = fa(S.gold); $('#rep').textContent = fa(S.rep); $('#day').textContent = fa(S.day);
  $('#soundBtn').textContent = S.sound ? '🔊' : '🔇';
  ({ shop: drawShop, lab: drawLab, garden: drawGarden, market: drawMarket, book: drawBook })[screen]();
  save();
}
function go(name) {
  screen = name;
  document.querySelectorAll('.screen').forEach(e => e.classList.toggle('active', e.id === name));
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.go === name));
  refresh();
}

/* ---------- دکان ---------- */
function drawShop() {
  const c = S.customer;
  let html;
  if (c) {
    html = `<div id="customer"><div id="speech" class="panel"><h2>${NAMES[c.face - 1]}</h2>
      <p>«${c.line.replace('\n', '<br>')}»</p>
      <small>از پایین یک معجون انتخاب کن. مشتری‌های در صف: ${fa(S.queue)}</small>
      <div class="row"><button data-act="hint">راهنمایی (۵ سکه)</button><button class="ghost" data-act="refuse">بعداً بیا</button></div></div>
      <div id="portrait" style="background-image:url(img/c${c.face}.jpg)"></div></div>`;
  } else {
    html = `<div id="customer"><div id="speech" class="panel"><h2>دکان خلوت شد</h2>
      <p>آفتاب غروب کرده. استراحت کن تا فردا باغچه دوباره سبز شود و مشتری‌ها برگردند.</p>
      <div class="row"><button class="green" data-act="sleep">🌙 خواب تا فردا</button></div></div></div>`;
  }
  html += '<div id="potions" class="panel">' + (S.potions.length
    ? S.potions.map((p, i) => `<button class="potion" data-act="offer" data-i="${i}">${bottle(p.effects)}<span>${potionName(p)}</span><span>${fa(L.potionValue(p.effects))} سکه</span></button>`).join('')
    : '<div class="empty">هنوز معجونی نداری — به ⚗️ کارگاه برو و بساز.</div>') + '</div>';
  $('#shop').innerHTML = html;
}
function offer(i) {
  const c = S.customer, p = S.potions[i];
  if (!c) return toast('الان مشتری نداری.');
  const has = id => p.effects.find(e => e.id === id);
  if (!has(c.want) || (c.want2 && !has(c.want2))) {
    Sound.play('bad');
    return toast(has(c.want) ? 'مشتری: «این فقط نصف دردم را دوا می‌کند.»' : 'مشتری: «نه، این به کارم نمی‌آید.»');
  }
  let price = L.potionValue(p.effects);
  if (c.want2) price = Math.round(price * 1.3);
  haggle(i, price);
}
let haggleRaf;
function haggle(i, base) {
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
    const h = ev.target.closest('[data-h]'); if (!h) return;
    if (h.dataset.h === 'hit') {
      if (!tries) return;
      tries--;
      if (pos >= zoneAt - 1 && pos <= zoneAt + width) { bonus += .12; Sound.play('coin'); } else { bonus -= .06; Sound.play('bad'); }
      zoneAt = 8 + rand(70); info();
    }
  };
  // «معامله» با click تا لمس به دکمه‌ی زیر پنجره نرسد
  $('#modalBox').onclick = ev => {
    if (!ev.target.closest('[data-h=deal]')) return;
    ev.stopPropagation();
    $('#modalBox').onpointerdown = $('#modalBox').onclick = null;
    closeModal();
    const price = Math.round(base * (1 + bonus));
    const p = S.potions.splice(i, 1)[0];
    const want = p.effects.find(e => e.id === S.customer.want);
    const gain = want.tier === 3 ? 3 : want.tier === 2 ? 2 : 1;
    S.gold += price; S.rep += gain; S.sold++;
    Sound.play('coin'); toast(`فروخته شد! ${fa(price)} سکه و ${fa(gain)} آبرو`);
    nextCustomer(); refresh();
  };
}

/* ---------- کارگاه ---------- */
function drawLab() {
  $('#shelf').innerHTML = Object.keys(ING).filter(id => unlocked(id) || S.inv[id]).map(id =>
    `<button class="ing ${mortar && mortar.id === id ? 'sel' : ''}" data-act="take" data-id="${id}" ${S.inv[id] ? '' : 'disabled'}>
      <i>${fa(S.inv[id] || 0)}</i>${ICONS[id]}<span>${ING[id].name}</span></button>`).join('');
  $('#mortarName').textContent = mortar ? `${ING[mortar.id].name} — ${fa(Math.round(mortar.grind * 100))}٪ کوبیده` : 'ماده‌ای انتخاب کن';
  $('#addPot').disabled = $('#putBack').disabled = !mortar;
  drawBrewInfo(); drawMortar();
}
function drawBrewInfo() {
  const b = S.brew, hp = Math.round(b.hp * 100);
  $('#brewInfo').innerHTML = `سلامت معجون: <b style="color:${hp < 50 ? '#a8181b' : '#2e6b34'}">${fa(hp)}٪</b><br>` +
    (b.effects.length ? b.effects.map(chip).join('') + `<br>ارزش: ${fa(L.potionValue(b.effects))} سکه` : 'هنوز اثری ندارد.');
  const t = L.touching(b);
  $('#mapInfo').textContent = t
    ? `${S.found.includes(t.id) ? EFF[t.id].name : 'اثری ناشناخته'} — درجه‌ی ${fa(t.tier)} ← «دَمیدن» را بزن`
    : L.hazardAt(b.x, b.y) ? '☠ زهر! زود رد شو یا آب بریز' : '';
}
function take(id) {
  if (!S.inv[id]) return;
  if (mortar) S.inv[mortar.id]++;
  S.inv[id]--; mortar = { id, grind: 0, spin: 0 }; pan = [0, 0]; Sound.play('tap'); refresh();
}
function putBack() { if (mortar) { S.inv[mortar.id] = (S.inv[mortar.id] || 0) + 1; mortar = null; refresh(); } }
function addPot() {
  if (!mortar) return;
  L.addIngredient(S.brew, mortar.id, mortar.grind); mortar = null;
  Sound.play('bubble'); toast('حالا دیگ را دایره‌وار هم بزن تا شیشه روی نقشه حرکت کند.'); refresh();
}
function reveal() {
  const b = S.brew, r = S.up.lens ? 2.4 : 1.6;
  if (!S.seen.some(([x, y, sr]) => sr >= r && Math.hypot(x - b.x, y - b.y) < .5)) S.seen.push([+b.x.toFixed(2), +b.y.toFixed(2), r]);
}
function move(fn, dist) {
  const b = S.brew;
  if (b.hp <= 0) return;
  const moved = fn(b, dist);
  if (!moved) return;
  pan = [0, 0]; reveal();
  if (b.hp <= 0) {
    Sound.play('bad'); S.brew = L.newBrew(); toast('☠ معجون در زهر سوخت و از بین رفت!'); refresh();
    return;
  }
  drawBrewInfo();
}
function bellows() {
  Sound.play('fire');
  const t = L.imbue(S.brew);
  if (!t) return toast(L.touching(S.brew) ? 'بیش از این نمی‌شود (درجه را بهتر کن یا اثر کمتری بده).' : 'شیشه باید روی یک نشان اثر باشد.');
  if (!S.found.includes(t.id)) { S.found.push(t.id); toast(`✨ کشف تازه: ${EFF[t.id].name}!`); }
  else toast(`${EFF[t.id].name} با درجه‌ی ${fa(t.tier)} در معجون نشست`);
  if (t.tier === 3) S.best3 = true;
  if (S.brew.effects.length > 1) S.duo = true;
  Sound.play('magic'); refresh();
}
function bottleIt() {
  const b = S.brew;
  if (!b.effects.length) return toast('اول باید با «دَمیدن» اثری به معجون بدهی.');
  S.potions.push({ effects: b.effects, used: b.used });
  const last = { effects: b.effects.map(e => ({ ...e })), used: { ...b.used } };
  S.brew = L.newBrew(); Sound.play('magic'); refresh();
  modal(`<h2>معجون ${potionName(last)} آماده شد</h2><p>${last.effects.map(chip).join('')}</p>
    <p>مواد مصرفی: ${Object.entries(last.used).map(([k, n]) => `${ING[k].name} ×${fa(n)}`).join('، ')}</p>
    <div class="row"><button class="green" data-act="saveRecipe">ثبت نسخه در دفتر</button><button data-act="close">باشه</button></div>`);
  pendingRecipe = last;
}
let pendingRecipe = null;

/* ---------- نقشه ---------- */
const map = $('#map'), mx = map.getContext('2d');
const fog = document.createElement('canvas'); fog.width = map.width; fog.height = map.height;
const fx = fog.getContext('2d');
function drawMap(time) {
  const W = map.width, H = map.height, b = S.brew;
  const cx = b.x + pan[0], cy = b.y + pan[1];
  const X = x => W / 2 + (x - cx) * zoom, Y = y => H / 2 + (y - cy) * zoom;
  mx.fillStyle = '#e3cc9c'; mx.fillRect(0, 0, W, H);
  // شبکه و دایره‌های اسطرلابی
  mx.strokeStyle = '#8a64401f'; mx.lineWidth = 2;
  for (let i = -14; i <= 14; i++) {
    mx.beginPath(); mx.moveTo(X(i), 0); mx.lineTo(X(i), H); mx.stroke();
    mx.beginPath(); mx.moveTo(0, Y(i)); mx.lineTo(W, Y(i)); mx.stroke();
  }
  mx.strokeStyle = '#8a644066';
  for (let r = 2; r <= 10; r += 2) { mx.beginPath(); mx.arc(X(0), Y(0), r * zoom, 0, 7); mx.stroke(); }
  for (const [hx, hy, r] of L.HAZARDS) {
    mx.fillStyle = '#4b5d2a99'; mx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = i / 16 * Math.PI * 2, k = r * (i % 2 ? .88 : 1.08);
      mx.lineTo(X(hx + Math.cos(a) * k), Y(hy + Math.sin(a) * k));
    }
    mx.fill();
    mx.fillStyle = '#1d2410'; mx.font = `${r * zoom * .9}px serif`; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    mx.fillText('☠', X(hx), Y(hy));
  }
  for (const id in EFF) {
    const e = EFF[id], known = S.found.includes(id), got = b.effects.find(q => q.id === id);
    flask(X(e.x), Y(e.y), zoom * .46, known ? e.color + '88' : '#fff6', '#5a3b25', [6, 4]);
    mx.fillStyle = known ? '#2a1a10' : '#5a3b25';
    mx.font = `bold ${zoom * .36}px Vazirmatn, Tahoma`; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    mx.fillText(known ? e.glyph : '؟', X(e.x), Y(e.y) + zoom * .1);
    if (known) { mx.font = `bold ${Math.max(18, zoom * .3)}px Vazirmatn, Tahoma`; mx.fillText(e.name + (got ? ' ✓' : ''), X(e.x), Y(e.y) + zoom * .75); }
  }
  // مه روی سرزمین‌های ندیده
  fx.globalCompositeOperation = 'source-over';
  fx.clearRect(0, 0, W, H); fx.fillStyle = '#7b6247d6'; fx.fillRect(0, 0, W, H);
  fx.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of S.seen) {
    const px = X(x), py = Y(y), pr = r * zoom;
    if (px < -pr || py < -pr || px > W + pr || py > H + pr) continue;
    const g = fx.createRadialGradient(px, py, pr * .65, px, py, pr);
    g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
    fx.fillStyle = g; fx.beginPath(); fx.arc(px, py, pr, 0, 7); fx.fill();
  }
  mx.drawImage(fog, 0, 0);
  // نشان مرکز
  mx.strokeStyle = '#5a3b25'; mx.lineWidth = 3; mx.beginPath();
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, k = zoom * (i % 2 ? .14 : .32); mx.lineTo(X(0) + Math.cos(a) * k, Y(0) + Math.sin(a) * k); }
  mx.stroke();
  // مسیر آماده و پیش‌نمایش ماده‌ی داخل هاون
  const line = (from, pts, color, dash, width = 6) => {
    mx.strokeStyle = color; mx.lineWidth = width; mx.setLineDash(dash); mx.beginPath(); mx.moveTo(X(from[0]), Y(from[1]));
    pts.forEach(p => mx.lineTo(X(p[0]), Y(p[1]))); mx.stroke(); mx.setLineDash([]);
  };
  if (b.path.length) line([b.x, b.y], b.path, '#7a2e1d', [14, 9]);
  if (mortar) {
    const end = L.pathEnd(b), off = p => [p[0] + end[0], p[1] + end[1]];
    line(end, L.ingredientPoints(mortar.id, 1).map(off), '#1f6f8b55', [4, 10]);
    const pts = L.ingredientPoints(mortar.id, L.BASE_GRIND + (1 - L.BASE_GRIND) * mortar.grind).map(off);
    line(end, pts, '#1f6f8b', [10, 8]);
    const t = pts[pts.length - 1];
    mx.fillStyle = '#1f6f8b'; mx.beginPath(); mx.arc(X(t[0]), Y(t[1]), 8, 0, 7); mx.fill();
  }
  const t = L.touching(b);
  if (t) {
    mx.strokeStyle = EFF[t.id].color; mx.lineWidth = 3 + t.tier * 2; mx.beginPath();
    mx.arc(X(b.x), Y(b.y), zoom * (.65 + Math.sin(time / 180) * .05), 0, 7); mx.stroke();
  }
  const top = b.effects.length ? EFF[b.effects[b.effects.length - 1].id].color : '#5fb4c9';
  flask(X(b.x), Y(b.y), zoom * .42, top, '#22140c', [], b.hp);
}
function flask(x, y, s, fill, stroke, dash, level = 1) {
  const shape = () => {
    mx.beginPath();
    mx.moveTo(x - s * .22, y - s); mx.lineTo(x + s * .22, y - s); mx.lineTo(x + s * .22, y - s * .42);
    mx.arc(x, y + s * .2, s * .68, -1.23, Math.PI + 1.23); mx.lineTo(x - s * .22, y - s); mx.closePath();
  };
  shape(); mx.fillStyle = dash.length ? fill : '#f4ecd6'; mx.fill();
  if (!dash.length) {
    mx.save(); shape(); mx.clip(); mx.fillStyle = fill;
    const h = s * 1.4 * level; mx.fillRect(x - s, y + s * .9 - h, s * 2, h); mx.restore();
  }
  shape(); mx.setLineDash(dash); mx.lineWidth = 3; mx.strokeStyle = stroke; mx.stroke(); mx.setLineDash([]);
}

/* ---------- هاون و دیگ ---------- */
const mc = $('#mortar'), mg = mc.getContext('2d'), cc = $('#cauldron'), cg = cc.getContext('2d');
let pestle = [120, 60], stirAngle = 0, watering = false;
function ell(g, x, y, rx, ry, fill, stroke = '#2b1a10', w = 4) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = stroke; g.stroke();
}
function drawMortar() {
  const g = mg; g.clearRect(0, 0, 190, 180);
  g.beginPath(); g.moveTo(20, 80); g.bezierCurveTo(28, 150, 60, 160, 65, 170); g.lineTo(125, 170);
  g.bezierCurveTo(130, 160, 162, 150, 170, 80); g.fillStyle = '#9d8b73'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2b1a10'; g.stroke();
  ell(g, 95, 80, 75, 30, '#6e5f4d');
  if (mortar) {
    const colors = { mint: '#5f8a4a', saffron: '#b5432f', thistle: '#8d5c99', mushroom: '#a4553a', rose: '#d96b86', borage: '#4f6fc4', valerian: '#c79ac0', anar: '#c02b3d', crystal: '#a8dde3', feather: '#e9992f' };
    const n = 5 + Math.floor(mortar.grind * 26), r = 15 - mortar.grind * 11;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, d = Math.sqrt((i + .5) / n);
      ell(g, 95 + Math.cos(a) * d * 52, 84 + Math.sin(a) * d * 16, r, r * .7, colors[mortar.id], '#0005', 1.5);
    }
  }
  g.lineCap = 'round';
  g.strokeStyle = '#2b1a10'; g.lineWidth = 24; g.beginPath(); g.moveTo(pestle[0], pestle[1] + 14); g.lineTo(pestle[0] + 38, pestle[1] - 40); g.stroke();
  g.strokeStyle = '#c99b55'; g.lineWidth = 17; g.stroke();
  if (mortar && mortar.grind === 0) { g.fillStyle = '#2b1a10'; g.font = 'bold 17px Vazirmatn, Tahoma'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('بکوب: انگشت را بچرخان', 95, 20); }
}
function drawCauldron(time) {
  const g = cg; g.clearRect(0, 0, 210, 190);
  for (let i = 0; i < 5; i++) {
    const h = 20 + Math.sin(time / 110 + i * 2) * 6;
    g.fillStyle = i % 2 ? '#e8a02c' : '#d2562b';
    g.beginPath(); g.moveTo(48 + i * 24, 188); g.quadraticCurveTo(52 + i * 24, 188 - h * 1.6, 66 + i * 24, 188); g.fill();
  }
  g.beginPath(); g.moveTo(15, 70); g.bezierCurveTo(5, 150, 55, 180, 105, 180); g.bezierCurveTo(155, 180, 205, 150, 195, 70);
  g.fillStyle = '#4a4440'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1a100a'; g.stroke();
  ell(g, 105, 70, 92, 38, '#2f2a27');
  const b = S.brew, col = b.effects.length ? EFF[b.effects[b.effects.length - 1].id].color : '#5fb4c9';
  ell(g, 105, 73, 79, 29, col);
  for (let i = 0; i < 6; i++) {
    const t = (time / 900 + i / 6) % 1;
    g.globalAlpha = 1 - t; ell(g, 60 + (i * 37) % 95, 82 - t * 18, 3 + t * 5, 3 + t * 5, '#fff8', '#fff', 1.5); g.globalAlpha = 1;
  }
  const px = 105 + Math.cos(stirAngle) * 48, py = 73 + Math.sin(stirAngle) * 17;
  g.lineCap = 'round'; g.strokeStyle = '#2b1a10'; g.lineWidth = 15; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (px - 105) * .35, 8); g.stroke();
  g.strokeStyle = '#a9743f'; g.lineWidth = 9; g.stroke();
}
function pointOn(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return [(ev.clientX - r.left) * canvas.width / r.width, (ev.clientY - r.top) * canvas.height / r.height];
}
function drag(canvas, onMove, onEnd) {
  let last = null;
  canvas.addEventListener('pointerdown', ev => { last = pointOn(canvas, ev); canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => {
    if (!last) return;
    const p = pointOn(canvas, ev); onMove(p, p[0] - last[0], p[1] - last[1]); last = p;
  });
  const end = () => { if (last) { last = null; if (onEnd) onEnd(); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
}
let grindAcc = 0;
drag(mc, (p, dx, dy) => {
  pestle = [Math.max(40, Math.min(140, p[0])), Math.max(55, Math.min(95, p[1]))];
  if (mortar && mortar.grind < 1) {
    const d = Math.hypot(dx, dy);
    mortar.grind = Math.min(1, mortar.grind + d / (S.up.pestle ? 700 : 1400));
    grindAcc += d; if (grindAcc > 45) { grindAcc = 0; Sound.play('grind'); }
    $('#mortarName').textContent = `${ING[mortar.id].name} — ${fa(Math.round(mortar.grind * 100))}٪ کوبیده`;
  }
  drawMortar();
}, save);
let stirAcc = 0;
drag(cc, (p, dx, dy) => {
  stirAngle = Math.atan2((p[1] - 73) * 2.7, p[0] - 105);
  const d = Math.hypot(dx, dy);
  stirAcc += d; if (stirAcc > 60) { stirAcc = 0; if (S.brew.path.length) Sound.play('bubble'); }
  move(L.stir, d / 260);
}, () => refresh());
drag(map, (p, dx, dy) => {
  pan[0] = Math.max(-9 - S.brew.x, Math.min(9 - S.brew.x, pan[0] - dx / zoom));
  pan[1] = Math.max(-7 - S.brew.y, Math.min(7 - S.brew.y, pan[1] - dy / zoom));
});
const wb = $('#waterBtn');
wb.addEventListener('pointerdown', ev => { wb.setPointerCapture(ev.pointerId); watering = true; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) wb.addEventListener(n, () => { if (watering) { watering = false; refresh(); } });

/* ---------- باغچه، بازار، دفتر ---------- */
function drawGarden() {
  $('#garden').innerHTML = `<div class="title panel">${S.plants.length ? 'روی گیاه‌ها بزن تا بچینی' : 'باغچه خالی است؛ فردا دوباره می‌روید'}</div>` +
    S.plants.map((p, i) => `<button class="plant" data-act="harvest" data-i="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${ING[p.id].name}">${ICONS[p.id]}</button>`).join('');
}
function drawMarket() {
  const old = $('#market .scroll'), top = old ? old.scrollTop : 0;
  $('#market').innerHTML = `<div class="scroll panel"><h2>🐫 کاروان بازرگان</h2><div class="grid">` +
    Object.entries(ING).map(([id, g]) => `<div class="card">${ICONS[id]}<div><b>${g.name}</b><br>${unlocked(id) ? `داری: ${fa(S.inv[id] || 0)}` : `🔒 آبرو ${fa(g.rep)}`}</div>
      <button data-act="buy" data-id="${id}" ${unlocked(id) && S.gold >= g.price ? '' : 'disabled'}>${fa(g.price)} سکه</button></div>`).join('') +
    `</div><h2>ابزارها</h2><div class="grid">` +
    UPGRADES.map(u => `<div class="card"><div><b>${u.name}</b><br>${u.desc}</div>
      <button data-act="upgrade" data-id="${u.id}" ${!S.up[u.id] && S.gold >= u.price ? '' : 'disabled'}>${S.up[u.id] ? 'خریده شد' : fa(u.price) + ' سکه'}</button></div>`).join('') +
    '</div></div>';
  $('#market .scroll').scrollTop = top;
}
const canBrew = r => Object.entries(r.used).every(([k, n]) => (S.inv[k] || 0) >= n);
function drawBook() {
  $('#book').innerHTML = `<div class="scroll panel"><h2>📖 دفتر نسخه‌ها</h2>` + (S.recipes.length
    ? '<div class="grid">' + S.recipes.map((r, i) => `<div class="card">${bottle(r.effects)}<div>${r.effects.map(chip).join('')}<br>${Object.entries(r.used).map(([k, n]) => `${ING[k].name} ×${fa(n)}`).join('، ')}</div>
      <div style="flex:none"><button class="green" data-act="rebrew" data-i="${i}" ${canBrew(r) ? '' : 'disabled'}>بساز</button><br><button class="ghost" data-act="forget" data-i="${i}">حذف</button></div></div>`).join('') + '</div>'
    : '<p style="font-size:24px;margin-top:20px">هنوز نسخه‌ای ثبت نکرده‌ای. وقتی معجونی را شیشه کردی، «ثبت نسخه» را بزن تا بعداً با یک لمس دوباره بسازی.</p>') + '</div>';
}
function showGoals() {
  modal(`<h2>📜 کتاب سیمرغ</h2><ul style="list-style:none;padding:0">` +
    GOALS.map((g, i) => `<li>${S.goals.includes(i) ? '✅' : '⬜'} ${g.text} <small>(${fa(g.reward)} سکه)</small></li>`).join('') +
    `</ul><div class="row"><button data-act="close">بستن</button><button class="ghost" data-act="reset">شروع از نو</button></div>`);
}
function showHelp() {
  modal(`<h2>به عطارخانه‌ی سیمرغ خوش آمدی!</h2><ul>
    <li>مشتری دردش را می‌گوید؛ تو باید معجون درست را بفروشی.</li>
    <li>در کارگاه یک ماده بردار و در هاون <b>بکوب</b> تا مسیرش بلندتر شود.</li>
    <li>«ریختن در دیگ» را بزن و دیگ را <b>دایره‌وار هم بزن</b> تا شیشه روی نقشه جلو برود.</li>
    <li><b>آب</b> شیشه را به سمت مرکز برمی‌گرداند.</li>
    <li>وقتی شیشه روی نشان «؟» رسید، <b>دَمیدن</b> را بزن. هرچه دقیق‌تر، درجه بالاتر.</li>
    <li>از لکه‌های ☠ دوری کن.</li></ul>
    <p>برای شروع: نعنا را کامل بکوب، در دیگ بریز، هم بزن و روی نشان شمالی «دَمیدن» را بزن. با کمی زعفران می‌توانی درجه‌اش را بالاتر ببری.</p>
    <div class="row"><button class="green" data-act="close">بزن بریم</button></div>`);
}

const ACTIONS = {
  goals: showGoals, help: showHelp, close: () => closeModal(),
  sound: () => { S.sound = Sound.on = !S.sound; refresh(); },
  offer: d => offer(+d.i),
  hint: () => {
    if (S.gold < 5) return toast('سکه کافی نداری.');
    const e = EFF[S.customer.want];
    const dir = [Math.abs(e.y) > 1.5 ? (e.y < 0 ? 'شمال' : 'جنوب') : '', Math.abs(e.x) > 1.5 ? (e.x < 0 ? 'غرب' : 'شرق') : ''].filter(Boolean).join(' ');
    S.gold -= 5; toast(`دنبال «${e.name}» بگرد؛ سمت ${dir || 'شمال'} نقشه.`); refresh();
  },
  refuse: () => { nextCustomer(); toast('مشتری رفت.'); refresh(); },
  sleep: () => { newDay(); toast(`صبح بخیر! روز ${fa(S.day)}`); refresh(); },
  take: d => take(d.id), putBack, addPot, bellows, bottle: bottleIt,
  dump: () => { S.brew = L.newBrew(); pan = [0, 0]; toast('دیگ خالی شد.'); refresh(); },
  zoomIn: () => { zoom = Math.min(100, zoom * 1.25); }, zoomOut: () => { zoom = Math.max(34, zoom / 1.25); }, center: () => { pan = [0, 0]; },
  harvest: d => { const p = S.plants.splice(+d.i, 1)[0]; if (!p) return; S.inv[p.id] = (S.inv[p.id] || 0) + 1; Sound.play('tap'); toast(`+۱ ${ING[p.id].name}`); refresh(); },
  buy: d => { const g = ING[d.id]; if (S.gold < g.price) return; S.gold -= g.price; S.inv[d.id] = (S.inv[d.id] || 0) + 1; Sound.play('coin'); refresh(); },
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
  reset: () => modal('<h2>همه‌ی پیشرفت پاک شود؟</h2><div class="row"><button class="red" data-act="resetYes">بله، از نو</button><button data-act="close">نه</button></div>'),
  resetYes: () => { closeModal(); mortar = null; S = fresh(); Sound.on = true; newDay(false); go('shop'); showHelp(); },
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
  if (screen !== 'shop') { go('shop'); return true; }
  return false;
};

function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `translate(${(innerWidth - 1280 * k) / 2}px,${(innerHeight - 720 * k) / 2}px) scale(${k})`;
}
addEventListener('resize', fit);

let prev = 0;
function loop(t) {
  const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t;
  if (screen === 'lab') {
    if (watering) { move(L.water, dt * 1.1); if (Math.random() < .1) Sound.play('bubble'); }
    drawMap(t); drawCauldron(t);
  }
  requestAnimationFrame(loop);
}

load(); fit(); go('shop');
if (!S.help) { S.help = true; showHelp(); save(); }
if (document.fonts) document.fonts.ready.then(refresh);
requestAnimationFrame(loop);
/* مادهٔ مانده در هاون هنگام خروج گم نشود */
addEventListener('pagehide', () => { if (mortar) { S.inv[mortar.id]++; mortar = null; } save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
