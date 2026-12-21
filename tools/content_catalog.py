from __future__ import annotations

import hashlib
import json
import re
import shutil
import zipfile
from collections import defaultdict
from pathlib import Path


COUNTRY_NAMES = {"turkiye": "Türkiye", "japonya": "Japonya", "kore": "Güney Kore"}
# Sitede yalnız çalışma verisi hazır olan ders kapsamı yayımlanır: Türkiye ortaokul (5–8),
# Japonya ortaokul (中学校 1–3 = 7–9. sınıf) ve Güney Kore ortaokul (중학교 1–3 = 7–9. sınıf).
# İlkokul görsel etkinlikleri ve oyun paketleri ders kapsamı değildir; ayrı bölümlerde sunulur.
PUBLISHED_GRADES = {
    "turkiye": frozenset({5, 6, 7, 8}),
    "japonya": frozenset({7, 8, 9}),
    "kore": frozenset({7, 8, 9}),
}
# Ön hazırlık sınıfları: Güney Kore 9. sınıf (중3) 2022 programına Mart 2027'de (2027학년도) geçer;
# 2026'da 중3 hâlâ 2015 programıyla okur. Paketler yayımlanır ama sayfada ön hazırlık notuyla gösterilir.
PREVIEW_GRADES = {"kore": frozenset({9})}
# LGS deneme paketi ders paketlerinden ayrıdır (başlıkta assessment.kind: lgs-deneme).
LGS_FOLDER = "lgs-2027"
# LGS 2028 hazırlık (7. sınıf) iki parçadır: deneme paketi (assessment.kind: lgs-deneme) ve ünite setleri
# (assessment yok, sorularda lgsSet). İkisi de ders kapsamına girmez; ayrı bölümde, ayrı ZIP'lerle sunulur.
LGS_PREP_FOLDERS = {"lgs-2028": "lgs-prep-exam", "lgs-2028-unite-setleri": "lgs-prep-units"}
# Ders kartlarının sırası; listede olmayan ders sona, adına göre gelir.
SUBJECT_ORDER = (
    "turkce", "matematik", "fen-bilimleri", "sosyal-bilgiler", "inkilap-tarihi", "ingilizce",
    "din-kulturu-ve-ahlak-bilgisi", "din-kulturu", "bilisim-teknolojileri", "teknoloji-ve-tasarim",
    "sugaku", "rika", "kokugo", "eigo", "shakai-chiri", "shakai-rekishi", "shakai-komin",
    "suhak", "gwahak", "gugeo", "yeongeo", "sahoe", "yeoksa",
)
# Japonya'da 社会'nin üç alanı ayrı klasör ve pakettir ama paket başlığındaki ders aynıdır (社会);
# kartlarda ayırt edilebilmeleri için alan adıyla gösterilir. MANIFEST ve paket başlığı değişmez.
SUBJECT_TITLES = {
    "shakai-chiri": "社会（地理的分野）",
    "shakai-rekishi": "社会（歴史的分野）",
    "shakai-komin": "社会（公民的分野）",
}
GAME_SLUGS = ("word-wheel", "name-city")
GAME_LANGS = ("tr", "en", "de", "es", "fr", "pt", "ru", "ja", "ko")
GAME_PATH = re.compile(r"^games/(?P<slug>[a-z0-9-]+)/dist/(?P<lang>[a-z]{2})/(?P<band>[a-z]+)\.alika-game$")
PRIMARY_MIN_WINDOWS = "1.2.25"
PRIMARY_MIN_ANDROID = "0.3.21"
PRIMARY_NARRATION = "narration"
PRIMARY_LESSON_KINDS = ("yas", "bilsem")
# Uygulama sürüm gereksinimleri (içerik deposu README'si): AMI/şekil ve LGS deneme Android 0.3.11 /
# Windows 1.2.12 ister; ilkokul visualChoice v3 kartlarını yayımlanmış Android sürümü henüz çizemez.
REQUIREMENTS = {
    "lessons": {"windows": "1.2.12", "android": "0.3.11"},
    "lgs": {"windows": "1.2.12", "android": "0.3.11"},
    # İki öbekli TYMM kodları ve lgsSet Windows 1.2.15'te; Android'de 0.3.19'dan beri (10 Aralık 2026'da cihazda denendi).
    "lgsPrep": {"windows": "1.2.15", "android": "0.3.19"},
    # İlkokul yaş paketleri (yaş seçimi, sesli 6+, ilkokul soru süzgeci) gelince yükseltildi: eski Windows ≥1.2.12
    # yaş kuralı bilmeden bütün ``primary`` girdilerini indiriyordu (istek 05 yanıtı). Sürümler, ilkokul süzgeci
    # düzeltmesini (istek 09: ilkokulda 5+ sınıf dışlanır, kütüphane kartı yaşa göre) taşıyan mağaza sürümleridir;
    # YAYIN GÜNÜ incelemesi biten gerçek sürüm numarasıyla doğrulanmalı.
    "primary": {"windows": PRIMARY_MIN_WINDOWS, "android": PRIMARY_MIN_ANDROID},
    "games": {"windows": "1.2.12", "android_tv": "in-app"},
}
FIXED_ZIP_TIME = (2026, 9, 1, 0, 0, 0)


