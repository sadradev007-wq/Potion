/* آزمایشگاه: تالار و ایستگاه‌ها — دیگ آمیزش، کوره، سرداب، داربست، میز طلسم، گردون و دانشنامه */
'use strict';
const DEVICES = [
  // at = [چپ، بالا، پهنا، بلندا] روی تصویر تالار
  { id: 'furnace', name: 'کوره‌ی آتانور', rep: 10, at: [14, 20, 236, 460], hint: 'یک درجه نیرومندتر' },
  { id: 'barrel', name: 'سرداب خمره‌ها', rep: 5, at: [252, 246, 236, 190], hint: 'تخمیر و پختگی' },
  { id: 'wheel', name: 'چرخ گردون', rep: 0, at: [304, 58, 166, 176], hint: 'بخت و جام جم' },
  { id: 'mix', name: 'دیگ آمیزش', rep: 0, at: [500, 116, 286, 392], hint: 'دو معجون، یکی تازه' },
  { id: 'dryer', name: 'داربست خشک‌کن', rep: 0, at: [822, 60, 226, 250], hint: 'گیاه پرتوان‌تر' },
  { id: 'charm', name: 'میز طلسم', rep: 0, at: [748, 326, 292, 216], hint: 'هزاران معجون یکتا' },
  { id: 'codex', name: 'گنجینه‌ی کتاب', rep: 0, at: [1078, 30, 194, 480], hint: 'دانشنامه‌ی معجون‌ها' },
];
const FUEL = 10;
let device = 'hall', picked = [], furnaceRaf = null, furnace = null;

const deviceOpen = d => d.id === 'codex' ? true : S.rep >= d.rep;
const info = id => A.info(id);
const potionCard = (p, i, attrs, cls = '') => `<button class="potion ${cls}" ${attrs}>${bottle(p.effects)}<span>${potionName(p)}</span><span>درجه ${p.effects.map(e => fa(e.tier)).join('،')}${p.aged ? ' · تخمیر' : ''}</span></button>`;

/* ثبت معجون تازه در دانشنامه، با پاداش بار اول */
function discover(potion) {
  for (const e of potion.effects) {
    if (e.id.includes('~') && !S.charms.includes(e.id)) { S.charms.push(e.id); S.gold += 8; toast(`🔮 ${info(e.id).name} — ۸ سکه پاداش`); continue; }
    if (!A.COMPOUNDS[e.id] || S.known.includes(e.id)) continue;
    S.known.push(e.id);
    const grade = A.COMPOUNDS[e.id].grade, reward = grade * 15;
    S.gold += reward; if (grade > 1) S.rep += grade;
    toast(`✨ معجون تازه: ${info(e.id).name} — ${fa(reward)} سکه پاداش`);
  }
}

