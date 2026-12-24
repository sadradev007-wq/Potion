/* آبگون: قرع و انبیق. آتش را در بازه نگه دار، آب تشت را تازه کن، قطره‌قطره بگیر */
'use strict';
const sg = $('#stillArt').getContext('2d');
/* نقاشی ۲۶ پیکسل پایین‌تر از بوم نشسته تا نوار بالا روی سر انبیق نیفتد */
const SY = 26, GOURD = { x: 232, y: 300 + SY, rx: 107, ry: 92 }, CATCH = { x: 866, y: 632 + SY, rx: 69, ry: 55 }, TUB = { x: 576, y: 388 + SY };
const PIPE = [[300, 158], [360, 160], [420, 196], [480, 232], [560, 248], [630, 262], [670, 310], [676, 380]].map(([x, y]) => [x, y + SY]);
let run = null, stillTab = 'waters', stillNote = '', drops = [], vapor = [], spillT = 0, coolFlash = 0;
const steady = () => V.skill(life(), 'attar');
const waterCount = id => S.waters[id] || 0;
const waterPrice = id => { const w = AB.LIST[id], sold = S.waterSold && S.waterSold[0] === S.day ? S.waterSold[1] : 0; return Math.max(1, Math.round(w.price * V.town(S, lifeKey()).rich * (.9 + steady() * .03) * .88 ** sold)); };
const vial = c => `<svg class="vial" viewBox="0 0 40 52"><path d="M15 4h10v12c8 4 11 10 11 17 0 10-7 16-16 16S4 43 4 33C4 26 7 20 15 16z" fill="#f3ead2" fill-opacity=".85"/><path d="M6 29h28c1 12-5 18-14 18S5 41 6 29z" fill="${c}"/><path d="M15 4h10v12c8 4 11 10 11 17 0 10-7 16-16 16S4 43 4 33C4 26 7 20 15 16z" fill="none" stroke="#2b1a10" stroke-width="2.2"/><path d="M13 2h14v5H13z" fill="#8a5a2c" stroke="#2b1a10" stroke-width="2"/></svg>`;

