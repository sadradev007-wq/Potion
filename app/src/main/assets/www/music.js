/* موسیقی بازی: ۲۲ قطعه‌ی آفلاین که با جا، ساعت، هوا و حال تو عوض می‌شوند و نرم در هم می‌روند */
'use strict';
const TUNES = { title: 'بر فراز دره', summon: 'سه نگهبان', dawn: 'سپیده‌دم', town: 'میدان کاریز', bazaar: 'راسته‌ی بازار', tavern: 'مسافرخانه', lantern: 'کوچه‌ی فانوس‌ها', road: 'راه دراز', desert: 'ریگ روان', forest: 'بیشه', rain: 'باران بر چادر', hills: 'گردنه‌ی برفی', camp: 'پای آتش', kitchen: 'دیگ و ملاقه', attar: 'عطارخانه', still: 'قطره‌های آبگون', caravan: 'زنگ شتران', battle: 'رویارویی', lair: 'کنام', dungeon: 'پله‌های تاریک', sorrow: 'شب بیمار', feast: 'سور آبادی' };
const Music = {
  vol: .6, now: '', want: '', since: 0, solo: '', pair: [], live: 0, gap: 0,
  /* قطعه‌ی درخور این لحظه؛ چند نامزد یعنی نوبتی */
  mood() {
    if (this.solo) return [this.solo];
    if (!S || screen === 'menu') return ['title'];
    const l = life(); if (!l.made) return ['summon'];
    if (hunt || fight) return ['battle'];
    if (l.depth) return ['dungeon'];
    const by = { lCook: ['kitchen'], lab: ['attar', 'dawn'], shop: ['attar'], garden: ['forest', 'attar'], devices: ['attar', 'still'], still: ['still'], trade: ['caravan', 'bazaar'], market: ['bazaar'] }[screen];
    if (by) return by;
    if (l.need.hp < 25 || l.ill) return ['sorrow'];
    const h = l.min / 60, sky = V.weather(S.seed, S.day, ...S.pos);
    if (inLifeTown()) {
      if (screen === 'lTown' && townTab === 'inn') return ['tavern'];
      if (screen === 'lTown' && ['market', 'sell'].includes(townTab)) return ['bazaar'];
      const e = V.town(S, lifeKey()).event; if (e && e[0] === 'جشن آبادی' && h > 10) return ['feast', 'town'];
      return h >= 19 || h < 5 ? ['lantern', 'tavern'] : h < 9 ? ['dawn', 'town'] : ['town', 'bazaar'];
    }
    const p = spot(), b = here().biome;
    if (here().site === 'lair' || p && ['dragon', 'forbidden'].includes(p.id)) return ['lair'];
    if (l.fire > 0) return ['camp']; if (sky === 'rain' || sky === 'storm') return ['rain'];
    if (sky === 'snow' || b === 'hills') return ['hills', 'road']; if (b === 'desert') return ['desert', 'road'];
    if (b === 'forest' || b === 'orchard' || p && p.id === 'magic') return ['forest', 'road'];
    return h < 8 && h > 4 ? ['dawn', 'road'] : ['road', 'caravan'];
  },
  start(name) {
    if (!this.pair.length) this.pair = [new Audio(), new Audio()];
    this.live ^= 1; const a = this.pair[this.live]; this.now = name; this.gap = 0;
    a.src = `music/${name}.ogg`; a.volume = 0; const p = a.play(); if (p) p.catch(() => { if (this.now === name) this.now = ''; });
    a.onended = () => { if (this.pair[this.live] === a) { this.gap = 5 + Math.random() * 7; } };
  },
  /* هر یک‌پنجم ثانیه: آمیختن دو صدا و عوض کردن قطعه */
  tick() {
    const on = this.vol > .01 && !document.hidden, list = this.mood(), dt = .2;
    if (!on) { this.pair.forEach(a => a.pause()); if (this.now) this.now = ''; return; }
    if (!list.includes(this.now)) {
      if (this.want !== list[0]) { this.want = list[0]; this.since = 0; }
      this.since += dt; if (!this.now || this.since > (list[0] === 'battle' ? .1 : 1.4)) this.start(list[0]);
    } else { this.want = ''; if (this.gap > 0) { this.gap -= dt; if (this.gap <= 0) this.start(this.solo || list[(list.indexOf(this.now) + 1) % list.length]); } }
    this.pair.forEach((a, i) => { const to = i === this.live ? this.vol : 0; a.volume = Math.max(0, Math.min(1, a.volume + Math.max(-.07, Math.min(.05, to - a.volume)))); if (!to && a.volume < .01 && !a.paused) a.pause(); });
  },
  set(v) { this.vol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('simorgh-music', String(this.vol)); } catch (e) { /* */ } },
};
try { const v = localStorage.getItem('simorgh-music'); if (v !== null) Music.vol = +v; } catch (e) { /* */ }
setInterval(() => Music.tick(), 200);