function drawDevices() {
  picked = picked.filter(i => i < S.potions.length);
  const el = $('#devices');
  if (device === 'hall') { el.className = 'screen active at-hall'; el.innerHTML = `<div class="shift">${hallView()}</div>`; return; }
  const d = DEVICES.find(x => x.id === device), open = deviceOpen(d);
  const spots = [...el.querySelectorAll('[data-keep]')].map(x => [x.dataset.keep, x.scrollTop, x.scrollLeft]), same = el.dataset.d === device;
  el.className = `screen active station at-${device}`; el.dataset.d = device;
  const others = DEVICES.map(x => `<button data-act="device" data-id="${x.id}" class="seal ${x.id === device ? 'on' : ''} ${deviceOpen(x) ? '' : 'locked'}" aria-label="${x.name}">${SEALS[x.id]}</button>`).join('');
  const body = open ? ({ mix: mixView, charm: charmView, wheel: wheelView, dryer: dryerView, barrel: barrelView, furnace: furnaceView, codex: codexView })[device]()
    : `<div class="slab lockNote"><h2>🔒 ${d.name}</h2><p>با آبروی ${fa(d.rep)} باز می‌شود.</p></div>`;
  el.innerHTML = `<div class="benchTop"><button data-act="device" data-id="hall">تالار</button><h2>${d.name}</h2><div class="seals">${others}</div></div><div class="shift">${body}</div>`;
  if (same) for (const [k, t, l] of spots) { const x = el.querySelector(`[data-keep="${k}"]`); if (x) { x.scrollTop = t; x.scrollLeft = l; } }
}
/* نشان‌های کیمیایی هر دستگاه */
const seal = p => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const SEALS = {
  furnace: seal('<path d="M20 5L35 32H5Z"/><path d="M20 27c-5-3-2-7 0-10 2 3 5 7 0 10z"/>'),
  barrel: seal('<path d="M13 7h14M14 7c0 5-7 7-7 15 0 8 6 12 13 12s13-4 13-12c0-8-7-10-7-15"/><path d="M8 20h24"/>'),
  wheel: seal('<circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="3"/><path d="M20 6v11M20 23v11M6 20h11M23 20h11"/>'),
  mix: seal('<path d="M5 14h30M8 14c0 12 4 19 12 19s12-7 12-19"/><path d="M14 9q3-3 0-6M20 9q3-3 0-6M26 9q3-3 0-6"/>'),
  dryer: seal('<path d="M4 8h32M12 8v6M28 8v6"/><path d="M12 14l-5 14 5 5 5-5zM28 14l-5 14 5 5 5-5z"/>'),
  charm: seal('<circle cx="20" cy="20" r="15"/><path d="M20 6L32 27H8Z"/><path d="M20 34L8 13h24Z"/>'),
  codex: seal('<path d="M20 10c-4-4-10-4-15-3v24c5-1 11-1 15 3 4-4 10-4 15-3V7c-5-1-11-1-15 3zM20 10v24"/>'),
};
/* تالار: هر دستگاه همان‌جای تصویر است که دست رویش می‌گذاری */
function hallView() {
  const notes = {
    barrel: () => S.barrel.length ? `${fa(S.barrel.filter(b => S.day - b.day >= A.AGE_DAYS).length)} رسیده از ${fa(S.barrel.length)}` : '',
    wheel: () => S.spun === S.day ? '' : 'امروز نچرخیده', codex: () => `${fa(S.known.length)} کشف`, mix: () => S.potions.length > 1 ? `${fa(S.potions.length)} معجون آماده` : '',
  };
  return `<i class="fx glow" style="left:88px;top:270px"></i><i class="fx flick" style="left:794px;top:290px"></i><i class="fx flick b" style="left:966px;top:318px"></i>
    <i class="fx steam" style="left:590px;top:150px"></i><i class="fx steam s2" style="left:640px;top:160px"></i>
    <svg class="orrery" viewBox="-85 -85 170 170"><path d="M0-85V-66" stroke="#8a5a2c" stroke-width="4"/><g class="turn"><circle r="64" fill="#1b110acc" stroke="#c98f45" stroke-width="7"/><circle r="46" fill="none" stroke="#8a5a2c" stroke-width="3"/>${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})"><path d="M0-12V-61" stroke="#c98f45" stroke-width="3"/><circle cy="-54" r="6" fill="${['#e2a62f', '#7fbf5a', '#7b5aa0', '#b5dbe8'][i % 4]}" stroke="#2b1a10"/></g>`).join('')}<circle r="12" fill="#e2a62f" stroke="#5a3b25" stroke-width="3"/></g></svg>` +
    DEVICES.map(d => { const [x, y, w, h] = d.at, open = deviceOpen(d), n = open && notes[d.id] ? notes[d.id]() : ''; return `<button class="spot ${open ? '' : 'locked'}" data-act="device" data-id="${d.id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><span class="plate"><b>${open ? '' : '🔒 '}${d.name}</b><small>${n || d.hint}</small></span></button>`; }).join('');
}
const rack = (inner, empty) => `<div class="rack" data-keep="rack">${inner || `<p>${empty}</p>`}</div>`;

