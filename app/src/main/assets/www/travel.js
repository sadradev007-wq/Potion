/* جهان باز: نقشه‌ی سفر، توشه، ویرانه‌ها و فرمان‌ها */
'use strict';
const wc = $('#worldMap'), wg = wc.getContext('2d');
const TW = 98, TH = 80, COLS = 9, ROWS = 7;
const maxFood = () => S.up.bag ? 20 : 12;
const direction = (dx, dy) => [dy < 0 ? `${fa(-dy)} شمال` : dy > 0 ? `${fa(dy)} جنوب` : '', dx < 0 ? `${fa(-dx)} غرب` : dx > 0 ? `${fa(dx)} شرق` : ''].filter(Boolean).join('، ') || 'همین‌جا';
const ICON = { home: '🏠', village: '🏘️', ruin: '🏛️', spring: '💧' };

/* شرق سمت راست است، مثل نقشه‌ی کیمیا */
const cellXY = (dx, dy) => [wc.width / 2 + dx * TW - TW / 2, wc.height / 2 + dy * TH - TH / 2];
function drawWorld() {
  const [px, py] = S.pos, c = S.contract;
  wg.clearRect(0, 0, wc.width, wc.height);
  wg.textAlign = 'center'; wg.textBaseline = 'middle'; wg.direction = 'rtl';
  for (let dy = -(ROWS >> 1); dy <= ROWS >> 1; dy++) for (let dx = -(COLS >> 1); dx <= COLS >> 1; dx++) {
    const t = W.tile(S.seed, px + dx, py + dy), [x, y] = cellXY(dx, dy);
    const k = W.key(t.x, t.y), near = Math.abs(dx) + Math.abs(dy) <= 3, known = near || S.visited[k];
    wg.fillStyle = known ? W.BIOMES[t.biome].color : '#4a3a2c';
    wg.fillRect(x + 1, y + 1, TW - 2, TH - 2);
    const target = c && c.x === t.x && c.y === t.y;
    if (known) {
      if (!near) { wg.fillStyle = '#0003'; wg.fillRect(x + 1, y + 1, TW - 2, TH - 2); }
      wg.fillStyle = '#2b1a10';
      if (t.site) {
        wg.font = '34px serif'; wg.fillText(ICON[t.site], x + TW / 2, y + TH / 2 - 8);
        wg.font = 'bold 15px Vazirmatn, Tahoma'; wg.fillText(t.name || W.SITES[t.site].split(' ')[0], x + TW / 2, y + TH - 14);
      } else { wg.font = '15px Vazirmatn, Tahoma'; wg.globalAlpha = .6; wg.fillText(W.BIOMES[t.biome].name, x + TW / 2, y + TH / 2); wg.globalAlpha = 1; }
      if (S.looted[k]) { wg.font = 'bold 18px Vazirmatn'; wg.fillText('✓', x + 14, y + 14); }
    }
    if (target) { wg.strokeStyle = '#b3201b'; wg.lineWidth = 6; wg.strokeRect(x + 4, y + 4, TW - 8, TH - 8); }
  }
  const [hx, hy] = cellXY(0, 0);
  wg.strokeStyle = '#fff6d0'; wg.lineWidth = 5; wg.strokeRect(hx + 2, hy + 2, TW - 4, TH - 4);
  wg.fillStyle = '#fff6d0'; wg.beginPath(); wg.arc(hx + TW - 18, hy + 18, 11, 0, 7); wg.fill(); wg.strokeStyle = '#2b1a10'; wg.lineWidth = 3; wg.stroke();

  const t = here();
  const contract = c
    ? `<div class="box"><b>فرمان:</b> ${EFF[c.want[0]].name} درجه‌ی ${fa(c.tier)} به <b>${c.name}</b><br>${direction(c.x - px, c.y - py)} · پاداش ${fa(c.reward)}
       <button class="ghost" data-act="dropContract">لغو</button></div>`
    : (t.site === 'village' || t.site === 'home') ? '<button class="blue" data-act="takeContract">📯 گرفتن فرمان تازه</button>' : '<div class="box">فرمان‌ها را از آبادی‌ها بگیر.</div>';
  $('#travelInfo').innerHTML = `<h2>${t.name || (t.site ? W.SITES[t.site] : W.BIOMES[t.biome].name)}</h2>
    <div>فاصله تا خانه: ${fa(W.dist(px, py))} فرسخ · نرخ ×${fa(W.priceMult(px, py))}<br>توشه: <b>${fa(S.food)}</b> از ${fa(maxFood())}</div>
    ${contract}
    <div class="row">${t.site === 'village' || t.site === 'home' ? '<button class="green" data-go="shop">مشتری‌ها</button>' : ''}<button class="green" data-go="garden">${atHome() ? 'باغچه' : 'چیدن'}</button></div>
    <button data-act="camp">⛺ اردو تا فردا (+۵ توشه)</button>
    ${t.site === 'village' && S.food < maxFood() ? `<button data-act="provisions">خرید توشه (${fa(maxFood() - S.food)} سکه)</button>` : ''}
    ${atHome() ? '' : '<button class="ghost" data-act="goHome">🏠 بازگشت به خانه</button>'}`;
}

