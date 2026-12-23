from __future__ import annotations

import hashlib
import html
import json
import re
import shutil
import subprocess
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
LANGS = ("tr", "en", "de", "es", "fr", "pt", "ru", "ja", "ko")
# Eski alt sayfalar yeni ana sayfanın bölümlerine yönlenir (tools/build.py ile aynı tablo).
REDIRECT_ANCHORS = {
    "how-it-works": "nasil",
    "ecosystem": "platformlar",
    "features": "ozellikler",
    "age-groups": "yas",
    "updates": "platformlar",
    "roadmap": "plan",
    "downloads": "platformlar",
    "contact": "iletisim",
}
MICROSOFT_STORE_ID = "9N3P9F5ZKR5S"
STORE_OFFER_MARKERS = {
    "tr": ('"price":"80.00"', '"priceCurrency":"TRY"'),
    "ja": ('"price":"230"', '"priceCurrency":"JPY"'),
    "ko": ('"price":"2500"', '"priceCurrency":"KRW"'),
}
PLAY_STORE_PACKAGE = "com.alika.parental"
# Sitede barındırılan kanal videoları (bunlar sitede oynar; kanaldan silinen video buradan da çıkar).
# "Nasıl kullanılır" videoları ise YouTube'dadır ve tıklanınca yüklenir (aşağıda denetlenir).
SITE_VIDEOS = (
    "windows-ilk-kurulum",
    "android-ilk-kurulum",
    "ilk-gun-ayarlari",
    "windows-ebeveyn-paneli",
    "android-ebeveyn-paneli",
    "ev-agi",
    "alika-reklam",
    "alika-reklam-dikey",
    "ekran-suresinden-fazlasi",
    "icerik-ekleme",
    "lgs-denemesi",
    "lgs-denemesi-dikey",
    "15-yas-sosyal-medya",
    "15-yas-bosalan-saatler",
)
GUIDE_SLUGS = (
    "windows-cocuk-ekran-suresi-nasil-yonetilir",
    "windows-11-cocuk-ekran-suresi",
    "soru-cozerek-ekran-suresi-kazanma",
    "bulutsuz-ebeveyn-kontrolu",
    "ailece-ekran-suresi-plani",
    "android-cocuk-ekran-suresi",
    "ara-tatil-ekran-suresi-plani",
    "15-yas-alti-sosyal-medya-duzenlemesi",
    "cocuga-ilk-telefon",
    "cocuga-tablet-telefon-hediye",
    "kardesler-bilgisayar-sirasi",
    "yariyil-tatili-ekran-suresi",
    "family-link-alika-farki",
    "evde-lgs-denemesi",
    "evde-deneme-sinavi",
    "lgs-hazirlik-evde-calisma-duzeni",
)
SCHOOL_KIT_PDF = "aile-ekran-plani-veli-notu.pdf"
ARA_TATIL_KIT_PDF = "ara-tatil-ekran-plani-veli-notu.pdf"
# Sosyal medya hesapları (ana sayfa altlığı, sabit sayfaların altlığı, ana sayfa JSON-LD sameAs).
SOCIAL_IDS = ("instagram", "facebook", "x", "youtube", "linkedin")
# Tek izinli analiz kaynağı: Cloudflare Web Analytics'in çerezsiz JS işaretçisi (tools/inject-analytics.mjs).
# Belirteç src/data/analytics.json içinde; boşsa hiçbir sayfada işaretçi olmamalı.
CLOUDFLARE_BEACON_HOST = "static.cloudflareinsights.com"
PRIVACY_PAGES = ("privacy.html", "privacy/index.html", "privacy-policy.html", "gizlilik/index.html", "ja/privacy/index.html")


class LinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[tuple[str, str]] = []
        self.lang = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "html":
            self.lang = values.get("lang") or ""
        for attr in ("href", "src"):
            value = values.get(attr)
            if value:
                self.links.append((attr, value))


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def analytics_token() -> str:
    config = json.loads((ROOT / "src" / "data" / "analytics.json").read_text(encoding="utf-8"))
    return str(config.get("cloudflareWebAnalyticsToken") or "").strip()


def beacon_tag(token: str) -> str:
    """tools/inject-analytics.mjs'in </body> öncesine yazdığı etiketin tam hâli."""
    return (
        '<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" '
        f"data-cf-beacon='{{\"token\": \"{token}\"}}'></script><!-- End Cloudflare Web Analytics -->\n"
    )


def published_bytes(target: Path, token: str) -> bytes:
    """Yayımlanan yasal kopya; işaretçi etiketi çıkarılınca kaynakla bayt bayt aynı olmalı."""
    data = target.read_bytes()
    return data.replace(beacon_tag(token).encode("utf-8"), b"", 1) if token else data


def check_analytics(errors: list[str], token: str) -> str:
    """Analiz çiti: dış kaynaklı betik yalnız Cloudflare işaretçisi olabilir. Belirteç boşsa hiçbir sayfada
    işaretçi yok; doluysa yönlendirme dışındaki her sayfada </body> öncesinde tam bir işaretçi var ve
    gizlilik sayfaları Cloudflare Web Analytics'i anlatıyor."""
    if token and not re.fullmatch(r"[A-Za-z0-9_-]{8,128}", token):
        errors.append("analytics.json: Cloudflare Web Analytics token has an unexpected format")
        return "invalid token"
    tag = beacon_tag(token) if token else ""
    tagged = redirects = 0
    for page in sorted(DIST.rglob("*.html")):
        text = page.read_text(encoding="utf-8")
        rel = page.relative_to(DIST).as_posix()
        for src in re.findall(r"""<script\b[^>]*?\bsrc=["']([^"']+)["']""", text, re.I):
            host = urlparse(f"https:{src}" if src.startswith("//") else src).hostname
            if host and host != CLOUDFLARE_BEACON_HOST:
                errors.append(f"Third-party script from {host} in {rel}")
        markers = text.count("cloudflareinsights") + text.count("data-cf-beacon")
        redirect = 'http-equiv="refresh"' in text
        if not token or redirect:
            redirects += redirect
            if markers:
                reason = "redirect page" if token else "token is empty"
                errors.append(f"Cloudflare Web Analytics beacon must not be on {rel} ({reason})")
            continue
        if text.count(tag) != 1 or markers != 2:
            errors.append(f"Expected exactly one Cloudflare Web Analytics beacon: {rel}")
        elif text.count("</body>") != 1 or text.index(tag) + len(tag) != text.index("</body>"):
            errors.append(f"Cloudflare Web Analytics beacon must sit right before </body>: {rel}")
        else:
            tagged += 1
    if not token:
        return "Cloudflare Web Analytics off (empty token, no beacon on any page)"
    for rel in PRIVACY_PAGES:
        page = DIST / rel
        if not page.exists() or "Cloudflare Web Analytics" not in page.read_text(encoding="utf-8"):
            errors.append(f"Privacy page must mention Cloudflare Web Analytics: {rel}")
    return f"Cloudflare Web Analytics beacon on {tagged} pages, none on {redirects} redirect pages"


