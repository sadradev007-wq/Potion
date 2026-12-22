/* دستگاه‌خانه: خمره‌ی آمیزش، کوره، تخمیر، خشک‌کن و دانشنامه */
'use strict';
const DEVICES = [
  { id: 'mix', name: '🏺 آمیزش', rep: 0 },
  { id: 'dryer', name: '🌬️ خشک‌کن', rep: 0 },
  { id: 'barrel', name: '🛢️ تخمیر', rep: 5 },
  { id: 'furnace', name: '🔥 کوره', rep: 10 },
];
const FUEL = 10;
let device = 'mix', picked = [], furnaceRaf = null, furnace = null;

const deviceOpen = d => isStory() ? hasFeature(d.id) : S.rep >= d.rep;
const info = id => A.INFO[id];
const potionCard = (p, i, attrs, cls = '') => `<button class="potion ${cls}" ${attrs}>${bottle(p.effects)}<span>${potionName(p)}</span><span>درجه ${p.effects.map(e => fa(e.tier)).join('،')}${p.aged ? ' · تخمیر' : ''}</span></button>`;
const shelfOf = (list, empty) => `<div class="potionGrid">${list || `<p>${empty}</p>`}</div>`;

/* ثبت معجون تازه در دانشنامه، با پاداش بار اول */
function discover(potion) {
  for (const e of potion.effects) {
    if (!A.COMPOUNDS[e.id] || S.known.includes(e.id)) continue;
    S.known.push(e.id);
    const grade = A.COMPOUNDS[e.id].grade, reward = grade * 15;
    S.gold += reward; if (grade > 1) S.rep += grade;
    toast(`✨ معجون تازه: ${info(e.id).name} — ${fa(reward)} سکه پاداش`);
  }
}

function drawDevices() {
  picked = picked.filter(i => i < S.potions.length);
  const tabs = DEVICES.map(d => `<button data-act="device" data-id="${d.id}" class="${device === d.id ? 'on' : ''}">${d.name}${deviceOpen(d) ? '' : ' 🔒'}</button>`).join('') +
    `<button data-act="device" data-id="codex" class="${device === 'codex' ? 'on' : ''}">📚 دانشنامه</button>`;
  const d = DEVICES.find(x => x.id === device);
  let body;
  if (d && !deviceOpen(d)) body = `<p>🔒 این دستگاه ${isStory() ? 'در فصل‌های بعدی داستان' : `با آبروی ${fa(d.rep)}`} باز می‌شود.</p>`;
  else body = ({ mix: mixView, dryer: dryerView, barrel: barrelView, furnace: furnaceView, codex: codexView })[device]();
  const old = $('#devices .scroll'), top = old && old.dataset.d === device ? old.scrollTop : 0;
  $('#devices').innerHTML = `<div id="devTabs">${tabs}</div><div class="scroll panel" data-d="${device}">${body}</div>`;
  $('#devices .scroll').scrollTop = top;
}

