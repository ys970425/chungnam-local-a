# -*- coding: utf-8 -*-
"""파일 줄 끝을 CRLF 로 맞춤(data/i18n_en.js 처럼 원래 CRLF 인 파일). 사용: python tools/crlf.py 파일 [파일 ...]"""
import sys
for p in sys.argv[1:]:
    b = open(p, "rb").read()
    t = b.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
    open(p, "wb").write(t)
    print(p, "CRLF 줄", t.count(b"\r\n"), "· 바뀜" if t != b else "· 그대로")
