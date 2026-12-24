/* کارگاه: نقشه‌ی کیمیا، هاون برنجی و دیگ مسی روی میز، گرداب */
'use strict';
const map = $('#map'), mx = map.getContext('2d');
const fog = document.createElement('canvas'); fog.width = map.width; fog.height = map.height;
const fx = fog.getContext('2d');
const bc = $('#bench'), bg = bc.getContext('2d');
let zoom = 58, pan = [0, 0], stirAngle = .6, watering = false, swirling = false;
function drawLab() {
  $('#shelf').innerHTML = Object.keys(ING).filter(id => unlocked(id) || S.inv[id]).concat(rareOwned()).map(id =>
    `<button class="ing ${ing(id).rare === undefined ? '' : 'rare'} ${S.mortar && S.mortar.id === id ? 'sel' : ''}" data-act="take" data-id="${id}" ${S.inv[id] ? '' : 'disabled'}>
      <i>${fa(S.inv[id] || 0)}</i>${icon(id)}<span>${ing(id).name}</span></button>`).join('');
  $('#addPot').disabled = $('#putBack').disabled = !S.mortar;
  $('#salts').innerHTML = Object.entries(SALTS).filter(([id]) => S.salts[id]).map(([id, s]) => `<button data-act="salt" data-id="${id}"><i style="background:${s.color}"></i>${s.name.replace('نمک ', '')} ${fa(S.salts[id])}</button>`).join('');
  mortarLabel(); drawBrewInfo();
}
function mortarLabel() {
  const m = S.mortar, g = m && ing(m.id);
  $('#mortarName').innerHTML = m ? `<b>${g.name}</b>${g.trait ? ' ' + R.TRAITS[g.trait].icon + ' ' + R.TRAITS[g.trait].name : ''}<i class="meter"><u style="width:${m.grind * 100}%"></u></i><small>${m.grind < .03 ? 'دسته را بالا ببر و بکوب، یا دایره‌وار بسای' : m.grind < .4 ? 'خرد شده' : m.grind < .8 ? 'نیم‌کوب' : m.grind < 1 ? 'نرم' : 'گَرد شد'} · ${fa(Math.round(m.grind * 100))}٪</small>` : '<small>گیاهی از سینی پایین در هاون بینداز</small>';
}
function drawBrewInfo() {
  const b = S.brew, hp = Math.round(b.hp * 100), ctx = mapCtx();
  $('#brewInfo').innerHTML = `<span class="hpBar" title="سلامت معجون"><u style="width:${hp}%"></u><b>سلامت ${fa(hp)}٪</b></span>` +
    (b.effects.length ? b.effects.map(chip).join('') + `<span>ارزش ${fa(L.potionValue(b.effects))}</span>` : `<span>${b.path.length ? 'هم بزن تا معجون روی نقشه راه بیفتد.' : S.mortar ? 'کوبیدی؟ در دیگ بریز.' : 'دیگ آماده است.'}</span>`);
  const t = L.touching(b, ctx);
  $('#mapInfo').textContent = L.vortexAt(b, ctx) ? 'گرداب: دَم را نگه دار'
    : t ? `${S.found.includes(t.id) ? EFF[t.id].name : 'اثری ناشناخته'}${t.pure > 1 ? ' خالص' : ''} — درجه‌ی ${fa(t.tier)} ، حالا «دَم»`
    : L.hazardAt(b.x, b.y, ctx) ? 'زهر! زود رد شو یا آب بریز' : '';
}
function reveal() {
  const b = S.brew, r = (S.up.lens ? 2.4 : 1.6) + (pet('behzad') ? .9 : 0);
  if (!S.seen.some(([x, y, sr]) => sr >= r && Math.hypot(x - b.x, y - b.y) < .5)) S.seen.push([+b.x.toFixed(2), +b.y.toFixed(2), r]);
}
/* پس از هر حرکت: کشف نقشه و بررسی خرابی */
function moved() {
  pan = [0, 0]; reveal();
  if (S.brew.hp <= 0 && pet('phoenix') && !S.revived) { S.revived = true; S.brew.hp = .5; Sound.play('magic'); toast('🔥 ققنوس معجون را از خاکستر برگرداند!'); }
  if (S.brew.hp <= 0) {
    S.brew = L.newBrew(); swirling = watering = false;
    Sound.play('bad'); toast('☠ معجون در زهر سوخت و از بین رفت!'); refresh();
    return;
  }
  drawBrewInfo();
}
function move(fn, dist) { if (fn(S.brew, dist, mapCtx())) moved(); }
function bellows() {
  Sound.play('fire');
  const ctx = mapCtx(), t = L.imbue(S.brew, ctx);
  if (!t) return toast(L.touching(S.brew, ctx) ? 'بیش از این نمی‌شود (درجه را بهتر کن یا اثر کمتری بده).' : 'شیشه باید روی یک نشان اثر باشد.');
  if (!S.found.includes(t.id)) { S.found.push(t.id); toast(`✨ کشف تازه: ${EFF[t.id].name}!`); }
  else toast(`${EFF[t.id].name} با درجه‌ی ${fa(t.tier)} در معجون نشست`);
  Sound.play('magic'); refresh();
}
function bottleIt() {
  const b = S.brew;
  if (!b.effects.length) return toast('اول باید با «دَم» اثری به معجون بدهی.');
  S.potions.push({ effects: b.effects, used: b.used });
  pendingRecipe = { effects: b.effects.map(e => ({ ...e })), used: { ...b.used } };
  S.brew = L.newBrew(); burstAt = 1; Sound.play('magic'); if (passTime(20)) return; skillUp('attar', 4); refresh();
  modal(`<h2>معجون ${potionName(pendingRecipe)} آماده شد</h2><p>${pendingRecipe.effects.map(chip).join('')}</p>
    <p>مواد مصرفی: ${usedText(pendingRecipe.used)}</p>
    <div class="row"><button class="green" data-act="saveRecipe">ثبت نسخه در دفتر</button><button data-act="close">باشه</button></div>`);
}
Object.assign(ACTIONS, {
  take: d => {
    if (!S.inv[d.id]) return;
    if (S.mortar) give(S.mortar.id);
    S.inv[d.id]--; S.mortar = { id: d.id, grind: 0 }; pan = [0, 0]; drop = 1; Sound.play('tap'); refresh();
  },
  putBack: () => { if (S.mortar) { give(S.mortar.id); S.mortar = null; refresh(); } },
  addPot: () => {
    if (!S.mortar) return;
    pourIn(S.mortar); L.addIngredient(S.brew, S.mortar.id, S.mortar.grind, brewOpt()); S.mortar = null;
    if (passTime(5)) return; Sound.play('bubble'); toast('حالا دیگ را دایره‌وار هم بزن.'); refresh();
  },
  bottle: bottleIt,
  dump: () => { S.brew = L.newBrew(); pan = [0, 0]; toast('دیگ خالی شد.'); refresh(); },
  zoomIn: () => { zoom = Math.min(100, zoom * 1.25); }, zoomOut: () => { zoom = Math.max(30, zoom / 1.25); }, center: () => { pan = [0, 0]; },
  salt: d => {
    if (!S.salts[d.id]) return;
    if (!L.useSalt(S.brew, d.id, mapCtx())) return toast(d.id === 'nabat' ? 'معجون سالم است.' : 'اول ماده‌ای در دیگ بریز.');
    S.salts[d.id]--; Sound.play('bubble'); moved(); refresh();
  },
});