function mixView() {
  const [a, b] = picked.map(i => S.potions[i]);
  let preview = 'دو معجون را انتخاب کن. دو اثرِ تک به معجونی تازه واکنش می‌دهند؛ دو معجون یکسان غلیظ‌تر می‌شوند.';
  let ok = false;
  if (a && b) {
    const r = A.mix(a, b);
    if (r.error) preview = r.error;
    else {
      ok = true;
      const unknown = r.kind === 'react' && !S.known.includes(r.potion.effects[0].id);
      preview = `نتیجه: ${unknown ? '<b>معجونی ناشناخته ✨</b>' : r.potion.effects.map(chip).join('')} · ارزش ${unknown ? '؟' : fa(L.potionValue(r.potion.effects))}`;
    }
  }
  return `<div class="mixBar"><span>${preview}</span><button class="green" data-act="doMix" ${ok ? '' : 'disabled'}>بیامیز</button></div>` +
    shelfOf(S.potions.map((p, i) => potionCard(p, i, `data-act="pickMix" data-i="${i}"`, picked.includes(i) ? 'sel' : '')).join(''), 'معجونی در قفسه نیست. اول در کارگاه بساز.');
}
function dryerView() {
  const list = Object.keys(ING).filter(id => !ING[id].dried && (unlocked(id) || S.inv[id]));
  return `<p>دو گیاه تازه را خشک کن تا یکی «خشک» بگیری که مسیرش ۶۰٪ بلندتر است.</p><div class="grid">` + list.map(id =>
    `<div class="card">${ICONS[id]}<div><b>${ING[id].name}</b><br>تازه ${fa(S.inv[id] || 0)} · خشک ${fa(S.inv['dry_' + id] || 0)}</div><button data-act="dry" data-id="${id}" ${(S.inv[id] || 0) >= 2 ? '' : 'disabled'}>خشک کن</button></div>`).join('') + '</div>';
}
function barrelView() {
  const slots = [0, 1, 2].map(i => {
    const b = S.barrel[i];
    if (!b) return '<div class="card"><div>خمره‌ی خالی</div></div>';
    const left = Math.max(0, b.day + A.AGE_DAYS - S.day);
    return `<div class="card">${bottle(b.potion.effects)}<div><b>${potionName(b.potion)}</b><br>${left ? `${fa(left)} روز دیگر` : 'رسیده است ✓'}</div><button data-act="unbarrel" data-i="${i}" class="${left ? 'ghost' : 'green'}">${left ? 'بیرون آوردن' : 'برداشتن'}</button></div>`;
  }).join('');
  const free = S.potions.map((p, i) => p.aged ? '' : potionCard(p, i, `data-act="toBarrel" data-i="${i}" ${S.barrel.length < 3 ? '' : 'disabled'}`)).join('');
  return `<p>معجون پس از ${fa(A.AGE_DAYS)} روز در خمره، ۵۰٪ خالص‌تر و گران‌تر می‌شود.</p><div class="grid">${slots}</div>` + shelfOf(free, 'معجون تازه‌ای برای تخمیر نداری.');
}
function furnaceView() {
  return `<p>کوره ضعیف‌ترین اثر را یک درجه بالا می‌برد. دما را با «دَم» در بخش سبز نگه دار؛ اگر بسوزد یک درجه کم می‌شود. زغال: ${fa(FUEL)} سکه.</p>` +
    shelfOf(S.potions.map((p, i) => A.canForge(p) ? potionCard(p, i, `data-act="forge" data-i="${i}" ${S.gold >= FUEL ? '' : 'disabled'}`) : '').join(''), 'معجونی که هنوز جای بهترشدن داشته باشد نداری.');
}
function codexView() {
  const known = id => A.COMPOUNDS[id] ? S.known.includes(id) : S.found.includes(id);
  const total = Object.keys(A.INFO).length, have = Object.keys(A.INFO).filter(known).length;
  const item = id => {
    const e = info(id);
    if (known(id)) return `<div class="entry">${bottle([{ id }])}<div><b>${e.name}</b><br><small>${e.parents ? e.parents.map(p => info(p).name).join(' + ') : 'روی نقشه'} · ${fa(e.price)}</small></div></div>`;
    const hint = e.parents ? e.parents.map(p => known(p) ? info(p).name : '؟').join(' + ') : 'روی نقشه کشف کن';
    return `<div class="entry unknown"><span>؟</span><div><b>ناشناخته</b><br><small>${hint}</small></div></div>`;
  };
  const group = (title, ids) => `<h2>${title}</h2><div class="codex">${ids.map(item).join('')}</div>`;
  const byGrade = g => Object.keys(A.COMPOUNDS).filter(id => g.includes(A.COMPOUNDS[id].grade));
  return `<p>کشف‌شده: <b>${fa(have)}</b> از ${fa(total)}</p>` + group('اثرهای پایه', Object.keys(EFF)) + group('معجون‌های ترکیبی', byGrade([1])) + group('اکسیرها', byGrade([2, 3]));
}

