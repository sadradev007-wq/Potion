/* آبادی: میدان، مردم، بازار، ابزارخانه، انجمن، کسب‌وکار، آشپزخانه، خورجین و دفتر خود */
'use strict';
let townTab = 'square', cookTab = 'make', bagTab = 'pack', selfTab = 'me', mirrorCat = 'meat', toolTab = 'buy';
const openHour = () => life().min >= 360 && life().min < 1230;
const sBody = (html, cls = '') => `<div class="scroll sheet ${cls}">${html}</div>`;
const emptyNote = t => `<p class="empty">${t}</p>`;
/* جای اسکرول با هر کار گم نشود */
function paint(id, html, key) { const el = $('#' + id), old = el.querySelector('.scroll'), top = old && el.dataset.k === key ? old.scrollTop : 0; el.dataset.k = key; el.innerHTML = html; const now = el.querySelector('.scroll'); if (now) now.scrollTop = top; }

/* ---------- آبادی ---------- */
const TOWN_TABS = [['square', 'میدان'], ['folk', 'مردم'], ['market', 'خرید'], ['sell', 'فروش'], ['tools', 'ابزارخانه'], ['board', 'انجمن'], ['inn', 'مسافرخانه'], ['biz', 'کسب‌وکار']];
/* میدان: روی خود جاها می‌زنی. [چپ، بالا، پهنا، بلندا] به درصد نقاشی */
const SQUARE = [
  { to: 'tools', g: 'anvil', name: 'ابزارخانه', at: [0, 26, 20, 62], tip: () => openHour() ? 'کوره روشن است' : 'بسته' },
  { to: 'market', g: 'basket', name: 'راسته‌ی بازار', at: [18, 42, 22, 31], tip: () => openHour() ? 'خرید خوراک' : 'بسته' },
  { to: 'well', g: 'well', name: 'چاه', at: [31.5, 62, 15, 20], tip: () => `${fa(V.have(life(), 'water'))} از ${fa(V.waterMax(life()))} جرعه` },
  { to: 'board', g: 'note', name: 'تابلوی انجمن', at: [46, 55, 12, 25], tip: () => `${fa(V.board(S, lifeKey()).length)} آگهی` },
  { to: 'shop', g: 'mortar', name: 'عطاری', at: [56, 41, 15, 28], tip: () => !S.attar ? 'درش بسته است' : currentOrder() ? 'مشتری منتظر است' : 'خلوت' },
  { to: 'inn', g: 'inn', name: 'مسافرخانه', at: [71, 23, 17, 54], tip: () => 'جای خواب و خوراک' },
  { to: 'gate', g: 'gate', name: 'دروازه', at: [88, 32, 12, 52], tip: () => 'راه‌ها و کاروان' },
  { to: 'folk', g: 'people', name: 'مردم', at: [24, 87, 17, 12], tip: () => `${fa(V.folk(S, lifeKey()).filter(p => !p.away && !/خواب/.test(V.whereIs(S, p))).length)} نفر بیدار` },
  { to: 'sell', g: 'weight', name: 'ترازوی خریدار', at: [43, 87, 17, 12], tip: () => 'فروش غذا و شکار' },
  { to: 'biz', g: 'shop', name: 'کسب‌وکار', at: [62, 87, 17, 12], tip: () => { const n = life().shops.filter(s => s.key === lifeKey()).length; return n ? `${fa(n)} شعبه‌ی تو` : 'دکه، رستوران، کشتزار'; } },
];
const squareHtml = t => `<div class="square ${V.daylight(life().min) ? '' : 'night'} sky-${V.weather(S.seed, S.day, ...S.pos)}"><h1>${t.name}</h1><p class="squareNews">${t.rich > 1.25 ? 'آبادی پررونق' : t.rich < .85 ? 'آبادی تنگدست' : 'آبادی میانه‌حال'}${t.event ? `. ${t.event[2]}` : ''}${V.date(S.day).week === 4 ? '. امروز بازارروز است' : ''}</p>${SQUARE.map(p => `<button class="spotAt ${p.at[3] < 20 ? 'flat' : ''}" data-act="square" data-id="${p.to}" style="left:${p.at[0]}%;top:${p.at[1]}%;width:${p.at[2]}%;height:${p.at[3]}%"><span>${gl(p.g)}<b>${p.name}</b><small>${p.tip()}</small></span></button>`).join('')}</div>`;
function drawTown() {
  const k = lifeKey(), el = $('#lTown');
  if (!inLifeTown()) { const t = nearest((x, y) => V.isTown(S.seed, x, y), 9); el.style.backgroundImage = 'url(img/life/camp.jpg)'; return paint('lTown', sBody(`<h2>اینجا آبادی نیست</h2><p>دور و برت ${landName()} است.</p>${t ? btn(`به ${V.townName(S, W.key(t[0], t[1]))} برو (${direction(t[0] - S.pos[0], t[1] - S.pos[1])})`, 'lwalk', { x: t[0], y: t[1] }, 'green') : ''}`), 'none'); }
  const t = V.town(S, k); if (townTab === 'square') { el.style.backgroundImage = 'none'; el.dataset.k = 'square'; el.innerHTML = squareHtml(t); return; }
  el.style.backgroundImage = `url(img/life/${{ tools: 'workshop', inn: 'tavern', biz: 'tavern' }[townTab] || 'town'}.jpg)`;
  const mood = t.rich > 1.25 ? 'پررونق' : t.rich < .85 ? 'تنگدست' : 'میانه‌حال';
  paint('lTown', `${subs(TOWN_TABS, townTab, 'ltown')}</div><div class="newsLine">${t.name} · ${mood}${t.event ? ` · 📣 ${t.event[0]}: ${t.event[2]}` : ''} · ${clockText(life().min)}${V.date(S.day).week === 4 ? ' · بازارروز است' : ''}</div>` + sBody(TOWN[townTab](k, t)), townTab + toolTab);
}
const faceOf = p => p.sex === 'f' ? (p.age < 28 ? 6 : p.age > 56 ? 7 : ['grocer', 'innkeep', 'noble', 'baker', 'clerk'].includes(p.job.id) || p.i % 2 ? 9 : 2) : p.job.id === 'guard' ? 3 : p.job.id === 'smith' ? 8 : p.job.id === 'minstrel' ? 10 : p.job.id === 'hunter' ? 5 : p.age > 50 ? 1 : p.i % 3 === 2 ? 10 : 4;
const tasteWord = t => [...new Set(t)].map(x => ({ w: 'شیرین', s: 'شور', t: 'ترش', b: 'تلخ', u: 'پرمایه', h: 'تند', a: 'معطر', f: 'چرب' })[x]).join('، ');
const priceTag = (k, id) => { const r = V.price(S, k, id) / V.base(id).price; return r < .82 ? '<i class="tag low">▼ ارزان</i>' : r > 1.25 ? '<i class="tag high">▲ گران</i>' : ''; };
const TOWN = {
  folk: k => `<div class="grid people">${V.folk(S, k).map(p => { const at = V.whereIs(S, p), out = p.away || /خواب/.test(at); return `<button class="card person ${out ? 'out' : ''}" data-act="ltalk" data-i="${p.i}" ${out ? 'disabled' : ''}><img src="img/c${faceOf(p)}.jpg" alt=""><div><b>${p.name}</b><br><small>${p.job.name}، ${fa(p.age)} ساله${p.race === 'human' ? '' : '، ' + LD.RACES[p.race].name}<br>${p.away ? 'در سفر' : at} · ${V.view(p)}</small></div></button>`; }).join('')}</div>`,
  market: k => !openHour() ? emptyNote('دکان‌ها بسته‌اند. از شش صبح تا هشت‌ونیم شب باز می‌کنند.') : `<div class="grid">${V.shelves(S, k).map(id => { const f = F(id), st = V.stockOf(S, k, id), c = V.buyAt(S, k, id); return `<div class="card">${pict(id)}<div><b>${f.name}</b> ${priceTag(k, id)}<br><small>${tasteWord(f.taste) || 'بی‌مزه'} · ${f.days > 300 ? 'ماندگار' : fa(f.days) + ' روز'} · مانده ${fa(st)} · داری ${fa(V.have(life(), id))}</small></div><div class="two">${btn(`${fa(c)} سکه`, 'lbuy', { id, n: 1 }, 'green', !st || S.gold < c)}${btn('×۵', 'lbuy', { id, n: 5 }, 'ghost', st < 2 || S.gold < c * 2)}</div></div>`; }).join('')}</div>`,
  sell: k => {
    const l = life(); if (!openHour()) return emptyNote('خریدارها خواب‌اند.');
    const foods = [...new Set(l.pack.map(p => p.id))].filter(id => id !== 'water'), mats = Object.keys(l.mats).filter(id => l.mats[id] > 0);
    return `${l.dishes.length ? `<h2>غذاهای پخته</h2><div class="grid">${l.dishes.map((d, i) => `<div class="card">${LIFE_ART.plate(d)}<div><b>${d.name}</b> ×${fa(d.n)}<br><small>کیفیت ${fa(d.score)} · ${V.grade(d.score)}</small></div>${btn(`${fa(V.dishPrice(S, k, d))} سکه`, 'lsellDish', { i }, 'green')}${d.n > 1 ? btn(`همه (${fa(d.n)})`, 'lsellAll', { i }, 'small') : ''}</div>`).join('')}</div>` : ''}
      ${mats.length ? `<h2>اجزای شکار</h2><div class="grid">${mats.map(id => `<div class="card"><span class="mini">${LIFE_ART.beast(id)}</span><div><b>${LD.MONSTERS[id].parts[0]} ${LD.MONSTERS[id].name}</b><br><small>×${fa(l.mats[id])}</small></div>${btn(`${fa(Math.round(V.matPrice(id) * V.town(S, k).rich))} سکه`, 'lsellMat', { id }, 'green')}</div>`).join('')}</div>` : ''}
      <h2>خوراک خام</h2>${foods.length ? `<div class="grid">${foods.map(id => `<div class="card">${pict(id)}<div><b>${F(id).name}</b> ×${fa(V.have(l, id))} ${priceTag(k, id)}</div><div class="two">${btn(`${fa(V.sellAt(S, k, id))} سکه`, 'lsellFood', { id, n: 1 }, 'green', !V.sellAt(S, k, id))}${btn('×۵', 'lsellFood', { id, n: 5 }, 'ghost')}</div></div>`).join('')}</div>` : emptyNote('چیزی برای فروش نداری.')}`;
  },
  tools: k => {
    const l = life(), mine = Object.keys(l.tools), tabs = `<div class="row pickRow">${btn('🛒 خرید ابزار', 'ltoolTab', { id: 'buy' }, toolTab === 'buy' ? 'on' : '')}${btn(`🔧 تعمیر و بهسازی (${fa(mine.length)})`, 'ltoolTab', { id: 'mine' }, toolTab === 'mine' ? 'on' : '')}</div>`;
    if (!openHour()) return emptyNote('کوره خاموش است. صبح برگرد.');
    if (toolTab === 'mine') return tabs + (mine.length ? `<div class="grid tools">${mine.map(id => { const t = l.tools[id], T1 = LD.TOOLS[id], max = maxWear(id), fix = fixCost(id), up = upCost(id); return `<div class="card toolCard">${pict(id)}<div><b>${T1.name}</b> <span class="stars">${'★'.repeat(t.q)}</span><br><small>${T1.desc}</small>${bar('سالم', t.w / max * 100, '#8a6440')}</div><div class="two">${btn(fix ? `تعمیر ${fa(fix)}` : 'سالم', 'lfix', { id }, '', !fix || S.gold < fix)}${btn(t.q > 3 ? 'کامل' : `آب‌دیده ${fa(up)}`, 'lupTool', { id }, 'green', t.q > 3 || S.gold < up)}</div></div>`; }).join('')}</div>` : emptyNote('ابزاری نداری.'));
    return tabs + `<div class="grid tools">${V.shelves(S, k, 'tool').map(id => { const T1 = LD.TOOLS[id], c = V.buyAt(S, k, id); return `<div class="card toolCard">${pict(id)}<div><b>${T1.name}</b><br><small>${T1.desc}<br>وزن ${fa((T1.weight / 1000).toFixed(1))}ک · دوام ${fa(T1.wear)}</small></div>${l.tools[id] ? '<i class="tag low">داری</i>' : btn(`${fa(c)} سکه`, 'lbuyTool', { id }, 'green', S.gold < c)}</div>`; }).join('')}</div><p><small>ابزارهای دیگر در آبادی‌های دیگر، یا در «طاقچه‌ی دوردنیا» پیدا می‌شوند. موجودی هر چند روز عوض می‌شود.</small></p>`;
  },
  board: k => {
    const l = life(), week = V.date(S.day).week, list = V.board(S, k);
    return `${l.quests.length ? `<h2>قول‌های تو</h2><div class="quests">${l.quests.map(q => `<div class="card"><div><b>${fa(q.text)}</b><br><small>${q.who} از ${V.townName(S, q.key)} · ${fa(q.gold)} سکه · ${fa(Math.max(0, q.until - S.day))} روز مانده</small></div>${btn(q.type === 'help' ? 'انجام بده' : 'تحویل', 'lquestDone', { id: q.id }, 'green', !V.ready(S, q))}</div>`).join('')}</div>` : ''}
      <h2>آگهی‌های ${V.townName(S, k)}</h2><div class="quests">${list.map(q => { const p = V.npc(S, k, q.npc); return `<div class="card"><div><b>${{ noble: '👑', hunt: '🏹', guild: '🏹', herbs: '🌿', fetch: '📦', dish: '🍲', trade: '⚖️', explore: '🧭', help: '🤝' }[q.type]} ${fa(q.text)}</b><br><small>${p.name}، ${p.job.name} · مزد ${fa(q.gold)} سکه · تا ${fa(q.until - S.day)} روز</small></div>${btn('می‌پذیرم', 'lquest', { id: q.id }, '', l.quests.length >= 8)}</div>`; }).join('') || emptyNote('تابلو خالی است.')}</div>
      ${contractHtml()}<h2>مسابقه‌ی آشپزی آرام‌روز</h2>${week !== 6 ? `<p>${fa((6 - week + 7) % 7)} روز دیگر. غذایی تازه با خودت بیاور.</p>` : l.contest === S.day ? '<p>امروز شرکت کردی.</p>' : `<p>سه رقیب: ${V.rivals(S, k).map(r => r.name).join('، ')}. جایزه‌ی نخست ۶۰ سکه.</p><div class="row">${l.dishes.map((d, i) => btn(`${d.name} (${fa(d.score)})`, 'lcontest', { i }, 'green')).join('') || 'غذای پخته‌ای نداری.'}</div>`}
      ${l.contracts.length ? `<h2>قراردادهای هفتگی</h2><ul class="list">${l.contracts.map(c => `<li>${c.who} (${V.townName(S, c.key)}): ${fa(c.n)} ${F(c.item).name} در برابر ${fa(c.gold)} سکه · بار بعدی روز ${fa(c.next)} · در خورجین ${fa(V.have(l, c.item))}</li>`).join('')}</ul>` : ''}`;
  },
  inn: (k, t) => {
    const l = life(), meal = Math.round(4 * t.rich + 1);
    return `<div class="grid two2">
      <div class="card"><div><b>🛏️ شب ماندن</b><br><small>تا سیر شدن از خواب · ${fa(Math.round(3 * t.rich))} سکه</small></div>${btn('بخواب', 'lido', { do: 'sleep' }, 'green')}</div>
      <div class="card"><div><b>🍲 خوراک روز</b><br><small>نه خوب، نه بد، گرم · ${fa(meal)} سکه</small></div>${btn('بخور', 'lmeal', { n: meal }, 'green', S.gold < meal)}</div>
      <div class="card"><div><b>🛁 حمام</b><br><small>۱ سکه</small></div>${btn('برو', 'lido', { do: 'wash' }, '', S.gold < 1)}</div>
      <div class="card"><div><b>💧 چاه حیاط</b><br><small>مشکت را پر کن</small></div>${btn('پر کن', 'lido', { do: 'water' })}</div>
      <div class="card"><div><b>🧹 کار روزمزد</b><br><small>۴ ساعت، نزد یکی از مردم</small></div>${btn('کار کن', 'lido', { do: 'work' })}</div>
      <div class="card"><div><b>🎵 آواز برای مهمان‌ها</b><br><small>شب‌ها گوش شنوا بیشتر است</small></div>${btn('بخوان', 'lido', { do: 'perform' })}</div></div>
      <h2>مهمان‌های امشب</h2><div class="row">${V.folk(S, k).filter(p => V.whereIs(S, p) === 'مسافرخانه').slice(0, 5).map(p => btn(`${p.name}<small>${p.job.name}</small>`, 'ltalk', { i: p.i })).join('') || 'هنوز کسی نیامده؛ عصرها شلوغ می‌شود.'}</div>
      ${here().site === 'village' ? `<h2>کاروان‌سرای خودت</h2><div class="innBox">${innHtml()}</div>` : ''}`;
  },
  biz: (k, t) => {
    const l = life(), mine = l.shops.filter(s => s.key === k), rest = l.shops.filter(s => s.key !== k);
    return `<div class="brand"><label>نام نشان تجاری‌ات <input data-bind="brand" maxlength="24" value="${l.brand.name}" placeholder="مثلاً سفره‌ی باران"></label><span>آوازه ${fa(Math.round(l.brand.fame))} · ${fa(l.shops.length)} شعبه</span></div>
      ${mine.map(s => shopCard(s, t)).join('')}
      <h2>در ${t.name} راه بینداز</h2><div class="grid two2">${Object.entries(V.SHOPS).filter(([id]) => !mine.some(s => s.type === id)).map(([id, x]) => { const c = V.shopCost(S, k, id); return `<div class="card"><div><b>${{ stall: '🍢', rest: '🍽️', store: '🏪', farm: '🌾' }[id]} ${x.name}</b><br><small>${{ stall: 'کوچک و چابک؛ منو و یک آشپز می‌خواهد', rest: 'میزهای بیشتر، سود بیشتر، خرج بیشتر', store: 'خوراک خام را گران‌تر از بازار می‌فروشد', farm: 'بذر بکار، نه روز بعد درو کن' }[id]}<br>اجاره روزی ${fa(x.rent)}</small></div>${btn(`${fa(c)} سکه`, 'lopen', { id }, 'green', S.gold < c)}</div>`; }).join('')}</div>
      ${rest.length ? `<h2>شعبه‌های دیگر</h2><ul class="list">${rest.map(s => `<li>${V.SHOPS[s.type].name} در ${V.townName(S, s.key)} · ${fa(s.last)} · صندوق ${fa(Math.round(s.box))} سکه</li>`).join('')}</ul>` : ''}`;
  },
};
const maxWear = id => LD.TOOLS[id].wear * (life().c.race === 'dwarf' ? 2 : 1);
const fixCost = id => { const t = life().tools[id], m = 1 - t.w / maxWear(id); return m < .04 ? 0 : Math.max(1, Math.round(LD.TOOLS[id].price * m * .35)); };
const upCost = id => Math.round(LD.TOOLS[id].price * life().tools[id].q * .9 + 10);
const menuMax = s => 2 + s.lv * 2;
const CROPS = { seed: ['flour', 'rice', 'oat', 'lentil'], seedveg: ['potato', 'onion', 'tomato', 'cabbage', 'garlic', 'spinach'] };
function shopCard(s, t) {
  const l = life(), up = V.shopCost(S, s.key, s.type, s.lv), head = `<div class="shopHead"><b>${V.SHOPS[s.type].name} · درجه ${fa(s.lv)}</b><span>آوازه ${fa(Math.round(s.fame))} · دیروز: ${fa(s.last)}</span>${s.type === 'farm' ? '' : btn(s.box >= 1 ? `برداشت ${fa(Math.floor(s.box))} سکه` : s.box < 0 ? `بدهی ${fa(Math.ceil(-s.box))}` : 'صندوق خالی', 'lbox', { id: s.id }, 'green', Math.abs(s.box) < 1 || s.box < 0 && S.gold < Math.ceil(-s.box))}${btn(s.lv > 4 ? 'کامل' : `گسترش ${fa(up)}`, 'lgrow', { id: s.id }, '', s.lv > 4 || S.gold < up)}</div>`;
  let body = '';
  if (s.type === 'stall' || s.type === 'rest') body = `<p><b>منو</b> (${fa(s.menu.length)}/${fa(menuMax(s))}): ${s.menu.map((m, i) => btn(`${m.name} ${fa(m.score)} ✕`, 'lmenuOff', { id: s.id, i }, 'ghost small')).join('') || 'خالی. از غذاهای پخته‌ی خودت یکی را نمونه بگذار.'}</p>
      ${s.menu.length < menuMax(s) ? `<p>افزودن: ${l.dishes.filter(d => !s.menu.some(m => m.name === d.name)).map(d => btn(`+ ${d.name} (${fa(d.score)})`, 'lmenuAdd', { id: s.id, i: l.dishes.indexOf(d) }, 'small')).join('') || '<small>غذای تازه‌ای نداری.</small>'}</p>` : ''}
      <p><b>آشپزها:</b> ${s.cooks.map((c, i) => btn(`${c.name} (مهارت ${fa(Math.round(c.skill))}، روزی ${fa(c.wage)}) ✕`, 'lfire', { id: s.id, i }, 'ghost small')).join('') || 'هیچ‌کس.'}</p>
      ${s.cooks.length < s.lv + (s.type === 'rest' ? 2 : 0) ? `<p>جویای کار: ${V.cooks(S, s.key).filter(c => !l.shops.some(x => x.cooks.some(y => y.id === c.id))).map((c, i) => btn(`${c.name}؛ مهارت ${fa(c.skill)}، روزی ${fa(c.wage)}`, 'lhire', { id: s.id, c: c.id }, 'small')).join('')}</p>` : ''}`;
  else if (s.type === 'store') { const ids = [...new Set(l.pack.map(p => p.id))].filter(id => !['water'].includes(id)); body = `<p><b>قفسه:</b> ${Object.entries(s.stock).map(([id, n]) => `${F(id).name} ×${fa(n)}`).join('، ') || 'خالی'}</p><p>بگذار: ${ids.map(id => btn(`${F(id).name} (${fa(V.have(l, id))})`, 'lstock', { id: s.id, f: id }, 'small')).join('') || '<small>خورجینت خالی است؛ از جای ارزان بخر و اینجا بفروش.</small>'}</p>`; }
  else body = s.plot ? `<p>${pictInline(s.plot.crop)} ${F(s.plot.crop).name}: ${fa(Math.min(100, Math.round(s.plot.grow / 9 * 100)))}٪ رسیده ${btn('درو کن', 'lreap', { id: s.id }, 'green small', s.plot.grow < 9)}</p>` : `<p>زمین خالی است. ${Object.entries(CROPS).map(([seed, list]) => V.have(l, seed) >= 2 ? list.map(c => btn(F(c).name, 'lplant', { id: s.id, c, s: seed }, 'small')).join('') : '').join('') || 'دو بسته بذر لازم است؛ از بازار بخر.'}</p>`;
  return `<div class="shopCard">${head}${body}</div>`;
}
const pictInline = id => `<span class="pin">${pict(id)}</span>`;
const shopOf = d => life().shops.find(s => s.id === +d.id);

