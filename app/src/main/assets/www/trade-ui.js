/* بازار و تجارت: خرید و فروش مواد، نقشه‌ی شهرها، ارابه و کشتی، کاروان‌سرا و رشد دکان */
'use strict';
const inTown = () => ['home', 'village'].includes(here().site);
const cityInn = id => S.biz.inns[id] || 0;
const innHere = () => S.biz.inns[W.key(...S.pos)] || 0;
const canTrade = () => atHome() || innHere() > 0;      // از خانه یا کاروان‌سرای خودت فرمان می‌دهی
const guests = () => T.LEVELS[S.biz.level].guests + (S.biz.staff.teller ? 1 : 0);
const stored = () => T.count(S.biz.goods);
const coin = n => `${fa(n)} سکه`;

/* ---------- نرخ‌ها ---------- */
const glutKey = (id, home) => (home || atHome() ? 'home' : W.key(...S.pos)) + '|' + id;
const glut = (id, home) => T.glutNow(S.glut[glutKey(id, home)], S.day, id);
function glutBump(id, n, home) { S.glut[glutKey(id, home)] = [glut(id, home) + n, S.day]; }
const homeRate = id => T.cityRate(S.luck, 'kariz', id, S.day, glut(id, true));
const rateHere = id => atHome() ? homeRate(id) : T.townRate(S.luck, here(), id, S.day, glut(id));
const buyPrice = id => T.buyAt(rateHere(id));
const sellPrice = id => T.sellAt(rateHere(id));
const placeCode = () => atHome() ? [900] : S.pos;
/* برچسب ارزانی و گرانی نسبت به بهای معمول */
function level(rate, id) {
  const k = rate / T.item(id).price;
  return k < .85 ? '<i class="tag low">▼ ارزان</i>' : k > 1.25 ? '<i class="tag high">▲ گران</i>' : '<i class="tag">● عادی</i>';
}
const dearest = id => { const raw = id.replace('dry_', ''), l = T.CITIES.filter(c => c.dear.includes(raw)).map(c => c.name); return l.length ? 'خواهانش: ' + l.slice(0, 3).join('، ') : ''; };

/* ---------- بازار ---------- */
let stall = 'buy';
function drawMarket() {
  const el = $('#market'), old = $('#market .scroll'), top = old && old.dataset.d === stall ? old.scrollTop : 0;
  if (!inTown()) { el.innerHTML = '<div class="scroll panel"><h2>اینجا بازاری نیست</h2><p>به یک آبادی برو.</p></div>'; return; }
  if (stall === 'tools' && !atHome()) stall = 'buy';
  const tabs = [['buy', '🛒 خرید'], ['sell', '⚖️ فروش'], ['rare', '🌟 کمیاب‌ها'], ...(atHome() ? [['tools', '🔧 ابزارها']] : [])];
  const news = T.event(S.luck, placeCode(), S.day);
  const body = {
    buy: () => '<div class="grid">' + market().map(id => `<div class="card">${icon(id)}<div><b>${ing(id).name}</b> ${level(rateHere(id), id)}<br><small>${unlocked(id) ? `داری: ${fa(S.inv[id] || 0)}` : `🔒 ${'آبرو ' + fa(ing(id).rep)}`}</small></div>
      <button data-act="buy" data-id="${id}" ${unlocked(id) && S.gold >= buyPrice(id) ? '' : 'disabled'}>${coin(buyPrice(id))}</button></div>`).join('') + '</div>',
    sell: () => {
      const list = Object.keys(S.inv).filter(id => S.inv[id] > 0 && ing(id)).sort((a, b) => sellPrice(b) - sellPrice(a));
      return list.length ? '<div class="grid">' + list.map(id => `<div class="card">${icon(id)}<div><b>${ing(id).name}</b> ×${fa(S.inv[id])} ${level(rateHere(id), id)}<br><small>${ing(id).rare === undefined ? dearest(id) : 'کمیاب'}</small></div>
      <div class="two"><button data-act="sell" data-id="${id}">${coin(sellPrice(id))}</button><button class="ghost" data-act="sell" data-id="${id}" data-n="5" ${S.inv[id] > 1 ? '' : 'disabled'}>تا ۵</button></div></div>`).join('') + '</div>' : '<p>خورجینت خالی است. از باغچه یا دشت بچین و هرجا گران بود بفروش.</p>';
    },
    rare: stallHtml,
    tools: () => '<div class="grid tools">' + UPGRADES.map(u => `<div class="card toolCard">${pict(u.id === 'bag' ? 'sack' : u.id)}<div><b>${u.name}</b><br><small>${u.desc}</small></div>
      <button data-act="upgrade" data-id="${u.id}" ${!S.up[u.id] && S.gold >= u.price ? '' : 'disabled'}>${S.up[u.id] ? 'خریده شد' : coin(u.price)}</button></div>`).join('') + '</div>',
  }[stall]();
  el.style.backgroundImage = `url(img/${stall === 'tools' ? 'life/workshop' : 'lab/bazaar'}.jpg)`;
  el.innerHTML = `<div class="subTabs">${tabs.map(([id, n]) => `<button data-act="stall" data-id="${id}" class="${stall === id ? 'on' : ''}">${n}</button>`).join('')}
    <span class="news">${here().name || 'کاریز'}${news ? ` — 📣 ${news[0]}: ${news[1].filter(x => !T.GOODS[x]).map(x => ing(x).name).join('، ') || 'کالاهای عمده'} ${news[2] > 1 ? 'گران' : 'ارزان'}` : ' — بازار آرام است'}</span></div>
    <div class="scroll panel" data-d="${stall}">${body}</div>`;
  $('#market .scroll').scrollTop = top;
}

