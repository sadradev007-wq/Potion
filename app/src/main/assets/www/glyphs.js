/* نشانه‌های خطی بازی به جای ایموجی: همه روی شبکه‌ی ۲۴×۲۴ و با رنگ متن */
'use strict';
const GLYPH = {
  // ناوبری
  here: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  road: '<path d="M4 20L9 4M20 20L15 4M12 5v3M12 11v3M12 17v3"/>',
  craft: '<path d="M4 9h16l-1.5 3.500H14l1.5 6H8.500l1.5-6H7C5 12.5 4 11 4 9z"/><path d="M14 4l4 2.5"/>',
  bag: '<path d="M6 9h12l1.5 9.500c.2 1.5-1 2.5-2.5 2.500H7c-1.5 0-2.7-1-2.5-2.500z"/><path d="M8.5 9c0-7 7-7 7 0M9 13.500h6"/>',
  book: '<path d="M12 6c-2.5-2-6-2-8.5-1.500v14C6 18 9.5 18 12 20c2.5-2 6-2 8.5-1.500v-14C18 4 14.5 4 12 6zM12 6v14"/>',
  self: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.5-5 3.5-7 7.5-7s7 2 7.5 7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.2 2.200M16.2 16.200l2.2 2.200M18.4 5.600l-2.2 2.200M7.8 16.200l-2.2 2.2"/>',
  back: '<path d="M9 5l7 7-7 7"/>', help: '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.200c-1 .6-1.5 1.2-1.5 2.300M12 18v.2"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  // نیازها
  heart: '<path d="M12 20C4 14.5 3 10.5 4 7.500c1.2-3.3 6-3.5 8 .5 2-4 6.8-3.8 8-.5 1 3 0 7-8 12.500z"/>',
  bowl: '<path d="M3 11h18c0 5-3.5 8-9 8s-9-3-9-8z"/><path d="M9 8c-1.5-1.5 1.5-2.5 0-4M14 8c-1.5-1.5 1.5-2.5 0-4"/>',
  drop: '<path d="M12 3c4 5.5 6 8.3 6 11.500a6 6 0 0 1-12 0C6 11.3 8 8.5 12 3z"/>',
  moon: '<path d="M19 14.500A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.500z"/>',
  heat: '<path d="M10 14.200V5a2 2 0 0 1 4 0v9.200a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
  spark: '<path d="M12 3l1.8 6.200L20 12l-6.2 2.800L12 21l-1.8-6.200L4 12l6.2-2.800z"/>',
  weight: '<path d="M7 9h10l3 11H4z"/><path d="M9.5 9a2.5 2.5 0 1 1 5 0"/>', soap: '<circle cx="9" cy="14" r="5"/><circle cx="16.5" cy="8.5" r="3"/><circle cx="10" cy="5" r="1.5"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500l3 4.5-3 4.5-3-4.500z"/>', star: '<path d="M12 4l2.3 5 5.5.6-4.1 3.7 1.2 5.400L12 16l-4.9 2.7 1.2-5.400L4.2 9.6 9.7 9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>',
  // هوا
  clear: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.3-8A5.5 5.5 0 0 1 17 9.5 4.3 4.3 0 0 1 17 18z"/>',
  rain: '<path d="M7 14a3.6 3.6 0 0 1-.3-7.200A5 5 0 0 1 16.5 6.5 3.8 3.8 0 0 1 17 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  storm: '<path d="M7 13a3.6 3.6 0 0 1-.3-7.200A5 5 0 0 1 16.5 5.5 3.8 3.8 0 0 1 17 13zM13 12l-3 5h4l-3 5"/>',
  snow: '<path d="M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.5 4.500L12 7l2.5-2.500M9.5 19.500L12 17l2.5 2.5"/>',
  fog: '<path d="M4 8h13M7 12h13M4 16h10M17 16h3"/>',
  hot: '<circle cx="12" cy="9" r="4"/><path d="M4 17c2-2 3 2 5.3 0s3 2 5.4 0 3 2 5.3 0M4 21c2-2 3 2 5.3 0s3 2 5.4 0 3 2 5.3 0"/>',
  // پیشه و مهارت
  cook: '<path d="M4 10h13v4a6 6 0 0 1-13 0zM17 11.500h5"/><path d="M8 7c-1.2-1.3 1.2-2.2 0-3.500M12.5 7c-1.2-1.3 1.2-2.2 0-3.5"/>',
  herb: '<path d="M12 21V9M12 15c-5 0-7-3-7-7 5 0 7 3 7 7zM12 12c0-4.5 2.5-7.5 7-8 0 5-2.5 8-7 8z"/>',
  hunt: '<path d="M5 19C5 11 11 5 19 5M5 19c8 0 14-6 14-14M4 20l12-12M12.5 7.500L16.5 7.3 16.3 11.5"/>',
  trade: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z"/>',
  magic: '<path d="M5 20L15 10M13 5l1 2.500L16.5 8.5 14 9.500l-1 2.5-1-2.500L9.5 8.5 12 7.500zM18.5 12l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  survive: '<path d="M12 4L3 20h18zM12 11l-3.5 9M12 11l3.5 9"/>',
  farm: '<path d="M12 21V8M12 8c-2-1.5-2-3.5 0-5 2 1.5 2 3.5 0 5zM12 13c-3 0-4.5-1.5-4.5-4M12 13c3 0 4.5-1.5 4.5-4M12 18c-3 0-4.5-1.5-4.5-4M12 18c3 0 4.5-1.5 4.5-4"/>',
  manage: '<path d="M6 4h12v17H6zM9 4V2.500h6V4M9 9h6M9 13h6M9 17h4"/>',
  nego: '<path d="M4 5h16v10h-8l-5 4.500V15H4z"/><path d="M8 9h8M8 12h5"/>',
  lore: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.500M8 10.500a2.5 2.5 0 0 1 2.5-2.5"/>',
  inn: '<path d="M4 21V10l8-6 8 6v11zM9.5 21v-6.500h5V21"/>', music: '<path d="M9 18V5l10-2v12.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  // هدیه‌ها
  shelf: '<ellipse cx="12" cy="10" rx="6.5" ry="7.5"/><path d="M12 17.500V21M8 21h8M9 7.500c1-1.5 2-2 3-2"/>', pocket: '<path d="M5 6h14v8a7 7 0 0 1-14 0zM5 9.500c4.5 3 9.5 3 14 0"/>', eye: '<path d="M2.5 12C6 6.5 18 6.5 21.5 12 18 17.5 6 17.5 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  hand: '<path d="M7 12V6.500a1.5 1.5 0 0 1 3 0V11 5a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0v7-3.500a1.5 1.5 0 0 1 3 0V15c0 4-2.5 6.5-6 6.500S7.5 20 5 14.500c-.6-1.5 1-2.5 2-1z"/>', nose: '<path d="M13 3c0 5-5 8-5 12 0 2 1.5 3 3.5 3 2.5 0 3.5-1 4.5-1M4 20c2-1.5 3 1.5 5 0"/>', blade: '<path d="M4 15L16 3c3 4 2 8-2 12zM10 15l-5 6-2-2 4-4"/>',
  tongue: '<path d="M4 5h16v10h-8l-5 4.500V15H4z"/><path d="M12 12c-3-2-2.5-4.5 0-3 2.5-1.5 3 1 0 3z"/>', ward: '<path d="M12 3l7.5 2.500V11c0 5-3 8.5-7.5 10.500C7.5 19.5 4.5 16 4.5 11V5.500z"/><path d="M12 8v7M8.5 11.500h7"/>',
  // جاها
  home: '<path d="M3 12l9-8 9 8M5.5 10.500V20h13v-9.500M10 20v-5.500h4V20"/>', village: '<path d="M2.5 20v-7L7 9l4.5 4v7zM11.5 20v-9L16.5 6l5 5v9zM15 20v-4h3v4"/>', ruin: '<path d="M4 20h16M6 20V8M10 20V5M14 20v-9M18 20V7M4.5 8H11M9 5h4M16.5 7H20"/>', spring: '<path d="M12 3c2.5 3.5 4 5.5 4 7.500a4 4 0 0 1-8 0C8 8.5 9.5 6.5 12 3zM3 18c2-2 4 2 6 0s4 2 6 0 4 2 6 0M6 21.500h12"/>',
  lair: '<path d="M12 21c-3.5 0-5.5-1.5-5.5-3.500S9 12.5 12 12.500s5.5 3 5.5 5S15.5 21 12 21z"/><ellipse cx="5" cy="11" rx="1.7" ry="2.5"/><ellipse cx="9.5" cy="6.5" rx="1.7" ry="2.7"/><ellipse cx="14.5" cy="6.5" rx="1.7" ry="2.7"/><ellipse cx="19" cy="11" rx="1.7" ry="2.5"/>',
  forest: '<path d="M8 3L3.5 11H6L2.5 17h11L10 11h2.500zM8 17v4M17 8l-3.5 5.500H15L12.5 18h9L19 13.500h1.500zM17 18v3"/>', cave: '<path d="M2.5 20C4 10 8 4 12.5 4S20 10 21.5 20zM8 20c0-6 2-9 4-9s4 3 4 9"/>', river: '<path d="M9 3c-5 5 6 6 1 11-2 2-3 4-2 7M16 3c-5 5 6 6 1 11-2 2-3 4-2 7"/>', lake: '<path d="M3 10c2-2 4 2 6 0s4 2 6 0 4 2 6 0M3 14.500c2-2 4 2 6 0s4 2 6 0 4 2 6 0M3 19c2-2 4 2 6 0s4 2 6 0 4 2 6 0"/>',
  dungeon: '<path d="M4 21V9a8 8 0 0 1 16 0v12M8 21v-3h3v-3h3v-3h3"/>', dragon: '<path d="M3 13c4-1 5-4 9-5 3-.8 6 0 9 3-3-.5-4 .5-4.5 2 1.5 3-1 6-5 7 1-2 .5-3-1-4-3 2-6 0-7.5-3zM12 8c-1-2.5 0-4 2-5 0 2 1 3 3 4M16 10.800v.1"/>', forbidden: '<path d="M6 21l1.5-15L12 3l4.5 3L18 21zM9.5 10l5 5M14.5 10l-5 5"/>', castle: '<path d="M4 21V7h3v2.500h3V7h4v2.500h3V7h3v14zM10 21v-5a2 2 0 0 1 4 0v5M12 7V3l4 1.5-4 1.5"/>',
  // آبادی
  people: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c.3-4 2.5-6 5.5-6s5.2 2 5.5 6M14.5 13.500c4-1 6.7 1 7 5"/>', anvil: '<path d="M4 9h16l-1.5 3.500H14l1.5 6H8.500l1.5-6H7C5 12.5 4 11 4 9z"/>', basket: '<path d="M3 11h18l-2 9H5zM7 11l4-7M17 11l-4-7M9 14v3.500M12 14v3.500M15 14v3.5"/>', note: '<path d="M5 4h14v16H5zM8 8h8M8 11.500h8M8 15h4.5"/>', gate: '<path d="M4 21V4h16v17M8 21v-8a4 4 0 0 1 8 0v8M4 8h16"/>', key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16.5 16.500l2.5-2.500M19 19l1.5-1.5"/>', well: '<path d="M5 12h14v8H5zM6.5 12V5.500M17.5 12V5.500M4 5.500h16M12 5.500V15M10.5 9h3v2.500h-3z"/>', bed: '<path d="M3 19V6M3 15h18v4M21 15v-2.500c0-2-1.5-3-3.5-3H9V15M6 11.500h.1"/>', shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6c0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0 0 3-4.5 3-4.5 0zM10 20v-5h4v5"/>', camel: '<path d="M3 20v-6c0-4 2.5-2 3.5-5S10 8 11 10s2.5 1.5 3-.5 3 0 3.5 1c.5-3 0-5.5 1.5-6s2 .5 2.5 1.500H20c0 5-.5 8-4 8v6M6.5 14.500V20M13.5 14.500V20"/>', ship: '<path d="M3 15h18l-3 5H6zM11 15V3c4 2 6 6 6.5 10H11M9 6C7.5 8 6 10.5 5.5 13H9"/>',
  // کارگاه
  flask: '<path d="M10 3h4M10.5 3v6L5 18.500C4 20.5 5 21.5 7 21.500h10c2 0 3-1 2-3L13.5 9V3M7.5 15h9"/>', still: '<path d="M4 20h9M5 20c-2-5 0-8 1.5-9V8.500a2.5 2.5 0 0 1 5 0V11c1.5 1 3 4 1.5 9M11.5 8c5-1 6 2 6.5 5"/><path d="M16 14h4.500v4c0 1.5-1 2.5-2.2 2.500S16 19.5 16 18z"/>', fire: '<path d="M12 21c-4 0-6.5-2.5-6.5-6 0-4 4-5.5 4-11 4 2 4 5 4 6.5 1-.5 1.5-1.5 1.5-2.5 2.5 2 3.5 4.5 3.5 7 0 3.5-2.5 6-6.5 6z"/>', quill: '<path d="M4 20c2-8 7-14 16-16-1 9-7 13-13 13M4 20l7-7"/>', mortar: '<path d="M4 10h16c0 5-2.5 8-5 9v2H9v-2c-2.5-1-5-4-5-9zM11 10l6-7 2 1.500L14.5 10"/>', mail: '<path d="M3 6h18v12H3zM3 6l9 7 9-7"/>', lock: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.500v2"/>', dice: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.5"/>', path: '<path d="M4 20c6 0 2-7 8-7s2-7 8-7M17 3l3 3-3 3"/>', run: '<path d="M4 12h9M4 7h6M4 17h6M14 6l6 6-6 6"/>',
};
const gl = (id, cls = '') => `<svg class="gl ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[id] || GLYPH.star}</svg>`;
const SKY_GL = { clear: 'clear', cloud: 'cloud', rain: 'rain', storm: 'storm', snow: 'snow', heat: 'hot', fog: 'fog' };
const PLACE_GL = { magic: 'forest', cave: 'cave', river: 'river', lake: 'lake', dungeon: 'dungeon', dragon: 'dragon', forbidden: 'forbidden', castle: 'castle' };