function buyFood(id, n) {
  const k = lifeKey(); let got = 0, paid = 0; if (!inLifeTown() || !openHour() || !V.shelves(S, k).includes(id)) return 0;
  while (got < n && V.stockOf(S, k, id) > 0) { const c = V.buyAt(S, k, id); if (S.gold < c) break; S.gold -= c; paid += c; V.trade(S, k, id, 1); V.add(life(), id, 1, S.day); got++; }
  if (got) { spend(4); say(`${got} ${F(id).name} خریدی، ${paid} سکه.`); skillUp('trade', .4 * got + paid / 25); Sound.play('coin'); } return got;
}
function sellFood(id, n) {
  const k = lifeKey(); let got = 0, sum = 0; if (!openHour()) return say('خریدارها خواب‌اند.', 'bad');
  while (got < n && V.have(life(), id)) { const c = V.sellAt(S, k, id); if (!c) break; V.take(life(), id, 1); S.gold += c; sum += c; V.trade(S, k, id, -1); got++; }
  if (got) { spend(4); say(`${got} ${F(id).name} فروختی، ${sum} سکه.`); skillUp('trade', .4 * got + sum / 25); Sound.play('coin'); } else say('چیزی از آن نداری، یا کسی پولی برایش نمی‌دهد.', 'bad');
}

