/* 6차 7·8단계: data/regions_draft.js 를 읽어 docs/지역기획/<시군>.md 와 <시군>_GPT.md 를 만듭니다.
   쓰는 법: node tools/make_region_docs.js
   (자료는 regions_draft.js 하나만 고치고, 문서는 이 도구로 다시 만듭니다) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "지역기획");
fs.mkdirSync(OUT, { recursive: true });

const win = { REGIONS: [], MISSIONS: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "regions_draft.js"), "utf8"), { window: win });
const D = win.REGIONS_DRAFT;

const TPL = {
  jump: "점프(아산 1판 틀) — 구름 발판을 밟고 위로", maze: "미로(아산 2판 틀) — 모으고 출구로, 쫓아오는 동물 피하기",
  inkshoot: "글자 뿌리기(예산 3판 틀) — 낱말 글자만 맞히기", stack: "블록 쌓기(홍성 2판 틀)", runner: "가로 달리기(홍성 3판 틀)",
  seashoot: "바다 지키기(홍성 1판 틀)", orchard: "위에서 본 밭 모으기(예산 1판 틀)", rhythm: "4줄 리듬(천안 2판 틀)",
  stairs: "계단 오르기(예산 2판 틀)"
};
const BGNOTE = {
  jump: "세로 그림, 위아래가 이어지게(타일)", maze: "바닥 무늬 한 장(정사각, 사방이 이어지게)", inkshoot: "세로 그림 한 장(밤 장면)",
  stack: "세로 그림 한 장(가운데가 비어 블록 쌓는 자리)", runner: "가로 그림, 좌우가 이어지게(아래 22%는 땅 띠)",
  seashoot: "세로 그림, 위아래가 이어지게(바다)", orchard: "위에서 내려다본 밭 한 장(가로 4:3)", rhythm: "가로 장면 한 장(가게·무대 안)",
  stairs: "세로 그림, 위아래가 이어지게"
};

function lines(arr) { return arr.join("\n") + "\n"; }

Object.keys(D).forEach(function (id) {
  const d = D[id], L = [];
  L.push("# " + d.name + " 기획 초안 (6차)", "",
    "> 이 문서는 `node tools/make_region_docs.js` 로 data/regions_draft.js 에서 만들었습니다. 고칠 때는 regions_draft.js 를 고치고 다시 만드세요.", "",
    "- 지역 ID: `" + id + "` — 지도에서는 잠겨 있음. 미리보기: `index.html?preview=1` 또는 관리자 켬",
    "- **이야기 제목: " + d.storyTitle + "**", "- 인트로: " + d.intro, "",
    "## 소재와 출처", "| 소재 | 아이에게 쓸 사실(한 줄) | 출처(공식 누리집) | 확인 |", "|---|---|---|---|");
  d.topics.forEach(function (t) {
    L.push("| " + t.title + " | " + t.fact + " | " + t.src.map(function (s) { return "[" + s.label + "](" + s.url + ")"; }).join("<br>") + " | " + t.check + " |");
  });
  L.push("", "- 확인 방법: `python tools/check_links.py tools/link_candidates_regions.txt` — 주소가 열리고 본문에 핵심 낱말이 있는지(결과 docs/shots/v6_links_regions.txt). 국가유산포털은 본문을 나중에 불러와서 **제목만** 확인됩니다.",
    "", "## 미확인·뺀 것(게임에 쓰지 않음)");
  d.unconfirmed.forEach(function (u) { L.push("- 미확인/제외: " + u); });
  L.push("", "## 3판 게임 계획(기존 틀 재사용, 지금은 회색 상자)", "| 판 | 이름 | 틀 | 방법 |", "|---|---|---|---|");
  d.rounds.forEach(function (r, i) { L.push("| " + (i + 1) + " | " + r.title + " | " + TPL[r.template] + " | " + r.howto + " |"); });
  L.push("", "- 난이도: 틀의 규칙 그대로(처음 10초 쉬움 → 점점 빨라짐, 3판은 45초에 처음의 2배 이상). tests.html 에서 확인.",
    "", "## 사실 카드 3장");
  d.rounds.forEach(function (r, i) { L.push((i + 1) + ". " + r.fact); });
  L.push("", "## 4지선다 퀴즈 3개(첫 보기가 정답, 화면에서는 섞임)");
  d.rounds.forEach(function (r, i) {
    L.push((i + 1) + ". " + r.quiz.q, "   - 보기: **" + r.quiz.choices[0] + "** / " + r.quiz.choices.slice(1).join(" / "), "   - 풀이: " + r.quiz.explain);
  });
  L.push("", "## 더 알아보기 링크 후보(장소 카드)");
  d.more.forEach(function (m) { L.push("- **" + m.title + "** — " + m.text + " → [" + m.src + "](" + m.url + ")"); });
  fs.writeFileSync(path.join(OUT, d.name + ".md"), lines(L));

  /* ---------- GPT 그림 주문서 ---------- */
  const G = [];
  const items = [];
  d.rounds.forEach(function (r) {
    Object.keys(r.grayNames || {}).forEach(function (k) {
      const v = r.grayNames[k];
      if (/^bg_/.test(k) || /^tex_/.test(k)) return;
      if (/^(ink_drop|ink_splat|lantern|hero_)/.test(v)) return;   // 이미 있는 그림·토끼는 다시 그리지 않음
      if (items.indexOf(v) < 0) items.push(v);
    });
  });
  G.push("# " + d.name + " GPT 그림 주문서 (6차 초안)", "",
    "> 아래 그림이 오면 assets/inbox 에 넣고, 4지역 때처럼 잘라 manifest 에 등록한 뒤 regions_draft.js 의 회색 상자를 바꿉니다.",
    "> **한 번에 10장 이하.** 이 지역은 아래 1묶음(" + (5 + 0) + "장)입니다.", "",
    "## 모든 그림 공통 규칙(앞의 4지역과 같음)",
    "- 따뜻한 레트로 픽셀 아트, 4지역 그림과 같은 색감·두께.",
    "- **글자·숫자·간판 글씨 없음.** (말풍선, 현판 글씨도 그리지 않기)",
    "- **사람은 그리지 않고, 사람 자리는 모두 토끼 주인공**(빨간 스카프, 갈색 조끼)으로.",
    "- 시트: 칸을 고르게 나누고 **한 칸에 물건 하나**, 칸끼리 겹치지 않게, 배경은 단색(투명으로 지울 수 있게), 그림자 바닥 없음.",
    "- 종교 시설·무덤·전쟁 장면은 그리지 않기.", "",
    "## 1묶음");
  const bgs = d.rounds.map(function (r, i) {
    const k = Object.keys(r.grayNames || {}).filter(function (x) { return /^(bg_|tex_)/.test(x); })[0];
    return { n: i + 1, name: k ? r.grayNames[k] : "bg_" + id + "_" + (i + 1), note: BGNOTE[r.template], title: r.title };
  });
  G.push("1. **gate_" + id + "** — " + d.name + " 마을 입구 장면(가로 16:9). " + d.topics.map(function (t) { return t.title.replace(/\(.*\)/, ""); }).join("·") + " 분위기를 한 장에. 글자 없음.");
  bgs.forEach(function (b, i) { G.push((i + 2) + ". **" + b.name + "** — " + b.n + "판 '" + b.title + "' 배경. " + b.note + "."); });
  G.push("5. **" + id + " 물건 시트** — 한 칸에 하나: " + items.map(function (x) { return "`" + x + "`"; }).join(", ") + ".");
  G.push("", "## 맵·카드용(2묶음, 필요할 때)",
    "6. **mini_" + id + "** — 지도 위 작은 섬 그림(다른 4지역 mini 와 같은 크기·각도).",
    "7. **flag_" + id + "** — 지도 깃발 핀(다른 4지역과 같은 모양, 색만 다르게).",
    "", "## 그림을 받은 뒤 할 일(사람/다음 작업)",
    "- tools/sort_inbox_v6.py 방식으로 이름 붙이기 → build_manifest_v6.py → regions_draft.js 의 grayNames 를 실제 그림 ID 로 바꾸고 draft 를 끄기(그때 active:true).");
  fs.writeFileSync(path.join(OUT, d.name + "_GPT.md"), lines(G));
  console.log("wrote", d.name);
});