function newWorldDay(n = 1) {
  S.day += n; S.served = {}; S.plants = homePlants();
}
/* ورود به خانه‌ی تازه: توشه، چشمه، ویرانه */
function arrive() {
  const t = here(), k = W.key(t.x, t.y);
  S.visited[k] = 1; S.far = Math.max(S.far, W.dist(t.x, t.y));
  if (t.site === 'home') { S.food = maxFood(); toast('به خانه رسیدی؛ خورجین پر شد.'); }
  if (t.site === 'spring' && S.food < maxFood()) { S.food = maxFood(); toast('💧 چشمه‌ی گوارا! توشه پر شد.'); }
  if (t.site === 'ruin' && !S.looted[k]) {
    S.looted[k] = 1;
    const far = W.dist(t.x, t.y), roll = rand(3);
    let found;
    if (roll === 0) { const g = 20 + far * 5 + rand(20); S.gold += g; found = `${fa(g)} سکه‌ی کهن`; }
    else if (roll === 1) { const id = pick(Object.keys(SALTS)); S.salts[id] = (S.salts[id] || 0) + 2; found = `دو پیمانه ${SALTS[id].name}`; }
    else { const id = far > 6 ? pick(['crystal', 'feather']) : pick(['rose', 'borage', 'anar', 'valerian']); give(id, 3); found = `سه ${ING[id].name}`; }
    Sound.play('magic');
    modal(`<h2>🏛️ ویرانه‌ی کهن</h2><p>زیر آجرهای فروریخته ${found} پیدا کردی.</p><div class="row"><button class="green" data-act="close">برداشتن</button></div>`);
  }
}
function step(dx, dy) {
  const nx = S.pos[0] + dx, ny = S.pos[1] + dy, cost = W.BIOMES[W.tile(S.seed, nx, ny).biome].cost;
  if (S.food < cost) { toast('توشه‌ات کم است؛ اردو بزن یا به خانه برگرد.'); return false; }
  S.food -= cost; S.pos = [nx, ny]; Sound.play('tap'); arrive();
  return true;
}
/* لمس یک خانه: تا رسیدن به آن (یا رویداد تازه) گام برمی‌دارد */
wc.addEventListener('click', ev => {
  const [x, y] = pointOn(wc, ev);
  const tx = S.pos[0] + Math.round((x - wc.width / 2) / TW), ty = S.pos[1] + Math.round((y - wc.height / 2) / TH);
  while (S.pos[0] !== tx || S.pos[1] !== ty) {
    const dx = tx - S.pos[0], dy = ty - S.pos[1];
    const ok = Math.abs(dx) >= Math.abs(dy) ? step(Math.sign(dx), 0) : step(0, Math.sign(dy));
    if (!ok || modalOpen || here().site === 'ruin' || here().site === 'village') break;
  }
  refresh();
});

Object.assign(ACTIONS, {
  camp: () => { newWorldDay(); S.food = Math.min(maxFood(), S.food + 5); toast(`⛺ روز ${fa(S.day)}`); refresh(); },
  provisions: () => {
    const n = Math.min(maxFood() - S.food, S.gold);
    if (n <= 0) return toast('سکه نداری.');
    S.gold -= n; S.food += n; Sound.play('coin'); refresh();
  },
  goHome: () => {
    const days = 1 + Math.floor(W.dist(...S.pos) / 6);
    modal(`<h2>بازگشت به خانه</h2><p>راه برگشت ${fa(days)} روز طول می‌کشد.</p><div class="row"><button class="green" data-act="goHomeYes">برگردیم</button><button data-act="close">نه</button></div>`);
  },
  goHomeYes: () => {
    const days = 1 + Math.floor(W.dist(...S.pos) / 6);
    closeModal(); S.pos = [0, 0]; newWorldDay(days); arrive(); refresh();
  },
  takeContract: () => { S.contract = W.contract(S.seed, S.contractN, S.rep); Sound.play('tap'); refresh(); },
  dropContract: () => { S.contract = null; S.rep = Math.max(0, S.rep - 1); toast('فرمان لغو شد (۱ آبرو کم شد).'); refresh(); },
});

/* ---------- شروع ---------- */
let prev = 0;
function loop(t) {
  const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t;
  if (screen === 'lab') { tickLab(dt); drawMap(t); drawCauldron(t); }
  requestAnimationFrame(loop);
}
try { Sound.on = localStorage.getItem('simorgh-sound') !== '0'; } catch (e) { /* */ }
fit(); go('menu');
if (document.fonts) document.fonts.ready.then(refresh);
requestAnimationFrame(loop);
