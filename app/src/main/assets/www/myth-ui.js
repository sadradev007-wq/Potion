/* افسانه‌ها: رویارویی با موجودات، پیر دستورفروش، طلسم‌خانه، چرخ گردون و گنج‌نامه */
'use strict';
const luck = (...n) => L.hash(S.luck, ...n);
const beastPic = (id, cls = '') => `<img loading="lazy" decoding="async" class="beastPic ${cls}" src="${PIC.of(id)}" alt="${id === 'oldman' ? 'پیر دستورفروش' : M.BEASTS[id].name}">`;
const record = id => (S.beasts[id] = S.beasts[id] || { met: 1, n: 0 });
const tamed = () => Object.keys(S.beasts).filter(id => S.beasts[id].tame);
const beaten = () => Object.values(S.beasts).filter(b => b.n || b.tame).length;
const landHere = () => here().biome;
const giveRare = (n, max = M.maxRarity(S.rep), land = landHere()) => Array.from({ length: n }, () => {
  const id = R.choose(Math.random(), Math.random(), Math.random(), max, land); give(id); return ing(id).name;
}).join(' و ');
/* یک مشت از موجودی کم می‌کند؛ نام ماده یا null */
function eatOne() {
  const k = pick(Object.keys(S.inv).filter(id => S.inv[id] > 0) || []);
  if (!k) return null;
  S.inv[k]--; return ing(k).name;
}
function putCurse(id) { S.curse = { id, until: S.day + 2 }; toast(`🕸️ ${M.CURSES[id][0]}: ${M.CURSES[id][1]}`); }

/* ---------- هر بامداد ---------- */
function mythDay() {
  if (S.curse && S.day >= S.curse.until) S.curse = null;
  S.revived = false;
  const news = [];
  if (cursed('snakes')) { const a = eatOne(), b = eatOne(); if (a) news.push(`🐍 مارها ${[a, b].filter(Boolean).join(' و ')} را خوردند.`); }
  if (pet('haftvad')) { const a = eatOne(); if (a) { S.gold += 15; news.push(`🐛 کرم هفتواد ${a} خورد و ۱۵ سکه ریسید.`); } }
  if (pet('shirdal')) news.push(`🦅 شیردال ${giveRare(1)} آورد.`);
  if (pet('gopat')) { const id = pick(Object.keys(SALTS)); S.salts[id] = (S.salts[id] || 0) + 1; news.push(`🌊 گوپت‌شاه یک پیمانه ${SALTS[id].name} آورد.`); }
  if (news.length) setTimeout(() => toast(news.join(' ')), 300);
  if (S.attar && M.oldManComes(S.luck, S.day, pet('shahmaran'))) callOldMan();
  else if (S.saga && !S.ended && S.chapter >= 1 && atHome() && !modalOpen && Math.random() < .12) encounter(M.beastFor(Math.random(), 1, 1 + S.chapter, undefined, tamed()), 'نیمه‌شب کسی به در دکان می‌کوبد…');
}

/* ---------- پیر دستورفروش ---------- */
const oldManHere = () => S.oldman && S.oldman.day === S.day;
function callOldMan() {
  const offers = M.oldManOffers(S.luck, S.day, { effects: openEffects(), open: id => id[0] === 'g' && !!R.rare(id) || unlocked(id), mix: hasFeature('mix'), rep: S.rep });
  S.oldman = { day: S.day, offers, sold: [], off: pet('shahmaran') ? .5 : 1, ask: M.makeAsk(M.RIDDLES, Math.random) };
  modal(oldManHtml());
}
const offerPrice = o => Math.max(1, Math.round(o.price * S.oldman.off));
function oldManHtml() {
  const m = S.oldman;
  const cards = m.offers.map((o, i) => `<div class="card">${bottle(o.effects)}<div>${o.effects.map(chip).join('')}<br><small>${usedText(o.used)}</small></div>
    <button class="green" data-act="buyRecipe" data-i="${i}" ${!m.sold.includes(i) && S.gold >= offerPrice(o) ? '' : 'disabled'}>${m.sold.includes(i) ? 'خریدی' : fa(offerPrice(o)) + ' سکه'}</button></div>`).join('');
  return `<div class="fight">${beastPic('oldman')}<div><h2>پیر دستورفروش</h2><p>«هفتاد سال این راه را رفته‌ام، فرزند. دستورهایم آماده است؛ مواد را داشته باشی، از دفترت یک‌جا می‌سازی.»</p>
    ${m.ask ? `<p><b>چیستان برای نصف‌قیمت:</b> ${m.ask.q}</p><div class="row">${m.ask.opts.map((o, i) => `<button data-act="oldRiddle" data-i="${i}">${o}</button>`).join('')}</div>` : `<p>${m.off < 1 ? '«آفرین! همه‌چیز نصف قیمت.»' : '«نشد! بار دیگر که آمدم.»'}</p>`}</div></div>
    <div class="offers">${cards}</div><p><small>ماده‌ی کمیابِ دستورِ طلسم‌شده را هم یک بار رایگان می‌دهد.</small></p><div class="row"><button data-act="close">به سلامت، پدر</button></div>`;
}

