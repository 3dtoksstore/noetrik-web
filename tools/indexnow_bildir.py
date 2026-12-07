#!/usr/bin/env python3
"""IndexNow: site haritasındaki sayfaları Bing ve IndexNow ortak arama motorlarına bildirir.

Kullanım:
  python3 tools/indexnow_bildir.py            -> yalnız listeler, gönderim yapmaz
  python3 tools/indexnow_bildir.py --gonder   -> canlı anahtar dosyasını doğrulayıp POST gönderir
"""

from __future__ import annotations

import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

DOCS = pathlib.Path(__file__).resolve().parent.parent
ALAN = "noetrik.com"


def anahtar_bul() -> str:
    adaylar = [p for p in DOCS.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem)]
    if len(adaylar) != 1:
        sys.exit(f"HATA: docs kökünde tek bir 32 haneli IndexNow anahtar dosyası olmalı, bulunan: {len(adaylar)}")
    p = adaylar[0]
    icerik = p.read_text(encoding="utf-8").strip()
    if icerik != p.stem:
        sys.exit("HATA: IndexNow anahtar dosyasının içeriği dosya adıyla uyuşmuyor")
    return icerik


def adresler() -> list[str]:
    xml = (DOCS / "sitemap.xml").read_text(encoding="utf-8")
    liste = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml)
    return [u for u in liste if u.startswith(f"https://{ALAN}/")]


def main() -> None:
    gonder = sys.argv[1:] == ["--gonder"]
    if sys.argv[1:] and not gonder:
        sys.exit("Kullanım: python3 tools/indexnow_bildir.py [--gonder]")
    anahtar = anahtar_bul()
    liste = adresler()
    print(f"{len(liste)} URL hazır, anahtar dosyası /{anahtar}.txt")
    for u in liste[:12]:
        print(" ", u)
    if len(liste) > 12:
        print(f"  ... (+{len(liste) - 12} URL)")
    if not gonder:
        print("Deneme modu: gönderilmedi. Canlı bildirim için --gonder ekleyin.")
        return

    key_url = f"https://{ALAN}/{anahtar}.txt"
    try:
        canli = urllib.request.urlopen(key_url, timeout=15).read().decode("utf-8").strip()
    except Exception as exc:
        sys.exit(f"HATA: canlı anahtar dosyası okunamadı ({key_url}): {exc}")
    if canli != anahtar:
        sys.exit("HATA: canlıdaki anahtar dosyası yerel anahtarla uyuşmuyor.")

    govde = json.dumps(
        {
            "host": ALAN,
            "key": anahtar,
            "keyLocation": key_url,
            "urlList": liste,
        }
    ).encode("utf-8")
    istek = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=govde,
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(istek, timeout=30) as y:
            print(f"IndexNow Gönderildi: HTTP {y.status} ({len(liste)} URL)")
    except urllib.error.HTTPError as exc:
        sys.exit(f"HATA: IndexNow HTTP {exc.code} — {exc.read().decode('utf-8', 'replace')[:300]}")


if __name__ == "__main__":
    main()
