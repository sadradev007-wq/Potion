// آزمون بازی یکپارچه: آبگون، گفت‌وگو، عطاری به‌عنوان پیشه، موسیقی
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const www = path.join(__dirname, '../app/src/main/assets/www/');
global.LD = require(www + 'life-data.js'); global.L = require(www + 'logic.js'); global.W = require(www + 'world.js');
global.V = require(www + 'life.js'); global.A = require(www + 'alchemy.js');
const { LD, V } = global, AB = require(www + 'water.js'), TALK = require(www + 'talk.js');

const born = (seed = 7) => {
  const S = { seed, luck: seed, day: 1, gold: 500, rep: 0, pos: [0, 0], visited: {}, waters: {}, biz: { fleet: [] } };
  S.life = V.fresh(); Object.assign(S.life.c, { past: 'cook', race: Object.keys(LD.RACES)[0], gifts: ['hand', 'eye'] }); V.begin(S); S.life.made = 1;
  return S;
};
// بازیکنِ فرضی آتش را به سوی want می‌برد؛ بی want فقط می‌دمد و آب را تازه نمی‌کند
const distil = (id, want) => {
  const w = AB.LIST[id], r = AB.newRun(id);
  for (let i = 0; i < 4000 && !r.done; i++) { r.blow = want === undefined || r.heat < want; if (want !== undefined && r.cool < .5) AB.refresh(r); AB.tick(r, .05); }
  return { r, w, n: AB.yieldOf(r), pure: AB.purity(r) };
};

test('آبگون: آتش درست سه پیمانه‌ی پاک می‌دهد و عجله کم‌تر', () => {
  for (const id of Object.keys(AB.LIST)) {
    const w = AB.LIST[id], good = distil(id, (w.low + w.high) / 2), rash = distil(id);
    assert.strictEqual(good.n, 3, id); assert.ok(good.pure > .85, id + ' ' + good.pure); assert.ok(rash.n < good.n, id);
  }
});

test('هر عرق و هر معجون پایه کاری با تن می‌کند و عددها درست می‌مانند', () => {
  for (const id of Object.keys(AB.LIST)) { const S = born(); S.waters[id] = 1; Object.assign(S.life.need, { thirst: 80, hp: 50 }); assert.ok(AB.drink(S, id)); assert.ok(S.life.need.thirst < 80); assert.strictEqual(AB.drink(S, id), null); }
  for (const e of Object.keys(global.L.EFFECTS)) { const S = born(), text = AB.tonic(S, { effects: [{ id: e, tier: 3, pure: 1 }] }); assert.ok(text.length > 3, e); for (const v of Object.values(S.life.need)) assert.ok(Number.isFinite(v), e); }
});

test('گرمای تن در سرما نگهت می‌دارد', () => {
  const cold = warm => { const S = born(); S.day = 80; if (warm) S.life.buff = { name: 'گرمای تن', until: 90 }; S.life.need.temp = 37; V.pass(S, 360, {}); return S.life.need.temp; };
  assert.ok(cold(true) >= cold(false));
});

test('گفت‌وگو: هر موضوع برای هر آدم جمله‌ی کامل دارد و پیشنهادها هم پاسخ دارند', () => {
  const S = born(), topics = ['hello', 'news', 'where', 'price', 'person', 'self', 'past', 'family', 'wish', 'food', 'weather', 'sick', 'monster', 'work', 'me', 'advice', 'home', 'simorgh', 'attar', 'love', 'thanks', 'praise', 'threat', 'yes', 'no', 'free', 'sorry', 'bye'];
  const whole = (x, where) => { assert.ok(x && x.text && x.text.length > 3, where); assert.ok(!/undefined|NaN|\[object|null/.test(x.text + x.next.map(n => n[0]).join()), where + ': ' + x.text); };
  for (const trust of [-60, 0, 60]) for (const p of V.folk(S, '0,0')) for (const t of topics) {
    const q = { ...p, trust }, x = TALK.reply(S, q, t, {}); whole(x, t);
    for (const [, topic, arg] of x.next) if (!['dowork', 'board'].includes(topic)) whole(TALK.reply(S, q, topic, arg || {}), t + ' > ' + topic);
  }
});

test('حرف آزاد درست فهمیده می‌شود', () => {
  const S = born(), p = V.folk(S, '0,0')[0], is = (s, t) => assert.strictEqual(TALK.understand(s, S, p).topic, t, s);
  is('سلام، خوبی؟', 'hello'); is('چه خبر؟', 'news'); is('از زنت بگو', 'family'); is('این دور و بر کجا خطرناک است؟', 'monster');
  is('من عطارم، دوا داری لازم؟', 'attar'); is('برو به جهنم', 'insult'); is('خیلی ممنون', 'thanks'); is('آرزویت چیست؟', 'wish');
  assert.notStrictEqual(TALK.understand('خر داری؟', S, p).topic, 'insult'); assert.notStrictEqual(TALK.understand('می‌خری؟', S, p).topic, 'insult');
});

test('عطاری مهارت می‌خواهد: معجون استاد گران‌تر از تازه‌کار است', () => {
  const S = born(), a = V.attarRate(S); S.life.skills.attar = 400; assert.ok(V.attarRate(S) > a * 1.2);
});

test('همه‌ی فایل‌های صفحه، قلم‌ها و موسیقی‌ها هستند', () => {
  const html = fs.readFileSync(www + 'index.html', 'utf8'), css = fs.readFileSync(www + 'style.css', 'utf8');
  for (const m of [...html.matchAll(/(?:src|href)="([^"#]+)"/g), ...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)]) if (!/^data:/.test(m[1])) assert.ok(fs.existsSync(www + m[1]), m[1]);
  const names = Object.keys(new Function(fs.readFileSync(www + 'music.js', 'utf8').split('const Music')[0] + ';return TUNES')());
  assert.strictEqual(names.length, 22); for (const n of names) assert.ok(fs.statSync(www + `music/${n}.ogg`).size > 50000, n);
});