/* ---------- رویارویی ---------- */
let fight = null, fightRaf = null, needle = { pos: 0, dir: 1, zone: 40, width: 20, last: 0 };
function encounter(id, intro = '', onEnd) {
  if (modalOpen) return;
  const b = M.BEASTS[id];
  record(id); Sound.play(b.friend ? 'magic' : 'bad');
  if (b.friend) fight = { id, friend: true, intro, onEnd };
  else { fight = M.newFight(id, 4 + (pet('rakhsh') ? 1 : 0)); Object.assign(fight, { intro, onEnd, log: '' }); }
  modal('<div id="fightBox"></div>');
  if (!$('#fightBox')) { fight = null; return; }
  if (!b.friend) newZone();
  drawFight();
  $('#modalBox').onpointerdown = ev => {
    if (!ev.target.closest('[data-f=mace]') || !fight || fight.ask || fight.done) return;
    play1({ mace: needle.pos >= needle.zone - 1 && needle.pos <= needle.zone + needle.width });
  };
  if (!b.friend) { needle.last = performance.now(); fightRaf = requestAnimationFrame(fightTick); }
}
function newZone() { const p = M.BEASTS[fight.id].power; needle.width = 24 - p * 2; needle.zone = 5 + rand(88 - needle.width); }
function fightTick(now) {
  if (!fight || fight.friend) return;
  const p = M.BEASTS[fight.id].power, n = $('#needle');
  needle.pos += needle.dir * Math.min(50, now - needle.last) * (.05 + p * .009); needle.last = now;
  if (needle.pos > 98) { needle.pos = 98; needle.dir = -1; } if (needle.pos < 0) { needle.pos = 0; needle.dir = 1; }
  if (n) { n.style.left = needle.pos + '%'; n.style.opacity = M.BEASTS[fight.id].trick === 'dark' && now % 1400 < 650 ? 0 : 1; }
  fightRaf = requestAnimationFrame(fightTick);
}
const heart = '<svg viewBox="0 0 20 18"><path d="M10 17C2 11 0 7 1 4C3 0 8 0 10 4C12 0 17 0 19 4C20 7 18 11 10 17Z"/></svg>';
const heartRow = (n, max, c) => `<span class="hearts" style="fill:${c}">${heart.repeat(n)}<i>${heart.repeat(Math.max(0, max - n))}</i></span>`;
function drawFight() {
  const f = fight, b = M.BEASTS[f.id], hidden = b.trick === 'blind' && !f.friend;
  const old = $('#fightBox .potionRow'), left = old ? old.scrollLeft : 0;
  const shelf = S.potions.length ? S.potions.map((p, i) => hidden
    ? `<button class="potion" data-act="throwPotion" data-i="${i}">${bottle([])}<span>؟؟؟</span></button>`
    : potionCard(p, i, `data-act="throwPotion" data-i="${i}"`)).join('') : '<p>معجونی در خورجین نداری.</p>';
  const head = `<h2>${b.name} <small class="src">${b.src}</small></h2>`;
  let body;
  if (f.friend) {
    const [w, tier] = b.weak;
    body = `${head}<p>${f.intro ? f.intro + ' ' : ''}${b.lore}</p><p class="cond">معجون «${EFF[w].name}» ${tier > 1 ? `با دست‌کم درجه‌ی ${fa(tier)} ` : ''}بده تا همراهت شود.</p><p>🎁 ${b.gift}</p>`;
  } else {
    const [tn, td] = M.TRICKS[b.trick], known = S.beasts[f.id].n || f.seenWeak;
    body = `${head}<div>او ${heartRow(f.hp, f.max, '#a8181b')}</div><div>تو ${heartRow(f.me, f.meMax, '#2e6b34')}</div>
      <p>${f.log || (f.intro ? f.intro + ' ' : '') + b.lore}</p><p class="cond">⚡ ${tn}: ${td}</p>
      <p>نقطه‌ضعف: <b>${hidden ? '؟ (پنهان)' : EFF[f.weak].name}</b>${known && b.curse ? ` · اگر ببازی: ${M.CURSES[b.curse][0]}` : ''}</p>`;
  }
  const controls = f.friend ? '' : f.ask
    ? `<p><b>${f.ask.q}</b></p><div class="row">${f.ask.opts.map((o, i) => `<button data-act="fightAnswer" data-i="${i}">${o}</button>`).join('')}</div>`
    : `<div id="bar"><div id="zone" style="left:${needle.zone}%;width:${needle.width}%"></div><div id="needle"></div></div>`;
  $('#fightBox').innerHTML = `<div class="fight">${beastPic(f.id)}<div>${body}</div></div>${controls}
    ${f.ask && !f.friend ? '' : `<div class="potionRow">${shelf}</div>`}
    <div class="row">${f.friend || f.ask ? '' : '<button class="red" data-f="mace">🔨 گرز گاوسر (روی بخش طلایی)</button>'}
    <button class="ghost" data-act="flee" ${b.trick === 'cling' ? 'disabled' : ''}>${f.friend ? 'بدرود' : '🏃 گریز (۵ سکه)'}</button></div>`;
  if ($('#fightBox .potionRow')) $('#fightBox .potionRow').scrollLeft = left;
}
/* یک نوبت نبرد و گزارش آن */
function play1(action) {
  const f = fight, b = M.BEASTS[f.id], r = M.act(f, action, S.day);
  if (!r) return;
  const say = [];
  if (r.right === true) say.push('درست گفتی!'); if (r.right === false) say.push(b.trick === 'opposite' ? 'همان وارونه‌اش را کرد!' : 'نادرست!');
  if (r.echo) say.push('همان کار پیشینت را تقلید کرد و بی‌اثر شد!');
  else if (action.potion && !r.weak) say.push('معجون چندان کارگر نبود.'); else if (r.weak) say.push('درست به نقطه‌ضعفش خورد!');
  if (action.mace === false) say.push('گرز به خطا رفت.');
  if (r.trait) say.push(`${R.TRAITS[r.trait].icon} ${R.TRAITS[r.trait].power}.`);
  if (r.dmg) say.push(`${fa(r.dmg)} زخم زدی.`);
  if (r.hurt) say.push(`${b.name} ${fa(r.hurt)} جان گرفت.`);
  if (r.stolen) { const x = eatOne(); if (x) say.push(`${x} را ربود!`); }
  if (b.trick === 'grow' && !f.done) say.push('و بزرگ‌تر شد…');
  f.log = say.join(' '); Sound.play(r.dmg ? 'grind' : 'bad');
  if (f.done) return endFight(f.done);
  newZone(); drawFight();
}
function endFight(result) {
  const f = fight, b = M.BEASTS[f.id]; fight = null; cancelAnimationFrame(fightRaf); closeModal();
  let text;
  if (result === 'win') {
    const gold = 15 + 12 * b.power + f.bonus, first = !S.beasts[f.id].n;
    S.beasts[f.id].n++; S.gold += gold; S.rep += first ? 1 + Math.ceil(b.power / 2) : 1;
    text = `<h2>${b.name} شکست خورد!</h2><p>${f.log}</p><p>غنیمت: <b>${fa(gold)} سکه</b>، ${giveRare(1 + Math.floor(b.power / 3), Math.min(3, Math.ceil(b.power / 2)))}${first ? ` و ${fa(1 + Math.ceil(b.power / 2))} آبرو` : ''}.</p>`;
    Sound.play('magic');
  } else {
    const lost = Math.min(S.gold, 5 + Math.floor(S.gold * .1)); S.gold -= lost;
    text = `<h2>از پا افتادی…</h2><p>${f.log}</p><p>${lost ? `${fa(lost)} سکه از دست رفت. ` : ''}${b.curse ? `<b>${M.CURSES[b.curse][0]}</b> بر تو افتاد: ${M.CURSES[b.curse][1]}` : 'جان به در بردی.'}</p>`;
    if (b.curse) S.curse = { id: b.curse, until: S.day + 2 };
    Sound.play('bad');
  }
  if (f.onEnd) f.onEnd(result);
  modal(`<div class="fight">${beastPic(f.id)}<div>${text}</div></div><div class="row"><button class="green" data-act="close">ادامه</button></div>`);
  refresh();
}
/* بستن پنجره وسط نبرد = گریز */
function cancelFight() {
  if (!fight) return;
  const f = fight; fight = null; cancelAnimationFrame(fightRaf);
  if (!f.friend) S.gold -= Math.min(S.gold, M.BEASTS[f.id].trick === 'cling' ? 20 : 5);
}

