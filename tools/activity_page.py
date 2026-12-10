"""/etkinlikler/gorsel-mantik/: ilkokul görsel etkinlik paketinden örnek sorular.

Sorular içerik deposundaki gerçek paketten okunur ve uygulamanın çizim ölçüleriyle SVG olarak basılır
(AliKa Android VisualTilesView.kt / Windows visual_choice.py ile aynı çokgenler ve renkler).
Her örnek gözle denetlenmiştir; sorunun içeriği ya da cevabı değişirse derleme durur ve yeniden bakılır.
"""
from __future__ import annotations

import hashlib
import html
import json
import math
from pathlib import Path

ACTIVITY_PATH = "etkinlikler/gorsel-mantik"
ACTIVITY_UPDATED = ("2026-12-10", "10 Aralık 2026")
ACTIVITY_TITLE = "Görsel Mantık ve Örüntü Etkinlikleri (6–10 Yaş)"
ACTIVITY_DESCRIPTION = "Simetri, döndürme, sıradakini bulma ve farklı olanı seçme etkinlikleri: cevaplı örnek sorular ve yazdırılabilir sayfa."
PACK = Path("ilkokul") / "gorsel-etkinlikler" / "ilkokul-gorsel-renkli-6-10.jsonl"

COLORS = {"red": "#D55E00", "orange": "#E69F00", "yellow": "#F0E442", "green": "#009E73", "blue": "#0072B2", "pink": "#CC79A7"}
COLOR_NAMES = {"red": "kırmızı", "orange": "turuncu", "yellow": "sarı", "green": "yeşil", "blue": "mavi", "pink": "pembe"}
SHAPE_NAMES = {"square": "kare", "diamond": "baklava", "triangle": "üçgen", "arrow": "ok", "corner": "köşe parçası",
               "star": "yıldız", "heart": "kalp", "circle": "daire"}
INK, CELL_LINE, FRAME_LINE = "#15202B", "#C9D1DE", "#3E4C66"


def _star() -> list[tuple[float, float]]:
    points = []
    for i in range(10):
        radius = 0.38 if i % 2 == 0 else 0.17
        angle = math.radians(-90 + 36 * i)
        points.append((0.5 + radius * math.cos(angle), 0.53 + radius * math.sin(angle)))
    return points


