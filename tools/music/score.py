"""نت‌ها. درجه‌ی گام از صفر؛ «درجه:کشش». hz نت پایه، unit طول یک ضرب به ثانیه، bar ضرب در میزان."""
def S(m, by, **k): return dict(m=m, by=by.split(), **k)
def G(bars, **k): return dict(bars=bars, **k)
TRACKS = {
    # منو: نوا، باشکوه و آهسته
    'title': dict(mode='nava', hz=146.8, unit=.62, bar=4, room=3.4, ub='oud', drum={'a': 'B...j... b..j..F.', 'b': 'F..jD.j. F.jjD.F.'}, div=2,
        A="0:2 2:1 3:1 4:3 3:1 5:2 4:1 3:1 2:3 r:1 3:2 2:1 1:1 0:3 ,6:1 1:2 2:1 1:1 0~:4", B="4:2 6:1 5:1 '0~:4 '1:1 '0:1 6:1 5:1 4:4 5:2 4:1 3:1 2:2 3:2 4:1 3:1 2:1 1:1 0~:4", C="0:1 2:1 4:2 2:1 4:1 6:2 5:1 4:1 3:1 2:1 1:2 0:2", u="0,:1 4,:1 0:1 4,:1",
        form=[G(3, pad=[0], pv=.7), S('A', 'ney', pad=[0, 3, 0, 0], v=.8), S('C', 'santur', under='u', orn=.5), S('A', 'ney santur', under='u', drum='a', pad=[0, 3, 0, 4]), S('B', 'kaman ney', under='u', drum='b', pad=[4, 0, 3, 0], v=.95, octs=[0, 0]), S('C', 'santur setar', under='u', drum='b', pad=[0]), S('A', 'ney kaman', under='u', drum='a', pad=[0, 3, 0, 0], v=.75)]),
    # سه نگهبان: احضار
    'summon': dict(mode='homayun', hz=130.8, unit=.95, bar=4, room=4.6, damp=3800, drum={'a': 'B.......'}, div=1, ub='bell', db=-22,
        A="r:1 4:1 5:2 4:1 3:1 2:2 r:1 1:1 2:2 0:4", B="0:3 1:1 2:4 4:2 3:2 2~:4", u="0:2 4,:2 2,:2 r:2",
        form=[G(4, pad=[0, 1], pv=.9), S('A', 'ney', pad=[0, 1], under='u', uv=.5), S('B', 'hum', pad=[0], under='u', uv=.6, drum='a', oct=1), S('A', 'ney', pad=[4, 0], under='u', drum='a', oct=0), G(4, pad=[1, 0], under='u', uv=.4)]),
    # بامداد: ماهور روشن
    'dawn': dict(mode='mahur', hz=196, unit=.36, bar=6, room=1.9, drum={'a': 'D.k t.k', 'b': 'D.t D t k'}, ub='oud',
        A="0:2 1:1 2:3 4:2 3:1 2:3 1:2 2:1 3:2 1:1 0:6", B="4:2 5:1 4:1 3:1 2:1 3:3 1:3 2:2 3:1 2:1 1:1 0:1 1~:6", C="'0:2 6:1 5:3 6:2 5:1 4:3 5:1 4:1 3:1 2:2 1:1 0:6", u="0,:2 4,:1 2:2 4,:1",
        form=[G(2, under='u'), S('A', 'santur', under='u', orn=.5), S('A', 'santur ney', under='u', drum='a'), S('B', 'setar', under='u', drum='a'), S('C', 'ney santur', under='u', drum='b', octs=[0, 0]), S('B', 'setar santur', under='u', drum='b'), S('A', 'ney santur', under='u', drum='a'), S('A', 'santur', under='u', v=.6)]),
    # روز آبادی: ماهور، شش‌هشت
    'town': dict(mode='mahur', hz=174.6, unit=.27, bar=6, room=1.6, drum={'a': 'D.t k t.', 'b': 'D k t D t R'}, ub='oud',
        A="0:1 0:1 2:1 4:2 3:1 2:1 3:1 1:1 2:3 1:1 1:1 3:1 2:2 1:1 0:1 1:1 ,6:1 0:3", B="4:1 4:1 5:1 '0:2 6:1 5:1 4:1 3:1 4:3 3:1 3:1 4:1 5:2 4:1 3:1 2:1 1:1 2:3", C="2:3 1:1 0:1 1:1 2:2 3:1 4:3 5:1 4:1 3:1 2:1 3:1 1:1 0~:6", u="0,:1 r:1 4,:1 2:1 r:1 4,:1",
        form=[G(2, under='u', drum='a'), S('A', 'tar', under='u', drum='a'), S('A', 'tar santur', under='u', drum='a'), S('B', 'santur', under='u', drum='b', orn=.4), S('C', 'ney', under='u', drum='a'), S('A', 'tar santur', under='u', drum='b'), S('B', 'ney tar', under='u', drum='b'), S('C', 'santur setar', under='u', drum='a'), S('A', 'tar', under='u', drum='b'), S('B', 'santur ney', under='u', drum='b'), S('C', 'ney', under='u', drum='a', v=.6)]),
    # راسته‌ی ادویه: چهارگاه پرجنب‌وجوش
    'bazaar': dict(mode='chahargah', hz=164.8, unit=.25, bar=8, room=1.3, drum={'a': 'D.t.D k t.', 'b': 'F j t j F F t R'}, ub='oud',
        A="0:1 1:1 2:2 1:1 0:1 1:2 2:1 3:1 4:2 3:1 2:1 1:2 2:1 1:1 0:1 ,6:1 0:2 1:2 0~:8", B="4:2 5:1 4:1 6:2 5:2 4:1 3:1 2:1 3:1 4~:4 3:1 4:1 3:1 2:1 1:2 2:2 1:1 0:1 1:1 ,6:1 0:4", C="'0:1 '0:1 6:1 5:1 4:2 5:2 6:1 6:1 5:1 4:1 3:2 4:2 5:1 4:1 3:1 2:1 3:1 2:1 1:1 0:1 1:2 2:2 0:4", u="0,:1 0,:1 4,:1 0:1 0,:1 r:1 1,:1 4,:1",
        form=[G(2, under='u', drum='a'), S('A', 'tar', under='u', drum='a', orn=.5), S('A', 'tar kaman', under='u', drum='a'), S('B', 'santur', under='u', drum='b'), S('C', 'tar santur', under='u', drum='b'), S('A', 'kaman tar', under='u', drum='a'), G(2, under='u', drum='b'), S('B', 'ney tar', under='u', drum='b'), S('C', 'kaman santur', under='u', drum='b'), S('A', 'tar santur', under='u', drum='b')]),
    # شب‌نشینی مسافرخانه: رِنگ اصفهان
    'tavern': dict(mode='esfahan', hz=146.8, unit=.205, bar=6, room=1.2, drum={'a': 'D.k t.k', 'b': 'D t k D t t', 'c': 'F.j F j j'}, ub='oud',
        A="4:2 3:1 2:2 3:1 4:3 2:3 3:2 2:1 1:2 2:1 0:3 0:3", B="0':2 6:1 5:2 6:1 0':3 4:3 5:2 4:1 3:2 4:1 2:3 2:3 3:1 4:1 3:1 2:1 3:1 2:1 1:2 2:1 0:3", C="0:1 2:1 4:1 0':3 6:1 5:1 4:1 5:3 4:1 3:1 2:1 3:3 2:1 1:1 ,6:1 0:3", u="0,:2 4,:1 0:2 4,:1",
        form=[G(2, under='u', drum='a'), S('A', 'kaman', under='u', drum='a'), S('A', 'kaman tar', under='u', drum='a'), S('B', 'tar', under='u', drum='b', orn=.5), S('C', 'santur', under='u', drum='a'), S('A', 'tar kaman', under='u', drum='c'), S('B', 'kaman santur', under='u', drum='c'), S('C', 'tar santur', under='u', drum='b'), S('C', 'ney', under='u', drum='a'), S('A', 'kaman tar', under='u', drum='c'), S('B', 'tar kaman', under='u', drum='c'), S('A', 'kaman santur', under='u', drum='b')]),
    # فانوس‌ها: شب آبادی
    'lantern': dict(mode='esfahan', hz=164.8, unit=.6, bar=4, room=3, ub='oud', drum={}, db=-22,
        A="4:1.5 3:.5 2:2 3:1 2:.5 1:.5 0:2 1:1 2:1 4:1 3:1 2:4", B="0':2 6:1 5:1 4:3 r:1 5:1 4:.5 3:.5 2:1 1:1 0:4", C="2:1 4:1 0':2 6:.5 5:.5 4:1 3:2 4:1 3:.5 2:.5 1:1 ,6:1 0:4", u="0,:1 4,:1 2:1 4,:1",
        form=[S('A', 'santur', orn=.3, v=.7), S('A', 'santur', under='u', orn=.5), S('B', 'ney', under='u', pad=[0, 3]), S('C', 'santur', under='u', orn=.6), S('B', 'ney santur', under='u', pad=[4, 0]), S('A', 'setar', under='u', v=.65)]),
    # راه: شور با زنگ شتر
    'road': dict(mode='shur', hz=146.8, unit=.42, bar=4, room=2.2, div=2, drum={'a': 'D..k t.k.', 'b': 'D..kD.tk'}, ub='oud',
        A="0:2 1:1 2:1 3:3 2:1 1:1 2:1 1:1 0:1 ,6:2 0:2 2:2 3:1 4:1 3:1 2:1 1:2 0~:4", B="4:3 3:1 5:2 4:2 3:1 4:1 3:1 2:1 3:4 2:1 3:1 2:1 1:1 0:2 1:2 ,6:1 0:3", C="7:2 6:1 5:1 4:2 3:2 5:1 4:1 3:1 2:1 1:4", u="0,:1 r:.5 4,:.5 0:1 4,:1", w="0':2 r:2 4:2 r:2",
        form=[G(2, under='w', ubv='bell', uv=.5), S('A', 'ney', under='u'), S('A', 'ney setar', under='u', drum='a'), S('B', 'setar', under='u', drum='a', orn=.4), S('C', 'kaman', under='u', drum='b'), S('A', 'setar santur', under='u', drum='b'), S('B', 'ney kaman', under='u', drum='b', pad=[0, 3]), S('C', 'santur', under='u', drum='a'), S('A', 'ney', under='u', drum='a', v=.65)]),
    # کویر: سه‌گاه آزاد
    'desert': dict(mode='segah', hz=155.6, unit=.8, bar=4, room=4.2, damp=4200, db=-22, drum={'a': 'b.......'}, ub='oud',
        A="0:3 1:.5 2:.5 1:1 0:3 r:1 2:1 3:1 2:1 1:2 0~:2", B="4:2 3:1 4:1 5~:3 4:1 3:1 2:1 3:1 1:1 2:1 1:1 0:2", C="2:1.5 1:.5 0:2 r:2 1:1 ,6:1 0:4", u="0,:3 4,:1",
        form=[G(2, pad=[0]), S('A', 'ney', pad=[0, 0], v=.85), S('C', 'setar', under='u', orn=.5), S('B', 'ney', pad=[0, 3], drum='a'), S('C', 'santur', under='u', orn=.6), S('A', 'kaman', pad=[0], under='u'), S('B', 'ney', pad=[3, 0], drum='a', v=.7)]),
    # جنگل: نوا با آرپژ سنتور
    'forest': dict(mode='nava', hz=174.6, unit=.3, bar=8, room=2.9, db=-21, drum={'a': 'b...k.k.'}, ub='santur',
        A="0:3 1:1 2:4 4:3 3:1 2:4 3:2 2:2 1:2 0:2 1~:8", B="4:4 5:2 4:2 6:3 5:1 4:4 5:2 4:2 3:2 2:2 0:8", u="0,:1 4,:1 0:1 2:1 4:1 2:1 0:1 4,:1", w="3,:1 0:1 3:1 5:1 3:1 0:1 3,:1 0:1",
        form=[G(2, under='u', uv=.4), S('A', 'ney', under='u', uv=.42), G(2, under='w', uv=.45, pad=[3]), S('B', 'ney', under='u', uv=.45, pad=[0, 3]), S('A', 'kaman', under='w', uv=.4, drum='a', pad=[3, 0]), S('B', 'ney kaman', under='u', uv=.42, drum='a'), G(4, under='u', uv=.34, pad=[0])]),
    # باران و نیزار: دشتی
    'rain': dict(mode='dashti', hz=155.6, unit=.52, bar=4, room=3.2, db=-21.5, drum={}, ub='bell',
        A="4:1 3:.5 2:.5 3:2 2:1 1:.5 0:.5 1:2 2:1 1:1 0:1 ,6:1 0:4", B="0':1.5 6:.5 5:1 4:1 5:1 4:.5 3:.5 2:2 4:1 3:1 2:.5 1:.5 2:1 0:4", C="2:.5 r:.5 4:.5 r:.5 1:1 r:1 0:.5 r:.5 3:.5 r:.5 2:1 r:1", u="0:1 r:1.5 4,:.5 2:1", w="0,:2 4,:2",
        form=[G(2, under='u', uv=.4), S('C', 'santur', under='u', uv=.35), S('A', 'santur', under='w', ubv='oud', orn=.4), S('A', 'ney', under='w', ubv='oud', pad=[0]), S('B', 'santur ney', under='u', uv=.4, pad=[3, 0]), S('C', 'santur', under='w', ubv='oud'), S('B', 'kaman', under='w', ubv='oud', pad=[0, 0]), S('A', 'santur', under='u', uv=.35, v=.65)]),
    # گردنه‌ی برف: همایون
    'hills': dict(mode='homayun', hz=138.6, unit=.58, bar=4, room=3.8, div=2, drum={'a': 'B...b...', 'b': 'B..bB.F.'}, ub='oud',
        A="0:2 1:1 2:1 3:2 2:2 4:2 3:1 2:1 1:4 2:1 3:1 2:1 1:1 0~:4", B="4:3 5:1 7:2 6:1 5:1 4:4 3:1 4:1 3:1 2:1 1:2 2:2 0:4", u="0,:2 4,:1 0,:1",
        form=[G(2, pad=[0], pv=.8), S('A', 'kaman', pad=[0, 0], v=.85), S('B', 'ney', under='u', pad=[4, 0], drum='a'), S('A', 'kaman santur', under='u', drum='a', pad=[0, 1]), S('B', 'kaman ney', under='u', drum='b', pad=[4, 0], v=.95), S('A', 'ney', pad=[0], under='u', v=.6)]),
    # کنار آتش: سه‌تار تنها
    'camp': dict(mode='nava', hz=146.8, unit=.5, bar=4, room=1.7, db=-22, drum={'a': 'k...'}, ub='oud',
        A="0:1 2:1 3:1 4:1 3:1.5 2:.5 1:1 0:1 1:1 2:1 1:.5 0:.5 ,6:1 0:4", B="4:1 5:.5 4:.5 6:1 5:1 4:2 3:2 2:1 3:.5 2:.5 1:1 2:1 0:4", C="0:.5 2:.5 4:1 3:.5 2:.5 3:1 2:.5 1:.5 2:1 1:.5 0:.5 0:1", u="0,:1 4,:1 0:1 4,:1",
        form=[S('A', 'setar', orn=.5, v=.75), S('A', 'setar', under='u', uv=.4, orn=.6), S('B', 'setar', under='u', uv=.4, orn=.5), S('C', 'setar', under='u', uv=.4), S('B', 'ney', under='u', uv=.45, v=.6), S('A', 'setar', under='u', uv=.4, orn=.7), S('C', 'setar', orn=.5, v=.6), S('A', 'setar ney', under='u', uv=.35, v=.6)]),
    # قل‌قل دیگ: آشپزخانه
    'kitchen': dict(mode='mahur', hz=164.8, unit=.23, bar=6, room=1.1, drum={'a': 'D.k k.t', 'b': 'D k k t k t'}, ub='oud',
        A="0:1 r:1 2:1 1:1 r:1 3:1 2:2 0:1 4:3 5:1 r:1 4:1 3:1 r:1 2:1 1:3 ,6:3", B="2:1 3:1 4:1 5:2 r:1 4:1 3:1 2:1 3:2 r:1 1:1 2:1 3:1 4:2 2:1 1:2 ,6:1 0:3", C="4:3 0:3 5:2 4:1 3:3 3:3 1:3 2:2 1:1 0:3", u="0,:1 r:2 4,:1 r:1 2:1",
        form=[G(2, under='u', drum='a'), S('A', 'setar', under='u', drum='a'), S('A', 'setar santur', under='u', drum='a'), S('B', 'tar', under='u', drum='b'), S('C', 'ney', under='u', drum='a'), S('A', 'santur', under='u', drum='b'), S('B', 'santur setar', under='u', drum='b'), S('C', 'kaman', under='u', drum='a'), S('B', 'tar ney', under='u', drum='b'), S('A', 'setar santur', under='u', drum='b'), S('C', 'ney setar', under='u', drum='a')]),
    # دفتر بی‌بی ترنج: عطارخانه
    'attar': dict(mode='esfahan', hz=174.6, unit=.44, bar=3, room=2.6, db=-21, drum={'a': 'D k k'}, ub='oud',
        A="4:1.5 3:.5 2:1 4:2 2:1 3:1.5 2:.5 1:1 2:3 1:1 2:1 3:1 2:1.5 1:.5 0:1 ,6:1 1:1 0:4", B="0':2 6:1 5:1.5 4:.5 5:1 6:2 5:1 4:3 5:1 4:1 3:1 2:1.5 3:.5 4:1 3:1 1:1 0:4", C="2:1 4:1 0':1 6:3 5:1 4:1 2:1 3:3 1:1 2:1 3:1 0:3", u="0,:1 4,:1 2:1", w="0:1 2:1 4:1",
        form=[G(2, under='w', ubv='bell', uv=.4), S('A', 'santur', under='u', uv=.45), S('B', 'santur', under='u', uv=.45, orn=.5), S('A', 'ney santur', under='u', uv=.45, drum='a', dv=.6), S('C', 'santur', under='w', ubv='bell', uv=.35), S('B', 'kaman', under='u', uv=.45, drum='a', dv=.6, pad=[0, 3]), S('A', 'santur ney', under='u', uv=.45, drum='a', dv=.6), S('C', 'santur', under='u', v=.6)]),
    # قطره قطره: تقطیر
    'still': dict(mode='nava', hz=196, unit=.24, bar=8, room=3.4, db=-22, drum={'a': 'b.......k...k...'}, ub='santur',
        A="4:4 2:4 3:4 1:4 2:2 1:2 0:4 1:8", B="0':6 6:2 4:8 5:4 3:4 2:8", u="0:1 r:1 4:1 2:1 r:1 4:1 0:1 r:1", w="0:1 2:1 r:1 3:1 5:1 r:1 3:1 r:1",
        form=[G(3, under='u', uv=.4), S('A', 'bell', under='u', uv=.4, oct=-1), S('A', 'ney', under='w', uv=.36, pad=[0]), S('B', 'bell', under='u', uv=.4, drum='a', oct=-1), S('B', 'ney', under='w', uv=.36, drum='a', pad=[3, 0]), S('A', 'bell kaman', under='u', uv=.36, drum='a', oct=-1, octs=[0, 1]), G(4, under='u', uv=.3)]),
    # شتر و بادبان: تجارت
    'caravan': dict(mode='shur', hz=130.8, unit=.29, bar=8, room=1.8, drum={'a': 'D..kt.k.', 'b': 'F.jkF.t j'}, ub='oud',
        A="0:2 2:1 3:1 4:3 3:1 2:2 3:1 2:1 1:4 1:2 2:1 3:1 2:2 1:1 0:1 ,6:2 1:2 0:4", B="4:2 4:1 5:1 7:4 6:1 5:1 4:2 5:4 4:1 3:1 2:1 3:1 4:2 2:2 1:1 2:1 1:1 ,6:1 0:4", u="0,:2 4,:1 0,:1 0:2 4,:1 3,:1",
        form=[G(2, under='u', drum='a'), S('A', 'oud', under='u', drum='a', oct=1), S('A', 'kaman tar', under='u', drum='a'), S('B', 'santur', under='u', drum='b'), S('A', 'ney tar', under='u', drum='b'), S('B', 'kaman santur', under='u', drum='b', pad=[0, 3]), S('A', 'tar santur', under='u', drum='b'), S('B', 'ney', under='u', drum='a', v=.7)]),
    # نبرد: چهارگاه
    'battle': dict(mode='chahargah', hz=130.8, unit=.215, bar=8, room=1.5, db=-18, drum={'a': 'F.jFF.tj', 'b': 'BjFjFFtR', 'c': 'B.t.F.tt'}, ub='tar',
        A="0:1 0:1 1:1 0:1 2:2 1:2 0:1 0:1 1:1 2:1 3:2 2:2 4:2 3:1 2:1 1:2 2:2 1:1 0:1 ,6:1 1:1 0:4", B="4:1 4:1 5:1 4:1 6:2 5:2 7:3 6:1 5:2 4:2 5:1 4:1 3:1 4:1 3:1 2:1 1:2 2:1 1:1 0:2 4~:4", C="7~:4 6:2 5:2 6~:4 5:2 4:2 5:2 4:2 3:2 2:2 1:2 2:2 0:4", u="0,:1 0,:1 0:1 0,:1 1,:1 0,:1 0:1 4,:1",
        form=[G(2, drum='c'), G(2, under='u', drum='a', uv=.55), S('A', 'tar', under='u', drum='a', uv=.5, oct=1), S('A', 'tar kaman', under='u', drum='a', uv=.5, octs=[1, 1]), S('B', 'kaman tar', under='u', drum='b', uv=.5, octs=[1, 0]), S('C', 'santur kaman', under='u', drum='b', uv=.5, pad=[0, 1]), G(2, drum='c'), S('A', 'kaman tar', under='u', drum='b', uv=.5, octs=[1, 1]), S('B', 'tar santur', under='u', drum='b', uv=.5, octs=[1, 0]), S('C', 'kaman ney', under='u', drum='b', uv=.5, pad=[1, 0])]),
    # هفت‌خوان: هفت‌ضربی سنگین
    'lair': dict(mode='homayun', hz=110, unit=.25, bar=7, room=2.4, db=-18.5, drum={'a': 'B..F.j.', 'b': 'B.FB.FR'}, ub='oud',
        A="0:3 1:2 2:2 1:3 0:4 2:3 3:2 4:2 3:3 2:4 1:3 2:2 1:2 0:7", B="4:3 5:2 7:2 5:3 4:4 3:3 4:2 3:2 2:3 1:4 2:1 1:1 0:1 1:2 ,6:2 0:7", u="0,:1 r:1 0,:1 1,:1 r:1 0,:1 4,:1",
        form=[G(4, pad=[0], pv=.9, drum='a'), S('A', 'kaman', under='u', drum='a', pad=[0], oct=1), S('B', 'ney', under='u', drum='a', pad=[1, 0]), S('A', 'kaman tar', under='u', drum='b', pad=[0], octs=[1, 1]), G(2, drum='b', under='u'), S('B', 'kaman tar', under='u', drum='b', pad=[4, 0], octs=[1, 1], v=.95), S('A', 'hum kaman', under='u', drum='b', octs=[1, 1], pad=[1, 0])]),
    # پله‌های رو به پایین: سیاه‌چال
    'dungeon': dict(mode='homayun', hz=98, unit=1.05, bar=4, room=5.2, damp=3000, db=-23, drum={'a': 'b.....B.'}, ub='bell',
        A="r:1 4:1 3:2 r:1 1:1 0:2", B="0:2 1:2 0:3 r:1 ,6:2 0:2", u="r:2 0:1 r:3 1:1 r:1",
        form=[G(4, pad=[0, 1], pv=1), S('A', 'ney', pad=[0], under='u', uv=.4, drum='a'), S('B', 'hum', pad=[1, 0], drum='a', oct=1), S('A', 'kaman', pad=[0], under='u', uv=.5, oct=1), G(3, pad=[1], drum='a', under='u', uv=.4), S('B', 'hum', pad=[0], oct=1, under='u', uv=.3)]),
    # کاسه‌ی خالی: اندوه
    'sorrow': dict(mode='dashti', hz=146.8, unit=.85, bar=4, room=3.8, db=-22, drum={}, ub='oud',
        A="4:2 3:1 2:1 3:3 r:1 2:1.5 1:.5 0:1 1:1 0~:4", B="0':1.5 6:.5 5:2 4:1 5:.5 4:.5 3:2 2:1 3:1 1:2 0:4", u="0,:2 4,:2",
        form=[S('A', 'ney', pad=[0, 0], v=.85), S('B', 'kaman', pad=[3, 0], under='u', uv=.4), S('A', 'ney setar', pad=[0, 3], under='u', uv=.4), S('B', 'ney kaman', pad=[3, 0], under='u', uv=.4, v=.7)]),
    # جشن آرام‌روز
    'feast': dict(mode='mahur', hz=196, unit=.2, bar=6, room=1.4, db=-18.5, drum={'a': 'F.j t.j', 'b': 'F j t F t R', 'c': 'D t t D t t'}, ub='oud',
        A="4:1 4:1 5:1 4:2 2:1 3:1 3:1 4:1 3:3 2:1 2:1 3:1 2:2 0:1 1:1 2:1 1:1 0:3", B="0':3 6:1 5:1 6:1 0':2 5:1 4:3 5:1 4:1 5:1 6:2 4:1 5:1 4:1 3:1 4:3", C="2:1 4:1 0':1 0':3 6:1 5:1 4:1 5:3 3:1 5:1 6:1 5:1 4:1 3:1 2:1 3:1 1:1 0:3", u="0,:1 r:1 4,:1 2:1 4,:1 r:1",
        form=[G(2, drum='c'), S('A', 'tar santur', under='u', drum='a'), S('A', 'kaman tar', under='u', drum='a'), S('B', 'ney santur', under='u', drum='b'), S('C', 'santur tar', under='u', drum='b'), G(2, drum='c', under='u'), S('A', 'kaman santur', under='u', drum='b'), S('B', 'tar kaman', under='u', drum='b', octs=[0, 1]), S('C', 'ney tar', under='u', drum='a'), S('A', 'tar santur', under='u', drum='b'), S('B', 'santur ney', under='u', drum='b'), S('C', 'kaman tar', under='u', drum='b', octs=[1, 0]), S('A', 'tar kaman', under='u', drum='b')]),
}