const STILL = {
  waters() {
    if (run) return `<h2>${AB.LIST[run.id].name}</h2><p>آتش را در بازه‌ی طلایی نگه دار و نگذار آب تشت گرم شود. عجله گیاه را می‌سوزاند.</p>
      <label class="gauge"><span>آتش</span><i id="gHeat"><u></u><b></b></i></label><label class="gauge"><span>خنکی آب</span><i id="gCool"><b></b></i></label><label class="gauge"><span>شیشه</span><i id="gFill"><b></b></i></label>
      <p id="gText"></p><div class="row"><button class="ghost" data-act="stillStop">دست بکش</button></div>`;
    return `<h2>امروز چه می‌گیری؟</h2><p>${stillNote || `هر بار ${fa(AB.NEED)} دسته گیاه می‌خواهد و تا ۳ پیمانه می‌دهد.`}</p><div class="stillList">${Object.values(AB.LIST).map(w => { const n = S.inv[w.herb] || 0; return `<button data-act="stillRun" data-id="${w.id}" ${n >= AB.NEED ? '' : 'disabled'}>${icon(w.herb)}<span><b>${w.name}</b><small>${w.use}</small></span><i>${fa(n)}/${fa(AB.NEED)}</i></button>`; }).join('')}</div>`;
  },
  salts: () => `<h2>نمک‌های کیمیا</h2><p>در «هاون و دیگ» روی معجون می‌پاشی و مسیرش را عوض می‌کنی.</p>` + Object.entries(SALTS).map(([id, s]) => {
    const ok = Object.entries(s.cost).every(([k, n]) => (S.inv[k] || 0) >= n);
    return `<div class="card"><span class="dot" style="background:${s.color}"></span><div><b>${s.name}</b> ×${fa(S.salts[id] || 0)}<br><small>${s.desc} نیاز: ${usedText(s.cost)}</small></div><button data-act="distill" data-id="${id}" ${ok ? '' : 'disabled'}>بگیر</button></div>`;
  }).join(''),
  shelf() {
    const have = Object.values(AB.LIST).filter(w => waterCount(w.id)), town = inLifeTown();
    return `<h2>رف آبگون‌ها</h2>${have.map(w => `<div class="card">${vial(w.color)}<div><b>${w.name}</b> ×${fa(waterCount(w.id))}<br><small>${w.use}</small></div><div class="two"><button class="green" data-act="waterUse" data-id="${w.id}">${w.id === 'golab' ? 'به خودت بزن' : 'بنوش'}</button>${town ? `<button data-act="waterSell" data-id="${w.id}">${fa(waterPrice(w.id))} سکه</button>` : ''}</div></div>`).join('') || '<p class="empty">رف خالی است. اولین قطره همیشه دیر می‌آید.</p>'}${have.length && !town ? '<p><small>برای فروش باید در آبادی باشی.</small></p>' : ''}`;
  },
};
function drawStill() {
  const el = $('#stillPanel'), top = el.scrollTop;
  el.innerHTML = `<div class="subTabs">${[['waters', 'انبیق'], ['salts', 'نمک‌ها'], ['shelf', `رف (${fa(Object.values(S.waters).reduce((a, b) => a + b, 0))})`]].map(([id, n]) => `<button data-act="stillTab" data-id="${id}" class="${id === stillTab ? 'on' : ''}">${n}</button>`).join('')}</div>${STILL[stillTab]()}`;
  el.scrollTop = top; $('#blowBtn').disabled = $('#coolBtn').disabled = !run;
  if (run) { const w = AB.LIST[run.id], wide = steady() * .008, u = $('#gHeat u'); if (u) u.style.cssText = `left:${(w.low - wide) * 100}%;width:${(w.high - w.low + wide * 2) * 100}%`; }
}
function endStill() {
  const w = AB.LIST[run.id], q = AB.purity(run), n = AB.yieldOf(run), broke = run.burst >= 1; run = null; spillT = 1;
  if (broke) { life().need.hp = Math.max(1, life().need.hp - 4); stillNote = '<b class="bad">قرع جوشید و گیاه به لوله زد. بوی سوختگی تا شب می‌ماند.</b>'; Sound.play('bad'); say(`آتش ${w.name} تند شد؛ قرع سر رفت و دستت سوخت.`, 'bad'); }
  else { S.waters[w.id] = waterCount(w.id) + n; stillNote = `<b class="up">${fa(n)} پیمانه ${w.name}، پاکی ${fa(Math.round(q * 100))}٪.</b> ${q >= .85 ? 'زلال، بی یک ذره دود.' : q >= .5 ? 'خوب است؛ ته‌مزه‌ی دود دارد.' : 'کدر شد. آتش آرام‌تر.'}`; Sound.play('magic'); say(`${n} پیمانه ${w.name} گرفتی. ${q >= .85 ? 'قطره‌ی آخر را روی مچت چکاندی.' : 'بهتر هم می‌شد.'}`); }
  skillUp('attar', broke ? 3 : 5 + q * 8); if (!passTime(50)) refresh();
}
function tickStill(dt) {
  if (!run) return; const was = run.fill, r = AB.tick(run, dt, steady());
  if (run.flow > .1 && Math.floor(was * 42) !== Math.floor(run.fill * 42)) { drops.push({ x: 860, y: 505 + SY, v: 0 }); Sound.play('drip'); }
  if (r.broke || r.done) return endStill();
  const h = $('#gHeat b'); if (!h) return;
  h.style.left = run.heat * 100 + '%'; $('#gCool b').style.width = run.cool * 100 + '%'; $('#gFill b').style.width = run.fill * 100 + '%'; $('#gFill b').style.background = AB.LIST[run.id].color;
  const text = run.burst > .35 ? 'قرع می‌لرزد! رهایش کن!' : r.over ? 'تند شد. دَم نده.' : run.cool < .3 ? 'آب تشت گرم است؛ بخار نمی‌چکد.' : r.inside ? 'می‌چکد. همین‌طور.' : 'هنوز سرد است. بدم.'; if ($('#gText').textContent !== text) { $('#gText').textContent = text; $('#gText').className = run.burst > .35 || r.over ? 'bad' : r.inside ? 'up' : ''; }
}
function drawStillArt(time, dt) {
  const g = sg, w = run && AB.LIST[run.id], c = w ? rgb(w.color) : [150, 170, 170], heat = run ? run.heat : .06; g.clearRect(0, 0, 1280, 720); let f;
  // آتش دهانه‌ی کوره
  g.save(); g.beginPath(); g.moveTo(148, 560 + SY); g.lineTo(148, 512 + SY); g.arc(208, 514 + SY, 60, Math.PI, 0); g.lineTo(268, 560 + SY); g.clip(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) { const x = 152 + i * 10, h = (14 + heat * 92) * (.65 + .35 * Math.sin(time / (80 + i * 11) + i * 1.9)) * (1 - Math.abs(i - 5.5) / 14), y = 558 + SY; f = g.createLinearGradient(0, y, 0, y - h); f.addColorStop(0, 'rgba(255,170,60,.75)'); f.addColorStop(.6, 'rgba(240,90,20,.4)'); f.addColorStop(1, 'rgba(200,40,10,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x - 8, y - h * .6, x + Math.sin(time / 120 + i) * 6, y - h); g.quadraticCurveTo(x + 9, y - h * .5, x + 11, y); g.fill(); }
  g.restore();
  f = g.createRadialGradient(208, 520 + SY, 10, 208, 520 + SY, 210); f.addColorStop(0, `rgba(255,140,50,${.12 + heat * .3})`); f.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = f; g.fillRect(0, 310 + SY, 430, 400);
  // قرع
  if (run) {
    const top = GOURD.y - 2 + run.fill * 46, shake = run.burst > .2 ? (Math.random() - .5) * run.burst * 9 : 0;
    g.save(); g.beginPath(); g.ellipse(GOURD.x, GOURD.y, GOURD.rx, GOURD.ry, 0, 0, 7); g.clip(); g.translate(shake, 0);
    f = g.createLinearGradient(0, top, 0, GOURD.y + 92); f.addColorStop(0, css(blend(c, light, .35), .72)); f.addColorStop(1, css(blend(c, dark, .35), .86)); g.fillStyle = f; g.beginPath(); g.moveTo(110, top); for (let x = 110; x <= 356; x += 12) g.lineTo(x, top + Math.sin(x / 19 + time / 210) * (1 + heat * 5)); g.lineTo(356, 440 + SY); g.lineTo(110, 440 + SY); g.fill();
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + time / (2600 - heat * 1500), r = .2 + (i * .618 % 1) * .75, x = GOURD.x + Math.cos(a) * r * 96, y = top + 12 + (i * .43 % 1) * 70 + Math.sin(time / 500 + i) * 7 * (heat + .2); g.fillStyle = css(blend(c, i % 2 ? dark : light, .3), .85); g.beginPath(); g.ellipse(x, y, 7, 3.5, a * 1.3, 0, 7); g.fill(); }
    for (let i = 0; i < heat * 42; i++) { const k = (time / (900 + i * 23) + i * .618) % 1, x = GOURD.x + ((i * .754 % 1) - .5) * 170; g.strokeStyle = `rgba(255,252,235,${.75 * (1 - k * .5)})`; g.lineWidth = 1.3; g.beginPath(); g.arc(x + Math.sin(time / 160 + i) * 3, GOURD.y + 88 - k * (GOURD.y + 88 - top), 1.6 + k * 4.4, 0, 7); g.stroke(); }
    g.restore();
    if (run.flow > .05 && Math.random() < dt * 22 * run.flow) vapor.push({ k: 0, s: 5 + Math.random() * 6 });
    if (Math.random() < dt * heat * 20) vapor.push({ up: 1, k: 0, x: GOURD.x + (Math.random() - .5) * 110, y: top, s: 12 + Math.random() * 12 });
  }
  for (const v of vapor) { v.k += dt * (v.up ? .9 : .42); let x, y, al; if (v.up) { x = v.x + (GOURD.x - v.x) * v.k; y = v.y - v.k * (v.y - 200 - SY); al = .3 * (1 - v.k); } else { const at = Math.min(6.999, v.k * 7), i = Math.floor(at), t = at - i; x = PIPE[i][0] + (PIPE[i + 1][0] - PIPE[i][0]) * t; y = PIPE[i][1] + (PIPE[i + 1][1] - PIPE[i][1]) * t; al = .5 * Math.sin(Math.min(1, v.k) * Math.PI); } f = g.createRadialGradient(x, y, 0, x, y, v.s); f.addColorStop(0, `rgba(255,250,230,${Math.max(0, al)})`); f.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = f; g.fillRect(x - v.s, y - v.s, v.s * 2, v.s * 2); }
  vapor = vapor.filter(v => v.k < 1);
  // تشت: آب که گرم شود رنگ و بخارش می‌گوید
  coolFlash = Math.max(0, coolFlash - dt * 1.3);
  if (run) { const warm = 1 - run.cool; g.fillStyle = `rgba(205,96,60,${warm * .34})`; g.beginPath(); g.ellipse(TUB.x, TUB.y, 112, 26, 0, 0, 7); g.fill(); if (warm > .5 && Math.random() < dt * 9 * warm) vapor.push({ up: 1, k: 0, x: TUB.x + (Math.random() - .5) * 180, y: TUB.y, s: 20 }); }
  for (let i = 0; i < 3; i++) { const k = (time / 2200 + i / 3) % 1; g.strokeStyle = `rgba(235,250,250,${(.3 + coolFlash * .6) * (1 - k)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(TUB.x + 60, TUB.y, 14 + k * 62, 4 + k * 15, 0, 0, 7); g.stroke(); }
  if (coolFlash > 0) { f = g.createLinearGradient(540, 0, 566, 0); f.addColorStop(0, 'rgba(150,210,220,.2)'); f.addColorStop(.5, 'rgba(230,250,252,.85)'); f.addColorStop(1, 'rgba(150,210,220,.2)'); g.fillStyle = f; g.fillRect(544, 270 + SY, 18, 118); }
  // شیشه‌ی گیرنده
  if (run && run.fill > 0) { const lv = CATCH.y + CATCH.ry - run.fill * 92; g.save(); g.beginPath(); g.ellipse(CATCH.x, CATCH.y, CATCH.rx, CATCH.ry, 0, 0, 7); g.clip(); f = g.createLinearGradient(0, lv, 0, CATCH.y + 56); f.addColorStop(0, css(blend(c, light, .3), .92)); f.addColorStop(1, css(c, .95)); g.fillStyle = f; g.fillRect(790, lv, 160, 160); g.fillStyle = css(blend(c, light, .6), .8); g.beginPath(); g.ellipse(CATCH.x, lv, CATCH.rx * Math.sqrt(Math.max(0, 1 - ((lv - CATCH.y) / CATCH.ry) ** 2)), 5, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,245,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(CATCH.x - 8, CATCH.y - 2, 50, 3.4, 4.2); g.stroke(); }
  const floor = run ? CATCH.y + CATCH.ry - run.fill * 92 : CATCH.y + 50;
  for (const d of drops) { d.v += dt * 620; d.y += d.v * dt; g.fillStyle = css(blend(c, light, .4), .95); g.beginPath(); g.moveTo(d.x + 5, d.y - 9); g.quadraticCurveTo(d.x + 11, d.y + 2, d.x + 5, d.y + 4); g.quadraticCurveTo(d.x - 1, d.y + 2, d.x + 5, d.y - 9); g.fill(); }
  drops = drops.filter(d => d.y < floor);
}

hold($('#blowBtn'), () => { if (run) { run.blow = true; Sound.play('fire'); } }, () => { if (run) run.blow = false; });
$('#stillArt').addEventListener('pointerdown', ev => { if (!run) return; const [x, y] = pointOn($('#stillArt'), ev); if (x < 390 && y > 390) { run.blow = true; Sound.play('fire'); } else if (x > 440 && x < 710 && y > 340) ACTIONS.stillCool(); });
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#stillArt').addEventListener(n, () => { if (run) run.blow = false; });

/* هر چه از آبگون یا معجون بنوشی، بر تنت می‌نشیند */
function drinkWater(id) { const t = AB.drink(S, id); if (!t) return; Sound.play('bubble'); say(t); if (!passTime(4)) { toast(t); refresh(); } }
Object.assign(ACTIONS, {
  stillTab: d => { stillTab = d.id; stillNote = ''; Sound.play('tap'); refresh(); },
  stillRun: d => { const w = AB.LIST[d.id]; if (run || (S.inv[w.herb] || 0) < AB.NEED) return; S.inv[w.herb] -= AB.NEED; run = AB.newRun(d.id); drops = []; vapor = []; stillNote = ''; Sound.play('bubble'); refresh(); },
  stillCool: () => { if (!run) return; AB.refresh(run); coolFlash = 1; Sound.play('bubble'); },
  stillStop: () => { if (!run) return; stillNote = 'آتش را خواباندی. گیاه نیم‌پخته به کاری نمی‌آید.'; run = null; refresh(); },
  distill: d => {
    const s = SALTS[d.id]; if (!Object.entries(s.cost).every(([k, n]) => (S.inv[k] || 0) >= n)) return;
    for (const [k, n] of Object.entries(s.cost)) S.inv[k] -= n;
    S.salts[d.id] = (S.salts[d.id] || 0) + 1; Sound.play('magic'); skillUp('attar', 3); if (!passTime(25)) refresh();
  },
  waterUse: d => drinkWater(d.id),
  waterSell: d => { if (!inLifeTown() || !waterCount(d.id)) return; const g = waterPrice(d.id); S.waters[d.id]--; S.gold += g; S.waterSold = [S.day, (S.waterSold && S.waterSold[0] === S.day ? S.waterSold[1] : 0) + 1]; Sound.play('coin'); skillUp('trade', 1); toast(`${AB.LIST[d.id].name}: ${fa(g)} سکه`); if (!passTime(5)) refresh(); },
  potionDrink: d => { const p = S.potions.splice(+d.i, 1)[0]; if (!p) return; const t = AB.tonic(S, p); Sound.play('magic'); say(`${potionName(p)} را سر کشیدی. ${t}`, 'up'); if (!passTime(4)) { toast(t); refresh(); } },
});