function mixView() {
  const [a, b] = picked.map(i => S.potions[i]);
  let text = 'دو معجون از رف بردار تا در قرع‌ها بجوشند. دو اثرِ تک واکنش می‌دهند؛ دو معجون یکسان غلیظ‌تر می‌شوند.', ok = false, tint = '#4c7f78';
  if (a && b) {
    const r = A.mix(a, b);
    if (r.error) text = r.error;
    else {
      ok = true; tint = info(r.potion.effects[0].id).color;
      const unknown = r.kind === 'react' && !S.known.includes(r.potion.effects[0].id);
      text = `${unknown ? '<b>معجونی ناشناخته ✨</b>' : r.potion.effects.map(chip).join('')}<br>ارزش ${unknown ? '؟' : fa(L.potionValue(r.potion.effects))}`;
      if (unknown) tint = '#8d6bb0';
    }
  }
  const flask = (p, k) => `<button class="flask f${k} ${p ? 'full' : ''}" ${p ? `data-act="pickMix" data-i="${picked[k]}" style="--c:${info(p.effects[0].id).color}"` : 'disabled'}>${p ? bottle(p.effects) + `<span>${potionName(p)}</span>` : '<span>قرع خالی</span>'}</button>`;
  return `${flask(a, 0)}${flask(b, 1)}<div class="slab brewNote">${text}</div><i class="brewPool ${ok ? 'ready' : ''}" style="--c:${tint}"></i><i class="fx steam" style="left:596px;top:190px"></i><i class="fx steam s2" style="left:650px;top:190px"></i>
    <button class="green brewBtn" data-act="doMix" ${ok ? '' : 'disabled'}>بیامیز</button>` +
    rack(S.potions.map((p, i) => potionCard(p, i, `data-act="pickMix" data-i="${i}"`, picked.includes(i) ? 'sel' : '')).join(''), 'رف خالی است. اول در کارگاه معجون بساز.');
}
function dryerView() {
  const list = Object.keys(ING).filter(id => !ING[id].dried && (unlocked(id) || S.inv[id]));
  return `<div class="slab dryNote">دو دسته‌ی تازه را بیاویز تا یکی «خشک» شود؛ مسیرش ۶۰٪ بلندتر است و در بازار دو برابر می‌ارزد.</div><div class="hang">` + list.map(id =>
    `<button class="bunch" data-act="dry" data-id="${id}" ${(S.inv[id] || 0) >= 2 ? '' : 'disabled'}>${icon(id)}<b>${ING[id].name}</b><small>تازه ${fa(S.inv[id] || 0)} · خشک ${fa(S.inv['dry_' + id] || 0)}</small></button>`).join('') + '</div>';
}
function barrelView() {
  const jars = [0, 1, 2].map(i => {
    const b = S.barrel[i];
    if (!b) return `<div class="jar j${i}"><span>خمره‌ی خالی</span></div>`;
    const left = Math.max(0, b.day + A.AGE_DAYS - S.day);
    return `<button class="jar j${i} full ${left ? '' : 'ripe'}" data-act="unbarrel" data-i="${i}">${bottle(b.potion.effects)}<b>${potionName(b.potion)}</b><span>${left ? `${fa(left)} روز دیگر · بیرون آوردن` : 'رسیده است ✓ بردار'}</span></button>`;
  }).join('');
  return `<div class="slab cellarNote">${fa(A.AGE_DAYS)} روز در خمره بماند، ۵۰٪ خالص‌تر و گران‌تر می‌شود.</div>${jars}` +
    rack(S.potions.map((p, i) => p.aged ? '' : potionCard(p, i, `data-act="toBarrel" data-i="${i}" ${S.barrel.length < 3 ? '' : 'disabled'}`)).join(''), 'معجون تازه‌ای برای تخمیر نداری.');
}
function furnaceView() {
  return `<i class="fx glow big" style="left:246px;top:250px"></i><div class="slab forge"><p>ضعیف‌ترین اثر یک درجه بالا می‌رود. دما را با «دَم» در بخش سبز نگه دار؛ اگر بسوزد یک درجه کم می‌شود. زغال: ${fa(FUEL)} سکه.</p><div class="forgeList" data-keep="forge">` +
    (S.potions.map((p, i) => A.canForge(p) ? potionCard(p, i, `data-act="forge" data-i="${i}" ${S.gold >= FUEL ? '' : 'disabled'}`) : '').join('') || '<p>معجونی که جای بهترشدن داشته باشد نداری.</p>') + '</div></div>';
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
  return `<div class="scroll panel tomes" data-keep="codex"><p>کشف‌شده: <b>${fa(have)}</b> از ${fa(total)}</p>` + group('اثرهای پایه', Object.keys(EFF)) + group('معجون‌های ترکیبی', byGrade([1])) + group('اکسیرها', byGrade([2, 3])) + '</div>';
}

/* ---------- کوره ---------- */
function startFurnace(i) {
  S.gold -= FUEL; refresh();
  furnace = { potion: S.potions.splice(i, 1)[0], heat: 20, progress: 0, blowing: false, zone: 50 + rand(15), last: performance.now() };
  modal(`<img class="banner" src="img/lab/furnace.jpg" alt=""><h2>کوره‌ی آتانور</h2><p>دکمه را نگه دار تا گرم شود، رها کن تا خنک شود. عقربه را در سبز نگه دار.</p>
    <div id="bar"><div id="zone" style="left:${furnace.zone}%;width:22%;background:#7fbf5a"></div><div id="needle"></div></div>
    <progress id="prog" max="1" value="0"></progress><div class="row"><button class="red" id="blow">دَم (نگه دار)</button></div>`);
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
  Sound.play(success ? 'magic' : 'bad'); skillUp('attar', success ? 8 : 3);
  closeModal(); if (passTime(40)) return;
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
    toast(`${potionName(r.potion)} آماده شد`); skillUp('attar', 6);
    discover(r.potion); if (!passTime(15)) refresh();
  },
  dry: d => {
    if ((S.inv[d.id] || 0) < 2) return;
    S.inv[d.id] -= 2; give('dry_' + d.id); Sound.play('tap'); if (!passTime(8)) refresh();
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
