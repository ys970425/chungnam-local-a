# 12-25 금산 3판 배달 퍼즐(js/lab/sokoban.js) 판 만들기·검사
# 쓰기: python tools\soko_levels.py check   -> sokoban.js 의 levels 를 모두 풀어 보고(가장 짧은 풀이) 적힌 풀이가 맞는지 확인
#       python tools\soko_levels.py make    -> 무작위 판을 많이 만들어 풀어 보고, 난이도별 5판씩 골라 tools/_peek/soko_out.txt 에 씀
# 판 문자: . 빈칸  # 벽  @ 배달원  a~d 상자  A~D 그 상자의 주문 칸(번호가 같은 칸)
import os, random, re, sys
from collections import deque

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = "LRUD"


def parse(m):
    n = int(round(len(m) ** 0.5))
    boxes, targets = [], []
    for c in "abcd":
        if c in m:
            boxes.append(m.index(c)); targets.append(m.index(c.upper()))
    return n, m.index("@"), tuple(boxes), tuple(targets)


def step(m, n, a, d):
    b = a + d
    if b < 0 or b >= len(m) or m[b] == "#" or abs(a % n - b % n) > 1:
        return None
    return b


def dead(m, n, p, t):
    # 상자가 구석(벽·바깥 두 방향)에 있고 자기 주문 칸이 아니면 다시 못 뺌
    if p == t:
        return False
    def wall(d):
        return step(m, n, p, d) is None
    return (wall(-1) or wall(1)) and (wall(-n) or wall(n))


def solve(m, limit=400000, state=None):
    n, pl, bx, tg = parse(m)
    if state:
        pl, bx = state
    D = [-1, 1, -n, n]
    start = (pl, bx); prev = {start: None}; q = deque([start])
    while q:
        s = q.popleft(); p, b = s
        if b == tg:
            path = []; pushes = 0
            while prev[s]:
                s0, k, pu = prev[s]; path.append(DIRS[k]); pushes += pu; s = s0
            return "".join(reversed(path)), pushes, len(prev)
        for k, d in enumerate(D):
            np_ = step(m, n, p, d)
            if np_ is None:
                continue
            nb = b; pu = 0
            if np_ in b:
                j = b.index(np_); bb = step(m, n, np_, d)
                if bb is None or bb in b or dead(m, n, bb, tg[j]):
                    continue
                nb = b[:j] + (bb,) + b[j + 1:]; pu = 1
            ns = (np_, nb)
            if ns not in prev:
                prev[ns] = (s, k, pu); q.append(ns)
                if len(prev) > limit:
                    return None, 0, len(prev)
    return None, 0, len(prev)


def run(m, sol):
    n, p, b, tg = parse(m); b = list(b); D = {"L": -1, "R": 1, "U": -n, "D": n}
    for ch in sol:
        d = D[ch]; np_ = step(m, n, p, d)
        if np_ is None:
            continue
        if np_ in b:
            j = b.index(np_); bb = step(m, n, np_, d)
            if bb is None or bb in b:
                continue
            b[j] = bb
        p = np_
    return tuple(b) == tg


def deadness(m, n_try=60, seed=1):
    # 막히기 쉬운 정도: 처음 상태에서 상자를 한 번 민 뒤 풀 수 없게 되는 경우가 얼마나 되는지(0~1)
    n, pl, bx, tg = parse(m); D = [-1, 1, -n, n]
    # 배달원이 걸어서 닿는 곳
    seen = {pl}; q = deque([pl])
    while q:
        p = q.popleft()
        for d in D:
            np_ = step(m, n, p, d)
            if np_ is not None and np_ not in seen and np_ not in bx:
                seen.add(np_); q.append(np_)
    tot = bad = 0
    for j, b in enumerate(bx):
        for k, d in enumerate(D):
            src = step(m, n, b, -d); dst = step(m, n, b, d)
            if src is None or src not in seen or dst is None or dst in bx:
                continue
            tot += 1
            nb = list(bx); nb[j] = dst
            s, _, _ = solve(m, 150000, (b, tuple(nb)))
            if not s:
                bad += 1
    return bad / tot if tot else 0


def make_one(rng, n, k, wall):
    cells = [i for i in range(n * n)]
    m = ["#" if rng.random() < wall else "." for _ in cells]
    free = [i for i in cells if m[i] == "."]
    if len(free) < 2 * k + 6:
        return None
    rng.shuffle(free)
    m[free[0]] = "@"
    for j in range(k):
        m[free[1 + j]] = "abcd"[j]; m[free[1 + k + j]] = "ABCD"[j]
    return "".join(m)


def make():
    rng = random.Random(1225)
    plan = [  # (난이도, 칸 수, 상자 수, 벽 비율, 가장 짧은 풀이 길이 범위)
        (0, 6, 2, .22, (14, 24)),
        (1, 6, 3, .2, (20, 34)),
        (2, 7, 3, .24, (28, 50)),
    ]
    out = []
    for lv, n, k, wall, (lo, hi) in plan:
        found = []
        tries = 0
        while len(found) < 40 and tries < 20000:
            tries += 1
            m = make_one(rng, n, k, wall)
            if not m:
                continue
            s, pushes, states = solve(m, 250000)
            if not s or not (lo <= len(s) <= hi) or pushes < k * 3:
                continue
            found.append((m, s, pushes))
        scored = []
        for m, s, pushes in found:
            dz = deadness(m)
            scored.append((len(s) + pushes * 2 + dz * 30, m, s, pushes, dz))
        scored.sort()
        # 쉬운 것부터 어려운 것까지 고르게 5판
        pick = [scored[int(i * (len(scored) - 1) / 4)] for i in range(5)] if len(scored) >= 5 else scored
        out.append("// 난이도 %d: %d칸, 상자 %d개 (시도 %d, 후보 %d)" % (lv, n * n, k, tries, len(scored)))
        for sc, m, s, pushes, dz in pick:
            out.append('      ["%s","%s"],   // 이동 %d · 밀기 %d · 막힘 %.0f%%' % (m, s, len(s), pushes, dz * 100))
    open(os.path.join(R, "tools", "_peek", "soko_out.txt"), "w", encoding="utf-8").write("\n".join(out) + "\n")
    print("\n".join(out))


def check():
    t = open(os.path.join(R, "js", "lab", "sokoban.js"), encoding="utf-8").read()
    L = re.findall(r'\["([.#@a-dA-D]+)","([LRUD]+)"\]', t)
    bad = 0
    for i, (m, s) in enumerate(L):
        ok = run(m, s); best, pushes, _ = solve(m)
        bad += not ok
        print(i + 1, "적힌 풀이", "맞음" if ok else "틀림", "· 적힌 길이", len(s), "· 가장 짧은", len(best) if best else "못 풂", "· 밀기", pushes)
    print("판", len(L), "· 틀림", bad)


if __name__ == "__main__":
    (make if sys.argv[1:2] == ["make"] else check)()