/* ---------- طلسم‌خانه و چرخ گردون ---------- */
let charmP = null, charmG = null, charmShow = 60;
const rareOwned = () => Object.keys(S.inv).filter(id => S.inv[id] > 0 && ing(id).rare !== undefined);
const traitTag = g => g.trait ? `${R.TRAITS[g.trait].icon} ${R.TRAITS[g.trait].name}` : R.RARITY[g.rarity];
function charmView() {
  const p = S.potions[charmP], list = rareOwned();
  if (charmG && !S.inv[charmG]) charmG = null;
  const r = p && charmG ? A.enchant(p, charmG, pet('peri') ? 1.2 : 1) : null;
  const text = !r ? 'یک معجون تک‌اثر و یک ماده‌ی کمیاب برگزین. هر جفت، معجونی یکتا می‌سازد؛ ۲٬۰۱۰٬۰۰۰ معجون در انتظار است.'
    : r.error || `${r.potion.effects.map(chip).join('')} · ارزش ${fa(L.potionValue(r.potion.effects))}${ing(charmG).trait ? `<br><small>در نبرد: ${R.TRAITS[ing(charmG).trait].power}</small>` : ''}`;
  const slot = (cls, inner, act) => `<button class="slot ${cls}" ${act || 'disabled'}>${inner}</button>`;
  return `<div class="slab charmSide right" data-keep="cp"><h3>معجون‌ها</h3>${S.potions.map((q, i) => q.effects.length === 1 && !q.effects[0].id.includes('~') ? potionCard(q, i, `data-act="charmPotion" data-i="${i}"`, i === charmP ? 'sel' : '') : '').join('') || '<p>معجون تک‌اثرِ طلسم‌نشده نداری.</p>'}</div>
    <div class="slab charmSide left" data-keep="cg"><h3>ماده‌های کمیاب</h3>${list.slice(0, charmShow).map(id => `<button class="rareRow ${id === charmG ? 'sel' : ''}" data-act="charmRare" data-id="${id}">${icon(id)}<span><b>${ing(id).name}</b><small>${traitTag(ing(id))} · ${fa(S.inv[id])}</small></span></button>`).join('') || '<p>نداری؛ از بازار کمیاب‌ها، دشت‌ها یا موجودات بگیر.</p>'}${list.length > charmShow ? '<button data-act="charmMore">بیشتر</button>' : ''}</div>
    <div class="circle ${r && !r.error ? 'lit' : ''}">${slot('a', p ? bottle(p.effects) : 'معجون', p && `data-act="charmPotion" data-i="${charmP}"`)}${slot('b', charmG ? icon(charmG) : 'ماده', charmG && `data-act="charmRare" data-id="${charmG}"`)}
      <button class="green" data-act="doCharm" ${r && !r.error ? '' : 'disabled'}>طلسم کن</button></div><div class="slab charmNote">${text}</div>`;
}
const WHEEL = [
  ['💰 گنج', () => { const g = 25 + rand(30); S.gold += g; return `${fa(g)} سکه!`; }],
  ['🌿 ارمغان', () => giveRare(2)],
  ['🕸️ نفرین', () => { const c = pick(Object.keys(M.CURSES)); S.curse = { id: c, until: S.day + 1 }; return `${M.CURSES[c][0]} تا فردا: ${M.CURSES[c][1]}`; }],
  ['🧂 نمک', () => { const id = pick(Object.keys(SALTS)); S.salts[id] = (S.salts[id] || 0) + 2; return `دو پیمانه ${SALTS[id].name}`; }],
  ['★ آوازه', () => { S.rep += 2; return 'دو آبرو!'; }],
  ['🧙 مهمان', () => { setTimeout(() => { if (S && !modalOpen && !oldManHere()) callOldMan(); }, 900); return 'صدای عصای پیرمردی می‌آید…'; }],
  ['🕳️ زیان', () => { const g = Math.min(S.gold, 12); S.gold -= g; return `${fa(g)} سکه در چاه افتاد.`; }],
  ['🌈 دگرگونی', () => { const x = eatOne(); return x ? `${x} شد ${giveRare(1, 3, undefined)}!` : `از هیچ، ${giveRare(1, 3, undefined)} پدید آمد!`; }],
];
let wheelTurn = 0, spinning = false;
function wheelView() {
  return `<div class="wheelBox slab"><div class="wheelWrap"><div id="wheel" style="transform:rotate(${wheelTurn}deg)">${WHEEL.map((w, i) => `<span style="transform:rotate(${i * 45}deg) translateY(-128px)">${w[0]}</span>`).join('')}</div><b class="pin">▼</b></div>
    <div><h2>🎡 چرخ گردون</h2><p>روزی یک بار بچرخان؛ گردون گاه گنج می‌دهد، گاه نفرین.</p><button class="green" data-act="spin" ${S.spun === S.day || spinning ? 'disabled' : ''}>${S.spun === S.day ? 'تا فردا ایستاده است' : 'بچرخان!'}</button>
    <h2 style="margin-top:20px">🍷 جام جم</h2><p>در جام بنگر تا گوشه‌ای نادیده از نقشه‌ی کیمیا روشن شود (۱۰ سکه، روزی یک بار).</p><button class="blue" data-act="jam" ${S.jam === S.day || S.gold < 10 ? 'disabled' : ''}>${S.jam === S.day ? 'جام تاریک است' : 'نگریستن در جام'}</button>
    <h2 style="margin-top:20px">${M.MOONS[M.moon(S.day)]} ماه امشب</h2><p>ماده‌های «ماه‌گرد» با هر شب ماه ۴۵ درجه می‌چرخند و در ماه کامل نیرومندترند.</p></div></div>`;
}