/* ---------- نقشه ---------- */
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
function drawMap(time) {
  const Wd = map.width, H = map.height, b = S.brew, ctx = mapCtx();
  const cx = b.x + pan[0], cy = b.y + pan[1];
  const X = x => Wd / 2 + (x - cx) * zoom, Y = y => H / 2 + (y - cy) * zoom;
  const rx = Wd / 2 / zoom + 1, ry = H / 2 / zoom + 1;
  const feat = L.features(ctx, cx, cy, rx, ry);
  const seen = (x, y) => S.seen.some(([sx, sy, r]) => Math.hypot(x - sx, y - sy) < r);
  mx.fillStyle = '#e6d3a8'; mx.fillRect(0, 0, Wd, H);
  mx.strokeStyle = '#8a64401f'; mx.lineWidth = 2;
  for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { mx.beginPath(); mx.moveTo(X(i), 0); mx.lineTo(X(i), H); mx.stroke(); }
  for (let i = Math.floor(cy - ry); i <= cy + ry; i++) { mx.beginPath(); mx.moveTo(0, Y(i)); mx.lineTo(Wd, Y(i)); mx.stroke(); }
  mx.strokeStyle = '#8a644066';
  for (let r = 2; r <= 10; r += 2) { mx.beginPath(); mx.arc(X(0), Y(0), r * zoom, 0, 7); mx.stroke(); }
  mx.textAlign = 'center'; mx.textBaseline = 'middle';
  for (const [hx, hy, r] of feat.hazards) {
    mx.fillStyle = '#4b5d2a99'; mx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = i / 16 * Math.PI * 2, k = r * (i % 2 ? .88 : 1.08);
      mx.lineTo(X(hx + Math.cos(a) * k), Y(hy + Math.sin(a) * k));
    }
    mx.fill();
    mx.fillStyle = '#1d2410'; mx.font = `${r * zoom * .9}px serif`; mx.fillText('☠', X(hx), Y(hy));
  }
  for (const v of feat.vortexes) {
    mx.strokeStyle = '#1f5f8a'; mx.lineWidth = 4; mx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = i / 60 * Math.PI * 5 + time / 900, r = v.r * i / 60;
      mx.lineTo(X(v.x + Math.cos(a) * r), Y(v.y + Math.sin(a) * r));
    }
    mx.stroke();
    if (seen(v.x, v.y)) { // پس از کشف، مقصد گرداب دیده می‌شود
      mx.setLineDash([3, 12]); mx.lineWidth = 2; mx.beginPath(); mx.moveTo(X(v.x), Y(v.y)); mx.lineTo(X(v.to[0]), Y(v.to[1])); mx.stroke();
      mx.setLineDash([]); mx.beginPath(); mx.arc(X(v.to[0]), Y(v.to[1]), zoom * .2, 0, 7); mx.stroke();
    }
  }
  for (const e of feat.effects) {
    const d = EFF[e.id], known = S.found.includes(e.id);
    const got = b.effects.find(q => q.id === e.id);
    flask(X(e.x), Y(e.y), zoom * .46, known ? d.color + '88' : '#fff6', e.pure > 1 ? '#b8860b' : '#5a3b25', [6, 4]);
    mx.fillStyle = known ? '#2a1a10' : '#5a3b25';
    mx.font = `bold ${zoom * .36}px Vazirmatn, Tahoma`; mx.fillText(known ? d.glyph : '؟', X(e.x), Y(e.y) + zoom * .1);
    if (known) {
      mx.font = `bold ${Math.max(18, zoom * .3)}px Vazirmatn, Tahoma`;
      mx.fillText(d.name + (e.pure > 1 ? ` ×${fa(e.pure)}` : got ? ' ✓' : ''), X(e.x), Y(e.y) + zoom * .75);
    }
  }
  // مه روی سرزمین‌های ندیده
  fx.globalCompositeOperation = 'source-over';
  fx.clearRect(0, 0, Wd, H); fx.fillStyle = '#7b6247d6'; fx.fillRect(0, 0, Wd, H);
  fx.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of cursed('blind') ? [[b.x, b.y, 1.5]] : S.seen) {
    const px = X(x), py = Y(y), pr = r * zoom;
    if (px < -pr || py < -pr || px > Wd + pr || py > H + pr) continue;
    const g = fx.createRadialGradient(px, py, pr * .65, px, py, pr);
    g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
    fx.fillStyle = g; fx.beginPath(); fx.arc(px, py, pr, 0, 7); fx.fill();
  }
  mx.drawImage(fog, 0, 0);
  mx.strokeStyle = '#5a3b25'; mx.lineWidth = 3; mx.beginPath();
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, k = zoom * (i % 2 ? .14 : .32); mx.lineTo(X(0) + Math.cos(a) * k, Y(0) + Math.sin(a) * k); }
  mx.stroke();
  const line = (from, pts, color, dash) => {
    mx.strokeStyle = color; mx.lineWidth = 6; mx.setLineDash(dash); mx.beginPath(); mx.moveTo(X(from[0]), Y(from[1]));
    pts.forEach(p => mx.lineTo(X(p[0]), Y(p[1]))); mx.stroke(); mx.setLineDash([]);
  };
  if (b.path.length) line([b.x, b.y], b.path, '#7a2e1d', [14, 9]);
  if (S.mortar) {
    const end = L.pathEnd(b), opt = brewOpt();
    line(end, L.placed(b, S.mortar.id, 1, opt), '#1f6f8b55', [4, 10]);
    const pts = L.placed(b, S.mortar.id, S.mortar.grind, opt);
    line(end, pts, '#1f6f8b', [10, 8]);
    const t = pts[pts.length - 1];
    mx.fillStyle = '#1f6f8b'; mx.beginPath(); mx.arc(X(t[0]), Y(t[1]), 8, 0, 7); mx.fill();
  }
  const t = L.touching(b, ctx);
  if (t) {
    mx.strokeStyle = EFF[t.id].color; mx.lineWidth = 3 + t.tier * 2; mx.beginPath();
    mx.arc(X(b.x), Y(b.y), zoom * (.65 + Math.sin(time / 180) * .05), 0, 7); mx.stroke();
  }
  const top = b.effects.length ? EFF[b.effects[b.effects.length - 1].id].color : '#5fb4c9';
  flask(X(b.x), Y(b.y), zoom * .42, top, '#22140c', [], b.hp);
}

