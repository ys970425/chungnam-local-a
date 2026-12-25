// 실험 게임 소리: Snd.sfx 로 가는 이름을 세고, 소리 표(R)에 없는 이름을 찾음 — tools/_peek/sfx_all.py 가 부름
var calls = {}, bad = {};
var known = ["tap", "hit", "miss", "coin", "jump", "splash", "win", "lose", "tick", "whoosh", "pop", "level",
  "click", "ok", "correct", "wrong", "clear", "item", "gold", "bad", "fall", "bow", "ink", "turn", "swap", "boost", "throw", "fail", "good", "great", "perfect"];
var orig = win.Snd && win.Snd.sfx;
if (orig) win.Snd.sfx = function (n) { calls[n] = (calls[n] || 0) + 1; if (known.indexOf(n) < 0) bad[n] = (bad[n] || 0) + 1; return orig.apply(this, arguments); };
await sleep(9000);
return { snd: !!orig, calls: calls, bad: bad, over: !!(win.LabKit && win.LabKit._over) };