/* ---------- تجارت ---------- */
let desk = 'map', pickedCity = 'ray', plan = null;
const DESKS = [['map', '🗺️ شهرها'], ['fleet', '⛵ ناوگان'], ['store', '📦 انبار'], ['growth', '🏨 کسب‌وکار']];
const vehicle = id => S.biz.fleet.find(v => v.id === +id);
const progress = t => Math.max(0, Math.min(1, (S.day - t.start) / (t.back - t.start)));
function drawTrade() {
  const el = $('#trade'), key = desk + (plan ? plan.city : ''), old = $('#trade .scroll'), top = old && old.dataset.d === key ? old.scrollTop : 0;
  if (plan && (!vehicle(plan.v) || vehicle(plan.v).trip)) plan = null;
  const type = plan && vehicle(plan.v).type;
  el.style.backgroundImage = `url(img/lab/${type || { map: 'bazaar', fleet: 'ship', store: 'bazaar', growth: 'inn' }[desk]}.jpg)`;
  const news = T.LEVELS[S.biz.level].name;
  el.innerHTML = `<div class="subTabs">${DESKS.map(([id, n]) => `<button data-act="desk" data-id="${id}" class="${desk === id ? 'on' : ''}">${n}</button>`).join('')}<span class="news">${news} · انبار ${fa(stored())}/${fa(T.LEVELS[S.biz.level].store)}${canTrade() ? '' : ' · 👁 فقط تماشا: به خانه یا کاروان‌سرایت برو'}</span></div>` +
    (desk === 'map' ? mapDesk() : `<div class="scroll panel" data-d="${key}">${({ fleet: plan ? planView : fleetView, store: storeView, growth: growthView })[desk]()}</div>`);
  const now = $('#trade .scroll'); if (now) now.scrollTop = top;
}
function mapDesk() {
  const [a, b] = [T.city('kariz'), T.city(pickedCity)];
  const line = c => c.by === 'cart' ? `M${a.x} ${a.y} Q${(a.x + c.x) / 2} ${(a.y + c.y) / 2 - 22} ${c.x} ${c.y}` : `M${a.x} ${a.y} L330 292 Q${(330 + c.x) / 2} ${Math.max(330, c.y) + 12} ${c.x} ${c.y}`;
  const along = (c, p) => { // جای وسیله روی راه؛ رفت و برگشت
    const f = p < .5 ? p * 2 : 2 - p * 2, q = c.by === 'cart' ? [(a.x + c.x) / 2, (a.y + c.y) / 2 - 22] : [(330 + c.x) / 2, Math.max(330, c.y) + 12], s = c.by === 'cart' ? [a.x, a.y] : [330, 292];
    return [0, 1].map(i => { const e = i ? c.y : c.x; return (1 - f) ** 2 * s[i] + 2 * f * (1 - f) * q[i] + f * f * e; });
  };
  const map = `<svg id="tradeMap" viewBox="0 0 740 480">
    <defs><pattern id="wv" width="34" height="14" patternUnits="userSpaceOnUse"><path d="M0 8q8-8 17 0t17 0" fill="none" stroke="#2b5a66" stroke-width="1.6" opacity=".5"/></pattern></defs>
    <path id="sea" d="M-5 330Q60 250 130 262T270 306T345 288T470 300Q520 268 590 300T745 320V485H-5Z" fill="#7fa9a6" stroke="#5a3b25" stroke-width="3"/><path d="M-5 330Q60 250 130 262T270 306T345 288T470 300Q520 268 590 300T745 320V485H-5Z" fill="url(#wv)"/>
    <g fill="none" stroke="#6b4a2c" stroke-width="2.5">${[[150, 130], [180, 145], [285, 60], [310, 70], [390, 150], [600, 190], [625, 200], [470, 170]].map(([x, y]) => `<path d="M${x - 16} ${y + 12}L${x} ${y - 12}L${x + 16} ${y + 12}M${x} ${y - 12}l3 10l-5 6"/>`).join('')}</g>
    <g stroke="#b9a06c" fill="none"><circle cx="690" cy="60" r="30" stroke="#6b4a2c" stroke-width="2"/><path d="M690 22v76M652 60h76" stroke="#6b4a2c" stroke-width="2"/></g><text x="690" y="18" class="tiny">شمال</text>
    ${T.CITIES.slice(1).map(c => `<path d="${line(c)}" fill="none" stroke="${c.id === pickedCity ? '#a8181b' : '#5a3b25'}" stroke-width="${c.id === pickedCity ? 4 : 2}" stroke-dasharray="9 7" opacity="${c.id === pickedCity ? 1 : .55}"/>`).join('')}
    ${T.CITIES.map(c => `<g data-act="cityPick" data-id="${c.id}" class="city"><circle cx="${c.x}" cy="${c.y}" r="34" fill="transparent"/><circle cx="${c.x}" cy="${c.y}" r="${c.by === 'home' ? 13 : 10}" fill="${c.by === 'home' ? '#e2a62f' : c.id === pickedCity ? '#a8181b' : '#efdfb8'}" stroke="#33231a" stroke-width="3"/>${cityInn(c.id) ? `<path d="M${c.x - 9} ${c.y - 14}v-12a9 9 0 0 1 18 0v12z" fill="#1f7a83" stroke="#33231a" stroke-width="2"/>` : ''}<text x="${c.x}" y="${c.y + 31}">${c.name}</text></g>`).join('')}
    ${S.biz.fleet.filter(v => v.trip).map(v => { const c = T.city(v.trip.city), [x, y] = along(c, progress(v.trip)); return v.type === 'ship' ? `<g transform="translate(${x} ${y})"><path d="M-17 4h34l-7 11h-20z" fill="#7a3b1d" stroke="#2b1a10" stroke-width="2"/><path d="M-2 1V-24L15 0z" fill="#f6ead0" stroke="#2b1a10" stroke-width="2"/></g>` : `<g transform="translate(${x} ${y})"><path d="M-15 2v-9q15-13 30 0v9z" fill="#f6ead0" stroke="#2b1a10" stroke-width="2"/><circle cx="-8" cy="6" r="6" fill="#7a3b1d" stroke="#2b1a10" stroke-width="2"/><circle cx="8" cy="6" r="6" fill="#7a3b1d" stroke="#2b1a10" stroke-width="2"/></g>`; }).join('')}</svg>`;
  const ev = T.event(S.luck, [900 + T.CITIES.indexOf(b)], S.day), lv = cityInn(b.id), count = Object.keys(S.biz.inns).length;
  const row = id => { const r = T.cityRate(S.luck, b.id, id, S.day), h = homeRate(id); return `<tr><td>${T.item(id).name}</td><td>${fa(T.buyAt(h))}</td><td class="${r > h * 1.25 ? 'hi' : r < h * .8 ? 'lo' : ''}">${fa(T.buyAt(r))}</td></tr>`; };
  const list = [...Object.keys(T.GOODS), ...T.HERBS.filter(id => unlocked(id))];
  return `<div class="mapDesk">${map}<div class="scroll panel" data-d="map${b.id}"><h2>${b.name}</h2>
    <p>${b.by === 'home' ? 'خانه و انبار تو' : `${b.by === 'cart' ? '🐎 راه خشکی' : '⛵ راه دریا'} · ${fa(T.tripDays(b, lv))} روز · خطر ${fa(Math.round(b.risk * 100 * (lv ? .5 : 1) * (S.biz.staff.guard ? .5 : 1)))}٪`}</p>
    ${ev ? `<p class="cond">📣 ${ev[0]}: ${ev[1].map(x => T.item(x).name).join('، ')} ${ev[2] > 1 ? 'گران' : 'ارزان'}</p>` : ''}
    ${b.by === 'home' ? '' : `<div class="row"><button class="green" data-act="planTo" data-id="${b.id}">بار بفرست</button><button data-act="inn" data-id="${b.id}" ${lv < 3 && S.gold >= T.innCost(count, lv) && canTrade() ? '' : 'disabled'}>${lv >= 3 ? 'کاروان‌سرا کامل است' : `🏨 ${lv ? 'گسترش' : 'کاروان‌سرا'} ${fa(T.innCost(count, lv))}`}</button></div>
    ${lv ? `<p><small>کاروان‌سرای درجه ${fa(lv)}: روزی ${coin(T.innIncome(b.days, lv))}، خطر نصف${lv > 1 ? '، یک روز زودتر' : ''}</small></p>` : ''}`}
    <table class="rates"><tr><th>قلم</th><th>کاریز</th><th>${b.name}</th></tr>${b.by === 'home' ? list.map(id => `<tr><td>${T.item(id).name}</td><td colspan="2">${fa(T.buyAt(homeRate(id)))} ${level(homeRate(id), id)}</td></tr>`).join('') : list.map(row).join('')}</table></div></div>`;
}
function fleetView() {
  const B = S.biz, lv = T.LEVELS[B.level];
  const cards = B.fleet.map(v => {
    const t = v.trip, k = T.VEHICLES[v.type];
    return `<div class="card veh"><img src="img/lab/${v.type}.jpg" alt=""><div><b>${k.name} «${v.name}»</b> · درجه ${fa(v.level + 1)} · گنجایش ${fa(T.capacity(v))}<br>
      ${t ? `در راه ${T.city(t.city).name} با ${fa(T.count(t.cargo))} بار · بازگشت ${fa(Math.max(1, t.back - S.day))} روز دیگر<progress max="1" value="${progress(t)}"></progress>` : 'آماده‌ی سفر'}</div>
      <div class="two">${t ? (t.ask && t.ask.day <= S.day ? `<button class="red" data-act="dilemma" data-id="${v.id}">✉️ پیام</button>` : '') : `<button class="green" data-act="load" data-id="${v.id}" ${canTrade() ? '' : 'disabled'}>بار بزن</button>${v.level < 4 ? `<button data-act="widen" data-id="${v.id}" ${S.gold >= T.upgradeCost(v) && canTrade() ? '' : 'disabled'}>گسترش ${fa(T.upgradeCost(v))}</button>` : ''}`}</div></div>`;
  }).join('');
  const buy = type => { const k = T.VEHICLES[type], lock = B.level < k.level; return `<button class="${type === 'ship' ? 'blue' : ''}" data-act="buyVehicle" data-id="${type}" ${!lock && canTrade() && B.fleet.length < lv.fleet && S.gold >= k.cost ? '' : 'disabled'}>${type === 'ship' ? '⛵' : '🐎'} ${k.name} — ${lock ? '🔒 ' + T.LEVELS[k.level].name : coin(k.cost)} (گنجایش ${fa(k.cap)})</button>`; };
  return `<p>ارابه به شهرهای خشکی می‌رود و کشتی به بندرهای دریا. ارزان بخر، بار بزن، آنجا که گران است بفروش و با کالای تازه برگرد. ناوگان: ${fa(B.fleet.length)} از ${fa(lv.fleet)}</p>
    <div class="fleet">${cards || '<p>هنوز وسیله‌ای نداری؛ با یک ارابه آغاز کن.</p>'}</div><div class="row">${buy('cart')}${buy('ship')}</div>`;
}
const onHand = id => T.GOODS[id] ? S.biz.goods[id] || 0 : S.inv[id] || 0;
const planOpt = () => ({ inn: cityInn(plan.city), guard: !!S.biz.staff.guard, seed: S.luck });
function planView() {
  const v = vehicle(plan.v), c = T.city(plan.city), cap = T.capacity(v), used = T.count(plan.cargo), days = T.tripDays(c, cityInn(c.id)), fee = T.tripCost(v.type, days, plan.guard);
  const gain = T.sellCargo(S.luck, c.id, plan.cargo, S.day, T.LEVELS[S.biz.level].bonus), risk = c.risk * (plan.guard ? .5 : 1) * (S.biz.staff.guard ? .5 : 1) * (cityInn(c.id) ? .5 : 1);
  const ids = [...Object.keys(T.GOODS), ...Object.keys(S.inv).filter(id => S.inv[id] > 0 && ing(id).rare === undefined)].map(id => [id, T.cityRate(S.luck, c.id, id, S.day) / homeRate(id)]).sort((x, y) => y[1] - x[1]);
  const row = ([id, k]) => { const n = plan.cargo[id] || 0, own = onHand(id), g = T.GOODS[id]; return `<div class="card ${n ? 'on' : ''}">${g ? `${goodPict(id)}` : icon(id)}<div><b>${T.item(id).name}</b> <i class="tag ${k > 1.25 ? 'low' : k < .95 ? 'high' : ''}">${fa(T.buyAt(homeRate(id)))} ← ${fa(T.buyAt(T.cityRate(S.luck, c.id, id, S.day)))}</i><br><small>بار ${fa(n)} · موجود ${fa(own - n)}</small></div>
    <div class="two"><button data-act="cargo" data-id="${id}" data-n="99" ${own > n && used < cap ? '' : 'disabled'}>پر کن</button>${n ? `<button class="ghost" data-act="cargo" data-id="${id}" data-n="0">خالی</button>` : g && canTrade() ? `<button class="green" data-act="cargoBuy" data-id="${id}" ${S.gold >= T.buyAt(homeRate(id)) && used < cap ? '' : 'disabled'}>بخر</button>` : ''}</div></div>`; };
  return `<div class="mixBar"><span><b>${T.VEHICLES[v.type].name} «${v.name}» → ${c.name}</b> · بار ${fa(used)}/${fa(cap)} · ${fa(days)} روز · خطر ${fa(Math.round(risk * 100))}٪<br>فروش تقریبی <b>${coin(gain)}</b> · هزینه‌ی راه ${coin(fee)}</span><button class="green" data-act="depart" ${used && S.gold >= fee ? '' : 'disabled'}>راهی کن!</button><button class="ghost" data-act="planOff">رها</button></div>
    <div class="row pickRow">${T.CITIES.filter(x => x.by === v.type).map(x => `<button data-act="planCity" data-id="${x.id}" class="${x.id === c.id ? 'on' : ''}">${x.name} <small>${fa(x.days)} روز</small></button>`).join('')}</div>
    <div class="row pickRow"><button data-act="planGuard" class="${plan.guard ? 'on' : ''}">🛡️ نگهبان ${plan.guard ? '✓' : `(+${fa(6 + days * 2)})`}</button><b>بار برگشت:</b>${[null, ...c.cheap].map(id => `<button data-act="planRet" data-id="${id || ''}" class="${plan.ret === id ? 'on' : ''}">${id ? `${T.item(id).name} ${fa(T.buyAt(T.cityRate(S.luck, c.id, id, S.day)))}` : 'فقط سکه'}</button>`).join('')}</div>
    <div class="grid">${ids.map(row).join('')}</div>`;
}
function storeView() {
  const room = T.LEVELS[S.biz.level].store - stored(), ok = canTrade();
  return `<p>کالاهای عمده در انبار کاریز می‌مانند. ارزان بخر و نگه دار تا گران شود، یا بارِ ارابه و کشتی کن. جای خالی: ${fa(Math.max(0, room))}</p><div class="grid">` + Object.entries(T.GOODS).map(([id, g]) => {
    const r = homeRate(id), n = S.biz.goods[id] || 0;
    return `<div class="card">${goodPict(id)}<div><b>${g.name}</b> ×${fa(n)} ${level(r, id)}<br><small>${dearest(id)}</small></div><div class="two"><button class="green" data-act="goodBuy" data-id="${id}" ${ok && room > 0 && S.gold >= T.buyAt(r) ? '' : 'disabled'}>خرید ${fa(T.buyAt(r))}</button><button data-act="goodSell" data-id="${id}" ${ok && n ? '' : 'disabled'}>فروش ${fa(T.sellAt(r))}</button></div></div>`;
  }).join('') + '</div><p><small>هر لمس تا ۵ واحد معامله می‌کند. خرید زیاد نرخ را بالا می‌برد و فروش زیاد پایین.</small></p>';
}
const villageInns = () => Object.keys(S.biz.inns).filter(k => k.includes(','));
const innDay = k => k.includes(',') ? T.innIncome(W.dist(...k.split(',').map(Number)), S.biz.inns[k]) : T.innIncome(T.city(k).days, S.biz.inns[k]);
function growthView() {
  const B = S.biz, next = T.LEVELS[B.level + 1], lv = T.LEVELS[B.level], ok = canTrade();
  const wages = Object.keys(B.staff).reduce((s, k) => s + T.STAFF[k].wage, 0), income = Object.keys(B.inns).reduce((s, k) => s + innDay(k), 0);
  const perk = l => `انبار ${fa(l.store)}، ناوگان ${fa(l.fleet)}، ${fa(l.guests)} مشتری بیشتر در روز، ${fa(Math.round(l.bonus * 100))}٪ فروش بهتر`;
  return `<div class="ladder">${T.LEVELS.map((l, i) => `<span class="${i <= B.level ? 'done' : ''}">${l.name}</span>`).join('<i>◄</i>')}</div>
    <div class="card"><div><b>${lv.name}</b>: ${perk(lv)}${next ? `<br><small>پله‌ی بعد، ${next.name}: ${perk(next)}</small>` : ''}</div>${next ? `<button class="green" data-act="grow" ${ok && S.gold >= next.cost ? '' : 'disabled'}>گسترش — ${coin(next.cost)}</button>` : ''}</div>
    <h2>همکاران</h2><div class="grid">${Object.entries(T.STAFF).filter(([id]) => S.attar || id === 'guard').map(([id, s]) => `<div class="card"><div><b>${s.name}</b> <small>روزی ${coin(s.wage)}</small><br><small>${s.desc}</small></div><button data-act="hire" data-id="${id}" ${B.staff[id] || ok && S.gold >= s.cost ? '' : 'disabled'} class="${B.staff[id] ? 'ghost' : ''}">${B.staff[id] ? 'مرخص' : coin(s.cost)}</button></div>`).join('')}</div>
    <h2>کاروان‌سراها</h2><p>درآمد روزانه ${coin(income)} · دستمزد ${coin(wages)}. در شهرها از نقشه‌ی «شهرها»، و در آبادی‌ها از «آبادی، مسافرخانه» بساز. میان کاروان‌سراهایت با کاروان سفر می‌کنی.</p>
    ${Object.keys(B.inns).length ? '<ul class="list">' + Object.keys(B.inns).map(k => `<li>🏨 ${innName(k)} · درجه ${fa(B.inns[k])} · روزی ${coin(innDay(k))}</li>`).join('') + '</ul>' : ''}
    <h2>دفتر بازرگانی</h2><ul class="list">${B.log.length ? B.log.map(x => `<li>${x}</li>`).join('') : '<li>هنوز چیزی ننوشته‌ای.</li>'}</ul>`;
}
const innName = k => k.includes(',') ? W.tile(S.seed, ...k.split(',').map(Number)).name : T.city(k).name;

