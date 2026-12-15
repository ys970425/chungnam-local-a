# settings.js / store.js: 주소 검사 정규식이 "#" 바로 앞도 끝으로 보게 고침(한 번 쓰는 도구)
import io, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for rel, a, b in (("js/settings.js", "/[?&#]demo=1(?:&|$)/", "/[?&#]demo=1(?:[&#]|$)/"),
                  ("js/store.js", "/[?&#]test=1(?:&|$)/", "/[?&#]test=1(?:[&#]|$)/")):
    p = os.path.join(root, rel)
    s = io.open(p, encoding="utf-8").read()
    assert s.count(a) == 1, rel
    io.open(p, "w", encoding="utf-8", newline="\n").write(s.replace(a, b))
print("ok")
