/* زندگی: احضار، ساخت شخصیت، صفحه‌ی زندگی، راه و همه‌ی کارهای آزاد */
'use strict';
const life = () => S.life;
const esc = s => String(s).replace(/[<>&"'`]/g, '').slice(0, 160);
const F = id => LD.FOOD[id], lifeKey = () => W.key(...S.pos);
const inLifeTown = () => V.isTown(S.seed, ...S.pos);
const spot = () => V.place(S.seed, ...S.pos);
const clockText = m => fa(`${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`);
const spanText = m => m < 60 ? `${fa(Math.round(m))} دقیقه` : `${fa(Math.floor(m / 60))} ساعت${m % 60 >= 5 ? ` و ${fa(Math.round(m % 60))} دقیقه` : ''}`;
const skyNow = () => LD.WEATHER[V.weather(S.seed, S.day, ...S.pos)];
const landName = () => inLifeTown() ? V.townName(S, lifeKey()) : spot() ? spot().name : W.BIOMES[here().biome].name;
/* روایت: هر چه رخ می‌دهد در دفتر زندگی می‌نشیند */
function say(text, kind = '') { if (!text) return; const l = life(); l.log.push([S.day, l.min, fa(text), kind]); if (l.log.length > 70) l.log.splice(0, l.log.length - 70); }
/* گذر زمان از یک راه، تا تجارت و شعبه‌ها هم جلو بروند */
function spend(min, opt = {}) {
  const out = V.pass(S, min, { shelter: inLifeTown(), ...opt, onDay: () => { S.day++; S.served = {}; S.plants = homePlants(); bizDay(1); mythDay(); } });
  out.filter(Boolean).forEach(x => say(x, 'note')); return out;
}
/* کار کارگاه هم وقت می‌برد؛ راست یعنی زندگی همان‌جا تمام شد */
function passTime(min) { spend(min, { rest: true }); if (!life().dead) return false; gameOver(); return true; }
const pop = html => { if (modalOpen) { dressBox(html); $('#modalBox').innerHTML = html; } else modal(html); };
const okRow = (label = 'باشد') => `<div class="row"><button class="green" data-act="close">${label}</button></div>`;
const bar = (label, v, color, tip = '') => `<div class="lb"><span>${label}</span><i><b style="width:${Math.round(v)}%;background:${color}"></b></i><em>${tip || fa(Math.round(v))}</em></div>`;
const btn = (label, act, data = {}, cls = '', off = false) => `<button type="button" class="${cls}" data-act="${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${v}"`).join(' ')} ${off ? 'disabled' : ''}>${label}</button>`;
const subs = (list, cur, act) => `<div class="subTabs">${list.map(([id, n]) => btn(n, act, { id }, id === cur ? 'on' : '')).join('')}`;
/* پس از هر کار: مرگ سخت، افتادن و تازه‌سازی */
function after() {
  if (life().dead) return gameOver();
  refresh();
}
function gameOver() {
  const l = life(), d = V.date(S.day), slain = Object.values(l.slain).reduce((a, b) => a + b, 0);
  clearModals(); modal(`<h2>پایان راه</h2><p>${l.c.first || 'مسافر'}، ${fa(S.day)} روز در این جهان زیست؛ تا سال ${fa(d.year)}. ${fa(slain)} شکار، ${fa(l.book.length)} دستور، ${fa(l.shops.length)} شعبه و نامی که شاید کسی به یاد بیاورد.</p><p>جهان بی‌تو ادامه می‌یابد.</p><div class="row">${btn('زندگی تازه', 'newGame', {}, 'green')}${btn('منو', 'menu')}</div>`);
  try { localStorage.removeItem(KEY); localStorage.removeItem('simorgh-life'); } catch (e) { /* */ } S = null; go('menu');
}

/* ---------- احضار و ساخت شخصیت ---------- */
const SUMMON = [
  ['صدای قاشقی که به لبه‌ی کاسه می‌خورد. یک بار. دو بار.', 'بوی نان سوخته و باران با هم. چشم باز می‌کنی و زیر پایت آسمان است.', 'پایت روی سنگی گرد نشسته که کسی نقشه‌ی همه‌ی راه‌ها را رویش کنده. هیچ‌کدام از راه‌ها به خانه نمی‌رسد.'],
  ['سه قامت در برابرت ایستاده‌اند با رداهایی از ستاره. چهره ندارند، اما می‌دانی که نگاهت می‌کنند.', 'آن که ملاقه به دست دارد می‌گوید: «گرسنه‌ای؟» و پیش از پاسخ تو می‌خندد. «همه همین‌طور می‌آیند.»', 'صدایش مثل کسی است که سال‌ها پیش برایت غذا گرم می‌کرد.'],
  ['نگهبان ساعت‌شنی آهسته می‌گوید: «سفره‌ی این جهان پاره شده. نه با شمشیر. مردم دیگر کنار هم نمی‌نشینند.»', '«قهرمان نمی‌خواهیم. قهرمان‌ها غذا را می‌سوزانند.» این را نگهبان فانوس می‌گوید.', '«کسی را می‌خواستیم که زندگی کند. همین. تا سفره دوباره پهن شود، یا نشود. انتخابش با توست.»'],
  ['«آن پایین زمان می‌گذرد، چه بخوابی چه بیدار باشی. مردمش یادشان می‌ماند با آن‌ها چه کرده‌ای. گرسنگی‌اش واقعی است.»', 'ساعت‌شنی را وارونه می‌کند. دانه‌ها بالا می‌روند.', '«پیش از رفتن، بگو چه کسی را بفرستیم. هیچ‌چیز را به جایت انتخاب نمی‌کنیم.»'],
];
const LOOKS = ['موی بافته و نگاه آرام', 'زخم کهنه‌ای بر ابرو', 'دست‌های بزرگ و لبخند کج', 'موی نقره‌ای و قدم‌های بی‌صدا'];
const giftMax = () => life().c.weak === 'none' ? 2 : 3;
function drawSummon() {
  const l = life(), c = l.c, n = l.scene, opt = (k, list) => `<div class="opts">${list.map(([v, label, d]) => btn(`${label}${d ? `<small>${d}</small>` : ''}`, 'lc', { k, v }, String(c[k]) === String(v) ? 'on' : '')).join('')}</div>`;
  const nav = (ok = true, next = 'ادامه') => `<div class="row">${n ? btn('بازگشت', 'lscene', { n: -1 }, 'ghost') : ''}${btn(next, 'lscene', { n: 1 }, 'green', !ok)}</div>`;
  let body;
  if (n < 4) body = `<div class="tale">${SUMMON[n].map(p => `<p>${p}</p>`).join('')}</div>${nav(true, ['چه کسی آنجاست؟', '«من کجا هستم؟»', '«و اگر نخواهم؟»', '«بنویس.»'][n])}`;
  else if (n === 4) body = `<h2>نگهبان ساعت: «نامت؟»</h2><div class="form"><label>نام<input data-bind="first" maxlength="16" value="${c.first}" placeholder="هر نامی که دوست داری"></label><label>نام خانوادگی<input data-bind="last" maxlength="18" value="${c.last}" placeholder="اگر داری"></label>
    <label>سن <b id="v_age">${fa(c.age)}</b><input type="range" data-bind="age" min="15" max="75" value="${c.age}"></label></div>${opt('sex', [['زن', 'زن'], ['مرد', 'مرد'], ['نمی‌گویم', 'نمی‌گویم']])}<h2>از کدام نژادی؟</h2>${opt('race', Object.values(LD.RACES).map(r => [r.id, r.name, r.desc]))}${nav(!!c.first.trim())}`;
  else if (n === 5) body = `<h2>نگهبان فانوس نور را بالا می‌آورد: «بگذار ببینمت.»</h2><div class="form"><label>قد <b id="v_height">${fa(c.height)}</b><input type="range" data-bind="height" min="120" max="215" value="${c.height}"></label><label>وزن <b id="v_weight">${fa(c.weight)}</b><input type="range" data-bind="weight" min="35" max="140" value="${c.weight}"></label>
    <label class="wide">ظاهرت را با کلام خودت بگو<input data-bind="look" maxlength="60" value="${c.look}" placeholder="مثلاً ${LOOKS[n % 4]}"></label></div>${opt('look', LOOKS.map(x => [x, x]))}<h2>زادگاهت؟</h2>${opt('land', LD.LANDS.map(x => [x, x]))}${nav()}`;
  else if (n === 6) body = `<h2>نگهبان ملاقه: «پیش از این چه می‌کردی؟»</h2>${opt('past', Object.values(LD.PASTS).map(p => [p.id, p.name, `${LD.SKILLS[p.skill].name}؛ ${p.desc}`]))}<h2>چه خویی داری؟</h2>${opt('trait', LD.TRAITS.map(x => [x, x]))}
    <h2>و ضعفت؟ <small>هر ضعف، جای یک مهارت ویژه‌ی دیگر باز می‌کند</small></h2>${opt('weak', Object.values(LD.WEAK).map(w => [w.id, w.name, w.desc]))}${nav()}`;
  else if (n === 7) body = `<h2>«${fa(giftMax())} هدیه بردار. سنگین‌اند، بیشتر نمی‌شود.»</h2><div class="opts gifts">${Object.values(LD.GIFTS).map(g => btn(`<span>${g.icon}</span>${g.name}<small>${g.desc}. ${g.up}.</small>`, 'lgift', { id: g.id }, c.gifts.includes(g.id) ? 'on' : '')).join('')}</div>${nav(c.gifts.length > 0)}`;
  else if (n === 8) body = `<h2>«چه می‌خواهی؟ امروز، و آخر راه.»</h2><p>هدف کوتاه</p>${opt('short', LD.GOALS.map(x => [x, x]))}<p>هدف بلند</p>${opt('long', LD.GOALS.map(x => [x, x]))}<p><small>این‌ها فقط یادداشت‌اند؛ هر وقت خواستی راهت را عوض کن.</small></p>${nav()}`;
  else body = `<h2>«پس این تویی.»</h2><p><b>${c.first} ${c.last}</b>، ${fa(c.age)} ساله، ${c.sex}، ${LD.RACES[c.race].name} از ${c.land}. قد ${fa(c.height)}، وزن ${fa(c.weight)}${c.look ? '؛ ' + c.look : ''}. ${c.trait}. پیش‌تر ${LD.PASTS[c.past].name}${c.weak === 'none' ? '' : '، ' + LD.WEAK[c.weak].name}.</p>
    <p>هدیه‌ها: ${c.gifts.map(g => LD.GIFTS[g].icon + ' ' + LD.GIFTS[g].name).join('، ')}</p><p>می‌خواهد: ${c.short}؛ و روزی، ${c.long}.</p>
    <div class="opts">${btn('بخشنده<small>اگر از پا بیفتی، با بهایی سنگین به هوش می‌آیی</small>', 'lhard', { v: 0 }, l.hard ? '' : 'on')}${btn('بی‌بازگشت<small>مرگ، پایان همین زندگی است</small>', 'lhard', { v: 1 }, l.hard ? 'on' : '')}</div>${heirloom() ? `<div class="opts">${btn('میراث زندگی پیشین<small>عطارخانه، معجون‌ها، نسخه‌ها و یاران «داستان» و «جهان باز» با تو می‌آیند</small>', 'lheir', { v: 1 }, l.heir ? 'on' : '')}${btn('دست خالی<small>همه‌چیز از نو</small>', 'lheir', { v: '' }, l.heir ? '' : 'on')}</div>` : ''}
    <div class="row">${btn('بازگشت و تغییر', 'lscene', { n: -1 }, 'ghost')}${btn('چشم‌هایت را ببند', 'lborn', {}, 'green')}</div>`;
  $('#lLive').innerHTML = `<div class="summon"><div class="sumBox ${n < 4 ? 'low' : ''}">${body}</div>${btn('منو', 'menu', {}, 'ghost exit')}</div>`;
}
function born() {
  const l = life(); V.begin(S); if (l.heir) inherit(heirloom());
  say('سنگ زیر پایت خالی می‌شود. لحظه‌ای هیچ. بعد بوی کاه و دود هیزم.');
  say(`کنار دروازه‌ی کاریز چشم باز می‌کنی. مرغی با بدگمانی نگاهت می‌کند. در جیبت ${S.gold} سکه است و در خورجینت دو نان، سه جرعه آب و کمی نمک.`);
  say('هیچ‌کس منتظرت نیست، هیچ راهی هم نشانت نمی‌دهند. هر کاری که به ذهنت می‌رسد بنویس، یا از پیشنهادها کمک بگیر.', 'hint');
  if (S.attar) say('در کیفت کلیدی هست که به هیچ دری در آن جهان نمی‌خورد. اینجا، شاید.', 'up');
  Sound.play('magic'); go('lLive');
}

/* ---------- صفحه‌ی زندگی ---------- */
function backdrop() {
  const l = life(), p = spot(), t = inLifeTown(), night = !V.daylight(l.min);
  if (l.depth && p && ['cave', 'dungeon'].includes(p.id)) return '<div class="shot" style="background-image:url(img/life/dungeon.jpg)"></div>';
  if (t) return `<div class="shot ${night ? 'dark' : ''}" style="background-image:url(img/life/town.jpg)"></div>`;
  if (l.fire > 0 && night) return '<div class="shot" style="background-image:url(img/life/camp.jpg)"></div>';
  const kind = p ? { magic: 'magic', cave: 'hills', river: 'lake', lake: 'lake', dungeon: 'forest', dragon: 'dragon', forbidden: 'forbidden' }[p.id] : here().biome;
  return LIFE_ART.scene(kind, l.min, V.weather(S.seed, S.day, ...S.pos), 1 + Math.abs(S.pos[0] * 31 + S.pos[1] * 17) % 500);
}
const vital = (g, label, v, bad, tip) => `<div class="vital ${bad ? 'low' : ''}" title="${label}">${gl(g)}<span>${label}</span><i><b style="width:${Math.max(3, Math.min(100, Math.round(v)))}%"></b></i>${tip ? `<em>${tip}</em>` : ''}</div>`;
function statusPanel() {
  const l = life(), n = l.need, w = V.weight(l), cap = V.capacity(l), row = (g, t) => `<li>${gl(g)}${t}</li>`;
  return `<aside class="lStat"><h2>${l.c.first}<small>${LD.RACES[l.c.race].name}</small></h2>
    <div class="vital main ${n.hp < 35 ? 'low' : ''}">${gl('heart')}<i><b style="width:${n.hp}%"></b></i><em>${fa(Math.round(n.hp))}</em></div>
    ${vital('bowl', 'سیری', 100 - n.hunger, n.hunger > 75)}${vital('drop', 'آب تن', 100 - n.thirst, n.thirst > 75)}${vital('moon', 'خواب', 100 - n.sleep, n.sleep > 75)}${vital('path', 'توان', 100 - n.fatigue, n.fatigue > 80)}${vital('soap', 'پاکیزگی', n.clean, n.clean < 25)}${vital('spark', 'نیرو', n.mana, n.mana < 15)}
    ${vital('heat', 'گرمای تن', (n.temp - 32) * 11, n.temp < 35.5 || n.temp > 38.5, fa(n.temp.toFixed(1)) + '°')}${vital('weight', 'بار', w / cap * 100, w > cap, fa((w / 1000).toFixed(1)) + 'ک')}
    <ul>${l.ill ? row('heat', l.ill.name) : ''}${l.buff ? row('spark', l.buff.name) : ''}${l.fire > 0 ? row('fire', 'آتش ' + spanText(l.fire)) : ''}${row('drop', `${fa(V.have(l, 'water'))} جرعه آب`)}${row('bowl', `${fa(l.dishes.reduce((s, d) => s + d.n, 0))} پرس غذا`)}${S.potions.length ? row('flask', `${fa(S.potions.length)} معجون`) : ''}
    ${Object.entries(l.pals).filter(([, p]) => p.joined).map(([id, p]) => row('lair', `${LD.PALS[id].name}${p.away ? ' (رفته)' : p.hunger > 75 ? ' (گرسنه)' : ''}`)).join('')}${l.party.length ? row('people', l.party.map(p => p.name.split(' ')[0]).join('، ')) : ''}${l.quests.length ? row('note', `${fa(l.quests.length)} قول داده‌ای`) : ''}</ul></aside>`;
}
/* پیشنهاد فقط برای الهام است؛ هر جمله‌ی دیگری هم پذیرفته می‌شود */
function ideas() {
  const l = life(), p = spot(), t = inLifeTown(), b = here().biome, list = [], add = (label, d, more = {}) => list.push([label, d, more]);
  if (l.depth) { add('پیش‌تر برو', 'delve'); add('همین‌جا را بگرد', 'search'); if (l.tools.pick) add('با کلنگ بکن', 'mine'); add('برگرد بیرون', 'leave'); return list; }
  if (l.need.hunger > 45 && (l.dishes.length || l.pack.some(x => F(x.id).fill > 5))) add('چیزی بخور', 'eat');
  if (l.need.thirst > 40 && V.have(l, 'water')) add('آب بنوش', 'drink');
  if (here().site === 'lair' && !lairQuiet(here())) add('به کنام برو', 'lair'); if (here().site === 'ruin' && !S.looted[lifeKey()]) add('ویرانه را بگرد', 'ruin');
  add('به اطراف نگاه کن', 'look');
  if (t) { add('با کسی گپ بزن', 'talk', { topic: 'greet' }); add('چند ساعت کار کن', 'work'); add('آواز بخوان', 'perform'); add('آب بردار', 'water'); if (S.attar && l.min > 400 && l.min < 1200) add('سراغ مشتری‌های عطاری برو', 'shop'); }
  else {
    add('خوراکی پیدا کن', 'forage'); if (S.attar) add('گیاه بچین', 'herbs'); add('شکار کن', 'hunt'); add('هیزم جمع کن', 'wood');
    if (l.fire <= 0 && V.have(l, 'wood')) add('آتش روشن کن', 'fire');
    if (p && ['river', 'lake'].includes(p.id) || b === 'marsh') { add('آب بردار', 'water'); if (l.tools.rod) add('ماهی بگیر', 'fish'); add('تن بشوی', 'wash'); }
    if (p && p.danger >= 2) add(`وارد ${p.name} شو`, 'enter');
  }
  add(l.need.sleep > 55 || !V.daylight(l.min) ? 'بخواب' : 'کمی استراحت کن', l.need.sleep > 55 || !V.daylight(l.min) ? 'sleep' : 'rest');
  for (const [id, q] of Object.entries(l.pals)) if (q.joined && !q.away) { add(`با ${LD.PALS[id].name} حرف بزن`, 'pal', { pal: id }); break; }
  return list.slice(0, 9);
}
const IDEA_GL = { look: 'eye', talk: 'people', work: 'craft', perform: 'music', water: 'drop', shop: 'mortar', forage: 'basket', herbs: 'herb', hunt: 'hunt', wood: 'forest', fire: 'fire', fish: 'river', wash: 'soap', enter: 'cave', sleep: 'moon', rest: 'bed', pal: 'lair', eat: 'bowl', drink: 'drop', delve: 'path', search: 'eye', mine: 'craft', leave: 'back', lair: 'lair', ruin: 'ruin' };
function drawLive() {
  const l = life(); $('#stage').classList.toggle('making', !l.made);
  if (!l.made) return drawSummon();
  const w = skyNow(), t = inLifeTown() ? V.town(S, lifeKey()) : null, draft = $('#lSay') ? $('#lSay').value : '';
  $('#lLive').innerHTML = `${backdrop()}${statusPanel()}<div class="lMain"><div class="lWhere"><b>${landName()}</b><span>${w.name}${t && t.event ? `، ${t.event[0]}` : ''}${l.depth ? `، ژرفای ${fa(l.depth)}` : ''}</span></div>
    <div class="lLog paper" id="lLog">${l.log.map(([d, m, x, k], i) => `${!i || l.log[i - 1][0] !== d || Math.abs(m - l.log[i - 1][1]) > 20 ? `<h6>روز ${fa(d)}، ${clockText(m)}</h6>` : ''}<p class="${k}">${x}</p>`).join('')}</div>
    <div class="ideas">${ideas().map(([label, d, more]) => btn((IDEA_GL[d] ? gl(IDEA_GL[d]) : '') + label, 'lido', { do: d, ...more })).join('')}</div>
    <form class="lAsk" id="lForm"><input id="lSay" maxlength="140" autocomplete="off" placeholder="چه می‌کنی؟ هر چه به ذهنت می‌رسد بنویس"><button class="green" type="submit">بکن</button></form></div>`;
  $('#lSay').value = draft; const g = $('#lLog'); g.scrollTop = g.scrollHeight;
}

/* ---------- کارها ---------- */
const palFar = id => { const p = life().pals[id]; return !p || !p.joined || p.away; };
const bagDish = () => life().dishes[0];
const skillUp = (k, xp) => say(V.learn(life(), k, xp), 'up');
const wearSay = (id, n) => say(V.wear(life(), id, n), 'bad');
const landOf = () => { const p = spot(); return p ? p.land : here().biome; };
function dropDish(d, n = 1) { const l = life(); d.n -= n; if (d.n <= 0) l.dishes = l.dishes.filter(x => x !== d); }
/* جست‌وجوی نزدیک‌ترین جا با یک شرط */
function nearest(ok, max = 9) { const [x, y] = S.pos; let best = null; for (let dx = -max; dx <= max; dx++) for (let dy = -max; dy <= max; dy++) { const d = Math.abs(dx) + Math.abs(dy); if (d && (!best || d < best[2]) && ok(x + dx, y + dy)) best = [x + dx, y + dy, d]; } return best; }

const DO = {
  look() {
    const l = life(), p = spot(), t = inLifeTown(), b = here().biome, k = lifeKey(); spend(8);
    if (t) { const f = V.folk(S, k).filter(x => !x.away), x = pick(f), T1 = V.town(S, k); say(`${T1.name}. ${T1.event ? T1.event[2] + '. ' : ''}${x.name} را می‌بینی، ${x.job.name}؛ ${V.whereIs(S, x)}${x.now ? `، ${x.now === 'بیمار' ? 'رنگ‌پریده' : x.now === 'عاشق' ? 'با لبخندی بی‌دلیل' : x.now === 'بدهکار' ? 'با چشمی نگران به راه' : 'خوش‌پوش‌تر از همیشه'}` : ''}. ${LD.SKY[V.weather(S.seed, S.day, ...S.pos)]}`); return; }
    say(`${p ? p.line : pick(LD.SENSE[b])} ${LD.SKY[V.weather(S.seed, S.day, ...S.pos)]}`);
    const q = nearest((x, y) => V.place(S.seed, x, y) && !S.visited[W.key(x, y)], 4), hint = { river: 'صدای آب', lake: 'بوی خزه و نم', cave: 'بادی سرد', magic: 'نوری که مال خورشید نیست', dungeon: 'بوی مشعل خاموش', dragon: 'بوی فلفل و کهربا', forbidden: 'سکوتی که پرنده ندارد', castle: 'صدای شیپور' };
    if (q) say(`از سمت ${direction(q[0] - S.pos[0], q[1] - S.pos[1])} ${hint[V.place(S.seed, q[0], q[1]).id]} می‌آید.`, 'hint');
  },
  rest(c) { const h = Math.min(8, c.n || 1); say(`می‌نشینی و به صدای دور و بر گوش می‌دهی.`); spend(h * 60, { rest: true }); },
  sleep(c) {
    const l = life(), h = Math.max(1, Math.min(11, Math.round(c.n || l.need.sleep / 12.5 + 1))), key = lifeKey();
    if (l.depth) return say('اینجا؟ دیوارها نفس می‌کشند. اول بیرون برو.', 'bad');
    if (inLifeTown()) {
      const own = l.shops.some(s => s.key === key && s.type !== 'farm') || S.biz.inns[key], cost = own ? 0 : Math.round(3 * V.town(S, key).rich);
      if (S.gold >= cost) { S.gold -= cost; spend(h * 60, { sleep: true, shelter: true }); say(own ? 'در اتاق پشت مغازه‌ی خودت بیدار می‌شوی؛ بوی چوب و پول خرد.' : `روی تشک کاه مسافرخانه بیدار می‌شوی. ${cost} سکه برای یک شبِ بی‌کابوس.`); }
      else { spend(h * 60, { sleep: true, shelter: false }); say('پولت به اتاق نرسید. کنار دیوار آسیاب خوابیدی و گربه‌ای نیمی از گرما را برد.'); }
      return;
    }
    const risk = V.nightRisk(S) * h / 8, hit = Math.random() < risk, part = hit ? Math.ceil(h * (.3 + Math.random() * .5)) : h;
    spend(part * 60, { sleep: true, shelter: !!l.tools.tent }); if (l.tools.tent) wearSay('tent');
    if (life().dead) return;
    if (!hit) return say(`${l.tools.tent ? 'نور از درز چادر روی صورتت می‌افتد.' : 'شبنم روی مژه‌هایت نشسته.'} ${spanText(h * 60)} خوابیدی و شب با تو کاری نداشت.`);
    if (Math.random() < .3 && S.gold > 5) { const g = Math.min(40, Math.ceil(S.gold * .15)); S.gold -= g; return say(`صدای خش‌خش. می‌پری. سایه‌ای میان بوته‌ها می‌دود و ${g} سکه‌ات با او.`, 'bad'); }
    say('چیزی آن سوی خواب نفس می‌کشد. چشم باز می‌کنی.', 'bad'); meetBeast(null, 'در تاریکی دو نقطه‌ی روشن می‌بینی.');
  },
  fire(c) {
    const l = life(), pal = !palFar('akhgar');
    if (inLifeTown()) return say('میان آبادی؟ نگهبان ابرو بالا می‌اندازد. اجاق مسافرخانه برای همین است.');
    if (!V.take(l, 'wood', 1)) return say('هیزم نداری. اول چوب جمع کن.', 'bad');
    if (!pal && !l.tools.flint) { if (l.need.mana < 6) { V.add(l, 'wood', 1, S.day); return say('آتش‌زنه نداری و نیرویت هم ته کشیده.', 'bad'); } l.need.mana -= 6; }
    const wet = skyNow().wet && !pal && Math.random() < .35; spend(wet ? 25 : 8); if (!pal) wearSay('flint');
    if (wet) return say('هیزم خیس است. دود، دود، و هیچ. چوب حرام شد.', 'bad');
    const extra = Math.min(2, V.have(l, 'wood')); if (extra) V.take(l, 'wood', extra);
    l.fire += 150 * (1 + extra); say(pal ? 'اخگرک سرفه‌ای می‌کند و شعله قد می‌کشد. «این شد آتش.»' : 'جرقه، بعد دود باریک، بعد شعله‌ای به اندازه‌ی یک کف دست. دست‌هایت را نزدیک می‌بری.'); skillUp('survive', 3); meetPal('fire');
  },
  camp() { const l = life(); if (inLifeTown()) return say('اینجا آبادی است؛ مسافرخانه چند قدم آن‌طرف‌تر است.'); spend(20); say(l.tools.tent ? 'چادر را برپا می‌کنی، میخ آخر کج می‌رود، مثل همیشه.' : 'زیر تخته‌سنگی جا صاف می‌کنی.'); if (l.fire <= 0 && V.have(l, 'wood')) DO.fire({}); skillUp('survive', 4); },
  wood() { const l = life(), b = here().biome, n = (b === 'forest' || b === 'orchard' ? 4 : b === 'desert' ? 1 : 2) + rand(2); if (inLifeTown()) return say('هیزم اینجا صاحب دارد. از بازار بخر.'); spend(35, { walk: true }); V.add(l, 'wood', n, S.day); say(`شاخه‌های خشک را روی زانو می‌شکنی. ${n} بسته هیزم.`); skillUp('survive', 2); },
  water() {
    const l = life(), p = spot(), b = here().biome, need = V.waterMax(l) - V.have(l, 'water'), ok = inLifeTown() || p && ['river', 'lake'].includes(p.id) || here().site === 'spring' || b === 'marsh';
    if (!ok) return say('آبی نمی‌بینی. دنبال رود، چشمه یا آبادی بگرد.', 'bad'); if (need <= 0) return say('مشکت پر است.');
    spend(10); V.add(l, 'water', need, S.day); say(inLifeTown() ? 'سطل را از چاه بالا می‌کشی. طناب ناله می‌کند.' : 'مشک را زیر آب می‌گیری و حباب‌ها بالا می‌آیند.');
    if (b === 'marsh' && !inLifeTown() && palFar('abrak') && Math.random() < .25) { V.sicken(S, 'دل‌پیچه', 1, .8); say('آب مزه‌ی گِل و قورباغه می‌دهد. شکمت موافق نیست.', 'bad'); }
  },
  drink() { const l = life(), id = V.have(l, 'water') ? 'water' : (l.pack.find(x => F(x.id).role === 'drink') || {}).id; if (!id) return say('چیزی برای نوشیدن نداری.', 'bad'); let n = 0; while (V.have(l, id) && l.need.thirst > 12 && n++ < 4) V.snack(S, id); spend(3); say(n > 1 ? `${n} جرعه. دنیا دوباره لبه پیدا می‌کند.` : 'جرعه‌ای خنک از گلویت پایین می‌رود.'); },
  eat(c) {
    const l = life(); if (c.item && V.have(l, c.item)) { spend(8); return say(V.snack(S, c.item)); }
    const d = c.dish || bagDish(); if (d) { spend(18); say(`${d.name} را می‌خوری. ${V.eat(S, d)}`); return dropDish(d); }
    const p = l.pack.filter(x => F(x.id).fill > 5 && !(F(x.id).role === 'protein' && !['jerky', 'sausage', 'tofu', 'egg'].includes(x.id))).sort((a, b) => F(b.id).fill - F(a.id).fill)[0]; if (!p) return say('در خورجین چیزی که بشود همین‌طور خورد نیست.', 'bad'); spend(8); say(V.snack(S, p.id));
  },
  forage() {
    const l = life(), k = lifeKey(), b = here().biome, p = spot(); if (inLifeTown()) return say('باغچه‌ی مردم را که نمی‌شود چید. بیرون آبادی بگرد.');
    const f = l.foraged[k] && S.day - l.foraged[k][0] < 4 ? l.foraged[k] : (l.foraged[k] = [S.day, 0]); if (f[1] >= 3) { spend(30, { walk: true }); return say('همه‌جا را زیر و رو کرده‌ای. زمین چند روز وقت می‌خواهد.'); }
    const nose = V.useGift(l, 'nose', 2), pool = { plain: ['herbs', 'onion', 'berry', 'seed', 'cumin'], forest: ['wildmush', 'berry', 'herbs', 'garlic', 'wildmush'], desert: ['cumin', 'date', 'salt'], hills: ['herbs', 'berry', 'salt', 'garlic'], marsh: ['herbs', 'turnip', 'wildmush'], orchard: ['apple', 'pomeg', 'grape', 'apricot', 'lemon'] }[b].concat(p ? p.loot : []);
    spend(55, { walk: true }); const winter = V.date(S.day).season === 3, n = Math.max(0, Math.round(1 + Math.random() * 2 + V.skill(l, 'lore') * .25 + (nose ? 1 + V.gift(l, 'nose') * .5 : 0) + (l.c.race === 'elf' ? 1 : 0) - (winter ? 1.5 : 0) - f[1])); f[1]++;
    if (!n) { skillUp('lore', 2); return say(winter ? 'زیر برف فقط برف است.' : 'بوته‌ها پیش از تو به کسی دیگر رسیده‌اند.'); }
    const got = {}; for (let i = 0; i < n; i++) { const id = pick(pool); got[id] = (got[id] || 0) + (id === 'truffle' ? 1 : 1 + rand(2)); } for (const id in got) V.add(l, id, got[id], S.day);
    say(`${pick(LD.SENSE[b])} ${nose ? 'بینی‌ات زودتر از چشم می‌فهمد. ' : ''}${Object.entries(got).map(([id, n]) => `${n} ${F(id).name}`).join('، ')} پیدا کردی.`); skillUp('lore', 5);
  },
  fish() { const l = life(), p = spot(); if (!(p && ['river', 'lake'].includes(p.id)) && here().biome !== 'marsh') return say('اینجا آبی نیست که ماهی داشته باشد.', 'bad'); if (!l.tools.rod) return say('چوب ماهیگیری نداری. دستت را در آب می‌کنی و ماهی‌ها می‌خندند.', 'bad'); spend(50, { rest: true }); wearSay('rod'); const n = Math.random() < .62 + V.skill(l, 'survive') * .03 + (l.c.race === 'mahi' ? .2 : 0) ? 1 + rand(3) : 0; if (n) V.add(l, 'fish', n, S.day); say(n ? `نخ کشیده می‌شود. ${n} ماهی نقره‌ای روی سنگ‌ها می‌پرند.` : 'یک ساعت، یک کرم کمتر، و هیچ. آرام بود، دست‌کم.'); skillUp('survive', 4); },
  hunt(c) { if (inLifeTown()) return say('در آبادی فقط مرغ همسایه هست و همسایه هم تماشا می‌کند.'); const l = life(); spend(40 + rand(30), { walk: true }); if (Math.random() < .2 - V.skill(l, 'hunt') * .02) { skillUp('hunt', 2); return say('ردی را گرفتی که به رد خودت رسید.'); } meetBeast(null, pick(['ردی تازه در خاک. دنبالش می‌روی تا نفسش را بشنوی.', 'بوی حیوان پیش از خودش می‌رسد.', 'بوته‌ها تکان می‌خورند. باد نمی‌آید.'])); },
  mine() { const l = life(), p = spot(); if (!l.tools.pick) return say('کلنگ نداری.', 'bad'); if (!(p && ['cave', 'dungeon', 'dragon'].includes(p.id)) && here().biome !== 'hills') return say('خاک نرم است. اینجا چیزی برای کندن نیست.'); spend(70, { walk: true }); wearSay('pick', 2); const n = 1 + rand(3), g = Math.random() < .3 + l.depth * .06 ? 8 + rand(12) + l.depth * 4 : 0; V.add(l, 'salt', n, S.day); S.gold += g; say(`ضربه، جرقه، ضربه. ${n} تکه سنگ نمک${g ? ` و رگه‌ای که ${g} سکه می‌ارزد` : ''}.`); skillUp('survive', 5); },
  wash() { const l = life(), p = spot(), town = inLifeTown(), wet = p && ['river', 'lake'].includes(p.id) || here().biome === 'marsh'; if (!town && !wet && palFar('abrak')) return say('آبی برای شستن نیست.', 'bad'); if (town) { if (S.gold < 1) return say('حمام یک سکه می‌خواهد.', 'bad'); S.gold--; } spend(30, { rest: true }); const soap = !!l.tools.soap; if (soap) wearSay('soap'); l.need.clean = Math.min(100, l.need.clean + (town ? 75 : 45) + (soap ? 25 : 0)); if (!town && V.ambient(S) < 8) l.need.temp -= 1; say(town ? 'بخار، صدای تاس، و گردِ یک هفته راه که با آب می‌رود.' : 'آب سرد نفست را می‌بُرد و بعد زنده‌تر از پیش بیرون می‌آیی.'); },
  work() {
    const l = life(), k = lifeKey(); if (!inLifeTown()) return say('اینجا کارفرما کلاغ است و مزد نمی‌دهد.'); if (l.min > 1080 || l.min < 330) return say('این ساعت همه بسته‌اند.');
    const p = pick(V.folk(S, k).filter(x => !x.away && x.wealth >= 3)) || V.npc(S, k, 0), g = Math.round((7 + V.skill(l, 'manage') * 1.2 + V.skill(l, 'nego') * .5) * V.town(S, k).rich * (p.trust < -15 ? .5 : 1)); spend(240); S.gold += g; l.need.fatigue = Math.min(100, l.need.fatigue + 14); V.memo(S, p, 'برایم کار کردی', 3, 1);
    say(`برای ${p.name} ${({ innkeep: 'دیگ می‌سابی و لیوان می‌شکنی، فقط یکی', smith: 'دَم می‌دمی تا ابروهایت بوی دود بگیرد', grocer: 'گونی جابه‌جا می‌کنی', farmer: 'خاک را برمی‌گردانی', baker: 'از سحر خمیر می‌زنی', noble: 'بشقاب‌هایی می‌شویی که از تو گران‌ترند' })[p.job.id] || 'هر کاری که گفت کردی'}. ${g} سکه در مشتت می‌گذارد.`); skillUp('manage', 7);
  },
  perform() { const l = life(), k = lifeKey(); if (!inLifeTown()) { spend(20); return say('برای درخت‌ها خواندی. یکی‌شان برگی انداخت.'); } if (l.told['sing' + k] === S.day) return say('امروز یک بار شنیدند. دو بار، می‌شود مزاحمت.'); l.told['sing' + k] = S.day; spend(60); const s = Math.random() * 60 + V.skill(l, 'nego') * 5 + (l.c.race === 'peri' ? 12 : 0) + (l.min > 1050 ? 12 : 0), g = Math.max(0, Math.round((s - 25) / 6 * V.town(S, k).rich)); S.gold += g; if (s > 55) S.rep++; say(s > 55 ? `کوچه ساکت می‌شود. پیرزنی چشم‌هایش را پاک می‌کند. ${g} سکه در کلاهت افتاد.` : g ? `چند نفر ایستادند، چند نفر رفتند. ${g} سکه.` : 'سگی با تو هم‌خوانی کرد. مردم سگ را ترجیح دادند.'); skillUp('nego', 6); },
  steal() { const l = life(), k = lifeKey(); if (!inLifeTown()) return say('کسی نیست که از او بدزدی، جز خودت.'); const p = pick(V.folk(S, k).filter(x => !x.away)); spend(20); if (Math.random() < .3 + (l.min > 1200 || l.min < 330 ? .2 : 0) + (l.c.past === 'outlaw' ? .2 : 0)) { const g = 4 + rand(5) * p.wealth; S.gold += g; return say(`کیسه‌ی ${p.name} سبک شد و جیب تو سنگین: ${g} سکه. کسی ندید. خودت چرا.`); } const fine = Math.min(S.gold, 15 + rand(15)); S.gold -= fine; S.rep = Math.max(0, S.rep - 6); V.memo(S, p, 'دستت را در کیسه‌ام دیدم', -35, -30); say(`«دزد!» ${p.name} مچت را گرفته. ${fine} سکه جریمه، و نگاه‌هایی که مدت‌ها می‌ماند.`, 'bad'); },
  train(c) { const l = life(), k = Object.keys(LD.SKILLS).find(x => c.text && c.text.includes(LD.SKILLS[x].name.replace(/‌/g, ' '))) || (l.tools.spear || l.tools.bow ? 'hunt' : 'magic'); if (l.need.fatigue > 85) return say('تنت دیگر فرمان نمی‌برد. اول استراحت.', 'bad'); spend(90, { walk: true }); say(`${LD.SKILLS[k].name} را تمرین می‌کنی؛ همان حرکت، صد بار، تا دست بی‌پرسیدن انجامش دهد.`); skillUp(k, 9); },
  pray() { spend(25, { rest: true }); life().need.mana = Math.min(100, life().need.mana + 14); say('چشم می‌بندی. جایی دور، قاشقی به لبه‌ی کاسه می‌خورد.'); },
  talk(c) {
    const k = lifeKey(); if (!inLifeTown()) { const l = life(), id = Object.keys(l.pals).find(x => !palFar(x)); if (id) return DO.pal({ pal: id }); spend(5); return say('با خودت حرف می‌زنی. قانع نمی‌شوی.'); }
    const f = V.folk(S, k).filter(x => !x.away), s = c.text || '', p = f.find(x => s.includes(x.name.split(' ')[0])) || f.find(x => s.includes(x.job.name.replace(/‌/g, ' '))) || pick(f.filter(x => !/خواب/.test(V.whereIs(S, x))));
    if (!p) { spend(5); return say('همه خواب‌اند. فقط سگ نگهبان بیدار است و او هم حرفی ندارد.'); } if (/خواب/.test(V.whereIs(S, p))) return say(`${p.name} خواب است. صبح بیا.`); openTalk(p.i, c.topic);
  },
  pal(c) { const l = life(), id = c.pal || Object.keys(l.pals)[0]; if (!id || palFar(id)) return say('کنارت نیست.'); spend(6); const p = l.pals[id]; if (l.told['pal' + id] !== S.day) { l.told['pal' + id] = S.day; p.bond = Math.min(100, p.bond + 1); } say(`${LD.PALS[id].name}: ${fa(TALK.palSay(S, id, c.why))}`); },
  feedpal(c) { const l = life(), id = c.pal, d = bagDish(); if (palFar(id)) return say('کنارت نیست.'); if (!d) return say('غذای پخته‌ای نداری که به او بدهی.', 'bad'); spend(10); say(V.feedPal(S, id, d)); dropDish(d); },
  buy(c) { const l = life(), k = lifeKey(); if (!inLifeTown()) return say('اینجا بازاری نیست.', 'bad'); if (!c.item) { townTab = 'market'; return go('lTown'); } const n = buyFood(c.item, Math.max(1, Math.round(c.n || 1))); if (!n) say(`${F(c.item).name} پیدا نشد، یا پولت نرسید.`, 'bad'); },
  sell(c) { if (!inLifeTown()) return say('اینجا خریداری نیست.', 'bad'); if (!c.item) { townTab = 'sell'; return go('lTown'); } sellFood(c.item, Math.max(1, c.n || 1)); },
  cook() { go('lCook'); return true; }, board() { townTab = 'board'; go('lTown'); }, found() { townTab = 'biz'; go('lTown'); }, repair() { townTab = 'tools'; go('lTown'); },
  plant() { townTab = 'biz'; go('lTown'); toast('کشت در کشتزار خودت انجام می‌شود.'); }, reap() { townTab = 'biz'; go('lTown'); },
  walk(c) { if (!c.dir) return go('lMap'); const n = Math.max(1, Math.min(12, c.n || 1)); walkTo(S.pos[0] + c.dir[0] * n, S.pos[1] + c.dir[1] * n); },
  enter() { const p = spot(), l = life(); if (!p || p.danger < 2 || p.id === 'castle') return say('اینجا جایی برای وارد شدن نیست.'); if (l.depth) return DO.delve(); say(`${p.line} قدم اول را برمی‌داری.${['cave', 'dungeon'].includes(p.id) && !l.tools.lamp ? ' فانوس نداری و تاریکی این را می‌داند.' : ''}`); DO.delve(); },
  leave() { const l = life(), d = l.depth; if (!d) return say('همین حالا هم بیرونی.'); l.depth = 0; spend(12 * d, { walk: true }); say('نور بیرون چشمت را می‌زند. هوا هرگز این‌قدر خوش‌بو نبوده.'); },
  delve() {
    const l = life(), p = spot(), k = lifeKey(); if (!p || p.danger < 2 || p.id === 'castle') return say('راهی به درون نیست.'); l.depth++; const dark = ['cave', 'dungeon'].includes(p.id) && !l.tools.lamp; if (['cave', 'dungeon'].includes(p.id) && l.tools.lamp) wearSay('lamp'); spend(35, { walk: true }); if (l.dead) return;
    skillUp('survive', 3); const r = Math.random();
    if (l.depth === 5 && p.id === 'dungeon' && !(l.told['boss' + k] > S.day)) { l.told['boss' + k] = S.day + 20; return meetBeast('minotar', 'تالاری گرد. کسی پیش از تو نفس می‌کشد و شاخ‌هایش نور مشعل را می‌شکند.', 60 + rand(40)); }
    if (r < .36 + (dark ? .1 : 0)) return meetBeast(null, 'چیزی میان تو و راه ایستاده.');
    if (r < .62) { const g = 5 + rand(8) + l.depth * p.danger * 2; S.gold += g; const id = pick(p.loot.length ? p.loot : ['pepper', 'zaferan', 'truffle']); V.add(l, id, 1 + rand(2), S.day); return say(`زیر سنگی لق، کیسه‌ای پوسیده: ${g} سکه. و کنارش ${F(id).name}.`); }
    if (r < .74 + (dark ? .06 : 0)) { const h = Math.max(1, 4 + rand(9) + p.danger - V.skill(l, 'survive')); l.need.hp = Math.max(1, l.need.hp - h); return say(`زمین زیر پایت خالی می‌شود. خودت را به لبه می‌گیری، پوست دستت نه. (−${h})`, 'bad'); }
    if (r < .82) { const left = Object.keys(LD.RECIPES).filter(x => !l.book.includes(x)); if (left.length) { const id = pick(left); l.book.push(id); return say(`روی دیوار با ناخن نوشته‌اند: «${LD.RECIPES[id].name}: ${LD.RECIPES[id].need.map(n => n.map(V.needName).join(' یا ')).join('، ')}.» کسی اینجا گرسنه بوده و خوش‌سلیقه.`, 'up'); } }
    say(pick(['راهرو دو شاخه می‌شود. از یکی باد می‌آید و از دیگری زمزمه.', 'روی سنگ جای دستی هست که شش انگشت دارد.', 'قطره‌ای می‌چکد. پژواکش زودتر از خودش می‌رسد.', 'سکوت چنان است که صدای قلبت مهمان ناخوانده به نظر می‌آید.']));
  },
  search() { const l = life(), p = spot(); spend(25, { walk: true }); if (Math.random() < .5) { const id = pick(p && p.loot.length ? p.loot : ['wildmush', 'salt']); V.add(l, id, 1, S.day); say(`لای شکاف سنگ ${F(id).name} پیدا کردی.`); } else if (Math.random() < .3) meetBeast(null, 'صدایت مهمان آورد.'); else say('سنگ، سنگ، و سایه‌ی خودت.'); },
  /* هر کار دیگری: جهان پاسخی می‌دهد، بی‌آنکه وانمود کند همه‌چیز ممکن است */
  free(c) {
    const l = life(), s = c.text; spend(25);
    if (/پرواز|غیب|تلپورت|نامیرا|بی نهایت|بینهایت/.test(s)) return say('جهان لحظه‌ای مکث می‌کند، انگار بخواهد مؤدب باشد. بعد قانون‌هایش را به یادت می‌آورد. پایت هنوز روی زمین است.');
    if (/نقاشی|بنویس|یادداشت|شعر|بکش/.test(s)) { skillUp('nego', 2); return say('چند خطی روی پوست درختی می‌ماند. شاید روزی کسی بخواند و نداند از کیست.'); }
    if (/فکر|یاد|دلم|خاطره/.test(s)) return say(`به ${l.c.long} فکر می‌کنی، و به ${l.c.land}. باد می‌آید و فکر را نیمه‌کاره می‌برد.`);
    if (/کمک/.test(s) && inLifeTown()) { S.rep++; const p = pick(V.folk(S, lifeKey()).filter(x => !x.away)); V.memo(S, p, 'بی‌چشمداشت کمکم کردی', 4, 4); return say(`${p.name} بارش را نشانت می‌دهد. تا سر کوچه می‌بری و چیزی نمی‌گیری. نگاهش عوض می‌شود.`); }
    if (/بازی|بدو|بپر|بالا برو|شنا/.test(s)) { l.need.fatigue = Math.min(100, l.need.fatigue + 5); skillUp('survive', 2); return say('نفس‌نفس می‌زنی و می‌خندی. کسی نمی‌داند چرا، خودت هم نه.'); }
    const roll = Math.random() + V.skill(l, 'survive') * .02; say(roll > .62 ? 'بهتر از آنچه فکر می‌کردی پیش رفت. چیز بزرگی عوض نشد، اما دستت چیزی یاد گرفت.' : roll > .3 ? 'امتحانش کردی. نیم ساعت گذشت و جهان همان‌جاست که بود.' : 'نشد. نه با سروصدا؛ آرام، مثل دری که از آن طرف قفل باشد.'); if (roll > .62) skillUp('survive', 3);
    if (!l.told.free) { l.told.free = 1; say('بعضی کارها اثر ماندگار دارند: راه رفتن، خوابیدن، آتش، شکار، گردآوری، ماهیگیری، پختن، خرید و فروش، کار، آواز، گفت‌وگو، تمرین، دزدی و مانند آن.', 'hint'); }
  },
};
function doIt(cmd) { const l = life(); if (!l || !l.made) return; const f = cmd.do && DO[cmd.do] ? cmd.do : 'free'; if (DO[f](cmd) === true) return; Sound.play('tap'); if (S) after(); }
function sayAloud(raw) { const text = esc(raw).trim(); if (!text) return; say(text, 'me'); doIt(V.parse(text)); }

/* ---------- راه ---------- */
function walkStep(dx, dy) {
  const l = life(), nx = S.pos[0] + dx, ny = S.pos[1] + dy, t = W.tile(S.seed, nx, ny), w = V.weather(S.seed, S.day, nx, ny);
  const min = 65 * W.BIOMES[t.biome].cost * ({ storm: 1.6, snow: 1.5, rain: 1.2, fog: 1.2 }[w] || 1) * (V.daylight(l.min) ? 1 : 1.25) * (V.weight(l) > V.capacity(l) ? 1.6 : 1) * (S.biz.fleet.some(v => v.type === 'cart' && !v.trip) ? .75 : 1) * (l.buff && /چابکی|سبکی/.test(l.buff.name) ? .75 : 1);
  l.depth = 0; l.fire = 0; S.pos = [nx, ny]; spend(min, { walk: true, shelter: false }); if (l.dead) return false; if (S.pos[0] !== nx || S.pos[1] !== ny) return false;
  const k = lifeKey(), first = !S.visited[k], p = spot(), town = inLifeTown(); S.visited[k] = 1; S.far = Math.max(S.far, W.dist(nx, ny));
  for (const q of l.quests) if (q.type === 'explore' && q.to === k && !q.seen) { q.seen = true; say(`این همان جایی است که ${q.who} می‌خواست بداند. برگرد و خبر بده.`, 'up'); }
  if (S.contract && S.contract.x === nx && S.contract.y === ny) say('این همان جایی است که دربار معجونش را می‌خواهد. پیشخوان عطاری منتظر است.', 'up');
  const site = here().site;
  if (site === 'lair' && !lairQuiet(here())) { say('بوی پشم و باران و استخوان. دهانه‌ی کنامی میان سنگ‌ها باز است. هنوز می‌شود برگشت.', 'bad'); return false; }
  if (site === 'ruin' && !S.looted[k]) { say('دیواری شکسته با کاشی‌هایی که هنوز آبی‌اند. کسی روزی اینجا خانه داشت.'); return false; }
  if (town) { const T1 = V.town(S, k); say(`${first ? 'برای اولین بار ' : 'دوباره '}به ${T1.name} می‌رسی. ${T1.event ? T1.event[2] + '.' : 'دود از بام‌ها راست بالا می‌رود.'}`); if (first) skillUp('survive', 4); return false; }
  if (p && first) { say(p.line); skillUp('lore', 6); }
  if (meetPal('walk')) return false;
  if (l.need.hp < 25 || l.need.thirst >= 95 || l.need.hunger >= 97 || l.need.sleep >= 97) { say('تنت دیگر جلو نمی‌آید. باید بایستی و به خودت برسی.', 'bad'); return false; }
  const risk = .05 + (p ? p.danger * .035 : 0) + (V.daylight(l.min) ? 0 : .09) - (palFar('tondar') ? 0 : .04) - l.party.length * .01;
  if (Math.random() < risk) { meetBeast(null, 'راه ناگهان دیگر خالی نیست.'); return false; }
  if (Math.random() < .1) { if (Math.random() < .5) roadside(); else roadTale(); return false; }
  if (S.potions.length && !p && Math.random() < .03) { encounter(M.beastFor(Math.random(), Math.random(), 1 + Math.floor(W.dist(nx, ny) / 5) + Math.floor(S.rep / 10), here().biome, tamed()), 'در راه، ناگهان…'); return false; }
  return !(p && first);
}
function walkTo(x, y) {
  let n = 0, ok = true; const from = landName();
  while (ok && n < 30 && (S.pos[0] !== x || S.pos[1] !== y)) { const dx = x - S.pos[0], dy = y - S.pos[1]; ok = Math.abs(dx) >= Math.abs(dy) ? walkStep(Math.sign(dx), 0) : walkStep(0, Math.sign(dy)); n++; if (!S || life().dead) return after(); }
  if (n && !inLifeTown() && !modalOpen) say(`از ${from} تا اینجا ${n} فرسخ. ${pick(LD.SENSE[here().biome])}`); Sound.play('tap'); after();
}
/* برخوردهای راه؛ همیشه می‌توانی بگذری */
const ROADSIDE = [
  ['پیرمردی کنار راه نشسته و کاسه‌ی خالی‌اش را نگاه می‌کند. چیزی نمی‌خواهد. همین بدتر است.', ['غذایی به او بده', () => { const l = life(), d = bagDish(), p = l.pack.find(x => F(x.id).fill > 8); if (d) dropDish(d); else if (p) V.take(l, p.id, 1); else return 'تو هم چیزی نداری. کنارش می‌نشینی. همین هم چیزی است.'; S.rep += 2; const left = Object.keys(LD.RECIPES).filter(x => !l.book.includes(x)); if (left.length && Math.random() < .5) { const id = pick(left); l.book.push(id); return `آرام می‌خورد. بعد می‌گوید: «${LD.RECIPES[id].name} بلدی؟» و یادت می‌دهد.`; } return 'آرام می‌خورد. وقتی سر برمی‌گردانی، رفته. کاسه‌اش پر از آلو است… نه، فقط تمیز است.'; }]],
  ['ارابه‌ای چپ شده و گونی‌ها در راه پخش است. گاری‌چی به چرخ فحش می‌دهد.', ['کمکش کن (۱ ساعت)', () => { spend(60); const g = 5 + rand(8); S.gold += g; S.rep++; return `چرخ جا می‌افتد. ${fa(g)} سکه و یک «دستت درد نکند» از ته دل.`; }], ['یک گونی بردار و برو', () => { V.add(life(), 'rice', 3, S.day); S.rep = Math.max(0, S.rep - 3); return 'سه پیمانه برنج. صدای پشت سرت را نمی‌شنوی، یا وانمود می‌کنی.'; }]],
  ['زنی با ترازو زیر درخت بساط کرده: «گنج دارم. ارزان، چون کسی باور نمی‌کند.»', ['دنبلان سیاه بخر (۲۲ سکه)', () => { if (S.gold < 22) return 'کیسه‌ات را نشان می‌دهی. ترازو را جمع می‌کند.'; S.gold -= 22; V.add(life(), 'truffle', 1, S.day); return 'واقعی است. بویش تا آرنجت می‌آید.'; }], ['زعفران بخر (۱۲ سکه)', () => { if (S.gold < 12) return 'پولت نمی‌رسد.'; S.gold -= 12; V.add(life(), 'zaferan', 2, S.day); return 'رشته‌ها سرخ‌اند، مثل غروبِ دیروز.'; }]],
  ['دو مسافر سر نقشه دعوا می‌کنند. هر دو نقشه را وارونه گرفته‌اند.', ['راه را نشانشان بده', () => { S.rep++; say(V.learn(life(), 'nego', 6), 'up'); return 'نقشه را می‌چرخانی. سکوتی طولانی. بعد هر سه می‌خندید.'; }]],
  ['پلی چوبی روی آب، و کودکی که می‌گوید: «عوارض! یک شوخی.»', ['شوخی تعریف کن', () => { if (Math.random() < .6) { S.rep++; return 'از خنده می‌افتد و پل باز می‌شود. «دو تا بلدی؟»'; } return '«این را بابابزرگم هم بلد بود.» با اکراه کنار می‌رود.'; }]],
  ['میان علف‌ها خورجینی رها شده. بندش بریده و خاک کنارش تیره است.', ['بازش کن', () => { if (Math.random() < .3) { setTimeout(() => { if (S && screen !== 'menu') { meetBeast(null, 'صاحب خورجین هم همین‌طور غافلگیر شده بود.'); refresh(); } }, 60); return 'چیزی پشت سرت نفس می‌کشد.'; } const g = 6 + rand(15); S.gold += g; return `${fa(g)} سکه و نامه‌ای ناتمام. نامه را سر جایش می‌گذاری.`; }]],
  ['دسته‌ای بازرگان آتش روشن کرده‌اند. جا باز می‌کنند، بی‌آنکه بپرسند کیستی.', ['کنارشان بنشین (۲ ساعت)', () => { const n = life().need; spend(120, { rest: true, fire: true }); n.hunger = Math.max(0, n.hunger - 25); n.thirst = Math.max(0, n.thirst - 25); return `آبگوشتشان شور است و حرف‌هایشان شیرین. «${pick(LD.RUMOR)}»`; }]],
  ['سنگی کنار راه است که رویش نوشته: «برنگرد.» پشتش نوشته: «گفتم که.»', ['دستت را رویش بگذار', () => { life().need.mana = 100; return 'گرم است. چیزی در استخوانت روشن می‌شود و دیگر خسته‌ی راه نیستی.'; }]],
];
let roadPick = null;
function roadside() { roadPick = pick(ROADSIDE); say(roadPick[0]); modal(`<h2>در راه</h2><p>${roadPick[0]}</p><div class="row">${roadPick.slice(1).map(([t], i) => btn(t, 'lroad', { i: i + 1 }, 'green')).join('')}${btn('بگذر', 'close', {}, 'ghost')}</div>`); }

/* ---------- همراهان ---------- */
function meetPal(ctx) {
  const id = V.palMeet(S, ctx); if (!id) return false; const p = LD.PALS[id], d = bagDish(); say(p.intro);
  modal(`<div class="meet"><img src="img/life/${id}.jpg" alt=""><div><h2>${p.name} <small>${p.kind}</small></h2><p>${p.intro}</p><p><small>${p.role}</small></p><div class="row">${btn(d ? `${d.name} را با او قسمت کن` : 'غذای پخته نداری', 'lpalJoin', { id }, 'green', !d)}${btn('بگذار برود', 'close', {}, 'ghost')}</div>${d ? '' : '<p><small>بی‌غذا نمی‌ماند؛ اما شاید دوباره همدیگر را دیدید.</small></p>'}</div></div>`); return true;
}

/* ---------- نبرد ---------- */
let hunt = null, huntPrize = 0;
function meetBeast(id, intro, prize = 0) {
  const l = life(), p = spot(); if (modalOpen) return; hunt = V.newHunt(S, id || V.spawn(S, landOf(), (p ? p.danger : 0) + (l.depth || 0) * .5), intro); huntPrize = prize; say(`${intro} ${LD.MONSTERS[hunt.id].name}.`, 'bad'); drawHunt();
}
function drawHunt() {
  const l = life(), h = hunt, m = LD.MONSTERS[h.id], known = l.seen[h.id] || !palFar('tondar'), risk = V.danger(l, m), end = h.end, A1 = (t, a, off) => btn(t, 'lhunt', { id: a }, a === 'strike' ? 'red' : '', off);
  pop(`<div class="scene hunt"><div class="beastBox">${LIFE_ART.beast(h.id)}<div class="hp"><b style="width:${h.hp / m.hp * 100}%"></b></div><small>${h.hidden ? '🌿 تو را نمی‌بیند' : h.alert ? '⚠️ هوشیار' : '… هنوز آرام است'}</small></div>
    <div><h2>${m.name}</h2>${known ? `<p class="fact">توان ${fa(m.power)} · ${m.meat} ${m.texture}، عطر ${m.aroma}${m.poison ? ` · <b>زهر: ${m.poison}</b>` : ''}</p>` : '<p class="fact">نمی‌شناسی‌اش. «ورانداز» کن.</p>'}
    ${end ? '' : `<p class="fact">خطر برای تو: <b>${risk > 75 ? 'مرگبار' : risk > 50 ? 'زیاد' : risk > 25 ? 'جدی' : 'کم'}</b></p>`}${bar('سلامت', l.need.hp, '#b3362a')}${bar('نیرو', l.need.mana, '#3f9f9a')}<div class="huntLog">${h.log.slice(-3).map(x => `<p>${fa(x)}</p>`).join('')}</div>
    <div class="row acts">${!end ? A1('⚔️ بزن', 'strike') + A1('🏹 تیر', 'shot', !l.tools.bow) + A1('✨ آتش جادو', 'magic', l.need.mana < 14) + A1('🐾 یاران', 'pals', !V.partyPower(l)) + A1('🌿 کمین', 'hide') + A1('👁️ ورانداز', 'look') + A1('🍖 تعارف غذا', 'feed') + A1('🏃 بگریز', 'flee')
      : end === 'win' ? btn('🔪 قصابی کن (۴۰ دقیقه)', 'lbutcher', {}, 'green') + btn('رهایش کن', 'lhuntEnd', {}, 'ghost') : btn('ادامه', 'lhuntEnd', {}, 'green')}</div></div></div>`);
}

/* ---------- نقشه ---------- */
function drawLMap() {
  const l = life(), [px, py] = S.pos, cells = [], c = S.contract;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
    const x = px + dx, y = py + dy, k = W.key(x, y), t = W.tile(S.seed, x, y), near = Math.abs(dx) + Math.abs(dy) <= 3, known = near || S.visited[k], town = V.isTown(S.seed, x, y), p = known && (S.visited[k] || Math.abs(dx) + Math.abs(dy) <= 2) ? V.place(S.seed, x, y) : null;
    const goal = l.quests.some(q => q.to === k && !q.seen || q.key === k && V.ready({ ...S, pos: [x, y] }, q)) || c && c.x === x && c.y === y, own = l.shops.some(s => s.key === k) || S.biz.inns[k], show = known || goal, site = ['ruin', 'lair', 'spring'].includes(t.site) ? t.site : '', done = site === 'ruin' && S.looted[k] || site === 'lair' && lairQuiet(t);
    const mark = !show ? '' : town ? `${gl(t.site === 'home' ? 'home' : p && p.id === 'castle' ? 'castle' : 'village')}<b>${V.townName(S, k)}</b>` : p ? `${gl(PLACE_GL[p.id] || 'spark')}<b>${p.name}</b>` : site ? `${gl(site)}<b>${{ ruin: 'ویرانه', lair: 'کنام', spring: 'چشمه' }[site]}</b>` : `<small>${W.BIOMES[t.biome].name}</small>`;
    cells.push(`<button data-act="lwalk" data-x="${x}" data-y="${y}" class="b-${t.biome} ${show ? '' : 'fog'} ${!dx && !dy ? 'me' : ''} ${goal ? 'goal' : ''} ${near ? '' : 'far'} ${done ? 'done' : ''}">${mark}${own ? '<i></i>' : ''}</button>`);
  }
  const p = spot(), t = nearest((x, y) => V.isTown(S.seed, x, y) && (Math.abs(x - px) + Math.abs(y - py) <= 6 || S.visited[W.key(x, y)]), 9), home = W.dist(px, py), w = skyNow(), site = here().site;
  const go1 = (g, label, dx, dy, x, y, cls = '') => btn(`${gl(g)}<span>${label}<small>${direction(dx, dy)}</small></span>`, 'lwalk', { x, y }, 'way ' + cls);
  $('#lMap').innerHTML = `<div class="tiles">${cells.join('')}</div><aside class="paper mapSide"><h2>${landName()}</h2><p>${p && !inLifeTown() ? p.line : pick(LD.SENSE[here().biome])}</p><p class="dim">${w.name}، ${fa(V.ambient(S))}°. هر خانه یک فرسخ است، یک تا دو ساعت راه. شب خطرناک‌تر است.</p>
    ${site === 'lair' && !lairQuiet(here()) ? btn('به کنام برو', 'lido', { do: 'lair' }, 'red') : ''}${site === 'ruin' && !S.looted[lifeKey()] ? btn('ویرانه را بگرد', 'lido', { do: 'ruin' }, 'green') : ''}
    ${t ? go1('village', V.townName(S, W.key(t[0], t[1])), t[0] - px, t[1] - py, t[0], t[1]) : ''}${home ? go1('home', 'به کاریز', -px, -py, 0, 0) : ''}${c ? go1('mail', `فرمان دربار، ${c.name}`, c.x - px, c.y - py, c.x, c.y) : ''}
    ${l.quests.filter(q => q.to && !q.seen || q.key !== lifeKey()).slice(0, 3).map(q => { const go = q.to && !q.seen ? q.to : q.key, [a, b] = go.split(',').map(Number); return a === px && b === py ? '' : btn(`${gl('note')}<span>${fa(q.text)}<small>${direction(a - px, b - py)}، ${fa(Math.max(0, q.until - S.day))} روز مانده</small></span>`, 'lwalk', { x: a, y: b }, 'way'); }).join('')}</aside>`;
}

Object.assign(ACTIONS, {
  lc: d => { const c = life().c; c[d.k] = d.v; if (d.k === 'weak') c.gifts = c.gifts.slice(0, giftMax()); keepTop('.sumBox'); },
  lgift: d => { const g = life().c.gifts, i = g.indexOf(d.id); if (i >= 0) g.splice(i, 1); else if (g.length < giftMax()) g.push(d.id); else toast('دستت پر است؛ یکی را بگذار.'); keepTop('.sumBox'); },
  lscene: d => { life().scene = Math.max(0, Math.min(9, life().scene + +d.n)); Sound.play('tap'); refresh(); },
  lheir: d => { life().heir = !!d.v; refresh(); },
  lhard: d => { life().hard = d.v === '1'; refresh(); },
  lborn: () => born(),
  lido: d => doIt({ ...d, n: 0, text: '' }),
  lwalk: d => { if (+d.x === S.pos[0] && +d.y === S.pos[1]) return go(inLifeTown() ? 'lTown' : 'lLive'); walkTo(+d.x, +d.y); if (S && !modalOpen && inLifeTown()) toast(landName()); },
  lroad: d => { const r = roadPick; if (!r) return; roadPick = null; const text = r[+d.i][1](); say(text); closeModal(); after(); if (S) toast(fa(text)); },
  lpalJoin: d => { const l = life(), dish = bagDish(); if (!dish) return; const p = l.pals[d.id] = { joined: false, bond: 6, hunger: 60, mem: [], xp: 0, away: 0 }; const t = V.feedPal(S, d.id, dish); dropDish(dish); say(t); if (dish.score >= 30 && !dish.taste.includes(LD.PALS[d.id].hate) || dish.score >= 60) { p.joined = true; say(`${LD.PALS[d.id].name} از آن شب کنار آتش تو می‌خوابد. هنوز اعتماد ندارد؛ فقط بوی دیگت را دوست دارد.`, 'up'); Sound.play('magic'); } else { delete l.pals[d.id]; say('کاسه را پس می‌زند و میان مه گم می‌شود. شاید با غذایی بهتر، روزی دیگر.', 'bad'); } closeModal(); after(); },
  lhunt: d => { if (!hunt || hunt.end) return; const t = V.huntAct(S, hunt, d.id); hunt.log.push(t); Sound.play(hunt.end === 'win' ? 'magic' : 'tap'); if (hunt.end === 'dead') { say(t, 'bad'); hunt = null; closeModal(); return after(); } drawHunt(); },
  lbutcher: () => { const m = LD.MONSTERS[hunt.id], r = V.butcher(S, hunt.id); wearSay(life().tools.cleaver ? 'cleaver' : 'knife', 2); say(`${m.name} را از پا انداختی و قصابی کردی: ${r.n} تکه ${m.meat} و ${r.parts} جزء فروختنی (${m.parts.slice(0, 2).join('، ')}).${m.poison ? ` یادت باشد: زهر در ${m.poison} است.` : ''}`, 'up'); endHunt(40); },
  lhuntEnd: () => { const m = LD.MONSTERS[hunt.id]; if (hunt.end === 'win') { life().slain[hunt.id] = (life().slain[hunt.id] || 0) + 1; say(`${m.name} را همان‌جا گذاشتی.`); } else say(hunt.log[hunt.log.length - 1]); endHunt(10); },
});
function endHunt(min) { const won = hunt && hunt.end === 'win'; hunt = null; if (won && huntPrize) { S.gold += huntPrize; say(`پشت سرش صندوقی بود: ${huntPrize} سکه.`, 'up'); } huntPrize = 0; closeModal(); spend(min); after(); }
function keepTop(sel) { const a = $(sel), t = a ? a.scrollTop : 0; refresh(); const b = $(sel); if (b) b.scrollTop = t; }
document.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.id === 'lForm') { const i = $('#lSay'), t = i.value; i.value = ''; i.blur(); sayAloud(t); } if (ev.target.id === 'tForm') { const i = $('#tSay'), t = i.value; i.value = ''; talkFree(t); } });
document.addEventListener('input', ev => {
  const k = ev.target.dataset && ev.target.dataset.bind; if (!k || !S || !S.life) return; const v = ev.target.type === 'range' ? +ev.target.value : esc(ev.target.value).slice(0, 60);
  if (k === 'brand') { life().brand.name = v; return; } life().c[k] = v; const o = $('#v_' + k); if (o) o.textContent = fa(v);
  if (k === 'first') { const b = $('.sumBox .row .green'); if (b) b.disabled = !String(v).trim(); }
});