def _heart() -> list[tuple[float, float]]:
    raw = []
    for i in range(32):
        t = 2 * math.pi * i / 32
        raw.append((16 * math.sin(t) ** 3, -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    xs, ys = [p[0] for p in raw], [p[1] for p in raw]
    scale = 0.72 / max(max(xs) - min(xs), max(ys) - min(ys))
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [(0.5 + (x - cx) * scale, 0.52 + (y - cy) * scale) for x, y in raw]


OUTLINES = {
    "square": [(0.18, 0.18), (0.82, 0.18), (0.82, 0.82), (0.18, 0.82)],
    "diamond": [(0.5, 0.12), (0.88, 0.5), (0.5, 0.88), (0.12, 0.5)],
    "triangle": [(0.5, 0.14), (0.86, 0.82), (0.14, 0.82)],
    "arrow": [(0.5, 0.12), (0.86, 0.5), (0.64, 0.5), (0.64, 0.88), (0.36, 0.88), (0.36, 0.5), (0.14, 0.5)],
    "corner": [(0.14, 0.14), (0.14, 0.86), (0.86, 0.86)],
    "star": _star(),
    "heart": _heart(),
}

ASK_RULE = "Örneklerde karta ne olmuş? Aynısı soru kartına olursa hangisi çıkar?"

# Örnek sorular: (kimlik, denetlenen içeriğin özeti, başlık, ne yapılacağı, cevabın açıklaması).
SAMPLES: tuple[tuple[str, str, str, str, str], ...] = (
    ("visual-colour-0051", "69b4a2d1abad", "Sağ–sol ayna", ASK_RULE,
     "Kart aynaya tutulmuş gibi sağ ile sol yer değiştiriyor: sağ alttaki yıldız sol alta geçer."),
    ("visual-colour-0101", "c9cea733850b", "Çeyrek dönüş", ASK_RULE,
     "Kart saat yönünde çeyrek tur dönüyor: ortadaki mavi kare yerinde kalır, sol alttaki yeşil kare sol üste gider."),
    ("visual-colour-0155", "74f7683c156e", "Kaydırma", ASK_RULE,
     "Bütün şekiller bir kare sağa kayıyor."),
    ("visual-colour-0205", "75480a67b971", "İki kartı birleştirme", "Örneklerde iki karttan nasıl tek kart çıkmış? Soru için doğru olanı seçin.",
     "İki karttaki bütün şekiller yerleri değişmeden tek kartta toplanır: iki mavi kalp, turuncu üçgen, sarı üçgen ve sarı kalp."),
    ("visual-colour-0330", "2c26586a074b", "Sıradaki hareket", "Sırada hangi kart var?",
     "Baklava saat yönünde kenarların ortasını dolaşıyor: sağ, alt, sol; sırada üst var."),
    ("visual-colour-0380", "85aabc10b000", "Sıradaki büyüme", "Sırada hangi kart var?",
     "Her adımda boş bir köşeye bir kalp ekleniyor; dördüncü kartta dört köşe de dolu."),
    ("visual-colour-0451", "cb3ef97ef90b", "Farklı sayıda olan", "Örneğe bakın. Aşağıdaki dört karttan hangisi diğerlerinden farklı?",
     "Diğer üç kartta ikişer şekil var, B kartında üç. Renge ve şekle değil sayıya bakılır."),
    ("visual-colour-0530", "6a94d2cbb551", "Renk ve şekil tablosu", "Tablodaki boş yere hangi kart gelir?",
     "Her satırda aynı şekil, her sütunda aynı renk var: boş yere sarı yıldız gelir."),
)

# Paketteki etkinlik türleri, uygulamadaki dört soru biçimine göre.
GROUPS = (
    ("Benzerlik: örnekteki kuralı uygula", (
        "renk değiştirme", "şekil değiştirme", "sağ–sol ayna", "üst–alt ayna", "çeyrek dönüş", "yarım dönüş", "kaydırma",
        "aşağı düşürme", "iki kartı birleştirme", "ortak parçayı bulma", "parça çıkarma", "dolu ve boş", "yarısını tamamlama")),
    ("Sıradaki ne?", ("sıradaki hareket", "sıradaki dönüş", "sıradaki büyüme", "sıradaki renk")),
    ("Farklı olanı bul", ("farklı değişen", "farklı sayı", "farklı simetri", "farklı ayna")),
    ("Tabloyu tamamla", ("renk ve şekil tablosu", "dönüşüm tablosu", "üst üste koyma tablosu")),
)


def figure_svg(figure: dict, label: str) -> str:
    size, rows = 96, int(figure["rows"])
    cell = (size - 4) / rows
    parts = [f'<svg class="tile-card" viewBox="0 0 {size} {size}" role="img" aria-label="{html.escape(label)}">',
             f'<rect x="0" y="0" width="{size}" height="{size}" fill="#fff"/>']
    for i in range(rows * rows):
        x, y = 2 + i % rows * cell, 2 + i // rows * cell
        parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{cell:.2f}" height="{cell:.2f}" fill="none" stroke="{CELL_LINE}"/>')
    parts.append(f'<rect x="2" y="2" width="{size - 4}" height="{size - 4}" fill="none" stroke="{FRAME_LINE}" stroke-width="2"/>')
    stroke = max(1.5, cell * 0.04)
    for tile in figure.get("tiles", []):
        x, y = 2 + tile["cell"] % rows * cell, 2 + tile["cell"] // rows * cell
        style = f'fill="{COLORS[tile["color"]]}" stroke="{INK}" stroke-width="{stroke:.2f}" stroke-linejoin="round"'
        if tile["shape"] == "circle":
            parts.append(f'<circle cx="{x + cell / 2:.2f}" cy="{y + cell / 2:.2f}" r="{0.34 * cell:.2f}" {style}/>')
            continue
        outline = OUTLINES[tile["shape"]]
        for _ in range(tile.get("turn", 0)):
            outline = [(1 - py, px) for px, py in outline]
        points = " ".join(f"{x + px * cell:.2f},{y + py * cell:.2f}" for px, py in outline)
        parts.append(f'<polygon points="{points}" {style}/>')
    axis = figure.get("axis")
    if axis:
        line = f'x1="{size / 2}" y1="0" x2="{size / 2}" y2="{size}"' if axis == "vertical" else f'x1="0" y1="{size / 2}" x2="{size}" y2="{size / 2}"'
        parts.append(f'<line {line} stroke="{INK}" stroke-width="3" stroke-dasharray="6 4"/>')
    parts.append("</svg>")
    return "".join(parts)


def describe(figure: dict) -> str:
    """Ekran okuyucu metni: karttaki şekiller, satır ve sütunlarıyla."""
    rows = int(figure["rows"])
    items = [
        f'{tile["cell"] // rows + 1}. satır {tile["cell"] % rows + 1}. sütunda {COLOR_NAMES[tile["color"]]} {SHAPE_NAMES[tile["shape"]]}'
        for tile in figure.get("tiles", [])
    ]
    return ", ".join(items) or "boş kart"


def _card(figure: dict, extra: str = "") -> str:
    return f'<span class="tile-slot{extra}">{figure_svg(figure, describe(figure))}</span>'


UNKNOWN = '<span class="tile-slot tile-unknown" role="img" aria-label="Bulunacak kart">?</span>'


def prompt_html(choice: dict) -> str:
    mode = choice["mode"]
    if mode == "analogy":
        lines = []
        for example in choice["examples"]:
            inputs = '<span class="tile-op">+</span>'.join(_card(f) for f in example["inputFigures"])
            lines.append(f'<div class="tile-row">{inputs}<span class="tile-op" aria-label="dönüşür">→</span>{_card(example["outputFigure"])}</div>')
        inputs = '<span class="tile-op">+</span>'.join(_card(f) for f in choice["inputFigures"])
        lines.append(f'<div class="tile-row tile-question">{inputs}<span class="tile-op" aria-label="dönüşür">→</span>{UNKNOWN}</div>')
        return "".join(lines)
    if mode == "sequence":
        return f'<div class="tile-row tile-question">{"".join(_card(f) for f in choice["frames"])}{UNKNOWN}</div>'
    if mode == "matrix":
        cells = choice["cells"]
        side = 2 if len(cells) == 3 else 3
        return f'<div class="tile-matrix tile-matrix-{side}">{"".join(_card(f) for f in cells)}{UNKNOWN}</div>'
    if mode == "odd":
        example = choice["example"]
        cards = "".join(_card(f, " tile-odd" if i == example["odd"] else "") for i, f in enumerate(example["figures"]))
        return f'<p class="tile-caption">Çözülmüş örnek: farklı olan kart çerçeveli.</p><div class="tile-row">{cards}</div>'
    raise ValueError(f"Bilinmeyen soru biçimi: {mode}")


def load_pack(content_root: Path) -> dict[str, dict]:
    questions = {}
    for line in (content_root / PACK).read_text(encoding="utf-8").splitlines():
        row = json.loads(line)
        if row.get("type") == "question":
            questions[row["id"]] = row
    return questions


def checked_question(questions: dict[str, dict], question_id: str, digest: str) -> dict:
    question = questions[question_id]
    payload = json.dumps([question["visualChoice"], question["correct"]], sort_keys=True)
    if hashlib.sha256(payload.encode()).hexdigest()[:12] != digest:
        raise ValueError(f"{question_id} değişmiş: örneği gözle yeniden denetleyip özetini güncelleyin.")
    return question


def sample_html(number: int, question: dict, title: str, task: str, answer: str) -> str:
    choice = question["visualChoice"]
    options = "".join(
        f'<li><span class="tile-letter">{"ABCD"[i]}</span>{_card(option["figure"])}</li>'
        for i, option in enumerate(choice["options"])
    )
    return (
        f'<section class="tile-sample" id="ornek-{number}"><h3>{number}. {html.escape(title)}</h3><p>{html.escape(task)}</p>'
        f'{prompt_html(choice)}<ol class="tile-options">{options}</ol>'
        f'<details><summary>Cevabı göster</summary><p><strong>{"ABCD"[question["correct"]]}</strong> — {html.escape(answer)}</p></details></section>'
    )


def activity_body(content_root: Path) -> str:
    """Çocuğun da bakacağı sayfa: /ders/ gibi mağaza bağlantısı ve satış dili yok."""
    questions = load_pack(content_root)
    samples = "".join(
        sample_html(n, checked_question(questions, qid, digest), title, task, answer)
        for n, (qid, digest, title, task, answer) in enumerate(SAMPLES, 1)
    )
    groups = "".join(
        f'<section><h3>{html.escape(name)}</h3><p>{html.escape(", ".join(types).capitalize())}.</p></section>' for name, types in GROUPS
    )
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article">
        <nav class="guide-breadcrumb" aria-label="Sayfa yolu"><a href="/">AliKa</a><span>›</span><a href="/rehber/">Rehberler</a></nav>
        <header>
          <p class="eyebrow">6–10 yaş · Okuma gerektirmez</p>
          <h1>Görsel mantık ve örüntü etkinlikleri</h1>
          <p class="guide-lede">Karta bak, kuralı bul, doğru seçeneği işaretle. Aşağıda AliKa’nın ilkokul etkinlik paketinden {len(SAMPLES)} örnek soru var; ekrandan birlikte çözebilir ya da yazdırıp kâğıtta işaretleyebilirsiniz.</p>
          <p class="guide-updated">Son güncelleme: <time datetime="{ACTIVITY_UPDATED[0]}">{ACTIVITY_UPDATED[1]}</time></p>
          <p class="guide-disclosure"><strong>Ön sürüm:</strong> Etkinlik paketi çocuklarla henüz denenmedi; yaş aralığı hazırlayanların tahminidir. Bir zekâ testi ya da sınav hazırlık materyali değildir. Sayfayı AliKa’nın geliştiricisi ErenKa Software hazırlamıştır.</p>
        </header>
        <section class="guide-print tile-samples" id="ornekler">
          <h2>Örnek sorular</h2>
          <p class="tile-sheet-note">Ad: ______________ · Her soruda bir seçeneği işaretleyin. AliKa görsel etkinlik örnekleri (ön sürüm), alika.tr/etkinlikler/gorsel-mantik</p>{samples}
          <button class="button guide-print-button" type="button" onclick="document.body.classList.add('print-plan');window.print();document.body.classList.remove('print-plan')">Soruları yazdırın</button>
        </section>
        <section><h2>Evde nasıl çözülür?</h2>
          <p>Kuralı siz söylemeyin; “İlk karttan ikincisine ne değişti?” diye sorun ve çocuğun anlatmasını bekleyin.</p>
          <p>Yanlış seçeneği hemen düzeltmeyin. Seçtiği kartı örnekle yan yana koyup neresinin uymadığını birlikte bakın.</p>
          <p>Birkaç soru yeter; sıkıldığında bırakıp başka gün devam edin.</p>
        </section>
        <section><h2>Paketteki etkinlik türleri</h2><p>Pakette 600 soru vardır; 2×2, 3×3 ve 4×4 kartlarla kolaydan zora gider.</p>{groups}</section>
        <section class="inline-links"><h2>AliKa’da kullanmak</h2>
          <p>Paketi <a href="/icerik/#ilkokul">İçerik sayfasından</a> indirip AliKa’ya eklersiniz; çocuk soruları kendi ekranında çözer ve ek süre, sizin koyduğunuz kurala göre verilir. AliKa Windows 1.2.12 ya da Android 0.3.12 ve sonrası gerekir.</p>
        </section>
      </article>
    </main>
    """