def _published(country_slug: str, grade: object) -> bool:
    return grade in PUBLISHED_GRADES.get(country_slug, frozenset())


def _preview_flag(country_slug: str, grade: object) -> dict:
    """Ön hazırlık sınıfının kartlarına "preview": true ekler; diğer kayıtlar (Türkiye, Japonya) değişmez."""
    return {"preview": True} if grade in PREVIEW_GRADES.get(country_slug, frozenset()) else {}


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        while chunk := handle.read(1024 * 1024):
            digest.update(chunk)
    return digest.hexdigest()


def _read_package(path: Path) -> dict:
    notes = questions = 0
    pack: dict | None = None
    with path.open("r", encoding="utf-8-sig") as handle:
        for raw in handle:
            if not raw.strip():
                continue
            row = json.loads(raw)
            kind = row.get("type")
            if kind == "pack" and pack is None:
                pack = row
            elif kind == "note":
                notes += 1
            elif kind == "question":
                questions += 1
    if not pack:
        raise ValueError(f"Paket satırı yok: {path}")
    return {"pack": pack, "notes": notes, "questions": questions}


def _copy(source: Path, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)


def _package_label(theme: str, grade: int, subject: str, subject_title: str | None = None) -> str:
    """'8. Sınıf Matematik — 1. Dönem — Üslü İfadeler' → '1. Dönem — Üslü İfadeler'.

    Japonya: '数学 中1（前半）：正の数と負の数' → '中1（前半）：正の数と負の数'; '社会 地理的分野 中1：…' → '中1：…'
    (alan adı kart başlığında 社会（地理的分野）olarak durur).
    Güney Kore: '수학 중1 · 1' → '중1 · 1'; '수학 중3 · 1 · 2027학년도 미리 보기' → '중3 · 1 · 2027학년도 미리 보기'.
    """
    prefix = f"{grade}. Sınıf {subject} — "
    if theme.startswith(prefix):
        return theme[len(prefix):]
    if not theme.startswith(f"{subject} ") or subject_title is None:
        return theme
    rest = theme[len(subject) + 1:]
    field = subject_title[len(subject) + 1:-1] if subject_title != subject else ""
    return rest[len(field) + 1:] if field and rest.startswith(f"{field} ") else rest


def _katalog_packages(content_root: Path, data_output: Path) -> list[dict]:
    """KATALOG.json'daki ders ve LGS paketlerini hash ve sayım denetimiyle okur, siteye kopyalar."""
    katalog = json.loads((content_root / "KATALOG.json").read_text(encoding="utf-8"))
    rows: list[dict] = []
    for entry in katalog["paketler"]:
        source = content_root / entry["yol"]
        rel = Path(entry["yol"])
        country_slug, grade_slug, folder, filename = rel.parts
        if _sha256(source) != entry["sha256"]:
            raise ValueError(f"Paket hash'i KATALOG.json ile eşleşmiyor: {rel}")
        parsed = _read_package(source)
        pack = parsed["pack"]
        if parsed["questions"] != entry["soru"] or parsed["notes"] != entry["not"]:
            raise ValueError(f"Paket sayımları KATALOG.json ile eşleşmiyor: {rel}")
        if pack.get("publishBlocked") is True or pack.get("publishReady") is not True:
            raise ValueError(f"Paket yayıma hazır değil: {rel}")
        if pack.get("humanReviewed") is not False or entry["reviewStatus"] != "ai-verified":
            raise ValueError(f"Paket inceleme beyanı beklenmiyor: {rel}")
        grade = int(entry["sinif"])
        is_lgs = folder == LGS_FOLDER
        if is_lgs and (pack.get("assessment") or {}).get("kind") != "lgs-deneme":
            raise ValueError(f"LGS paketi deneme olarak işaretli değil: {rel}")
        prep_kind = LGS_PREP_FOLDERS.get(folder)
        if prep_kind == "lgs-prep-exam" and (pack.get("assessment") or {}).get("kind") != "lgs-deneme":
            raise ValueError(f"LGS hazırlık deneme paketi deneme olarak işaretli değil: {rel}")
        if prep_kind == "lgs-prep-units" and pack.get("assessment"):
            raise ValueError(f"Ünite seti paketi assessment taşımamalı: {rel}")
        if not _published(country_slug, grade):
            continue
        _copy(source, data_output / rel)
        subject = entry["ders"]
        subject_title = SUBJECT_TITLES.get(folder, subject) if country_slug == "japonya" else subject
        rows.append({
            "country_slug": country_slug,
            "country": COUNTRY_NAMES[country_slug],
            "country_code": str(pack.get("country") or "TR").upper(),
            "grade_slug": grade_slug,
            "grade": grade,
            "kind": "lgs" if is_lgs else prep_kind or "lesson",
            "subject_slug": folder,
            "subject": subject,
            "subject_title": subject_title,
            "language": str(pack.get("lang") or "tr"),
            "package_id": entry["paketId"],
            "title": subject if is_lgs or prep_kind else _package_label(
                str(pack.get("theme") or filename), grade, subject,
                subject_title if country_slug in ("japonya", "kore") else None,
            ),
            "filename": filename,
            "download_url": f"/icerik/veri/{rel.as_posix()}",
            "sha256": entry["sha256"],
            "size_bytes": source.stat().st_size,
            "notes": parsed["notes"],
            "questions": parsed["questions"],
            "schema_version": entry["schemaVersion"],
            "package_version": str(pack.get("version") or "1"),
            "curriculum": entry["curriculum"],
            "review_status": entry["reviewStatus"],
            "human_reviewed": False,
            "license": str(pack.get("license") or ""),
            "source_path": source,
        })
    return rows