def check_social(errors: list[str], home_bundle_text: str) -> int:
    """Sosyal hesaplar: ana sayfa altlığı (React paketi), ana sayfa sameAs ve sabit sayfaların altlığı."""
    profiles = json.loads((ROOT / "src" / "data" / "social.json").read_text(encoding="utf-8")).get("profiles") or []
    if tuple(profile.get("id") for profile in profiles) != SOCIAL_IDS:
        errors.append(f"social.json profiles differ from {SOCIAL_IDS}")
        return 0
    urls = [profile["url"] for profile in profiles]
    for url in urls:
        # Profil bağlantıları mağaza kampanyası taşımaz.
        if urlparse(url).scheme != "https" or "cid=" in url or "utm_" in url:
            errors.append(f"Social profile URL must be a plain https link: {url}")
        if url not in home_bundle_text:
            errors.append(f"Home footer social link is missing from the bundle: {url}")
    for lang in LANGS:
        home = (DIST if lang == "tr" else DIST / lang) / "index.html"
        if not home.exists():
            continue
        match = re.search(r'<script type="application/ld\+json">(.*?)</script>', home.read_text(encoding="utf-8"), re.S)
        if not match or json.loads(match.group(1)).get("sameAs") != urls:
            errors.append(f"Home schema sameAs must list the social profiles: {home}")
    footer_pages = 0
    for page in sorted(DIST.rglob("*.html")):
        text = page.read_text(encoding="utf-8")
        if '<footer class="site-footer">' not in text:
            continue
        footer_pages += 1
        footer_html = text[text.index('<footer class="site-footer">'):]
        for url in urls:
            link = f'<a href="{html.escape(url)}" target="_blank" rel="me noopener" aria-label="'
            if footer_html.count(link) != 1 or f'{link}"' in footer_html:
                errors.append(f"Footer social link is missing, repeated or unnamed ({url}): {page.relative_to(DIST).as_posix()}")
    if footer_pages < 20:
        errors.append(f"Static footer pages unexpectedly few: {footer_pages}")
    return footer_pages


def route_exists(value: str) -> bool:
    parsed = urlparse(value)
    if parsed.scheme or value.startswith(("mailto:", "tel:", "#")):
        return True
    path = parsed.path
    if not path.startswith("/"):
        return True
    if path.endswith("/"):
        return (DIST / path.lstrip("/") / "index.html").exists()
    target = DIST / path.lstrip("/")
    return target.exists() or (target / "index.html").exists()


# site.js içindeki store-cid bloğunu sahte bir sayfada çalıştırır; bağlantıların son hâlini döndürür.
STORE_CID_HARNESS = r"""
const vm = require("node:vm");
const input = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
const result = input.cases.map(({ url, hrefs }) => {
  const links = hrefs.map((href) => ({ href, getAttribute() { return this.href; }, setAttribute(_, value) { this.href = value; } }));
  vm.runInNewContext(input.code, { window: { location: new URL(url) }, document: { querySelectorAll: () => links }, URL, URLSearchParams });
  return links.map((link) => link.href);
});
process.stdout.write(JSON.stringify(result));
"""


def anchor_hrefs(page: Path) -> list[str]:
    return [html.unescape(value) for value in re.findall(r'<a\b[^>]*?\bhref="([^"]*)"', page.read_text(encoding="utf-8"))]


