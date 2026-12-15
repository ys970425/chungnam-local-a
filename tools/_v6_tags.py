# game.html·tests.html·admin.html 에 js/settings.js 를 store.js 뒤에 넣음(한 번 쓰는 도구)
import io, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for name, anchor in (("game.html", '<script src="js/store.js"></script>'), ("tests.html", '<script src="js/store.js"></script>'), ("admin.html", '<script src="js/config.js"></script>')):
    p = os.path.join(root, name)
    s = io.open(p, encoding="utf-8").read()
    if "js/settings.js" in s:
        print(name, "already"); continue
    assert s.count(anchor) == 1, name
    i = s.index(anchor) + len(anchor)
    line_start = s.rfind("\n", 0, s.index(anchor)) + 1
    indent = s[line_start:s.index(anchor)]
    add = "\n" + indent + '<script src="js/settings.js"></script>'
    if name == "admin.html":
        add = "\n" + indent + '<script src="js/store.js"></script>' + add
    s = s[:i] + add + s[i:]
    io.open(p, "w", encoding="utf-8", newline="").write(s)
    print(name, "added")
