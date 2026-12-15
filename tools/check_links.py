# -*- coding: utf-8 -*-
"""
링크가 열리는지 확인합니다. (Supabase 주소는 건너뜀 — 실제 Supabase 요청 0번)

쓰는 법
  python tools/check_links.py                      → data/missions.js, data/regions.js 안의 모든 url 확인
  python tools/check_links.py 파일1 파일2 ...       → 그 파일들 안의 http(s) 주소 확인
결과: docs/shots/v6_links_result.txt (상태 번호, 마지막 주소, 페이지 제목)
  OK   = 200번대로 열리고 제목이 있음
  FAIL = 열리지 않음(번호·까닭 적음) → 게임에서 빼야 함
"""
import os, re, sys, ssl, html, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "shots", "v6_links_result.txt")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 link-check"
URL_RE = re.compile(r"https?://[^\s\"'<>)\]]+")


def urls_in(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    seen, out = set(), []
    for u in URL_RE.findall(text):
        u = u.rstrip(".,;")
        if "supabase" in u or u in seen:
            continue
        seen.add(u)
        out.append(u)
    return out


def decode(raw, ctype):
    m = re.search(r"charset=([\w-]+)", ctype or "", re.I) or re.search(rb"charset=[\"']?([\w-]+)", raw[:3000], re.I)
    enc = m.group(1) if m else "utf-8"
    if isinstance(enc, bytes):
        enc = enc.decode("ascii", "ignore")
    for e in (enc, "utf-8", "cp949"):
        try:
            return raw.decode(e)
        except Exception:
            pass
    return raw.decode("utf-8", "ignore")


def fetch(u, verify=True):
    ctx = ssl.create_default_context()
    if not verify:
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    req = urllib.request.Request(u, headers={"User-Agent": UA, "Accept-Language": "ko,en;q=0.5"})
    with urllib.request.urlopen(req, timeout=20, context=ctx) as r:
        raw = r.read(400000)
        return r.status, r.geturl(), decode(raw, r.headers.get("Content-Type"))


def pairs_in(path):
    """후보 .txt 는 한 줄에 '주소 | 키워드' 를 쓸 수 있음 → 본문에 키워드가 있어야 OK"""
    if not path.endswith(".txt"):
        return [(u, "") for u in urls_in(path)]
    out = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            m = URL_RE.search(line)
            if not m or "supabase" in line:
                continue
            kw = line.split("|", 1)[1].strip() if "|" in line else ""
            out.append((m.group(0).rstrip(".,;"), kw))
    return out


def check(u, kw=""):
    note = ""
    try:
        try:
            st, final, body = fetch(u)
        except urllib.error.URLError as e:
            if isinstance(getattr(e, "reason", None), ssl.SSLError):
                st, final, body = fetch(u, verify=False)
                note = " (인증서 확인 실패, 내용은 열림)"
            else:
                raise
    except urllib.error.HTTPError as e:
        return "FAIL", "HTTP %s" % e.code, u, ""
    except Exception as e:
        return "FAIL", type(e).__name__ + ": " + str(e)[:80], u, ""
    m = re.search(r"<title[^>]*>(.*?)</title>", body, re.I | re.S)
    title = html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""
    ok = 200 <= st < 300 and len(body) > 500
    # 오류 안내 페이지를 200으로 돌려주는 누리집 거르기
    if re.search(r"(페이지를 찾을 수 없|존재하지 않는|잘못된 (접근|경로)|에러 페이지|오류 페이지|Error 404|Not Found)", title + body[:3000]):
        ok = False
        note += " (오류 안내 페이지)"
    if kw:
        text = re.sub(r"<[^>]+>", " ", body)
        if kw not in text:
            ok = False
            note += " (본문에 '%s' 없음)" % kw
        else:
            note += " (본문에 '%s' 있음)" % kw
    return ("OK" if ok else "FAIL"), "HTTP %s%s" % (st, note), final, title


def main():
    files = sys.argv[1:] or [os.path.join(ROOT, "data", "missions.js"), os.path.join(ROOT, "data", "regions.js"), os.path.join(ROOT, "data", "regions_draft.js")]
    lines, bad = [], 0
    for f in files:
        lines.append("## " + os.path.relpath(f, ROOT))
        for u, kw in pairs_in(f):
            res, st, final, title = check(u, kw)
            if res != "OK":
                bad += 1
            lines.append("%s\t%s\t%s\n\t제목: %s%s" % (res, st, u, title[:90], "\n\t마지막 주소: " + final if final != u else ""))
    lines.append("\n실패 %d개" % bad)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fo:
        fo.write("\n".join(lines) + "\n")
    print("saved", OUT, "fail", bad)


if __name__ == "__main__":
    main()