/* ---------- گذر روزها ---------- */
function note(text) { S.biz.log.unshift(`روز ${fa(S.day)}: ${text}`); S.biz.log.length = Math.min(S.biz.log.length, 14); }
function arriveHome(v) {
  const t = v.trip, r = T.settle(S.luck, v, t, Math.random, T.LEVELS[S.biz.level].bonus), c = T.city(t.city);
  v.trip = null; S.gold += r.gold;
  S.biz.earned += Math.max(0, r.gold - (t.paid || 0));
  for (const [id, n] of Object.entries(r.back)) { if (T.GOODS[id]) S.biz.goods[id] = (S.biz.goods[id] || 0) + n; else give(id, n); }
  const back = Object.entries(r.back).map(([id, n]) => `${T.item(id).name} ×${fa(n)}`).join('');
  const line = `«${v.name}» از ${c.name} با ${coin(r.gold)}${back ? ' و ' + back : ''} برگشت.${r.lost ? ` ⚠️ ${r.text}؛ ${fa(r.lost)} بار از دست رفت.` : r.text ? ` 🍀 ${r.text}.` : ''}`;
  note(line); return `<div class="card"><img class="thumb" src="img/lab/${v.type}.jpg" alt=""><div>${line}</div></div>`;
}
function bizDay(n) {
  const B = S.biz, small = [];
  const due = S.debts.filter(d => d.day <= S.day); S.debts = S.debts.filter(d => d.day > S.day);
  for (const d of due) { S.gold += d.gold; small.push(`📒 ${d.who} ${coin(d.gold)} بدهی‌اش را داد.`); }
  const inn = Object.keys(B.inns).reduce((s, k) => s + innDay(k), 0) * n;
  if (inn) { S.gold += inn; small.push(`🏨 ${coin(inn)} از کاروان‌سراها.`); }
  for (const id of Object.keys(B.staff)) {
    const w = T.STAFF[id].wage * n;
    if (S.gold < w) { delete B.staff[id]; note(`${T.STAFF[id].name} دستمزد نگرفت و رفت.`); small.push(`${T.STAFF[id].name} رفت.`); continue; }
    S.gold -= w;
    if (id === 'teller' && Math.floor(S.day / 3) > Math.floor((S.day - n) / 3)) S.rep++;
    if (id === 'clerk') for (let i = 0; i < n && S.potions.length; i++) {
      const p = S.potions.reduce((a, b) => L.potionValue(a.effects) <= L.potionValue(b.effects) ? a : b), g = Math.max(1, Math.round(L.potionValue(p.effects) * .75));
      S.potions.splice(S.potions.indexOf(p), 1); S.gold += g; S.sold++; small.push(`شاگرد «${potionName(p)}» را ${coin(g)} فروخت.`);
    }
  }
  for (const k of Object.keys(S.glut)) if (!T.glutNow(S.glut[k], S.day, k.split('|')[1])) delete S.glut[k];
  const back = B.fleet.filter(v => v.trip && v.trip.back <= S.day).map(arriveHome);
  if (back.length) { modal(`<h2>📜 بازگشت کاروان — روز ${fa(S.day)}</h2>${back.join('')}<div class="row"><button class="green" data-act="close">به به!</button><button data-act="toDesk" data-id="fleet">بار تازه</button></div>`); Sound.play('coin'); }
  const ask = B.fleet.find(v => v.trip && v.trip.ask && v.trip.ask.day <= S.day);
  if (ask) dilemma(ask);
  if (small.length) setTimeout(() => toast(small.join(' ')), 900);
}
function dilemma(v) {
  const d = T.DILEMMAS[v.type][v.trip.ask.i];
  modal(`<div class="fight"><img class="beastPic wide" src="img/lab/${v.type}.jpg" alt=""><div><h2>✉️ پیام از «${v.name}»</h2><p>${d[0]}</p><p><small>در راه ${T.city(v.trip.city).name} با ${fa(T.count(v.trip.cargo))} بار</small></p></div></div>
    <div class="row"><button class="red" data-act="reply" data-id="${v.id}" data-n="0">${d[1]}</button><button class="green" data-act="reply" data-id="${v.id}" data-n="1">${d[3]}</button></div>`);
}
/* خبر مشتری: سودمندترین کالای امروز */
function gossip(who) {
  const deals = [];
  for (const c of T.CITIES.slice(1)) for (const id of [...Object.keys(T.GOODS), ...T.HERBS.filter(unlocked)]) { const h = homeRate(id), r = T.cityRate(S.luck, c.id, id, S.day); deals.push({ k: r / h, gain: r - h, c, id }); }
  const best = pick(deals.sort((x, y) => y.gain - x.gain).slice(0, 6));
  const text = `${T.item(best.id).name} در ${best.c.name} ${fa(best.k.toFixed(1).replace('.', '٫'))} برابر کاریز می‌ارزد`;
  note(`${who} گفت: ${text}.`);
  modal(`<h2>👂 خبر بازار</h2><p>${who} خم شد و زیر لب گفت: «${text}. ${best.c.by === 'ship' ? 'کشتی' : 'ارابه'} می‌خواهد. از من نشنیده بگیر!»</p><div class="row"><button class="green" data-act="close">شنیدم</button></div>`);
}