/* ---------- کوره ---------- */
function startFurnace(i) {
  S.gold -= FUEL; refresh();
  furnace = { potion: S.potions.splice(i, 1)[0], heat: 20, progress: 0, blowing: false, zone: 50 + rand(15), last: performance.now() };
  modal(`<h2>🔥 کوره‌ی آتانور</h2><p>دکمه را نگه دار تا گرم شود، رها کن تا خنک شود. عقربه را در سبز نگه دار.</p>
    <div id="bar"><div id="zone" style="left:${furnace.zone}%;width:22%;background:#7fbf5a"></div><div id="needle"></div></div>
    <progress id="prog" max="1" value="0"></progress><div class="row"><button class="red" id="blow">🔥 دَم (نگه دار)</button></div>`);
  const b = $('#blow');
  b.addEventListener('pointerdown', ev => { b.setPointerCapture(ev.pointerId); furnace.blowing = true; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (furnace) furnace.blowing = false; });
  furnaceRaf = requestAnimationFrame(furnaceTick);
}
function furnaceTick(now) {
  const f = furnace;
  if (!f) return;
  const dt = Math.max(0, Math.min(.05, (now - f.last) / 1000)); f.last = now;
  f.heat = Math.max(0, f.heat + (f.blowing ? 34 : -24) * dt);
  const inside = f.heat >= f.zone && f.heat <= f.zone + 22;
  f.progress = Math.max(0, f.progress + (inside ? dt / 3.5 : -dt / 8));
  $('#needle').style.left = Math.min(99, f.heat) + '%';
  $('#prog').value = f.progress;
  if (f.heat >= 100) return endFurnace(false);
  if (f.progress >= 1) return endFurnace(true);
  furnaceRaf = requestAnimationFrame(furnaceTick);
}
function endFurnace(success) {
  const f = furnace; furnace = null;
  const p = A.forge(f.potion, success);
  if (p) S.potions.push(p);
  Sound.play(success ? 'magic' : 'bad');
  closeModal();
  toast(success ? `کوره کار کرد: ${potionName(p)} قوی‌تر شد!` : p ? 'زیادی داغ شد! یک درجه ضعیف شد.' : 'معجون سوخت و از بین رفت.');
  refresh();
}
/* بستن پنجره‌ی کوره پیش از پایان: معجون برمی‌گردد */
function cancelFurnace() {
  if (!furnace) return;
  cancelAnimationFrame(furnaceRaf);
  S.potions.push(furnace.potion); furnace = null;
}

Object.assign(ACTIONS, {
  device: d => { device = d.id; picked = []; refresh(); },
  pickMix: d => {
    const i = +d.i;
    picked = picked.includes(i) ? picked.filter(x => x !== i) : [...picked, i].slice(-2);
    Sound.play('tap'); refresh();
  },
  doMix: () => {
    const [i, j] = picked;
    if (i === undefined || j === undefined) return;
    const r = A.mix(S.potions[i], S.potions[j]);
    if (r.error) return toast(r.error);
    S.potions = S.potions.filter((_, k) => k !== i && k !== j);
    S.potions.push(r.potion); picked = []; Sound.play('magic');
    toast(`${potionName(r.potion)} آماده شد`);
    discover(r.potion); refresh();
  },
  dry: d => {
    if ((S.inv[d.id] || 0) < 2) return;
    S.inv[d.id] -= 2; give('dry_' + d.id); Sound.play('tap'); refresh();
  },
  toBarrel: d => {
    if (S.barrel.length >= 3) return;
    S.barrel.push({ potion: S.potions.splice(+d.i, 1)[0], day: S.day }); Sound.play('bubble'); refresh();
  },
  unbarrel: d => {
    const [b] = S.barrel.splice(+d.i, 1);
    if (!b) return;
    const ripe = S.day - b.day >= A.AGE_DAYS;
    S.potions.push(ripe ? A.age(b.potion) : b.potion);
    Sound.play(ripe ? 'magic' : 'tap'); refresh();
  },
  forge: d => { if (S.gold >= FUEL) startFurnace(+d.i); },
});