def _primary_packages(content_root: Path, data_output: Path) -> list[dict]:
    """İlkokul ``primary`` girdileri (içerik deposu KATALOG.json ``ilkokul``):

    - ``gorsel-etkinlikler``: dilden bağımsız görsel etkinlik paketi (Question/Note sözleşmesi dışında).
    - ``yas``: yaş paketleri (6+, 7+, 8+, 9+; her yaşta altı beceri alanı, 6+'da dört ilk okuma paketi).
    - ``bilsem``: BİLSEM tarzı düşünme soruları (6–9 yaş tek paket; uygulama soruları yaşa göre süzer).
    - ``narration``: yaş paketinin anlatım sesi ZIP'i (narration-assets.json + MP3). Uygulama ders paketi gibi
      içe aktarmaz; aynı yaş kuralıyla ayrı plandan kurar (Windows/Android ``narration_plan``).
    Uygulamalar ``age_min <= primary_age <= age_max`` ile seçer (shared/primary_age_table.json; 9 = 9 ve üstü).
    """
    katalog = json.loads((content_root / "KATALOG.json").read_text(encoding="utf-8"))
    rows: list[dict] = []
    for entry in katalog.get("ilkokul") or []:
        source = content_root / entry["yol"]
        rel = Path(entry["yol"])
        if _sha256(source) != entry["sha256"]:
            raise ValueError(f"İlkokul paketi hash'i KATALOG.json ile eşleşmiyor: {rel}")
        age_min, age_max = entry["yas"]
        common = {
            "package_id": entry["paketId"],
            "kind": entry["tur"],
            "age_min": age_min,
            "age_max": age_max,
        }
        if entry["tur"] == PRIMARY_NARRATION:
            with zipfile.ZipFile(source) as archive:
                assets = json.loads(archive.read("narration-assets.json").decode("utf-8")).get("assets") or []
            if len(assets) != entry["dosya"]:
                raise ValueError(f"Anlatım sesi dosya sayısı KATALOG.json ile eşleşmiyor: {rel}")
            _copy(source, data_output / rel)
            rows.append({
                **common,
                "language": "tr",
                "filename": rel.name,
                "download_url": f"/icerik/veri/{rel.as_posix()}",
                "sha256": entry["sha256"],
                "size_bytes": source.stat().st_size,
                "files": len(assets),
                "human_reviewed": False,
            })
            continue
        parsed = _read_package(source)
        if parsed["questions"] != entry["soru"]:
            raise ValueError(f"İlkokul paketi soru sayısı KATALOG.json ile eşleşmiyor: {rel}")
        if entry["tur"] != "gorsel-etkinlikler":
            _copy(source, data_output / rel)
        public, bundle = ({"_source": source} if entry["tur"] == "gorsel-etkinlikler" else {}), {}
        if entry["tur"] in PRIMARY_LESSON_KINDS:
            public = {"grade": entry.get("sinif"), "subject": entry.get("ders"), "title": entry.get("baslik"),
                      "notes": parsed["notes"]}
            # Demet manifesti (_write_bundle) için: BİLSEM'in yaş sınıfı yok, paket satırındaki grade yazılır.
            bundle = {"grade": parsed["pack"].get("grade"), "license": parsed["pack"].get("license"),
                      "country": "Türkiye", "country_code": "TR", "subject_slug": f"ilkokul-{entry['tur']}",
                      "source_path": data_output / rel}
        rows.append({
            **common,
            "language": entry["lang"],
            **public,
            "filename": rel.name,
            "download_url": f"/icerik/veri/{rel.as_posix()}",
            "sha256": entry["sha256"],
            "size_bytes": source.stat().st_size,
            "questions": parsed["questions"],
            "review_status": entry["reviewStatus"],
            "human_reviewed": False,
            "child_tested": False,
            **({"_bundle": bundle} if bundle else {}),
        })
    # The source validators keep the language-neutral visual contract separate.
    # Publish a single collection with a common audio fallback for AliKa 0.3.21.
    visuals = [r for r in rows if r["kind"] == "gorsel-etkinlikler"]
    tests = [r for r in rows if r["kind"] == "bilsem"]
    if len(visuals) != 1 or len(tests) != 1:
        raise ValueError("Bir görsel kaynak ve bir BİLSEM kaynağı bekleniyor")
    visual, test = visuals[0], tests[0]
    path = test["_bundle"]["source_path"]
    blocks = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    other = [json.loads(line) for line in visual["_source"].read_text(encoding="utf-8").splitlines() if line.strip()]
    header, icons = blocks[0], other[0]
    if any(q["type"] != "question" or not q.get("visualChoice") or q.get("grade") for q in other[1:]):
        raise ValueError("Ortak görsel etkinlik biçimi değişti")
    if len(other) != 601 or test["questions"] != 200:
        raise ValueError("BİLSEM soru sayısını inceleyin")
    for key, value in icons["labels"].items():
        if header["labels"].setdefault(key, value) != value:
            raise ValueError("Görsel etiket çakışması")
    sound = next(r for r in rows if r["kind"] == PRIMARY_NARRATION and r["package_id"] == test["package_id"])
    with zipfile.ZipFile(data_output / "ilkokul/ses" / sound["filename"]) as archive:
        if "ilk-bilsem.sessiz" not in {a["assetId"] for a in json.loads(archive.read("narration-assets.json"))["assets"]}:
            raise ValueError("BİLSEM ortak ses dosyası eksik")
    # Apply reviewed device-specific edits only to the matching source revision.
    import base64
    patch = json.loads(Path(__file__).with_name("bilsem_200.json").read_text(encoding="utf-8"))
    fixes = patch["items"]
    if len(fixes) != 44 or len(patch["audio"]) != 3:
        raise ValueError("BİLSEM X3 düzeltme sayısı değişti")
    for question in blocks[1:]:
        if question.get("id") not in fixes:
            continue
        edit = fixes.pop(question["id"])
        digest = hashlib.sha256(json.dumps(question, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        if edit["source"] != digest or set(edit["fields"]) - {"question", "explanation", "figure", "choiceFigures"}:
            raise ValueError("BİLSEM X3 kaynak değişikliği " + question["id"])
        question.update(edit["fields"])
        for key in ("reviewedContentSha256", "reviewDecisionSha256", "reviewMode", "reviewDeclaration", "contentHash"):
            question.pop(key, None)
        question.update(humanReviewed=False, reviewStatus="pending")
    if fixes:
        raise ValueError("Eksik BİLSEM kaynak sorusu")
    audio_path = data_output / "ilkokul/ses" / sound["filename"]
    with zipfile.ZipFile(audio_path) as zin:
        files = {name: zin.read(name) for name in zin.namelist()}
    manifest = json.loads(files["narration-assets.json"])
    for asset in manifest["assets"]:
        fix = patch["audio"].pop(asset["assetId"], None)
        if fix:
            content = base64.b64decode(fix["data"], validate=True)
            files[asset["path"]] = content
            asset.update(sha256=hashlib.sha256(content).hexdigest(), durationMs=fix["ms"])
    if patch["audio"]:
        raise ValueError("BİLSEM ses eşleşmesi eksik")
    additions = json.loads(Path(__file__).with_name("bilsem_audio250.json").read_text(encoding="utf-8"))
    if len(additions) != 250:
        raise ValueError("BILSEM 250")
    for asset in additions:
        content = base64.b64decode(asset.pop("data"), validate=True)
        if asset["path"] in files or hashlib.sha256(content).hexdigest() != asset["sha256"]:
            raise ValueError(asset["assetId"])
        files[asset["path"]] = content
        manifest["assets"].append(asset)
    sound["files"] = len(manifest["assets"])
    files["narration-assets.json"] = json.dumps(manifest, ensure_ascii=False).encode()
    with zipfile.ZipFile(audio_path, "w") as zout:
        for name, content in files.items():
            # Keep the reviewed ZIP byte-identical on Linux and Windows.
            entry = zipfile.ZipInfo(name)
            entry.create_system = 0
            zout.writestr(entry, content)
    sound.update(size_bytes=audio_path.stat().st_size, sha256=_sha256(audio_path))
    key = "tr-ilk-bilsem-gorsel-n001"
    shared = dict(noteId=key, noteKey=key, topicKey="ilk-bilsem-gorsel",
                  subtopicKey="ilk-bilsem-gorsel-ortak", unitKey="ilk-bilsem",
                  subject=header["subject"])
    blocks.insert(1, dict(type="note", id=key, **shared, title="Şekilleri karşılaştır",
                          topic="Görsel düşünme", ageBand=[6, 10], lang="tr",
                          body="Önce örneğe bak. Şekillerin rengini, yerini ve yönünü incele. "
                               "Ne değişti? Aynı kuralı diğer şekle uygula. Sonra kurala uyan kartı seç.",
                          visualRequirement="none", reviewStatus="pending", humanReviewed=False))
    header["noteCount"] = header["counts"]["notes"] = 9
    test["notes"] = 9
    edits = json.loads(Path(__file__).with_name("bilsem_visual_edits.json").read_text(encoding="utf-8"))
    if len(edits) != 102:
        raise ValueError("X3 görsel düzeltme sayısı değişti")
    for item in other[1:]:
        if item["id"] in edits:
            change = edits.pop(item["id"])
            digest = hashlib.sha256(json.dumps(item, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
            if change["source"] != digest or set(change["fields"]) - {"visualChoice", "answerValue", "semanticCase", "distractorWhy"}:
                raise ValueError("X3 incelemesini yenileyin " + item["id"])
            item.update(change["fields"])
        item.update(shared, grade=0)
        item.pop("hints", None)
        item.pop("contentHash", None)
        item["narration"] = {"stem": "ilk-bilsem.sessiz", "required": False}
        blocks.append(item)
    if edits or len({item["id"] for item in blocks}) != len(blocks):
        raise ValueError("BİLSEM kimlik çakışması")
    for field in ("reviewedContentSha256", "reviewDecisionSha256", "provenance", "reviewMode", "reviewDeclaration"):
        header.pop(field, None)
    replacements = json.loads(Path(__file__).with_name("bilsem_visual300.json").read_text(encoding="utf-8"))
    if len(replacements) != 300:
        raise ValueError("300 görsel bekleniyor")
    for idx, item in enumerate(blocks):
        if item["id"] in replacements:
            if not item.get("visualChoice"):
                raise ValueError(item["id"])
            blocks[idx] = replacements.pop(item["id"])
    if replacements:
        raise ValueError("Görsel kaynak değişti")
    extra_path = Path(__file__).with_name("bilsem_extra200.json")
    extra = json.loads(extra_path.read_text(encoding="utf-8"))
    if len(extra) != 200 or any(sum(q["grade"] == g for q in extra) != 50 for g in range(1,5)):
        raise ValueError("BİLSEM ek soru dağılımı")
    labels = json.loads(Path(__file__).with_name("bilsem_extra_labels.json").read_text(encoding="utf-8"))
    if header["labels"].keys() & labels.keys():
        raise ValueError("BİLSEM etiket çakışması")
    header["labels"].update(labels)
    for q in extra:
        if len(set(q["choices"])) != 4 or not 0 <= q["correct"] < 4 or len(q["figure"]["elements"]) > 40:
            raise ValueError(q["id"])
    blocks.extend(extra)
    if len({q["id"] for q in blocks}) != len(blocks):
        raise ValueError("BİLSEM tekrar")
    header.update(version=9, title="BİLSEM tarzı sorular ve görsel etkinlikler (6–9 yaş)",
                  questionCount=1000, reviewStatus="pending", humanReviewed=False, publishReady=False)
    header["counts"]["questions"] = 1000
    header["visualActivityCount"] = 600
    # ChildLibraryActivity passes the note topic to the exact-match quiz filter.
    topics = {row["id"]: row["topic"] for row in blocks if row["type"] == "note"}
    counts = {}
    for row in blocks:
        if row["type"] != "question":
            continue
        target = topics[row["noteId"]]
        if row["topic"] != target:
            if "activityTopic" in row:
                raise ValueError("BİLSEM alt konusu zaten tanımlı")
            row["activityTopic"] = row["topic"]
            row["topic"] = target
        counts[target] = counts.get(target, 0) + 1
    expected = {f"Düşünme oyunları ({age}+ yaş)": 100 for age in range(6, 10)}
    if counts != {**expected, "Görsel düşünme": 600}:
        raise ValueError("BİLSEM konu dağılımı değişti")
    verification = json.loads(Path(__file__).with_name("bilsem_release.json").read_text(encoding="utf-8"))
    if (hashlib.sha256(json.dumps(blocks, ensure_ascii=False).encode()).hexdigest() != verification["raw"]
            or _sha256(audio_path) != verification["audio"] or len(blocks) != len(verification["fields"])):
        raise ValueError("BİLSEM içeriği veya sesleri değişti. İnceleme kaydını yenileyin.")
    for record, fields in zip(blocks, verification["fields"]):
        record.update(fields)
    path.write_bytes("".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n" for r in blocks).encode())
    test.update(questions=1000, title=header["title"], size_bytes=path.stat().st_size,
                sha256=_sha256(path), review_status=header["reviewStatus"])
    rows.remove(visual)
    return rows


def _primary_age_bundles(primary: list[dict], bundle_output: Path) -> list[dict]:
    """Sitede elle indirme için yaş başına sınıf ZIP'i (yaş paketleri) ve BİLSEM ZIP'i.

    Uygulamalar bunları okumaz (kurulum ``primary`` girdilerini tek tek indirir); yalnız içerik sayfası kullanır.
    Anlatım sesi ZIP'leri demete girmez: uygulama kurulumu sesleri yaşa göre ayrıca indirir.
    """
    groups: dict[str, list[dict]] = defaultdict(list)
    for row in primary:
        if row["kind"] == "yas":
            groups[f"{row['age_min']}-yas" + ("-ingilizce" if row["age_min"] != 6 and row["filename"].endswith("-ing.jsonl") else "")].append(row)
        elif row["kind"] == "bilsem":
            groups["bilsem"].append(row)
    bundles = []
    for key, rows in sorted(groups.items(), key=lambda item: (item[0] == "bilsem", item[0])):
        bundle_rows = [{**row, **row["_bundle"], "review_status": row["review_status"],
                        "human_reviewed": False} for row in sorted(rows, key=lambda r: r["filename"])]
        bundle = _write_bundle(bundle_output / f"turkiye-ilkokul-{key}.zip", bundle_rows)
        bundles.append({
            "kind": "bilsem" if key == "bilsem" else "yas",
            "age_min": min(row["age_min"] for row in rows),
            "age_max": max(row["age_max"] for row in rows),
            "package_count": len(rows),
            "notes": sum(row["notes"] for row in rows),
            "questions": sum(row["questions"] for row in rows),
            "packages": [{key: row[key] for key in ("package_id", "title", "subject", "questions", "notes")}
                         for row in rows],
            **bundle,
        })
    for row in primary:
        row.pop("_bundle", None)
    return bundles


def _games(content_root: Path, output: Path) -> list[dict]:
    """Ortak ekran oyun paketleri (.alika-game): dil × yaş bandı, hash ve boyut denetimli."""
    games: list[dict] = []
    for slug in GAME_SLUGS:
        catalog = json.loads((content_root / "games" / slug / "catalog.json").read_text(encoding="utf-8"))
        if catalog.get("schema_version") != 1:
            raise ValueError(f"Oyun kataloğu şeması desteklenmiyor: {slug}")
        packages: list[dict] = []
        for entry in catalog["games"]:
            match = GAME_PATH.fullmatch(entry["path"])
            if not match or match["slug"] != slug or match["lang"] != entry["language"]:
                raise ValueError(f"Oyun paketi yolu geçersiz: {entry['path']}")
            source = content_root / entry["path"]
            if source.stat().st_size != entry["size_bytes"] or _sha256(source) != entry["sha256"]:
                raise ValueError(f"Oyun paketi hash/boyut uyuşmazlığı: {entry['path']}")
            rel = Path(slug) / match["lang"] / source.name
            _copy(source, output / "oyunlar" / rel)
            packages.append({
                "game_id": entry["game_id"],
                "language": entry["language"],
                "band": match["band"],
                "age_min": entry["age_min"],
                "age_max": entry["age_max"],
                "name": entry["name"],
                "title": entry["name"].split(" · ")[0],
                "items": entry.get("word_count") or entry.get("round_count") or 0,
                "filename": f"{slug}-{match['lang']}-{source.name}",
                "download_url": f"/icerik/oyunlar/{rel.as_posix()}",
                "sha256": entry["sha256"],
                "size_bytes": entry["size_bytes"],
            })
        langs = {row["language"] for row in packages}
        if langs != set(GAME_LANGS):
            raise ValueError(f"Oyun paketleri dokuz dili kapsamıyor: {slug} {sorted(langs)}")
        packages.sort(key=lambda row: (GAME_LANGS.index(row["language"]), row["age_min"]))
        art = content_root / "games" / "visuals" / slug / "game_art.webp"
        art_url = ""
        if art.is_file():
            _copy(art, output / "oyunlar" / slug / art.name)
            art_url = f"/icerik/oyunlar/{slug}/{art.name}"
        games.append({
            "slug": slug,
            "item_kind": "words" if slug == "word-wheel" else "rounds",
            "art_url": art_url,
            "review_status": str(catalog.get("review_status") or ""),
            "human_reviewed": catalog.get("human_approved") is True,
            "packages": packages,
        })
    return games


def _write_member(archive: zipfile.ZipFile, name: str, data: bytes) -> None:
    info = zipfile.ZipInfo(name, FIXED_ZIP_TIME)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data)


def _write_bundle(zip_path: Path, rows: list[dict]) -> dict:
    """Uygulamanın 'İçerik ekle' akışının okuduğu alika-class-bundle/v1 ZIP'i yazar."""
    packages = [{
        "path": f"{row['subject_slug']}/{row['filename']}",
        **{key: row[key] for key in (
            "subject", "subject_slug", "filename", "sha256", "notes", "questions",
            "review_status", "human_reviewed", "license",
        )},
    } for row in rows]
    # id: Android çok dersli ZIP'in paket kimliğini manifest "id"sinden, yoksa seçilen dosyanın adından
    # kurar (LibraryImportRepository). Tarayıcı ikinci indirmeyi "… (1).zip" diye adlandırınca yeni sürüm
    # eskisinin yerine geçmiyordu. id olarak yayın adı yazılır: önceden dosya adıyla kurulmuş paketlerin
    # kimliği aynı kalır (geçişte kopya oluşmaz). Windows her dersi kendi pack id'siyle alır, id'yi okumaz.
    manifest = {
        "schema": "alika-class-bundle/v1",
        "id": zip_path.name,
        "country": rows[0]["country"],
        "country_code": rows[0]["country_code"],
        "grade": rows[0]["grade"],
        "publishable": True,
        "packages": packages,
    }
    with zipfile.ZipFile(zip_path, "w") as archive:
        _write_member(archive, "MANIFEST.json", json.dumps(manifest, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
        for package, row in sorted(zip(packages, rows), key=lambda item: item[0]["path"]):
            _write_member(archive, package["path"], row["source_path"].read_bytes())
    return {
        "download_url": f"/icerik/paketler/{zip_path.name}",
        "sha256": _sha256(zip_path),
        "size_bytes": zip_path.stat().st_size,
    }


def _country_rank(country_slug: str) -> int:
    names = list(COUNTRY_NAMES)
    return names.index(country_slug) if country_slug in names else len(names)


def _subject_sort_key(row: dict) -> tuple[int, str]:
    slug = row["subject_slug"]
    return (SUBJECT_ORDER.index(slug) if slug in SUBJECT_ORDER else len(SUBJECT_ORDER), row["subject"])


def _public(row: dict) -> dict:
    return {key: value for key, value in row.items() if key != "source_path"}


def build_content_catalog(content_root: Path, dist: Path) -> dict:
    """Doğrulanmış içerik deposundan site kataloğu, sınıf/ders/LGS ZIP'leri ve oyun dosyaları üretir."""
    if not (content_root / "KATALOG.json").is_file():
        raise FileNotFoundError(
            "AliKa içerik deposu bulunamadı. ALIKA_CONTENT_ROOT ayarlayın veya _content yoluna checkout yapın."
        )
    output = dist / "icerik"
    data_output = output / "veri"
    bundle_output = output / "paketler"
    data_output.mkdir(parents=True, exist_ok=True)
    bundle_output.mkdir(parents=True, exist_ok=True)

    packages = _katalog_packages(content_root, data_output)
    lessons = [row for row in packages if row["kind"] == "lesson"]
    lgs = [row for row in packages if row["kind"] == "lgs"]

    by_subject: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
    for row in lessons:
        by_subject[(row["country_slug"], row["grade_slug"], row["subject_slug"])].append(row)
    subjects: list[dict] = []
    for (country_slug, grade_slug, subject_slug), rows in by_subject.items():
        rows.sort(key=lambda row: row["filename"])
        bundle = _write_bundle(bundle_output / f"{country_slug}-{grade_slug}-{subject_slug}.zip", rows)
        subjects.append({
            "country_slug": country_slug,
            "country": rows[0]["country"],
            "country_code": rows[0]["country_code"],
            "grade_slug": grade_slug,
            "grade": rows[0]["grade"],
            "subject_slug": subject_slug,
            "subject": rows[0]["subject"],
            "subject_title": rows[0]["subject_title"],
            "language": rows[0]["language"],
            **_preview_flag(country_slug, rows[0]["grade"]),
            "notes": sum(row["notes"] for row in rows),
            "questions": sum(row["questions"] for row in rows),
            **bundle,
            "packages": [_public(row) for row in rows],
            "_rows": rows,
        })
    subjects.sort(key=lambda row: (_country_rank(row["country_slug"]), row["grade"], *_subject_sort_key(row)))

    by_grade: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for subject in subjects:
        by_grade[(subject["country_slug"], subject["grade_slug"])].append(subject)
    grades: list[dict] = []
    for (country_slug, grade_slug), rows in sorted(
        by_grade.items(), key=lambda item: (_country_rank(item[0][0]), item[1][0]["grade"])
    ):
        bundle = _write_bundle(
            bundle_output / f"{country_slug}-{grade_slug}-tum-dersler.zip",
            [package for subject in rows for package in subject["_rows"]],
        )
        grades.append({
            "country_slug": country_slug,
            "country": rows[0]["country"],
            "country_code": rows[0]["country_code"],
            "grade_slug": grade_slug,
            "grade": rows[0]["grade"],
            **_preview_flag(country_slug, rows[0]["grade"]),
            "subject_count": len(rows),
            "package_count": sum(len(subject["packages"]) for subject in rows),
            "notes": sum(subject["notes"] for subject in rows),
            "questions": sum(subject["questions"] for subject in rows),
            **bundle,
        })
    for subject in subjects:
        del subject["_rows"]

    # LGS paketleri tek klasörde; ders sırası dosya adındaki ders adından (lgs-2027-<ders>.jsonl) gelir.
    lgs.sort(key=lambda row: _subject_sort_key(
        {**row, "subject_slug": row["filename"].removesuffix(".jsonl").removeprefix(f"{LGS_FOLDER}-")}
    ))
    lgs_section = {
        "title": "LGS 2027 deneme",
        "grade": 8,
        "packages": [_public(row) for row in lgs],
        "questions": sum(row["questions"] for row in lgs),
        "notes": sum(row["notes"] for row in lgs),
        **(_write_bundle(bundle_output / "turkiye-8-sinif-lgs-2027.zip", lgs) if lgs else {}),
    }
    lgs_prep: dict = {}
    for folder, kind in LGS_PREP_FOLDERS.items():
        rows = [row for row in packages if row["kind"] == kind]
        if not rows:
            continue
        rows.sort(key=lambda row: _subject_sort_key(
            {**row, "subject_slug": row["filename"].removesuffix(".jsonl").removeprefix(f"{folder}-")}
        ))
        lgs_prep["exam" if kind == "lgs-prep-exam" else "units"] = {
            "packages": [_public(row) for row in rows],
            "questions": sum(row["questions"] for row in rows),
            "notes": sum(row["notes"] for row in rows),
            **_write_bundle(bundle_output / f"turkiye-7-sinif-{folder}.zip", rows),
        }
    if lgs_prep:
        lgs_prep = {"title": "LGS 2028 hazırlık", "grade": 7, **lgs_prep}
    prep_rows = [row for row in packages if row["kind"] in LGS_PREP_FOLDERS.values()]
    primary = _primary_packages(content_root, data_output)
    primary_bundles = _primary_age_bundles(primary, bundle_output)
    primary_lessons = [row for row in primary if row["kind"] != PRIMARY_NARRATION]
    games = _games(content_root, output)

    catalog = {
        "schema": "alika-content-catalog/v2",
        "published_scope": {country: sorted(grades_set) for country, grades_set in PUBLISHED_GRADES.items()},
        "preview_scope": {country: sorted(grades_set) for country, grades_set in PREVIEW_GRADES.items()},
        "requirements": REQUIREMENTS,
        "grades": grades,
        "subjects": subjects,
        "lgs": lgs_section,
        "lgs_prep": lgs_prep,
        "primary": primary,
        # Yalnız içerik sayfası okur (elle indirme demetleri); uygulamalar ``primary`` girdilerini kullanır.
        "primary_bundles": primary_bundles,
        "games": games,
        "totals": {
            "countries": len({row["country_slug"] for row in grades}),
            "gradeGroups": len(grades),
            "subjects": len(subjects),
            "lessonPackages": len(lessons),
            "notes": sum(row["notes"] for row in lessons),
            "questions": sum(row["questions"] for row in lessons),
            "lgsPackages": len(lgs),
            "lgsQuestions": lgs_section["questions"],
            "lgsPrepPackages": len(prep_rows),
            "lgsPrepQuestions": sum(row["questions"] for row in prep_rows),
            "primaryPackages": len(primary_lessons),
            "primaryQuestions": sum(row["questions"] for row in primary_lessons),
            "primaryNarrationPackages": len(primary) - len(primary_lessons),
            "games": len(games),
            "gamePackages": sum(len(game["packages"]) for game in games),
        },
    }
    (output / "catalog-v2.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return catalog
