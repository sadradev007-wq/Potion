/* کارگاه: نقشه‌ی کیمیا، هاون، دیگ، گرداب و تقطیر */
'use strict';
const map = $('#map'), mx = map.getContext('2d');
const fog = document.createElement('canvas'); fog.width = map.width; fog.height = map.height;
const fx = fog.getContext('2d');
const mc = $('#mortar'), mg = mc.getContext('2d'), cc = $('#cauldron'), cg = cc.getContext('2d');
let zoom = 62, pan = [0, 0], pestle = [120, 60], stirAngle = 0, watering = false, swirling = false;

function mortarDirty() { pestle = [120, 60]; stirAngle = 0; }

function drawLab() {
  $('#shelf').innerHTML = Object.keys(ING).filter(id => unlocked(id) || S.inv[id]).map(id =>
    `<button class="ing ${S.mortar && S.mortar.id === id ? 'sel' : ''}" data-act="take" data-id="${id}" ${S.inv[id] ? '' : 'disabled'}>
      <i>${fa(S.inv[id] || 0)}</i>${ICONS[ING[id].dried || id]}<span>${ING[id].name}</span></button>`).join('');
  $('#addPot').disabled = $('#putBack').disabled = !S.mortar;
  $('#salts').innerHTML = hasFeature('still')
    ? Object.entries(SALTS).map(([id, s]) => `<button data-act="salt" data-id="${id}" style="background:${s.color}" ${S.salts[id] ? '' : 'disabled'}>${s.name.replace('نمک ', '')} ${fa(S.salts[id] || 0)}</button>`).join('') +
      '<button data-act="still">⚗️ تقطیر</button>' : '';
  mortarLabel(); drawBrewInfo(); drawMortar();
}
function mortarLabel() {
  $('#mortarName').textContent = S.mortar ? `${ING[S.mortar.id].name} — ${fa(Math.round(S.mortar.grind * 100))}٪ کوبیده` : 'ماده‌ای انتخاب کن';
}
function drawBrewInfo() {
  const b = S.brew, hp = Math.round(b.hp * 100), ctx = mapCtx();
  $('#brewInfo').innerHTML = `سلامت معجون: <b style="color:${hp < 50 ? '#a8181b' : '#2e6b34'}">${fa(hp)}٪</b> ` +
    (b.effects.length ? `· ارزش ${fa(L.potionValue(b.effects))}<br>` + b.effects.map(chip).join('') : '<br>هنوز اثری ندارد.');
  const t = L.touching(b, ctx);
  $('#mapInfo').textContent = L.vortexAt(b, ctx) ? '🌀 گرداب — دکمه‌ی دَمیدن را نگه دار'
    : t ? `${S.found.includes(t.id) ? EFF[t.id].name : 'اثری ناشناخته'}${t.pure > 1 ? ' خالص' : ''} — درجه‌ی ${fa(t.tier)} ← «دَمیدن»`
    : L.hazardAt(b.x, b.y, ctx) ? '☠ زهر! زود رد شو یا آب بریز' : '';
}
function reveal() {
  const b = S.brew, r = S.up.lens ? 2.4 : 1.6;
  if (!S.seen.some(([x, y, sr]) => sr >= r && Math.hypot(x - b.x, y - b.y) < .5)) S.seen.push([+b.x.toFixed(2), +b.y.toFixed(2), r]);
}
/* پس از هر حرکت: کشف نقشه و بررسی خرابی */
function moved() {
  pan = [0, 0]; reveal();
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
  if (!b.effects.length) return toast('اول باید با «دَمیدن» اثری به معجون بدهی.');
  S.potions.push({ effects: b.effects, used: b.used });
  pendingRecipe = { effects: b.effects.map(e => ({ ...e })), used: { ...b.used } };
  S.brew = L.newBrew(); Sound.play('magic'); refresh();
  modal(`<h2>معجون ${potionName(pendingRecipe)} آماده شد</h2><p>${pendingRecipe.effects.map(chip).join('')}</p>
    <p>مواد مصرفی: ${usedText(pendingRecipe.used)}</p>
    <div class="row"><button class="green" data-act="saveRecipe">ثبت نسخه در دفتر</button><button data-act="close">باشه</button></div>`);
}
function stillHtml() {
  return `<h2>⚗️ قرع و انبیق</h2>` + Object.entries(SALTS).map(([id, s]) => {
    const ok = Object.entries(s.cost).every(([k, n]) => (S.inv[k] || 0) >= n);
    return `<div class="card saltCard"><span class="dot" style="background:${s.color}"></span><div><b>${s.name}</b> (داری ${fa(S.salts[id] || 0)})<br>${s.desc} — نیاز: ${usedText(s.cost)}</div><button data-act="distill" data-id="${id}" ${ok ? '' : 'disabled'}>تقطیر</button></div>`;
  }).join('') + '<div class="row"><button data-act="close">بستن</button></div>';
}