/* ---------- ماجراهای راه (جهان باز) ---------- */
let roadNow = null;
function roadTale() {
  if (modalOpen) return;
  const r = roadNow = TALE.road(S.luck, S.tale), q = TALE.ROAD[r.q];
  modal(`<div class="fight"><img class="beastPic" src="img/c${r.face}.jpg" alt=""><div><h2>🛤️ در راه</h2><p>${r.text}</p></div></div>
    <div class="row">${[1, 2].map(i => `<button data-act="roadPick" data-n="${i}">${q[i][0]}</button>`).join('')}</div>`);
}
function gain(g, sign) {
  const out = [], put = (n, name) => out.push(`${sign > 0 ? '+' : '−'}${fa(Math.abs(n))} ${name}`);
  if (g.gold) { const n = sign > 0 ? g.gold + Math.floor(W.dist(...S.pos)) : Math.min(S.gold, g.gold); S.gold += sign * n; put(n, 'سکه'); }
  if (g.rep) { S.rep = Math.max(0, S.rep + sign * g.rep); put(g.rep, 'آبرو'); }
  if (g.food) { if (sign > 0) V.add(life(), 'bread', g.food, S.day); else V.take(life(), 'bread', Math.min(g.food, V.have(life(), 'bread'))); put(g.food, 'نان'); }
  if (g.salt) { const k = pick(Object.keys(SALTS)); S.salts[k] = (S.salts[k] || 0) + g.salt; put(g.salt, SALTS[k].name); }
  if (g.rare) out.push('+' + giveRare(g.rare));
  if (g.herb > 0) { const k = pick(W.BIOMES[here().biome].gather); give(k, g.herb); put(g.herb, ing(k).name); }
  if (g.herb < 0) for (let i = 0; i > g.herb; i--) { const x = eatOne(); if (x) out.push('−۱ ' + x); }
  if (g.curse) putCurse(pick(Object.keys(M.CURSES)));
  return out.join('، ');
}
/* سفر سریع میان کاروان‌سراها */
const hopDays = k => 1 + Math.floor((Math.abs(k[0] - S.pos[0]) + Math.abs(k[1] - S.pos[1])) / 9);
const innHtml = () => {
  const t = here(); if (!['village', 'home'].includes(t.site)) return '';
  const lv = innHere(), cost = T.innCost(Object.keys(S.biz.inns).length, lv);
  return (t.site === 'village' ? `<button data-act="inn" data-id="${W.key(t.x, t.y)}" ${lv < 3 && S.gold >= cost ? '' : 'disabled'}>🏨 ${lv >= 3 ? 'کاروان‌سرا کامل است' : `${lv ? 'گسترش' : 'ساخت'} کاروان‌سرا (${fa(cost)})`}</button>` : '') +
    ((lv || t.site === 'home') && villageInns().some(k => k !== W.key(t.x, t.y)) ? '<button class="blue" data-act="hops">🐪 سفر با کاروان</button>' : '');
};

