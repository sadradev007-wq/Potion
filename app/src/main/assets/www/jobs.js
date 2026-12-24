/* پیشه‌ها: هیچ‌کدام اجباری نیست و همه را می‌شود با هم داشت. و اتاق موسیقی */
'use strict';
const JOBS_UI = [
  { id: 'attar', g: 'mortar', name: 'عطاری', skill: 'attar', pic: 'img/bench.jpg', line: 'بکوب، بجوشان، بچکان. مشتری با دردش می‌آید و با شیشه می‌رود.', note: () => S.attar ? `${fa(S.potions.length)} معجون، ${fa(Object.values(S.waters).reduce((a, b) => a + b, 0))} پیمانه آبگون` : 'عطارخانه‌ی کاریز بسته است', doors: () => S.attar ? [['shop', 'پیشخوان'], ['lab', 'هاون و دیگ'], ['still', 'آبگون'], ['devices', 'تالار کیمیا'], ['garden', 'گیاه‌چینی'], ['book', 'دفتر نسخه']] : [['shop', 'کلید عطارخانه']] },
  { id: 'cook', g: 'bowl', name: 'آشپزی و سفره‌داری', skill: 'cook', pic: 'img/life/kitchen.jpg', line: 'غذا بپز، دکه بزن، رستوران بساز و نشانت را سر زبان‌ها بینداز.', note: () => `${fa(life().book.length)} دستور، ${fa(life().shops.filter(s => s.type === 'stall' || s.type === 'rest').length)} شعبه`, doors: () => [['lCook', 'آشپزخانه'], ['t:biz', 'دکه و رستوران'], ['t:board', 'سفارش و مسابقه']] },
  { id: 'trade', g: 'ship', name: 'بازرگانی', skill: 'trade', pic: 'img/lab/ship.jpg', line: 'ارزان بخر، دور بفروش. ارابه و کشتی وقتی تو خوابی هم راه می‌روند.', note: () => `${T.LEVELS[S.biz.level].name}، ${fa(S.biz.fleet.length)} وسیله`, doors: () => [['trade', 'کاروان و کشتی'], ['t:market', 'خرید خوراک'], ['t:sell', 'فروش'], ['market', 'بازار گیاه']] },
  { id: 'hunt', g: 'hunt', name: 'شکار و ماجرا', skill: 'hunt', pic: 'img/life/dungeon.jpg', line: 'رد بگیر، به سیاه‌چال برو، گوشتی بیاور که هیچ آشپزی ندیده.', note: () => `${fa(Object.values(life().slain).reduce((a, b) => a + b, 0))} شکار، ${fa(Object.keys(life().seen).length)} موجود شناخته`, doors: () => [['lMap', 'راه‌ها'], ['s:beasts', 'جانورنامه'], ['t:tools', 'ابزارخانه']] },
  { id: 'farm', g: 'farm', name: 'کشت و کار', skill: 'farm', pic: 'img/garden.jpg', line: 'بذر بکار، نه روز صبر کن، درو کن. زمین دروغ نمی‌گوید.', note: () => `${fa(life().shops.filter(s => s.type === 'farm').length)} کشتزار`, doors: () => [['t:biz', 'کشتزارها'], ['garden', 'باغچه و دشت']] },
  { id: 'myth', g: 'dragon', name: 'افسانه‌جویی', skill: 'magic', pic: 'img/lab/charm.jpg', line: 'کنام‌ها، ویرانه‌ها، یاران افسانه‌ای و سی هزار ماده‌ی کمیاب.', note: () => `${fa(Object.keys(S.beasts).length)} موجود دیده، ${fa(S.contractN)} فرمان`, doors: () => [['myth', 'گنج‌نامه'], ['t:board', 'انجمن و فرمان‌ها'], ['lMap', 'کنام‌ها']] },
];
function drawJobs() {
  $('#jobs').innerHTML = `<header class="pageHead"><h1>پیشه‌ها</h1><p>هر کدام دری است، نه قفسی. از هر چند تا خواستی برو تو.</p></header><div class="jobs">${JOBS_UI.map(j => { const v = V.skill(life(), j.skill), a = v * v * 10, b = (v + 1) ** 2 * 10; return `<article style="--pic:url(${j.pic})"><div class="jobHead">${gl(j.g)}<h2>${j.name}</h2><span title="مهارت">${fa(v)}</span></div><p>${j.line}</p><i class="meter"><u style="width:${Math.max(0, Math.min(100, (life().skills[j.skill] - a) / (b - a) * 100))}%"></u></i><small>${j.note()}</small><div class="doors">${j.doors().map(([to, t]) => `<button data-act="door" data-to="${to}">${t}</button>`).join('')}</div></article>`; }).join('')}</div>`;
}

/* ---------- موسیقی و صدا ---------- */
function tunesHtml() {
  return `<h2>موسیقی و صدا</h2><label class="vol"><span>بلندی موسیقی</span><input type="range" id="musicVol" min="0" max="100" value="${Math.round(Music.vol * 100)}"></label>
    <div class="row pickRow"><button data-act="sound" class="${Sound.on ? 'on' : ''}">صدای کارها: ${Sound.on ? 'روشن' : 'خاموش'}</button><button data-act="tune" data-id="" class="${Music.solo ? '' : 'on'}">آهنگ با جا و ساعت عوض شود</button></div>
    <p><small>یا یکی را نگه دار تا همان بزند:</small></p><div class="tunes">${Object.entries(TUNES).map(([id, n]) => `<button data-act="tune" data-id="${id}" class="${Music.solo === id ? 'on' : Music.now === id ? 'now' : ''}">${n}</button>`).join('')}</div>${okRow('بستن')}`;
}
document.addEventListener('input', ev => { if (ev.target.id === 'musicVol') Music.set(ev.target.value / 100); });
Object.assign(ACTIONS, {
  tunes: () => modal(tunesHtml()),
  tune: d => { Music.solo = d.id; if (d.id) Music.start(d.id); if (Music.vol < .02) Music.set(.5); $('#modalBox').innerHTML = tunesHtml(); },
  door: d => { const [kind, id] = d.to.split(':'); Sound.play('tap'); if (!id) { guild = ''; return go(kind); } if (kind === 't') { townTab = id; go('lTown'); } else { selfTab = id; go('lSelf'); } },
});
