// 영어 화면 검사: 제목 띠 넘침과 영어가 없던 한국어(I18N.misses) — python tools/probe.py 1280 800 "game.html?lang=en&region=gongju#m=end" tools/_probe/i18n.js
await sleep(+(win.location.hash.match(/wait=(\d+)/) || [0, 2500])[1]);
var h = doc.querySelector(".win-title h1"), out = { lang: win.I18N && win.I18N.lang() };
if (h) out.title = { text: h.textContent, fs: getComputedStyle(h).fontSize, sw: h.scrollWidth, box: h.parentNode.clientWidth };
var over = [];
doc.querySelectorAll("button, .btn, h1, h2, p, li, a, span").forEach(function (e) {
  if (!e.offsetParent || e.closest(".lang-btn")) return;
  var cs = getComputedStyle(e);
  if (e.scrollWidth > e.clientWidth + 2 && (cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.textOverflow === "ellipsis")) over.push(e.tagName + "." + e.className + ": " + e.textContent.trim().slice(0, 40));
});
out.overflow = over.slice(0, 20);
out.misses = win.I18N ? win.I18N.misses() : [];
return out;
