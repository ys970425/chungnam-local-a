# 강제 진행 확인 메시지에 forceRun 표시를 넣고, tests.html 이 그것으로 구분하게(한 번 쓰는 도구)
import io, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(root, "js", "mission", "engine.js")
s = io.open(p, encoding="utf-8").read()
a = "forced: state.forced, saveTried: state.saveTried,"
assert s.count(a) == 1
s = s.replace(a, "forced: state.forced, saveTried: state.saveTried, forceRun: /force=1/.test(location.hash),")
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
p = os.path.join(root, "tests.html")
s = io.open(p, encoding="utf-8").read()
a = '/force=1/.test(String(e.source && e.source.location && e.source.location.hash))'
assert s.count(a) == 1
s = s.replace(a, "d.forceRun")
io.open(p, "w", encoding="utf-8", newline="").write(s)
print("ok")
