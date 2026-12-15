# 옛 태극기 자료(js/mission/oldflags.js) 만들기: tools/oldflag_measure.py 가 잰 값 + 공식 페이지에서 확인한 이름·때·보관 기관
import json
H = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno='
d = json.load(open('tools/_peek/oldflag.json'))
B = 'b'; N = 'k'
# kinds: 왼쪽 위·오른쪽 위·왼쪽 아래·오른쪽 아래, bar=막대 두께/묶음 폭, cut=끊긴 틈/막대 길이, eumOk·gwaeOk=채점에서 맞다고 볼 색
M = {
'denny': dict(name='데니 태극기', when='1890년 이전에 만들어진 것으로 보여요', keep='국립중앙박물관', url=H+'1121121400000', photo='assets/img/places/cheonan_denny.jpg', photoBy='국립중앙박물관',
  kinds=['gam','geon','gon','ri'], bar=.215, cut=.17, cloth='#E9E4D6', redC='#C8201E', eum='#1C6E9E', gwae='#1F6C9C', eumOk=B, gwaeOk=B, tip='태극이 소용돌이처럼 말려 있고, 괘도 파란색이에요.'),
'kimgu': dict(name='김구 서명문 태극기', when='1941년에 만들어졌어요', keep='독립기념관', url=H+'4413403880000',
  kinds=['gam','geon','gon','ri'], bar=.295, cut=.04, cloth='#E9E7EA', redC='#A8141E', eum='#17358A', gwae='#141C18', eumOk=B, gwaeOk=N, note='글씨는 빼고 그렸어요', tip='태극의 왼쪽이 파랑, 오른쪽이 빨강이에요.'),
'bulwonbok': dict(name='불원복 태극기', when='1907년에 만들어졌어요', keep='독립기념관', url=H+'4413403940000',
  kinds=['ri','geon','gon','gam'], bar=.215, cut=.12, cloth='#F1EAE0', redC='#CE6B4A', eum='#161412', gwae='#16181C', eumOk=N, gwaeOk=N, letters='復 遠 不', note='붉은 글자는 안 그려도 돼요', tip='태극의 아래쪽이 검은색이에요. 네 괘의 자리도 잘 봐요.'),
'uijeongwon': dict(name='대한민국 임시의정원 태극기', when='일제 강점기에 만들어졌어요', keep='대한민국역사박물관', url=H+'4413403950000',
  kinds=['geon','ri','gam','gon'], bar=.24, cut=.17, cloth='#B5AA99', redC='#A5161C', eum='#85606E', gwae='#111815', eumOk=B, gwaeOk=N, tip='태극의 오른쪽이 빨강이에요. 왼쪽 보랏빛은 파랑으로 칠해요.'),
'waldorf': dict(name='뉴욕 월도프 아스토리아 호텔 게양 태극기', when='1930년대에 만들어졌어요', keep='국회기록원', url=H+'4411103810000',
  kinds=['geon','ri','gam','gon'], bar=.31, cut=.035, cloth='#EDE6E2', redC='#A93A3C', eum='#2C4A56', gwae='#223F49', eumOk='bk', gwaeOk='bk', tip='태극이 소용돌이처럼 말려 있어요. 괘는 파랑이나 검정으로 그려요.'),
'namsangrak': dict(name='남상락 자수 태극기', when='1919년에 만들어졌어요', keep='독립기념관', url=H+'4413403860000',
  kinds=['geon','ri','gam','gon'], bar=.27, cut=.08, cloth='#F0EFE8', redC='#CF5522', eum='#A98BC0', gwae='#241C2E', eumOk=B, gwaeOk=N, tip='천에 실로 수놓은 태극기예요. 보랏빛은 파랑으로 칠해요.'),
'kwangbok': dict(name='한국광복군 서명문 태극기', when='1945년에 만들어졌어요', keep='독립기념관', url=H+'4413403890000',
  kinds=['geon','ri','gam','gon'], bar=.15, cut=.1, cloth='#EFEDE6', redC='#8E0F24', eum='#0E1A30', gwae='#15151A', eumOk='kb', gwaeOk=N, note='글씨는 빼고 그렸어요', tip='괘의 막대가 가늘어요. 태극의 어두운 색은 검정으로 칠해요.')}
L = []
for k, m in M.items():
    q = dict(m); q.update(d[k]); L.append('    ' + k + ': ' + json.dumps(q, ensure_ascii=False))