Object.assign(ACTIONS, {
  take: d => {
    if (!S.inv[d.id]) return;
    if (S.mortar) give(S.mortar.id);
    S.inv[d.id]--; S.mortar = { id: d.id, grind: 0 }; pan = [0, 0]; Sound.play('tap'); refresh();
  },
  putBack: () => { if (S.mortar) { give(S.mortar.id); S.mortar = null; refresh(); } },
  addPot: () => {
    if (!S.mortar) return;
    L.addIngredient(S.brew, S.mortar.id, S.mortar.grind); S.mortar = null;
    Sound.play('bubble'); toast('حالا دیگ را دایره‌وار هم بزن.'); refresh();
  },
  bottle: bottleIt,
  dump: () => { S.brew = L.newBrew(); pan = [0, 0]; toast('دیگ خالی شد.'); refresh(); },
  zoomIn: () => { zoom = Math.min(100, zoom * 1.25); }, zoomOut: () => { zoom = Math.max(30, zoom / 1.25); }, center: () => { pan = [0, 0]; },
  still: () => modal(stillHtml()),
  distill: d => {
    const s = SALTS[d.id];
    if (!Object.entries(s.cost).every(([k, n]) => (S.inv[k] || 0) >= n)) return;
    for (const [k, n] of Object.entries(s.cost)) S.inv[k] -= n;
    S.salts[d.id] = (S.salts[d.id] || 0) + 1; Sound.play('magic');
    $('#modalBox').innerHTML = stillHtml(); refresh();
  },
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
  mx.fillStyle = '#e3cc9c'; mx.fillRect(0, 0, Wd, H);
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
  for (const [x, y, r] of S.seen) {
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
    const end = L.pathEnd(b), off = p => [p[0] + end[0], p[1] + end[1]];
    line(end, L.ingredientPoints(S.mortar.id, 1).map(off), '#1f6f8b55', [4, 10]);
    const pts = L.ingredientPoints(S.mortar.id, L.BASE_GRIND + (1 - L.BASE_GRIND) * S.mortar.grind).map(off);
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

/* ---------- هاون و دیگ ---------- */
function ell(g, x, y, rx, ry, fill, stroke = '#2b1a10', w = 4) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = stroke; g.stroke();
}
const HERB = { mint: '#5f8a4a', saffron: '#b5432f', thistle: '#8d5c99', mushroom: '#a4553a', rose: '#d96b86', borage: '#4f6fc4', valerian: '#c79ac0', anar: '#c02b3d', crystal: '#a8dde3', feather: '#e9992f' };
function drawMortar() {
  const g = mg, m = S.mortar; g.clearRect(0, 0, 190, 180);
  g.beginPath(); g.moveTo(20, 80); g.bezierCurveTo(28, 150, 60, 160, 65, 170); g.lineTo(125, 170);
  g.bezierCurveTo(130, 160, 162, 150, 170, 80); g.fillStyle = '#9d8b73'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2b1a10'; g.stroke();
  ell(g, 95, 80, 75, 30, '#6e5f4d');
  if (m) {
    const n = 5 + Math.floor(m.grind * 26), r = 15 - m.grind * 11;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, d = Math.sqrt((i + .5) / n);
      ell(g, 95 + Math.cos(a) * d * 52, 84 + Math.sin(a) * d * 16, r, r * .7, HERB[ING[m.id].dried || m.id], '#0005', 1.5);
    }
  }
  g.lineCap = 'round';
  g.strokeStyle = '#2b1a10'; g.lineWidth = 24; g.beginPath(); g.moveTo(pestle[0], pestle[1] + 14); g.lineTo(pestle[0] + 38, pestle[1] - 40); g.stroke();
  g.strokeStyle = '#c99b55'; g.lineWidth = 17; g.stroke();
  if (m && m.grind === 0) { g.fillStyle = '#2b1a10'; g.font = 'bold 17px Vazirmatn, Tahoma'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('بکوب: انگشت را بچرخان', 95, 20); }
}
function drawCauldron(time) {
  const g = cg; g.clearRect(0, 0, 210, 190);
  for (let i = 0; i < 5; i++) {
    const h = (swirling ? 38 : 20) + Math.sin(time / 110 + i * 2) * 6;
    g.fillStyle = i % 2 ? '#e8a02c' : '#d2562b';
    g.beginPath(); g.moveTo(48 + i * 24, 188); g.quadraticCurveTo(52 + i * 24, 188 - h * 1.6, 66 + i * 24, 188); g.fill();
  }
  g.beginPath(); g.moveTo(15, 70); g.bezierCurveTo(5, 150, 55, 180, 105, 180); g.bezierCurveTo(155, 180, 205, 150, 195, 70);
  g.fillStyle = '#4a4440'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1a100a'; g.stroke();
  ell(g, 105, 70, 92, 38, '#2f2a27');
  const b = S.brew, col = b.effects.length ? EFF[b.effects[b.effects.length - 1].id].color : '#5fb4c9';
  ell(g, 105, 73, 79, 29, col);
  for (let i = 0; i < 6; i++) {
    const t = (time / 900 + i / 6) % 1;
    g.globalAlpha = 1 - t; ell(g, 60 + (i * 37) % 95, 82 - t * 18, 3 + t * 5, 3 + t * 5, '#fff8', '#fff', 1.5); g.globalAlpha = 1;
  }
  const px = 105 + Math.cos(stirAngle) * 48, py = 73 + Math.sin(stirAngle) * 17;
  g.lineCap = 'round'; g.strokeStyle = '#2b1a10'; g.lineWidth = 15; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (px - 105) * .35, 8); g.stroke();
  g.strokeStyle = '#a9743f'; g.lineWidth = 9; g.stroke();
}