const deal = (id, n, step) => { let k = 0; while (k < n && step(id)) k++; if (k) Sound.play('coin'); return k; };
const buyGood = id => { const p = T.buyAt(homeRate(id)); if (S.gold < p || stored() >= T.LEVELS[S.biz.level].store) return false; S.gold -= p; S.biz.goods[id] = (S.biz.goods[id] || 0) + 1; glutBump(id, -1, true); return true; };
const sellGood = id => { if (!S.biz.goods[id]) return false; S.gold += T.sellAt(homeRate(id)); S.biz.goods[id]--; glutBump(id, 1, true); return true; };
Object.assign(ACTIONS, {
  stall: d => { stall = d.id; refresh(); },
  buy: d => { const cost = buyPrice(d.id); if (S.gold < cost || !unlocked(d.id)) return; S.gold -= cost; give(d.id); glutBump(d.id, -1); Sound.play('coin'); refresh(); },
  sell: d => {
    let got = 0;
    const n = deal(d.id, +d.n || 1, id => { if (!(S.inv[id] > 0)) return false; const p = sellPrice(id); S.gold += p; got += p; S.inv[id]--; glutBump(id, 1); return true; });
    if (n) toast(`${ing(d.id).name} ×${fa(n)} فروخته شد: ${coin(got)}`); refresh();
  },
  desk: d => { desk = d.id; plan = null; refresh(); },
  toDesk: d => { clearModals(); desk = d.id; go('trade'); },
  cityPick: d => { pickedCity = d.id; Sound.play('tap'); refresh(); },
  planTo: d => {
    const c = T.city(d.id), v = S.biz.fleet.find(x => x.type === c.by && !x.trip);
    desk = 'fleet';
    if (!v) toast(`${T.VEHICLES[c.by].name}ی آماده نداری.`);
    else if (!canTrade()) toast('از خانه یا کاروان‌سرای خودت فرمان بده.');
    else plan = { v: v.id, city: c.id, cargo: {}, ret: null, guard: false };
    refresh();
  },
  load: d => { const v = vehicle(d.id); plan = { v: v.id, city: T.CITIES.find(c => c.by === v.type).id, cargo: {}, ret: null, guard: false }; refresh(); },
  planOff: () => { plan = null; refresh(); },
  planCity: d => { plan.city = d.id; plan.ret = null; refresh(); },
  planGuard: () => { plan.guard = !plan.guard; refresh(); },
  planRet: d => { plan.ret = d.id || null; refresh(); },
  cargo: d => { const n = Math.min(+d.n, onHand(d.id), T.capacity(vehicle(plan.v)) - T.count(plan.cargo) + (plan.cargo[d.id] || 0)); if (n > 0) plan.cargo[d.id] = n; else delete plan.cargo[d.id]; Sound.play('tap'); refresh(); },
  cargoBuy: d => {
    const v = vehicle(plan.v), free = T.capacity(v) - T.count(plan.cargo), fee = T.tripCost(v.type, T.tripDays(T.city(plan.city), cityInn(plan.city)), plan.guard);
    // هزینه‌ی راه کنار گذاشته می‌شود تا بار زمین نماند
    const n = deal(d.id, Math.max(0, free - onHand(d.id)), id => S.gold - T.buyAt(homeRate(id)) >= fee && buyGood(id));
    if (!n && !onHand(d.id)) toast('انبار پر است یا پس از هزینه‌ی راه سکه‌ای نمی‌ماند.');
    ACTIONS.cargo({ id: d.id, n: 99 });
  },
  depart: () => {
    const v = vehicle(plan.v), c = T.city(plan.city), fee = T.tripCost(v.type, T.tripDays(c, cityInn(c.id)), plan.guard);
    if (!canTrade() || S.gold < fee || !T.count(plan.cargo)) return;
    let paid = fee;
    for (const [id, n] of Object.entries(plan.cargo)) { paid += n * T.buyAt(homeRate(id)); if (T.GOODS[id]) S.biz.goods[id] -= n; else S.inv[id] -= n; }
    S.gold -= fee; v.trip = T.depart(plan, S.day, planOpt()); v.trip.paid = paid; plan = null;
    Sound.play('magic'); note(`«${v.name}» راهی ${c.name} شد.`); toast(`«${v.name}» راهی ${c.name} شد؛ ${fa(v.trip.back - S.day)} روز دیگر برمی‌گردد.`); refresh();
  },
  buyVehicle: d => {
    const k = T.VEHICLES[d.id], B = S.biz;
    if (S.gold < k.cost || B.fleet.length >= T.LEVELS[B.level].fleet || B.level < k.level) return;
    S.gold -= k.cost; B.fleet.push({ id: B.next++, type: d.id, name: T.NAMES[d.id][(B.next + S.luck) % 8], level: 0, trip: null }); Sound.play('magic'); refresh();
  },
  widen: d => { const v = vehicle(d.id), cost = T.upgradeCost(v); if (S.gold < cost || v.level >= 4) return; S.gold -= cost; v.level++; Sound.play('magic'); refresh(); },
  goodBuy: d => { deal(d.id, 5, buyGood); refresh(); },
  goodSell: d => { deal(d.id, 5, sellGood); refresh(); },
  grow: () => { const n = T.LEVELS[S.biz.level + 1]; if (!n || S.gold < n.cost) return; S.gold -= n.cost; S.biz.level++; S.rep += 3; Sound.play('magic'); note(`کسب‌وکار به «${n.name}» رسید.`); toast(`🎉 حالا «${n.name}» داری!`); refresh(); },
  hire: d => { const B = S.biz, s = T.STAFF[d.id]; if (B.staff[d.id]) delete B.staff[d.id]; else if (S.gold >= s.cost) { S.gold -= s.cost; B.staff[d.id] = 1; Sound.play('coin'); } refresh(); },
  inn: d => {
    const B = S.biz, lv = B.inns[d.id] || 0, cost = T.innCost(Object.keys(B.inns).length, lv);
    if (lv >= 3 || S.gold < cost) return;
    S.gold -= cost; B.inns[d.id] = lv + 1; S.rep += 2; Sound.play('magic'); note(`کاروان‌سرای ${innName(d.id)} به درجه ${fa(lv + 1)} رسید.`);
    modal(`<img class="banner" src="img/lab/inn.jpg" alt=""><h2>🏨 کاروان‌سرای ${innName(d.id)}</h2><p>${lv ? 'حجره‌های تازه ساخته شد' : 'درهایش باز شد'}: روزی ${coin(innDay(d.id))} درآمد${d.id.includes(',') ? '، توشه‌ی رایگان هنگام ورود، و سفر با کاروان میان کاروان‌سراهایت' : ' و خطر راه نصف'}.</p><div class="row"><button class="green" data-act="close">مبارک است</button></div>`); refresh();
  },
  hops: () => modal(`<h2>🐪 سفر با کاروان</h2><div class="row">${['0,0', ...villageInns()].filter(k => k !== W.key(...S.pos)).slice(0, 12).map(k => `<button data-act="hop" data-id="${k}">${k === '0,0' ? '🏠 خانه' : innName(k)}<br><small>${fa(hopDays(k.split(',').map(Number)))} روز</small></button>`).join('')}</div><div class="row"><button class="ghost" data-act="close">نه</button></div>`),
  hop: d => { const to = d.id.split(',').map(Number), days = hopDays(to); closeModal(); S.pos = to;
    spend(days * 1440, { rest: true, cared: true }); S.visited[W.key(...to)] = 1; say(`با کاروان به ${V.townName(S, W.key(...to))} رسیدی؛ ${days} روز راه، روی زین و پای آتش غریبه‌ها.`); go('lLive'); after(); },
  dilemma: d => { const v = vehicle(d.id); if (v && v.trip && v.trip.ask) dilemma(v); },
  reply: d => {
    const v = vehicle(d.id); closeModal();
    if (v && v.trip && v.trip.ask) { T.answer(v.trip, +d.n === 1); v.trip.back = Math.max(S.day + 1, v.trip.back); toast(`پیامت به «${v.name}» رسید.`); }
    refresh();
  },
  roadPick: d => {
    const r = roadNow; if (!r) return; roadNow = null;
    const [, p, win, lose, good, bad] = TALE.ROAD[r.q][+d.n], ok = Math.random() < p, text = gain(ok ? win : lose, ok ? 1 : -1);
    Sound.play(ok ? 'magic' : 'bad');
    $('#modalBox').innerHTML = `<h2>${ok ? '✨' : '🍂'} ${r.who}</h2><p>${ok ? good : bad}</p>${text ? `<p><b>${text}</b></p>` : ''}<div class="row"><button class="green" data-act="close">ادامه‌ی راه</button></div>`;
    refresh();
  },
});