/* ---------- گنج‌نامه: موجودات، ۳۰٬۰۰۰ ماده، بیش از دو میلیون معجون ---------- */
const PER = 18;
let tome = 'beasts';
const look = { herbs: { q: '', page: 0, key: null, list: null }, elixirs: { q: '', page: 0, key: null, list: null } };
const big = n => fa(String(n).replace(/\B(?=(\d{3})+$)/g, '٬'));
const plain = s => s.replace(/[‌َُِّ]/g, ' ').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* هر واژه‌ی جست‌وجو باید در یکی از پاره‌های نام باشد؛ null یعنی همه */
function search(tab) {
  const s = look[tab], words = plain(s.q).split(/\s+/).filter(Boolean);
  if (s.key === s.q) return s.list;
  s.key = s.q;
  if (!words.length) return s.list = null;
  const herb = tab === 'herbs', hits = list => list.map(x => words.map(w => plain(x).includes(w)));
  const n = hits(herb ? R.NOUNS.map(x => x[0]) : R.TITLES), a = hits(R.ADJS.map(x => x[0] + ' ' + (x[3] ? R.TRAITS[x[3]].name : '') + (herb ? ' ' + R.RARITY[x[2]] : ''))), o = hits(R.ORIGINS);
  const b = herb ? [words.map(() => false)] : hits(A.BASES.map(x => A.info(x).name)), out = [];
  for (let bi = 0; bi < b.length; bi++) for (let i = 0; i < R.TOTAL; i++) {
    const p = R.split(i);
    if (words.every((_, w) => b[bi][w] || n[p.n][w] || a[p.a][w] || o[p.o][w])) out.push(bi * R.TOTAL + i);
  }
  return s.list = out;
}
function pager(tab, total) {
  const s = look[tab], pages = Math.max(1, Math.ceil(total / PER)); s.page = Math.max(0, Math.min(pages - 1, s.page));
  return `<div class="finder"><input id="find" data-tab="${tab}" value="${s.q.replace(/["<&]/g, '')}" placeholder="${tab === 'herbs' ? 'جست‌وجو: ریشه البرز، شبرنگ، ۱۲۳۴…' : 'جست‌وجو: رستم شفا، قاف، ۱۲۳۴۵۶…'}" enterkeyhint="search"><button data-act="findGo">بگرد</button>${s.q ? '<button class="ghost" data-act="findClear">همه</button>' : ''}
    <button data-act="page" data-d="-1">‹ پیش</button><span>${big(s.page + 1)} از ${big(pages)}</span><button data-act="page" data-d="1">پس ›</button><button class="blue" data-act="page" data-d="rnd">🎲 اتفاقی</button></div>`;
}
const pageItems = (tab, total, list) => Array.from({ length: Math.max(0, Math.min(PER, total - look[tab].page * PER)) }, (_, k) => { const i = look[tab].page * PER + k; return list ? list[i] : i; });
const TOMES = {
  beasts() {
    const ids = Object.keys(M.BEASTS), c = S.curse && S.day < S.curse.until ? M.CURSES[S.curse.id] : null;
    const card = id => {
      const b = M.BEASTS[id], r = S.beasts[id];
      return `<button class="beast ${S.pet === id ? 'sel' : ''} ${r ? '' : 'unknown'}" data-act="beast" data-id="${id}">${beastPic(id)}<b>${r ? b.name : '؟'}</b><small>${!r ? 'ندیده‌ای' : r.tame ? (S.pet === id ? 'همراه تو' : 'رام') : r.n ? `${fa(r.n)} پیروزی` : 'دیده‌ای'}</small></button>`;
    };
    const group = (t, f) => `<h2>${t}</h2><div class="beasts">${ids.filter(f).map(card).join('')}</div>`;
    return `<p>دیده: <b>${fa(Object.keys(S.beasts).length)}</b> از ${fa(ids.length)} · همراه: <b>${S.pet ? M.BEASTS[S.pet].name : 'هیچ'}</b>${S.pet ? ' — ' + M.BEASTS[S.pet].gift : ''}</p>
      ${c ? `<div class="box cond">🕸️ ${c[0]}: ${c[1]} (تا روز ${fa(S.curse.until)}) <button data-act="cure">درمان با معجون شفا یا آرامش</button></div>` : ''}
      <p><small>کنام‌های روی نقشه خانه‌ی موجودات است؛ هرچه دورتر، نیرومندتر. با معجون درست رام می‌شوند یا شکست می‌خورند.</small></p>` +
      group('از شاهنامه', id => M.BEASTS[id].src === 'شاهنامه') + group('از افسانه‌های دیگر', id => M.BEASTS[id].src !== 'شاهنامه');
  },
  herbs() {
    const list = search('herbs'), total = list ? list.length : R.TOTAL, canOrder = !!market();
    return `<p><b>${big(R.TOTAL)}</b> ماده‌ی کمیاب، هر یک با مسیر خودش${list ? ` · یافته: ${big(total)}` : ''}. پیک کاروان هر کدام را با سه برابر قیمت می‌آورد${canOrder ? '' : ' (فقط در آبادی)'}.</p>` + pager('herbs', total) + '<div class="grid">' +
      pageItems('herbs', total, list).map(i => { const id = 'g' + i, g = ing(id), cost = g.price * 3;
        return `<div class="card">${icon(id)}<div><b>${g.name}</b><br><small title="${g.trait ? R.TRAITS[g.trait].desc : ''}">#${big(i + 1)} · ${traitTag(g)} · داری ${fa(S.inv[id] || 0)}</small></div><button data-act="orderRare" data-id="${id}" ${canOrder && S.rep >= g.rep && S.gold >= cost ? '' : 'disabled'}>${S.rep >= g.rep ? fa(cost) : '🔒' + fa(g.rep)}</button></div>`; }).join('') + '</div>' +
      `<p><small>${Object.values(R.TRAITS).map(t => `${t.icon} <b>${t.name}</b>: ${t.desc}`).join(' · ')}</small></p>`;
  },
  elixirs() {
    const list = search('elixirs'), total = list ? list.length : A.TOTAL, have = new Set(S.charms);
    S.recipes.forEach(r => r.effects.forEach(e => have.add(e.id)));
    return `<p><b>${big(A.TOTAL)}</b> معجون طلسم‌شده${list ? ` · یافته: ${big(total)}` : ''} · ساخته‌ای: <b>${big(S.charms.length)}</b>. دستور ناشناخته‌ها را خودت بیاب یا از پیر دستورفروش بخر؛ نام هر معجون خودش سرنخ است.</p>` + pager('elixirs', total) + '<div class="grid">' +
      pageItems('elixirs', total, list).map(i => { const id = A.potionId(i), c = A.info(id);
        return `<div class="card">${bottle([{ id }])}<div><b>${c.name}</b><br><small>#${big(i + 1)} · ارزش ${fa(c.price)}${c.trait ? ' ' + R.TRAITS[c.trait].icon : ''}<br>${have.has(id) ? `✓ ${A.info(c.base).name} + ${ing(c.ing).name}` : 'دستور: ؟ + ؟'}</small></div></div>`; }).join('') + '</div>';
  },
};
function drawMyth() {
  const old = $('#myth .scroll'), top = old && old.dataset.d === tome ? old.scrollTop : 0;
  $('#myth').innerHTML = `<div id="devTabs" class="subTabs">${[['beasts', '🐉 موجودات'], ['herbs', '🌿 ۳۰٬۰۰۰ ماده'], ['elixirs', '🧪 دو میلیون معجون']].map(([id, n]) => `<button data-act="tome" data-id="${id}" class="${tome === id ? 'on' : ''}">${n}</button>`).join('')}</div><div class="scroll panel" data-d="${tome}">${TOMES[tome]()}</div>`;
  $('#myth .scroll').scrollTop = top;
}
function beastHtml(id) {
  const b = M.BEASTS[id], r = S.beasts[id];
  return `<div class="fight">${beastPic(id, 'large')}<div><h2>${b.name} <small class="src">${b.src}</small></h2><p>${b.lore}</p>
    ${b.friend ? `<p>🎁 ${b.gift}</p>` : `<p class="cond">⚡ ${M.TRICKS[b.trick].join(': ')}</p><p>نقطه‌ضعف: ${r.n && b.trick !== 'shift' ? EFF[b.weak[0]].name : r.n ? 'دگرگون‌شونده' : '؟'} · توان ${'★'.repeat(b.power)}</p>`}
    <p><small>زیستگاه: ${W.BIOMES[b.land].name}</small></p></div></div>
    <div class="row">${r.tame ? `<button class="green" data-act="setPet" data-id="${id}">${S.pet === id ? 'مرخص کردن' : 'همراه من شو'}</button>` : ''}<button data-act="close">بستن</button></div>`;
}