/* ---------- لمس ---------- */
function pointOn(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return [(ev.clientX - r.left) * canvas.width / r.width, (ev.clientY - r.top) * canvas.height / r.height];
}
function drag(canvas, onMove, onEnd) {
  let last = null;
  canvas.addEventListener('pointerdown', ev => { last = pointOn(canvas, ev); canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => {
    if (!last) return;
    const p = pointOn(canvas, ev); onMove(p, p[0] - last[0], p[1] - last[1]); last = p;
  });
  const end = () => { if (last) { last = null; if (onEnd) onEnd(); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
}
let grindAcc = 0, stirAcc = 0;
drag(mc, (p, dx, dy) => {
  pestle = [Math.max(40, Math.min(140, p[0])), Math.max(55, Math.min(95, p[1]))];
  const m = S.mortar;
  if (m && m.grind < 1) {
    const d = Math.hypot(dx, dy);
    m.grind = Math.min(1, m.grind + d / (S.up.pestle ? 700 : 1400));
    grindAcc += d; if (grindAcc > 45) { grindAcc = 0; Sound.play('grind'); }
    mortarLabel();
  }
  drawMortar();
}, save);
drag(cc, (p, dx, dy) => {
  stirAngle = Math.atan2((p[1] - 73) * 2.7, p[0] - 105);
  const d = Math.hypot(dx, dy);
  stirAcc += d; if (stirAcc > 60) { stirAcc = 0; if (S.brew.path.length) Sound.play('bubble'); }
  move(L.stir, d / 260);
}, () => refresh());
drag(map, (p, dx, dy) => {
  pan[0] -= dx / zoom; pan[1] -= dy / zoom;
  if (isStory()) { // نقشه‌ی داستان مرز دارد
    pan[0] = Math.max(-9 - S.brew.x, Math.min(9 - S.brew.x, pan[0]));
    pan[1] = Math.max(-7 - S.brew.y, Math.min(7 - S.brew.y, pan[1]));
  }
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