/* ---------- گفت‌وگو ---------- */
let talkP = null, chat = [], nextQ = [], offer1 = null;
const talkWith = () => V.npc(S, lifeKey(), talkP);
function openTalk(i, topic) { talkP = +i; chat = []; nextQ = []; offer1 = null; hear(topic || 'greet'); }
/* سه موضوع به خود بازی می‌رسند، نه به حرف */
function hear(topic, arg = {}) {
  const p = talkWith();
  if (topic === 'board') { closeModal(); townTab = 'board'; return go('lTown'); }
  if (topic === 'dowork') { closeModal(); return doIt({ do: 'work', who: p.i }); }
  if (topic === 'contract') return askContract(p);
  const r = TALK.reply(S, p, topic, arg); spend(6); if (life().dead) { closeModal(); return after(); }
  chat.push(['', r.text]); nextQ = r.next || []; say(`${p.name}: ${r.text}`); drawTalk();
}
function askContract(p) {
  const r = V.contract(S, p); if (r.text) { chat.push(['', r.text]); nextQ = [['«باشد. چه خبر؟»', 'news'], ['«چه کنم که اعتماد کنی؟»', 'advice']]; return drawTalk(); }
  offer1 = r; chat.push(['', `«هفته‌ای ${r.n} واحد ${F(r.item).name}، ${r.gold} سکه. دو بار نرسد، تمام.»`]); drawTalk();
}
function talkFree(raw) { const text = esc(raw).trim(); if (!text) return; chat.push(['me', text]); const c = TALK.understand(text, S, talkWith()); hear(c.topic, c.arg || {}); }
let talkMore = false;
function drawTalk() {
  const l = life(), p = talkWith(), T1 = (id, t, g) => btn(gl(g) + t, 'lsay', { id }, 'small'), like = Math.max(0, Math.min(100, 50 + p.like / 2)), tr = Math.max(0, Math.min(100, 50 + p.trust / 2));
  const lines = offer1 ? btn('دست می‌دهم', 'lsign', {}, 'line yes') + btn('«نه، این بار نه.»', 'lnosign', {}, 'line') : nextQ.map(([label], i) => btn(label, 'lnext', { i }, 'line')).join('');
  pop(`<div class="scene talk"><aside><img src="img/c${faceOf(p)}.jpg" alt=""><h2>${p.name}</h2><p>${p.job.name}، ${LD.RACES[p.race].name}، ${fa(p.age)} ساله<br>${p.temper.name}. ${V.view(p)}</p>${bar('اعتماد', tr, '#3f9f9a', fa(p.trust.toFixed(0)))}${bar('مهر', like, '#b3553a', fa(p.like.toFixed(0)))}${p.mem.length ? `<ul class="mem">${p.mem.slice(0, 3).map(m => `<li>روز ${fa(m[0])}، ${fa(m[1])}</li>`).join('')}</ul>` : ''}</aside>
    <div class="talkMain"><div class="chat" id="chat">${chat.slice(-9).map(([w, t], i, a) => `<p class="${w} ${i === a.length - 1 ? 'new' : ''}">${fa(t)}</p>`).join('')}</div>
    <div class="lines">${lines}</div>
    ${talkMore ? `<div class="tops">${T1('news', 'چه خبر؟', 'here')}${T1('self', 'از خودت بگو', 'person' in GLYPH ? 'person' : 'self')}${T1('wish', 'آرزو', 'star')}${T1('joke', 'شوخی', 'spark')}${T1('recipe', 'دستور غذا', 'book')}${T1('contract', 'قرارداد', 'note')}${T1('partner', 'شراکت', 'hand')}${T1('join', 'همسفر شو', 'road')}${p.trust < 0 ? T1('sorry', 'عذر خواستن', 'heart') : ''}${l.dishes.slice(0, 3).map((d, i) => btn(`${gl('bowl')}${d.name} بده`, 'lgiveDish', { i }, 'small')).join('')}${btn(gl('coin') + '۵ سکه بده', 'lgiveGold', { n: 5 }, 'small', S.gold < 5)}${btn(gl('coin') + '۲۵ سکه', 'lgiveGold', { n: 25 }, 'small', S.gold < 25)}</div>` : ''}
    <form id="tForm" class="lAsk">${btn(talkMore ? 'کمتر' : 'بیشتر', 'lmore', {}, 'ghost')}<input id="tSay" maxlength="120" autocomplete="off" placeholder="یا با زبان خودت بگو"><button class="green">بگو</button>${btn('خداحافظ', 'ltalkEnd', {}, 'ghost')}</form></div></div>`);
  const c = $('#chat'); if (c) c.scrollTop = c.scrollHeight;
}