/* هر نشانه‌ی اموجی در متن‌ها با نقش خود بازی کشیده می‌شود تا روی همه‌ی گوشی‌ها یکی باشد */
const INK = { '✨': 'spark', '🍲': 'bowl', '🐾': 'lair', '🏨': 'inn', '🔒': 'lock', '🔥': 'fire', '📜': 'note', '🌿': 'herb', '🏠': 'home', '★': 'star', '📣': 'note', '🏘': 'village', '💧': 'drop', '⛺': 'home', '⚖': 'weight', '⚠': 'hot', '🏹': 'hunt', '📒': 'book', '⚗': 'still', '☠': 'dungeon', '🕸': 'fog', '🎁': 'mail', '🧂': 'soap', '👥': 'people', '🛒': 'basket', '⛵': 'ship', '🌾': 'farm', '🍽': 'bowl', '🔮': 'magic', '🤝': 'hand', '🌀': 'path', '🏛': 'ruin', '🌊': 'river', '⚡': 'storm', '🔨': 'anvil', '🏃': 'run', '🕳': 'cave', '🍷': 'flask', '🐉': 'dragon', '🌟': 'star', '💎': 'spark', '👂': 'person', '🌶': 'hot', '🔧': 'craft', '📦': 'shelf', '🐎': 'road', '✉': 'mail', '🛡': 'ward', '🐪': 'camel', '🐫': 'camel', '💬': 'people', '📖': 'book', '🪞': 'shelf', '🎒': 'bag', '👁': 'eye', '🍳': 'cook', '🔪': 'blade', '🏰': 'castle', '🤒': 'heat', '⌛': 'gate', '⏳': 'gate', '🏆': 'star', '♥': 'heart', '☀': 'sun', '⚒': 'anvil', '📯': 'music', '💚': 'heart', '🌙': 'moon', '🌋': 'fire', '🐍': 'path', '🐛': 'path', '🦅': 'ward', '💰': 'coin', '🪙': 'coin', '🧙': 'person', '🌈': 'spark', '🎡': 'dice', '🎲': 'dice', '🧪': 'flask', '🥘': 'bowl', '🏺': 'flask', '🗺': 'road', '🍀': 'herb', '🛤': 'road', '🎉': 'spark', '🍂': 'herb', '☁': 'cloud', '🌧': 'rain', '⛈': 'storm', '❄': 'snow', '🥵': 'hot', '🌫': 'fog', '📋': 'note', '👃': 'nose', '🌲': 'forest', '🏞': 'river', '🏚': 'ruin', '🐲': 'dragon', '🚷': 'forbidden', '💀': 'dungeon', '🕯': 'moon', '⚔': 'blade', '🍖': 'bowl', '👑': 'castle', '🧭': 'road', '🛏': 'bed', '🛁': 'soap', '🧹': 'craft', '🎵': 'music', '🍢': 'fire', '🏪': 'shop', '🧰': 'craft', '🪶': 'quill', '📅': 'note', '🧲': 'spark', '👻': 'fog', '🌴': 'forest' };
const INK_RE = /[\u{1F000}-\u{1FAFF}\u2600-\u2604\u2618-\u27BF\u231B\u23F3\u26F0-\u26FF]\uFE0F?|\uFE0F/gu, INK_KEEP = /[✓✕★☾]/;
function inkText(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
  for (let n = root.nodeType === 3 ? root : walk.nextNode(); n; n = root.nodeType === 3 ? null : walk.nextNode()) { INK_RE.lastIndex = 0; if (INK_RE.test(n.data)) hits.push(n); }
  for (const n of hits) {
    const p = n.parentNode; if (!p || p.closest && p.closest('svg, input, textarea')) continue;
    const box = document.createElement('template'); let last = 0, html = '', any = false; const esc1 = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    n.data.replace(INK_RE, (m, at) => { const k = m.replace(/\uFE0F/g, ''); if (INK_KEEP.test(k)) return m; any = true; html += esc1(n.data.slice(last, at)) + (INK[k] ? gl(INK[k]) : ''); last = at + m.length; return m; });
    if (any) { box.innerHTML = html + esc1(n.data.slice(last)); n.replaceWith(box.content); }
  }
}
const inkWatch = root => { inkText(root); new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.isConnected) inkText(n); }).observe(root, { childList: true, subtree: true }); };
