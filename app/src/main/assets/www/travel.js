/* سرزمین: ویرانه‌ها، کنام‌ها، فرمان‌های معجون، و حلقه‌ی اصلی بازی */
'use strict';
const direction = (dx, dy) => [dy < 0 ? `${fa(-dy)} شمال` : dy > 0 ? `${fa(dy)} جنوب` : '', dx < 0 ? `${fa(-dx)} غرب` : dx > 0 ? `${fa(dx)} شرق` : ''].filter(Boolean).join('، ') || 'همین‌جا';
/* کنام پس از پیروزی چند روز آرام می‌ماند */
const lairQuiet = t => S.beaten[W.key(t.x, t.y)] > S.day;
function enterLair() {
  const t = here(), k = W.key(t.x, t.y), reach = 1 + Math.floor(W.dist(t.x, t.y) / 4) + Math.floor(S.rep / 8);
  encounter(M.beastFor(L.hash(S.seed, t.x, t.y, 90), L.hash(S.seed, t.x, t.y, 91), reach, t.biome, tamed()), 'به کنامش رسیدی.', r => {
    if (r === 'win') { S.beaten[k] = S.day + 10; skillUp('magic', 14); skillUp('hunt', 8); say('کنام ساکت شد. تا ده روز کسی اینجا نفس نمی‌کشد.', 'up'); }
    else { life().need.hp = Math.max(1, life().need.hp - 18); say('از کنام بیرون انداخته شدی، با زخمی که داستانش بهتر از خودش است.', 'bad'); }
    spend(40);
  });
}
function lootRuin() {
  const t = here(), k = W.key(t.x, t.y); if (S.looted[k]) return say('ویرانه را پیش‌تر گشته‌ای. فقط باد مانده و یک کاشی نیمه.');
  spend(45, { walk: true }); if (life().dead) return; S.looted[k] = 1;
  const far = W.dist(t.x, t.y), roll = rand(4); let found;
  if (roll === 0) { const g = 12 + far * 4 + rand(16); S.gold += g; found = `${g} سکه‌ی کهن`; }
  else if (roll === 1) { const id = pick(Object.keys(SALTS)); S.salts[id] = (S.salts[id] || 0) + 2; found = `دو پیمانه ${SALTS[id].name}`; }
  else if (roll === 2) { const id = far > 6 ? pick(['crystal', 'feather']) : pick(['rose', 'borage', 'anar', 'valerian']); give(id, 3); found = `سه ${ing(id).name}`; }
  else found = giveRare(1);
  Sound.play('magic'); skillUp('lore', 8); say(`آجرها را یکی‌یکی کنار می‌زنی. زیر سقفی که ریخته، ${found}.`, 'up');
  if (Math.random() < .2) meetBeast(null, 'صدای آجرها کسی را بیدار کرد.');
}
Object.assign(DO, {
  lair: () => { const t = here(); if (t.site !== 'lair') return say('اینجا کنامی نیست.'); if (lairQuiet(t)) return say('کنام خالی است. جای خوابِ چیزی بزرگ هنوز گرم است.'); enterLair(); },
  ruin: () => here().site === 'ruin' ? lootRuin() : say('ویرانه‌ای اینجا نیست.'),
  brew: () => { go(S.attar ? 'lab' : 'shop'); return true; }, still: () => { go(S.attar ? 'still' : 'shop'); return true; },
  shop: () => { go('shop'); return true; }, herbs: () => { go('garden'); return true; }, vials: () => { bagTab = 'vials'; go('lBag'); return true; },
});
/* فرمان‌های دربار: معجونی برای جایی دور؛ فقط اگر خودت بپذیری */
const contractHtml = () => {
  if (!S.attar) return ''; const c = S.contract;
  return `<h2>فرمان دربار <small>برای عطارها</small></h2>${c ? `<div class="card"><div><b>${EFF[c.want[0]].name} با درجه‌ی ${fa(c.tier)} به ${c.name}</b><br><small>${direction(c.x - S.pos[0], c.y - S.pos[1])} · پاداش ${fa(c.reward)} سکه. در پیشخوان همان‌جا تحویل بده.</small></div>${btn('پس بده', 'dropContract', {}, 'ghost')}</div>` : `<div class="card"><div><b>دربار معجونی می‌خواهد</b><br><small>نشانی و درجه را وقتی می‌گویند که مُهر را بگیری. پس دادنش یک آبرو کم می‌کند.</small></div>${btn('مُهر را بگیر', 'takeContract', {}, 'green')}</div>`}`;
};
Object.assign(ACTIONS, {
  takeContract: () => { S.contract = W.contract(S.seed, S.contractN, S.rep); say(`مُهر دربار را گرفتی: ${EFF[S.contract.want[0]].name} برای ${S.contract.name}.`, 'up'); Sound.play('tap'); refresh(); },
  dropContract: () => { S.contract = null; S.rep = Math.max(0, S.rep - 1); toast('مُهر را پس دادی؛ یک آبرو کم شد.'); refresh(); },
});

/* ---------- شروع ---------- */
let prev = 0;
function loop(t) {
  const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t;
  if (S && screen === 'lab') { tickLab(dt); if (screen === 'lab') { drawMap(t); drawBench(t, dt); } }
  if (S && screen === 'still') { tickStill(dt); drawStillArt(t, dt); }
  requestAnimationFrame(loop);
}
try { Sound.on = localStorage.getItem('simorgh-sound') !== '0'; } catch (e) { /* */ }
inkWatch($('#stage')); fit(); go('menu');
if (document.fonts) document.fonts.ready.then(() => { if (!modalOpen) refresh(); });
requestAnimationFrame(loop);