/* ---------- آشپزخانه ---------- */
const newKit = () => ({ items: [], method: 'kebab', wash: true, cut: 1, rest: 0, clean: false, plate: false, batch: 1 });
let kit = newKit();
const cookable = id => !['wood', 'charcoal', 'seed', 'seedveg', 'water'].includes(id);
/* آتش از کجا می‌آید؟ */
function stove() { const l = life(), k = lifeKey(); if (l.shops.some(s => s.key === k && (s.type === 'stall' || s.type === 'rest'))) return ['اجاق خودت', 0]; if (inLifeTown()) return ['اجاق مسافرخانه', 1]; if (l.fire > 0) return ['آتش اردو', 0]; return null; }
function drawCook() {
  const el = $('#lCook'); el.style.backgroundImage = `url(img/life/${inLifeTown() ? 'kitchen' : 'camp'}.jpg)`;
  const l = life(); kit.items = kit.items.filter((id, i) => kit.items.slice(0, i + 1).filter(x => x === id).length * kit.batch <= V.have(l, id));
  paint('lCook', `${subs([['make', 'پختن'], ['dishes', `غذاها (${fa(l.dishes.reduce((s, d) => s + d.n, 0))})`], ['recipes', `دستورها (${fa(l.book.length)})`]], cookTab, 'lcookTab')}<span class="news">${stove() ? stove()[0] + (stove()[1] ? ' (۱ سکه)' : '') : 'آتشی روشن نیست؛ فقط خوراک سرد'} · ${clockText(l.min)}</span></div>` + ({ make: cookMake, dishes: cookDishes, recipes: cookBook })[cookTab](), cookTab);
}
function cookMake() {
  const l = life(), ids = [...new Set(l.pack.map(p => p.id))].filter(cookable), m = LD.METHODS[kit.method], items = kit.items, r = items.length ? V.match(items, kit.method) : null, tool = V.bestTool(l, m), poison = items.map(id => F(id).monster).filter(b => b && LD.MONSTERS[b].poison)[0], knows = poison && (l.seen[poison] || l.gifts.eye !== undefined);
  const T1 = (k, v, t, off) => btn(t, 'lkit', { k, v }, String(kit[k]) === String(v) ? 'on small' : 'small', off), ready = items.length && V.canUse(l, m) && (m.id === 'raw' || stove());
  const why = !items.length ? 'مواد را انتخاب کن' : !V.canUse(l, m) ? `ابزار لازم: ${m.tools.map(t => LD.TOOLS[t].name).join(' یا ') || 'نیروی جادو'}` : !ready ? 'آتش روشن کن' : '';
  return `<div class="kitchen"><div class="scroll panel pantry"><h2>انبار خوراک</h2><div class="cells">${ids.map(id => { const n = V.have(l, id) - items.filter(x => x === id).length * kit.batch, p = l.pack.filter(x => x.id === id).sort((a, b) => a.born - b.born)[0], fr = V.freshness(S, p); return `<button data-act="lput" data-id="${id}" ${n >= kit.batch ? '' : 'disabled'}>${pict(id)}<small>${F(id).name}</small><i>${fa(n)}</i><em style="width:${fr * 100}%"></em></button>`; }).join('') || emptyNote('خورجینت خالی است.')}</div></div>
    <div class="panel plan"><div class="pot">${items.map((id, i) => `<button data-act="ltake" data-i="${i}">${pict(id)}</button>`).join('') || '<span>تا ۸ ماده را از انبار بردار</span>'}</div>
    <div class="guess">${!items.length ? '&nbsp;' : r ? (l.book.includes(r.id) ? `🍽️ ${r.name} — ${r.note}` : '✨ دستت به چیزی آشنا می‌خورد…') : 'ترکیب خودت'}${knows ? `<br><b class="bad">⚠️ زهر در ${LD.MONSTERS[poison].poison}. ${LD.MONSTERS[poison].prep}</b>` : ''}</div>
    <div class="tops">${Object.values(LD.METHODS).map(x => btn(`${x.name}${V.canUse(l, x) ? '' : ' 🔒'}`, 'lkit', { k: 'method', v: x.id }, `small ${kit.method === x.id ? 'on' : ''}`)).join('')}</div>
    <div class="prep"><span>شستن</span>${T1('wash', true, 'بشوی')}${T1('wash', false, 'نه')}<span>برش</span>${T1('cut', 0, 'درشت')}${T1('cut', 1, 'خرد', !l.tools.knife && !l.tools.cleaver)}${T1('cut', 2, 'ظریف', !l.tools.cleaver)}</div>
    <div class="prep"><span>خواباندن</span>${T1('rest', 0, 'بی‌درنگ')}${T1('rest', 30, 'نیم ساعت')}${T1('rest', 90, '۹۰ دقیقه')}<span>آراستن</span>${T1('plate', true, 'با حوصله')}${T1('plate', false, 'ساده')}</div>
    <div class="prep"><span>اندازه</span>${[1, 2, 4].map(n => T1('batch', n, ['یک بار', '', 'دو برابر', '', 'چهار برابر'][n === 1 ? 0 : n], items.some(id => items.filter(x => x === id).length * n > V.have(l, id)))).join('')}</div>
    ${items.some(id => F(id).monster) ? `<div class="prep"><span>زهرزدایی</span>${T1('clean', true, 'بله (۲۰ دقیقه)')}${T1('clean', false, 'نه')}</div>` : ''}
    <div class="row">${btn(ready ? `🔥 بپز — ${spanText(V.cookTime(l, kit))}` : why, 'lcook', {}, 'green', !ready)}${btn('از نو', 'lkitNew', {}, 'ghost')}</div><small class="fact">${tool ? `با ${LD.TOOLS[tool].name}` : m.id === 'flame' ? '۱۵ نیرو می‌برد' : 'با دست'}${m.lo ? ` · دمای درست ${fa(m.lo)} تا ${fa(m.hi)} درجه` : ''}</small></div></div>`;
}
const qBars = d => Object.entries({ taste: 'مزه', aroma: 'عطر', look: 'ظاهر', nutri: 'قوت', craft: 'اجرا' }).map(([k, n]) => bar(n, d.q[k], '#c9773f')).join('');
function cookDishes() {
  const l = life(); if (!l.dishes.length) return sBody(emptyNote('هنوز چیزی نپخته‌ای. بوی خوش از پختن می‌آید، نه از انتظار.'));
  return sBody(`<div class="grid two2">${l.dishes.map((d, i) => `<div class="card dish">${LIFE_ART.plate(d)}<div><b>${d.name}</b> ×${fa(d.n)} · ${fa(d.score)} ${V.grade(d.score)}<br><small>${tasteWord(d.taste)}${d.magic ? ` · ✨ ${d.magic}` : ''}${S.day - d.born > 1 ? ` · ${fa(S.day - d.born)} روزه` : ''}</small><div class="q5">${qBars(d)}</div></div><div class="two">${btn('بخور', 'leat', { i }, 'green')}${Object.keys(l.pals).filter(x => !palFar(x)).map(x => btn(LD.PALS[x].name, 'lfeed', { id: x, i }, 'ghost')).join('')}</div></div>`).join('')}</div>`);
}
function cookBook() {
  const l = life(), all = Object.values(LD.RECIPES), known = all.filter(r => l.book.includes(r.id));
  return sBody(`<p>دستورها نقطه‌ی شروع‌اند، نه قفس. ${fa(known.length)} از ${fa(all.length)}؛ بقیه را از مردم، دیوار سیاه‌چال‌ها یا آزمودن پیدا کن.</p><div class="grid two2">${known.map(r => `<div class="card"><div><b>${r.name}</b> <small>${r.methods.map(m => LD.METHODS[m].name).join(' / ')}</small><br><small>${r.need.map(n => n.map(V.needName).join(' یا ')).join(' + ')}<br>${r.note}</small></div>${btn('بچین', 'lrecipe', { id: r.id })}</div>`).join('')}</div>`);
}
/* پختن: دما را در بازه نگه دار و به‌موقع از آتش بردار */
let heat = null;
function startCook() {
  const l = life(), m = LD.METHODS[kit.method], st = stove(); if (m.id !== 'raw' && !st) return; if (m.id !== 'raw' && st[1] && S.gold < st[1]) return toast('یک سکه برای اجاق لازم است.');
  if (m.id === 'raw') return finishCook({ acc: .75, done: 1 });
  const [lo, hi] = V.zone(l, m), from = lo - (hi - lo) * 1.1 - 14, to = hi + (hi - lo) * 1.1 + 14, u = x => (x - from) / (to - from);
  heat = { a: u(lo), b: u(hi), t: .12, v: 0, hold: false, done: 0, good: 0, time: 0, last: performance.now(), from, to };
  pop(`<h2>${m.name}</h2><p>دما را در بازه‌ی طلایی نگه دار؛ وقتی خط پخت به ستاره رسید از آتش بردار.</p><div id="heat"><div id="hGood" style="left:${heat.a * 100}%;width:${(heat.b - heat.a) * 100}%"></div><div id="hNow"></div></div><div class="heatRow"><span id="hDeg"></span><div class="pan" id="hPan">${LIFE_ART.plate({}, kit.items)}</div><span id="hTxt">خام</span></div><div id="hDone"><b></b><i>★</i></div>
    <div class="row"><button class="red" id="hHold">🔥 بدم (نگه دار)</button>${btn('🍽️ از آتش بردار', 'lserve', {}, 'green')}</div>`);
  const h = heat, tick = now => {
    if (heat !== h || !$('#heat')) { if (heat === h) heat = null; return; }
    const dt = Math.min(.05, (now - h.last) / 1000); h.last = now; h.v += ((h.hold ? .42 : -.3) - h.v) * Math.min(1, dt * 4); h.t = Math.max(0, Math.min(1, h.t + h.v * dt));
    const ok = h.t >= h.a && h.t <= h.b; h.time += dt; if (ok) h.good += dt; h.done += dt / 7 * (ok ? 1 : h.t < h.a ? .3 * h.t / h.a : 1.9);
    $('#hNow').style.left = h.t * 100 + '%'; $('#hDeg').textContent = fa(Math.round(h.from + (h.to - h.from) * h.t)) + '°'; $('#hDone b').style.width = Math.min(100, h.done / 1.6 * 100) + '%'; $('#hTxt').textContent = h.done < .5 ? 'خام' : h.done < .85 ? 'نیم‌پز' : h.done < 1.15 ? 'به‌اندازه!' : h.done < 1.4 ? 'زیادی' : 'می‌سوزد!'; $('#hPan').style.filter = `brightness(${Math.max(.35, 1.1 - Math.max(0, h.done - .9) * .8)})`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
for (const [ev, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) document.addEventListener(ev, e => { if (heat && (!on || e.target.id === 'hHold')) heat.hold = on; });
function finishCook(run) {
  const l = life(), m = LD.METHODS[kit.method], st = stove(), tool = V.bestTool(l, m), min = V.cookTime(l, kit), plan = { ...kit, run }, d = V.cook(S, plan); d.items = kit.items.slice(0, 4);
  heat = null; if (m.id !== 'raw' && st) S.gold -= st[1]; for (const id of kit.items) V.take(l, id, kit.batch); if (tool) wearSay(tool); if (kit.cut && l.tools[kit.cut > 1 ? 'cleaver' : 'knife']) wearSay(kit.cut > 1 ? 'cleaver' : 'knife'); if (l.tools.board) wearSay('board'); if (m.id === 'flame') { l.need.mana = Math.max(0, l.need.mana - 15); skillUp('magic', 5); }
  spend(min, { fire: true }); if (l.dead) return after(); l.dishes.push(d); const isNew = d.recipe && !l.book.includes(d.recipe); if (isNew) l.book.push(d.recipe); const rec = d.score > l.best; l.best = Math.max(l.best, d.score); V.useGift(l, 'hand', 1);
  say(`${d.name}. ${run.done > 1.35 ? 'لبه‌هایش سیاه شده و دود اشکت را درآورده.' : run.done < .7 ? 'هنوز دلش سرد است.' : d.score >= 75 ? 'بخارش که بلند می‌شود، حرف‌ها نیمه‌تمام می‌مانند.' : d.score >= 55 ? 'رنگش درست است و بویش راه افتاده.' : 'غذاست. کسی نمی‌تواند انکارش کند.'} ${d.n} پرس، کیفیت ${d.score}.`); skillUp('cook', 5 + d.score / 9 + (isNew ? 12 : 0)); kit = newKit(); Sound.play(d.score > 60 ? 'magic' : 'tap');
  if (!palFar('akhgar') && Math.random() < .5) say(d.score > 65 ? 'اخگرک یک لقمه دزدید. «بد نیست. یعنی قابل تحمل.»' : 'اخگرک آهی کشید که جرقه داشت.');
  pop(`<div class="served"><div class="big">${LIFE_ART.plate(d)}</div><div><h2>${d.name}</h2><p>${isNew ? '✨ دستور تازه‌ای کشف کردی! ' : ''}<b>${V.grade(d.score)}</b> · ${fa(d.score)} از ۱۰۰${rec ? ' · بهترین کار تو تا امروز' : ''}</p>${qBars(d)}<p><small>${fa(d.n)} پرس · ارزش هر پرس ${fa(d.value)} سکه · ${tasteWord(d.taste)}${d.magic ? ` · ✨ ${d.magic}` : ''}</small></p>${d.risk > .3 ? `<p class="bad">⚠️ ${l.gifts.eye !== undefined || V.skill(l, 'lore') > 3 ? `خطر: ${d.why}` : 'چیزی در بویش درست نیست.'}</p>` : ''}</div></div><div class="row">${btn('همین حالا بخور', 'leat', { i: l.dishes.length - 1 }, 'green')}${btn('نگهش دار', 'close', {}, 'ghost')}</div>`);
  cookTab = 'make'; refresh();
}

/* ---------- خورجین ---------- */
const MIRROR_TOOL = { tool: ['cut', 'prep', 'pan', 'pot', 'grill', 'steam', 'oven', 'smoke', 'serve'], camp: ['camp', 'wear', 'arms', 'gather'] };
function drawBag() {
  const l = life(); $('#lBag').style.backgroundImage = `url(img/life/${bagTab === 'mirror' ? 'summon' : bagTab === 'tools' ? 'workshop' : 'camp'}.jpg)`; if (bagTab === 'mirror' && l.gifts.shelf === undefined) bagTab = 'pack';
  const w = V.weight(l), cap = V.capacity(l);
  paint('lBag', `${subs([['pack', 'خوراک'], ['vials', `معجون و آبگون (${fa(S.potions.length + Object.values(S.waters).reduce((a, b) => a + b, 0))})`], ['herbs', 'گیاه و ماده'], ['tools', 'ابزارها'], ...(l.gifts.shelf === undefined ? [] : [['mirror', 'طاقچه‌ی دوردنیا']])], bagTab, 'lbagTab')}<span class="news">بار ${fa((w / 1000).toFixed(1))} از ${fa((cap / 1000).toFixed(0))} کیلو${w > cap ? ' · سنگینی؛ کند و خسته راه می‌روی' : ''}${bagTab === 'mirror' ? ` · سقف خرید امروز ${fa(Math.round(V.mirrorLeft(S)))} سکه` : ''}</span></div>` + sBody(BAG[bagTab](l)), bagTab + mirrorCat);
}
const BAG = {
  vials: () => { const w = Object.values(AB.LIST).filter(x => S.waters[x.id] > 0); return `${S.potions.length ? `<h2>معجون‌ها</h2><div class="grid two2">${S.potions.map((p, i) => `<div class="card">${bottle(p.effects)}<div><b>${potionName(p)}</b><br><small>${p.effects.map(e => `${A.info(e.id).name} ${fa(e.tier)}`).join('، ')}. ارزش ${fa(L.potionValue(p.effects))}</small></div>${btn('بنوش', 'potionDrink', { i }, 'green')}</div>`).join('')}</div>` : ''}${w.length ? `<h2>آبگون‌ها</h2><div class="grid two2">${w.map(x => `<div class="card">${vial(x.color)}<div><b>${x.name}</b> ×${fa(S.waters[x.id])}<br><small>${x.use}</small></div>${btn(x.id === 'golab' ? 'بزن' : 'بنوش', 'waterUse', { id: x.id }, 'green')}</div>`).join('')}</div>` : ''}${S.potions.length || w.length ? '<p><small>معجون‌ها را به مشتری بفروش، به موجودات بده، یا خودت بنوش: شفا زخم را می‌بندد، آتش گرمت می‌کند، سرعت پایت را سبک.</small></p>' : emptyNote(S.attar ? 'هنوز شیشه‌ای نداری. هاون و دیگ و انبیق در «پیشه‌ها» منتظرند.' : 'شیشه‌ای نداری. اگر روزی هوس عطاری کردی، کلید عطارخانه در کاریز است.')}`; },
  herbs: () => { const ids = Object.keys(S.inv).filter(id => S.inv[id] > 0 && ing(id)); return ids.length ? `<div class="grid">${ids.map(id => `<div class="card">${icon(id)}<div><b>${ing(id).name}</b> ×${fa(S.inv[id])}</div></div>`).join('')}</div><p><small>در «بازار گیاه» می‌فروشی و در «هاون و دیگ» معجونش می‌کنی.</small></p>` : emptyNote('گیاهی در کیفت نیست.'); },
  pack: l => {
    const ids = [...new Set(l.pack.map(p => p.id))], food = ids.map(id => { const f = F(id), p = l.pack.filter(x => x.id === id).sort((a, b) => a.born - b.born)[0], fr = V.freshness(S, p), raw = f.role === 'protein' && !['jerky', 'sausage', 'tofu', 'egg'].includes(id); return `<div class="card">${pict(id)}<div><b>${f.name}</b> ×${fa(V.have(l, id))}<br><small>${f.monster && l.seen[f.monster] ? `${LD.MONSTERS[f.monster].texture}؛ ${LD.MONSTERS[f.monster].aroma}${LD.MONSTERS[f.monster].poison ? ` · زهر: ${LD.MONSTERS[f.monster].poison}` : ''}` : `${tasteWord(f.taste) || '—'}${raw ? ' · خام' : ''}`} · ${fr > .7 ? 'تازه' : fr > .35 ? 'خوب' : 'رو به گندیدن'}</small></div><div class="two">${f.fill + f.water > 0 && cookable(id) || id === 'water' ? btn(f.role === 'drink' || id === 'water' ? 'بنوش' : 'بخور', 'lsnack', { id }, raw ? '' : 'green') : ''}${btn('دور بریز', 'ldrop', { id }, 'ghost')}</div></div>`; });
    return ids.length ? `<div class="grid">${food.join('')}</div>` : emptyNote('خورجینت سبک است. زیادی سبک.');
  },
  tools: l => Object.keys(LD.TOOLS).length && `<p>${fa(Object.keys(l.tools).length)} از ${fa(Object.keys(LD.TOOLS).length)} ابزار. تعمیر و آب‌دیده کردن در ابزارخانه‌ی آبادی‌ها.</p><div class="grid tools">${Object.values(LD.TOOLS).sort((a, b) => !!l.tools[b.id] - !!l.tools[a.id]).map(t => { const o = l.tools[t.id]; return `<div class="card toolCard ${o ? '' : 'none'}">${pict(t.id)}<div><b>${t.name}</b> ${o ? '★'.repeat(o.q) : ''}<br><small>${t.desc}${o ? '' : ` · ${{ l: 'فقط در ابزارخانه‌ها', f: 'فقط در طاقچه‌ی دوردنیا', b: 'ابزارخانه یا طاقچه' }[t.where]}`}</small>${o ? bar('سالم', o.w / maxWear(t.id) * 100, '#8a6440') : ''}</div></div>`; }).join('')}</div>`,
  mirror: l => {
    const list = MIRROR_TOOL[mirrorCat] ? Object.values(LD.TOOLS).filter(t => MIRROR_TOOL[mirrorCat].includes(t.kind) && t.where !== 'l') : Object.values(LD.FOOD).filter(f => f.cat === mirrorCat && !['l', 'x'].includes(f.where)), left = V.mirrorLeft(S);
    return `<div class="tops cats">${Object.entries(LD.CATS).map(([id, n]) => btn(n, 'lcat', { id }, `small ${mirrorCat === id ? 'on' : ''}`)).join('')}</div><div class="grid">${list.map(f => { const c = V.mirrorPrice(f.id), tool = !!LD.TOOLS[f.id]; return `<div class="card ${tool ? 'toolCard' : ''}">${pict(f.id)}<div><b>${f.name}</b><br><small>${tool ? f.desc : `${tasteWord(f.taste) || '—'} · ${f.days > 300 ? 'ماندگار' : fa(f.days) + ' روز'}`} · ${fa(f.weight)} گرم</small></div><div class="two">${tool && l.tools[f.id] ? '<i class="tag low">داری</i>' : btn(`${fa(c)} سکه`, 'lmirror', { id: f.id, n: 1 }, 'green', S.gold < c || left < c)}${tool ? '' : btn('×۵', 'lmirror', { id: f.id, n: 5 }, 'ghost', S.gold < c * 5 || left < c * 5)}</div></div>`; }).join('')}</div><p><small>سکه را روی طاقچه می‌گذاری، پلک می‌زنی، و چیزی از جهانی دیگر جایش نشسته. سقف روزانه با کار کردن با آن بیشتر می‌شود.</small></p>`;
  },
};

/* ---------- دفتر خود ---------- */
function drawSelf() {
  $('#lSelf').style.backgroundImage = 'url(img/life/summon.jpg)';
  paint('lSelf', `${subs([['me', 'من'], ['pals', 'همراهان'], ['beasts', 'جانورنامه'], ['days', 'تقویم'], ['guide', 'راهنما']], selfTab, 'lselfTab')}</div>` + sBody(SELF[selfTab](life())), selfTab);
}
const SELF = {
  me: l => { const c = l.c; return `<h2>${c.first} ${c.last}</h2><p>${fa(c.age + Math.floor((S.day - 1) / 360))} ساله، ${LD.RACES[c.race].name} از ${c.land}. ${c.trait}${c.look ? '؛ ' + c.look : ''}. هدفش: ${c.short}؛ روزی، ${c.long}.</p>
    <h2>مهارت‌ها</h2><div class="grid two2">${Object.values(LD.SKILLS).map(k => { const v = V.skill(l, k.id), a = v * v * 10, b = (v + 1) ** 2 * 10; return `<div class="card"><div><b>${k.icon} ${k.name} ${fa(v)}</b> <small>${k.desc}</small>${bar('', (l.skills[k.id] - a) / (b - a) * 100, '#c9773f', `${fa(Math.round(l.skills[k.id] - a))}/${fa(b - a)}`)}</div></div>`; }).join('')}</div>
    <h2>هدیه‌های نگهبانان</h2><div class="grid two2">${Object.keys(l.gifts).map(id => { const g = LD.GIFTS[id], v = V.gift(l, id); return `<div class="card"><span class="good">${g.icon}</span><div><b>${g.name} · سطح ${fa(v)}</b><br><small>${g.desc}. ${g.up}.${g.cost ? ` هر بار ${fa(g.cost)} نیرو.` : ''}</small></div></div>`; }).join('')}</div>`; },
  pals: l => { const mine = Object.keys(l.pals); return (mine.length ? mine.map(id => { const p = l.pals[id], q = LD.PALS[id]; return `<div class="card palCard"><img src="img/life/${id}.jpg" alt=""><div><b>${q.name}</b> <small>${q.kind}${p.away ? ` · رفته، روز ${fa(p.away)} برمی‌گردد` : ''}</small>${bar('پیوند', p.bond, '#b3362a')}${bar('گرسنگی', p.hunger, '#c98a3a')}<small>${q.role}<br>${p.mem.length ? 'یادش مانده: ' + p.mem.slice(0, 3).map(m => fa(m[1])).join('، ') : ''}</small></div><div class="two">${btn('حرف بزن', 'lpalTalk', { id }, '', !!p.away)}${l.dishes.slice(0, 3).map((d, i) => btn(`🍲 ${d.name}`, 'lfeed', { id, i }, 'green', !!p.away)).join('')}</div></div>`; }).join('') : emptyNote('هنوز تنها سفر می‌کنی. بعضی‌ها با بوی غذا می‌آیند، بعضی با باران.')) + (l.party.length ? `<h2>همسفرها</h2>${l.party.map((p, i) => `<div class="card"><div><b>${p.name}</b> <small>${LD.JOBS[p.job].name} · روزی ${fa(p.wage)} سکه</small></div>${btn('خداحافظی', 'lpartyOff', { i }, 'ghost')}</div>`).join('')}` : ''); },
  beasts: l => `<p>${fa(Object.keys(l.seen).length)} از ${fa(Object.keys(LD.MONSTERS).length)} موجود را شناخته‌ای.</p><div class="grid bestiary">${Object.values(LD.MONSTERS).map(m => l.seen[m.id] ? `<div class="card"><span class="mini">${LIFE_ART.beast(m.id)}</span><div><b>${m.name}</b> <small>توان ${fa(m.power)}</small><br><small>${m.texture}؛ ${m.aroma}. ${m.prep}.${m.poison ? ` <b class="bad">زهر: ${m.poison}</b>` : ''}${m.magic ? ` ✨ ${m.magic}` : ''} · شکار ${fa(l.slain[m.id] || 0)}</small></div></div>` : `<div class="card unknown"><span class="mini">${LIFE_ART.beast(m.id)}</span><div><b>؟</b><br><small>${m.lands.map(x => (W.BIOMES[x] || { name: { cave: 'غار', dungeon: 'سیاه‌چال', magic: 'جنگل جادویی', lake: 'رود و دریاچه', dragon: 'قلمرو اژدران', forbidden: 'منطقه‌ی ممنوعه' }[x] }).name).join('، ')}</small></div></div>`).join('')}</div>`,
  days: l => { const d = V.date(S.day), first = S.day - d.d + 1; return `<h2>${LD.WEEK[d.week]}، ${fa(d.d)} ${LD.MONTHS[d.month]}، سال ${fa(d.year)} · ${LD.SEASONS[d.season]}</h2><p>${clockText(l.min)} · ${skyNow().icon} ${skyNow().name} · طلوع ۰۵:۳۰، غروب ۱۹:۳۰</p><div class="cal">${LD.WEEK.map(w => `<b>${w}</b>`).join('')}${Array.from({ length: V.date(first).week }, () => '<span></span>').join('')}${Array.from({ length: 30 }, (_, i) => { const day = first + i, w = V.date(day).week, q = l.quests.some(x => x.until === day), c = l.contracts.some(x => x.next === day); return `<span class="${i + 1 === d.d ? 'now' : ''}">${fa(i + 1)}<small>${w === 4 ? 'بازار' : w === 6 ? 'مسابقه' : ''}${q ? ' ⌛' : ''}${c ? ' 📜' : ''}</small></span>`; }).join('')}</div>`; },
  guide: () => `<h2>چگونه زندگی کنی</h2><ul class="list"><li>در صفحه‌ی «زندگی» هر کاری را <b>به فارسی بنویس</b>: «۳ فرسخ برو شمال»، «با نانوا حرف بزن»، «دو نان بخر»، «۶ ساعت بخواب». دکمه‌ها فقط پیشنهادند.</li><li>هر کار <b>زمان</b> می‌برد. گرسنگی، تشنگی، سرما، خستگی و چرک واقعی‌اند.</li><li>غذا بپز، بخور، بفروش، یا با مردم و همراهان قسمت کن. گوشت هیولا شاید زهر داشته باشد؛ اول وراندازش کن.</li><li>مردم <b>یادشان می‌ماند</b>. اعتماد، دستور غذا، قرارداد، شراکت و همسفر می‌آورد.</li><li>«پیشه‌ها» در همه‌ی کارهاست: <b>عطاری</b> (معجون و آبگون)، آشپزی، بازرگانی، شکار، کشت و افسانه‌جویی. هر چند تا خواستی با هم.</li><li>معجون و آبگون را می‌شود فروخت، بخشید یا نوشید. دکه، رستوران، ارابه و کشتی وقتی نیستی هم کار می‌کنند.</li><li>هیچ مأموریتی بی‌پذیرش تو آغاز نمی‌شود و هیچ راهی اجباری نیست.</li></ul>`,
};

/* ---------- فرمان‌ها ---------- */
const lifeTabs = (k, set) => d => { set(d.id); Sound.play('tap'); refresh(); };
Object.assign(ACTIONS, {
  ltown: lifeTabs('t', v => { townTab = v; }), lcookTab: lifeTabs('c', v => { cookTab = v; }), lbagTab: lifeTabs('b', v => { bagTab = v; }), lselfTab: lifeTabs('s', v => { selfTab = v; }), lcat: lifeTabs('m', v => { mirrorCat = v; }), ltoolTab: lifeTabs('o', v => { toolTab = v; }),
  lbuy: d => { buyFood(d.id, +d.n); after(); }, lsellFood: d => { sellFood(d.id, +d.n); after(); },
  lsellAll: d => { const x = life().dishes[+d.i]; if (!x) return; const old = S.gold, n = x.n; let k = 0; while (x.n > 0 && k < n && openHour()) { S.gold += V.dishPrice(S, lifeKey(), x); V.trade(S, lifeKey(), 'dish', -1); life().brand.fame = Math.max(0, life().brand.fame + (x.score - 45) / 60); dropDish(x); k++; spend(8); if (life().dead) return after(); } if (!k) return toast('این ساعت خریداری نیست.'); say(`${k} پرس ${x.name} را روی هم ${S.gold - old} سکه فروختی. هر چه دیگ خالی‌تر می‌شد، چانه‌ها بیشتر می‌شد.`); skillUp('trade', 2 + k); Sound.play('coin'); after(); },
  lsellDish: d => { const x = life().dishes[+d.i]; if (!x) return; const g = V.dishPrice(S, lifeKey(), x); S.gold += g; V.trade(S, lifeKey(), 'dish', -1); life().brand.fame = Math.max(0, life().brand.fame + (x.score - 45) / 60); spend(12); say(`یک پرس ${x.name} را ${g} سکه فروختی.${x.score > 70 ? ' خریدار برگشت و پرسید فردا هم هستی؟' : ''}`); skillUp('trade', 2); dropDish(x); Sound.play('coin'); after(); },
  lsellMat: d => { const l = life(); if (!l.mats[d.id]) return; const g = Math.round(V.matPrice(d.id) * V.town(S, lifeKey()).rich); l.mats[d.id]--; S.gold += g; skillUp('trade', 2); toast(`+${fa(g)} سکه`); Sound.play('coin'); after(); },
  lbuyTool: d => { const k = lifeKey(), c = V.buyAt(S, k, d.id); if (S.gold < c || life().tools[d.id]) return; S.gold -= c; V.getTool(life(), d.id); spend(6); say(`${LD.TOOLS[d.id].name} را خریدی، ${c} سکه. در دستت درست می‌نشیند.`); skillUp('trade', 1 + c / 30); Sound.play('coin'); after(); },
  lfix: d => { const c = fixCost(d.id); if (!c || S.gold < c) return; S.gold -= c; life().tools[d.id].w = maxWear(d.id); spend(30); toast(`${LD.TOOLS[d.id].name} مثل روز اول شد.`); after(); },
  lupTool: d => { const c = upCost(d.id), t = life().tools[d.id]; if (S.gold < c || t.q > 3) return; S.gold -= c; t.q++; t.w = maxWear(d.id); spend(60); say(`${LD.TOOLS[d.id].name} از کوره بیرون آمد، سخت‌تر و خوش‌دست‌تر.`, 'up'); Sound.play('magic'); after(); },
  lquest: d => { const q = V.accept(S, d.id); if (!q) return; spend(5); say(`به ${q.who} قول دادی: ${q.text}. ${q.until - S.day} روز وقت داری.`); toast('پذیرفتی.'); after(); },
  lquestDone: d => { const q = life().quests.find(x => x.id === d.id); if (!q || !V.ready(S, q)) return; if (q.type === 'help') spend(q.hours * 60); const m = V.complete(S, d.id); say(`${q.who}: «قولت قول است.» ${q.gold} سکه در دستت گذاشت.`, 'up'); say(m, 'up'); Sound.play('coin'); after(); },
  lcontest: d => { const x = life().dishes[+d.i]; if (!x) return; spend(120); if (life().dead) return after(); const r = V.contest(S, lifeKey(), x); dropDish(x); say(`مسابقه: رتبه‌ی ${r.rank}. ${r.prize ? `${r.prize} سکه جایزه.` : 'دست خالی، اما با چیزی که یاد گرفتی.'}`, 'up'); say(r.learnt, 'up'); modal(`<h2>🏆 ${r.rank === 1 ? 'بردی!' : `رتبه‌ی ${fa(r.rank)}`}</h2><p>داورها قاشق‌ها را زمین می‌گذارند.</p><ul class="list">${r.list.map((z, i) => `<li>${fa(i + 1)}. ${z.me ? '<b>' : ''}${z.name} — ${fa(z.score)}${z.me ? '</b>' : ''}</li>`).join('')}</ul>${okRow('ادامه')}`); after(); },
  lmeal: d => { if (S.gold < +d.n) return; S.gold -= +d.n; const n = life().need; n.hunger = Math.max(0, n.hunger - 42); n.thirst = Math.max(0, n.thirst - 25); spend(30, { rest: true }); say(pick(['خورش روز. کسی نمی‌گوید از کدام روز.', 'نان گرم است و صاحب مسافرخانه می‌ایستد تا کاسه خالی شود.', 'عدس، پیاز، و قصه‌ای از میز کناری.'])); after(); },
  lopen: d => { const s = V.openShop(S, lifeKey(), d.id); if (!s) return; spend(90); say(`کلید ${V.SHOPS[d.id].name} در دستت سرد است. ${life().brand.name ? `تابلو را بالا می‌بری: «${life().brand.name}».` : 'هنوز تابلویی ندارد.'}`, 'up'); Sound.play('magic'); after(); },
  lbox: d => { const s = shopOf(d), g = s.box > 0 ? Math.floor(s.box) : -Math.ceil(-s.box); if (g < 0 && S.gold < -g) return; S.gold += g; s.box -= g; skillUp('manage', 3); Sound.play('coin'); after(); },
  lgrow: d => { const s = shopOf(d), c = V.shopCost(S, s.key, s.type, s.lv); if (S.gold < c || s.lv > 4) return; S.gold -= c; s.lv++; spend(60); toast('بزرگ‌تر شد.'); skillUp('manage', 8); after(); },
  lmenuAdd: d => { const s = shopOf(d), x = life().dishes[+d.i]; if (!x || s.menu.length >= menuMax(s)) return; s.menu.push({ name: x.name, score: x.score, cost: x.cost }); dropDish(x); toast('به منو رفت؛ یک پرس نمونه خرج شد.'); refresh(); }, lmenuOff: d => { shopOf(d).menu.splice(+d.i, 1); refresh(); },
  lhire: d => { const s = shopOf(d), c = V.cooks(S, s.key).find(x => x.id === d.c); if (!c) return; s.cooks.push(c); toast(`${c.name} پیش‌بند بست.`); refresh(); }, lfire: d => { shopOf(d).cooks.splice(+d.i, 1); refresh(); },
  lstock: d => { const s = shopOf(d), n = Math.min(5, V.have(life(), d.f)); if (!n) return; V.take(life(), d.f, n); s.stock[d.f] = (s.stock[d.f] || 0) + n; refresh(); },
  lplant: d => { const s = shopOf(d); if (s.plot || !V.take(life(), d.s, 2)) return; s.plot = { crop: d.c, grow: 0 }; spend(180, { walk: true, shelter: false }); say(`${F(d.c).name} را کاشتی. زیر ناخن‌هایت خاک مانده و این خوب است.`); skillUp('farm', 8); after(); },
  lreap: d => { const s = shopOf(d), c = s.plot && s.plot.crop, n = V.harvest(S, s); if (!n) return; spend(180, { walk: true }); say(`${n} واحد ${F(c).name} درو کردی.`, 'up'); after(); },
  ltalk: d => openTalk(d.i), lsay: d => { chat.push(['me', SAID[d.id] || '…']); hear(d.id); }, lnext: d => { const q = nextQ[+d.i]; if (!q) return; chat.push(['me', q[0]]); hear(q[1], q[2] || {}); }, lmore: () => { talkMore = !talkMore; drawTalk(); },
  square: d => { Sound.play('tap'); if (d.id === 'well') return doIt({ do: 'water' }); if (d.id === 'gate') return go('lMap'); if (d.id === 'shop') return go('shop'); townTab = d.id; refresh(); },
  lsign: () => { if (!offer1) return; const p = V.npc(S, lifeKey(), talkP); life().contracts.push(offer1); offer1 = null; nextQ = [['«به سلامتی.»', 'thanks']]; V.memo(S, p, 'قرارداد بستیم', 3, 1); chat.push(['', '«پس هفته‌ی بعد. جنس خوب.»']); say(`با ${p.name} قرارداد بستی. جنس را پیش از موعد در خورجینت داشته باش؛ پیک خودش می‌آید.`, 'up'); drawTalk(); }, lnosign: () => { offer1 = null; chat.push(['', '«هر طور راحتی.»']); nextQ = [['«چه خبر؟»', 'news'], ['«بعداً می‌بینمت.»', 'bye']]; drawTalk(); },
  lgiveDish: d => { const x = life().dishes[+d.i]; if (!x) return; dropDish(x); chat.push(['me', `یک پرس ${x.name} جلویش می‌گذاری.`]); hear('dish', { dish: x }); }, lgiveGold: d => { if (S.gold < +d.n) return; S.gold -= +d.n; chat.push(['me', `${d.n} سکه می‌دهی.`]); hear('gold', { n: +d.n }); },
  ltalkEnd: () => { closeModal(); after(); },
  lput: d => { if (kit.items.length >= 8) return toast('دیگ جا ندارد.'); if ((kit.items.filter(x => x === d.id).length + 1) * kit.batch <= V.have(life(), d.id)) kit.items.push(d.id); refresh(); }, ltake: d => { kit.items.splice(+d.i, 1); refresh(); },
  lkit: d => { kit[d.k] = d.k === 'method' ? d.v : d.v === 'true' ? true : d.v === 'false' ? false : +d.v; refresh(); }, lkitNew: () => { kit = newKit(); refresh(); },
  lcook: () => startCook(), lserve: () => { if (!heat) return; const h = heat; finishCook({ acc: h.time ? Math.min(1, h.good / h.time * 1.15) : 0, done: h.done }); },
  lrecipe: d => { const r = LD.RECIPES[d.id], l = life(), own = [...new Set(l.pack.map(p => p.id))], items = []; for (const n of r.need) { const id = own.find(x => !items.includes(x) && n.some(w => V.fits(x, w))); if (id) items.push(id); } kit = { ...newKit(), items, method: r.methods.find(m => V.canUse(l, LD.METHODS[m])) || r.methods[0] }; cookTab = 'make'; refresh(); if (items.length < r.need.length) toast(`کم داری: ${r.need.filter(n => !items.some(x => n.some(w => V.fits(x, w)))).map(n => n.map(V.needName).join(' یا ')).join('، ')}`); },
  leat: d => { const x = life().dishes[+d.i]; if (!x) return; if (modalOpen) closeModal(); DO.eat({ dish: x }); after(); toast('خوردی.'); }, lfeed: d => { const x = life().dishes[+d.i]; if (!x || palFar(d.id)) return; spend(10); const t = V.feedPal(S, d.id, x); say(t); dropDish(x); toast(fa(t)); after(); },
  lsnack: d => { const t = V.snack(S, d.id); spend(5); say(t); toast(fa(t)); after(); }, ldrop: d => { V.take(life(), d.id, V.have(life(), d.id)); refresh(); },
  lmirror: d => { const l = life(), n = +d.n, c = V.mirrorPrice(d.id) * n; if (S.gold < c || V.mirrorLeft(S) < c) return; if (LD.TOOLS[d.id]) V.getTool(l, d.id); else V.add(l, d.id, n, S.day); S.gold -= c; l.shelfDay = [S.day, (l.shelfDay[0] === S.day ? l.shelfDay[1] : 0) + c]; V.useGift(l, 'shelf', c / 25); say(`سکه‌ها محو می‌شوند. ${n > 1 ? n + ' ' : ''}${V.base(d.id).name} روی طاقچه است، هنوز سرد از هوای جهانی دیگر.`); Sound.play('magic'); after(); },
  lpalTalk: d => { DO.pal({ pal: d.id }); toast(life().log[life().log.length - 1][2]); after(); }, lpartyOff: d => { const [p] = life().party.splice(+d.i, 1); say(`${p.name} دستی تکان داد و راه خودش را رفت.`); refresh(); },
});
const SAID = { news: '«چه خبر؟»', self: '«از خودت بگو.»', wish: '«آرزویت چیست؟»', joke: 'شوخی‌ای تعریف می‌کنی.', recipe: '«دستوری یادم می‌دهی؟»', contract: '«بیا هفتگی کار کنیم.»', partner: '«شریک می‌شوی؟»', join: '«همسفرم می‌شوی؟»', sorry: '«معذرت می‌خواهم.»' };
