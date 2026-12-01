"""IndexNow bildirimi: değişen adresleri Bing (ve IndexNow'a katılan diğer arama motorları) anında öğrenir.

Kullanım:
  python tools/indexnow.py https://www.alika.tr/alika-nedir/ ...   # verilen adresler
  python tools/indexnow.py --since 2026-12-01                     # canlı site haritasında lastmod >= tarih
  python tools/indexnow.py --recent 2                             # canlı site haritasında son 2 günde değişenler

Önce canlı anahtar dosyası (https://www.alika.tr/<key>.txt) doğrulanır; yoksa bildirim gönderilmez.
Yalnız www.alika.tr adresleri gönderilir. Yayın işinde (pages.yml) yayından sonra --recent 2 ile çalışır;
lastmod'u olmayan sayfalar orada bildirilmez, gerekirse adresleriyle elle gönderilir.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOST = "www.alika.tr"
BASE_URL = f"https://{HOST}"
ENDPOINT = "https://api.indexnow.org/indexnow"
USER_AGENT = "alika-site-indexnow/1.0"


def key() -> str:
    return json.loads((ROOT / "src" / "data" / "indexnow.json").read_text(encoding="utf-8"))["key"]


def fetch(url: str) -> bytes:
    request = urllib.request.Request(f"{url}?v={int(time.time())}", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def sitemap_urls(since: dt.date) -> list[str]:
    namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    root = ET.fromstring(fetch(f"{BASE_URL}/sitemap.xml"))
    urls = []
    for entry in root.findall("s:url", namespace):
        loc = entry.findtext("s:loc", default="", namespaces=namespace).strip()
        lastmod = entry.findtext("s:lastmod", default="", namespaces=namespace).strip()
        if loc and lastmod and dt.date.fromisoformat(lastmod[:10]) >= since:
            urls.append(loc)
    return urls


def submit(urls: list[str]) -> int:
    urls = list(dict.fromkeys(url for url in urls if url.startswith(f"{BASE_URL}/")))
    if not urls:
        print("IndexNow: bildirilecek adres yok.")
        return 0
    k = key()
    key_location = f"{BASE_URL}/{k}.txt"
    try:
        live = fetch(key_location).decode("utf-8").strip()
    except (urllib.error.URLError, TimeoutError) as error:
        print(f"IndexNow: anahtar dosyası okunamadı ({key_location}): {error}")
        return 1
    if live != k:
        print(f"IndexNow: canlı anahtar dosyası beklenen anahtarı içermiyor: {key_location}")
        return 1
    body = json.dumps({"host": HOST, "key": k, "keyLocation": key_location, "urlList": urls}).encode("utf-8")
    request = urllib.request.Request(
        ENDPOINT,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": USER_AGENT},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            status = response.status
    except urllib.error.HTTPError as error:
        status = error.code
    except (urllib.error.URLError, TimeoutError) as error:
        print(f"IndexNow: istek gönderilemedi: {error}")
        return 1
    # 200 alındı, 202 alındı ve anahtar doğrulaması bekliyor; diğerleri hata.
    print(f"IndexNow: {len(urls)} adres gönderildi, yanıt {status}.")
    for url in urls:
        print(f"  {url}")
    return 0 if status in (200, 202) else 1


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("urls", nargs="*", help="Bildirilecek tam adresler")
    parser.add_argument("--since", type=dt.date.fromisoformat, help="Canlı site haritasında lastmod bu tarih ve sonrası")
    parser.add_argument("--recent", type=int, help="Canlı site haritasında son N günde değişenler")
    args = parser.parse_args()
    urls = list(args.urls)
    since = args.since
    if args.recent is not None:
        since = dt.datetime.now(dt.timezone.utc).date() - dt.timedelta(days=args.recent)
    if since is not None:
        urls.extend(sitemap_urls(since))
    if not urls and since is None:
        parser.error("adres, --since ya da --recent verin")
    return submit(urls)


if __name__ == "__main__":
    sys.exit(main())