def run_store_cid(cases: list[tuple[str, list[str]]]) -> list[list[str]]:
    script = (DIST / "assets" / "site.js").read_text(encoding="utf-8")
    block = re.search(r"// store-cid:start(.*?)// store-cid:end", script, re.S)
    node = shutil.which("node")
    if not block or not node:
        raise RuntimeError("store-cid block or node is missing")
    payload = json.dumps({"code": block.group(1), "cases": [{"url": url, "hrefs": hrefs} for url, hrefs in cases]})
    completed = subprocess.run([node, "-e", STORE_CID_HARNESS], input=payload, capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(completed.stdout)


def check_store_cid(errors: list[str]) -> None:
    """Adresteki geçerli cid rehber düğmelerine ve okullar sayfasındaki rehber bağlantılarına geçer."""
    guide = DIST / "rehber" / "ailece-ekran-suresi-plani" / "index.html"
    school = DIST / "okullar" / "index.html"
    guide_hrefs, school_hrefs = anchor_hrefs(guide), anchor_hrefs(school)
    base = "https://www.alika.tr"
    guide_url = f"{base}/rehber/ailece-ekran-suresi-plani/"
    try:
        linkedin, other, plain, invalid, schools = run_store_cid([
            (f"{guide_url}?cid=linkedin_founder_test_tr", guide_hrefs),
            (f"{guide_url}?cid=YouTube_Profile_TR", guide_hrefs),
            (guide_url, guide_hrefs),
            (f"{guide_url}?cid=bad%26campaign", guide_hrefs),
            (f"{base}/okullar/?cid=linkedin_company_okullar", school_hrefs),
        ])
    except (RuntimeError, OSError, subprocess.CalledProcessError, ValueError) as error:
        errors.append(f"Store CID script could not be checked: {error}")
        return

    def store_values(hrefs: list[str]) -> tuple[list[str], list[dict[str, list[str]]]]:
        store = [parse_qs(urlparse(h).query)["cid"][0] for h in hrefs if h.startswith(f"https://apps.microsoft.com/detail/{MICROSOFT_STORE_ID}")]
        play = [parse_qs(parse_qs(urlparse(h).query)["referrer"][0]) for h in hrefs if h.startswith("https://play.google.com/store/apps/details")]
        return store, play

    for label, hrefs, campaign, source, medium in (
        ("LinkedIn cid", linkedin, "linkedin_founder_test_tr", "linkedin", "post"),
        ("other cid", other, "youtube_profile_tr", "site", "rehber"),
    ):
        store, play = store_values(hrefs)
        if len(store) != 1 or store[0] != campaign:
            errors.append(f"Guide Store button does not carry the {label}: {store}")
        if len(play) != 1 or play[0] != {"utm_source": [source], "utm_medium": [medium], "utm_campaign": [campaign]}:
            errors.append(f"Guide Play referrer does not carry the {label}: {play}")
    if plain != guide_hrefs or invalid != guide_hrefs:
        errors.append("Guide links change without a valid cid in the address")
    school_guides = [h for h in schools if h.startswith("/rehber/")]
    if not school_guides or any("?cid=linkedin_company_okullar" not in h for h in school_guides):
        errors.append(f"Schools page guide links do not carry the cid: {school_guides}")
    if any(".pdf?" in h for h in schools):
        errors.append("Schools page PDF link must stay unchanged")


def main() -> None:
    errors: list[str] = []
    locales = json.loads((ROOT / "src" / "data" / "locales.json").read_text(encoding="utf-8"))
    if tuple(locales) != LANGS:
        errors.append(f"Locale order/membership differs: {tuple(locales)}")

    token = analytics_token()
    expected_pages = 0
    for lang in LANGS:
        base = DIST if lang == "tr" else DIST / lang
        home_href = "/" if lang == "tr" else f"/{lang}/"
        home_page = base / "index.html"
        content_page = base / "content" / "index.html"
        for page in (home_page, content_page):
            expected_pages += 1
            if not page.exists():
                errors.append(f"Missing page: {page}")
                continue
            text = page.read_text(encoding="utf-8")
            parser = LinkParser()
            parser.feed(text)
            if parser.lang != lang:
                errors.append(f"Wrong lang in {page}: {parser.lang}")
            if '<link rel="canonical"' not in text:
                errors.append(f"No canonical: {page}")
            # Her dil için bir satır ve dili eşleşmeyen ziyaretçi için x-default (İngilizce).
            if text.count('rel="alternate" hreflang=') != len(LANGS) + 1 or 'hreflang="x-default"' not in text:
                errors.append(f"Bad hreflang count: {page}")
            if re.search(r'name="robots" content="[^"]*noindex', text, re.I):
                errors.append(f"Indexable page is noindex: {page}")
            for attr, value in parser.links:
                if not route_exists(value):
                    errors.append(f"Broken {attr} in {page}: {value}")

        # Dil ana sayfası: Vite ile derlenen yeni ana sayfa ve o dilin kabuğu.
        if home_page.exists():
            home_text = home_page.read_text(encoding="utf-8")
            parser = LinkParser()
            parser.feed(home_text)
            if not any(attr == "src" and re.search(r"/assets/index-[^/]+\.js$", value) for attr, value in parser.links):
                errors.append(f"New home page bundle is missing: {home_page}")
            if f'<link rel="canonical" href="https://www.alika.tr{home_href}"' not in home_text:
                errors.append(f"Home canonical is wrong: {home_page}")
            if '<script type="application/ld+json">' not in home_text or '"@type":"SoftwareApplication"' not in home_text:
                errors.append(f"SoftwareApplication schema is missing: {home_page}")
            if f'"inLanguage":"{lang}"' not in home_text:
                errors.append(f"Schema language is wrong: {home_page}")
            for marker in STORE_OFFER_MARKERS.get(lang, ()):
                if marker not in home_text:
                    errors.append(f"Localized Store offer is missing ({marker}): {home_page}")
            if lang not in STORE_OFFER_MARKERS and '"offers"' in home_text:
                errors.append(f"Unverified Store price is published: {home_page}")
            if f"apps.microsoft.com/detail/{MICROSOFT_STORE_ID}?cid=site_home_{lang}" not in home_text:
                errors.append(f"Microsoft Store link is missing: {home_page}")
            play_campaign = f"utm_source%3Dsite%26utm_medium%3Dweb%26utm_campaign%3Dsite_home_{lang}"
            if f"details?id={PLAY_STORE_PACKAGE}&amp;hl={lang}&amp;referrer={play_campaign}" not in home_text:
                errors.append(f"Google Play link is missing: {home_page}")
            if '<section class="seoFallback">' not in home_text or "<h1>" not in home_text:
                errors.append(f"Pre-rendered home summary is missing: {home_page}")
            # JS çalıştırmayan okuyucu bölümleri ve sık sorulanları da görmeli; JS kapalıyken özet görünür olmalı.
            fallback_html = home_text.split('<section class="seoFallback">', 1)[-1].split("</section>", 1)[0]
            if fallback_html.count("<h2>") < 10 or fallback_html.count("<h3>") < 15:
                errors.append(f"Pre-rendered home sections are missing: {home_page}")
            if "<noscript>" not in home_text:
                errors.append(f"No-JavaScript style for the home summary is missing: {home_page}")
            # Açılış cümlesi ürünün ne olduğunu söyler; arama motoru da aynısını görmeli.
            if lang == "tr" and "Windows ve Android için ebeveyn kontrolü." not in home_text:
                errors.append(f"Home pitch is missing from the summary: {home_page}")
            share_image = "og-ja.jpg" if lang == "ja" else "og.jpg"
            if f'<meta property="og:image" content="https://www.alika.tr/{share_image}"' not in home_text or 'property="og:image:alt"' not in home_text:
                errors.append(f"Share image is missing: {home_page}")
            if "/assets/screenshots/" in home_text or "ALTIN" in home_text:
                errors.append(f"Obsolete mascot screenshot remains: {home_page}")

        if content_page.exists():
            content_text = content_page.read_text(encoding="utf-8")
            if 'class="content-route"' not in content_text or "content-book-shell" not in content_text:
                errors.append(f"Book catalogue shell is missing: {content_page}")
            if "data-direct-download" not in content_text:
                errors.append(f"Direct content download is missing: {content_page}")
            if "data-content-country" not in content_text or "data-content-grade" not in content_text:
                errors.append(f"Country/grade catalog controls are missing: {content_page}")
            if 'aria-label="Language"' not in content_text or "aria-hidden=\"true\">" not in content_text:
                errors.append(f"Flagged language selector is missing: {content_page}")

        # Eski alt sayfalar: dizine girmeyen, yeni ana sayfanın bölümüne yönlenen kısa sayfa.
        for slug, anchor in REDIRECT_ANCHORS.items():
            expected_pages += 1
            page = base / slug / "index.html"
            if not page.exists():
                errors.append(f"Missing redirect: {page}")
                continue
            text = page.read_text(encoding="utf-8")
            target = f"{home_href}#{anchor}"
            if f'<meta http-equiv="refresh" content="0; url={target}">' not in text:
                errors.append(f"Redirect target is wrong: {page}")
            if '<meta name="robots" content="noindex">' not in text:
                errors.append(f"Redirect must be noindex: {page}")
            if f'<html lang="{lang}">' not in text:
                errors.append(f"Wrong lang in redirect: {page}")

    if expected_pages != 90:
        errors.append(f"Internal checker error, expected page count is {expected_pages}")

    guide_pages = [DIST / "rehber" / "index.html", *(DIST / "rehber" / slug / "index.html" for slug in GUIDE_SLUGS)]
    for page in guide_pages:
        if not page.exists():
            errors.append(f"Missing Turkish guide page: {page}")
            continue
        guide_text = page.read_text(encoding="utf-8")
        if '<link rel="canonical"' not in guide_text:
            errors.append(f"No canonical: {page}")
        if 'type="application/ld+json"' not in guide_text:
            errors.append(f"Structured data is missing: {page}")
        parser = LinkParser()
        parser.feed(guide_text)
        for attr, value in parser.links:
            if not route_exists(value):
                errors.append(f"Broken {attr} in {page}: {value}")

    # Her rehberin kendi kampanya adı; iki platformlu rehberlerde Play düğmesi aynı adı taşır.
    guide_campaigns = {
        "windows-cocuk-ekran-suresi-nasil-yonetilir": ("organic_guide_windows_tr", False),
        "windows-11-cocuk-ekran-suresi": ("site_rehber_windows11_tr", False),
        "soru-cozerek-ekran-suresi-kazanma": ("site_rehber_soru_coz_tr", True),
        "bulutsuz-ebeveyn-kontrolu": ("site_rehber_bulutsuz_tr", True),
        "ailece-ekran-suresi-plani": ("site_rehber_ekran_plani_tr", True),
        "android-cocuk-ekran-suresi": ("site_rehber_android_tr", True),
        "ara-tatil-ekran-suresi-plani": ("site_rehber_ara_tatil_tr", True),
        "15-yas-alti-sosyal-medya-duzenlemesi": ("site_rehber_15yas_tr", True),
        "cocuga-ilk-telefon": ("site_rehber_ilk_telefon_tr", True),
        "cocuga-tablet-telefon-hediye": ("site_rehber_hediye_cihaz_tr", True),
        "kardesler-bilgisayar-sirasi": ("site_rehber_kardes_bilgisayar_tr", False),
        "yariyil-tatili-ekran-suresi": ("site_rehber_yariyil_tr", True),
        "family-link-alika-farki": ("site_rehber_family_link_tr", True),
        "evde-lgs-denemesi": ("site_rehber_lgs_tr", True),
        "evde-deneme-sinavi": ("site_rehber_deneme_tr", True),
        "lgs-hazirlik-evde-calisma-duzeni": ("site_rehber_lgs_hazirlik_tr", True),
    }
    for slug in GUIDE_SLUGS:
        page = DIST / "rehber" / slug / "index.html"
        if not page.exists():
            continue
        guide_text = page.read_text(encoding="utf-8")
        campaign, has_play = guide_campaigns[slug]
        if f"cid={campaign}" not in guide_text:
            errors.append(f"Campaign CID is missing from guide CTA: {page}")
        play_link = f"details?id={PLAY_STORE_PACKAGE}&amp;hl=tr&amp;referrer=utm_source%3Dsite%26utm_medium%3Drehber%26utm_campaign%3D{campaign}"
        if has_play != (play_link in guide_text):
            errors.append(f"Guide Google Play button is wrong: {page}")
        # Altlıktaki YouTube kanal bağlantısı video değildir (check_social denetler); yazı gövdesinde YouTube olmaz.
        guide_body = guide_text.split('<footer class="site-footer">', 1)[0]
        if "youtube.com" in guide_body or "youtu.be" in guide_body:
            errors.append(f"Guide video must play on the site, not on YouTube: {page}")

    # Kısa adres /lgs/ LGS rehberine yönlenir; dizine girmez.
    lgs_short = DIST / "lgs" / "index.html"
    lgs_short_text = lgs_short.read_text(encoding="utf-8") if lgs_short.exists() else ""
    if 'url=/rehber/evde-lgs-denemesi/' not in lgs_short_text or 'content="noindex"' not in lgs_short_text:
        errors.append("Short address /lgs/ must redirect to the LGS guide and stay noindex")

    # Okullar sayfası: dizinde ve site haritasında; veli notu PDF'i var, yazdırma sayfası noindex.
    school_page = DIST / "okullar" / "index.html"
    school_text = school_page.read_text(encoding="utf-8") if school_page.exists() else ""
    sitemap_text = (DIST / "sitemap.xml").read_text(encoding="utf-8")
    if f'href="/okullar/{SCHOOL_KIT_PDF}"' not in school_text or not (DIST / "okullar" / SCHOOL_KIT_PDF).exists():
        errors.append("Schools page or its parent-note PDF is missing")
    if "/okullar/</loc>" not in sitemap_text or "veli-notu" in sitemap_text:
        errors.append("Sitemap must list /okullar/ and leave out the printable parent note")
    # Nasıl kullanılır: dizinde ve site haritasında. Videoları YouTube'dadır ve tıklanınca yüklenir:
    # sayfa kaynağında iframe yoktur, her videonun kapağı sitededir, oynatıcı adresi youtube-nocookie.com'dur
    # ve gizlilik metni bunu anlatır.
    howto_page = DIST / "nasil-kullanilir" / "index.html"
    if not howto_page.exists():
        errors.append("How-to page /nasil-kullanilir/ is missing")
    else:
        howto_text = howto_page.read_text(encoding="utf-8")
        howto_ids = re.findall(r'<div class="yt-embed" data-youtube="([^"]*)"', howto_text)
        howto_posters = re.findall(r'<img src="(/videos/nasil-kullanilir/[a-z0-9-]+\.webp)"', howto_text)
        if not howto_ids or any(not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id) for video_id in howto_ids):
            errors.append("How-to page needs at least one video, each with a valid YouTube id")
        if len(howto_posters) != len(howto_ids) or any(not (DIST / poster.lstrip("/")).exists() for poster in howto_posters):
            errors.append("How-to page: every video needs its own poster image on the site")
        if "<iframe" in howto_text or "youtube.com/embed" in howto_text:
            errors.append("How-to page must not load the YouTube player before a click")
        if howto_text.count('"@type":"VideoObject"') != len(howto_ids):
            errors.append("How-to page: VideoObject schema count does not match the videos")
        if "/nasil-kullanilir/</loc>" not in sitemap_text:
            errors.append("Sitemap must list /nasil-kullanilir/")
        if "— AliKa Ebeveyn Kontrolü</title>" not in howto_text:
            errors.append("How-to page title does not end with the brand name")
        if "https://www.youtube-nocookie.com/embed/" not in (DIST / "assets" / "site.js").read_text(encoding="utf-8"):
            errors.append("site.js must open how-to videos from youtube-nocookie.com")
        for name in ("privacy/index.html", "gizlilik/index.html"):
            if "youtube-nocookie.com" not in (DIST / name).read_text(encoding="utf-8"):
                errors.append(f"Privacy policy must describe the YouTube player on the how-to page: {name}")
        if 'href="/nasil-kullanilir/"' not in (DIST / "rehber" / "index.html").read_text(encoding="utf-8"):
            errors.append("Guide index must link the how-to page")
    # AliKa Ders: konu anlatımı videoları da tıklanınca yüklenir; çocuk da açabileceği için satış dili ve mağaza bağlantısı yoktur.
    ders_page = DIST / "ders" / "index.html"
    if not ders_page.exists():
        errors.append("Lesson videos page /ders/ is missing")
    else:
        ders_text = ders_page.read_text(encoding="utf-8")
        ders_ids = re.findall(r'<div class="yt-embed" data-youtube="([^"]*)"', ders_text)
        ders_posters = re.findall(r'<img src="(/videos/ders/[a-z0-9-]+\.webp)"', ders_text)
        if not ders_ids or any(not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id) for video_id in ders_ids):
            errors.append("Lesson page needs at least one video, each with a valid YouTube id")
        if len(set(ders_ids)) != len(ders_ids):
            errors.append("Lesson page lists the same video twice")
        if len(ders_posters) != len(ders_ids) or any(not (DIST / poster.lstrip("/")).exists() for poster in ders_posters):
            errors.append("Lesson page: every video needs its own poster image on the site")
        if "<iframe" in ders_text or "youtube.com/embed" in ders_text:
            errors.append("Lesson page must not load the YouTube player before a click")
        if '"@type":"VideoObject"' in ders_text:
            errors.append("Lesson index must not repeat the VideoObject schema of the unit pages")
        # Ünite sayfaları: her video tam bir kez, VideoObject ile; /ders/ kuralları aynen geçerli.
        unit_ids = []
        for unit_page in sorted((DIST / "ders").glob("*/*/index.html")):
            unit_text = unit_page.read_text(encoding="utf-8")
            ids = re.findall(r'<div class="yt-embed" data-youtube="([^"]*)"', unit_text)
            unit_ids += ids
            if unit_text.count('"@type":"VideoObject"') != len(ids) or not ids:
                errors.append(f"Unit page: VideoObject schema count does not match the videos: {unit_page}")
            if "<iframe" in unit_text or "youtube.com/embed" in unit_text:
                errors.append(f"Unit page must not load the YouTube player before a click: {unit_page}")
            unit_main = unit_text.split('<main id="main"', 1)[-1].split("</main>", 1)[0]
            if re.search(r"apps\.microsoft\.com|play\.google\.com|ücretsiz dene|deneyin|indirin", unit_main, re.I) or "#deneme" in unit_text:
                errors.append(f"Unit page must not carry store links, a trial button or sales language: {unit_page}")
            relative = unit_page.parent.relative_to(DIST).as_posix()
            if f"/{relative}/</loc>" not in sitemap_text or f'href="/{relative}/"' not in ders_text:
                errors.append(f"Unit page must be in the sitemap and linked from /ders/: {unit_page}")
        if sorted(unit_ids) != sorted(ders_ids):
            errors.append("Unit pages and the lesson index must list the same videos")
        if "/ders/</loc>" not in sitemap_text:
            errors.append("Sitemap must list /ders/")
        main_part = ders_text.split('<main id="main"', 1)[-1].split("</main>", 1)[0]
        if re.search(r"apps\.microsoft\.com|play\.google\.com|ücretsiz dene|deneyin|indirin", main_part, re.I) or "#deneme" in ders_text:
            errors.append("Lesson page must not carry store links, a trial button or sales language (kids can open it)")
        for name in ("privacy/index.html", "gizlilik/index.html"):
            if "Konu anlatımı videoları" not in (DIST / name).read_text(encoding="utf-8"):
                errors.append(f"Privacy policy must name the lesson videos page: {name}")
        if 'href="/ders/"' not in school_text:
            errors.append("Schools page must link the lesson videos page")
    # Görsel mantık sayfası: sekiz örnek, dörder seçenek, "ön sürüm" notu; çocuk da baktığı için mağaza bağlantısı yok.
    activity_page = DIST / "etkinlikler" / "gorsel-mantik" / "index.html"
    activity_text = activity_page.read_text(encoding="utf-8") if activity_page.exists() else ""
    activity_main = activity_text.split('<main id="main"', 1)[-1].split("</main>", 1)[0]
    if activity_main.count('<section class="tile-sample"') != 8 or activity_main.count('<span class="tile-letter">') != 32:
        errors.append("Activity page must show eight samples with four options each")
    if "Ön sürüm:" not in activity_main or "çocuklarla henüz denenmedi" not in activity_main:
        errors.append("Activity page must keep the pre-release note")
    if re.search(r"apps\.microsoft\.com|play\.google\.com|ücretsiz dene|\bIQ\b", activity_main, re.I):
        errors.append("Activity page must not carry store links, trial language or IQ claims")
    sitemap_urls = (DIST / "sitemap.xml").read_text(encoding="utf-8")
    if "/etkinlikler/gorsel-mantik/</loc>" not in sitemap_urls:
        errors.append("Sitemap must list the activity page")
    for source in ("rehber/index.html", "icerik/index.html"):
        if 'href="/etkinlikler/gorsel-mantik/"' not in (DIST / source).read_text(encoding="utf-8"):
            errors.append(f"Activity page link is missing: {source}")
    kit_page = DIST / "okullar" / "veli-notu" / "index.html"
    if not kit_page.exists() or '<meta name="robots" content="noindex">' not in kit_page.read_text(encoding="utf-8"):
        errors.append("Printable parent note must exist and be noindex")
    if f'href="/okullar/{ARA_TATIL_KIT_PDF}"' not in school_text or not (DIST / "okullar" / ARA_TATIL_KIT_PDF).exists():
        errors.append("Schools page or its ara tatil parent-note PDF is missing")
    ara_tatil_page = DIST / "okullar" / "ara-tatil-veli-notu" / "index.html"
    ara_tatil_text = ara_tatil_page.read_text(encoding="utf-8") if ara_tatil_page.exists() else ""
    if '<meta name="robots" content="noindex">' not in ara_tatil_text or 'src="/okullar/ara-tatil-qr.svg"' not in ara_tatil_text:
        errors.append("Printable ara tatil note must exist, be noindex and show its QR code")
    if not (DIST / "okullar" / "ara-tatil-qr.svg").exists():
        errors.append("Ara tatil QR code is missing")
    if 'href="/okullar/"' not in (DIST / "rehber" / "index.html").read_text(encoding="utf-8"):
        errors.append("Guide hub must link the schools page")

    # İngiltere hazırlık sayfası gizli: rehbere yönlenir, dizine ve site haritasına girmez.
    uk_landing = DIST / "en" / "uk-windows-screen-time" / "index.html"
    uk_landing_text = uk_landing.read_text(encoding="utf-8") if uk_landing.exists() else ""
    if (
        '<meta name="robots" content="noindex">' not in uk_landing_text
        or 'url=/en/guides/windows-child-screen-time/"' not in uk_landing_text
    ):
        errors.append("UK preparation page must be a noindex redirect to the UK guide")
    if "uk-windows-screen-time" in (DIST / "sitemap.xml").read_text(encoding="utf-8"):
        errors.append("Hidden UK preparation page is still in the sitemap")
    uk_pages = (DIST / "en" / "guides" / "windows-child-screen-time" / "index.html",)
    for page in uk_pages:
        if not page.exists():
            errors.append(f"Missing UK preparation page: {page}")
            continue
        uk_text = page.read_text(encoding="utf-8")
        if '<html lang="en">' not in uk_text or '<link rel="canonical"' not in uk_text:
            errors.append(f"UK language or canonical is missing: {page}")
        if 'type="application/ld+json"' not in uk_text:
            errors.append(f"UK structured data is missing: {page}")
        if "cid=community_guide_windows_uk_v1" not in uk_text:
            errors.append(f"UK campaign CID is missing: {page}")
        parser = LinkParser()
        parser.feed(uk_text)
        for attr, value in parser.links:
            if not route_exists(value):
                errors.append(f"Broken {attr} in {page}: {value}")

    catalog_path = DIST / "icerik" / "catalog-v2.json"
    alias_path = DIST / "icerik" / "index.html"
    if not alias_path.exists():
        errors.append("Turkish /icerik/ alias is missing")
    else:
        alias_text = alias_path.read_text(encoding="utf-8")
        for section_id in ("lgs", "lgs-2028", "ilkokul", "oyunlar"):
            if f'id="{section_id}"' not in alias_text:
                errors.append(f"Content page section is missing: #{section_id}")
        # Kanal videoları içerik sayfasında: LGS tanıtımı (yatay + dikey) ve içerik ekleme.
        for name in ("lgs-denemesi", "lgs-denemesi-dikey", "icerik-ekleme"):
            if f'src="/videos/kurulum/{name}.mp4"' not in alias_text:
                errors.append(f"Content page video is missing: {name}")
    if not catalog_path.exists():
        errors.append("Content catalog JSON is missing")
    else:
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        if catalog.get("schema") != "alika-content-catalog/v2":
            errors.append("Content catalog schema is invalid")
        if not catalog.get("grades") or not catalog.get("subjects"):
            errors.append("Content catalog is empty")
        totals = catalog.get("totals") or {}
        # alika-icerik 0aaf7bd (uzay kapaklı oyun paketleri): 100 ders + 6 LGS paketi, 1 ilkokul görsel paketi, 2 oyun × 9 dil × 4 yaş grubu.
        # alika-icerik #77: LGS 2028 hazırlık 7. sınıf, 6 deneme + 6 ünite seti paketi (450 + 327 soru).
        # Japonya ortaokul (中学校 1–3 = 7–9. sınıf): 3 sınıf, 18 ders kartı, 28 paket, 9.500 soru, 190 not.
        # Güney Kore ortaokul (중학교 1–3 = 7–9. sınıf, alika-icerik #83): 3 sınıf, 16 ders kartı, 24 paket, 8.600 soru, 172 not.
        expected_totals = {
            "countries": 3,
            "gradeGroups": 10,
            "subjects": 62,
            "lessonPackages": 162,
            "lgsPackages": 6,
            "lgsPrepPackages": 12,
            "lgsPrepQuestions": 777,
            # 56 yaş paketi ve görselleri içeren BİLSEM
            "primaryPackages": 58,
            "primaryQuestions": 3799,
            "primaryNarrationPackages": 21,
            "games": 2,
            "gamePackages": 72,
        }
        unexpected = {key: totals.get(key) for key, value in expected_totals.items() if totals.get(key) != value}
        if unexpected:
            errors.append(f"Content catalog totals are unexpected: {unexpected}")
        # Yalnız Türkiye ortaokul (5–8), Japonya ortaokul (7–9) ve Güney Kore ortaokul (7–9) ders kapsamı yayımlanır;
        # diğer sınıflar ve ülkeler plan aşamasında. Güney Kore 9. sınıf ön hazırlıktır (2022 programı 중3'e Mart 2027'de geçer).
        published = {"turkiye": [5, 6, 7, 8], "japonya": [7, 8, 9], "kore": [7, 8, 9]}
        if catalog.get("published_scope") != published:
            errors.append(f"Published content scope must be Türkiye 5–8, Japonya 7–9 and Güney Kore 7–9: {catalog.get('published_scope')}")
        if catalog.get("preview_scope") != {"kore": [9]}:
            errors.append(f"Preview scope must be Güney Kore 9: {catalog.get('preview_scope')}")
        country_names = {"turkiye": ("Türkiye", "TR"), "japonya": ("Japonya", "JP"), "kore": ("Güney Kore", "KR")}
        for kind in ("grades", "subjects"):
            for row in catalog.get(kind, []):
                if row.get("grade") not in published.get(row.get("country_slug"), []):
                    errors.append(f"Unpublished scope leaked into {kind}: {row.get('country_slug')} {row.get('grade')}")
                if (row.get("country"), row.get("country_code")) != country_names.get(row.get("country_slug")):
                    errors.append(f"Country name/code differs from its slug in {kind}: {row.get('country_slug')} {row.get('country')} {row.get('country_code')}")
                if bool(row.get("preview")) != (row.get("country_slug") == "kore" and row.get("grade") == 9):
                    errors.append(f"Only Güney Kore grade 9 may be marked as preview in {kind}: {row.get('country_slug')} {row.get('grade')}")
        # Japonya: 3 sınıf, 28 paket, 9.500 soru, 190 not; üç 社会 alanı kartlarda ayırt edilebilir.
        jp_grades = [row for row in catalog.get("grades", []) if row.get("country_slug") == "japonya"]
        jp_subjects = [row for row in catalog.get("subjects", []) if row.get("country_slug") == "japonya"]
        jp_packages = [package for subject in jp_subjects for package in subject.get("packages", [])]
        jp_figures = (
            len(jp_grades), len(jp_packages),
            sum(package.get("questions", 0) for package in jp_packages), sum(package.get("notes", 0) for package in jp_packages),
        )
        if jp_figures != (3, 28, 9500, 190):
            errors.append(f"Japonya grades/packages/questions/notes must be 3/28/9500/190: {jp_figures}")
        if any(package.get("language") != "ja" or package.get("country_code") != "JP" for package in jp_packages):
            errors.append("Japonya packages must be Japanese-language JP packages")
        jp_titles = [(row["grade"], row.get("subject_title")) for row in jp_subjects]
        if len(jp_titles) != len(set(jp_titles)) or not {"社会（地理的分野）", "社会（歴史的分野）", "社会（公民的分野）"} <= {title for _, title in jp_titles}:
            errors.append(f"Japonya 社会 cards must be distinguishable by field: {jp_titles}")
        # Güney Kore: 3 sınıf, 24 paket, 8.600 soru, 172 not; Korece KR paketleri; 9. sınıf paket adları önizleme olduğunu söyler.
        kr_grades = [row for row in catalog.get("grades", []) if row.get("country_slug") == "kore"]
        kr_subjects = [row for row in catalog.get("subjects", []) if row.get("country_slug") == "kore"]
        kr_packages = [package for subject in kr_subjects for package in subject.get("packages", [])]
        kr_figures = (
            len(kr_grades), len(kr_packages),
            sum(package.get("questions", 0) for package in kr_packages), sum(package.get("notes", 0) for package in kr_packages),
        )
        if kr_figures != (3, 24, 8600, 172):
            errors.append(f"Güney Kore grades/packages/questions/notes must be 3/24/8600/172: {kr_figures}")
        if any(package.get("language") != "ko" or package.get("country_code") != "KR" for package in kr_packages):
            errors.append("Güney Kore packages must be Korean-language KR packages")
        if any(not package.get("title", "").endswith("2027학년도 미리 보기") for package in kr_packages if package.get("grade") == 9):
            errors.append("Güney Kore grade 9 package titles must say 2027학년도 미리 보기")
        # Korece içerik sayfası Güney Kore ile açılır; her dilde 9. sınıf kartı ön hazırlık notunu taşır.
        for content_page in [DIST / "content" / "index.html", *sorted(DIST.glob("*/content/index.html"))]:
            page_text = content_page.read_text(encoding="utf-8") if content_page.exists() else ""
            card = re.search(r'<article class="grade-download-card" data-content-item data-country="kore" data-grade="9-sinif">(.*?)</article>', page_text, re.S)
            if not card or "<p>" not in card.group(1) or "2027" not in card.group(1):
                errors.append(f"Güney Kore grade 9 card must carry the preview note: {content_page}")
        ko_content = DIST / "ko" / "content" / "index.html"
        if not ko_content.exists() or '<option value="kore" selected>' not in ko_content.read_text(encoding="utf-8"):
            errors.append("Korean content page must open with Güney Kore selected")

        def served_file(row: dict, label: str) -> Path | None:
            """İndirilen her dosya sitede /icerik/ altında durmalı ve katalogdaki sha256 ile eşleşmeli."""
            url = row.get("download_url", "")
            if urlparse(url).scheme or not url.startswith("/icerik/"):
                errors.append(f"{label} must be served from /icerik/: {url}")
                return None
            target = DIST / url.lstrip("/")
            if not target.exists() or digest(target) != row.get("sha256"):
                errors.append(f"{label} missing or hash mismatch: {target}")
                return None
            return target

        lgs = catalog.get("lgs") or {}
        bundles = [("Grade", row) for row in catalog.get("grades", [])]
        bundles += [("Subject", row) for row in catalog.get("subjects", [])]
        if lgs.get("download_url"):
            bundles.append(("LGS", lgs))
        else:
            errors.append("LGS bundle is missing")
        prep = catalog.get("lgs_prep") or {}
        for key in ("exam", "units"):
            if (prep.get(key) or {}).get("download_url"):
                bundles.append((f"LGS 2028 {key}", prep[key]))
            else:
                errors.append(f"LGS 2028 {key} bundle is missing")
        # İlkokul elle indirme demetleri: yaş başına (6, 7, 8, 9) + BİLSEM.
        primary_bundles = catalog.get("primary_bundles") or []
        if sorted((row.get("kind"), row.get("age_min")) for row in primary_bundles) != [
            ("bilsem", 6), ("yas", 6), ("yas", 7), ("yas", 7), ("yas", 8), ("yas", 8), ("yas", 9), ("yas", 9)
        ]:
            errors.append(f"Primary bundles must be ages 6–9 and BİLSEM: {[(r.get('kind'), r.get('age_min')) for r in primary_bundles]}")
        bundles += [("Primary", row) for row in primary_bundles]
        primary_rows = catalog.get("primary", [])
        if any(row["kind"] == "gorsel-etkinlikler" for row in primary_rows) or [row["questions"] for row in primary_rows if row["kind"] == "bilsem"] != [1000]:
            errors.append("Expected one BİLSEM collection of 1000 questions")
        def audio_key(row):
            return row["package_id"], row["age_min"], row["age_max"]
        targets = {audio_key(row) for row in primary_rows if row["kind"] == "bilsem" or
                   (row["kind"] == "yas" and (row["filename"].endswith("-ing.jsonl") or
                    (row["age_min"] == 6 and row["filename"] != "ilk-y6-noktalama.jsonl")))}
        audio = [audio_key(row) for row in primary_rows if row["kind"] == "narration"]
        if len(audio) != 21 or set(audio) != targets:
            errors.append("Missing or mismatched narration package")
        six = [b for b in primary_bundles if b["kind"] == "yas" and b["age_min"] == 6]
        if len(six) != 1 or six[0]["questions"] != 849 or "tr-ilk-y6-ing" not in {p["package_id"] for p in six[0]["packages"]}:
            errors.append("6+ English must be included in the combined bundle")
        for age in (7, 8, 9):
            urls = {row["download_url"] for row in primary_bundles if row["age_min"] == age}
            if urls != {f"/icerik/paketler/turkiye-ilkokul-{age}-yas{ext}.zip" for ext in ("", "-ingilizce")}:
                errors.append(f"Missing language bundle for {age}")
        for label, row in bundles:
            target = served_file(row, f"{label} bundle")
            if target is None:
                continue
            try:
                with zipfile.ZipFile(target) as archive:
                    manifest = json.loads(archive.read("MANIFEST.json"))
                    if manifest.get("schema") != "alika-class-bundle/v1":
                        errors.append(f"{label} bundle manifest schema is invalid: {target}")
                    if manifest.get("id") != target.name:
                        errors.append(f"{label} bundle manifest id must equal the published file name: {target}")
                    if label in ("Grade", "Subject") and (
                        manifest.get("country") != row.get("country") or manifest.get("country_code") != row.get("country_code")
                        or manifest.get("grade") != row.get("grade")
                    ):
                        errors.append(f"{label} bundle manifest country/grade differs from the catalog: {target}")
                    declared = {package["path"] for package in manifest.get("packages", [])}
                    if set(archive.namelist()) != declared | {"MANIFEST.json"}:
                        errors.append(f"{label} bundle entries differ from manifest: {target}")
                    for package in manifest.get("packages", []):
                        actual = hashlib.sha256(archive.read(package["path"])).hexdigest()
                        if actual != package["sha256"]:
                            errors.append(f"{label} bundle member hash mismatch: {target}:{package['path']}")
            except (KeyError, json.JSONDecodeError, zipfile.BadZipFile) as exc:
                errors.append(f"{label} bundle is invalid: {target}: {exc}")

        # Tek tek indirilen ders/LGS/ilkokul paketleri: insan incelemesi iddia edilmez.
        packages = [package for subject in catalog.get("subjects", []) for package in subject.get("packages", [])]
        packages += lgs.get("packages", [])
        packages += catalog.get("primary", [])
        for package in packages:
            served_file(package, "Content package")
            if package.get("human_reviewed") is not False:
                errors.append(f"Content package must not claim human review: {package.get('filename')}")
        if any(package.get("kind") != "lgs" for package in lgs.get("packages", [])):
            errors.append("LGS section contains a non-LGS package")
        for key, kind in (("exam", "lgs-prep-exam"), ("units", "lgs-prep-units")):
            for package in (prep.get(key) or {}).get("packages", []):
                served_file(package, "LGS 2028 package")
                if package.get("human_reviewed") is not False:
                    errors.append(f"Content package must not claim human review: {package.get('filename')}")
                if package.get("kind") != kind:
                    errors.append(f"LGS 2028 {key} section contains another package: {package.get('filename')}")
        for game in catalog.get("games", []):
            if not (DIST / game.get("art_url", "").lstrip("/")).exists():
                errors.append(f"Game art is missing: {game.get('slug')}")
            if game.get("human_reviewed") is not False:
                errors.append(f"Game content must not claim human review: {game.get('slug')}")
            for package in game.get("packages", []):
                served_file(package, "Game package")

    for name in ("privacy", "eula"):
        source = ROOT / "legal" / f"{name}.html"
        for target in (DIST / f"{name}.html", DIST / name / "index.html"):
            if not target.exists() or published_bytes(target, token) != source.read_bytes():
                errors.append(f"Legal file changed or missing: {target}")

    # Türkçe yasal metinler: kaynakla aynı, İngilizce sürüme bağlı.
    for name, english in (("gizlilik", "privacy"), ("kullanim-kosullari", "eula")):
        target = DIST / name / "index.html"
        source = ROOT / "legal" / "tr" / f"{name}.html"
        if not target.exists() or published_bytes(target, token) != source.read_bytes():
            errors.append(f"Turkish legal page changed or missing: {target}")
        elif f'href="/{english}/"' not in target.read_text(encoding="utf-8"):
            errors.append(f"Turkish legal page must link its English version: {target}")
    if 'href="/gizlilik/"' not in (DIST / "content" / "index.html").read_text(encoding="utf-8"):
        errors.append("Turkish pages must link the Turkish privacy policy")
    # Japonca gizlilik özeti: kaynakla aynı, İngilizce sürüme bağlı; Japonca sayfalar ona bağlanır.
    ja_privacy = DIST / "ja" / "privacy" / "index.html"
    if not ja_privacy.exists() or published_bytes(ja_privacy, token) != (ROOT / "legal" / "ja" / "privacy.html").read_bytes():
        errors.append(f"Japanese privacy page changed or missing: {ja_privacy}")
    elif 'href="/privacy/"' not in ja_privacy.read_text(encoding="utf-8"):
        errors.append("Japanese privacy page must link its English version")
    if 'href="/ja/privacy/"' not in (DIST / "ja" / "content" / "index.html").read_text(encoding="utf-8"):
        errors.append("Japanese pages must link the Japanese privacy policy")
    # 特定商取引法に基づく表記: kaynakla aynı; Japonca katalog ve gizlilik özeti ona bağlanır
    # (ana sayfa altlığı React ile çizilir; bağlantı src/home/i18n/ja.ts footer.tokushoho'dan gelir).
    ja_tokushoho = DIST / "ja" / "tokushoho" / "index.html"
    if not ja_tokushoho.exists() or published_bytes(ja_tokushoho, token) != (ROOT / "legal" / "ja" / "tokushoho.html").read_bytes():
        errors.append(f"Japanese tokushoho page changed or missing: {ja_tokushoho}")
    if "tokushoho: '" not in (ROOT / "src" / "home" / "i18n" / "ja.ts").read_text(encoding="utf-8"):
        errors.append("Japanese home footer must link /ja/tokushoho/ (footer.tokushoho in ja.ts)")
    for page in (DIST / "ja" / "content" / "index.html", ja_privacy):
        if page.exists() and 'href="/ja/tokushoho/"' not in page.read_text(encoding="utf-8"):
            errors.append(f"Japanese page must link /ja/tokushoho/: {page}")

    if published_bytes(DIST / "privacy-policy.html", token) != (ROOT / "legal" / "privacy.html").read_bytes():
        errors.append("privacy-policy.html differs from source")

    if (DIST / "CNAME").read_text(encoding="utf-8").strip() != "www.alika.tr":
        errors.append("CNAME is not www.alika.tr")

    # Tüm dillerin ana sayfası Vite ile derlenen yeni ana sayfadır.
    home_bundles = tuple((DIST / "assets").glob("index-*.js"))
    home_bundle_text = "\n".join(bundle.read_text(encoding="utf-8") for bundle in home_bundles)
    if not home_bundles or MICROSOFT_STORE_ID not in home_bundle_text or "site_home_" not in home_bundle_text:
        errors.append("Microsoft Store link is missing from the home page bundle")
    if PLAY_STORE_PACKAGE not in home_bundle_text:
        errors.append("Google Play link is missing from the home page bundle")
    if (DIST / "assets" / "screenshots").exists():
        errors.append("Obsolete mascot screenshots are still published")
    # Videolar sitede oynar: dosya, kapak ve Türkçe altyazı birlikte yayımlanır.
    for name in SITE_VIDEOS:
        for suffix in (".mp4", ".webp", ".tr.vtt"):
            if not (DIST / "videos" / "kurulum" / f"{name}{suffix}").exists():
                errors.append(f"Site video file is missing: {name}{suffix}")
    if "youtube.com/watch" in home_bundle_text:
        errors.append("Home page videos must play on the site, not link to YouTube")
    # Destek adresi destek@alika.tr. Eski Gmail adresi yalnız gizlilik metninde, uygulamaların hata raporu
    # düğmesinin bugünkü hedefi olarak geçer.
    if "destek@alika.tr" not in home_bundle_text or "alika.destek@gmail.com" in home_bundle_text:
        errors.append("Home page must use the support address destek@alika.tr")
    for page in DIST.rglob("*.html"):
        legal_copy = any(name in page.relative_to(DIST).as_posix() for name in ("privacy", "gizlilik"))
        if "alika.destek@gmail.com" in page.read_text(encoding="utf-8") and not legal_copy:
            errors.append(f"Old support address on {page.relative_to(DIST).as_posix()}")

    # Kanaldan silinen soru-çöz videosu sitede kalmamalı.
    if (DIST / "videos" / "kurulum" / "windows-soru-coz.mp4").exists() or "/videos/kurulum/windows-soru-coz" in home_bundle_text:
        errors.append("The deleted soru-coz video must not be published")
    for page in (DIST / "rehber").rglob("index.html"):
        for name in re.findall(r'/videos/kurulum/([a-z0-9-]+)\.mp4', page.read_text(encoding="utf-8")):
            if name not in SITE_VIDEOS:
                errors.append(f"Guide links an unknown video: {page.parent.name} -> {name}")

    # Eski kitap kapaklı paylaşım görseli yayından kalktı.
    if (DIST / "og.png").exists() or not (DIST / "og.jpg").exists():
        errors.append("Share image must be og.jpg; the old og.png must not be published")
    if not (DIST / "og-ja.jpg").exists():
        errors.append("Japanese share image og-ja.jpg is missing")
    for page in DIST.rglob("*.html"):
        page_text = page.read_text(encoding="utf-8")
        if "/og.png" in page_text:
            errors.append(f"Old share image is referenced: {page}")
        # Site asistanı kaldırıldı; hiçbir sayfa onu yüklememeli.
        if "site-assistant" in page_text:
            errors.append(f"Removed site assistant is still loaded: {page}")
    if any(DIST.rglob("site-assistant*")):
        errors.append("Removed site assistant files are still published")
    if (DIST / ".vite").exists():
        errors.append("Build manifest must not be published")

    # Bilinmeyen adreste sitenin kendi 404 sayfası; dizine girmez.
    not_found = DIST / "404.html"
    if not not_found.exists() or '<meta name="robots" content="noindex">' not in not_found.read_text(encoding="utf-8"):
        errors.append("404.html is missing or indexable")
    # Alt sayfaların menüsü yeni ana sayfayla aynı: deneme düğmesi #deneme, eski bölüm adları yok.
    for page in (DIST / "content" / "index.html", DIST / "rehber" / "index.html", DIST / "en" / "content" / "index.html"):
        static_text = page.read_text(encoding="utf-8")
        if 'href="/#deneme"' not in static_text and 'href="/en/#deneme"' not in static_text:
            errors.append(f"Static header trial button must go to #deneme: {page}")
        if "/how-it-works/" in static_text or "/ecosystem/" in static_text or "/downloads/" in static_text:
            errors.append(f"Static page still links to old subpages: {page}")
    for page in DIST.rglob("*.html"):
        visible = page.read_text(encoding="utf-8")
        if "Codex" in visible:
            errors.append(f"Internal tool name is shown: {page}")
        if page.parts[len(DIST.parts)] == "rehber" and "₺" in visible:
            errors.append(f"Guide states a price; the stores show it: {page}")

    root_page = (DIST / "index.html").read_text(encoding="utf-8")
    if '<script type="application/ld+json">' not in root_page or '"SoftwareApplication"' not in root_page:
        errors.append("SoftwareApplication schema is missing from the Turkish home page")
    # Arama sonucundaki site adı: Türkçe marka adı WebSite şemasında ve uygulama şemasında.
    if '"@type":"WebSite","name":"AliKa Ebeveyn Kontrolü"' not in root_page:
        errors.append("WebSite schema with the Turkish brand name is missing from the Turkish home page")
    if '"@type":"SoftwareApplication","name":"AliKa Ebeveyn Kontrolü"' not in root_page:
        errors.append("Turkish home page schema does not use the Turkish brand name")
    for page in [DIST / "rehber" / "index.html", DIST / "okullar" / "index.html", DIST / "content" / "index.html"]:
        if page.exists() and "— AliKa Ebeveyn Kontrolü</title>" not in page.read_text(encoding="utf-8"):
            errors.append(f"Turkish page title does not end with the brand name: {page}")
    content_text_tr = (DIST / "content" / "index.html").read_text(encoding="utf-8")
    if '<meta property="og:image" content="https://www.alika.tr/og.jpg"' not in content_text_tr:
        errors.append("Share image is missing from the content page")
    if "AliKa: Kısıtlamıyoruz, planlıyoruz" not in root_page:
        errors.append("Turkish home page is not pre-rendered with the campaign message")
    if "Windows satın alımı Android’i kapsamaz" not in root_page:
        errors.append("Windows-only Store purchase scope is missing from the Turkish home page")
    if re.search(r'name="robots" content="[^"]*noindex', root_page, re.I):
        errors.append("Turkish home page must not be noindex")

    # Yapay zekâ aramasında görünürlük: AliKa nedir? sayfası, llms.txt ve robots.txt.
    about_page = DIST / "alika-nedir" / "index.html"
    about_text = about_page.read_text(encoding="utf-8") if about_page.exists() else ""
    for marker in ('"@type":"Organization"', '"@type":"SoftwareApplication"', '"@type":"FAQPage"', '"@type":"HowTo"', '<link rel="canonical" href="https://www.alika.tr/alika-nedir/"'):
        if marker not in about_text:
            errors.append(f"AliKa nedir? page is missing {marker}")
    if about_text.count('"@type":"HowTo"') != 2:
        errors.append("AliKa nedir? page must carry the Windows and Android HowTo schemas")
    for match in re.findall(r'<script type="application/ld\+json">(.*?)</script>', about_text, re.S):
        json.loads(match)
    if "/alika-nedir/</loc>" not in sitemap_text:
        errors.append("Sitemap must list /alika-nedir/")
    # İngilizce sürüm: aynı şemalar, İngilizce dil etiketi ve Türkçe sayfaya karşılıklı bağlantı.
    about_en_page = DIST / "en" / "what-is-alika" / "index.html"
    about_en_text = about_en_page.read_text(encoding="utf-8") if about_en_page.exists() else ""
    for marker in ('<html lang="en">', '"@type":"Organization"', '"@type":"SoftwareApplication"', '"@type":"FAQPage"', '<link rel="canonical" href="https://www.alika.tr/en/what-is-alika/"', 'href="/alika-nedir/"'):
        if marker not in about_en_text:
            errors.append(f"What is AliKa? page is missing {marker}")
    if about_en_text.count('"@type":"HowTo"') != 2:
        errors.append("What is AliKa? page must carry the Windows and Android HowTo schemas")
    for match in re.findall(r'<script type="application/ld\+json">(.*?)</script>', about_en_text, re.S):
        json.loads(match)
    if 'href="/en/what-is-alika/"' not in about_text:
        errors.append("AliKa nedir? page must link to the English version")
    if "/en/what-is-alika/</loc>" not in sitemap_text:
        errors.append("Sitemap must list /en/what-is-alika/")
    # Sahte puan ya da yorum şeması yayımlanmaz; övgü bağımsız kaynaklardan gelir.
    for page in DIST.rglob("*.html"):
        if re.search(r'"@type":"(AggregateRating|Review)"', page.read_text(encoding="utf-8")):
            errors.append(f"Rating or review schema must not be published: {page}")
    llms = (DIST / "llms.txt").read_text(encoding="utf-8") if (DIST / "llms.txt").exists() else ""
    if not llms.startswith("# AliKa\n\n> ") or "https://www.alika.tr/alika-nedir/" not in llms or "https://www.alika.tr/en/what-is-alika/" not in llms:
        errors.append("llms.txt is missing or malformed")
    robots = (DIST / "robots.txt").read_text(encoding="utf-8")
    for bot in ("Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "*"):
        if f"User-agent: {bot}\nAllow: /\n" not in robots:
            errors.append(f"robots.txt must allow {bot}")
    indexnow_key = json.loads((ROOT / "src" / "data" / "indexnow.json").read_text(encoding="utf-8")).get("key", "")
    if not re.fullmatch(r"[a-f0-9]{32}", indexnow_key):
        errors.append("indexnow.json: key must be 32 lowercase hex characters")
    elif not (DIST / f"{indexnow_key}.txt").exists() or (DIST / f"{indexnow_key}.txt").read_text(encoding="utf-8") != indexnow_key:
        errors.append("IndexNow key file is missing or does not contain only the key")
    if "Disallow" in robots or "Sitemap: https://www.alika.tr/sitemap.xml" not in robots:
        errors.append("robots.txt must not disallow anything and must name the sitemap")

    check_store_cid(errors)
    social_footer_pages = check_social(errors, home_bundle_text)

    forbidden = re.compile(r"(google-analytics|googletagmanager|facebook\.net|hotjar|segment\.com)", re.I)
    for page in (*DIST.rglob("*.html"), *(DIST / "assets").glob("*.js")):
        if forbidden.search(page.read_text(encoding="utf-8")):
            errors.append(f"Tracker marker in {page}")

    # Ziyaretçiyi GitHub deposuna götüren bağlantı ve içerik üretim yöntemi notu sitede yer almaz.
    # (Nunito lisans metni /assets/brand/OFL.txt kendi kaynak adresini taşır; sayfa değildir.)
    # Firebase giriş paketi sağlayıcı adını tırnak içinde yalın "github.com" olarak taşır; bu bir bağlantı
    # değildir. Tırnakla çevrili yalın ad dışındaki her github.com (ör. https://github.com/...) yakalanır.
    hidden_mentions = re.compile(r"((?<![`'\"])github\.com|github\.com(?![`'\"])|yapay zekâ ile|prepared with AI|human-reviewed|insan incelemesinden geçtiği|insan incelemesi yapılmadı|insan incelemesi ve)", re.I)
    for page in (*DIST.rglob("*.html"), *DIST.rglob("*.json"), *(DIST / "assets").glob("*.js")):
        if hidden_mentions.search(page.read_text(encoding="utf-8")):
            errors.append(f"GitHub link or AI-production note in {page}")
    analytics_summary = check_analytics(errors, token)

    if errors:
        print("\n".join(f"ERROR: {error}" for error in errors))
        raise SystemExit(1)
    print(
        f"OK: {expected_pages} localized pages (9 new homes, 9 catalogues, 72 redirects), "
        f"{len(guide_pages)} Turkish guide pages, verified catalog downloads, fixed legal routes, local links and tracker fence"
    )
    print(f"OK: social links in 9 home footers + schema sameAs and {social_footer_pages} static page footers; {analytics_summary}")


if __name__ == "__main__":
    main()
