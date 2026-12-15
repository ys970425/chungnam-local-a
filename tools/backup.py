# -*- coding: utf-8 -*-
"""
작업 폴더 전체를 zip으로 백업 (vendor, backups 폴더는 뺌)

사용: python tools/backup.py [파일이름.zip]
결과: C:\\projects\\backups\\파일이름.zip (기본 A_20261208_before3.zip)
"""
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
OUT_DIR = r"C:\projects\backups"
OUT = os.path.join(OUT_DIR, sys.argv[1] if len(sys.argv) > 1 else "A_20261208_before3.zip")

SKIP_DIRS = {"vendor", "backups"}


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    n = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for base, dirs, files in os.walk(ROOT):
            rel_base = os.path.relpath(base, ROOT)
            top = rel_base.split(os.sep)[0] if rel_base != "." else ""
            if top in SKIP_DIRS:
                dirs[:] = []
                continue
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for f in files:
                full = os.path.join(base, f)
                arc = os.path.relpath(full, ROOT)
                z.write(full, arc)
                n += 1
    size = os.path.getsize(OUT)
    print("OK", OUT, n, "files", size, "bytes", "(%.1fMB)" % (size / 1024 / 1024))


if __name__ == "__main__":
    main()