/* ---------- هاون و دیگ روی میز ---------- */
/* مختصات روی بوم bench؛ دهانه‌ی دیگ و هاون از روی نقاشی خوانده شده */
const POT = { x: 234, y: 152, rx: 160, ry: 70 }, MOR = { x: 584, y: 158, rx: 97, ry: 46 };
const herbColor = id => ing(id).color || HERB[ing(id).dried || id];
const HERB = { mint: '#5f8a4a', saffron: '#d0632c', thistle: '#8d5c99', mushroom: '#a4553a', rose: '#d96b86', borage: '#4f6fc4', valerian: '#c79ac0', anar: '#c02b3d', crystal: '#a8dde3', feather: '#e9992f' };
const picture = src => { const i = new Image(); i.src = src; return i; };
const PESTLE = picture('img/pestle.webp'), LADLE = picture('img/ladle.webp');
const rgb = h => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const light = [255, 246, 214], dark = [18, 12, 8];
let liquid = [70, 120, 122], spinV = .25, spin = 0, boil = .4, burstAt = 0, drop = 0, jolt = 0, tilt = 0;
let club = { x: 640, y: 150, down: false, vy: 0 }, rings = [], motes = [], puffs = [];
function mortarDirty() { club = { x: 640, y: 150, down: false, vy: 0 }; motes = []; rings = []; liquid = [70, 120, 122]; }
/* رنگ مایع از خود مواد می‌آید، بعد از اثری که در آن نشسته */
function brewColor() {
  const b = S.brew, used = Object.entries(b.used); let c = [70, 120, 122];
  if (used.length) { const sum = used.reduce((s, [, n]) => s + n, 0); c = blend(c, used.reduce((a, [id, n]) => a.map((v, i) => v + rgb(herbColor(id))[i] * n / sum), [0, 0, 0]), Math.min(.78, .4 + sum * .1)); }
  if (b.effects.length) c = blend(c, rgb(EFF[b.effects[b.effects.length - 1].id].color), .72);
  return blend(c, [52, 54, 34], Math.max(0, 1 - b.hp) * .75);
}
const inPot = (g, k = 1) => { g.beginPath(); g.ellipse(POT.x, POT.y, POT.rx * k, POT.ry * k, 0, 0, 7); };
/* مشتی گَرد از هاون به دیگ می‌پرد */
function pourIn(m) {
  const c = rgb(herbColor(m.id));
  for (let i = 0; i < 46; i++) motes.push({ x: MOR.x - 30 + Math.random() * 50, y: MOR.y - 6 + Math.random() * 16, to: [POT.x + (Math.random() - .3) * 150, POT.y + 8 + Math.random() * 40], t: -Math.random() * .35, s: m.grind > .6 ? 1.6 + Math.random() * 1.8 : 3 + Math.random() * 4, c });
}
function drawPot(g, time, dt) {
  liquid = blend(liquid, brewColor(), Math.min(1, dt * 1.8));
  spinV += ((swirling ? 5 : .22) - spinV) * Math.min(1, dt * .8); spin += spinV * dt;
  boil += ((swirling || watering ? 1 : S.brew.path.length ? .65 : .4) - boil) * Math.min(1, dt * 1.4);
  const cy = POT.y + 14, lx = POT.rx * .95, ly = POT.ry * .84, fast = Math.min(1, Math.abs(spinV) / 5);
  // آتش زیر دیگ
  const heat = .5 + .5 * Math.sin(time / 260) * .3 + boil * .5;
  let f = g.createRadialGradient(234, 452, 8, 234, 452, 150); f.addColorStop(0, `rgba(255,140,50,${.34 * heat})`); f.addColorStop(1, 'rgba(255,90,20,0)');
  g.fillStyle = f; g.fillRect(84, 350, 300, 190);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 11; i++) {
    const x = 138 + i * 19.5, h = (12 + 22 * boil) * (.6 + .4 * Math.sin(time / (90 + i * 13) + i * 2.3)) * (1 - Math.abs(i - 5) / 11), y = 448 + (i % 3) * 9;
    f = g.createLinearGradient(0, y, 0, y - h * 1.7); f.addColorStop(0, 'rgba(255,150,50,.5)'); f.addColorStop(1, 'rgba(220,50,10,0)'); g.fillStyle = f;
    g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x - 5, y - h * .8, x + Math.sin(time / 130 + i) * 4, y - h * 1.7); g.quadraticCurveTo(x + 6, y - h * .7, x + 9, y); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // مایع
  g.save(); inPot(g); g.clip();
  f = g.createRadialGradient(POT.x - 34, cy - 20, 6, POT.x, cy, lx); f.addColorStop(0, css(blend(liquid, light, .32))); f.addColorStop(.55, css(liquid)); f.addColorStop(1, css(blend(liquid, dark, .62)));
  g.fillStyle = f; g.beginPath(); g.ellipse(POT.x, cy, lx, ly, 0, 0, 7); g.fill(); g.strokeStyle = css(blend(liquid, light, .4), .5); g.lineWidth = 1.6; g.stroke();
  g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { // رگه‌های چرخش، نزدیک میانه تندتر
    const r = .2 + (i * .618 % 1) * .72, a = i * 2.4 + spin * (1.5 - r), len = .35 + fast * 1.5;
    g.strokeStyle = i % 2 ? css(blend(liquid, light, .55), .2 + fast * .25) : css(blend(liquid, dark, .5), .32); g.lineWidth = 2 + (i % 3) * 1.6;
    g.beginPath(); g.ellipse(POT.x, cy, lx * r, ly * r, 0, a, a + len); g.stroke();
  }
  if (fast > .3) { f = g.createRadialGradient(POT.x, cy, 2, POT.x, cy, 60 * fast); f.addColorStop(0, css(blend(liquid, dark, .8), fast)); f.addColorStop(1, css(liquid, 0)); g.save(); g.translate(0, cy * .55); g.scale(1, .45); g.fillStyle = f; g.fillRect(POT.x - 70, cy - 70, 140, 140); g.restore(); }
  const herbs = Object.keys(S.brew.used); // خرده‌های شناور
  for (let i = 0; i < Math.min(48, herbs.length * 14); i++) {
    const r = .15 + (i * .7548 % 1) * .78, a = i * 1.9 + spin * (1.4 - r) + Math.sin(time / 1700 + i) * .1, x = POT.x + Math.cos(a) * lx * r, y = cy + Math.sin(a) * ly * r;
    g.fillStyle = css(blend(rgb(herbColor(herbs[i % herbs.length])), i % 2 ? dark : light, .25), .85); g.beginPath(); g.ellipse(x, y, 2.2 + i % 3, 1.4 + i % 2, a, 0, 7); g.fill();
  }
  if (Math.random() < dt * (3 + boil * 16)) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * .8; rings.push({ x: POT.x + Math.cos(a) * lx * r, y: cy + Math.sin(a) * ly * r, t: 0, s: 3 + Math.random() * 7 * boil }); }
  for (const q of rings) { // حباب: برآمدن، ترکیدن، حلقه
    q.t += dt * 1.7; const up = Math.min(1, q.t * 1.6);
    if (q.t < .62) { g.fillStyle = css(blend(liquid, light, .28), .85); g.beginPath(); g.ellipse(q.x, q.y - up * q.s * .5, q.s * up, q.s * up * .86, 0, 0, 7); g.fill(); g.strokeStyle = css(light, .55); g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,240,.8)'; g.beginPath(); g.arc(q.x - q.s * .3, q.y - q.s * .8 * up, q.s * .17, 0, 7); g.fill(); }
    else { const k = (q.t - .62) / .38; g.strokeStyle = css(light, .4 * (1 - k)); g.lineWidth = 1.4; g.beginPath(); g.ellipse(q.x, q.y, q.s * (1 + k * 2), q.s * (.5 + k), 0, 0, 7); g.stroke(); }
  }
  rings = rings.filter(q => q.t < 1);
  g.strokeStyle = 'rgba(255,250,225,.24)'; g.lineWidth = 7; g.beginPath(); g.ellipse(POT.x, cy, lx * .84, ly * .8, 0, 3.6, 4.7); g.stroke();
  f = g.createLinearGradient(0, POT.y - POT.ry, 0, POT.y + 10); f.addColorStop(0, 'rgba(10,6,3,.62)'); f.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = f; g.fillRect(POT.x - 170, POT.y - 80, 340, 100);
  g.restore();
  if (watering) { // ریزش آب
    const x = POT.x - 96, sway = Math.sin(time / 70) * 2; f = g.createLinearGradient(x - 7, 0, x + 8, 0); f.addColorStop(0, 'rgba(150,205,215,.35)'); f.addColorStop(.5, 'rgba(225,245,248,.85)'); f.addColorStop(1, 'rgba(130,190,205,.35)');
    g.fillStyle = f; g.beginPath(); g.moveTo(x - 5, -4); g.bezierCurveTo(x - 6, 50, x - 9 + sway, 110, x - 8, cy + 4); g.lineTo(x + 9, cy + 4); g.bezierCurveTo(x + 9 + sway, 110, x + 6, 50, x + 5, -4); g.fill();
    if (Math.random() < dt * 26) rings.push({ x: x + (Math.random() - .5) * 34, y: cy + 4 + Math.random() * 10, t: .55, s: 4 + Math.random() * 6 });
  }
  // ملاقه: بخش زیر مایع محو است
  if (LADLE.complete) {
    const x = POT.x + Math.cos(stirAngle) * lx * .56, y = cy + Math.sin(stirAngle) * ly * .46, ang = Math.cos(stirAngle) * .3, w = 64, h = 312;
    const paint = () => { g.translate(x, y); g.rotate(ang); g.drawImage(LADLE, -w / 2, 44 - h, w, h); };
    g.save(); g.beginPath(); g.rect(-20, -20, 520, y + 14); g.clip(); paint(); g.restore();
    g.save(); inPot(g, .97); g.clip(); g.beginPath(); g.rect(0, y - 6, 520, 120); g.clip(); g.globalAlpha = .3; paint(); g.restore();
    g.strokeStyle = css(blend(liquid, light, .6), .7); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 5, 22, 7, 0, 0, 7); g.stroke();
  }
  // بخار
  if (Math.random() < dt * (1.6 + boil * 3)) puffs.push({ x: POT.x + (Math.random() - .5) * 190, y: POT.y + 6, t: 0, s: 18 + Math.random() * 20, d: Math.random() * 20 - 10 });
  for (const p of puffs) { p.t += dt * .42; const r = p.s * (1 + p.t * 1.6), y = p.y - p.t * 150, x = p.x + p.d * p.t + Math.sin(p.t * 5 + p.s) * 9, al = Math.sin(Math.min(1, p.t) * Math.PI) * .17; f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(245,236,214,${al})`); f.addColorStop(1, 'rgba(245,236,214,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }
  puffs = puffs.filter(p => p.t < 1);
  if (burstAt > 0) { burstAt = Math.max(0, burstAt - dt * 1.4); f = g.createRadialGradient(POT.x, POT.y, 0, POT.x, POT.y, 220 * (1.2 - burstAt)); f.addColorStop(0, `rgba(255,235,170,${burstAt * .7})`); f.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = f; g.fillRect(0, 0, 480, 400); }
}
function drawBowl(g, time, dt) {
  const m = S.mortar, by = MOR.y + 13, bx = MOR.rx * .82, bh = MOR.ry * .7;
  drop = Math.max(0, drop - dt * 2.6); jolt = Math.max(0, jolt - dt * 5);
  if (m) {
    const c = rgb(herbColor(m.id)), k = m.grind;
    g.save(); g.beginPath(); g.ellipse(MOR.x, MOR.y, MOR.rx, MOR.ry, 0, 0, 7); g.clip();
    if (k > .04) { // بستر گَرد
      const f = g.createRadialGradient(MOR.x - 14, by - 6, 4, MOR.x, by, bx); f.addColorStop(0, css(blend(c, light, .3), Math.min(1, k * 1.5))); f.addColorStop(.7, css(blend(c, dark, .22), Math.min(1, k * 1.5))); f.addColorStop(1, css(blend(c, dark, .6), 0));
      g.fillStyle = f; g.beginPath(); g.ellipse(MOR.x, by + 3, bx * (.6 + k * .4), bh * (.6 + k * .4), 0, 0, 7); g.fill();
      for (let i = 0; i < k * 230; i++) { const r = Math.sqrt(i * .618 % 1) * .92, a = i * 2.39996; g.fillStyle = css(blend(c, i % 3 ? dark : light, i % 3 ? .35 : .45), .75); g.fillRect(MOR.x + Math.cos(a) * bx * r, by + 3 + Math.sin(a) * bh * r, 1.7, 1.4); }
    }
    for (let i = 0; i < 34; i++) { // هر تکه آستانه‌ی خرد شدن خودش را دارد
      const at = .12 + (i * .618 % 1) * .8; if (k > at) continue;
      const r = Math.sqrt((i + .5) / 34), a = i * 2.39996 + k * 2, s = (15 - i % 4 * 2) * (1 - k / at * .55), hop = jolt * (6 + i % 5 * 3), fall = drop * (170 + i * 8);
      const x = MOR.x + Math.cos(a) * r * bx * .84, y = by - 4 + Math.sin(a) * r * bh * .8 - hop - fall - (1 - r) * 9 * (1 - k);
      g.save(); g.translate(x, y); g.rotate(a * 1.7 + hop * .06); g.fillStyle = css(blend(c, i % 2 ? light : dark, .1 + i % 3 * .09)); g.strokeStyle = css(blend(c, dark, .62)); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .72, s, 0); g.quadraticCurveTo(0, s * .72, -s, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s * .8, 0); g.lineTo(s * .8, 0); g.stroke(); g.restore();
    }
    const f = g.createLinearGradient(0, MOR.y - MOR.ry, 0, MOR.y); f.addColorStop(0, 'rgba(10,6,3,.55)'); f.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = f; g.fillRect(MOR.x - 100, MOR.y - 50, 200, 60); g.restore();
  }
  // دسته‌ی هاون؛ بی‌لمس به لبه تکیه می‌دهد
  if (!club.down) { club.x += (MOR.x + 44 - club.x) * Math.min(1, dt * 7); club.y += (MOR.y + 14 - club.y) * Math.min(1, dt * 7); }
  const want = club.down ? (club.x - MOR.x) / 330 : .34; tilt += (want - tilt) * Math.min(1, dt * 9);
  if (PESTLE.complete) {
    const lift = Math.max(0, MOR.y + 18 - club.y); g.fillStyle = `rgba(0,0,0,${Math.max(.08, .4 - lift / 260)})`; g.beginPath(); g.ellipse(club.x, MOR.y + 24, 34 + lift * .1, 11, 0, 0, 7); g.fill();
    g.save(); g.translate(club.x, club.y); g.rotate(tilt); g.drawImage(PESTLE, -35, -262, 70, 265); g.restore();
  }
}
function drawBench(time, dt) {
  const g = bg; g.clearRect(0, 0, bc.width, bc.height);
  drawPot(g, time, dt); drawBowl(g, time, dt);
  for (const p of motes) { p.t += dt * 1.9; if (p.t < 0) continue; const t = Math.min(1, p.t), x = p.to ? p.x + (p.to[0] - p.x) * t : p.x + p.vx * p.t, y = p.to ? p.y + (p.to[1] - p.y) * t - Math.sin(t * Math.PI) * 110 : p.y + p.vy * p.t + 160 * p.t * p.t; g.fillStyle = css(p.c, p.to ? .95 : 1 - t); g.beginPath(); g.arc(x, y, p.s, 0, 7); g.fill(); if (p.to && p.t >= 1 && Math.random() < .3) rings.push({ x: p.to[0], y: p.to[1], t: .6, s: 4 }); }
  motes = motes.filter(p => p.t < 1);
}

/* ---------- لمس ---------- */
function pointOn(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return [(ev.clientX - r.left) * canvas.width / r.width, (ev.clientY - r.top) * canvas.height / r.height];
}
function drag(canvas, onMove, onEnd, onStart) {
  let last = null;
  canvas.addEventListener('pointerdown', ev => { last = pointOn(canvas, ev); try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* */ } if (onStart) onStart(last); });
  canvas.addEventListener('pointermove', ev => {
    if (!last) return;
    const p = pointOn(canvas, ev); onMove(p, p[0] - last[0], p[1] - last[1]); last = p;
  });
  const end = () => { if (last) { last = null; if (onEnd) onEnd(); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
}
let grindAcc = 0, stirAcc = 0, hand = '';
/* یک دست روی میز: سمت دیگ هم می‌زند، سمت هاون می‌کوبد و می‌ساید */
function pound(power) {
  const m = S.mortar; jolt = 1; Sound.play('grind'); if (!m) return;
  m.grind = Math.min(1, m.grind + power * (S.up.pestle ? .1 : .055)); const c = rgb(herbColor(m.id));
  for (let i = 0; i < 9; i++) motes.push({ x: club.x + (Math.random() - .5) * 50, y: MOR.y + 8, vx: (Math.random() - .5) * 130, vy: -90 - Math.random() * 90, t: 0, s: 1 + Math.random() * 2.4, c });
  mortarLabel();
}
drag(bc, (p, dx, dy) => {
  const d = Math.hypot(dx, dy);
  if (hand === 'pot') {
    const old = stirAngle; stirAngle = Math.atan2((p[1] - POT.y - 14) * 2.2, p[0] - POT.x);
    let turn = stirAngle - old; if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
    spinV = Math.max(-7, Math.min(7, spinV + turn * 1.3)); stirAcc += d; if (stirAcc > 90) { stirAcc = 0; if (S.brew.path.length) Sound.play('bubble'); }
    return move(L.stir, d / 420);
  }
  const floor = MOR.y + 26, was = club.y, dxm = (p[0] - MOR.x) / (MOR.rx * .72), low = MOR.y - 8 + Math.sqrt(Math.max(0, 1 - Math.min(1, dxm * dxm))) * 32;
  club.x = Math.max(MOR.x - 66, Math.min(MOR.x + 66, p[0])); club.y = Math.max(40, Math.min(Math.min(floor, low), p[1])); club.vy = Math.max(club.vy * .6, club.y - was);
  if (club.y >= low - 3 && was < low - 12) { pound(Math.min(1.4, .5 + club.vy / 34)); club.vy = 0; return; }
  const m = S.mortar; if (!m || m.grind >= 1 || club.y < MOR.y - 14) return;
  m.grind = Math.min(1, m.grind + d / (S.up.pestle ? 900 : 1700)); grindAcc += d; if (grindAcc > 55) { grindAcc = 0; Sound.play('grind'); } mortarLabel();
}, () => { const pot = hand === 'pot'; hand = ''; club.down = false; if (pot) refresh(); else save(); }, p => { hand = p[0] < 430 ? 'pot' : 'mortar'; if (hand === 'mortar') { club.down = true; club.x = p[0]; club.y = Math.max(40, Math.min(MOR.y + 26, p[1])); } });
drag(map, (p, dx, dy) => {
  pan[0] -= dx / zoom; pan[1] -= dy / zoom;
});
function hold(button, start, stop) {
  button.addEventListener('pointerdown', ev => { button.setPointerCapture(ev.pointerId); start(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(n, stop);
}
hold($('#waterBtn'), () => { watering = true; }, () => { if (watering) { watering = false; refresh(); } });
/* دَمیدن: روی گرداب با نگه‌داشتن می‌چرخاند، وگرنه اثر را می‌نشاند */
hold($('#bellowsBtn'), () => {
  if (L.vortexAt(S.brew, mapCtx())) { swirling = true; Sound.play('fire'); } else bellows();
}, () => { if (swirling) { swirling = false; refresh(); } });

/* یک گام از چیزهای پیوسته (آب و گرداب)؛ dt به ثانیه */
function tickLab(dt) {
  if (watering) { move(L.water, dt * 1.1); if (Math.random() < .1) Sound.play('bubble'); }
  if (swirling) {
    const r = L.swirl(S.brew, dt, mapCtx());
    if (r) moved();
    if (r === 'warp') { swirling = false; Sound.play('magic'); toast('🌀 گرداب تو را به دوردست برد!'); refresh(); }
  }
}
