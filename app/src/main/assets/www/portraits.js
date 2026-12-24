/* پرتره‌ی موجودات: نقاشی آماده یا طرح برداری دست‌ساز روی کاغذ کهنه */
'use strict';
const PAINTED = ['rakhsh', 'barmaye', 'haftvad', 'behzad', 'shir', 'azhdaha', 'zanjadoo', 'arzhang', 'sepid', 'oldman'];
const PIC = (() => {
  const I = '#2a1c12';
  const P = (d, fill = 'none', w = 4, extra = '') => `<path d="${d}" fill="${fill}" stroke-width="${w}" ${extra}/>`;
  const C = (x, y, r, fill, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${w}"/>`;
  const E = (x, y, rx, ry, fill, w = 4, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}" transform="rotate(${rot} ${x} ${y})"/>`;
  const both = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;   // قرینه‌سازی
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const hatch = (x, y, n, dx, dy, len, a = 70) => rep(n, i => { const r = a * Math.PI / 180; return P(`M${x + i * dx} ${y + i * dy}l${(Math.cos(r) * len).toFixed(1)} ${(Math.sin(r) * len).toFixed(1)}`, 'none', 1.6, 'opacity=".55"'); });
  const eye = (x, y, c, r = 9) => E(x, y, r * 1.6, r, '#f3e6bf', 3) + C(x, y, r * .72, c, 2) + C(x, y, r * .28, I, 0);
  const eyes = (x, y, c, r) => both(eye(x, y, c, r));
  const spots = (list, c) => list.map(([x, y, r]) => E(x, y, r, r * .75, c, 1.5, x)).join('');
  // ریش و یال: رشته‌های موج‌دار
  const strands = (x0, x1, n, y, len, c, w = 9) => rep(n, i => { const x = x0 + (x1 - x0) * i / (n - 1), l = len * (1 - Math.abs(i / (n - 1) - .5) * .7); const d = `M${x} ${y}q${i % 2 ? 9 : -9} ${l * .5} ${i % 2 ? -3 : 3} ${l}`; return P(d, 'none', w + 4) + P(d, 'none', w, `stroke="${c}"`); });
  const mane = (cx, cy, r, n, len, c, from = 0, to = 360) => rep(n, i => { const a = (from + (to - from) * i / n) * Math.PI / 180, b = a + .22, q = r + len * (i % 2 ? 1 : .8);
    return P(`M${cx + Math.cos(a - .2) * r} ${cy + Math.sin(a - .2) * r}Q${cx + Math.cos(a) * q * .9} ${cy + Math.sin(a) * q * .9} ${cx + Math.cos(b) * q} ${cy + Math.sin(b) * q}Q${cx + Math.cos(b) * r * 1.1} ${cy + Math.sin(b) * r * 1.1} ${cx + Math.cos(a + .24) * r} ${cy + Math.sin(a + .24) * r}Z`, c, 3); });
  const HORN = {
    bull: c => both(P('M150 118C110 112 82 82 92 38C108 70 134 84 168 92Z', c) + P('M104 74l14 -8M120 94l14 -10', 'none', 2)),
    ram: c => both(P('M158 104C100 60 48 100 70 150C82 178 116 170 112 146C106 158 92 152 94 138C98 110 134 116 152 132Z', c) + P('M112 92l-4 14M88 104l8 12M76 128l16 4', 'none', 2)),
    tall: c => both(P('M160 104C150 70 122 58 128 16C146 40 178 58 182 94Z', c) + P('M134 44l14 -4M146 66l16 -6', 'none', 2)),
    stag: c => both(P('M168 112C150 80 120 74 108 30M140 82C118 86 100 78 88 60M122 62C130 50 130 38 128 26', 'none', 13) + P('M168 112C150 80 120 74 108 30M140 82C118 86 100 78 88 60M122 62C130 50 130 38 128 26', 'none', 7, `stroke="${c}"`)),
  };
  const shoulders = (c, y = 300) => P(`M40 400C44 ${y + 20} 110 ${y} 200 ${y}C290 ${y} 356 ${y + 20} 360 400Z`, c) + hatch(70, 350, 8, 6, -3, 34) + `<g transform="translate(400 0) scale(-1 1)">${hatch(70, 350, 8, 6, -3, 34)}</g>`;
  const armor = c => P('M92 400C96 330 140 312 200 312C260 312 304 330 308 400Z', c) + rep(4, r => rep(7 - r % 2, i => P(`M${112 + (r % 2) * 14 + i * 27} ${330 + r * 18}q13 20 26 0`, 'none', 2)));

  /* دیو: چهره‌ی روبه‌رو با شاخ و عاج */
  function div(o) {
    const c = o.c;
    return shoulders(o.body || c) + (o.armor ? armor(o.armor) : both(C(96, 352, 15, '#d9a02c', 3))) + (o.mane ? mane(200, 190, 92, 22, 52, o.mane, 150, 390) : '') + HORN[o.horn || 'bull'](o.hornC || '#d8c69a') +
      both(P('M112 176C80 150 62 160 58 184C70 206 94 214 116 210Z', c)) +
      P('M200 84C262 84 296 128 292 186C290 246 254 300 200 300C146 300 110 246 108 186C104 128 138 84 200 84Z', c) +
      (o.spots ? spots([[140, 130, 9], [176, 108, 7], [236, 112, 9], [266, 146, 8], [130, 226, 8], [272, 226, 9], [160, 268, 6], [246, 262, 7], [200, 126, 6]], o.spots) : '') +
      both(P('M124 160Q152 134 188 160Q156 152 124 160Z', o.brow || I, 5)) + eyes(156, 178, o.eye || '#c0392b', 11) +
      (o.trunk ? P('M176 196C172 250 190 268 178 312C172 340 196 352 212 338C222 326 208 318 202 326C206 296 226 262 224 196Z', c) + rep(5, i => P(`M${180 + i * 2} ${224 + i * 18}q18 8 ${36 - i * 3} 0`, 'none', 2)) + both(P('M150 238C130 262 128 288 142 306C146 284 156 268 170 256Z', '#efe4c2'))
        : P('M184 206C176 226 172 234 186 238H214C228 234 224 226 216 206', 'none', 4) + both(E(188, 232, 5, 3.5, I, 1)) +
          P('M146 256Q200 238 254 256Q240 284 200 284Q160 284 146 256Z', '#5a1712') + both(P('M156 256L160 228L174 252Z', '#efe4c2', 3) + P('M182 249l7 14l7 -14Z', '#efe4c2', 2)) + P('M176 280l8 -12l8 13M224 280l-8 -12l-8 13', '#efe4c2', 2)) +
      hatch(118, 196, 6, 3, 10, 18, 20) + hatch(264, 200, 6, -2, 10, 18, 20) + (o.beard ? strands(156, 244, 9, 284, 70, o.beard) : '') + (o.extra || '');
  }
  /* انسان‌نما */
  function human(o) {
    const skin = o.skin || '#d9b98e';
    return (o.behind || '') + shoulders(o.robe || '#5b4a6b', 292) + (o.hair ? P('M112 330C84 210 104 78 200 74C296 78 316 210 288 330C270 300 268 220 262 170H138C132 220 130 300 112 330Z', o.hair) + hatch(112, 250, 5, 5, 6, 60, 95) + hatch(272, 250, 5, 4, 6, 60, 85) : '') +
      P('M176 268V308Q200 326 224 308V268Z', skin) + P('M200 100C250 100 268 140 264 188C260 240 232 276 200 278C168 276 140 240 136 188C132 140 150 100 200 100Z', skin) +
      (o.hair ? P('M138 172C140 118 168 100 200 100C232 100 260 118 262 172C240 146 214 132 200 118C186 134 160 146 138 172Z', o.hair) : '') +
      both(P('M150 166Q166 154 188 164', 'none', o.browW || 5)) + eyes(168, 184, o.eye || '#4a3a22', o.eyeR || 8) + P('M200 184C196 206 188 216 194 222Q200 226 208 221', o.nose || 'none', 3) +
      (o.grin ? P('M168 240Q200 268 232 240Q200 250 168 240Z', '#f3e6bf', 3) + P('M180 246v8M192 249v9M206 249v9M220 246v8', 'none', 2) : P('M178 244Q190 238 200 242Q210 238 222 244Q200 258 178 244Z', o.lips || '#a3423a', 3)) +
      hatch(146, 210, 5, 3, 7, 12, 30) + (o.beard ? P('M140 214C150 236 170 232 200 230C230 232 250 236 260 214C262 280 236 ' + (o.beardL || 330) + ' 200 ' + (o.beardL || 330) + 'C164 ' + (o.beardL || 330) + ' 138 280 140 214Z', o.beard) + P('M176 246Q200 236 224 246Q200 254 176 246Z', '#7a2a22', 2) + hatch(160, 258, 8, 11, 0, 40, 88) : '') + (o.extra || '');
  }
  const crown = (c = '#e0ac38') => P('M132 112L122 52L158 82L178 34L200 74L222 34L242 82L278 52L268 112Q200 92 132 112Z', c) + C(200, 92, 9, '#2f8f8f', 3) + both(C(160, 96, 6, '#a8181b', 2)) + both(C(178, 34, 5, '#f3e6bf', 2));
  const snake = (d, c, hx, hy, dir) => P(d, 'none', 34) + P(d, 'none', 26, `stroke="${c}"`) + P(d, 'none', 6, 'stroke="#c9a94a" stroke-dasharray="4 12"') +
    `<g transform="translate(${hx} ${hy}) scale(${dir} 1)">${P('M-20 14C-22 -14 4 -26 26 -18C46 -12 56 0 50 8C36 20 0 24 -20 14Z', c) + C(20, -6, 5, '#e2a62f', 2) + P('M50 6l16 4l-6 -6l8 -4', 'none', 3, 'stroke="#a8181b"')}</g>`;
  /* سر جانور از روبه‌رو */
  function animal(o) {
    const c = o.c, m = o.muzzle || '#d8c39a';
    return shoulders(c, 290) + (o.behind || '') + (o.mane ? mane(200, 190, 88, 26, 56, o.mane) : '') +
      (o.ears === 'big' ? both(P('M136 130C76 92 22 124 28 206C34 268 92 282 134 240Z', c) + P('M116 150C80 134 52 152 56 206C62 240 96 246 120 226', o.inner || '#b98a72', 2))
        : o.ears === 'round' ? both(C(118, 112, 28, c) + C(118, 112, 14, o.inner || '#8a5a44', 2)) : both(P('M122 142L100 52L170 98Z', c) + P('M126 126L114 78L150 104Z', o.inner || '#8a5a44', 2))) + (o.horn ? HORN[o.horn]('#d8c69a') : '') +
      P('M200 84C254 84 288 122 284 170C282 206 262 226 250 252C240 290 224 302 200 302C176 302 160 290 150 252C138 226 118 206 116 170C112 122 146 84 200 84Z', c) +
      both(P('M130 160Q156 140 186 166Q158 156 130 160Z', I, 3)) + eyes(158, 178, o.eye || '#d9a02c', 10) +
      (o.trunk ? P('M168 206C164 260 172 300 160 344C156 384 204 392 222 362C230 344 212 338 206 350C200 352 200 344 204 330C216 290 232 250 232 206Z', c) + rep(7, i => P(`M${170 - (i > 4 ? (i - 4) * 3 : 0)} ${228 + i * 18}q26 9 ${54 - i * 3} 0`, 'none', 2)) + both(P('M150 236C116 262 100 306 112 352C128 320 148 286 172 268Z', '#f1e8cc'))
        : P('M160 226C160 200 240 200 240 226C248 262 230 296 200 296C170 296 152 262 160 226Z', m) + P('M180 214H220Q222 232 200 238Q178 232 180 214Z', o.nose || I, 3) + P('M200 238V256M200 256Q180 272 162 258M200 256Q220 272 238 258', 'none', 4) +
          (o.fangs ? both(P('M170 262L176 284L186 266Z', '#f1e8cc', 2)) : '') + (o.tusks ? both(P('M164 262C140 262 128 238 134 212C148 232 160 238 178 244Z', '#f1e8cc')) : '')) +
      hatch(128, 196, 7, 4, 7, 16, 25) + hatch(256, 196, 7, -3, 7, 16, 155) + hatch(178, 100, 6, 9, 0, 34, 88) + (o.extra || '');
  }
  const feathers = (x, y, n, a0, a1, len, cols) => rep(n, i => { const a = a0 + (a1 - a0) * i / (n - 1), l = len * (.7 + .3 * Math.sin(Math.PI * i / (n - 1)));
    return `<g transform="translate(${x} ${y}) rotate(${a})">${P(`M0 0C${l * .3} -16 ${l * .8} -14 ${l} 0C${l * .8} 14 ${l * .3} 16 0 0Z`, cols[i % cols.length], 3) + P(`M6 0H${l * .9}`, 'none', 1.5)}</g>`; });
  function bird(o) {
    return (o.behind || '') + feathers(150, 236, 8, 150, 262, 150, o.wing) + `<g transform="translate(400 0) scale(-1 1)">${feathers(150, 236, 8, 150, 262, 150, o.wing)}</g>` + feathers(200, 300, 7, 50, 130, 104, o.tail || o.wing) +
      P('M200 128C244 150 254 220 236 280C226 318 174 318 164 280C146 220 156 150 200 128Z', o.c) + rep(5, r => rep(4 + r % 2, i => P(`M${164 + (r % 2 ? 0 : 9) + i * 17} ${196 + r * 20}q8 12 16 0`, 'none', 2))) +
      feathers(196, 84, 5, 232, 300, 54, o.crest || o.wing) + C(200, 116, 38, o.c) + P('M212 100C246 100 262 118 250 142C240 128 222 128 212 130Z', '#d9a02c') + eye(208, 108, o.eye || '#a8181b', 7) + (o.extra || '');
  }
  const flames = (y, n, c) => rep(n, i => { const x = 40 + i * 320 / (n - 1), h = 60 + (i * 37) % 60; return P(`M${x - 26} ${y}C${x - 30} ${y - h * .5} ${x} ${y - h * .5} ${x - 4} ${y - h}C${x + 30} ${y - h * .6} ${x + 30} ${y - h * .3} ${x + 24} ${y}Z`, c[i % c.length], 3); });
  const lady = o => human({ eyeR: 9, browW: 3, ...o });

  const ART = {
    akvan: () => div({ c: '#7f97a8', horn: 'tall', trunk: 1, eye: '#2f7fd0', spots: '#5c7488', mane: '#3a4a58' }),
    puladvand: () => div({ c: '#8d8f96', body: '#6b6d75', horn: 'ram', armor: '#a7adb8', eye: '#e2a62f', beard: '#4a4c55', hornC: '#c3c7cf' }),
    siah: () => div({ c: '#4a4350', horn: 'bull', mane: '#231d28', eye: '#e2572b', spots: '#2f2935', brow: '#e2572b' }),
    shahmaz: () => div({ c: '#8a9a78', horn: 'tall', body: '#7a5a3a', armor: '#8c8578', eye: '#d9a02c', beard: '#6b6558', extra: crown() + spots([[128, 214, 12], [268, 240, 14], [150, 262, 10]], '#9b968c') }),
    fuladzereh: () => div({ c: '#a98a9a', horn: 'ram', mane: '#d9d2c4', eye: '#6fbf4a', armor: '#7d8792', extra: both(C(104, 236, 12, 'none', 4)) }),
    zahhak: () => human({ behind: snake('M96 330C40 300 30 230 66 190C92 160 60 130 74 104', '#4c6a3c', 78, 92, 1) + `<g transform="translate(400 0) scale(-1 1)">${snake('M96 330C40 300 30 230 66 190C92 160 60 130 74 104', '#4c6a3c', 78, 92, 1)}</g>`, robe: '#7a2320', hair: '#221a18', beard: '#2b211d', beardL: 350, eye: '#a8181b', extra: crown() + both(C(140, 330, 9, '#d9a02c', 3)) }),
    gorg: () => animal({ c: '#7d7468', horn: 'stag', fangs: 1, eye: '#e2a62f', muzzle: '#b3a78f', mane: '#5f574c' }),
    goraz: () => animal({ c: '#6b4a38', tusks: 1, muzzle: '#b98a72', nose: '#7a4a3c', eye: '#a8181b', mane: '#3d2a20' }),
    kapi: () => animal({ c: '#d0a040', ears: 'round', mane: '#8a5a24', muzzle: '#3a2a20', nose: '#1d1410', inner: '#1d1410', fangs: 1, eye: '#e2572b', extra: both(strands(78, 104, 3, 150, 220, '#231a16', 9)) }),
    pil: () => animal({ c: '#e4ddcb', ears: 'big', trunk: 1, eye: '#7a4a21', inner: '#d3a99a', extra: P('M150 104Q200 70 250 104L238 134Q200 112 162 134Z', '#b93a32') + C(200, 112, 9, '#2f8f8f', 3) + both(C(164, 120, 5, '#e2a62f', 2)) }),
    sagsar: () => animal({ c: '#a5794c', fangs: 1, eye: '#7a2a1c', muzzle: '#d3b58a', extra: P('M132 104Q200 44 268 104L262 122Q200 88 138 122Z', '#8c98a3') + P('M200 66V30M200 34l24 8l-24 10', '#b93a32', 4) + armor('#8c98a3') }),
    kargadan: () => animal({ c: '#8b8f8c', ears: 'pointy', muzzle: '#a5a9a4', nose: '#5e625f', eye: '#5a3b25', extra: P('M172 206C182 150 184 90 214 26C222 96 226 156 228 206Q200 222 172 206Z', '#efe4c2') + P('M184 182q18 8 40 0M190 150q14 7 32 0M197 116q10 5 23 0', 'none', 2) + P('M120 236q30 14 44 40M280 236q-30 14 -44 40', 'none', 3) }),
    kashaf: () => { const d = 'M330 392C250 400 120 392 96 330C76 270 250 292 262 226C270 172 150 190 128 140'; return rep(4, i => P(`M40 ${368 + i * 9}q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0`, 'none', 2.5, 'stroke="#3b7f96"')) +
      P(d, 'none', 76) + P(d, 'none', 66, 'stroke="#4f7f6b"') + P(d, 'none', 40, 'stroke="#8fb08a" stroke-dasharray="6 9"') + P(d, 'none', 6, 'stroke="#d9a02c" stroke-dasharray="3 16"') +
      `<g transform="translate(128 128)">${P('M30 -40C70 -70 90 -100 84 -124M20 -48C40 -76 46 -100 36 -120', 'none', 12) + P('M30 -40C70 -70 90 -100 84 -124M20 -48C40 -76 46 -100 36 -120', 'none', 6, 'stroke="#d8c69a"') + P('M54 30C70 -10 50 -54 6 -58C-30 -58 -60 -30 -96 -22C-104 -8 -92 4 -70 4L-8 10L-66 22C-80 30 -70 44 -52 42C-10 48 36 56 54 30Z', '#4f7f6b') + P('M-84 -4l6 14l8 -13l8 14l8 -13l8 14l8 -12M-60 24l6 -12l8 11l8 -12l8 12', '#f1e8cc', 2.5) + eye(-4, -26, '#e2572b', 10) + C(-84, -14, 4, I, 1) + hatch(10, -36, 6, 6, 8, 14, 60) + P('M-60 44C-70 74 -40 82 -46 104M-30 48C-34 72 -10 78 -14 98', 'none', 5)}</g>`; },
    homa: () => bird({ c: '#e7d3a0', wing: ['#d9a02c', '#e9d9ae', '#2f8f8f'], crest: ['#d9a02c'], behind: C(200, 150, 128, '#f0c94a55', 2) + rep(24, i => { const a = i * 15 * Math.PI / 180; return P(`M${200 + Math.cos(a) * 134} ${150 + Math.sin(a) * 134}L${200 + Math.cos(a) * 158} ${150 + Math.sin(a) * 158}`, 'none', 3, 'stroke="#c98a1c"'); }) }),
    phoenix: () => bird({ c: '#e2572b', wing: ['#e2572b', '#f0a02c', '#b93a32'], tail: ['#f0c94a', '#e2572b'], crest: ['#f0c94a', '#e2572b'], eye: '#17306b', behind: '', extra: flames(400, 9, ['#e8902c', '#d2562b', '#f0c94a']) }),
    shirdal: () => animal({ c: '#c9a25a', mane: '#8a6a3a', muzzle: '#c9a25a', eye: '#d2562b', behind: feathers(120, 300, 6, 180, 262, 150, ['#2f8f8f', '#d8c39a']) + `<g transform="translate(400 0) scale(-1 1)">${feathers(120, 300, 6, 180, 262, 150, ['#2f8f8f', '#d8c39a'])}</g>`, extra: P('M158 200C166 176 234 176 242 200C246 240 226 262 206 312C200 326 190 316 192 300C168 268 154 240 158 200Z', '#e2a62f') + P('M160 236Q200 222 240 236', 'none', 4) + both(E(182, 208, 6, 4, I, 1)) }),
    gopat: () => human({ behind: HORN.bull('#d8c69a') + both(P('M140 150C100 136 74 146 66 168C86 188 116 186 142 178Z', '#a5794c')), robe: '#a5794c', hair: '#3a2a20', beard: '#3a2a20', beardL: 366, extra: P('M134 126Q200 88 266 126L262 142Q200 110 138 142Z', '#2f8f8f') + C(200, 112, 9, '#e2a62f', 3) + rep(5, i => P(`M${166 + i * 17} 300q-8 14 0 22t0 22`, 'none', 2.5)) + rep(3, i => P(`M20 ${370 + i * 12}q22 -10 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0`, 'none', 2.5, 'stroke="#3b7f96"')) }),
    shahmaran: () => lady({ behind: rep(6, i => { const s = i % 2 ? 1 : -1, x = 200 + s * (28 + i * 20); return snake(`M${x} 130C${x + s * 34} 100 ${x - s * 12} 70 ${x + s * 24} ${40 + i * 14}`, ['#4f8f6b', '#2f8f8f', '#8a9a3c'][i % 3], x + s * 26, 34 + i * 14, s * .8); }), robe: '#2f7f6b', hair: '#231a16', lips: '#b93a32', eye: '#3f9f4f', extra: P('M140 122Q200 86 260 122L254 136Q200 106 146 136Z', '#e0ac38') + C(200, 110, 9, '#a8181b', 3) + rep(3, r => rep(9, i => P(`M${100 + (r % 2) * 11 + i * 22} ${336 + r * 20}q11 16 22 0`, 'none', 2))) }),
    peri: () => lady({ behind: both(P('M150 300C60 290 14 210 22 110C76 120 140 190 164 270Z', '#a9d3d6cc') + P('M150 316C90 350 50 360 30 330C50 300 100 290 156 296Z', '#e7b9c9cc') + P('M154 286C110 230 70 180 40 136M150 306C110 316 80 324 52 326', 'none', 2)), robe: '#c26a8a', hair: '#5a3320', lips: '#c2437a', eye: '#2f8f8f', extra: P('M140 128Q200 96 260 128', 'none', 6, 'stroke="#e0ac38"') + rep(5, i => C(156 + i * 22, 112 - Math.sin(i / 4 * Math.PI) * 10, 9, ['#e7b9c9', '#f0c94a'][i % 2], 2)) + rep(9, i => P(`M${40 + i * 41} ${40 + (i * 53) % 60}l0 12m-6 -6h12`, 'none', 2, 'stroke="#c98a1c"')) }),
    davalpa: () => human({ robe: '#7a5a3a', skin: '#c9a07a', beard: '#d9d2c4', beardL: 356, grin: 1, hair: '#cfc8ba', eye: '#6a5a1c', nose: '#b98262', extra: P('M128 118Q200 40 272 118Q200 100 128 118Z', '#8a5a3a') + [0, 1, 2].map(i => { const d = `M20 ${322 + i * 26}C110 ${288 + i * 26} 290 ${372 + i * 14} 384 ${320 + i * 26}`; return P(d, 'none', 22) + P(d, 'none', 15, 'stroke="#a5744c"') + P(d, 'none', 2, 'stroke-dasharray="6 8"'); }).join('') }),
    aal: () => human({ skin: '#cfc0a6', robe: '#3d3a4a', hair: '#b9401f', eye: '#e2a62f', eyeR: 11, nose: '#a5623c', grin: 1, extra: P('M200 178C184 206 180 226 200 230C220 226 216 206 200 178Z', '#a5623c', 3) + both(P('M60 400C70 340 100 330 108 300M80 400C88 360 118 344 126 312', 'none', 9) + P('M106 306l8 -34l8 32M124 316l12 -30l4 32', '#efe4c2', 2)) + hatch(150, 224, 6, 2, 6, 16, 80) }),
    bakhtak: () => P('M20 330C60 300 140 312 200 312C260 312 340 300 380 330V400H20Z', '#8a94a8') + rep(6, i => P(`M${40 + i * 60} 340q24 16 40 50`, 'none', 2)) + C(320, 74, 36, '#f0e0a8', 3) + C(306, 66, 32, '#d8c093', 0) +
      P('M200 90C300 90 318 200 300 270C292 330 108 330 100 270C82 200 100 90 200 90Z', '#4a4458') + both(P('M112 300C70 290 60 320 78 344L92 330L100 348L112 330L124 344C130 320 124 304 112 300Z', '#4a4458') + P('M128 128C100 96 104 66 118 52C126 84 148 98 164 104Z', '#4a4458')) + eyes(156, 178, '#e2572b', 20) + E(200, 224, 26, 20, '#c0563c') + P('M140 268Q200 306 260 268Q200 284 140 268Z', '#f1e8cc') + rep(6, i => P(`M${158 + i * 17} 274v10`, 'none', 2)) + hatch(118, 200, 8, 3, 9, 20, 40) + hatch(270, 200, 8, 0, 9, 20, 140),
    ghoul: () => rep(3, i => P(`M${-20 + i * 100} 400Q${70 + i * 100} ${330 + i * 10} ${190 + i * 100} 400Z`, '#d9b270', 3)) + P('M120 400C96 330 120 240 150 200C130 120 170 60 210 60C260 60 280 120 256 200C296 240 306 330 286 400Z', '#a5835a') + strands(150, 262, 9, 74, 170, '#5a4430', 10) + P('M158 130C156 88 180 74 206 74C236 74 254 92 250 134C248 172 230 196 204 196C178 196 160 172 158 130Z', '#b8946a') + eye(184, 122, '#e2572b', 9) + eye(226, 122, '#e2572b', 9) + P('M172 158Q204 188 236 158Q204 168 172 158Z', '#4a1712') + P('M182 163l5 9l5 -7l6 9l6 -8l6 8l6 -9l6 6', '#f1e8cc', 2) + P('M128 270C70 290 40 250 30 200M280 270C330 290 360 250 372 200', 'none', 36) + P('M128 270C70 290 40 250 30 200M280 270C330 290 360 250 372 200', 'none', 28, 'stroke="#a5835a"') + rep(4, i => P(`M${14 + i * 11} 200l-6 -28M${356 + i * 11} 200l6 -28`, 'none', 6)) + hatch(150, 260, 10, 10, 4, 60, 85),
    mardazma: () => `<g opacity=".45">${`<g transform="translate(-62 10)">${human({ robe: '#6b7f8f', hair: '#4a3a2a' })}</g><g transform="translate(62 10)">${div({ c: '#8f6b6b', horn: 'tall' })}</g>`}</g>` + human({ robe: '#4a4458', skin: '#b9b0c4', eye: '#e2a62f', eyeR: 11, grin: 1, extra: P('M200 100V278', 'none', 3, 'stroke-dasharray="7 7"') + P('M92 340C70 200 110 60 200 56C290 60 330 200 308 340C300 220 276 128 200 116C124 128 100 220 92 340Z', '#3a3548') + hatch(110, 220, 5, 5, -14, 60, 95) }),
  };
  const corner = P('M18 60V18H60M28 74C28 44 44 28 74 28M18 60q14 -4 12 -18M60 18q-4 14 -18 12M46 46q16 -2 22 -16M46 46q-2 16 -16 22', 'none', 2.4, 'stroke="#8a6440" opacity=".8"') + C(48, 48, 4, '#b8763a', 1.5);
  const cache = {};
  function draw(id) {
    if (cache[id]) return cache[id];
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="512" height="512"><defs><radialGradient id="p" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#ecdcb4"/><stop offset=".7" stop-color="#d9c293"/><stop offset="1" stop-color="#a98a5c"/></radialGradient>
      <filter id="n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .5 -.18"/></filter>
      <filter id="w"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter><clipPath id="k"><rect x="14" y="14" width="372" height="372"/></clipPath></defs>
      <rect width="400" height="400" fill="url(#p)"/><g stroke="${I}" stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#k)"><g filter="url(#w)"><g transform="translate(18 26) scale(.91)">${ART[id]()}</g></g></g>
      <rect x="14" y="14" width="372" height="372" fill="none" stroke="#8a6440" stroke-width="2"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 200 200)">${corner}</g>`).join('')}</g><rect width="400" height="400" filter="url(#n)" opacity=".5"/></svg>`;
    return cache[id] = 'data:image/svg+xml,' + encodeURIComponent(s).replace(/[()']/g, c => '%' + c.charCodeAt(0).toString(16));
  }
  const of = id => id === 'simorgh' ? 'img/simorgh.jpg' : PAINTED.includes(id) ? `img/beasts/${id}.jpg` : draw(id);
  return { of, ART };
})();