js = r'''/* =========================================================
   옛 태극기 7종 — 천안 3판(옛 태극기 따라 그리기)·사실 카드·퀴즈가 함께 씀 (tools/oldflag_write.py 가 만든 파일)
   - 이름·때·보관 기관: 국가유산포털 항목 페이지(url)에 적힌 대로. 자세한 표는 docs/보고서.md 10차 [5]
   - 모양: 공식 사진에서 tools/oldflag_measure.py 로 잰 값(red = 태극의 빨강 쪽 테두리, g = 괘 자리·기울기·크기). 코드로 새로 그림
       asp 가로÷세로, c 태극 가운데(깃면 비율), d 태극 지름÷세로, g [x, y, 각도, 폭, 길이](폭·길이 ÷ 세로), 왼쪽 위·오른쪽 위·왼쪽 아래·오른쪽 아래
   - 실제 사진(photo)은 공공누리 제1유형이 그 페이지에 적힌 것만
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var F = {
''' + ',\n'.join(L) + r'''
  };
  K.OLD_FLAGS = F;

  /* 빨강 쪽 테두리를 부드러운 선으로(단위: 태극 반지름) */
  function redPath(ctx, p, R) {
    var n = p.length;
    function mid(i) { var a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2 * R, (a[1] + b[1]) / 2 * R]; }
    var m = mid(n - 1);
    ctx.beginPath(); ctx.moveTo(m[0], m[1]);
    for (var i = 0; i < n; i++) { m = mid(i); ctx.quadraticCurveTo(p[i][0] * R, p[i][1] * R, m[0], m[1]); }
    ctx.closePath();
  }
  /* 괘 막대 하나하나를 fn(x, y, w, h) 로(괘 가운데·기울기로 옮긴 좌표) */
  function bars(ctx, f, i, x0, y0, W, H, fn) {
    var g = f.g[i], w = g[3] * H, len = g[4] * H, t = w * f.bar, gap = (w - t * 3) / 2, cut = len * f.cut;
    ctx.save(); ctx.translate(x0 + g[0] * W, y0 + g[1] * H); ctx.rotate(g[2] * Math.PI / 180);
    K.GWAE[f.kinds[i]].forEach(function (solid, k) {
      var x = -w / 2 + k * (t + gap);
      if (solid) fn(x, -len / 2, t, len);
      else { fn(x, -len / 2, t, (len - cut) / 2); fn(x, cut / 2, t, (len - cut) / 2); }
    });
    ctx.restore();
  }
  /* o.cloth=false 천 없이, o.line=색 테두리 선만(밑그림), o.red·o.eum·o.gwae 색 바꾸기, o.letters=false 글자 빼기 */
  K.drawOldFlag = function (ctx, id, x0, y0, W, o) {
    var f = F[id], H = W / f.asp, R = f.d * H / 2;
    o = o || {};
    ctx.save();
    if (o.cloth !== false) { ctx.fillStyle = f.cloth; ctx.fillRect(x0, y0, W, H); }
    if (o.line) { ctx.strokeStyle = o.line; ctx.lineWidth = Math.max(1.2, H * 0.006); }
    ctx.save(); ctx.translate(x0 + f.c[0] * W, y0 + f.c[1] * H);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    if (o.line) { ctx.stroke(); ctx.clip(); redPath(ctx, f.red, R); ctx.stroke(); }
    else { ctx.fillStyle = o.eum || f.eum; ctx.fill(); ctx.clip(); redPath(ctx, f.red, R); ctx.fillStyle = o.red || f.redC; ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = o.gwae || f.gwae;
    for (var i = 0; i < 4; i++) bars(ctx, f, i, x0, y0, W, H, function (x, y, w, h) { if (o.line) ctx.strokeRect(x, y, w, h); else ctx.fillRect(x, y, w, h); });
    if (f.letters && o.letters !== false && !o.line) {
      ctx.fillStyle = "#B23A2E"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "700 " + Math.round(H * 0.12) + "px Batang, serif";
      ctx.fillText(f.letters, x0 + W * 0.49, y0 + H * 0.125);
    }
    ctx.restore();
    return H;
  };
  /* 깃발 그림 한 장(사실 카드·퀴즈). 글자는 빼고 그림(문제 속에 답이 보이지 않게) */
  K.oldFlagCanvas = function (id, w, o) {
    var f = F[id], c = document.createElement("canvas");
    if (!f) return c;
    c.width = w * 2; c.height = Math.round(w * 2 / f.asp); c.className = "old-flag";
    c.setAttribute("role", "img"); c.setAttribute("aria-label", "옛 태극기 그림");
    K.drawOldFlag(c.getContext("2d"), id, 0, 0, w * 2, o || { letters: false });
    return c;
  };
})();
'''
open('js/mission/oldflags.js', 'w', encoding='utf-8', newline='\n').write(js)
print('OK', len(js))