/* دکّه‌ی کمیاب‌ها: هر روز و هر آبادی چیز دیگری */
function rareStall() {
  const [x, y] = S.pos;
  return Array.from({ length: 9 }, (_, i) => R.choose(luck(S.day, x, y, i, 1), luck(S.day, x, y, i, 2), luck(S.day, x, y, i, 3), Math.min(3, M.maxRarity(S.rep) + (i > 6 ? 1 : 0)), i % 2 ? landHere() : undefined));
}
const stallHtml = () => `<h2>🌟 دکّه‌ی کمیاب‌ها <small>(هر روز تازه)</small></h2><div class="grid">` + [...new Set(rareStall())].map(id => {
  const g = ing(id), ok = S.rep >= g.rep;
  return `<div class="card">${icon(id)}<div><b>${g.name}</b><br><small>${traitTag(g)} · داری ${fa(S.inv[id] || 0)}</small></div><button data-act="buyRare" data-id="${id}" ${ok && S.gold >= buyPrice(id) ? '' : 'disabled'}>${ok ? fa(buyPrice(id)) + ' سکه' : '🔒 ' + fa(g.rep)}</button></div>`;
}).join('') + '</div>';

const setQuery = () => { const el = $('#find'); if (!el) return; const s = look[el.dataset.tab], num = plain(el.value).trim();
  if (/^\d+$/.test(num)) { s.q = ''; s.page = Math.floor((Math.max(1, +num) - 1) / PER); } else { s.q = el.value.trim(); s.page = 0; } refresh(); };
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'find') { ev.target.blur(); setQuery(); } });

