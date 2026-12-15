# -*- coding: utf-8 -*-
# 백업 zip 안의 파일 목록 보기·꺼내기(읽기 전용). 꺼낸 파일은 tools/_from_zip/ 아래
# 사용: python tools/zip_peek.py 백업.zip list 낱말
#       python tools/zip_peek.py 백업.zip get 경로1 경로2 ...
import os, sys, zipfile
HERE = os.path.dirname(os.path.abspath(__file__))
zp = sys.argv[1]
if not os.path.isabs(zp):
    zp = os.path.join(r"C:\projects\backups", zp)
z = zipfile.ZipFile(zp)
if sys.argv[2] == "list":
    key = sys.argv[3] if len(sys.argv) > 3 else ""
    for n in z.namelist():
        if key in n:
            print(n, z.getinfo(n).file_size)
else:
    out = os.path.join(HERE, "_from_zip")
    for n in sys.argv[3:]:
        dst = os.path.join(out, n.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, "wb").write(z.read(n))
        print("got", dst)
