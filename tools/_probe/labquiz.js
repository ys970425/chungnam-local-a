// 12-26 판 속 우물 문제 창(L.quiz) 힌트 단추 확인: 서산 미로 판 화면에서 fort.js 의 우물 문제 1개를 그대로 띄움
await sleep(2500);
var api = { freeze: function () {}, cleanup: function () {} };
var q = { q: "서산 6쪽마늘은 언제 심을까요?", a: ["10월", "1월", "4월", "7월"], ex: "10월 초쯤 심어 이듬해 6월에 거두어요." };
win.LabKit.quiz(api, q, "우물이 낸 문제 · 맞히면 길이 열려요", function () {});
await sleep(300);
var host = doc.querySelector(".lab-quiz"), row = host.querySelector(".lab-quiz-row"), hb = host.querySelector(".lab-hint");
function box(e) { var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(","); }
var b0 = box(row) + "|" + (hb ? box(hb) : "-");
var mode = /mode=(\w)/.exec(win.location.hash); mode = mode ? mode[1] : "a";
var out = { hasBtn: !!hb, btnH: hb ? hb.getBoundingClientRect().height : 0 };
if (hb && mode !== "a") hb.click();
if (mode === "c" || mode === "d") {   // c: 틀린 보기 → d: 틀린 뒤 힌트 다시
  var wrong = Array.prototype.find.call(row.children, function (b) { return !/10월/.test(b.textContent); }); wrong.click();
  if (mode === "d") hb.click();
}
out.res = host.querySelector(".qr-txt").textContent;
out.same = b0 === box(row) + "|" + (hb ? box(hb) : "-");
out.hintEnabled = hb ? !hb.disabled : null;
await sleep(200);
return out;