Object.assign(ACTIONS, {
  oldman: () => { if (oldManHere()) modal(oldManHtml()); },
  oldRiddle: d => { const m = S.oldman; if (!m || !m.ask) return; if (+d.i === m.ask.ok) { m.off *= .5; Sound.play('coin'); } else Sound.play('bad'); m.ask = null; $('#modalBox').innerHTML = oldManHtml(); refresh(); },
  buyRecipe: d => {
    const m = S.oldman, i = +d.i, o = m.offers[i], cost = offerPrice(o);
    if (m.sold.includes(i) || S.gold < cost) return;
    S.gold -= cost; m.sold.push(i); S.recipes.push({ effects: o.effects.map(e => ({ ...e })), used: { ...o.used } });
    Object.keys(o.used).filter(k => R.rare(k)).forEach(k => give(k));
    Sound.play('coin'); toast('دستور در دفتر نشست؛ از بخش «دفتر» بسازش.'); $('#modalBox').innerHTML = oldManHtml(); refresh();
  },
  fightAnswer: d => { if (fight) play1({ answer: +d.i }); },
  throwPotion: d => {
    if (!fight) return;
    const i = +d.i, p = S.potions[i];
    if (fight.friend) {
      const id = fight.id, b = M.BEASTS[id];
      if (!M.pleases(id, p)) { Sound.play('bad'); return toast(`${b.name} سر برگرداند؛ این را نمی‌خواهد.`); }
      const end = fight.onEnd; S.potions.splice(i, 1); S.beasts[id].tame = 1; S.pet = S.pet || id; S.rep += 2; fight = null; closeModal(); if (end) end('win');
      Sound.play('magic'); modal(`<div class="fight">${beastPic(id)}<div><h2>${b.name} رام تو شد!</h2><p>🎁 ${b.gift}</p><p>${S.pet === id ? 'از اکنون همراه توست.' : 'هر زمان خواستی از «افسانه‌ها» همراهش کن.'}</p></div></div><div class="row"><button class="green" data-act="close">خوش آمدی</button></div>`);
      return refresh();
    }
    if (fight.ask) return;
    S.potions.splice(i, 1); play1({ potion: p });
  },
  flee: () => { const f = fight; closeModal(); if (f && !f.friend) toast('گریختی!'); refresh(); },
  charmPotion: d => { charmP = +d.i === charmP ? null : +d.i; refresh(); },
  charmRare: d => { charmG = d.id === charmG ? null : d.id; refresh(); },
  charmMore: () => { charmShow += 60; refresh(); },
  doCharm: () => {
    const p = S.potions[charmP]; if (!p || !charmG || !S.inv[charmG]) return;
    const r = A.enchant(p, charmG, pet('peri') ? 1.2 : 1); if (r.error) return toast(r.error);
    S.inv[charmG]--; S.potions[charmP] = r.potion; charmP = null; Sound.play('magic');
    toast(`🔮 ${potionName(r.potion)} پدید آمد`); discover(r.potion); refresh();
  },
  spin: () => {
    if (S.spun === S.day || spinning) return;
    S.spun = S.day; spinning = true; const i = rand(WHEEL.length), game = S;
    wheelTurn += 1440 + ((360 - i * 45 - wheelTurn % 360) + 360) % 360;
    $('#wheel').style.transform = `rotate(${wheelTurn}deg)`; Sound.play('fire'); save();
    setTimeout(() => { spinning = false; if (S !== game) return; const msg = WHEEL[i][1](); refresh(); toast(`${WHEEL[i][0]} — ${msg}`); Sound.play(i === 2 || i === 6 ? 'bad' : 'magic'); }, 2100);
  },
  jam: () => {
    if (S.jam === S.day || S.gold < 10) return;
    const ctx = mapCtx(), dark = e => !S.seen.some(([x, y, r]) => Math.hypot(e.x - x, e.y - y) < r);
    const far = 16, all = L.features(ctx, 0, 0, far, far).effects.filter(dark).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
    if (!all.length) return toast('جام چیز تازه‌ای نشان نداد.');
    const e = all[rand(Math.min(4, all.length))];
    S.gold -= 10; S.jam = S.day; S.seen.push([+e.x.toFixed(2), +e.y.toFixed(2), 2]);
    toast(`🍷 جام نشانی را در ${[Math.abs(e.y) > 1.5 ? (e.y < 0 ? 'شمال' : 'جنوب') : '', Math.abs(e.x) > 1.5 ? (e.x < 0 ? 'غرب' : 'شرق') : ''].filter(Boolean).join(' ')} نقشه روشن کرد.`); Sound.play('magic'); refresh();
  },
  tome: d => { tome = d.id; refresh(); },
  beast: d => S.beasts[d.id] ? modal(beastHtml(d.id)) : toast('هنوز این موجود را ندیده‌ای.'),
  setPet: d => { S.pet = S.pet === d.id ? null : d.id; closeModal(); Sound.play('magic'); refresh(); },
  cure: () => {
    const i = S.potions.findIndex(p => p.effects.some(e => A.rootsOf(e.id).some(r => r === 'heal' || r === 'calm')));
    if (i < 0) return toast('معجون شفا یا آرامش نداری.');
    const [p] = S.potions.splice(i, 1); S.curse = null; Sound.play('magic'); toast(`${potionName(p)} نفرین را شست.`); refresh();
  },
  findGo: setQuery, findClear: () => { Object.assign(look[tome], { q: '', page: 0 }); refresh(); },
  page: d => { const s = look[tome], total = s.list ? s.list.length : tome === 'herbs' ? R.TOTAL : A.TOTAL; s.page = d.d === 'rnd' ? rand(Math.ceil(total / PER)) : s.page + +d.d; Sound.play('tap'); refresh(); $('#myth .scroll').scrollTop = 0; },
  buyRare: d => { const g = ing(d.id), cost = buyPrice(d.id); if (S.gold < cost || S.rep < g.rep) return; S.gold -= cost; glutBump(d.id, -1); give(d.id); Sound.play('coin'); refresh(); },
  orderRare: d => { const g = ing(d.id), cost = g.price * 3; if (S.gold < cost || S.rep < g.rep || !market()) return; S.gold -= cost; give(d.id); Sound.play('coin'); toast(`🐫 پیک کاروان ${g.name} را رساند.`); refresh(); },
});
