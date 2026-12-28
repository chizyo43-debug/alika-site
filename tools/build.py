from __future__ import annotations

import html
import json
import os
import re
import shutil
import stat
from pathlib import Path
from urllib.parse import quote

from about_page import (
    ABOUT_DESCRIPTION, ABOUT_EN_DESCRIPTION, ABOUT_EN_PATH, ABOUT_EN_TITLE, ABOUT_EN_UPDATED, ABOUT_PATH, ABOUT_TITLE, ABOUT_UPDATED,
    about_body, about_en_body, about_en_schemas, about_schemas, llms_txt, robots_txt,
)
from activity_page import ACTIVITY_DESCRIPTION, ACTIVITY_PATH, ACTIVITY_TITLE, ACTIVITY_UPDATED, activity_body
from content_catalog import build_content_catalog


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
DIST = ROOT / "dist"
PUBLIC = ROOT / "public"
# Paylaşım görseli: ortak og.jpg'nin yazısı Türkçe, og-ja.jpg'ninki Japonca; alt metin sayfanın dilinde.
# Sayfa başlığı ve og:site_name sonundaki marka; Türkçe sayfalarda Türkçe marka adı.
BRAND_NAME = {"tr": "AliKa Ebeveyn Kontrolü", "en": "AliKa"}

# İçerik sayfasının arama sonucundaki açıklaması; sayfada görünen kısa giriş cümlesi locales.json'da kalır.
CONTENT_SEO_DESCRIPTION = {
    "tr": "AliKa için hazır içerik paketleri: 5–8. sınıf konu anlatımı ve soruları, LGS 2027 deneme paketi, ilkokul görsel etkinlikleri ve aile oyunları. Doğrudan indirin.",
    "en": "AliKa learning packs: lessons and questions for Türkiye (grades 5–8), Japan and South Korea (grades 7–9), LGS 2027 mock exams, activities and games.",
    "de": "AliKa-Lernpakete: Lektionen und Fragen für die Türkei (Klasse 5–8), Japan und Südkorea (Klasse 7–9), LGS-2027-Probeprüfungen, Bildaufgaben und Spiele.",
    "es": "Paquetes listos para AliKa: lecciones y preguntas de Turquía (5.º–8.º), Japón y Corea del Sur (7.º–9.º), simulacros LGS 2027, actividades visuales y juegos.",
    "fr": "Packs AliKa : leçons et questions pour la Turquie (5e–8e année), le Japon et la Corée du Sud (7e–9e année), examens blancs LGS 2027, activités et jeux.",
    "pt": "Pacotes prontos para a AliKa: lições e perguntas da Turquia (5.º–8.º ano), do Japão e da Coreia do Sul (7.º–9.º ano), simulados LGS 2027, atividades e jogos.",
    "ru": "Готовые учебные пакеты для AliKa: уроки и вопросы для Турции (5–8 классы), Японии и Южной Кореи (7–9 классы), пробные экзамены LGS 2027, задания и игры.",
    "ja": "AliKa用の教材パック：日本と韓国の中学校1〜3年、トルコの5〜8年生向けの解説と問題、LGS 2027模擬試験、小学生向けの視覚アクティビティ、家族で遊べるゲーム。直接ダウンロードできます。",
    "ko": "AliKa용 학습 패키지: 한국·일본 중학교 1–3학년과 튀르키예 5–8학년 과정의 설명과 문제, LGS 2027 모의고사, 초등 시각 활동, 가족 게임을 바로 내려받으세요.",
}
# Dili eşleşmeyen ziyaretçi için varsayılan dil (hreflang x-default).
X_DEFAULT_LANG = "en"
OG_IMAGE_ALT = {
    "tr": "AliKa logosu, “Kısıtlamıyoruz. Planlıyoruz.” sloganı ve gülümseyen AliKa maskotu. Windows ve Android; Microsoft Store ve Google Play.",
    "en": "AliKa logo, the Turkish slogan “We don’t restrict. We plan.” and the smiling AliKa mascot. Windows and Android; Microsoft Store and Google Play.",
    "ja": "AliKaのロゴ、スローガン「制限しない。計画する。」、笑顔のAliKaマスコット。WindowsとAndroid、Microsoft StoreとGoogle Play。",
}
# Japonca sayfalar yazısı Japonca olan ayrı görseli kullanır; diğer diller ortak og.jpg.
OG_IMAGE_FILE = {"ja": "og-ja.jpg"}


def og_image_url(lang: str) -> str:
    return f"{BASE_URL}/{OG_IMAGE_FILE.get(lang, 'og.jpg')}"


def og_image_alt(lang: str) -> str:
    return OG_IMAGE_ALT.get(lang, OG_IMAGE_ALT["en"])


BASE_URL = "https://www.alika.tr"
LANGS = ("tr", "en", "de", "es", "fr", "pt", "ru", "ja", "ko")
LANGUAGE_FLAGS = {
    "tr": "🇹🇷", "en": "🇬🇧", "de": "🇩🇪", "es": "🇪🇸", "fr": "🇫🇷",
    "pt": "🇵🇹", "ru": "🇷🇺", "ja": "🇯🇵", "ko": "🇰🇷",
}
CONTENT_LIBRARY_LABELS = {
    "tr": ("Ülke", "Sınıf", "Tüm dersleri indir", "Dersi indir", "konu anlatımı", "soru", "", "{}. sınıf", "ZIP'i çıkarmayın. AliKa'da İçerik ekle'yi açıp sınıf, ders ya da LGS ZIP dosyasını doğrudan seçin veya ZIP'i hazır klasöre koyup Hazır klasörü tara'yı kullanın."),
    "en": ("Country", "Grade", "Download all subjects", "Download subject", "lessons", "questions", "", "Grade {}", "Do not extract the ZIP. Select the grade, subject or LGS ZIP directly from Add content in AliKa, or place it in the prepared folder and scan it."),
    "de": ("Land", "Klasse", "Alle Fächer herunterladen", "Fach herunterladen", "Lektionen", "Fragen", "", "Klasse {}", "ZIP nicht entpacken. Wählen Sie die Klassen-, Fach- oder LGS-ZIP direkt über Inhalte hinzufügen in AliKa oder legen Sie sie im vorbereiteten Ordner ab und starten Sie den Scan."),
    "es": ("País", "Curso", "Descargar todas las asignaturas", "Descargar asignatura", "lecciones", "preguntas", "", "Curso {}", "No extraiga el ZIP. Seleccione directamente el ZIP del curso, de la asignatura o LGS en Añadir contenido de AliKa o colóquelo en la carpeta preparada y analícela."),
    "fr": ("Pays", "Niveau", "Télécharger toutes les matières", "Télécharger la matière", "leçons", "questions", "", "Niveau {}", "Ne décompressez pas le ZIP. Sélectionnez le ZIP du niveau, de la matière ou LGS directement dans Ajouter du contenu d’AliKa ou placez-le dans le dossier préparé puis lancez l’analyse."),
    "pt": ("País", "Ano", "Transferir todas as disciplinas", "Transferir disciplina", "lições", "perguntas", "", "Ano {}", "Não extraia o ZIP. Selecione o ZIP do ano, da disciplina ou LGS diretamente em Adicionar conteúdo no AliKa ou coloque-o na pasta preparada e faça a leitura."),
    "ru": ("Страна", "Класс", "Скачать все предметы", "Скачать предмет", "уроков", "вопросов", "", "Класс {}", "Не распаковывайте ZIP. Выберите архив класса, предмета или LGS через Добавить материалы в AliKa или поместите его в подготовленную папку и запустите сканирование."),
    "ja": ("国", "学年", "全教科をダウンロード", "教科をダウンロード", "レッスン", "問題", "", "{}年生", "ZIPは展開せず、AliKaの「コンテンツを追加」から学年・教科・LGSのZIPを直接選ぶか、準備済みフォルダーに置いてスキャンしてください。"),
    "ko": ("국가", "학년", "모든 과목 다운로드", "과목 다운로드", "수업", "문제", "", "{}학년", "ZIP을 풀지 마세요. AliKa의 콘텐츠 추가에서 학년·과목·LGS ZIP을 직접 선택하거나 준비 폴더에 넣고 스캔하세요."),
}
# İçerik sayfasındaki LGS, ilkokul ve oyun bölümleri. Oyun adları ana sayfadaki tv.games ile aynı;
# Windows menü yolu uygulamanın kendi metinleri (panel.tab_library › lib.section_games › lib.add_game).
CONTENT_SECTION_LABELS = {
    "tr": {
        "tr_name": "Türkçe",
        "lgs_video": "LGS deneme paketi tanıtımı",
        "howto_title": "İçerik nasıl eklenir?",
        "howto_body": "Ders, LGS, ilkokul ve oyun paketlerini indirip Windows ebeveyn panelinden AliKa’ya ekleme ve kullanıma açma adımları.",
        "video_lang": "",
        "packages": "Paketleri tek tek indir ({})",
        "requirements": "Ders ve LGS paketleri AliKa Windows 1.2.12 ve Android 0.3.11 ya da sonraki sürümlerini gerektirir.",
        "requirements_jp": "Japonya paketleri, Japonca kuralları destekleyen güncel bir AliKa sürümü gerektirir. Android’de içe aktarma henüz gerçek cihazda denenmedi.",
        "requirements_kr": "Güney Kore paketleri, Korece kuralları destekleyen güncel bir AliKa sürümü gerektirir; Windows’ta ve gerçek bir Android cihazda denendi.",
        "kr_preview": "ön hazırlık",
        "kr_preview_note": "9. sınıf ön hazırlıktır: 2022 programı 중3’e Mart 2027’de geçer; 2026’da 중3 hâlâ 2015 programıyla okur.",
        "lgs_title": "LGS 2027 deneme paketi",
        "lgs_body": "Altı derste onar deneme formu. Ders paketlerinden ayrıdır; AliKa bu soruları yalnız LGS denemelerinde kullanır.",
        "lgs_download": "LGS paketini indir",
        "prep_title": "LGS 2028 hazırlık — 7. sınıf",
        "prep_body": "2028'de LGS'ye girecek 7. sınıflar için bağlam temelli sorular. Deneme paketi beş form içerir; AliKa her formu çocuğun işlediği konulara göre kısaltır. Ünite setleri her ünitenin sonunda çözülür ve konu anlatımıyla gelir.",
        "prep_exam": "Deneme (5 form)",
        "prep_units": "Ünite setleri",
        "prep_exam_download": "Deneme paketini indir",
        "prep_units_download": "Ünite setlerini indir",
        "prep_note": "AliKa Windows 1.2.15 ya da Android 0.3.19 ve sonrası gerekir. Ünite setleri deneme paketinin takvimiyle açılır, ikisini birlikte kurun. LGS sorusu değildir.",
        "primary_title": "İlkokul paketleri",
        "primary_body": "Renkli şekil kartlarıyla {} görsel soru: benzerlik, «Sıradaki ne?», «Farklı olanı bul» ve «Tabloyu tamamla». Okuma gerektirmez.",
        "primary_note": "Ön sürüm: çocuklarla deneme henüz yapılmadı. AliKa Windows 1.2.12 ve Android 0.3.12 ya da sonraki sürümlerini gerektirir.",
        "primary_download": "Etkinlik paketini indir",
        "age": "{}–{} yaş",
        "games_title": "Ortak ekran oyun paketleri",
        "games_body": "Çarkıfelek ve İsim Şehir için dokuz dilde, dört yaş grubunda ayrı paketler. Ortak ekranda oynanır; herkes kendi telefonundan katılır.",
        "games_install": "Windows’ta paketi Kütüphane › Oyunlar › Oyun ekle ile kurun (AliKa Windows 1.2.12 ve sonrası). Android TV bu paketleri uygulamanın içinden indirir.",
        "words": "{} bulmaca",
        "rounds": "{} tur",
        "other_langs": "Diğer diller",
        "word-wheel": ("Çarkıfelek", "İpucundan gizli kelimeyi bul; her yaş grubuna ayrı sürüm."),
        "name-city": ("İsim Şehir", "Klasik oyun ortak ekranda; her yaş grubuna ayrı sürüm."),
    },
    "en": {
        "tr_name": "Turkish",
        "lgs_video": "LGS practice exam pack introduction",
        "howto_title": "How do I add content?",
        "howto_body": "Steps for downloading subject, LGS, primary and game packs and adding and enabling them in the AliKa Windows parent panel.",
        "video_lang": "The video is in Turkish.",
        "packages": "Download packs one by one ({})",
        "requirements": "Subject and LGS packs need AliKa Windows 1.2.12 and Android 0.3.11 or later.",
        "requirements_jp": "Japan packs need a current AliKa build that supports Japanese rules. Importing them on Android has not yet been tried on a real device.",
        "requirements_kr": "South Korea packs need a current AliKa build that supports Korean rules; they were tested on Windows and on a real Android device.",
        "kr_preview": "preview",
        "kr_preview_note": "Grade 9 (중3) is a preview: the 2022 revised curriculum reaches 중3 only in March 2027 (the 2027 school year); in 2026, 중3 still follows the 2015 curriculum.",
        "lgs_title": "LGS 2027 practice exam pack",
        "lgs_body": "Ten practice forms in each of six subjects (in Turkish). Kept apart from the subject packs; AliKa uses these questions only in LGS practice exams.",
        "lgs_download": "Download LGS pack",
        "prep_title": "LGS 2028 preparation — Grade 7",
        "prep_body": "Context-based questions (in Turkish) for Grade 7 students who will sit the LGS in 2028. The practice pack has five forms; AliKa shortens each form to the topics the child has covered. Unit sets are solved at the end of each unit and come with a lesson.",
        "prep_exam": "Practice exam (5 forms)",
        "prep_units": "Unit sets",
        "prep_exam_download": "Download practice pack",
        "prep_units_download": "Download unit sets",
        "prep_note": "Needs AliKa Windows 1.2.15 or later, or Android 0.3.19 or later. Unit sets open on the practice pack's calendar, so install both. These are not official LGS questions.",
        "primary_title": "Primary visual activities",
        "primary_body": "{} visual questions with coloured shape cards: similarity, “What comes next?”, “Find the odd one out” and “Complete the grid”. No reading needed.",
        "primary_note": "Preview: not yet tried with children. Needs AliKa Windows 1.2.12 or Android 0.3.12, or later.",
        "primary_download": "Download activity pack",
        "age": "Ages {}–{}",
        "games_title": "Shared-screen game packs",
        "games_body": "Separate packs for Word Wheel and Name, Place, Animal in nine languages and four age groups. Played on the shared screen; everyone joins from their own phone.",
        "games_install": "On Windows, install a pack via Library › Games › Add game (AliKa Windows 1.2.12 or later). Android TV downloads these packs inside the app.",
        "words": "{} puzzles",
        "rounds": "{} rounds",
        "other_langs": "Other languages",
        "word-wheel": ("Word Wheel", "Find the hidden word from the clue; a separate version for each age group."),
        "name-city": ("Name, Place, Animal", "The classic word game on the shared screen; a separate version for each age group."),
    },
    "de": {
        "tr_name": "Türkisch",
        "lgs_video": "Vorstellung des LGS-Probeprüfungspakets",
        "howto_title": "Wie füge ich Inhalte hinzu?",
        "howto_body": "Schritte zum Herunterladen von Fach-, LGS-, Grundschul- und Spielpaketen und zum Hinzufügen und Freigeben im AliKa-Elternpanel unter Windows.",
        "video_lang": "Das Video ist auf Türkisch.",
        "packages": "Pakete einzeln herunterladen ({})",
        "requirements": "Fach- und LGS-Pakete erfordern AliKa Windows 1.2.12 und Android 0.3.11 oder neuer.",
        "requirements_jp": "Japan-Pakete benötigen eine aktuelle AliKa-Version mit Unterstützung für japanische Regeln. Der Import unter Android wurde noch nicht auf einem echten Gerät getestet.",
        "requirements_kr": "Südkorea-Pakete benötigen eine aktuelle AliKa-Version mit Unterstützung für koreanische Regeln; sie wurden unter Windows und auf einem echten Android-Gerät getestet.",
        "kr_preview": "Vorschau",
        "kr_preview_note": "Klasse 9 (중3) ist eine Vorschau: Der Lehrplan von 2022 gilt für 중3 erst ab März 2027 (Schuljahr 2027); 2026 lernt 중3 noch nach dem Lehrplan von 2015.",
        "lgs_title": "LGS-2027-Probeprüfungspaket",
        "lgs_body": "Zehn Probeformen in jedem von sechs Fächern (auf Türkisch). Getrennt von den Fachpaketen; AliKa nutzt diese Fragen nur in LGS-Probeprüfungen.",
        "lgs_download": "LGS-Paket herunterladen",
        "prep_title": "LGS-2028-Vorbereitung — Klasse 7",
        "prep_body": "Kontextbasierte Fragen (auf Türkisch) für Siebtklässler, die 2028 die LGS schreiben. Das Probeprüfungspaket hat fünf Formen; AliKa kürzt jede Form auf die behandelten Themen. Die Einheitensets werden am Ende jeder Einheit gelöst und enthalten eine Lektion.",
        "prep_exam": "Probeprüfung (5 Formen)",
        "prep_units": "Einheitensets",
        "prep_exam_download": "Probeprüfungspaket herunterladen",
        "prep_units_download": "Einheitensets herunterladen",
        "prep_note": "Erfordert AliKa Windows 1.2.15 oder neuer bzw. Android 0.3.19 oder neuer. Die Einheitensets öffnen sich nach dem Kalender des Probeprüfungspakets – installieren Sie beide. Keine offiziellen LGS-Fragen.",
        "primary_title": "Visuelle Übungen für die Grundschule",
        "primary_body": "{} visuelle Fragen mit farbigen Formkarten: Ähnlichkeit, „Was kommt als Nächstes?“, „Was passt nicht?“ und „Ergänze die Tabelle“. Lesen ist nicht nötig.",
        "primary_note": "Vorabversion: noch nicht mit Kindern erprobt. Erfordert AliKa Windows 1.2.12 oder Android 0.3.12 oder neuer.",
        "primary_download": "Übungspaket herunterladen",
        "age": "{}–{} Jahre",
        "games_title": "Spielpakete für den gemeinsamen Bildschirm",
        "games_body": "Eigene Pakete für Worträtsel-Rad und Stadt, Land, Fluss in neun Sprachen und vier Altersgruppen. Gespielt wird auf dem gemeinsamen Bildschirm; alle machen mit dem eigenen Handy mit.",
        "games_install": "Unter Windows ein Paket über Bibliothek › Spiele › Spiel hinzufügen installieren (AliKa Windows 1.2.12 oder neuer). Android TV lädt diese Pakete in der App herunter.",
        "words": "{} Rätsel",
        "rounds": "{} Runden",
        "other_langs": "Weitere Sprachen",
        "word-wheel": ("Worträtsel-Rad", "Das verborgene Wort anhand des Hinweises finden; eine eigene Version für jede Altersgruppe."),
        "name-city": ("Stadt, Land, Fluss", "Der Klassiker auf dem gemeinsamen Bildschirm; eine eigene Version für jede Altersgruppe."),
    },
    "es": {
        "tr_name": "Turco",
        "lgs_video": "Presentación del paquete de exámenes LGS",
        "howto_title": "¿Cómo se añade contenido?",
        "howto_body": "Pasos para descargar paquetes de asignaturas, LGS, primaria y juegos, y añadirlos y activarlos en el panel de padres de AliKa en Windows.",
        "video_lang": "El vídeo está en turco.",
        "packages": "Descargar los paquetes uno a uno ({})",
        "requirements": "Los paquetes de asignatura y LGS requieren AliKa Windows 1.2.12 y Android 0.3.11 o posterior.",
        "requirements_jp": "Los paquetes de Japón requieren una versión actual de AliKa compatible con las reglas del japonés. La importación en Android aún no se ha probado en un dispositivo real.",
        "requirements_kr": "Los paquetes de Corea del Sur requieren una versión actual de AliKa compatible con las reglas del coreano; se probaron en Windows y en un dispositivo Android real.",
        "kr_preview": "versión preliminar",
        "kr_preview_note": "El curso 9 (중3) es una versión preliminar: el plan de estudios de 2022 llega a 중3 en marzo de 2027 (curso escolar 2027); en 2026, 중3 sigue con el plan de 2015.",
        "lgs_title": "Paquete de exámenes de práctica LGS 2027",
        "lgs_body": "Diez modelos de examen en cada una de seis asignaturas (en turco). Separado de los paquetes de asignatura; AliKa usa estas preguntas solo en los exámenes de práctica LGS.",
        "lgs_download": "Descargar paquete LGS",
        "prep_title": "Preparación LGS 2028 — 7.º curso",
        "prep_body": "Preguntas basadas en contexto (en turco) para alumnos de 7.º que harán el LGS en 2028. El paquete de exámenes tiene cinco modelos; AliKa acorta cada modelo a los temas ya vistos. Los conjuntos de unidad se resuelven al final de cada unidad e incluyen una lección.",
        "prep_exam": "Exámenes de práctica (5 modelos)",
        "prep_units": "Conjuntos de unidad",
        "prep_exam_download": "Descargar paquete de exámenes",
        "prep_units_download": "Descargar conjuntos de unidad",
        "prep_note": "Requiere AliKa Windows 1.2.15 o posterior, o Android 0.3.19 o posterior. Los conjuntos de unidad se abren con el calendario del paquete de exámenes; instale ambos. No son preguntas oficiales del LGS.",
        "primary_title": "Actividades visuales de primaria",
        "primary_body": "{} preguntas visuales con tarjetas de formas de colores: semejanza, «¿Qué sigue?», «Encuentra el diferente» y «Completa la tabla». No hace falta leer.",
        "primary_note": "Versión preliminar: aún sin prueba con niños. Requiere AliKa Windows 1.2.12 o Android 0.3.12, o posterior.",
        "primary_download": "Descargar paquete de actividades",
        "age": "{}–{} años",
        "games_title": "Paquetes de juegos para la pantalla compartida",
        "games_body": "Paquetes separados de Ruleta de palabras y Stop (Basta) en nueve idiomas y cuatro grupos de edad. Se juega en la pantalla compartida; cada uno participa desde su móvil.",
        "games_install": "En Windows, instale un paquete en Biblioteca › Juegos › Añadir juego (AliKa Windows 1.2.12 o posterior). Android TV descarga estos paquetes dentro de la app.",
        "words": "{} acertijos",
        "rounds": "{} rondas",
        "other_langs": "Otros idiomas",
        "word-wheel": ("Ruleta de palabras", "Descubre la palabra oculta a partir de la pista; una versión distinta para cada edad."),
        "name-city": ("Stop (Basta)", "El juego clásico en la pantalla compartida; una versión distinta para cada edad."),
    },
    "fr": {
        "tr_name": "Turc",
        "lgs_video": "Présentation du pack d’examens blancs LGS",
        "howto_title": "Comment ajouter des contenus ?",
        "howto_body": "Les étapes pour télécharger les packs de matières, LGS, primaire et jeux, puis les ajouter et les activer dans le panneau parent AliKa sous Windows.",
        "video_lang": "La vidéo est en turc.",
        "packages": "Télécharger les packs un par un ({})",
        "requirements": "Les packs de matière et LGS nécessitent AliKa Windows 1.2.12 et Android 0.3.11 ou version ultérieure.",
        "requirements_jp": "Les packs du Japon nécessitent une version récente d’AliKa qui prend en charge les règles du japonais. L’importation sur Android n’a pas encore été testée sur un appareil réel.",
        "requirements_kr": "Les packs de Corée du Sud nécessitent une version récente d’AliKa qui prend en charge les règles du coréen ; ils ont été testés sous Windows et sur un appareil Android réel.",
        "kr_preview": "aperçu",
        "kr_preview_note": "Le niveau 9 (중3) est un aperçu : le programme de 2022 ne s’applique au 중3 qu’à partir de mars 2027 (année scolaire 2027) ; en 2026, le 중3 suit encore le programme de 2015.",
        "lgs_title": "Pack d’examens blancs LGS 2027",
        "lgs_body": "Dix sujets d’entraînement dans chacune des six matières (en turc). Séparé des packs de matière ; AliKa utilise ces questions uniquement pour les examens blancs LGS.",
        "lgs_download": "Télécharger le pack LGS",
        "prep_title": "Préparation LGS 2028 — 7e année",
        "prep_body": "Questions en contexte (en turc) pour les élèves de 7e année qui passeront le LGS en 2028. Le pack d’examens blancs compte cinq sujets ; AliKa raccourcit chaque sujet aux thèmes déjà étudiés. Les séries d’unité se font en fin d’unité et sont accompagnées d’une leçon.",
        "prep_exam": "Examens blancs (5 sujets)",
        "prep_units": "Séries d’unité",
        "prep_exam_download": "Télécharger le pack d’examens",
        "prep_units_download": "Télécharger les séries d’unité",
        "prep_note": "Nécessite AliKa Windows 1.2.15 ou Android 0.3.19, ou une version ultérieure. Les séries d’unité s’ouvrent selon le calendrier du pack d’examens : installez les deux. Ce ne sont pas des questions officielles du LGS.",
        "primary_title": "Activités visuelles pour le primaire",
        "primary_body": "{} questions visuelles avec des cartes de formes colorées : ressemblance, « Et ensuite ? », « Trouve l’intrus » et « Complète le tableau ». Aucune lecture nécessaire.",
        "primary_note": "Préversion : pas encore testée avec des enfants. Nécessite AliKa Windows 1.2.12 ou Android 0.3.12, ou version ultérieure.",
        "primary_download": "Télécharger le pack d’activités",
        "age": "{}–{} ans",
        "games_title": "Packs de jeux pour l’écran commun",
        "games_body": "Des packs distincts pour Roue des mots et Petit bac, en neuf langues et quatre tranches d’âge. On joue sur l’écran commun ; chacun participe depuis son téléphone.",
        "games_install": "Sous Windows, installez un pack via Bibliothèque › Jeux › Ajouter un jeu (AliKa Windows 1.2.12 ou version ultérieure). Android TV télécharge ces packs dans l’application.",
        "words": "{} énigmes",
        "rounds": "{} manches",
        "other_langs": "Autres langues",
        "word-wheel": ("Roue des mots", "Trouve le mot caché grâce à l’indice ; une version pour chaque tranche d’âge."),
        "name-city": ("Petit bac", "Le jeu classique sur l’écran commun ; une version pour chaque tranche d’âge."),
    },
    "pt": {
        "tr_name": "Turco",
        "lgs_video": "Apresentação do pacote de simulados LGS",
        "howto_title": "Como adicionar conteúdo?",
        "howto_body": "Passos para baixar pacotes de matérias, LGS, anos iniciais e jogos, e adicioná-los e ativá-los no painel do responsável do AliKa no Windows.",
        "video_lang": "O vídeo está em turco.",
        "packages": "Transferir os pacotes um a um ({})",
        "requirements": "Os pacotes de disciplina e LGS exigem AliKa Windows 1.2.12 e Android 0.3.11 ou posterior.",
        "requirements_jp": "Os pacotes do Japão exigem uma versão atual do AliKa com suporte às regras do japonês. A importação no Android ainda não foi testada num dispositivo real.",
        "requirements_kr": "Os pacotes da Coreia do Sul exigem uma versão atual do AliKa com suporte às regras do coreano; foram testados no Windows e num dispositivo Android real.",
        "kr_preview": "pré-visualização",
        "kr_preview_note": "O ano 9 (중3) é uma pré-visualização: o currículo de 2022 só chega ao 중3 em março de 2027 (ano letivo de 2027); em 2026, o 중3 ainda segue o currículo de 2015.",
        "lgs_title": "Pacote de exames de treino LGS 2027",
        "lgs_body": "Dez provas de treino em cada uma de seis disciplinas (em turco). Separado dos pacotes de disciplina; o AliKa usa estas perguntas só nos exames de treino LGS.",
        "lgs_download": "Transferir pacote LGS",
        "prep_title": "Preparação LGS 2028 — 7.º ano",
        "prep_body": "Perguntas baseadas em contexto (em turco) para alunos do 7.º ano que farão o LGS em 2028. O pacote de exames tem cinco provas; o AliKa encurta cada prova aos temas já estudados. Os conjuntos de unidade resolvem-se no fim de cada unidade e trazem uma lição.",
        "prep_exam": "Exames de prática (5 provas)",
        "prep_units": "Conjuntos de unidade",
        "prep_exam_download": "Transferir pacote de exames",
        "prep_units_download": "Transferir conjuntos de unidade",
        "prep_note": "Requer AliKa Windows 1.2.15 ou posterior, ou Android 0.3.19 ou posterior. Os conjuntos de unidade abrem segundo o calendário do pacote de exames; instale ambos. Não são perguntas oficiais do LGS.",
        "primary_title": "Atividades visuais do 1.º ciclo",
        "primary_body": "{} perguntas visuais com cartões de formas coloridas: semelhança, «O que vem a seguir?», «Encontra o diferente» e «Completa a tabela». Não é preciso ler.",
        "primary_note": "Pré-visualização: ainda sem teste com crianças. Requer AliKa Windows 1.2.12 ou Android 0.3.12, ou posterior.",
        "primary_download": "Transferir pacote de atividades",
        "age": "{}–{} anos",
        "games_title": "Pacotes de jogos para o ecrã partilhado",
        "games_body": "Pacotes separados de Roda das palavras e Stop (Adedonha) em nove línguas e quatro faixas etárias. Joga-se no ecrã partilhado; cada um participa a partir do seu telemóvel.",
        "games_install": "No Windows, instale um pacote em Biblioteca › Jogos › Adicionar jogo (AliKa Windows 1.2.12 ou posterior). O Android TV transfere estes pacotes dentro da app.",
        "words": "{} enigmas",
        "rounds": "{} rondas",
        "other_langs": "Outras línguas",
        "word-wheel": ("Roda das palavras", "Descubra a palavra escondida pela dica; uma versão para cada faixa etária."),
        "name-city": ("Stop (Adedonha)", "O jogo clássico no ecrã partilhado; uma versão para cada faixa etária."),
    },
    "ru": {
        "tr_name": "Турецкий",
        "lgs_video": "Знакомство с пакетом пробных экзаменов LGS",
        "howto_title": "Как добавить материалы?",
        "howto_body": "Как скачать пакеты по предметам, LGS, для начальной школы и игр, затем добавить и включить их в родительской панели AliKa в Windows.",
        "video_lang": "Видео на турецком языке.",
        "packages": "Скачать пакеты по одному ({})",
        "requirements": "Для пакетов предметов и LGS нужны AliKa для Windows 1.2.12 и Android 0.3.11 или новее.",
        "requirements_jp": "Пакеты Японии требуют актуальной версии AliKa с поддержкой правил японского языка. Импорт на Android пока не проверен на реальном устройстве.",
        "requirements_kr": "Пакеты Южной Кореи требуют актуальной версии AliKa с поддержкой правил корейского языка; они проверены в Windows и на реальном устройстве Android.",
        "kr_preview": "предварительная версия",
        "kr_preview_note": "9 класс (중3) — предварительная версия: программа 2022 года вводится в 중3 только в марте 2027 года (2027 учебный год); в 2026 году 중3 ещё учится по программе 2015 года.",
        "lgs_title": "Пакет пробных экзаменов LGS 2027",
        "lgs_body": "По десять пробных вариантов по каждому из шести предметов (на турецком языке). Отделён от предметных пакетов; AliKa использует эти вопросы только в пробных экзаменах LGS.",
        "lgs_download": "Скачать пакет LGS",
        "prep_title": "Подготовка к LGS 2028 — 7 класс",
        "prep_body": "Контекстные задания (на турецком) для семиклассников, которые будут сдавать LGS в 2028 году. В пакете пробных экзаменов пять вариантов; AliKa сокращает каждый вариант до пройденных тем. Наборы по разделам решают в конце раздела, к ним прилагается урок.",
        "prep_exam": "Пробные экзамены (5 вариантов)",
        "prep_units": "Наборы по разделам",
        "prep_exam_download": "Скачать пробные экзамены",
        "prep_units_download": "Скачать наборы по разделам",
        "prep_note": "Нужна AliKa для Windows 1.2.15 или новее либо для Android 0.3.19 или новее. Наборы по разделам открываются по календарю пакета пробных экзаменов — установите оба. Это не официальные задания LGS.",
        "primary_title": "Визуальные задания для начальной школы",
        "primary_body": "{} визуальных вопросов с цветными карточками фигур: сходство, «Что дальше?», «Найди лишнее» и «Заполни таблицу». Читать не нужно.",
        "primary_note": "Предварительная версия: ещё не опробована с детьми. Нужна AliKa для Windows 1.2.12 или для Android 0.3.12 либо новее.",
        "primary_download": "Скачать пакет заданий",
        "age": "{}–{} лет",
        "games_title": "Игровые пакеты для общего экрана",
        "games_body": "Отдельные пакеты игр «Колесо слов» и «Имя, город, животное» на девяти языках для четырёх возрастных групп. Играют на общем экране; каждый подключается со своего телефона.",
        "games_install": "В Windows установите пакет через Библиотека › Игры › Добавить игру (AliKa для Windows 1.2.12 или новее). Android TV скачивает эти пакеты внутри приложения.",
        "words": "{} загадок",
        "rounds": "{} раундов",
        "other_langs": "Другие языки",
        "word-wheel": ("Колесо слов", "Угадай скрытое слово по подсказке; своя версия для каждого возраста."),
        "name-city": ("Имя, город, животное", "Классическая игра на общем экране; своя версия для каждого возраста."),
    },
    "ja": {
        "tr_name": "トルコ語",
        "lgs_video": "LGS 模擬試験パックの紹介",
        "howto_title": "教材の追加方法",
        "howto_body": "教科・LGS・小学生向け・ゲームのパックをダウンロードし、AliKa の Windows 保護者パネルで追加して有効にする手順。",
        "video_lang": "動画はトルコ語です。",
        "packages": "パッケージを個別にダウンロード（{}）",
        "requirements": "教科パックとLGSパックには AliKa Windows 1.2.12 以降と Android 0.3.11 以降が必要です。",
        "requirements_jp": "日本の教材パックは、日本語のルールに対応した最新のAliKaが必要です。Androidでの取り込みは、まだ実機で確認していません。",
        "requirements_kr": "韓国の教材パックは、韓国語のルールに対応した最新のAliKaが必要です。Windowsと実機のAndroidで確認済みです。",
        "kr_preview": "先行版",
        "kr_preview_note": "9年生（韓国の中学3年、중3）は、2027学年度から適用される2022改訂教育課程の先行版です。2026年の중3はまだ2015改訂教育課程で学んでいます。",
        "lgs_title": "LGS 2027 模擬試験パック",
        "lgs_body": "6教科それぞれに10回分の模擬試験（トルコ語）。教科パックとは別で、AliKaはこれらの問題をLGS模擬試験でのみ使います。",
        "lgs_download": "LGSパックをダウンロード",
        "prep_title": "LGS 2028 対策 — 7年生",
        "prep_body": "2028年にLGSを受ける7年生向けの文脈型問題（トルコ語）。模試パックは5回分で、AliKaは子どもが学習済みの単元に合わせて各回を短くします。単元セットは各単元の終わりに解き、解説が付きます。",
        "prep_exam": "模試（5回分）",
        "prep_units": "単元セット",
        "prep_exam_download": "模試パックをダウンロード",
        "prep_units_download": "単元セットをダウンロード",
        "prep_note": "AliKa Windows 1.2.15以降、またはAndroid 0.3.19以降が必要です。単元セットは模試パックの学習カレンダーで開くため、両方を入れてください。公式のLGS問題ではありません。",
        "primary_title": "小学生向けビジュアル課題",
        "primary_body": "色付きの図形カードを使った{}問のビジュアル問題：似ているもの、「次は何？」、「仲間はずれを探そう」、「表を完成させよう」。文字を読む必要はありません。",
        "primary_note": "プレビュー版：子どもとの試用はまだです。AliKa Windows 1.2.12 以降、または Android 0.3.12 以降が必要です。",
        "primary_download": "課題パックをダウンロード",
        "age": "{}〜{}歳",
        "games_title": "共有画面用ゲームパック",
        "games_body": "ことばのルーレットと名前・都市・動物を、9言語・4つの年齢グループ別のパックで用意しています。共有画面で遊び、みんな自分のスマホから参加します。",
        "games_install": "Windowsでは ライブラリ › ゲーム › ゲームを追加 からパックをインストールします（AliKa Windows 1.2.12 以降）。Android TV はアプリ内でこれらのパックをダウンロードします。",
        "words": "{}問",
        "rounds": "{}ラウンド",
        "other_langs": "ほかの言語",
        "word-wheel": ("ことばのルーレット", "ヒントから隠れた言葉を当てよう。年齢グループごとに別バージョン。"),
        "name-city": ("名前・都市・動物", "おなじみの言葉遊びを共有画面で。年齢グループごとに別バージョン。"),
    },
    "ko": {
        "tr_name": "튀르키예어",
        "lgs_video": "LGS 모의고사 패키지 소개",
        "howto_title": "콘텐츠는 어떻게 추가하나요?",
        "howto_body": "과목·LGS·초등·게임 패키지를 내려받아 AliKa Windows 보호자 패널에서 추가하고 사용하도록 여는 단계.",
        "video_lang": "영상은 튀르키예어입니다.",
        "packages": "패키지 개별 다운로드 ({})",
        "requirements": "과목 및 LGS 패키지는 AliKa Windows 1.2.12 및 Android 0.3.11 이상이 필요합니다.",
        "requirements_jp": "일본 패키지는 일본어 규칙을 지원하는 최신 AliKa 버전이 필요합니다. Android에서의 가져오기는 아직 실제 기기에서 확인하지 않았습니다.",
        "requirements_kr": "한국 패키지는 한국어 규칙을 지원하는 최신 AliKa 버전이 필요합니다. Windows와 실제 Android 기기에서 확인했습니다.",
        "kr_preview": "미리 보기",
        "kr_preview_note": "9학년(중3)은 2027학년도 적용 예정인 2022 개정 교육과정의 미리 보기입니다. 2026학년도 중3은 아직 2015 개정 교육과정으로 배웁니다.",
        "lgs_title": "LGS 2027 모의고사 패키지",
        "lgs_body": "6개 과목마다 모의고사 10회분(튀르키예어). 과목 패키지와 별도이며, AliKa는 이 문항을 LGS 모의고사에서만 사용합니다.",
        "lgs_download": "LGS 패키지 다운로드",
        "prep_title": "LGS 2028 대비 — 7학년",
        "prep_body": "2028년에 LGS를 볼 7학년을 위한 맥락형 문제(튀르키예어). 모의고사 팩은 5회분이며, AliKa가 아이가 배운 단원에 맞춰 각 회를 줄입니다. 단원 세트는 각 단원이 끝날 때 풀며 설명이 함께 제공됩니다.",
        "prep_exam": "모의고사 (5회분)",
        "prep_units": "단원 세트",
        "prep_exam_download": "모의고사 팩 다운로드",
        "prep_units_download": "단원 세트 다운로드",
        "prep_note": "AliKa Windows 1.2.15 이상 또는 Android 0.3.19 이상이 필요합니다. 단원 세트는 모의고사 팩의 일정에 따라 열리므로 둘 다 설치하세요. 공식 LGS 문제가 아닙니다.",
        "primary_title": "초등 시각 활동",
        "primary_body": "색깔 도형 카드로 된 시각 문항 {}개: 닮은 것 찾기, ‘다음은 무엇일까?’, ‘다른 하나 찾기’, ‘표 완성하기’. 글을 읽지 않아도 됩니다.",
        "primary_note": "미리보기: 아직 아이들과의 시험 사용을 거치지 않았습니다. AliKa Windows 1.2.12 이상 또는 Android 0.3.12 이상이 필요합니다.",
        "primary_download": "활동 패키지 다운로드",
        "age": "{}~{}세",
        "games_title": "공유 화면 게임 패키지",
        "games_body": "낱말 돌림판과 이름·도시·동물을 9개 언어, 4개 연령대별 패키지로 제공합니다. 공유 화면에서 하고, 모두 자기 휴대폰으로 참여합니다.",
        "games_install": "Windows에서는 서재 › 게임 › 게임 추가로 패키지를 설치하세요(AliKa Windows 1.2.12 이상). Android TV는 앱 안에서 이 패키지를 내려받습니다.",
        "words": "{}문제",
        "rounds": "{}라운드",
        "other_langs": "다른 언어",
        "word-wheel": ("낱말 돌림판", "힌트로 숨은 낱말을 찾아보세요. 연령대별로 따로 준비된 버전."),
        "name-city": ("이름·도시·동물", "익숙한 낱말 게임을 공유 화면에서. 연령대별로 따로 준비된 버전."),
    },
}
# İlkokul yaş paketleri ve BİLSEM (Türkçe içerik; yalnız Türkçe içerik sayfasında). 9 = 9 yaş ve üstü
# (uygulamanın shared/primary_age_table.json'u). {windows}/{android}: katalogdaki requirements.primary.
PRIMARY_TOP_AGE = 9
PRIMARY_TR_LABELS = {
    "intro": ("Kurulumda İlkokul seçeneğini ve çocuğun yaşını seçin. Paket ekleme adımında indirmeyi başlatın. "
              "AliKa seçtiğiniz yaşın derslerini, görsel etkinlikleri içeren BİLSEM paketini ve sesleri indirir. "
              "Aşağıdaki dosyalar elle kurulum içindir. Uygulamadan indirdiğiniz paketleri tekrar eklemeyin."),
    "note": ("Sorular MEB ilkokul öğretim programına (Türkiye Yüzyılı Maarif Modeli) dayanır. Yapay zekâyla üretildi "
             "ve yapay zekâ incelemesinden geçti (ilk paketler bağımsız bir incelemeden, ikinci paketler ayrı bir "
             "denetim oturumundan); öğretmen incelemesi yapılmadı. Yaş yerleşimi çocuklarla "
             "denenmedi. AliKa Windows {windows} ya da Android {android} ve sonrası gerekir."),
    "age_one": "{} yaş",
    "age_top": "{} yaş ve üstü",
    "age_title": "{} paket · {} konu anlatımı · {} soru",
    "age_body": "Altı beceri alanı; sorular yaşın okuma ve sayı sınırlarına göre yazıldı.",
    "age_body_voice": ("Okumayı yeni söken çocuk için sorular ve açıklamalar sesli okunur; harf gruplarına göre dört "
                       "ilk okuma paketi vardır. Sesler uygulama kurulumunda yaşa göre ayrıca iner."),
    "age_download": "{} paketlerini indir",
    "bilsem_age": "{}–{} yaş",
    "bilsem_title": "BİLSEM · 200 soru ve 600 görsel etkinlik",
    "bilsem_body": ("Her yaşta 600 ortak görsel etkinlik ve 50 yaşa uygun düşünme sorusu sunulur. "
                    "Bu alıştırmalar resmî BİLSEM soruları değildir. Sonuçlar tanı amacıyla kullanılamaz."),
    "bilsem_download": "BİLSEM paketini indir",
}
LANGUAGE_NATIVE_NAMES = {
    "tr": "Türkçe", "en": "English", "de": "Deutsch", "es": "Español", "fr": "Français",
    "pt": "Português", "ru": "Русский", "ja": "日本語", "ko": "한국어",
}
# Sitede yayımlanan kapsam (tools/content_catalog.py PUBLISHED_GRADES ile aynı: Türkiye 5–8, Japonya 7–9, Güney Kore 7–9; Kore 9. sınıf ön hazırlık): hazır / plan aşamasında / ders sözcüğü.
CONTENT_SCOPE_LABELS = {
    "tr": ("Şu an hazır:", "Türkiye ortaokul müfredatı (5–8. sınıf), Japonya ortaokul müfredatı (中学校 1–3, 7–9. sınıf, Japonca) ve Güney Kore ortaokul müfredatı (중학교 1–3, 7–9. sınıf, Korece; 9. sınıf ön hazırlık) için konu anlatımları ve sorular, LGS 2027 deneme paketi, ilkokul (6–10 yaş) görsel etkinlikleri ve ortak ekran oyun paketleri.", "Plan aşamasında:", "İlkokul ve lise ders içerikleri ile Türkiye, Japonya ve Güney Kore dışındaki ülkelerin müfredatları.", "ders"),
    "en": ("Available now:", "Topic explanations and questions for the Turkish middle-school curriculum (grades 5–8, in Turkish), the Japanese middle-school curriculum (中学校 years 1–3, shown as grades 7–9, in Japanese) and the South Korean middle-school curriculum (중학교 years 1–3, shown as grades 7–9, in Korean; grade 9 is a preview), the LGS 2027 practice exam pack, primary visual activities (ages 6–10) and shared-screen game packs.", "In the planning stage:", "Primary and high-school subject content and curricula of countries other than Türkiye, Japan and South Korea.", "subjects"),
    "de": ("Jetzt verfügbar:", "Themenerklärungen und Fragen für den türkischen Lehrplan der Mittelstufe (Klassen 5–8, auf Türkisch), für den japanischen Lehrplan der Mittelstufe (中学校, Jahrgänge 1–3, hier als Klassen 7–9, auf Japanisch) und für den südkoreanischen Lehrplan der Mittelstufe (중학교, Jahrgänge 1–3, hier als Klassen 7–9, auf Koreanisch; Klasse 9 als Vorschau), das LGS-2027-Probeprüfungspaket, visuelle Übungen für die Grundschule (6–10 Jahre) und Spielpakete für den gemeinsamen Bildschirm.", "In Planung:", "Fachinhalte für Grundschule und Oberstufe sowie Lehrpläne anderer Länder als der Türkei, Japans und Südkoreas.", "Fächer"),
    "es": ("Disponible ahora:", "Explicaciones de temas y preguntas del plan de estudios turco de secundaria inferior (5.º a 8.º curso, en turco), del plan de estudios japonés de secundaria inferior (中学校, cursos 1 a 3, mostrados como 7.º a 9.º, en japonés) y del plan de estudios surcoreano de secundaria inferior (중학교, cursos 1 a 3, mostrados como 7.º a 9.º, en coreano; el 9.º es una versión preliminar), el paquete de exámenes de práctica LGS 2027, actividades visuales de primaria (6–10 años) y paquetes de juegos para la pantalla compartida.", "En fase de planificación:", "Contenidos de asignaturas de primaria y bachillerato y planes de estudios de países distintos de Turquía, Japón y Corea del Sur.", "asignaturas"),
    "fr": ("Disponible maintenant :", "Explications de cours et questions pour le programme turc du collège (classes 5 à 8, en turc), le programme japonais du collège (中学校, années 1 à 3, présentées comme classes 7 à 9, en japonais) et le programme sud-coréen du collège (중학교, années 1 à 3, présentées comme classes 7 à 9, en coréen ; la classe 9 est un aperçu), le pack d’examens blancs LGS 2027, des activités visuelles pour le primaire (6–10 ans) et des packs de jeux pour l’écran commun.", "En phase de planification :", "Les contenus de matières du primaire et du lycée et les programmes de pays autres que la Turquie, le Japon et la Corée du Sud.", "matières"),
    "pt": ("Disponível agora:", "Explicações de temas e perguntas do currículo turco do 5.º ao 8.º ano (em turco), do currículo japonês do 7.º ao 9.º ano (中学校 1–3, em japonês) e do currículo sul-coreano do 7.º ao 9.º ano (중학교 1–3, em coreano; o 9.º ano é uma pré-visualização), o pacote de exames de treino LGS 2027, atividades visuais do 1.º ciclo (6–10 anos) e pacotes de jogos para o ecrã partilhado.", "Em fase de planeamento:", "Conteúdos de disciplinas do 1.º ciclo e do ensino secundário e os currículos de países além da Turquia, do Japão e da Coreia do Sul.", "disciplinas"),
    "ru": ("Сейчас доступно:", "Объяснения тем и вопросы по турецкой программе средней школы (5–8 классы, на турецком языке), японской программе средней школы (中学校, годы 1–3, показаны как 7–9 классы, на японском языке) и южнокорейской программе средней школы (중학교, годы 1–3, показаны как 7–9 классы, на корейском языке; 9 класс — предварительная версия), пакет пробных экзаменов LGS 2027, визуальные задания для начальной школы (6–10 лет) и игровые пакеты для общего экрана.", "На этапе планирования:", "Предметные материалы для начальной и старшей школы и программы стран, кроме Турции, Японии и Южной Кореи.", "предметов"),
    "ja": ("現在提供中：", "トルコの中学校課程（5〜8年生、トルコ語）、日本の中学校課程（中学1〜3年、サイト上は7〜9年生、日本語）と韓国の中学校課程（中学1〜3年、サイト上は7〜9年生、韓国語。9年生は先行版）の単元解説と問題、LGS 2027 模擬試験パック、小学生向けビジュアル課題（6〜10歳）、共有画面用ゲームパック。", "計画段階：", "小学校・高校の教科コンテンツと、トルコ・日本・韓国以外の国のカリキュラム。", "教科"),
    "ko": ("현재 제공:", "튀르키예 중학교 과정(5~8학년, 튀르키예어), 일본 중학교 과정(중학교 1~3학년, 사이트에서는 7~9학년, 일본어)과 한국 중학교 과정(중학교 1~3학년, 사이트에서는 7~9학년, 한국어, 9학년은 미리 보기)의 단원 설명과 문제, LGS 2027 모의고사 패키지, 초등 시각 활동(6~10세), 공유 화면 게임 패키지.", "계획 단계:", "초등학교·고등학교 과목 콘텐츠와 튀르키예·일본·한국 외 다른 나라 교육과정.", "과목"),
}
# İçerik sayfasında ülke seçicinin açıldığı ülke: Japonca sayfa Japonya, Korece sayfa Güney Kore paketleriyle, diğerleri Türkiye ile açılır.
CONTENT_DEFAULT_COUNTRY = {"ja": "japonya", "ko": "kore"}
THOUSANDS_SEPARATORS = {"tr": ".", "de": ".", "es": ".", "pt": ".", "fr": "\u202f", "ru": "\u00a0"}
CONTENT_BOOK_LABELS = {
    "tr": ("Ana sayfaya dön", "Hazır içerik defteri", "Ülke", "Sınıf paketi", "Ders paketi", "Hata, geliştirme fikri veya eleştiriniz mi var? Bize yazın."),
    "en": ("Back to the home page", "Ready content ledger", "Countries", "Grade packs", "Subject packs", "Found an issue or have an idea? Tell us."),
    "de": ("Zur Startseite", "Heft mit fertigen Inhalten", "Länder", "Klassenpakete", "Fachpakete", "Fehler oder Idee? Schreiben Sie uns."),
    "es": ("Volver a la página de inicio", "Cuaderno de contenido preparado", "Países", "Paquetes por curso", "Paquetes por asignatura", "¿Ha encontrado un error o tiene una idea? Escríbanos."),
    "fr": ("Retour à l’accueil", "Cahier de contenus prêts", "Pays", "Packs par niveau", "Packs par matière", "Une erreur ou une idée ? Écrivez-nous."),
    "pt": ("Voltar à página inicial", "Caderno de conteúdos prontos", "Países", "Pacotes por ano", "Pacotes por disciplina", "Encontrou um erro ou tem uma ideia? Escreva-nos."),
    "ru": ("На главную страницу", "Каталог готовых материалов", "Страны", "Пакеты классов", "Пакеты предметов", "Нашли ошибку или есть идея? Напишите нам."),
    "ja": ("ホームに戻る", "すぐ使える教材ノート", "国", "学年パック", "教科パック", "不具合や改善案がありましたらお知らせください。"),
    "ko": ("홈으로 돌아가기", "준비된 콘텐츠 노트", "국가", "학년 패키지", "과목 패키지", "오류나 개선 아이디어가 있나요? 알려주세요."),
}
MICROSOFT_STORE_BASE_URL = "https://apps.microsoft.com/detail/9N3P9F5ZKR5S"
PLAY_STORE_BASE_URL = "https://play.google.com/store/apps/details?id=com.alika.parental"
STORE_MARKETS = {
    "tr": {"cid": "site_home_tr", "price": "80.00", "currency": "TRY"},
    "ja": {"cid": "site_home_ja", "price": "230", "currency": "JPY"},
    "ko": {"cid": "site_home_ko", "price": "2500", "currency": "KRW"},
}
# Alt sayfaların menüsü ve altlığı yeni ana sayfanın dil dosyalarından okunur (src/home/i18n/{lang}.ts).
HOME_I18N = SRC / "home" / "i18n"
# Sosyal medya hesapları: ana sayfa altlığı, ana sayfa JSON-LD sameAs ve tools/check.py ile aynı liste.
# Erişilebilir adlar dil dosyasındaki footer.social bloğundan okunur.
SOCIAL_PROFILES = json.loads((SRC / "data" / "social.json").read_text(encoding="utf-8"))["profiles"]
# WhatsApp Business destek hattı (+90 540 104 12 83); src/home/Home.tsx WHATSAPP_URL ile aynı.
WHATSAPP_URL = "https://wa.me/905401041283"
# WhatsApp duyuru kanalı «AliKa»; src/home/Home.tsx WHATSAPP_CHANNEL_URL ile aynı.
WHATSAPP_CHANNEL_URL = "https://whatsapp.com/channel/0029VbDm5zVBlHpWojd3aS3T"
# Ana sayfadaki GUIDE_PATHS ile aynı: yalnız gerçekten var olan rehberler.
GUIDE_LINKS = {"tr": "/rehber/", "en": "/en/guides/windows-child-screen-time/", "ja": "/ja/guides/family-screen-time-rules/"}
# Yasal metinler: Türkçe sayfalar Türkçe sürüme, diğer diller İngilizceye bağlanır.
LEGAL_TR = {"gizlilik": "gizlilik", "kullanim-kosullari": "kullanim-kosullari"}
GUIDE_BASE = "rehber"
UK_GUIDE_PATH = "en/guides/windows-child-screen-time"
UK_LANDING_PATH = "en/uk-windows-screen-time"
UK_CAMPAIGN_ID = "community_guide_windows_uk_v1"
# Japonya planı Aşama 1.1: Japonca ilk rehber (medya/japonya-tanitim-2026-11/PLAN.md).
# Rakamlar こども家庭庁 令和7年度 調査結果（概要, 2026-03-27）'den; yeni yıl yayımlanınca güncellenir.
JA_GUIDE_SOURCE = "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/9a55b57d-cd9d-4cf6-8ed4-3da8efa12d63/67f41585/20260327_policies_youth-kankyou_internet_research_results-etc_21.pdf"
JA_GUIDE = {
    "path": "ja/guides/family-screen-time-rules",
    "campaign_id": "site_guide_rules_ja",
    "updated": ("2026-11-07", "2026年11月7日"),
    "eyebrow": "Windows・Android · 保護者向けガイド",
    "title": "子どものスクリーンタイム、家族でルールを決める4つの質問",
    "description": "平日と休日の時間、終わる時刻と使う場所、例外とふり返り。中学生くらいのお子さまがいる家庭向けに、話し合いで使える4つの質問と、印刷できる1週間の計画表を紹介します。",
    "lede": (
        "スクリーンタイムのルールは、時間をめぐってもめる前に、落ち着いているときに家族で決めておくと続けやすくなります。"
        "このガイドでは、中学生くらいのお子さまがいる家庭向けに、話し合いで使える4つの質問と、印刷して一緒に書き込める1週間の計画表を紹介します。"
    ),
    "sections": (
        ("調査から：ルールの「つもり」のずれ", (
            "こども家庭庁の令和7年度「青少年のインターネット利用環境実態調査」によると、インターネットを利用している10〜17歳の平日1日あたりの平均利用時間は約5時間27分、中学生では約5時間24分でした。勉強や趣味など、すべての目的と機器の合計です。",
            "同じ調査で、家庭にインターネット利用のルールがあると答えた中学生は74.5%、中学生の保護者は81.9%でした。保護者は「ある」と思っていても、子どもにはそう伝わっていない家庭があるということです。高校生では、それぞれ44.3%と58.3%でした。",
            "ルールは決めるだけでなく、子どもと同じ言葉で確認しておくことが大切です。次の4つの質問を、家族で順番に話してみてください。",
        )),
        ("質問1：何のために使っている？", (
            "まず、お子さまが画面を何に使っているかを聞いてみましょう。宿題や調べもの、友だちとの連絡、動画、ゲーム。どれが本人にとって大事かが分かると、ルールの理由も説明しやすくなります。",
            "学校の端末で宿題をする時間を1日の時間に含めるかどうかも、ここで決めておきます。中学生なら自分の案を出せる年齢です。最後に決めるのは保護者でも、本人の案を聞いておくと、ルールに納得しやすくなります。",
        )),
        ("質問2：平日と休日、1日どのくらい？", (
            "平日は部活や塾、宿題、睡眠で時間が限られ、休日は少し余裕があります。平日と休日で別々の1日の時間を決めるほうが、多くの家庭では現実的です。",
            "最初の週は、今の使い方に近い、守れそうな時間から始めましょう。いきなり大きく減らすより、週1回のふり返りで少しずつ調整するほうが続けやすくなります。",
        )),
        ("質問3：何時に終わる？どこで使う？", (
            "1日の合計と同じくらい大切なのが、夜何時に画面を終えるかです。平日の終わる時刻を決めておきましょう。休日は少し遅くてもかまいません。",
            "食卓や寝室など、画面を使わない場所を決めるのも一つの方法です。家族みんなが同じルールを守ると、子どもも受け入れやすくなります。",
        )),
        ("質問4：例外のときは？いつ見直す？", (
            "誕生日、長い休み、テスト前、課題の多い日などは、いつものルールを一時的に変えることがあります。そのとき誰が決めるのか、追加の時間をどう渡すのかを前もって話しておきましょう。一度の例外で毎日のルールが変わるわけではないことも、はっきり伝えます。",
            "週に1回、たとえば日曜の夜に10分ほど、計画がうまくいったかを一緒にふり返ります。変えるのは1週間に1つだけにすると、何が効いたのかが分かりやすくなります。冬休みや新学期の前は、ルールを見直すよいタイミングです。",
        )),
        ("つまずきやすいところ", (
            "つまずきやすいのは、もめている最中にルールを決める、一度にたくさんのルールを始める、子どもに伝えずにルールを変える、紙に書かずに口約束だけにする、といった場面です。",
            "スクリーンタイムをいつもごほうびや罰として使うと、計画の目的があいまいになりがちです。計画の目的は、1日の流れを前もって分かるようにすることです。",
        )),
    ),
    "printable": {
        "title": "1週間の家族スクリーンタイム計画表",
        "note": "印刷して、お子さまと一緒に書き込み、見える場所に貼りましょう。",
        "columns": ("曜日", "画面の時間", "終わる時刻", "画面以外の予定"),
        "rows": tuple((day, "", "", "") for day in ("月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日")),
        "button": "計画表を印刷する",
    },
    "product": ("決めた計画を端末で続けたいときは", (
        "AliKaペアレンタルコントロールは、家族で決めた計画をWindowsパソコンとAndroidスマホ・タブレットで実行します。曜日ごとの時間と就寝時刻を設定でき、お子さまは画面で残り時間といつ終わるかを確認できます。",
        "希望すれば、保護者が追加した問題に答えて、保護者が決めた上限の範囲で追加時間を獲得することもできます。何問正解で1分になるか、1日の上限をどうするかは保護者が決めます。AliKaのアカウントは不要です。",
        "iPhone、iPad、Mac版はありません。",
    )),
    "sources": (
        ("こども家庭庁「令和7年度 青少年のインターネット利用環境実態調査 調査結果（概要）」（PDF）", JA_GUIDE_SOURCE),
        ("こども家庭庁「青少年のインターネット利用環境実態調査」調査票・調査結果等", "https://www.cfa.go.jp/policies/youth-kankyou/internet_research/results-etc"),
    ),
    "related": (("Windowsパソコンで子どもの利用時間を管理する方法", "/ja/guides/windows-child-screen-time/"),),
}
# Japonya planı Aşama 1.2: Windows rehberi. Family Safety bilgileri Microsoft'un Japonca
# yardım sayfalarından (7 Kasım 2026); arayüz değişirse metin yeniden kontrol edilir.
JA_GUIDE_WINDOWS = {
    "path": "ja/guides/windows-child-screen-time",
    "campaign_id": "site_guide_windows_ja",
    "updated": ("2026-11-07", "2026年11月7日"),
    "eyebrow": "Windows 10・11 · 保護者向けガイド",
    "title": "Windowsパソコンで子どもの利用時間を管理する方法",
    "description": "Windows 10・11のパソコンで子どもの利用時間を管理する2つの方法、無料のMicrosoft Family SafetyとAliKaを比べます。必要なもの、できること、向いている家庭を紹介します。",
    "lede": (
        "家族で使うWindowsパソコンで、子どもの利用時間を管理する方法は1つではありません。"
        "このガイドでは、Microsoftが無料で提供している「Microsoft Family Safety（ファミリー セーフティ）」と、AliKaの2つの方法について、必要なもの、できること、向いている家庭を順に紹介します。"
    ),
    "sections": (
        ("まず、家族で何を決めるか", (
            "設定を始める前に、平日と休日の1日の時間、夜に画面を終える時刻、ゲームや動画などアプリごとの扱いを家族で決めておきましょう。ツールは、決めたルールを続けるための手段です。",
            "ルールの決め方は、ガイド「子どものスクリーンタイム、家族でルールを決める4つの質問」で紹介しています。このページの最後にリンクがあります。",
        )),
        ("方法1：Microsoft Family Safety（無料）", (
            "Microsoft Family Safetyは、Microsoftが無料で提供している家族向けの機能です。Windowsパソコンのほか、XboxやAndroid端末の利用時間にも使えます。",
            "使うには、保護者とお子さまのそれぞれにMicrosoftアカウントが必要です。保護者がファミリー グループを作ってお子さまを追加し、お子さまは自分のMicrosoftアカウントでWindowsにサインインします。利用時間の制限は、ファミリー グループに接続された端末にだけ設定できます。",
            "設定は、Webサイト（account.microsoft.com/family）か、Microsoft Family Safetyアプリで行います。曜日ごとに、端末を使える時間帯と1日の合計時間を決められます。アプリやゲームごとの制限、Webサイトと検索のフィルターもあります。",
            "Webと検索のフィルターは、お子さまが自分のMicrosoftアカウントでサインインしたMicrosoft Edgeで働きます。フィルターをオンにすると、ほかのブラウザーはブロックされます。画面や手順は変わることがあるため、設定の前にMicrosoftの最新のヘルプを確認してください。",
        )),
        ("方法2：AliKa（有料・無料体験あり）", (
            "AliKaは、WindowsとAndroid向けのペアレンタルコントロールアプリです。AliKaのアカウントも、お子さまのMicrosoftアカウントも必要ありません。設定は、パソコンの保護者用画面でPINを入力して行います。",
            "曜日ごとの1日の時間、就寝時間（夜9時から朝7時のように日付をまたぐ設定もできます）、アプリごとの1日の時間またはブロック、Webサイトごとの1日の時間、Webフィルター（ブロックリストとセーフサーチ）を設定できます。Webのルールを有効にするとき、Windowsが管理者の許可を求めることがあります。",
            "お子さまは画面で残り時間を確認できます。時間が終わるとロック画面が表示され、どのルールで止まったのかと、次に何をすればよいかが分かります。必要なときは、保護者が一時的に時間を許可することもできます。",
            "希望すれば、保護者が追加した問題に答えて、保護者が決めた上限の範囲で追加時間を獲得することもできます。何問正解で1分になるか、1日の上限をどうするかは保護者が決めます。iPhone、iPad、Mac版はありません。",
        )),
    ),
    "comparison": {
        "title": "2つの方法を比べる",
        "note": "2026年11月7日時点の情報です。Microsoft Family Safetyの機能や手順は変わることがあります。",
        "columns": ("", "Microsoft Family Safety", "AliKa"),
        "rows": (
            ("料金", "無料", "有料（Windows版は7日間の無料体験あり）"),
            ("必要なアカウント", "保護者とお子さまのMicrosoftアカウント、ファミリー グループ", "AliKaのアカウントは不要。お子さまのMicrosoftアカウントも不要"),
            ("設定する場所", "Webサイトまたはアプリ", "お子さまのパソコンの保護者用画面（PINで保護）"),
            ("時間の決め方", "曜日ごとの使える時間帯と合計時間", "曜日ごとの1日の時間と就寝時間"),
            ("アプリ・ゲーム", "アプリとゲームごとの制限", "アプリごとの1日の時間、またはブロック"),
            ("Web", "Microsoft Edgeでのフィルター（ほかのブラウザーはブロック）", "Webサイトごとの時間、ブロックリスト、セーフサーチ"),
            ("時間を増やす方法", "保護者が時間を追加", "保護者の一時的な許可、または問題に答えて獲得（任意・上限は保護者が決定）"),
            ("対応端末", "Windows、Xbox、Android", "Windows 10・11、Android"),
        ),
    },
    "after_sections": (
        ("どちらが合う？", (
            "家族ですでにMicrosoftアカウントを使っている、Xboxの時間も同じ場所で管理したい、費用をかけたくない、という家庭には、Microsoft Family Safetyが自然な選択です。まず無料の方法から試すのもよいでしょう。",
            "お子さまのMicrosoftアカウントを作らずに管理したい、パソコンの画面でルールと残り時間をお子さまに見せたい、問題に答えて時間を増やす仕組みを使いたい、という家庭には、AliKaが合うかもしれません。",
            "どちらを使う場合も、何を設定したのかをお子さまに説明しておきましょう。ルールが見えていると、時間が来たときにもめにくくなります。",
        )),
        ("最初の1週間で確認すること", (
            "決めた時刻にルールが動くか、お子さまが残り時間を理解できているか、就寝時間が家庭の生活に合っているかを確認します。",
            "思わぬところで止まったときは、まず家族でルールを見直しましょう。変える設定を1週間に1つにすると、何が効いたのかが分かりやすくなります。",
        )),
    ),
    "sources": (
        ("Microsoft サポート「デバイス間で画面の時間制限を設定する」", "https://support.microsoft.com/ja-jp/family-safety/set-screen-time-limits-across-devices"),
        ("Microsoft サポート「Microsoft Family Safety を使用して Web サイトや検索結果をフィルター処理する」", "https://support.microsoft.com/ja-jp/family-safety/filter-websites-and-searches-using-microsoft-family-safety"),
    ),
    "related": (("子どものスクリーンタイム、家族でルールを決める4つの質問", "/ja/guides/family-screen-time-rules/"),),
}
JA_GUIDES = (JA_GUIDE, JA_GUIDE_WINDOWS)
# Eski alt sayfalar yeni ana sayfanın bölümlerine yönlenir; yalnız içerik kataloğu ayrı sayfa kalır.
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

GUIDES = (
    {
        # R1: metinler Resmî Gazete'den karşılaştırıldı (20 Ekim 2026), 21 Ekim 2026'da yayımlandı;
        # 12 Kasım 2026'da yürürlük (1 Kasım 2026) sonrası geçmiş zamana çevrilmiş hali yayımlandı; 31 Mart 2027 öncesi yeniden gözden geçirilir.
        "slug": "15-yas-alti-sosyal-medya-duzenlemesi",
        "updated": ("2026-11-12", "12 Kasım 2026"),
        "campaign_id": "site_rehber_15yas_tr",
        "platform": "both",
        "video": "15-yas-sosyal-medya",
        "video_heading": "Rehberin video özeti",
        "video_label": "1 Kasım’da ne değişiyor? Ebeveynler için 5 soru · 2:53",
        "video_short": "15-yas-bosalan-saatler",
        "video_short_label": "Boşalan saatleri planlayın · 0:19",
        "eyebrow": "Gündem · Ebeveynler için sade rehber",
        "title": "15 Yaş Altı Sosyal Medya Düzenlemesi: 1 Kasım’da Ne Değişti?",
        "description": "15 yaş altına sosyal medya düzenlemesi 1 Kasım 2026’da başladı. e-Devlet ile yaş doğrulama, 15–18 yaş hesapları, 31 Mart 2027 tarihi ve ailelerin yapabilecekleri.",
        "lede": (
            "1 Kasım 2026’dan bu yana Türkiye’den erişilebilen sosyal ağ sağlayıcıları, 15 yaşını doldurmamış çocuklara hizmet sunamıyor. "
            "15–18 yaş arasındaki çocukların hesapları ise daha korumalı ayarlarla çalışıyor. "
            "Bu rehber, Resmî Gazete’de yayımlanan metinlerin ailelere dokunan kısmını sade bir dille özetler ve boşalan zaman için bir plan önerir. Hukuki danışmanlık değildir."
        ),
        "sections": (
            ("Düzenleme ne zaman başladı, dayanağı ne?", (
                "Dayanak, 1 Mayıs 2026 tarihli Resmî Gazete’de yayımlanan 7578 sayılı Kanun’dur. Bu Kanun, 5651 sayılı İnternet Kanunu’nun ek 4. maddesini değiştirdi; sosyal ağlarla ilgili hüküm yayımdan altı ay sonra yürürlüğe girdi.",
                "Uygulamanın ayrıntıları, Cumhurbaşkanlığı Siber Güvenlik Başkanlığı’nın hazırladığı ve 10 Ekim 2026 tarihli Resmî Gazete’de yayımlanan yönetmelikte yer alıyor. Yönetmelik 1 Kasım 2026’da yürürlüğe girdi ve Türkiye’den erişilebilen yurt içi ve yurt dışı kaynaklı sosyal ağ sağlayıcılarını kapsıyor.",
            )),
            ("15 yaş altı için ne değişti?", (
                "Sosyal ağ sağlayıcı, 15 yaşını doldurmamış çocuklara hizmet sunamaz. Yaş doğrulamasında 15 yaşını doldurmadığı görülen çocukların hesap açma talepleri reddedilir.",
                "Yayımlanan metinlerde ebeveyn izniyle hesap açmaya yönelik bir istisna yer almıyor. Kural, çocuğun ya da ailenin değil, platformun yükümlülüğü olarak yazılmıştır.",
            )),
            ("Mevcut hesaplar: 31 Mart 2027", (
                "1 Kasım’dan önce açılmış hesapların da 31 Mart 2027’ye kadar en az bir kez yaş doğrulamasından geçmesi gerekiyor. 15 yaşını doldurmadığı görülen çocukların mevcut hesapları, kullanıcıya bilgi verilerek kapatılır.",
                "Kapatılan hesaba ait veriler, itiraz yoksa gecikmeden; itiraz varsa süreç bittikten sonra silinir. Çocuğunuzun saklamak istediği fotoğraf, video ya da yazışmalar varsa bunları bu tarihten önce birlikte yedeklemeyi konuşabilirsiniz. Platformlar doğrulamayı bu tarihten önce de isteyebilir.",
            )),
            ("Yaş nasıl doğrulanacak?", (
                "Doğrulama e-Devlet Kapısı üzerinden yapılır. Kullanıcı e-Devlet’te kimliğini doğrulayarak bir yaş doğrulama belirteci oluşturur ve bunu ilgili platforma yükler. Belirteç yalnız 15 ve 18 yaş eşiklerinin geçilip geçilmediğini gösterir; ad, kullanıcı adı gibi kişisel bilgi taşımaz ve platform onu yaş doğrulaması dışında kullanamaz.",
                "İlk doğrulamadan sonra platform kendi yöntemlerini de kullanabilir. Bir hesabın yaş aralığına aykırı kullanıldığına dair makul şüphe olursa hesap askıya alınır ve yeniden belirteçle doğrulama istenir.",
                "e-Devlet şifrenizi kimseyle paylaşmayın. Yaş doğrulaması gerekçesiyle şifre, kimlik fotoğrafı ya da ödeme isteyen mesaj ve sitelere karşı dikkatli olun; doğrulamayı yalnız platformun kendi uygulamasından ve e-Devlet’in resmî adresinden yapın.",
            )),
            ("15–18 yaş: hesaplar nasıl değişti?", (
                "15 yaşını doldurmuş çocukların hesapları varsayılan olarak gizli olur ve herkese açık hale getirilemez. Takipçi ve takip edilen listelerini başkaları göremez. Çocuğa yalnız onun takip ettiği hesaplar mesaj gönderebilir; mesajın görüldü bilgisi karşı tarafa gitmez.",
                "Bu hesaplarda canlı yayın açılamaz. İçerikleri kaydırarak ya da kendiliğinden art arda sunan tasarımlar kullanılamaz. Çocuğun verileri davranışa göre kişiselleştirme, profilleme ya da kişiselleştirilmiş reklam için kullanılamaz; telefon rehberi gibi kişi listeleriyle eşleştirme yapılmaz ve çocuk hesabı başkalarına takip önerisi olarak gösterilmez.",
                "Yönetmelik ayrıca bağımlılık geliştirme etkisi doğurabilecek hizmetlerin bu yaş grubuna sunulamayacağını ve çocuğun profil fotoğrafı, paylaşımları ve görsellerinin başkalarınca ekran görüntüsü alınmasına karşı teknik önlem alınacağını söyler.",
            )),
            ("Platformların sunacağı ebeveyn kontrol araçları", (
                "Sosyal ağlar, anne, baba ya da vasi gibi çocuk hakkında karar verme yetkisi olan kişiler için ebeveyn kontrol araçları sunmak zorunda. Bu araçlar en az şunları içerir: hesap ve özellik ayarlarının yönetimi, satın alma ve ücretli üyelik için ebeveyn onayı ve harcama sınırı, kullanım süresinin izlenmesi ve sınırlanması, konum paylaşımının yönetimi.",
                "Araçlar Türkçe sunulur ve farklı cihazlarda çalışır. Etkinleştirildiğinde çocuğa açıkça bildirilir; çocuk, ebeveynin bilgisi ve güvenlik doğrulaması olmadan bunları kapatamaz. Yönetmelik, araçların çocuğun mahremiyetini orantısız biçimde ortadan kaldırmayacak, gözetimden çok iletişime dayanacak şekilde tasarlanmasını da ister.",
                "Bu araçları çocuğunuzla birlikte, ona ne göreceğinizi ve neyi görmeyeceğinizi anlatarak açın. Gizli değil, konuşulmuş bir kural daha kolay benimsenir.",
            )),
            ("Yanlış sonuç çıkarsa: başvuru ve itiraz", (
                "Platformlar; yaş doğrulama sonucuna, hesabın askıya alınmasına ya da kapatılmasına ve çocuklara yönelik tedbirlere karşı ücretsiz, Türkçe bir başvuru ve itiraz yolu kurmak zorunda. Başvurular tamamen otomatik sistemlerle sonuçlandırılamaz; bir insan incelemesi yapılır.",
                "İtiraz sürerken hesaba ait içerik ve kişisel veriler silinmez. Sonuca karşı Siber Güvenlik Başkanlığı’na şikâyet ve yargı yolu açıktır; platform bunları bildirimde belirtmek zorundadır.",
            )),
            ("Hangi uygulamalar kapsamda?", (
                "Yönetmelik uygulama adı saymaz. Sosyal ağ sağlayıcıyı, kullanıcıların sosyal etkileşim amacıyla metin, görüntü, ses ve konum gibi içerikleri oluşturmasına, görüntülemesine ya da paylaşmasına imkân sağlayan kişi veya kuruluşlar olarak tanımlar.",
                "Belirli bir uygulamanın nasıl etkileneceğini o uygulamanın kendi duyurularından takip edin. Aynı Kanun oyun platformlarına da derecelendirme ve ebeveyn kontrol araçları gibi ayrı yükümlülükler getiriyor; bu rehber onların ayrıntısına girmiyor.",
            )),
            ("Çocuğunuzla konuşun", (
                "Değişikliği çocuğunuzla açıkça konuşun; bunu bir bildirimden ya da arkadaşlarından değil sizden duyması daha iyidir. Bunun bir ceza olmadığını, kuralın bütün platformlar için geçerli olduğunu söyleyin.",
                "Sosyal medyayı ne için kullandığını sorun: arkadaşlarla konuşmak, video izlemek, bir hobiyi takip etmek. Hangisinin onun için önemli olduğunu bilmek, boşalan zamanı birlikte planlamayı kolaylaştırır. 15 yaşını dolduracak bir çocukla da yeni hesap ayarlarını birlikte gözden geçirin.",
            )),
            ("Boşalan zaman için ailece plan", (
                "Sosyal medyaya ayrılan süre bir anda boşalırsa çocuk bu zamanı başka ekranlarla doldurabilir. Okul günü ve hafta sonu için ayrı bir günlük ekran süresi, sabit bir ekran kapanış saati ve her güne bir ekran dışı etkinlik belirlemek iyi bir başlangıçtır.",
                "Haftalık planı yazdırılabilir tabloyla birlikte hazırlamak için “Ailece ekran süresi planı” rehberine, 16–20 Kasım ara tatili için “Ara tatil ekran süresi planı” rehberine bakabilirsiniz.",
            )),
        ),
        "related": (
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
            ("Ara tatilde ekran süresi nasıl planlanır?", "ara-tatil-ekran-suresi-plani"),
            ("Android telefonda çocuğun ekran süresi nasıl planlanır?", "android-cocuk-ekran-suresi"),
        ),
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü sosyal medya hesaplarını yönetmez ve yaş doğrulaması yapmaz; bu iş platformlara aittir. AliKa, ailece kararlaştırdığınız ekran planını Windows bilgisayarda ve Android telefonda uygular: günlük süre, uyku saati, uygulama sınırı ve web filtresi.",
            "Çocuk kalan süresini ekranında görür ve süre dolduğunda hangi kuralın uygulandığını bilir. İsterseniz sizin eklediğiniz sorulardan çözerek, sizin belirlediğiniz günlük üst sınır içinde ek süre kazanabilir. AliKa hesabı açmanız gerekmez.",
        )),
        "sources": (
            ("7578 sayılı Kanun — Resmî Gazete, 1 Mayıs 2026, sayı 33240", "https://www.resmigazete.gov.tr/eskiler/2026/05/20260501-1.htm"),
            ("Sosyal Ağ Sağlayıcı Tarafından Çocuklara Özgü Ayrıştırılmış Hizmet Sunulmasına ve Yaş Doğrulamaya İlişkin Yönetmelik — Resmî Gazete, 10 Ekim 2026, sayı 33396", "https://www.resmigazete.gov.tr/eskiler/2026/10/20261010-15.pdf"),
        ),
    },
    {
        "slug": "windows-cocuk-ekran-suresi-nasil-yonetilir",
        "title": "Windows'ta Çocuk Ekran Süresi Nasıl Yönetilir?",
        "description": "Windows 10 ve 11'de çocuk ekran süresi için aile kuralı oluşturun; Microsoft Family Safety seçeneklerini ve AliKa'nın görünür, yerel-öncelikli akışını karşılaştırın.",
        "video": "windows-ebeveyn-paneli",
        "video_label": "AliKa Windows ebeveyn paneli · 2:36",
        "campaign_id": "organic_guide_windows_tr",
        "lede": (
            "Windows'ta ekran süresi yönetimi yalnız bir süre sayısı girmek değildir. "
            "Aile kuralının önceden konuşulması, çocuğun kuralı görebilmesi ve istisnaların açıkça açıklanmasıyla daha anlaşılır bir düzen kurulabilir."
        ),
        "sections": (
            ("Önce aile kuralını yazın", (
                "Başlangıç için günlük toplam süreyi, uyku saatini ve okul günü ile hafta sonu arasındaki farkı birlikte belirleyin. Kuralın amacı ceza vermek değil, bilgisayar kullanımına herkesin anlayacağı bir çerçeve koymaktır.",
                "İlk hafta tek bir toplam süre ve tek bir uyku aralığıyla başlayın. Kuralı değiştireceğiniz zamanı da baştan söyleyin; böylece çocuk, değişikliğin gizlice yapıldığını düşünmez.",
            )),
            ("Microsoft Family Safety ile neler yapılabilir?", (
                "Microsoft Family Safety, Microsoft aile grubunda ekran süresi, uygulama ve oyun sınırları ile web ve arama filtreleri gibi yerleşik seçenekler sunar. Microsoft hesabı, aile grubu ve seçtiğiniz özelliğe göre desteklenen cihaz veya tarayıcı gerekebilir.",
                "Yerleşik araç sizin aile düzeninize uygunsa onu kullanmak makul bir başlangıçtır. Ayarları çocukla gözden geçirin; özellikle web filtresi ve uygulama sınırlarının hangi cihazlarda geçerli olduğunu Microsoft'un güncel yardım sayfalarından doğrulayın.",
            )),
            ("AliKa hangi ihtiyaca odaklanır?", (
                "AliKa, Microsoft'un yerleşik çözümünün yerine geçme iddiasında değildir. Windows 10/11'de ebeveynin belirlediği kuralları çocuk ekranında görünür kılmaya, kontrolü rızaya dayalı ve açık tutmaya odaklanır.",
                "Temel kullanım kayıtları cihazda işlenir; yaklaşım yerel-önceliklidir. Aile kuralını kurmadan önce çocuğa hangi bilginin görüleceğini, neyin görülmeyeceğini ve itirazını nasıl dile getirebileceğini anlatın.",
            )),
            ("Süre sınırı ile öğrenme akışını ayırın", (
                "AliKa'da ebeveyn günlük süreyi, uygulama veya web kurallarını kendi aile düzenine göre belirler. Süre bittiğinde çocuk, uygulanmış kuralı ve sonraki adımı görünür biçimde görür; gizli izleme yaklaşımı kullanılmaz.",
                "İsterseniz ebeveynin onayladığı soru bankasında bir akış tanımlanabilir: çocuk soruyu yanıtlar; yanlış yanıtta konu anlatımı veya açıklama gösterilir, soru daha sonra tekrar gelir ve doğru yanıtlar ebeveynin belirlediği kurala göre kontrollü ek süreye dönüşür. Günlük kazanım sınırını da ebeveyn belirler.",
            )),
            ("İlk hafta için kısa kontrol listesi", (
                "İlk kuralın doğru saatte çalıştığını, çocuk ekranındaki kalan sürenin anlaşılır olduğunu ve uyku aralığının aile düzenine uyduğunu kontrol edin. Beklenmeyen bir engel görürseniz önce kuralı birlikte inceleyin.",
                "Bir haftanın sonunda yalnız süre toplamına bakmak yerine, kuralın anlaşılır olup olmadığını yetişkin ve çocuk açısından konuşun. Gerekirse tek bir ayarı değiştirip yeniden deneyin.",
            )),
        ),
    },
    {
        "slug": "windows-11-cocuk-ekran-suresi",
        "campaign_id": "site_rehber_windows11_tr",
        "title": "Windows 11’de Çocuk Ekran Süresi Nasıl Sınırlandırılır?",
        "description": "Windows 11’de günlük süre, uygulama ve web sitesi limitlerini görünür kurallarla ayarlayın. AliKa ebeveyn panelini adım adım inceleyin.",
        "video": "windows-ilk-kurulum",
        "video_label": "AliKa Windows ilk kurulum · 1:35",
        "lede": (
            "Ekran süresi tartışması çoğu zaman “şimdi kapat” cümlesi söylendiğinde başlar. "
            "Daha sakin bir düzen için sınırın önceden belirlenmesi, çocuğun kalan süreyi görebilmesi "
            "ve kilidin nedenini açıkça anlaması gerekir."
        ),
        "sections": (
            ("Windows 11’de önce aile kuralını netleştirin", (
                "Uygulamayı açmadan önce günlük toplam süreyi, uyku aralığını ve hangi uygulamaların ayrıca sınırlandırılacağını çocukla konuşun. AliKa gizli izleme için değil, önceden bilinen aile kurallarını görünür kılmak için tasarlanmıştır.",
                "İlk hafta çok sayıda kural yerine tek bir günlük limit ve bir uyku aralığıyla başlayın. Çocuğun kalan süreyi ve kuralın nedenini anlayıp anlamadığını gözleyin.",
            )),
            ("Günlük ve haftalık ekran süresi nasıl ayarlanır?", (
                "Ebeveyn panelinde her çocuk için günlük toplam dakika belirlenebilir. Haftanın yedi gününe ayrı süre yazılabilir; 0 değeri sınır olmadığı anlamına gelir.",
                "Hafta içi ve hafta sonu düzeniniz farklıysa günleri tek tek ayarlayın. Değişikliği kaydettikten sonra çocuk ekranında kalan sürenin doğru göründüğünü kontrol edin.",
            )),
            ("Uygulama limiti ile tam engel arasındaki fark", (
                "Bir uygulamaya günlük dakika vermek, o uygulamayı tamamen engellemekten farklıdır. Limit dolunca kullanım durur; tam engelde uygulama izin verilene kadar açılamaz.",
                "Önce süre limitiyle başlayın. Tam engeli yalnız aile kuralınız gerçekten bunu gerektiriyorsa kullanın ve nedenini çocuğa açıkça anlatın.",
            )),
            ("Web sitesi süre limiti ve web filtresi aynı şey değildir", (
                "Site süre limiti belirli bir alan adına günlük dakika verir. Süre dolduğunda alan adı gün sonuna kadar engellenir. Web filtresi ise kalıcı engel listesi ve güvenli arama kurallarını yönetir.",
                "Windows, web kuralının uygulanması için yönetici onayı isteyebilir. Yalnız ihtiyacınız olan özelliği açın; gereksiz filtre eklemeyin.",
            )),
            ("Uyku saatini ve geçici ebeveyn iznini ayarlama", (
                "Uyku aralığı gece yarısını geçebilir. Örneğin 21.00–07.00 aralığı tek kural olarak tanımlanabilir.",
                "İstisnai bir durumda geçici izin verirseniz bunun günlük aile kuralını kalıcı olarak değiştirmediğini çocuğa söyleyin.",
            )),
            ("Çocuk süre dolduğunda ne görür?", (
                "AliKa süre dolduğunda görünür bir kilit ekranı gösterir. Çocuk hangi kuralın uygulandığını ve sonraki adımın ne olduğunu görür; engel gizlice çalışmaz.",
                "Kilit metnini ilk kurulumda birlikte inceleyin. Çocuğun ne zaman yeniden kullanabileceğini kendi cümlesiyle anlatabilmesi iyi bir açıklık kontrolüdür.",
            )),
            ("İlk 7 günde kontrol edilmesi gerekenler", (
                "Kurulumun tamamlandığını, ilk kuralın doğru saatte çalıştığını, çocuk ekranındaki kalan sürenin anlaşılır olduğunu ve uyku aralığının aile düzeninize uyduğunu kontrol edin.",
                "Beklenmeyen bir engel veya lisans sorunu görürseniz destek@alika.tr adresine bildirin.",
            )),
        ),
    },
    {
        "slug": "soru-cozerek-ekran-suresi-kazanma",
        "campaign_id": "site_rehber_soru_coz_tr",
        "android_note": (
            "Soru çözerek süre kazanma Android telefon ve tablette de aynı kuralla çalışır: ebeveyn bir dakika için gereken doğru cevap sayısını ve günlük kazanım tavanını belirler, yanlış cevap süre kazandırmaz; ebeveyn isterse belirli sayıda yanlışta süreden düşüm de uygulanır. Sorular tek tek ya da CSV, TXT ve Excel dosyasıyla eklenebilir.",
            "Bu rehberdeki ayrıntılar Windows sürümünden alınmıştır; Android’de ekranlar ve bazı ayrıntılar farklı olabilir. Android aile aboneliği Google Play’de 14 gün ücretsiz denemeyle başlar; Windows satın alımı Android’i kapsamaz.",
        ),
        "title": "Soru Çözerek Ekran Süresi Kazanma: AliKa Nasıl Çalışır?",
        "description": "Çocuğun soru çözerek kontrollü ek süre kazanmasını; soru bankası, ödül oranı ve günlük tavan ayarlarıyla adım adım öğrenin.",
        "video": "alika-reklam",
        "video_label": "Bilgisayarda da, telefonda da · 0:44",
        "lede": (
            "Ekran süresini yalnızca kesmek yerine bir kısmını öğrenmeyle ilişkilendirmek mümkün. "
            "AliKa’da çocuk, ebeveynin eklediği soru bankasından sorular çözer; doğru cevaplar "
            "ebeveynin belirlediği orana göre kontrollü ek süreye dönüşür."
        ),
        "sections": (
            ("Sorular nereden gelir?", (
                "Sorular ebeveynin ekleyip kullanıma açtığı bankadan gelir. Ebeveyn isterse ayrıca otomatik matematik sorularını açabilir; bu seçenek başlangıçta kapalıdır. Hazır ödev veya çocuğa kendiliğinden gönderilen sınırsız içerik iddiası yoktur.",
                "Soruları tek tek ekleyebilir veya CSV/XLSX soru bankası içe aktarabilirsiniz. Türkiye ortaokul (5–8. sınıf) için hazır konu anlatımı ve soru paketleri alika.tr’deki Hazır içerik sayfasındadır; bunlar da ancak ebeveyn içe aktarınca kullanılır. PDF ve EPUB dosyaları ise Kütüphane belgesi olarak kullanılır; soru bankasıyla aynı şey değildir.",
            )),
            ("Kaç doğru cevap kaç dakika kazandırır?", (
                "Ödül oranını ebeveyn belirler. Bir videoda görülen “iki doğru, bir dakika” yalnız örnek ayardır; ürünün değişmez kuralı değildir.",
                "Başlangıçta küçük bir ödül oranı seçin ve çocuğun soruyu okuyarak mı, rastgele mi ilerlediğini gözleyin.",
            )),
            ("Günlük kazanım tavanı neden önemlidir?", (
                "Doğru cevaplar sınırsız süre üretmez. Çocuğun bir günde kazanabileceği en yüksek ek süreyi ebeveyn belirler; isterse günlük soru sayısına da üst sınır koyar.",
                "Bu tavan, öğrenme akışının ailece konuşulan toplam ekran düzenini bozmasını önler.",
            )),
            ("Çocuk soru ekranında ne görür?", (
                "Çocuk soruyu, seçenekleri, ilerlemeyi ve varsa açıklamayı görür. Kazanılan süre, günlük üst sınırla birlikte görünür tutulur.",
                "İlk turda çocuğun yanında olun; düğmelerin, açıklamanın ve süre kazanımının doğru anlaşıldığını kontrol edin.",
            )),
            ("Yanlış cevap ve tekrar akışı nasıl çalışır?", (
                "Yanlış cevap ek süre kazandırmaz. Doğru seçenek ve varsa açıklama gösterilir. Aynı soru hemen yeniden gelmez; araya en az iki farklı soru girer.",
                "Ebeveyn, belirli sayıda yanlış cevapta süreden dakika düşülmesini de ayarlayabilir. Bu düşüm yeni kurulumda açık gelir; değerlerini değiştirebilir ya da 0 yazarak kapatabilirsiniz. Çocuğa bu kuralı ilk turdan önce söyleyin.",
                "Üç yanlış üst üste olduğunda 30 saniyelik bekleme uygulanır. Amaç rastgele işaretleme yerine açıklamayı okuyarak ilerlemektir.",
            )),
            ("Kazanılan süre ve sonuçlar nereden izlenir?", (
                "Ebeveyn panelinde soru sonuçları, ders ve konu gelişimi ile kazanılan süre birlikte incelenebilir. Yeterli örnek bulunmayan konular güçlü ya da zayıf diye etiketlenmez.",
                "Tek bir oturuma dayanarak başarı yorumu yapmayın; düzenli ve yeterli örnek birikmesini bekleyin.",
            )),
            ("Sağlıklı bir başlangıç ayarı örneği", (
                "Kısa bir soru bankası, düşük ödül oranı ve küçük bir günlük kazanım tavanıyla başlayın. Bir hafta sonra hem doğru cevapları hem ekran düzenini birlikte değerlendirin.",
                "Amaç daha çok ekran süresi dağıtmak değil, çocuğa sınır içinde anlamlı bir sonraki adım sunmaktır.",
            )),
        ),
    },
    {
        "slug": "bulutsuz-ebeveyn-kontrolu",
        "campaign_id": "site_rehber_bulutsuz_tr",
        "android_note": (
            "Android’de de kurallar cihazda saklanır; web hesabına veya tarayıcı paneline giriş yapılmaz. Android web filtresi cihazdaki yerel VPN ile alan adı düzeyinde çalışır; sayfa içeriğini buluta gönderen bir tünel değildir.",
            "Android aile aboneliği Google Play üzerinden alınır; abonelik ve dağıtım Google Play’in kendi hizmetidir. Bir aboneliğin 10 cihazda geçerli olması için AliKa sınırlı bir lisans hizmeti kullanır: rastgele aile ve cihaz kimliği, cihaz rolü ve abonelik durumu doğrulanır. Çocuk içeriği, kullanım geçmişi, mesajlar ve ziyaret edilen alan adları bu hizmete gönderilmez. Windows satın alımı Android’i kapsamaz.",
        ),
        "title": "Bulut Hesabı Olmadan Ebeveyn Kontrolü Nasıl Çalışır?",
        "description": "AliKa’nın cihazda kalan verilerle, reklamsız ve zorunlu bulut hesabı olmadan nasıl çalıştığını; yerel aile ağının sınırlarını öğrenin.",
        "video": "ev-agi",
        "video_label": "AliKa ev ağı · 3:43",
        "lede": (
            "Bir ebeveyn kontrolü uygulamasında yalnız “ne yapıyor?” değil, “veri nereye gidiyor?” sorusu da önemlidir. "
            "AliKa’nın temel kullanım kayıtları cihazda tutulur; reklam, üçüncü taraf analitik ve zorunlu AliKa bulut hesabı bulunmaz."
        ),
        "sections": (
            ("Hangi kayıtlar cihazda tutulur?", (
                "Ekran süresi kuralları, uygulama kullanım süreleri, öğrenme sonuçları ve raporlar cihazda işlenir. Ebeveyn paneli toplanan kayıtları görünür kılar.",
                "AliKa’nın kendi bulut eşitleme hizmeti veya ürün kullanım telemetrisi yoktur. Android’deki tek istisna, aile aboneliğini doğrulayan ve yalnız lisans bilgisi işleyen sınırlı hizmettir; ayrıntısı Gizlilik Politikası’ndadır.",
            )),
            ("AliKa neyi görür, neyi görmez?", (
                "Ürün, ebeveynin belirlediği kuralları uygulamak ve raporlamak için gereken yerel bilgiyi işler. Gizli takip, reklam profili veya üçüncü taraf pazarlama amacıyla veri toplamaz.",
                "Çocuk profili ve gerçek gezinme geçmişi tanıtım, ölçüm veya reklam dosyalarına taşınmamalıdır.",
            )),
            ("Tarayıcı geçmişi ile görünür sekme kaydı arasındaki fark", (
                "AliKa tarayıcının geçmiş dosyasını okumaz. Uygulama çalışırken önde olan sekmenin başlığına ilişkin görünürlük sunabilir; bu, geçmiş arşivini içe aktarmak değildir.",
                "Web görünürlüğünün sınırını çocuğa anlatın ve yalnız sahibi olduğunuz ya da velisi olduğunuz cihazlarda kullanın.",
            )),
            ("Reklam, telemetri ve zorunlu hesap neden yok?", (
                "Yerel öncelikli tasarım, aile kuralları ve kullanım kayıtları için AliKa hesabı açmayı zorunlu kılmaz. Uygulamada reklam ağı veya üçüncü taraf analitik SDK’sı bulunmaz.",
                "Microsoft Store lisansı ve dağıtımı işletim sisteminin kendi hizmetleridir; “internete hiçbir zaman ihtiyaç duymaz” iddiası bu nedenle doğru değildir.",
                "Ebeveyn panelindeki “Hata raporu gönder” düğmesi arka planda bir şey göndermez: cihazda bir dosya hazırlar ve ebeveynin kendi e-posta uygulamasını açar. Rapor, yalnız ebeveyn o e-postayı gönderirse ulaşır.",
            )),
            ("Yerel aile ağı nasıl açılır?", (
                "Aile Ağı başlangıçta kapalıdır. Ebeveyn özelliği açıkça etkinleştirip cihazları geçici QR kodla eşleştirir.",
                "Yalnız desteklenen veriler, onaylanan yerel ağda eşleştirilmiş cihazlar arasında şifreli biçimde taşınır; bu aktarım AliKa’ya ait bir bulut sunucusundan geçmez.",
            )),
            ("Aynı Wi-Fi ve açık eşleştirme neden gereklidir?", (
                "Yerel ağ modeli cihazların aynı ev ağına bağlı olmasını ve ebeveynin eşleştirmeyi bilerek başlatmasını gerektirir.",
                "Cihaz çevrimdışıysa durum açıkça gösterilir; gizli veya internet üzerinden sınırsız erişim kurulmaz.",
            )),
            ("Bulutsuz yapının gerçek sınırları", (
                "AliKa internet üzerinden ev dışından takip veya uzaktan komut hizmeti değildir. Cihazların aynı yerel ağda olmadığı senaryolarda Aile Ağı iletişimi beklenmemelidir.",
                "İsteğe bağlı haricî yapay zekâ akışında AliKa yalnız istem hazırlar. Kullanıcı bunu kendi seçtiği hizmete gönderirse o hizmetin hesabı ve gizlilik koşulları geçerlidir.",
            )),
            ("Kurulumdan önce ebeveyn gizlilik kontrol listesi", (
                "Çocuğu bilgilendirin, rıza ekranını birlikte okuyun, yalnız gereken kuralları açın, Aile Ağı’nı kullanmıyorsanız kapalı bırakın ve raporlara erişimi ebeveyn PIN’iyle koruyun.",
                "Gerçek çocuk verisini destek mesajına, tanıtım görseline veya haricî yapay zekâ istemine eklemeyin.",
            )),
        ),
    },
    {
        "slug": "ailece-ekran-suresi-plani",
        "campaign_id": "site_rehber_ekran_plani_tr",
        "platform": "both",
        "title": "Ailece Ekran Süresi Planı Nasıl Yapılır? Haftalık Düzen",
        "description": "Çocukla birlikte haftalık ekran planı kurun: okul günü ve hafta sonu süresi, ekranların kapanacağı saat, ekran dışı zaman ve haftalık gözden geçirme.",
        "video": "ilk-gun-ayarlari",
        "video_label": "AliKa ilk gün ayarları · 2:06",
        "lede": (
            "Ekran süresi planı, sürenin her akşam yeniden tartışılmaması için önceden ve birlikte yapılır. "
            "Okul günü ile hafta sonunu ayırın, ekranların kapanacağı saati sabitleyin ve planı haftada bir kısa bir konuşmayla gözden geçirin. "
            "Aşağıdaki tabloyu yazdırıp çocukla birlikte doldurabilirsiniz."
        ),
        "sections": (
            ("Planı sakin bir anda, birlikte kurun", (
                "Planı süre bittiği ya da tartışmanın başladığı anda değil, herkesin sakin olduğu bir zamanda konuşun. Çocuğa ekranı neler için kullandığını sorun: ödev, oyun, video, arkadaşlarla konuşma. Hangisinin onun için önemli olduğunu bilmek, kuralı daha anlaşılır kılar.",
                "Ortaokul çağındaki bir çocuk kendi önerisini getirebilir. Son kararı ebeveyn verse de çocuğun önerisini dinlemek, planın uygulanmasını kolaylaştırır. Kararlaştırdığınız her kuralı tek cümleyle yazın.",
            )),
            ("Okul günü ile hafta sonunu ayırın", (
                "Okul günlerinde ödev, uyku ve okul sonrası etkinlikler zamanı zaten daraltır; hafta sonu daha esnek olabilir. İki ayrı günlük toplam belirlemek, çoğu aile için tek bir sayıdan daha gerçekçidir.",
                "İlk hafta, bugünkü kullanıma yakın ve uygulanabilir bir süreyle başlayın. Bir anda büyük bir düşüş yapmak yerine haftalık gözden geçirmede küçük adımlarla ilerleyin. Ödev için kullanılan bilgisayar süresinin günlük toplama dahil olup olmadığını da baştan kararlaştırın.",
            )),
            ("Ekranların kapanacağı saati sabitleyin", (
                "Toplam süre kadar önemli olan, ekranların akşam hangi saatte kapanacağıdır. Okul günleri için sabit bir saat belirleyin; hafta sonu bu saat biraz daha geç olabilir.",
                "Yemek masası veya yatak odası gibi ekransız alanlar da plana yazılabilir. Bu kuralların ailedeki herkes için geçerli olması, çocuğun planı benimsemesini kolaylaştırır.",
            )),
            ("Ekran dışı zamanı da plana ekleyin", (
                "Plan yalnız sınırlardan oluşursa çocuk boşalan zamanı nasıl geçireceğini bilemeyebilir. Her güne kısa bir ekran dışı etkinlik yazın: spor, kitap, arkadaşlarla buluşma, evde küçük bir sorumluluk.",
                "Ekran dışı etkinlik ceza olarak değil, günün doğal bir parçası olarak sunulduğunda daha kolay sürdürülür.",
            )),
            ("İstisnaları baştan konuşun", (
                "Doğum günü, bayram, uzun bir okul projesi ya da hastalık günü gibi durumlar planı geçici olarak değiştirebilir. Bu durumlarda kimin karar vereceğini ve ek sürenin nasıl verileceğini önceden söyleyin.",
                "Tek seferlik bir izin, günlük kuralı kalıcı olarak değiştirmez. Bunu açıkça söylemek, ertesi gün aynı izni isteme tartışmasını azaltır.",
            )),
            ("Haftada bir kısa gözden geçirme", (
                "Haftada bir gün, örneğin pazar akşamı, on dakikalık bir konuşmayla planın nasıl gittiğini değerlendirin. Neyin işlediğini, neyin zorlandığını birlikte konuşun.",
                "Her hafta yalnız bir şeyi değiştirin. Aynı anda birçok kuralı değiştirmek, hangisinin işe yaradığını görmeyi zorlaştırır.",
            )),
            ("Sık yapılan hatalar", (
                "Kuralı tartışmanın ortasında koymak, aynı anda çok sayıda kural başlatmak, kuralı çocuğa söylemeden değiştirmek ve planı yazmadan yalnız sözlü bırakmak en sık karşılaşılan sorunlardır.",
                "Ekran süresini sürekli ödül ya da ceza aracı olarak kullanmak da planın amacını belirsizleştirebilir. Planın amacı, günün düzenini önceden belli etmektir.",
            )),
        ),
        "printable": {
            "title": "Haftalık aile ekran planı",
            "note": "Yazdırın, çocukla birlikte doldurun ve görünür bir yere asın.",
            "columns": ("Gün", "Ekran süresi", "Ekranlar kapanır", "Ekran dışı plan"),
            "rows": tuple((day, "", "", "") for day in ("Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar")),
        },
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü, kararlaştırdığınız planı Windows bilgisayarda ve Android telefonda uygular. Haftanın her günü için ayrı süre ve uyku saati girilebilir; çocuk kalan süresini ekranında görür, süre dolduğunda hangi kuralın uygulandığını bilir.",
            "İsterseniz çocuk, sizin eklediğiniz sorulardan çözerek kontrollü ek süre kazanabilir; kaç doğru cevabın bir dakika ettiğini ve günlük üst sınırı siz belirlersiniz. AliKa hesabı açmanız gerekmez.",
        )),
    },
    {
        "slug": "android-cocuk-ekran-suresi",
        "campaign_id": "site_rehber_android_tr",
        "platform": "android",
        "title": "Android Telefonda Çocuğun Ekran Süresi Nasıl Planlanır?",
        "description": "Android telefon ve tablette çocuk ekran süresini planlayın: günlük süre, uygulama sınırı, uyku saati, web filtresi, izinler ve ilk hafta kontrolleri.",
        "video": "android-ilk-kurulum",
        "video_label": "AliKa Android ilk kurulum · 1:40",
        "lede": (
            "Android telefonda ekran süresi planı üç adımda kurulur: telefonun kimin olduğunu belirlemek, günlük süreyi ve uyku saatini ayarlamak, ardından kuralı çocukla birlikte denemek. "
            "Ayarları çocuğun telefonunda, onun bilgisiyle yapın. "
            "Bu rehber genel adımları ve AliKa’nın Android’deki akışını anlatır."
        ),
        "sections": (
            ("Kurmadan önce: telefon kimin, kural ne?", (
                "Önce telefonun kime ait olduğunu netleştirin: yalnız çocuğun kullandığı bir telefon mu, ebeveynle ortak kullanılan bir telefon mu? Ortak telefonda ebeveynin kendi kullanımının nasıl sayılacağını baştan düşünmek gerekir.",
                "Sonra çocukla üç şeyi konuşun: günlük toplam süre, ekranların kapanacağı saat ve ayrıca sınırlanacak uygulamalar. Bu kararlar telefona girilmeden önce yazılı olursa kurulum çok daha hızlı biter.",
            )),
            ("Günlük süre, uygulama sınırı ve uyku saati", (
                "Günlük toplam süre bütün uygulamaları kapsar. Uygulama sınırı ise belirli bir oyun ya da video uygulamasına ayrıca dakika verir. Uyku saati, belirlediğiniz aralıkta telefonu kilitler.",
                "İlk hafta tek bir günlük toplam ve tek bir uyku aralığıyla başlayın. Okul günü ve hafta sonu için farklı süre gerekiyorsa haftalık planı sonra ekleyin.",
            )),
            ("Web filtresi ve güvenli arama", (
                "Web filtresi, engellediğiniz siteleri kapatır ve Google, YouTube ve Bing’de güvenli aramayı zorlar. Android bu özellik için bir kez VPN izni ister; AliKa’da filtreleme telefonun içinde yapılır, gezinme verisi dışarı gönderilmez.",
                "Filtreyi açtıktan sonra çocuğun ödev için kullandığı siteleri birlikte deneyin. Beklenmedik bir engel görürseniz filtre ayarını birlikte gözden geçirin.",
            )),
            ("Android izinleri neden istenir?", (
                "Ekran süresini ölçmek için kullanım erişimi, korumanın çalıştığını göstermek için bildirim, web filtresi için VPN izni gerekir. İzinleri ebeveyn olarak siz verirsiniz; Android ayarlarından her zaman geri alınabilir.",
                "AliKa’da Ayar bekçisi isteğe bağlıdır ve başlangıçta kapalıdır. Açarsanız AliKa kaldırılmak ya da durdurulmak istendiğinde ebeveyn PIN’i sorar. Bu izni vermemek diğer özellikleri kullanmanıza engel olmaz.",
            )),
            ("Soru çözerek ek süre (isteğe bağlı)", (
                "Çocuk, sizin eklediğiniz sorulardan çözerek kontrollü ek süre kazanabilir. Kaç doğru cevabın bir dakika ettiğini, günlük kazanım tavanını ve günlük soru sınırını siz seçersiniz; yanlış cevap süre kazandırmaz.",
                "Ayrıntılar “Soru çözerek ekran süresi kazanma” rehberindedir. Türkiye ortaokul (5–8. sınıf) için hazır konu anlatımı ve soru paketleri alika.tr’deki Hazır içerik sayfasındadır.",
            )),
            ("Birden fazla telefon ve tablet", (
                "Bir AliKa aile aboneliği, ebeveyn telefonu dahil en fazla 10 eşleştirilmiş Android aile cihazında kullanılır. Cihazlar aynı Wi-Fi ağındayken eşleştirilir; eşleştirmeyi kurulumdan sonra da yapabilirsiniz.",
                "Ebeveyn telefonu ebeveyn olarak kurulduğunda çocuk için süre ve soru kuralları o telefonda uygulanmaz. Windows satın alımı Android aboneliğini kapsamaz.",
            )),
            ("İlk hafta kontrol listesi", (
                "Çocuğun ekranında kalan sürenin doğru göründüğünü, uyku saatinin beklenen saatte başladığını, koruma bildiriminin göründüğünü ve web filtresinin ödev sitelerini engellemediğini kontrol edin.",
                "Ebeveyn PIN’ini çocuğun göremeyeceği bir anda girin; kurtarma kodunu telefondan ayrı, güvenli bir yerde saklayın.",
            )),
            ("Sık yapılan hatalar", (
                "İzinleri yarım bırakmak, ilk gün çok sıkı sınırlarla başlamak, kuralı çocuğa söylemeden açmak ve kurtarma kodunu kaybetmek en sık karşılaşılan sorunlardır.",
                "Ayarı çocuğun haberi olmadan değiştirmek de güveni zedeleyebilir. Değişikliği yapmadan önce kısaca söylemek yeterlidir.",
            )),
        ),
    },
    {
        # Karşılaştırma rehberi: Family Link bilgileri Google'ın yardım sayfalarından (12 Kasım 2026) alındı;
        # AliKa tarafı ana sayfa metni, gizlilik politikası ve Android izin listesiyle karşılaştırıldı.
        # Google yardım sayfaları değişirse tablo ve "Kaynaklar" birlikte güncellenir.
        "slug": "family-link-alika-farki",
        "updated": ("2026-11-12", "12 Kasım 2026"),
        "campaign_id": "site_rehber_family_link_tr",
        "platform": "android",
        "eyebrow": "Karşılaştırma · Android telefon ve tablet",
        "title": "Google Family Link ile AliKa Arasındaki Fark Nedir?",
        "description": "Google Family Link ile AliKa’yı yan yana görün: ücret, hesap, uzaktan yönetim, konum, verinin yeri ve soru çözerek ek süre. Hangi aileye hangisi uyar?",
        "video": "android-ebeveyn-paneli",
        "video_label": "AliKa Android ebeveyn paneli · 2:19",
        "lede": (
            "Family Link, Google’ın ücretsiz ebeveyn denetimi uygulamasıdır ve birçok aile için yeterlidir. "
            "AliKa ise ücretlidir, hesap açtırmaz ve çocuk soru çözerek ek süre kazanır. "
            "Bu rehber ikisinin ne yaptığını, ne yapmadığını ve hangi aileye hangisinin uyduğunu yan yana anlatır. "
            "Family Link bilgileri Google’ın kendi yardım sayfalarından alınmıştır."
        ),
        "sections": (
            ("Kısa cevap", (
                "Çocuğunuzun telefonunu evden uzaktayken de yönetmek, konumunu görmek ya da Google Play’den indirdiği uygulamaları onaya bağlamak istiyorsanız Family Link bunları ücretsiz yapar.",
                "Çocuğunuza Google Hesabı açmadan başlamak, verilerin telefonda kalmasını ve çocuğun ders sorusu çözerek ek süre kazanmasını istiyorsanız AliKa bu ihtiyaca göre tasarlandı.",
                "İkisinde de günlük süre, uyku saati ve uygulama sınırı vardır. Fark; hesapta, verinin durduğu yerde, uzaktan yönetimde ve ek sürenin nasıl geldiğinde ortaya çıkar.",
            )),
            ("Family Link ne yapar?", (
                "Google’ın yardım sayfalarına göre Family Link ile çocuğun Android cihazına ya da Chromebook’una günlük sınır koyabilir, Dinlenme zamanı ve Okul vakti programları kurabilir, uygulama başına süre verebilir ya da bir uygulamayı engelleyebilirsiniz. Süre dolduğunda ebeveyn kendi telefonundan Bonus süre ekleyebilir, cihazı kilitleyebilir ya da kilidini açabilir.",
                "Ayrıca Google Play’den yeni uygulama indirmeyi ve satın almayı onaya bağlayabilir; Chrome, Google Play, YouTube ve Arama için ebeveyn denetimlerini ayarlayabilir ve çocuğun Android cihazının konumunu görebilirsiniz.",
                "Ebeveyn bu ayarları kendi Android telefonundan ya da iPhone’undan yönetir; bazı ayarlar web’den de yapılır. Değişiklikler çocuğun cihazına internet üzerinden ulaşır. Family Link uygulaması Google Play’de ücretsizdir.",
            )),
            ("Family Link için ne gerekir?", (
                "Hem ebeveynin hem çocuğun Google Hesabı olmalıdır. 13 yaşın (ya da ülkedeki geçerli yaş sınırının) altındaki çocuk için hesabı ebeveyn açar. Çocuğun zaten bir hesabı varsa gözetim bu hesaba eklenir ve çocuğun bunu kabul etmesi gerekir.",
                "Çocuğun cihazı Android 6.0 ve sonrası bir telefon ya da tablet, ya da bir Chromebook olmalıdır; uygulama sınırları ve programlar için Android 7 ve sonrası gerekir. Google’a göre iPhone, iPad ve Chromebook dışındaki bilgisayarlar gözetim altına alınamaz.",
                "Günlük sınır, çocuğun kullandığı her cihazda ayrı ayrı sayılır: iki saatlik sınır, her cihazda iki saat demektir. Çocuk, ülkesindeki yaş sınırına ulaşana kadar gözetimi kendisi durduramaz; 18 yaşından küçükse durdurmak için ebeveyninin onayı gerekir.",
            )),
            ("AliKa ne yapar?", (
                "AliKa’da da günlük süre, haftalık plan, gece modu, uygulama başına süre, uygulama engelleme, isteğe bağlı yeni uygulama onayı, web filtresi ve güvenli arama vardır. Kurallar çocuğun ekranında görünür: çocuk kalan süresini ve ne zaman duracağını önceden bilir.",
                "Asıl fark öğrenme tarafındadır. Çocuk, sizin seçtiğiniz derslerden soru çözer ve doğru cevaplarla ek süre kazanır. Kaç doğrunun bir dakika ettiğini ve günlük üst sınırı siz belirlersiniz; ek süre bu sınırı aşmaz. Ekran dışı görevler de sizin onayınızla ek süreye dönüşebilir.",
                "AliKa için hesap açılmaz ve çocuğa Google Hesabı açmanız gerekmez; uygulamayı indirmek için telefonda Google Play’in çalışması yeterlidir. Kullanım, profil ve öğrenme verileri telefonda kalır. Android’de aile aboneliğini doğrulamak için yalnız sınırlı lisans bilgisi AliKa’nın lisans hizmetine gider. Uygulamada reklam yoktur.",
                "Seçtiğiniz mesajlaşma uygulamaları süre bitince de açık kalır; arama ve SMS her zaman açıktır.",
            )),
            ("AliKa’nın yapmadıkları", (
                "AliKa çocuğun konumunu izlemez; böyle bir özelliği ve konum izni yoktur. Çocuğunuzun nerede olduğunu görmek sizin için önemliyse bunu Family Link yapar.",
                "Ev dışından, internet üzerinden uzaktan yönetim yoktur. Ebeveyn telefonu çocuğun cihazını aynı Wi‑Fi ağındayken yönetir. Kurallar telefonun içinde çalıştığı için çocuk dışarıdayken de geçerlidir, ama o sırada ayarı uzaktan değiştiremezsiniz.",
                "AliKa Google Play’deki satın almaları onaya bağlamaz; bunu Play Store’un kendi “Satın alma işlemlerini doğrulama” ayarından açarsınız. AliKa iPhone ve iPad’de çalışmaz.",
                "AliKa ücretlidir: Android’de 14 günlük ücretsiz denemeden sonra aile aboneliği gerekir. Bir abonelik 10 eşleştirilmiş aile cihazında geçerlidir.",
            )),
            ("Hangi aileye hangisi uyar?", (
                "Family Link size daha uygun olabilir: çocuğunuz evden uzakta çok vakit geçiriyorsa ve ayarı uzaktan değiştirmek ya da konumunu görmek istiyorsanız, ailede herkes zaten Google Hesabı kullanıyorsa, çocuğun cihazı bir Chromebook ise ya da ücret ödemek istemiyorsanız.",
                "AliKa size daha uygun olabilir: her akşamki süre pazarlığını ders çalışmayla birleştirmek istiyorsanız, çocuğunuza hesap açmak istemiyorsanız, verilerin telefonda kalmasını önemsiyorsanız, evde aynı planı Windows bilgisayarda da kurmak istiyorsanız (Windows sürümü ayrı satın alınır) ya da kendi telefonunuzu ara sıra çocuğunuza veriyorsanız.",
                "Emin değilseniz önce ücretsiz olanı deneyin. Size eksik gelen şey çocuğun süreyi kendi emeğiyle kazanması ya da hesapsız kullanım olursa AliKa’yı 14 gün ücretsiz deneyebilirsiniz.",
            )),
            ("Bu karşılaştırma nasıl hazırlandı?", (
                "Family Link ile ilgili her bilgi, aşağıda bağlantısı verilen Google yardım sayfalarından 12 Kasım 2026’da okunmuştur. Google özellikleri ve menü adlarını değiştirebilir; karar vermeden önce güncel sayfalara bakın.",
                "Google, Android, Google Play, Chromebook ve Family Link, Google LLC’nin ticari markalarıdır. AliKa’nın Google ile bir bağı yoktur.",
            )),
        ),
        "printable": {
            "title": "Yan yana: Family Link ve AliKa",
            "note": "Family Link sütunu Google’ın yardım sayfalarına dayanır (12 Kasım 2026). AliKa sütunu Android sürümünü anlatır.",
            "button": "Tabloyu yazdırın",
            # Karşılaştırma tablosudur, aile planı değil: okullar sayfasındaki plan listesine girmez.
            "fit": True,
            "columns": ("", "Google Family Link", "AliKa (Android)"),
            "rows": (
                ("Ücret", "Ücretsiz", "14 gün ücretsiz deneme, sonra aile aboneliği"),
                ("Hesap", "Ebeveyn ve çocuk için Google Hesabı", "AliKa hesabı yok; çocuğa hesap açılmaz"),
                ("Günlük süre ve uyku saati", "Var: Günlük sınır, Dinlenme zamanı, Okul vakti", "Var: günlük süre, haftalık plan, gece modu"),
                ("Uygulama süresi ve engelleme", "Var", "Var"),
                ("Yeni uygulama onayı", "Var: Google Play indirmeleri", "Var: isteğe bağlı"),
                ("Web ve arama filtresi", "Chrome ve Arama için ebeveyn denetimleri", "Telefonun içinde çalışan web filtresi ve güvenli arama"),
                ("Konum", "Var", "Yok"),
                ("Ev dışından uzaktan yönetim", "Var: internet üzerinden", "Yok: aynı Wi‑Fi ağında"),
                ("Ek süre nasıl gelir?", "Ebeveyn Bonus süre ekler", "Çocuk soru çözerek ya da onayladığınız görevle kazanır; üst sınırı siz koyarsınız"),
                ("Verinin yeri", "Çocuğun Google Hesabı üzerinden çalışır", "Telefonda kalır; yalnız sınırlı lisans bilgisi lisans hizmetine gider"),
                ("Çocuğun cihazı", "Android telefon ve tablet, Chromebook", "Android telefon ve tablet; Windows için ayrı sürüm"),
                ("Ebeveynin cihazı", "Android telefon, iPhone; bazı ayarlar web’den", "Aynı Wi‑Fi ağındaki Android telefon ya da çocuğun telefonunda ebeveyn PIN’i"),
            ),
        },
        "related": (
            ("Android telefonda çocuğun ekran süresi nasıl planlanır?", "android-cocuk-ekran-suresi"),
            ("Soru çözerek ekran süresi kazanma: AliKa nasıl çalışır?", "soru-cozerek-ekran-suresi-kazanma"),
            ("Bulut hesabı olmadan ebeveyn kontrolü nasıl çalışır?", "bulutsuz-ebeveyn-kontrolu"),
            ("Çocuğa ilk telefon: ilk hafta kuralları ve kurulum listesi", "cocuga-ilk-telefon"),
        ),
        "sources": (
            ("Family Link’i kullanmaya başlama — Google For Families Yardım, 12 Kasım 2026’da erişildi", "https://support.google.com/families/answer/7101025?hl=tr"),
            ("Çocuğunuzun ekran başında kalma süresini yönetme — Google For Families Yardım, 12 Kasım 2026’da erişildi", "https://support.google.com/families/answer/7103340?hl=tr"),
            ("Çocuğunuzun cihazında program belirleme — Google For Families Yardım, 12 Kasım 2026’da erişildi", "https://support.google.com/families/answer/15938652?hl=tr"),
            ("Çocuğunuzun Google Play uygulamalarını yönetme — Google For Families Yardım, 12 Kasım 2026’da erişildi", "https://support.google.com/families/answer/7103028?hl=tr"),
            ("Mevcut bir Google Hesabı’na gözetim ekleme ve gözetimi yönetme — Google For Families Yardım, 12 Kasım 2026’da erişildi", "https://support.google.com/families/answer/9055704?hl=tr"),
            ("Google’dan Family Link — tanıtım sayfası, 12 Kasım 2026’da erişildi", "https://families.google/intl/tr_ALL/familylink/"),
        ),
    },
    {
        # LGS açılış sayfası: sayılar içerik kataloğundan (LGS 2027: 10 form, 6 ders, 900 soru; LGS 2028: 450 + 327 soru),
        # oturum düzeni paketin "assessment.fullForm" bloğundan, ekran adları uygulamanın lgs.* metinlerinden alındı.
        # Paket ya da uygulama metni değişirse bu sayfa ve İçerik sayfasındaki LGS bölümü birlikte güncellenir.
        # "short_path": alika.tr/lgs/ kısa adresi bu rehbere yönlenir.
        "slug": "evde-lgs-denemesi",
        "short_path": "lgs",
        "updated": ("2026-12-10", "10 Aralık 2026"),
        "campaign_id": "site_rehber_lgs_tr",
        "platform": "both",
        "eyebrow": "LGS 2027 · 8. sınıf ve 7. sınıf velileri için",
        "title": "Evde LGS Denemesi: Süreli Prova ve Net Hesaplama",
        "description": "LGS denemesini evde sınav düzeninde çözdürün: sözel ve sayısal oturum, süre, ara, net hesaplayıcı ve yazdırılabilir takip tablosu.",
        "video": "lgs-denemesi",
        "video_label": "Evde LGS provası · 0:45",
        "video_heading": "Denemeyi videoda görün",
        "video_note": "Videoda söylenen sayılar paketin önceki sürümüne aittir. Güncel LGS 2027 paketinde on deneme formu ve 900 soru vardır.",
        "video_short": "lgs-denemesi-dikey",
        "video_short_label": "Kısa sürüm · 0:30",
        "lede": (
            "Evde deneme çözdürmek kolaydır; zor olan, bunu sınav düzeninde yapmaktır: iki oturum, süre, ara ve yanlışların doğruyu götürdüğü net hesabı. "
            "Bu rehber, AliKa’nın LGS 2027 deneme paketiyle evde böyle bir provanın nasıl kurulduğunu, sonucun nasıl okunduğunu ve paketin neleri yapmadığını anlatır."
        ),
        "sections": (
            ("Kısa cevap", (
                "AliKa’nın LGS 2027 deneme paketinde 8. sınıflar için on deneme formu vardır: altı ders, toplam 900 soru. Her form iki oturumdur: 50 soruluk sözel oturum 75 dakika, 40 soruluk sayısal oturum 80 dakika sürer.",
                "Denemeyi siz ebeveyn panelinden takvime eklersiniz; saati gelince çocuk kendi ekranından başlatır. Deneme bitince ders ders net, ağırlıklı net, ünite ünite doğru ve yanlış dökümü ile açıklamalı çözümler görünür.",
                "Paketi İçerik sayfasından indirirsiniz; AliKa’nın Windows ve Android sürümlerinde çalışır.",
            )),
            ("Bir deneme formunda ne var?", (
                "Sözel oturum: Türkçe 20, T.C. İnkılap Tarihi ve Atatürkçülük 10, Din Kültürü ve Ahlak Bilgisi 10, İngilizce 10 soru. Sayısal oturum: Matematik 20, Fen Bilimleri 20 soru. Toplam 90 soru.",
                "Sorular ve sıraları paketten gelir; uygulama soru seçmez ve sırayı karıştırmaz. Çocuk önceki soruya dönebilir ve soruyu boş bırakabilir.",
                "Bu sorular yalnız LGS denemesinde görünür; günlük ek süre sorularının arasına karışmaz. Her form bir kez çözülür; böylece on formun her biri ayrı bir ölçüm olur.",
            )),
            ("Konular bitmeden deneme: “İşlenen konular”", (
                "Yıl ortasında çözülen tam bir deneme, çocuğun henüz görmediği konulardan da soru sorar ve sonucu okumayı zorlaştırır. Bu yüzden denemeyi kurarken kapsamı siz seçersiniz.",
                "“İşlenen konular” kapsamında işlenmemiş kazanımların soruları formdan çıkarılır; deneme kısalır ve süre soru sayısına göre azalır. Hangi konuların işlendiğini siz işaretleyebilirsiniz; işaret yoksa paketin takvimine göre o güne kadar işlenmesi gereken kazanımlar kullanılır.",
                "“Tam LGS” kapsamında formun bütün soruları gerçek LGS süreleriyle gelir. Paneldeki “Bugünkü kapsamla önizleme”, her oturumda kaç soru ve kaç dakika olacağını önceden gösterir. Seçilen kapsamda 10’dan az soru kalıyorsa deneme başlamaz.",
            )),
            ("Deneme günü nasıl geçer?", (
                "Ebeveyn panelindeki “LGS denemesi” kartında formu, kapsamı ve oturumlar arası arayı seçip “Takvime ekle”ye basarsınız. Deneme saati gelince çocuk kendi ekranından başlatır.",
                "Önce sözel oturum çözülür. Ara seçtiyseniz sayısal oturum ara bitince kendiliğinden açılır. İsterseniz “Ara yok” seçip iki oturumu art arda çözdürebilirsiniz.",
                "Deneme başlamadan önce net kuralı çocuğa hatırlatılır: üç yanlış bir doğruyu götürür. Çocuk oturumu erken bitirmek isterse kaç sorunun boş kaldığı gösterilir ve onayı istenir.",
            )),
            ("Sonuç nasıl okunur?", (
                "Her ders için doğru, yanlış, boş ve net görünür. Net = doğru − yanlış ÷ 3.",
                "Ağırlıklı net; Türkçe, Matematik ve Fen Bilimleri netlerini 4 kat, diğer derslerin netlerini 1 kat sayarak toplar. Bu bir LGS puanı tahmini değildir; denemeleri birbiriyle karşılaştırmanız için tek bir sayıdır.",
                "“Ünite ve seviye” dökümü hangi ünitede kaç doğru, yanlış ve boş olduğunu gösterir; tekrar edilecek konu buradan çıkar. “Çözümleri gör” ile her sorunun doğru cevabı ve açıklaması açılır.",
                "Çözülen formların ağırlıklı netleri panelde “LGS sonuçları” başlığı altında birikir.",
            )),
            ("7. sınıflar için: LGS 2028 hazırlık", (
                "2028’de sınava girecek 7. sınıflar için ayrı bir paket vardır: beş deneme formu (450 soru) ve ünite sonlarında çözülen ünite setleri (327 soru). İkisi de konu anlatımıyla gelir. Ünite setleri deneme paketinin takvimiyle açıldığı için ikisi birlikte kurulur.",
                "Bu paket için AliKa Windows 1.2.15 ya da Android 0.3.19 ve sonrası gerekir.",
            )),
            ("Kurulum", (
                "AliKa’yı Windows bilgisayara ya da Android telefona kurun. LGS 2027 paketi için AliKa Windows 1.2.12 ya da Android 0.3.11 ve sonraki bir sürüm gerekir.",
                "İçerik sayfasından LGS paketini indirin. ZIP dosyasını çıkarmayın: AliKa’da “İçerik ekle”yi açıp ZIP dosyasını doğrudan seçin ya da ZIP’i hazır klasöre koyup “Hazır klasörü tara”yı kullanın.",
                "Deneme sınavı bölümü başlangıçta kapalıdır. Android’de ebeveyn panelinde “Ek özellikler”den “Sınav modu”nu açın. Windows’ta panelin “Deneme sınavı” sayfasındaki “Deneme sınavını etkinleştir” anahtarını açıp kaydedin.",
                "Paket eklenip bölüm açılınca formlar “LGS denemesi” kartında görünür.",
            )),
            ("Bu paketin yapmadıkları", (
                "Sorular AliKa için hazırlanmış özgün sorulardır; MEB’in çıkmış LGS soruları değildir. AliKa’nın Millî Eğitim Bakanlığı ile bir bağı yoktur.",
                "Deneme bir ölçümdür; ders ya da kurs değildir. Eksik konuyu gösterir; o konuyu çalışmak yine çocuğa ve öğretmenine kalır.",
                "Sonuçlar cihazınızda kalır; Türkiye geneli sıralama ya da yüzdelik dilim hesaplanmaz. Okulun ya da kursun denemelerinin yerini tutmaz; evde sınav düzenine alışmak için ek bir provadır.",
            )),
        ),
        "calculator": "lgs-net",
        "links": ("Paketler ve ders videoları", (
            ("LGS 2027 deneme paketi (8. sınıf) — İçerik sayfası", "/icerik/#lgs"),
            ("LGS 2028 hazırlık paketi (7. sınıf) — İçerik sayfası", "/icerik/#lgs-2028"),
            ("7. sınıf Fen Bilimleri konu anlatımı videoları", "/ders/"),
        )),
        "printable": {
            "title": "LGS deneme takip tablosu",
            "note": "Yazdırın, her denemeden sonra çocukla birlikte doldurun. Netleri AliKa’daki sonuç ekranından yazabilirsiniz.",
            "button": "Tabloyu yazdırın",
            "columns": ("Form", "Tarih", "Kapsam", "Sözel net", "Sayısal net", "Ağırlıklı net", "Tekrar edilecek üniteler"),
            "rows": tuple((f"Form {n}", "", "", "", "", "", "") for n in range(1, 11)),
        },
        "related": (
            ("LGS’ye hazırlık: evde haftalık çalışma düzeni", "lgs-hazirlik-evde-calisma-duzeni"),
            ("Evde deneme sınavı (5–8. sınıf): ders, soru sayısı ve süre", "evde-deneme-sinavi"),
            ("Soru çözerek ekran süresi kazanma: AliKa nasıl çalışır?", "soru-cozerek-ekran-suresi-kazanma"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
        ),
    },
    {
        "slug": "evde-deneme-sinavi",
        "updated": ("2026-12-10", "10 Aralık 2026"),
        "campaign_id": "site_rehber_deneme_tr",
        "platform": "both",
        "eyebrow": "5–8. sınıf velileri için",
        "title": "Evde Deneme Sınavı: Ders, Soru Sayısı ve Süreyi Siz Seçin",
        "description": "Çocuğunuz için evde deneme sınavı planlayın: tarih ve saat, dersler, soru sayısı, süre; sonunda konu konu sonuç karnesi.",
        "lede": (
            "Evde küçük bir deneme, çocuğun hangi konuda zorlandığını görmenin en kısa yoludur. "
            "Bu rehber, AliKa’nın “Deneme sınavı” bölümüyle böyle bir sınavın nasıl planlandığını, çocuğun ne gördüğünü ve sonucun nasıl okunduğunu anlatır."
        ),
        "sections": (
            ("Kısa cevap", (
                "Ebeveyn panelinden tarih ve saati, dersleri, soru sayısını ve süreyi siz seçersiniz. Saati gelince sınav çocuğun ekranında açılır. Bitince sonuç karnesi doğru, yanlış ve boş sayılarını konu konu gösterir.",
                "Sorular AliKa’daki soru bankanızdan gelir: 5–8. sınıf için hazır ders paketleri ya da kendi eklediğiniz sorular.",
            )),
            ("Sorular nereden gelir?", (
                "Hazır ders paketlerini İçerik sayfasından sınıf ve derse göre indirip AliKa’ya eklersiniz. Kendi sorularınızı Excel ya da CSV ile de ekleyebilirsiniz.",
                "Sınav, seçtiğiniz derslerin bankadaki sorularından hazırlanır; çocuğun daha önce doğru çözdüğü sorular da gelebilir. Bu ekranda seçim ders düzeyindedir. Henüz işlenmemiş konuların sorulmasını istemiyorsanız yalnız işlenen dönemin paketlerini yükleyin.",
            )),
            ("Sınavı planlamak", (
                "Deneme sınavı bölümü başlangıçta kapalıdır. Android’de ebeveyn panelinde “Ek özellikler”den “Sınav modu”nu açın. Windows’ta panelin “Deneme sınavı” sayfasındaki “Deneme sınavını etkinleştir” anahtarını açın.",
                "Süreyi ve soru sayısını belirleyin, dersleri seçin (hiç seçmezseniz bütün dersler kullanılır), tarih ve saati girip “Sınav ekle”ye basın ve kaydedin. Başlangıç değeri 40 dakika ve 20 sorudur.",
            )),
            ("Sınav günü", (
                "Saat yaklaşırken hatırlatma bildirimi gelir; saati gelince çocuk sınavı kendi ekranından başlatır. Android’de sınav sırasında yalnız sınav ekranı açılır.",
                "Çocuk emin olmadığı soruyu boş bırakabilir. Süre dolunca sınav tamamlanır. Saatinden sonraki bir saat içinde başlatılmayan sınav kaçırılmış sayılır.",
            )),
            ("Sonucu okumak", (
                "Karnede toplam doğru sayısı ve yüzdesi, konu konu doğru, yanlış ve boş dökümü ve soruların açıklamaları bulunur. Geçmiş sonuçlar ebeveyn panelinde durur.",
                "Tek bir yüzdeye bakmak yerine konu satırlarına bakın: yanlışı ve boşu en çok olan bir iki konuyu seçip sonraki haftanın tekrarına koyun. Bir hafta sonra aynı dersten kısa bir sınavla yeniden ölçebilirsiniz.",
            )),
            ("LGS denemesinden farkı", (
                "Buradaki deneme sınavını kendiniz kurarsınız: ders, soru sayısı ve süre sizdedir. LGS denemesi ise ayrı bir paketle gelen, sözel ve sayısal iki oturumlu, net hesaplı 90 soruluk bir provadır.",
            )),
            ("Neleri yapmaz?", (
                "Sorular MEB’in sınav soruları değildir; AliKa’nın Millî Eğitim Bakanlığı ile bir bağı yoktur. Türkiye geneli sıralama ya da yüzdelik dilim hesaplanmaz.",
                "Deneme sınavı bir ölçümdür; soru çözerek kazanılan ek süre kurallarını değiştirmez. Konuyu öğretmek yine çocuğun dersine, öğretmenine ve size kalır.",
            )),
        ),
        "links": ("İlgili sayfalar", (
            ("5–8. sınıf ders paketleri — İçerik sayfası", "/icerik/"),
            ("Evde LGS denemesi: süreli prova ve net hesaplama", "/rehber/evde-lgs-denemesi/"),
            ("7. sınıf Fen Bilimleri konu anlatımı videoları", "/ders/"),
        )),
        "printable": {
            "title": "Deneme sınavı takip tablosu",
            "note": "Yazdırın; her sınavdan sonra çocukla birlikte doldurun ve tekrar edilecek konuyu seçin.",
            "button": "Tabloyu yazdırın",
            "columns": ("Sınav", "Tarih", "Dersler", "Soru", "Doğru", "Yanlış", "Boş", "Tekrar edilecek konu"),
            "rows": tuple((f"{n}.", "", "", "", "", "", "", "") for n in range(1, 9)),
        },
        "related": (
            ("Evde LGS denemesi: süreli prova ve net hesaplama", "evde-lgs-denemesi"),
            ("Soru çözerek ekran süresi kazanma: AliKa nasıl çalışır?", "soru-cozerek-ekran-suresi-kazanma"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
        ),
    },
    {
        "slug": "lgs-hazirlik-evde-calisma-duzeni",
        "updated": ("2026-12-10", "10 Aralık 2026"),
        "campaign_id": "site_rehber_lgs_hazirlik_tr",
        "platform": "both",
        "eyebrow": "LGS’ye hazırlanan çocukların velileri için",
        "title": "LGS’ye Hazırlık: Evde Haftalık Çalışma Düzeni",
        "description": "Veliler için LGS hazırlık düzeni: haftalık plan, kısa tekrar, deneme günü ve sonuçtan konu seçme.",
        "lede": (
            "LGS hazırlığında velinin işi konuyu yeniden anlatmak değil, düzenin yürümesine yardım etmektir. "
            "Aşağıdaki haftalık düzen bir öneridir ve uygulama gerektirmez; çocuğun okuluna, kursuna ve uyku saatine göre kısaltın."
        ),
        "sections": (
            ("Kısa cevap", (
                "Haftayı üçe bölün: hafta içi kısa ve düzenli çalışma, haftada bir yanlışlara dönüş, belirli aralıklarla süre tutulan bir deneme. Denemeden sonra bir iki konu seçip sonraki haftaya koyun.",
            )),
            ("Haftalık plan nasıl kurulur?", (
                "Haftanın başında çocukla birlikte hangi gün hangi dersin çalışılacağını yazın. Sayısal (Matematik, Fen Bilimleri) ve sözel (Türkçe, T.C. İnkılap Tarihi ve Atatürkçülük, Din Kültürü, İngilizce) dersleri haftaya yayın.",
                "Hedefi saatle değil işle koyun: “Matematikten 20 soru ve yanlışlarına bakmak” gibi. Küçük bir hedefi tutturmak, büyük bir hedefi ertelemekten iyidir.",
                "En az bir günü ya da bir akşamı boş bırakın. Uyku saati plana dahil değildir; ondan kısılmaz.",
            )),
            ("Kısa tekrar ve yanlış defteri", (
                "Yanlış ya da boş kalan soruyu işaretleyin ve birkaç gün sonra çözüme bakmadan yeniden çözdürün. İkinci denemede de takılıyorsa konu anlatımına dönülür.",
                "“Neden yanlış?” sorusunun cevabını çocuğa söyletin: bilgi eksiği mi, soruyu yanlış okuma mı, süre mi? Her birinin çözümü farklıdır.",
            )),
            ("Deneme günü", (
                "Denemeyi hep aynı koşulda yapın: sessiz bir yer, süre tutulur, telefon başka odada, bitince net hesaplanır. Net = doğru − yanlış ÷ 3.",
                "Tam deneme uzun sürer; her hafta yapmak şart değildir. Arada tek dersten kısa bir deneme de eksik konuyu gösterir. Okul ve kurs denemelerini de aynı tabloya yazın.",
            )),
            ("Sonuçtan konu seçmek", (
                "Toplam nete değil ünitelere bakın. Yanlış ve boşun en çok biriktiği bir iki üniteyi seçip sonraki haftanın planına yazın; hepsini birden kapatmaya çalışmayın.",
                "Bir iki hafta sonra aynı üniteden kısa bir ölçüm yapın. Netleri çocuğu başkasıyla kıyaslamak için değil, kendi önceki sonucuyla karşılaştırmak için kullanın.",
            )),
            ("AliKa ile (isteğe bağlı): Çalışma planı", (
                "AliKa’da “Çalışma planı” ders başına haftalık soru hedefini ve hangi gün hangi konunun çalışılacağını tutar; günün tekrar sorularını ve haftalık sınavı bu plana göre hazırlar. Plan her hafta yeniden kaydedilmelidir: kaydedilmeyen haftada günün tekrarı ve haftalık sınav durur, pazar akşamı hatırlatma gelir.",
                "Windows’ta ebeveyn panelinde “Çalışma planı” sayfasından, Android’de “Ek özellikler”den “Çalışma planı”nı açtıktan sonra Sorular bölümünden kurulur. Zayıf konuları Windows’ta yazdırabilir, Android’de PDF çalışma kâğıdı olarak paylaşabilirsiniz.",
            )),
            ("AliKa ile: LGS deneme paketleri", (
                "8. sınıflar için LGS 2027 deneme paketinde on form vardır (900 soru); sonuçta ünite ve seviye dökümü görünür. AliKa Windows 1.2.12 ya da Android 0.3.11 ve sonrası gerekir.",
                "7. sınıflar için LGS 2028 hazırlık paketi (beş form ve ünite setleri) ayrıdır; AliKa Windows 1.2.15 ya da Android 0.3.19 ve sonrasını gerektirir.",
            )),
            ("Bu düzen neyi vaat etmez?", (
                "Hiçbir plan belirli bir puanı ya da okulu garanti etmez. AliKa’nın soruları MEB’in sınav soruları değildir ve AliKa’nın Millî Eğitim Bakanlığı ile bir bağı yoktur. Sınav tarihi, kapsam ve kurallar için MEB’in güncel duyurularına bakın.",
            )),
        ),
        "links": ("İlgili sayfalar", (
            ("Evde LGS denemesi: süreli prova ve net hesaplama", "/rehber/evde-lgs-denemesi/"),
            ("LGS 2027 deneme paketi (8. sınıf) — İçerik sayfası", "/icerik/#lgs"),
            ("LGS 2028 hazırlık paketi (7. sınıf) — İçerik sayfası", "/icerik/#lgs-2028"),
            ("Çalışma planı ve diğer bölümlerin kullanım videoları", "/nasil-kullanilir/"),
            ("7. sınıf Fen Bilimleri konu anlatımı videoları", "/ders/"),
        )),
        "printable": {
            "title": "Haftalık çalışma tablosu",
            "note": "Yazdırın; haftanın başında birlikte doldurun, sonunda neyin yapıldığını işaretleyin.",
            "button": "Tabloyu yazdırın",
            "columns": ("Gün", "Ders", "Konu", "Hedef soru", "Yapıldı", "Tekrar edilecek"),
            "rows": tuple((day, "", "", "", "", "") for day in ("Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar")),
        },
        "related": (
            ("Evde LGS denemesi: süreli prova ve net hesaplama", "evde-lgs-denemesi"),
            ("Evde deneme sınavı (5–8. sınıf): ders, soru sayısı ve süre", "evde-deneme-sinavi"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
        ),
    },
    {
        "slug": "ara-tatil-ekran-suresi-plani",
        "campaign_id": "site_rehber_ara_tatil_tr",
        "notice": ("Bu yılın ara tatili geçti. Sıradaki tatil için", "yarıyıl tatili planına", "/rehber/yariyil-tatili-ekran-suresi/", "bakın."),
        "platform": "both",
        "title": "Ara Tatilde Ekran Süresi Nasıl Planlanır? 9 Günlük Plan",
        "description": "16–20 Kasım ara tatili için hafta sonlarıyla 9 günlük ekran planı: günlük süre, uyku saati, ekran dışı etkinlik ve okula dönüş. Yazdırılabilir tablo.",
        "video": "ilk-gun-ayarlari",
        "video_label": "AliKa ilk gün ayarları · 2:06",
        "lede": (
            "Ara tatil okul düzenini bozar ama ekran süresinin sınırsız olması gerekmez. "
            "Tatil başlamadan günlük bir süre, sabit bir uyku saati ve her gün için bir ekran dışı plan belirleyin; son iki günü okul düzenine dönüşe ayırın. "
            "Aşağıdaki 9 günlük tabloyu yazdırıp çocukla birlikte doldurabilirsiniz."
        ),
        "sections": (
            ("Ara tatil ne zaman?", (
                "MEB’in 2026–2027 çalışma takvimine göre birinci dönem ara tatili 16–20 Kasım 2026 tarihleri arasındadır. Hafta sonlarıyla birlikte tatil 14 Kasım Cumartesi’den 22 Kasım Pazar’a kadar dokuz gün sürer; dersler 23 Kasım Pazartesi yeniden başlar.",
                "Okulunuzun duyurusu farklıysa tabloyu kendi takviminize göre düzenleyin.",
            )),
            ("Tatilden önce kısa bir aile konuşması", (
                "Tatil başlamadan çocuğa tatilde neler yapmak istediğini sorun. Ödevleri, okunacak kitapları ve evden uzak geçecek günleri (ziyaret, yolculuk) birlikte takvime yazın.",
                "Tatildeki ekran süresinin okul günlerinden farklı olup olmayacağını bu konuşmada kararlaştırın. Önceden konuşulan bir kural, tatilin ortasında yeni bir tartışma başlatmaz.",
            )),
            ("Tatil günü için gerçekçi bir süre", (
                "Tatilde ekran süresi okul gününden biraz fazla olabilir; önemli olan bunun önceden belli olmasıdır. Günlük bir toplam ve sabit bir ekran kapanış saati, dokuz günün tamamı için yeterli bir çerçevedir.",
                "Uyku saatini tatil boyunca çok kaydırmamak, okula dönüşü kolaylaştırır.",
            )),
            ("Her güne bir ekran dışı plan", (
                "Tablodaki her güne bir ekran dışı etkinlik yazın: park, kütüphane, müze, akraba ziyareti, birlikte yemek yapmak, kutu oyunu, spor ya da kitap. Büyük planlar gerekmez; günde bir küçük etkinlik yeterlidir.",
                "Etkinliği çocukla birlikte seçmek, onun plana sahip çıkmasını sağlar.",
            )),
            ("Kısa ve düzenli tekrar zamanı", (
                "Tatil, okulda işlenen konuları kısa bloklarla tekrar etmek için de uygundur. Örneğin günde 20–30 dakikalık bir tekrar ya da okuma zamanı, günün geri kalanını rahat bırakır.",
                "Türkiye ortaokul (5–8. sınıf) için konu anlatımı ve soru paketleri alika.tr’deki Hazır içerik sayfasındadır.",
            )),
            ("Son iki gün: okula dönüş", (
                "21–22 Kasım hafta sonunu okul düzenine dönüşe ayırın. Uyku ve ekran kapanış saatini okul günlerindeki saate geri çekin; okul çantasını ve ödevleri pazar akşamından önce birlikte kontrol edin.",
            )),
            ("Sık yapılan hatalar", (
                "Tatil boyunca hiç kural koymayıp son gün birden sıkı bir düzene dönmek, uyku saatini her gün biraz daha geciktirmek ve bütün günü ekranın etrafında planlamak en sık görülen sorunlardır.",
            )),
        ),
        "printable": {
            "title": "Ara tatil 9 günlük ekran planı",
            "note": "14–22 Kasım 2026 · Yazdırın, çocukla birlikte doldurun.",
            "columns": ("Gün", "Ekran süresi", "Ekranlar kapanır", "Ekran dışı plan", "Tekrar / okuma"),
            "rows": (
                ("Cumartesi 14 Kasım", "", "", "", ""),
                ("Pazar 15 Kasım", "", "", "", ""),
                ("Pazartesi 16 Kasım", "", "", "", ""),
                ("Salı 17 Kasım", "", "", "", ""),
                ("Çarşamba 18 Kasım", "", "", "", ""),
                ("Perşembe 19 Kasım", "", "", "", ""),
                ("Cuma 20 Kasım", "", "", "", ""),
                ("Cumartesi 21 Kasım · dönüş hazırlığı", "", "", "", ""),
                ("Pazar 22 Kasım · dönüş hazırlığı", "", "", "", ""),
            ),
        },
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü bu planı Windows bilgisayarda ve Android telefonda uygulayabilir. Günlere göre ayrı süre ve uyku saati girilebilir; Windows’ta okul ve tatil günleri için ayrı takvim profili de tanımlanabilir.",
            "Çocuk kalan süresini ekranında görür. İsterseniz sizin eklediğiniz sorulardan çözerek, sizin belirlediğiniz günlük üst sınır içinde ek süre kazanabilir.",
        )),
    },
    {
        # R5: Google ve Güvenli İnternet sayfaları 21 Ekim 2026'da okundu, aynı gün yayımlandı;
        # Play menü adları değişirse yeniden gözden geçirilir.
        "slug": "cocuga-ilk-telefon",
        "updated": ("2026-10-21", "21 Ekim 2026"),
        "campaign_id": "site_rehber_ilk_telefon_tr",
        "platform": "android",
        "eyebrow": "İlk telefon · Ebeveynler için sade rehber",
        "title": "Çocuğa İlk Telefon: İlk Hafta Kuralları ve Kurulum Listesi",
        "description": "Çocuğa ilk telefonu vermeden önce kurulum listesi, ilk hafta kuralları, hesap yaş sınırları ve yazdırılabilir aile sözleşmesi. Android telefonlar için.",
        "video": "android-ilk-kurulum",
        "video_label": "AliKa Android ilk kurulum · 1:40",
        "lede": (
            "İlk telefon için herkese uyan tek bir yaş yok. Yaş kadar, çocuğun telefona ne için ihtiyaç duyduğu ve telefonun nasıl kurulduğu da önemlidir. "
            "Bu rehber, telefonu vermeden önce yapılacak kurulumu, ilk haftanın kurallarını ve çocukla yapılacak konuşmayı sırayla anlatır. "
            "Sonunda çocukla birlikte doldurabileceğiniz yazdırılabilir bir aile sözleşmesi var."
        ),
        "sections": (
            ("Kaç yaşında? Önce ihtiyacı konuşun", (
                "Karar verirken şu sorular yaştan daha çok yol gösterir: Telefon ne için gerekli: okul dönüşünde haber vermek mi, servis mi, arkadaşlarla konuşmak mı? Çocuk bir kuralı her gün hatırlatılmadan uygulayabiliyor mu? Canını sıkan bir şeyi size anlatıyor mu?",
                "İhtiyaç yalnız aramak ve mesajlaşmaksa, ilk aşamada az uygulamalı bir telefon yeterli olabilir. Uygulamaları ve süreyi, kurallar oturdukça birlikte artırırsınız.",
                "Bazı yaş sınırları telefonun değil, hesapların kuralıdır. Google’ın yardım sayfasına göre Türkiye’de kendi Google hesabını yönetmenin alt yaşı 13’tür; daha küçük çocuklar için hesabı ebeveyn Family Link ile açar ve yönetir. 1 Kasım 2026’dan itibaren sosyal ağlar 15 yaşını doldurmamış çocuklara hizmet sunamaz; ayrıntılar “15 yaş altı sosyal medya düzenlemesi” rehberindedir.",
            )),
            ("Vermeden önce: telefon kimin, hangi hesapla?", (
                "Telefonun ve hattın kimin adına olacağını, çocuğun hangi Google hesabını kullanacağını baştan belirleyin. Ebeveynin kendi hesabıyla kurulan bir telefonda çocuk sizin e-postalarınıza, fotoğraflarınıza ve ödeme yönteminize ulaşabilir; çocuğa ayrı bir hesap açmak daha temizdir.",
                "Hesabın kurtarma bilgilerini (telefon numarası, yedek e-posta) siz tutun. Çocuğun telefonuna banka kartı eklemeyin.",
            )),
            ("Kurulum listesi: telefon ve Google Play", (
                "Güncellemeler ve ekran kilidi: Telefonun yazılım güncellemelerini yapın. Ekran kilidini çocukla birlikte belirleyin; ilk telefonda sizin de bilmeniz konusunda anlaşın. Ekran kilidi, telefon kaybolursa içindekileri korur.",
                "Uygulama yaş sınırı: Play Store’da profil simgesi > Ayarlar > Aile > İçerik kısıtlamaları > Ebeveyn denetimlerine git yolundan çocuğun tahmin edemeyeceği bir PIN belirleyin ve uygulama ve oyunlar için yaş sınırını seçin. Family Link kullanıyorsanız aynı ayar Family Link’te Denetimler > Google Play bölümündedir.",
                "Google’ın notuna göre içerik kısıtlamaları, kısıtlanan içeriğin arama sonuçlarında ya da doğrudan bağlantıyla görünmesini engellemez. Bu yüzden yeni uygulamaları birlikte indirme kuralı yine gerekir.",
                "Satın alma doğrulaması: Play Store’da profil simgesi > Ödemeler ve abonelikler > Satın alma işlemlerini doğrulama yolundan “Her zaman” seçeneğini seçin. Doğrulamayı parmak izi ya da yüz tanımayla yaparsanız telefonda kayıtlı bütün biyometri verileri kullanılabilir; yani çocuğun parmak izi de satın almayı onaylayabilir.",
                "Az uygulamayla başlayın: İlk gün yalnız gerekenleri bırakın: telefon, mesaj, kamera ve okul için kullanılanlar. Diğerlerini ilk haftadan sonra birlikte değerlendirin.",
            )),
            ("Kurulum listesi: hat, internet ve kişiler", (
                "Hat ayarları: Hattı aldığınız operatöre, faturaya yansıyan mobil ödemelerin ve ek ücretli servislerin kapatılıp kapatılamayacağını sorun. Hazır kart ya da sınırlı bir tarife, ilk telefonda fatura sürprizlerini azaltır.",
                "Güvenli İnternet: BTK’nın Güvenli İnternet hizmeti internet servis sağlayıcıları tarafından ücretsiz sunulur ve program kurmayı gerektirmez. Çocuk profili yalnız izin verilen siteleri açar, sohbet ve sosyal medya sitelerine izin vermez. Aile profili zararlı içeriği engeller; isterseniz oyun, sohbet ve sosyal medya kategorilerini de kapatır.",
                "Profil SMS ile, telefonla, bayiden ya da internet üzerinden seçilir ve istendiğinde değiştirilebilir ya da kapatılabilir. Hizmetin çocuğun hattında ya da ev internetinizde nasıl açılacağını sağlayıcınıza sorun.",
                "Aile kişileri ve acil durum: Ebeveynlerin, yakın akrabaların ve gerekirse okulun numarasını rehbere kaydedin; 112’nin nasıl arandığını birlikte gösterin. Çoğu Android telefonda acil durum bilgileri bölümüne bir yakının numarası eklenebilir.",
                "Konum paylaşımı: Konumunu görecekseniz bunu çocuğa söyleyin; ne zaman ve neden bakacağınızı anlatın. Konuşulmuş bir kural, sonradan fark edilen bir ayardan daha kolay benimsenir.",
            )),
            ("İlk hafta kuralları", (
                "İlk hafta için az ve açık kural koyun, telefonla birlikte yazılı olarak verin. Aşağıdakiler iyi bir başlangıçtır; sayıları ve saatleri ailece belirleyin.",
                "Gece şarj yeri: Telefon geceyi yatak odasının dışında, kararlaştırdığınız bir yerde şarjda geçirir.",
                "Günlük süre: Okul günü için küçük bir günlük süreyle başlayın; hafta sonunu ayrıca konuşun.",
                "Ekranların kapanış saati: Yatmadan önce sabit bir saat belirleyin ve her gün aynı tutun.",
                "Ortak alan: İlk hafta telefonu evde ortak alanlarda kullanmayı deneyin.",
                "Yeni uygulama ve hesap: Yeni bir uygulama indirmeden ya da bir yerde hesap açmadan önce size sorulur.",
                "Her akşam kısa bir sohbet: Gün içinde neyi kullandığını, hoşuna giden ya da canını sıkan bir şey olup olmadığını konuşun. Sorgu değil, sohbet olsun.",
                "Hafta sonunda gözden geçirme: Yedinci gün kuralları birlikte gözden geçirin; işleyeni tutun, işlemeyeni değiştirin.",
            )),
            ("Sakin bir güvenlik konuşması", (
                "Korkutmadan, kısa ve somut konuşun. Tanımadığı biri fotoğraf, şifre, adres ya da para isterse cevap vermeden size göstermesini; bir mesaj, oyun ya da video canını sıkarsa telefonu size getirmesini isteyin.",
                "SMS ile gelen doğrulama kodlarının ve şifrelerin arkadaşlarla bile paylaşılmadığını, gönderilen bir fotoğrafın her zaman geri alınamayabileceğini anlatın.",
                "En önemli cümle şudur: “Bana anlattığın için ceza almayacaksın.” Telefonunun elinden alınacağını düşünen çocuk, yaşadığı sorunu saklayabilir.",
            )),
            ("Sık yapılan hatalar", (
                "Telefonu ebeveynin hesabıyla kurmak, ilk gün bütün uygulamaları açmak, kuralları sonradan ve söylemeden eklemek ve gece şarj yerini belirlememek en sık görülen sorunlardır.",
                "Kuralları ilk hafta sonunda gözden geçirme sözü vermek, çocuğun itirazını dinlemenin de bir yolunu açar.",
            )),
        ),
        "printable": {
            "title": "İlk telefon aile sözleşmesi",
            "note": "Yazdırın, çocukla birlikte doldurun ve ikiniz de imzalayın. İlk haftanın sonunda birlikte gözden geçirin.",
            "columns": ("Konu", "Bizim kuralımız"),
            "rows": (
                ("Telefon gece burada şarj olur", ""),
                ("Okul günü ekran süresi", ""),
                ("Hafta sonu ekran süresi", ""),
                ("Ekranlar şu saatte kapanır", ""),
                ("Telefonun kullanılmadığı yerler ve anlar", ""),
                ("Yeni uygulama ya da hesap için", ""),
                ("Mesajlaşma ve paylaşım", ""),
                ("Canımı sıkan bir şey olursa", ""),
                ("Kural bozulursa", ""),
                ("Gözden geçirme tarihi", ""),
                ("İmzalar", ""),
            ),
        },
        "related": (
            ("Android telefonda çocuğun ekran süresi nasıl planlanır?", "android-cocuk-ekran-suresi"),
            ("15 yaş altı sosyal medya düzenlemesi: 1 Kasım’da ne değişti?", "15-yas-alti-sosyal-medya-duzenlemesi"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
        ),
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü ilk hafta kurallarının bir kısmını Android telefonda uygular: günlük süre, uygulama sınırı, uyku saati ve web filtresi. Web filtresi engellediğiniz siteleri kapatır ve Google, YouTube ve Bing’de güvenli aramayı zorlar; filtreleme telefonun içinde yapılır.",
            "Çocuk kalan süresini ekranında görür ve süre dolduğunda hangi kuralın uygulandığını bilir. İsterseniz sizin eklediğiniz sorulardan çözerek, sizin belirlediğiniz günlük üst sınır içinde ek süre kazanabilir; yanlış cevap süre kazandırmaz. AliKa hesabı açmanız gerekmez.",
        )),
        "sources": (
            ("Google Hesaplarında yaş şartları — Google Hesabı Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/accounts/answer/1350409?hl=tr"),
            ("Google Play’de içerik kısıtlamaları ayarlama — Google Play Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/googleplay/answer/1075738?hl=tr"),
            ("Google Play’de satın alma işlemlerini doğrulama — Google Play Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/googleplay/answer/1626831?hl=tr"),
            ("Güvenli İnternet Hizmeti — BTK Güvenli İnternet Merkezi, 21 Ekim 2026’da erişildi", "https://www.guvenlinet.org.tr/guvenli-internet-hizmeti"),
            ("Sosyal Ağ Sağlayıcı Tarafından Çocuklara Özgü Ayrıştırılmış Hizmet Sunulmasına ve Yaş Doğrulamaya İlişkin Yönetmelik — Resmî Gazete, 10 Ekim 2026, sayı 33396", "https://www.resmigazete.gov.tr/eskiler/2026/10/20261010-15.pdf"),
        ),
    },
    {
        # R6: Google ve Apple yardım sayfaları 21 Ekim 2026'da okundu, aynı gün yayımlandı;
        # Play, Dijital Denge ya da Apple menü adları değişirse yeniden gözden geçirilir.
        "slug": "cocuga-tablet-telefon-hediye",
        "updated": ("2026-10-21", "21 Ekim 2026"),
        "campaign_id": "site_rehber_hediye_cihaz_tr",
        "platform": "android",
        "eyebrow": "Yılbaşı hediyesi · Ebeveynler için sade rehber",
        "title": "Çocuğa Tablet ya da Telefon Hediye Etmeden Önce 5 Ayar",
        "description": "Çocuğa tablet ya da telefon hediye etmeden önce 5 ayar: hesap, güncelleme, yaş sınırı, satın alma doğrulaması, süre. Eski telefon ve iPad notu, kurulum listesi.",
        "video": "android-ilk-kurulum",
        "video_label": "AliKa Android ilk kurulum · 1:40",
        "lede": (
            "Yeni bir tablet ya da telefonun ayarlarını hediyeyi paketlemeden önce yapın; kuralları da hediye günü çocukla birlikte konuşun. "
            "Bu rehber Android telefon ve tabletler için beş ayarı sırayla anlatır. Kendi eski telefonunuzu verecekseniz ya da iPad hediye edecekseniz ayrı notlar var. "
            "Sonunda ayarları yaptıkça işaretleyebileceğiniz yazdırılabilir bir kurulum listesi bulunur."
        ),
        "sections": (
            ("Paketlemeden önce bir akşam ayırın", (
                "Kurulum, ilk yazılım güncellemeleriyle birlikte zaman alabilir. Cihazı şarj edin, ev Wi-Fi’ına bağlayın ve ayarları hediye gününden önce bitirin. Böylece çocuk hediyesini açtığında ilk saati ayar ekranlarında geçmez.",
                "Ayarları siz yapın, kuralları ise hediye günü çocukla birlikte konuşun. Hangi ayarın neden açık olduğunu bilen çocuk, kuralı daha kolay kabul eder.",
            )),
            ("1. Hesap: cihaz kimin, hangi hesapla?", (
                "Önce cihazın kime ait olacağını belirleyin: yalnız çocuğun kullanacağı bir tablet ya da telefon mu, ailenin ortak tableti mi? Ebeveynin hesabıyla açık bir cihazda çocuk sizin e-postalarınıza, fotoğraflarınıza ve ödeme yönteminize ulaşabilir; çocuğa ayrı bir hesap açmak daha temizdir.",
                "Google’ın yardım sayfasına göre Türkiye’de kendi Google hesabını yönetmenin alt yaşı 13’tür; daha küçük çocuklar için hesabı ebeveyn Family Link ile açar ve yönetir. Çocuğun zaten bir Google hesabı varsa Family Link ile bu hesaba da gözetim eklenebilir.",
                "Ortak bir aile tabletinde birden fazla kullanıcı tanımlanabiliyorsa çocuğa ayrı bir kullanıcı açın. Google Play’deki içerik kısıtlamaları her kullanıcı için ayrı belirlenebilir.",
            )),
            ("Kendi eski telefonunuzu veriyorsanız", (
                "Önce fotoğraflarınızı ve verilerinizi Google hesabınıza yedekleyin, sonra telefonu fabrika ayarlarına sıfırlayın. Google’a göre sıfırlama telefondaki bütün verileri siler; yüklü uygulamalar ve verileri de kaldırılır.",
                "Sıfırlamadan sonra telefonda daha önce kullanılan Google hesabının bilgileri istenebilir. Bu yüzden sıfırlamayı telefonu vermeden önce, hesap bilgileriniz yanınızdayken yapın; ardından telefonu çocuğun hesabıyla baştan kurun. Google, işlemin bir saat kadar sürebileceğini ve pilin en az %70 dolu olmasını öneriyor.",
            )),
            ("2. Güncellemeler ve ekran kilidi", (
                "Cihazın yazılım güncellemelerini hediyeden önce yapın; ilk açılıştaki güncellemeler uzun sürebilir.",
                "Kurulum sırasında geçici bir ekran kilidi koyun. Hediye günü yeni kilidi çocukla birlikte belirleyin ve sizin de bilmeniz konusunda anlaşın. Ekran kilidi, cihaz kaybolursa içindekileri korur.",
            )),
            ("3. Uygulama yaş sınırı", (
                "Play Store’da profil simgesi > Ayarlar > Aile > İçerik kısıtlamaları > Ebeveyn denetimlerine git yolundan çocuğun bilmeyeceği bir PIN belirleyin ve uygulama ve oyunlar için yaş sınırını seçin. Family Link kullanıyorsanız aynı ayar Family Link’te Denetimler > Google Play bölümündedir.",
                "Bu denetimler yalnız ayarlandıkları cihazda geçerlidir; çocuğun başka bir telefonu ya da tableti varsa adımları orada da tekrarlayın. PIN’i unutursanız Play Store’un verilerini temizlemeniz gerekir ve kısıtlamalar da sıfırlanır; seçtiğiniz ayarları bir yere not edin.",
                "Google’ın notuna göre içerik kısıtlamaları, kısıtlanan içeriğin arama sonuçlarında ya da doğrudan bağlantıyla görünmesini engellemez. Bu yüzden yeni uygulamaları birlikte indirme kuralı yine gerekir.",
            )),
            ("4. Satın alma doğrulaması", (
                "Play Store’da profil simgesi > Ödemeler ve abonelikler > Satın alma işlemlerini doğrulama yolundan “Her zaman” seçeneğinin seçili olduğunu kontrol edin. Google’a göre bu seçenek, Google Play faturalandırmasıyla yapılan uygulama içi satın almaları da kapsar.",
                "Doğrulamayı parmak izi ya da yüz tanımayla yaparsanız cihazda kayıtlı bütün biyometri verileri kullanılabilir; yani çocuğun parmak izi de satın almayı onaylayabilir. Çocuğun cihazına banka kartı eklemeyin.",
            )),
            ("5. Günlük süre ve uyku saati", (
                "Hediye günü ve tatil günleri için süre farklı olacaksa bunu baştan söyleyin. Okul günleri için küçük bir günlük süre ve sabit bir ekran kapanış saati belirleyin; sayıları ve saatleri ailece kararlaştırın.",
                "Android’de Ayarlar > Dijital Denge bölümünde uygulama zamanlayıcıları ve Uyku Vakti modu bulunur; menü adları üreticiye göre değişebilir. Dijital Denge, cihazı kullanan kişinin kendi süresini yönetmesi içindir. Google, çocuğun cihazını ebeveyn olarak Family Link ile yönetebileceğinizi belirtir.",
            )),
            ("iPad ya da iPhone hediye ediyorsanız", (
                "Apple cihazlarda ebeveyn denetimleri Aile Paylaşımı ile çalışır: çocuğun kendi Apple Hesabı olmalı ve aile grubunuzda yer almalıdır. Denetimleri kendi iPhone ya da iPad’inizde Ayarlar > Aile > çocuğunuzun adı yolundan yönetirsiniz.",
                "Buradaki İçerik ve Gizlilik Sınırlamaları bölümünden uygulama ve içerik için yaş derecelendirmesi seçilir. Uygulamalar ve Web Siteleri > Sınırlamalar > Satın Alma İzni bölümünde “Satın Alma Onayı Gerektir” açıkken çocuğun indirme ve satın alma istekleri onayınıza gelir.",
            )),
            ("Hediye günü: kurallar hediyeyle birlikte", (
                "Kuralları hediyeyle aynı gün, kısa ve yazılı olarak verin: cihaz gece nerede şarj olur, ekranlar kaçta kapanır, yeni bir uygulama indirmeden önce kime sorulur. Konuşulmuş bir kural, sonradan fark edilen bir ayardan daha kolay benimsenir.",
                "Bu çocuğun ilk telefonuysa “Çocuğa ilk telefon” rehberindeki ilk hafta kurallarını ve yazdırılabilir aile sözleşmesini kullanabilirsiniz.",
            )),
            ("Sık yapılan hatalar", (
                "Cihazı ebeveynin hesabıyla vermek, eski telefonu sıfırlamadan devretmek, satın alma doğrulamasını kontrol etmemek ve kuralları hediyeden günler sonra, söylemeden eklemek en sık görülen sorunlardır.",
            )),
        ),
        "printable": {
            "title": "Yeni cihaz kurulum listesi",
            "note": "Yazdırın, ayarları yaptıkça işaretleyin. Son iki satırı hediye günü çocukla birlikte tamamlayın.",
            "button": "Listeyi yazdırın",
            "columns": ("Ayar", "Nerede", "Tamam"),
            "rows": (
                ("Çocuğun hesabı (13 yaş altı için Family Link)", "Kurulum ekranı ya da Family Link", ""),
                ("Eski telefonsa: yedek ve fabrika ayarları", "Ayarlar", ""),
                ("Yazılım güncellemeleri", "Ayarlar", ""),
                ("Geçici ekran kilidi", "Ayarlar", ""),
                ("Uygulama yaş sınırı ve PIN", "Play Store > Ayarlar > Aile", ""),
                ("Satın alma doğrulaması: Her zaman", "Play Store > Ödemeler ve abonelikler", ""),
                ("Günlük süre ve uyku saati", "Dijital Denge, Family Link ya da ebeveyn kontrolü uygulaması", ""),
                ("Hediye günü: yeni ekran kilidi birlikte", "", ""),
                ("Hediye günü: kurallar yazılı", "", ""),
            ),
        },
        "related": (
            ("Çocuğa ilk telefon: ilk hafta kuralları ve kurulum listesi", "cocuga-ilk-telefon"),
            ("Android telefonda çocuğun ekran süresi nasıl planlanır?", "android-cocuk-ekran-suresi"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
        ),
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü yeni Android telefon ya da tablette günlük süreyi, uygulama sınırlarını, uyku saatini ve web filtresini uygular. Çocuk kalan süresini ekranında görür; ayarları ebeveyn PIN’iyle siz değiştirirsiniz. AliKa hesabı açmanız gerekmez.",
            "Evde AliKa zaten kullanılıyorsa yeni cihaz aynı aile aboneliğine eklenebilir: bir abonelik, ebeveyn telefonu dahil en fazla 10 eşleştirilmiş Android aile cihazında kullanılır. AliKa iPhone ve iPad’de çalışmaz; bu cihazlarda Apple’ın ebeveyn denetimlerini kullanın.",
        )),
        "sources": (
            ("Google Hesaplarında yaş şartları — Google Hesabı Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/accounts/answer/1350409?hl=tr"),
            ("Çocuğunuzun Google Hesabı’nı Family Link ile yönetme — Google Aile Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/families/answer/7103262?hl=tr"),
            ("Android cihazınızı fabrika ayarlarına sıfırlama — Android Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/android/answer/6088915?hl=tr"),
            ("Google Play’de içerik kısıtlamaları ayarlama — Google Play Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/googleplay/answer/1075738?hl=tr"),
            ("Google Play’de satın almayı doğrulama — Google Play Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/googleplay/answer/1626831?hl=tr"),
            ("Dijital Denge ile Android telefonunuzda geçirdiğiniz zamanı yönetme — Android Yardım, 21 Ekim 2026’da erişildi", "https://support.google.com/android/answer/9346420?hl=tr"),
            ("Çocuğunuzun iPhone veya iPad’ini yönetmek için ebeveyn denetimlerini ayarlama — Apple Destek, 21 Ekim 2026’da erişildi", "https://support.apple.com/tr-tr/105121"),
            ("Satın Alma İzni ile çocuğunuzun içeriklerini onaylama — Apple Destek, 21 Ekim 2026’da erişildi", "https://support.apple.com/tr-tr/105055"),
        ),
    },
    {
        # R7: Microsoft yardım sayfaları 21 Ekim 2026'da okundu; AliKa profil davranışı
        # windows/profiles.py (çocuk başına veri takası) ile doğrulandı. Menü adları değişirse gözden geçirilir.
        "slug": "kardesler-bilgisayar-sirasi",
        "updated": ("2026-10-21", "21 Ekim 2026"),
        "campaign_id": "site_rehber_kardes_bilgisayar_tr",
        "eyebrow": "Ortak bilgisayar · Ebeveynler için sade rehber",
        "title": "Kardeşler Aynı Bilgisayarı Paylaşınca: Ayrı Süre, Ayrı Kural",
        "description": "Kardeşler aynı bilgisayarı paylaşınca her çocuğa ayrı Windows hesabı, kişiye bağlı süre ve yazılı sıra. Yaşa göre kural, sık hatalar, sıra çizelgesi.",
        "video": "windows-ebeveyn-paneli",
        "video_label": "AliKa Windows ebeveyn paneli · 2:36",
        "lede": (
            "Kardeşler aynı bilgisayarı kullanınca tartışma çoğu zaman süreden değil sıradan çıkar: kim önce oturdu, kimin süresi kimin yüzünden bitti. "
            "Bu rehber Windows 10 ve 11’de her çocuğa ayrı süre ve ayrı kural vermenin dört adımını anlatır. "
            "Sonunda çocuklarla birlikte doldurup bilgisayarın yanına asabileceğiniz yazdırılabilir bir haftalık sıra çizelgesi var."
        ),
        "sections": (
            ("Önce sorunu adlandırın", (
                "Tek hesap ve tek süre olduğunda önce oturan çocuk, kardeşinin süresini de harcamış olur. Ödevi olan çocuk bilgisayarı uzun tutar, küçük kardeş bekler; akşam “Ama o daha uzun oynadı” cümlesiyle biter.",
                "Hedef herkese aynı süreyi vermek değil, herkesin süresinin kendine ait olmasıdır. Çocuklarla oturup üç şeyi birlikte kararlaştırın: kimin ne kadar süresi var, sıra nasıl dönüyor, okul işi nereye giriyor.",
            )),
            ("1. Her çocuğa ayrı Windows hesabı", (
                "Microsoft’a göre bilgisayara birden çok hesap eklendiğinde her kullanıcının kendi ayarları, belgeleri ve uygulamaları olur. Bir kardeşin oyun kaydı, ödev dosyası ya da masaüstü düzeni böylece diğerininkine karışmaz.",
                "Çocuğu Microsoft aile grubunuza account.microsoft.com/family adresindeki “Aile üyesi ekle” seçeneğiyle, Üye rolünde ekleyin; Windows’ta aile ayarları Ayarlar > Hesaplar > Aile bölümündedir. Çocuğun Microsoft hesabı yoksa bu sırada açılabilir. Çocuk, ülkesindeki yasal yaşın altındaysa hesap için yetişkin onayı istenir.",
                "Çocuk bilgisayarda kendi Microsoft hesabıyla oturum açtığında bilgisayar aile grubunuzda görünür. Çocuğun hesabını standart kullanıcı olarak bırakın: Microsoft, çocuğun hesabı yönetici olursa aile özelliklerinin düzgün çalışmayabileceğini belirtiyor. Yönetici hesabı ve şifresi yalnız sizde kalsın.",
                "Windows’ta Microsoft hesabı olmayan yerel bir kullanıcı da eklenebilir. Bu, çocuğa ayrı bir masaüstü verir; ancak aşağıdaki Family Safety süre sınırları, aile grubunuza bağlı çocuk hesabı üzerinden çalışır.",
            )),
            ("2. Süreyi kişiye bağlayın, bilgisayara değil", (
                "Microsoft Family Safety’de ekran süresi sınırı her aile üyesi için ayrı ayarlanır: account.microsoft.com/family adresinde ya da Family Safety uygulamasında çocuğu seçer, Windows sekmesinde gün gün izin verilen saat aralıklarını ve toplam süreyi belirlersiniz. Aynı ayarı bütün günlere de uygulayabilirsiniz.",
                "Böylece bir çocuğun kullandığı süre kardeşinin süresinden düşmez. Belirli uygulama ve oyunlar için de çocuk başına günlük sınır konabilir; Microsoft’a göre bu süre sınırları web sitelerinde çalışmaz.",
            )),
            ("3. Sırayı yazın: kim, ne zaman", (
                "Ayrı süre tek başına yetmez; iki çocuk aynı saatte bilgisayar isterse tartışma yine çıkar. Hafta içi akşamları saat aralıklarına bölün ve her aralığın kime ait olduğunu yazın. Kimin önce başlayacağını günden güne değiştirin: örneğin tek günlerde biri, çift günlerde diğeri önce başlasın.",
                "Okul işini baştan konuşun: ödev için bilgisayar gerekiyorsa bu iş sıranın önüne geçer mi, kişisel süreden sayılır mı? Bunu bir kez kararlaştırıp çizelgeye yazmak, her akşam yeniden pazarlık etmekten kolaydır.",
                "Birlikte oynadıkları zaman için de bir kural koyun: ortak oyun ikisinin süresinden de düşebilir ya da çizelgede ayrı bir “birlikte” aralığı olabilir.",
            )),
            ("4. Yaşa göre farklı kural, herkese aynı açıklık", (
                "Kardeşlerin yaşı farklıysa kuralları da farklı olabilir: büyük çocuğun süresi daha uzun, ekran kapanış saati daha geç olabilir. Farkın nedenini açıkça söyleyin; “Sen de o yaşa gelince süren uzayacak” demek, “O büyük” demekten daha anlaşılırdır.",
                "Büyük kardeşi süre bekçisi yapmayın. Kuralı uygulamak ebeveynin işidir; kardeşin kardeşi gözetlemesi tartışmayı bilgisayardan kardeş ilişkisine taşır.",
            )),
            ("Sıra değişirken: oturumu kapatın", (
                "Sırası biten çocuk Başlat menüsündeki hesap simgesinden oturumunu kapatsın, sonraki çocuk kendi hesabıyla açsın. Böylece herkes kendi masaüstü ve kendi süresiyle başlar.",
                "Kendi yönetici hesabınızı açık bırakmayın. Ebeveyn hesabında çocuk sınırları yoktur ve aile ayarları oradan değiştirilebilir.",
            )),
            ("Haftada bir gözden geçirin", (
                "Hafta sonunda on dakika ayırın: sıra adil miydi, kimin süresi hep yetmedi, okul işi sırayı bozdu mu? Bir seferde tek bir kuralı değiştirin ve değişikliği çocukların hepsine birlikte söyleyin.",
            )),
            ("Sık yapılan hatalar", (
                "Bütün çocukları tek hesap ve tek süreyle kullandırmak, çocuğun hesabını yönetici yapmak, ebeveyn hesabını açık bırakmak, büyük kardeşi süre bekçisi yapmak ve bir çocuğun kuralını diğerlerine söylemeden değiştirmek en sık görülen sorunlardır.",
            )),
        ),
        "printable": {
            "title": "Haftalık bilgisayar sıra çizelgesi",
            "note": "Yazdırın, çocuklarla birlikte doldurun ve bilgisayarın yanına asın. Kimin önce başlayacağını günden güne değiştirin.",
            "button": "Çizelgeyi yazdırın",
            "columns": ("Gün", "1. sıra (ad, saat)", "2. sıra (ad, saat)", "Ekranlar kapanır"),
            "rows": (
                ("Pazartesi", "", "", ""),
                ("Salı", "", "", ""),
                ("Çarşamba", "", "", ""),
                ("Perşembe", "", "", ""),
                ("Cuma", "", "", ""),
                ("Cumartesi", "", "", ""),
                ("Pazar", "", "", ""),
            ),
        },
        "related": (
            ("Windows 11’de çocuk ekran süresi nasıl sınırlandırılır?", "windows-11-cocuk-ekran-suresi"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
            ("Soru çözerek ekran süresi kazanma", "soru-cozerek-ekran-suresi-kazanma"),
        ),
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü Windows 10 ve 11’de her çocuğa ayrı profil açar: günlük süre, uygulama kuralları, yaş ayarı ve raporlar çocuk başına ayrı tutulur. Bir çocuğun kullandığı süre ya da soru çözerek kazandığı ek süre kardeşine geçmez.",
            "Sıra değiştiğinde etkin çocuğu ebeveyn panelinden siz değiştirirsiniz; panel ebeveyn PIN’iyle açılır ve anne ile baba ayrı PIN kullanabilir. Okul, tatil ve sınav haftası için takvimle farklı günlük süre tanımlanabilir. AliKa hesabı açmanız gerekmez.",
        )),
        "sources": (
            ("Windows’ta kullanıcı hesaplarını yönetme — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/windows/security/identity-signin/manage-user-accounts-in-windows"),
            ("Aile grubunuza kişi ekleme — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/family-safety/add-people-to-your-family-group"),
            ("Ebeveyn izni ve Microsoft çocuk hesapları — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/account-billing/ebeveyn-izni-ve-microsoft-%C3%A7ocuk-hesaplar%C4%B1-c6951746-8ee5-8461-0809-fbd755cd902e"),
            ("Bir cihazı Microsoft hesabına bağlama — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/family-safety/how-to-connect-a-device-to-a-microsoft-account"),
            ("Cihazlar arasında ekran süresi sınırlarını ayarlama — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/family-safety/set-screen-time-limits-across-devices"),
            ("Uygulama ve oyun sınırları ayarlama — Microsoft Destek, 21 Ekim 2026’da erişildi", "https://support.microsoft.com/tr-tr/family-safety/set-app-and-game-limits"),
        ),
    },
    {
        # R8: MEB 2026–2027 çalışma takvimi duyurusu 22 Ekim 2026'da okundu. AliKa takvim dönemleri
        # windows/locales (webpanel.cal_*) ile doğrulandı. Takvim değişirse tarihler ve tablo güncellenir.
        "slug": "yariyil-tatili-ekran-suresi",
        "updated": ("2026-10-22", "22 Ekim 2026"),
        "campaign_id": "site_rehber_yariyil_tr",
        "platform": "both",
        "eyebrow": "Karne ve yarıyıl · Ebeveynler için sade rehber",
        "title": "Yarıyıl Tatilinde Ekran Süresi: Karneye Ödül Yerine Plan",
        "description": "25 Ocak – 5 Şubat 2027 yarıyıl tatili için ekran planı: süreyi karne notuna bağlamadan günlük süre, uyku saati, ekran dışı plan ve 16 günlük tablo.",
        "video": "ilk-gun-ayarlari",
        "video_label": "AliKa ilk gün ayarları · 2:06",
        "lede": (
            "Karne günü “Bu tatil istediğin kadar oyna” demek kolaydır; zor olan, iki hafta sonra okul düzenine dönmektir. "
            "Bu rehber 25 Ocak – 5 Şubat 2027 yarıyıl tatili için ekran süresini karne notuna bağlamadan planlamayı anlatır. "
            "Sonunda çocukla birlikte doldurabileceğiniz 16 günlük yazdırılabilir bir tatil planı var."
        ),
        "sections": (
            ("Yarıyıl tatili ne zaman?", (
                "MEB’in 2026–2027 çalışma takvimine göre birinci dönem 22 Ocak 2027 Cuma günü, yani karne günü sona erer. Yarıyıl tatili 25 Ocak Pazartesi başlar, 5 Şubat Cuma biter; ikinci dönem 8 Şubat 2027 Pazartesi başlar.",
                "Hafta sonlarıyla birlikte tatil 23 Ocak Cumartesi’den 7 Şubat Pazar’a kadar 16 gün sürer. Okulunuzun ya da ilinizin duyurusu farklıysa tabloyu kendi takviminize göre düzenleyin.",
            )),
            ("Karne notunu ekran süresine bağlamayın", (
                "“Notların iyi, tatilde sınırsız” ya da “Notların düşük, tatilde ekran yok” kuralı kolay görünür ama tatili karneye göre başlatır. Ekran süresi ödül olunca ekran, tatilin en büyük ödülü gibi görünmeye başlar; notu düşük çocuk için tatil cezayla başlar, kardeşler arasında da karşılaştırma doğar.",
                "Karneyi ekran dışı bir şeyle kutlayın: birlikte geçirilen bir gün, çocuğun seçtiği bir yemek ya da uzun zamandır istediği bir etkinlik. Tatildeki ekran süresini ise karneden önce, notlardan bağımsız olarak konuşun.",
            )),
            ("Karne hediyesi telefon ya da tablet olacaksa", (
                "Cihazı karne gününden önce ayarlayın ve kuralları hediyeyle aynı gün konuşun. Hesap, yaş sınırı, satın alma doğrulaması ve günlük süre için “Çocuğa tablet ya da telefon hediye etmeden önce 5 ayar” rehberindeki listeyi kullanabilirsiniz.",
                "Hediyeyi nota bağlamamak burada da işe yarar: karneye bağlı verilen bir cihaz, sonraki karnede geri alınacakmış gibi algılanabilir. Cihazın kurallarını notlara değil, çocuğun yaşına ve aile düzeninize göre koyun.",
            )),
            ("Tatil için ayrı ama önceden belli bir süre", (
                "Tatil günlerinde ekran süresi okul gününden biraz fazla olabilir; önemli olan bunun tatilden önce belli olmasıdır. Günlük bir toplam ve sabit bir ekran kapanış saati, 16 günün tamamı için yeterli bir çerçevedir.",
                "Tatili iki haftaya bölmek de işe yarar: ilk hafta daha serbest, ikinci hafta okul düzenine biraz daha yakın. Uyku saatini tatil boyunca çok kaydırmamak, 8 Şubat sabahını kolaylaştırır.",
            )),
            ("Her güne bir ekran dışı plan", (
                "Tablodaki her güne bir ekran dışı etkinlik yazın: kütüphane, müze, akraba ziyareti, birlikte yemek yapmak, kutu oyunu, spor ya da kitap. Büyük planlar gerekmez; günde bir küçük etkinlik yeterlidir.",
                "Etkinlikleri çocukla birlikte seçin. İki haftalık tatilde bir ya da iki gün için daha büyük bir plan yapmak, örneğin bir gezi, tatilin geri kalanını da daha sakin geçirir.",
            )),
            ("Karnedeki zor derse kısa tekrar", (
                "Karne, hangi derste zorlanıldığını gösterir. O ders için günde kısa bir tekrar ya da okuma zamanı yazın; örneğin 20–30 dakika. Konuyu ve saati çocukla birlikte seçin; tekrar, düşük notun cezası gibi sunulmazsa daha kolay sürer.",
                "LGS’ye hazırlanan 8. sınıf öğrencisi için tatil, tekrar ve deneme için de bir fırsattır. Programı çocukla birlikte kurun ve dinlenme günlerini de tabloya yazın.",
            )),
            ("Son iki gün: ikinci döneme dönüş", (
                "6–7 Şubat hafta sonunu okul düzenine dönüşe ayırın. Uyku ve ekran kapanış saatini okul günlerindeki saate geri çekin; çantayı ve ödevleri pazar akşamından önce birlikte kontrol edin.",
            )),
            ("Sık yapılan hatalar", (
                "Ekran süresini karne notuna göre vermek ya da almak, kardeşlerin karnelerini karşılaştırmak, tatil boyunca hiç kural koymayıp son gün birden sıkı bir düzene dönmek ve uyku saatini her gün biraz daha geciktirmek en sık görülen sorunlardır.",
            )),
        ),
        "printable": {
            "title": "Yarıyıl tatili 16 günlük ekran planı",
            "note": "23 Ocak – 7 Şubat 2027 · Yazdırın, çocukla birlikte doldurun.",
            "columns": ("Gün", "Ekran süresi", "Ekranlar kapanır", "Ekran dışı plan", "Tekrar / okuma"),
            "rows": (
                ("Cumartesi 23 Ocak", "", "", "", ""),
                ("Pazar 24 Ocak", "", "", "", ""),
                ("Pazartesi 25 Ocak", "", "", "", ""),
                ("Salı 26 Ocak", "", "", "", ""),
                ("Çarşamba 27 Ocak", "", "", "", ""),
                ("Perşembe 28 Ocak", "", "", "", ""),
                ("Cuma 29 Ocak", "", "", "", ""),
                ("Cumartesi 30 Ocak", "", "", "", ""),
                ("Pazar 31 Ocak", "", "", "", ""),
                ("Pazartesi 1 Şubat", "", "", "", ""),
                ("Salı 2 Şubat", "", "", "", ""),
                ("Çarşamba 3 Şubat", "", "", "", ""),
                ("Perşembe 4 Şubat", "", "", "", ""),
                ("Cuma 5 Şubat", "", "", "", ""),
                ("Cumartesi 6 Şubat · dönüş hazırlığı", "", "", "", ""),
                ("Pazar 7 Şubat · dönüş hazırlığı", "", "", "", ""),
            ),
        },
        "related": (
            ("Ara tatilde ekran süresi nasıl planlanır?", "ara-tatil-ekran-suresi-plani"),
            ("Ailece ekran süresi planı nasıl yapılır?", "ailece-ekran-suresi-plani"),
            ("Çocuğa tablet ya da telefon hediye etmeden önce 5 ayar", "cocuga-tablet-telefon-hediye"),
        ),
        "product": ("Bu planı otomatik uygulamak isterseniz", (
            "AliKa ebeveyn kontrolü bu planı Windows bilgisayarda ve Android telefonda uygulayabilir. Haftanın günlerine göre ayrı süre ve uyku saati girilebilir. Windows’ta takvime yarıyıl tatilinin tarihlerini girip tatil için ayrı bir günlük süre tanımlayabilirsiniz; tarih aralığı bitince okul düzeniniz geri gelir.",
            "Çocuk kalan süresini ekranında görür. İsterseniz sizin eklediğiniz sorulardan çözerek, sizin belirlediğiniz günlük üst sınır içinde ek süre kazanabilir; bu süre karne notuna değil, tatildeki çalışmaya bağlıdır. Türkiye ortaokul (5–8. sınıf) için konu anlatımı ve soru paketleri alika.tr’deki Hazır içerik sayfasındadır.",
        )),
        "sources": (
            ("2026–2027 eğitim öğretim yılı takvimi açıklandı — Millî Eğitim Bakanlığı, 13 Haziran 2026; 22 Ekim 2026’da erişildi", "https://www.meb.gov.tr/2026-2027-egitim-ogretim-yili-takvimi-aciklandi/haber/41057/tr"),
        ),
    },
)

# "draft": True işaretli rehberler yalnız ALIKA_DRAFTS=1 ile derlenir (yayın öncesi önizleme).
SHOW_DRAFTS = os.environ.get("ALIKA_DRAFTS") == "1"
PUBLISHED_GUIDES = tuple(guide for guide in GUIDES if SHOW_DRAFTS or not guide.get("draft"))
# Rehberlerin görünen ve yapılandırılmış son güncelleme tarihi.
GUIDE_UPDATED = ("2026-10-17", "17 Ekim 2026")
SCHOOL_KIT_PDF = "aile-ekran-plani-veli-notu.pdf"
# Veli kiti 1 (ara tatil); 23 Kasım'dan sonra okullar sayfasından kaldırılabilir.
ARA_TATIL_KIT_PDF = "ara-tatil-ekran-plani-veli-notu.pdf"
ARA_TATIL_GROUP_MESSAGE = (
    "Değerli velilerimiz, 16–20 Kasım ara tatili hafta sonlarıyla birlikte 9 gün sürecek. "
    "Tatildeki ekran süresini çocuğunuzla önceden konuşup birlikte planlamak, tatil boyunca yaşanabilecek tartışmaları azaltabilir. "
    "Ekteki tek sayfalık notta 9 günlük bir plan tablosu var; isterseniz yazdırıp çocuğunuzla birlikte doldurabilirsiniz. İyi tatiller dileriz."
)

HOWTO_PATH = "nasil-kullanilir"
HOWTO_UPDATED = ("2026-12-19", "19 Aralık 2026")
# "AliKa Nasıl Kullanılır?" videoları YouTube'da durur (13 Kasım 2026 kararı: video dosyaları depoyu büyütmesin).
# Sayfa açılınca yalnız sitedeki kapak görseli yüklenir; oynat düğmesine basılınca oynatıcı
# youtube-nocookie.com adresinden açılır (src/scripts/site.js). "youtube" alanı boş olan video sayfaya çıkmaz.
# Her videonun kapağı public/videos/nasil-kullanilir/<code>.webp dosyasıdır (960x540).
HOWTO_GROUPS = (
    {"key": "baslangic", "title": "Başlangıç", "lead": "AliKa’nın nasıl çalıştığı, kurulum ve ebeveyn panelinin ana bölümleri.", "videos": (
        {
            "code": "a1",
            "title": "AliKa nasıl çalışır? Genel bakış",
            "youtube": "fFy2bQS_DBM",
            "duration": ("1:40", "PT1M40S"),
            "published": "2026-12-19",
            "summary": "Ebeveyn paneli ve çocuğun gördüğü ekranlar, günlük süre, kilit ekranı, soru çözerek ek süre kazanma, süre hesabı ve kalan süreden bağımsız kurallar. Sonunda Windows ve Android’de hangi işin hangi bölümde olduğu.",
            "where": (
                ("Windows", "Bugün: günün özeti ve ek süre verme. Kurallar: günlük süre, haftalık tablo, uyku saati. Sorular: soru ayarları. Rapor: kullanım."),
                ("Android", "Panel: günün özeti ve hızlı işlemler. Cihazlar: aile cihazları. Kurallar: süre, uyku saati, uygulamalar. Profil: ayarlar, yardım, ek özellikler."),
            ),
        },
        {
            "code": "a2",
            "title": "Windows’a kurulum, adım adım",
            "youtube": "HhmxW0uSSJ0",
            "duration": ("2:05", "PT2M5S"),
            "published": "2026-12-19",
            "summary": "Kurulum sihirbazının 10 adımı: dil, ebeveyn PIN’i ve kurtarma kodu, rıza ve gizlilik, çocuğunuzun adı ve sınıfı, ekran süresi ve uyku saati, soru çözerek süre kazanma, uygulama ve internet korumaları, Güvenli Mod, diğer cihazları bağlama ve özet.",
            "where": (
                ("Windows", "Kurulum sihirbazı uygulamayı ilk açtığınızda kendiliğinden başlar. Sonradan: sol menünün altındaki Kurulum sihirbazı düğmesi. Atladığınız adımlar: Bugün sayfasındaki Kurulumu tamamlayın kartı."),
            ),
        },
        {
            "code": "a3",
            "title": "Android’e kurulum: “Bu telefon kimin?” ve izinler",
            "youtube": "VFa7VhBNWgo",
            "duration": ("2:22", "PT2M22S"),
            "published": "2026-12-19",
            "summary": "Çocuğun telefonunda kurulumun 10 adımı: dil ve “Bu telefon kimin?” sorusu, ebeveyn PIN’i ve kurtarma kodu, açık bilgilendirme, çocuğunuzun adı ve sınıfı, ekran süresi ve uyku saati, soru çözerek süre kazanma, uygulama ve internet korumaları, gerekli izinler, diğer cihazlar ve özet. Sonunda ebeveyn telefonundaki 6 adımlı kurulum.",
            "where": (
                ("Android", "Kurulum uygulamayı ilk açtığınızda kendiliğinden başlar. Atladığınız adımlar: Panel ana ekranındaki Kurulumu tamamlayın kartı. “Bu telefon kimin?” seçimini sonradan Profil → Ayarlar’dan PIN ile değiştirebilirsiniz."),
            ),
        },
        {
            "code": "a6",
            "title": "Android izinleri: hangisi ne için?",
            "youtube": "rhA89ampRMY",
            "duration": ("2:36", "PT2M36S"),
            "published": "2026-12-19",
            "summary": "Kurulumun sonundaki İzin sihirbazında her iznin ne için gerektiği ve ne yaptığı. Kullanım erişimi, üstte gösterme ve bildirim izni her telefonda istenir; kullanım erişimi mesajları okumaz. Pil optimizasyonu muafiyeti, alarmlar ve kaldırma koruması çocuğun telefonunda istenir, ebeveyn telefonunda isteğe bağlıdır. Kamera, kendini yeniden başlatma ve ayar bekçisi isteğe bağlıdır; bazı telefonlarda üreticiye özel ayar ve arka planda ekran açma da çıkar. Bu sürümde kullanım erişimi ve üstte gösterme ebeveyn telefonunda da istenir; bir sonraki güncellemeyle ikisi orada isteğe bağlı olacak.",
            "where": (
                ("Android", "Kurulumun sonunda İzin sihirbazı açılır; her satırdaki “Ayarlara git” ilgili Android ayarını açar, izni verip AliKa’ya dönün. Web filtresini açınca sistem VPN onayı, sesli yabancı dil sorusunda mikrofon izni istenir."),
            ),
        },
        {
            "code": "a4",
            "title": "Windows ebeveyn paneli: hangi iş hangi menüde?",
            "youtube": "GxnvTj--R0U",
            "duration": ("2:07", "PT2M7S"),
            "published": "2026-12-19",
            "summary": "Sol menünün 18 bölümü sırayla: Bugün, Kurallar, Takvim ve misafir, Uygulama ve internet, Görevler, Çalışma planı, Sorular, Deneme sınavı, Ödüller, Kütüphane, Öğrenme, Rapor, Bildirimler, Aile sohbeti, Cihaz ve mesajlar, Aile ve Profiller, Ayarlar ve Güvenlik. Sonunda menünün altındaki dört düğme.",
            "where": (
                ("Windows", "Paneli açmak için görev çubuğundaki AliKa simgesine sağ tıklayıp Ebeveyn Panelini Aç’ı seçin, PIN’inizi girin. Sol menünün altında Cihaz ekle, Kurulum sihirbazı, Gelişmiş (bütün bölümler tek listede) ve Paneli kilitle düğmeleri var."),
            ),
        },
        {
            "code": "a5",
            "title": "Android ebeveyn paneli: hangi iş hangi menüde?",
            "youtube": "g4SCYMm3ckY",
            "duration": ("1:43", "PT1M43S"),
            "published": "2026-12-19",
            "summary": "Alt çubuktaki dört bölüm sırayla: Panel (günün özeti, hızlı işlemler, öğrenme, süre hediye etme, görevler), Cihazlar (Aileye Katıl, Cihaz Ekle), Kurallar (kural özeti ve ayrıntıları) ve Profil (rozetler, ebeveyn araçları, Ek özellikler, Ayarlar). Sonunda ebeveyn telefonundaki farklar.",
            "where": (
                ("Android", "Paneli açmak için AliKa’nın ana ekranındaki Ebeveyn paneli düğmesine dokunun, PIN’inizi girin. Ek özellikler ve Ayarlar, Profil’deki Ebeveyn araçları listesinde. Ebeveyn telefonunda Kurallar bölümü yok; Cihazlar’da Uzaktan Yönetim, Profil’de Paylaşım var."),
            ),
        },
    )},
    {"key": "sure-ve-kurallar", "title": "Süre ve kurallar", "lead": "Günlük süre, haftalık tablo, uyku saati, takvim ve uygulama kuralları.", "videos": (
        {
            "code": "b1",
            "title": "Günlük süre ve haftalık tablo",
            "youtube": "3Rzv9kffcu0",
            "duration": ("1:30", "PT1M30S"),
            "published": "2026-12-19",
            "summary": "Çocuğunuzun günlük ekran süresini ve her güne ayrı süre veren haftalık tabloyu ayarlama: önce Windows’ta, sonra Android’de. Windows’ta günün üst sınırı da anlatılıyor. Sonunda günün süresinin nerede görüldüğü.",
            "where": (
                ("Windows", "Kurallar sayfası → Günlük ekran süresi kartı: Her gün verilen süre, Bir günde en fazla ve Haftalık tablo kullan anahtarı. Değişiklikler Kaydet’e bastığınızda uygulanır. Günün süresi Bugün sayfasında."),
                ("Android", "Kurallar → Günlük limit → Günlük toplam süre kartı (dakika + Kaydet) ve Haftalık tavan kartı (her güne dakika + kartın Kaydet düğmesi). Günün süresi Panel’deki Bugünkü kullanım kartında."),
            ),
        },
        {
            "code": "b2",
            "title": "Uyku saati ve okul saati",
            "youtube": "apNUFd7Rko0",
            "duration": ("1:19", "PT1M19S"),
            "published": "2026-12-19",
            "summary": "Uyku saatinde ve okul saatinde ekran kilitlenir; okul saatinde soru çözerek kazanılan süre de bu kilidi açmaz. Önce Windows’ta uyku saati ve haftalık takvimde “Okul” dilimleri, sonra Android’de Gece modu ve çalışma planı.",
            "where": (
                ("Windows", "Kurallar sayfası → Uyku saati kartı: anahtar, Başlangıç / Bitiş ve PIN ile açınca kilitsiz süre. Okul saati: Çalışma planı sayfası → Çalışma Planı anahtarı → Haftalık takvim → Takvim dilimi ekle, türü Okul. Değişiklikler Kaydet’e bastığınızda uygulanır."),
                ("Android", "Uyku saatinin adı Gece modu: Kurallar → Haftalık program ve uyku → Gece modu kartı (anahtar, saatler, kartın Kaydet düğmesi). Okul saati: önce Profil → Ebeveyn araçları → Ek özellikler’de Çalışma planı’nı açın, sonra Sorular → Çalışma planı ve haftalık takvim → Takvim dilimi ekle, türü Okul, Kaydet."),
            ),
        },
        {
            "code": "b3",
            "title": "Takvim: tatil ve sınav haftası için ayrı süre",
            "youtube": "_-DKy_Q0e78",
            "duration": ("1:16", "PT1M16S"),
            "published": "2026-12-19",
            "summary": "Okul, tatil ve sınav haftası için ayrı günlük süre: profil takvimini açma, dönem sürelerini ve takvim dışındaki günleri seçme, tarih aralığı ekleme. Önce Windows’ta, sonra Android’de. Dönemler çakışırsa önce Sınav haftası, sonra Tatil geçerli olur.",
            "where": (
                ("Windows", "Takvim ve misafir sayfası → Profil takvimi anahtarı → Dönemlere göre günlük süre (Okul, Tatil, Sınav haftası) ve Takvimde tarih yokken. Tarih aralıkları kartında Dönem, Başlangıç ve Bitiş seçip Tarih aralığı ekle; sonra Kaydet."),
                ("Android", "Kurallar → Haftalık program ve uyku → Profil takvimi kartı: Profil takvimini kullan, Takvim dışında kullanılacak profil ve üç günlük tavan (dk). Tarih aralığı ekle bölümünde dönemi seçip tarihleri YYYY-AA-GG yazın, ekleyin; sonra kartın Kaydet düğmesi."),
            ),
        },
        {
            "code": "b4",
            "title": "Misafir modu",
            "youtube": "_ASr6v_Xl8o",
            "duration": ("1:06", "PT1M6S"),
            "published": "2026-12-19",
            "summary": "Misafir geldiğinde ya da özel bir günde süre kurallarını kısa bir süre duraklatın: günlük süre, uygulama süreleri, uyku saati ve okul saati durur; engelli uygulamalar, web güvenliği, görev kapısı ve ebeveyn kilidi çalışmaya devam eder. En fazla 12 saat. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Takvim ve misafir sayfası → Misafir modu kartı: Misafir süresini eksi ve artı ile seçip Misafir modunu başlat. Bu düğme sayfanın Kaydet’ini beklemez. Açıkken kart bitiş saatini ve kalan süreyi gösterir; erken kapatmak için Misafir modunu bitir."),
                ("Android", "Kurallar → Haftalık program ve uyku → Misafir modu kartı: Misafir süresi (15–720 dk) yazıp Misafir modunu başlat; erken kapatmak için aynı kartta Misafir modunu bitir."),
            ),
        },
        {
            "code": "b5",
            "title": "Süre bitmeden uyarı, yumuşak iniş, göz molası",
            "youtube": "Jh06TpudRCo",
            "duration": ("1:11", "PT1M11S"),
            "published": "2026-12-19",
            "summary": "Günlük süre bitmeye yaklaşınca çocuğa önceden haber verin: yumuşak inişte son dakikalarda ekran dokunmayı engellemeden yavaşça kararır ve bir bildirim gelir; göz molası belirli aralıklarla 20 saniye uzağa bakmayı hatırlatır, ekranı kilitlemez. Kalan süre köşede sayaçla ya da baloncukla görünür. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ayarlar sayfası → İyi Oluş ve Öğrenme kartı: Yumuşak iniş ve Kararma eşiği, Göz molası hatırlatması ve Hatırlatma aralığı; sonra Kaydet. Genel kartında Kalan süre sayacını ekranda göster. Süre dolmadan önce uyarı bildirimleri de kendiliğinden gelir."),
                ("Android", "Profil → Ebeveyn araçları → Ayarlar → İyi oluş kartı: Yumuşak iniş ve Kararma eşiği (dakika), Göz molası hatırlatması ve Hatırlatma aralığı (dakika); her alanın kendi Kaydet düğmesi var. Yüzen süre baloncuğu kartında Baloncuğu göster."),
            ),
        },
        {
            "code": "b6",
            "title": "Uygulama kuralları: limit, engelleme, yeni uygulama onayı",
            "youtube": "UgcJNf68PcE",
            "duration": ("1:19", "PT1M19S"),
            "published": "2026-12-19",
            "summary": "Tek tek uygulamalara kural koyun: bir uygulamaya günlük süre verdiğinizde süre dolunca o uygulama o gün kapanır; engellediğiniz uygulama ebeveyn PIN’i olmadan açılmaz. Yeni uygulama onayı açıkken bundan sonra kurulan her uygulama siz serbest bırakana kadar kilitli kalır; şu an kurulu olanlar etkilenmez. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Uygulama ve internet sayfası → Uygulama limitleri kartında Uygulama ekle (listeden seçin, süreyi eksi/artı ile ayarlayın); Engelli uygulamalar kartında Uygulama engelle ve Yeni uygulamalar onayımı beklesin; sonra Kaydet. Yeni kurulan uygulama engelli listesinde görünür; serbest bırakmak için listeden silin."),
                ("Android", "Kurallar → Kurulum izni: Uygulama süre limitleri kartında Uygulama limiti ekle ve Süreyi değiştir; Yeni kurulan uygulamalar kartında Yeni uygulamalar onayımı beklesin; Engelli uygulamalar kartında Engelli uygulama ekle. Değişiklikler hemen kaydedilir."),
            ),
        },
        {
            "code": "b7",
            "title": "İnternet kuralları: web filtresi, güvenli arama, site süresi",
            "youtube": "ZjGeXCxG_d8",
            "duration": ("1:15", "PT1M15S"),
            "published": "2026-12-19",
            "summary": "Web filtresi, engel listesine eklediğiniz siteleri açtırmaz. Güvenli arama, arama motorlarında ve YouTube’da uygunsuz sonuçları gizler; web filtresi açıkken çalışır. Site süre limiti yalnız Windows’ta var: süre dolunca site gün sonuna kadar bütün tarayıcılarda kapanır. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Uygulama ve internet sayfası → Site süre limitleri kartında adresi yazıp Site ekle (süreyi eksi/artı ile ayarlayın); Web filtresi kartında anahtar, Güvenli arama ve Engelli siteler → Ekle; sonra Kaydet. Engel listesi doluyken filtre kapalıysa panel uyarır."),
                ("Android", "Kurallar → İnternet filtresi: Web filtresi kartında Web filtresi açık (açıklamayı onaylayın, telefonun VPN iznini verin), Güvenli arama ve Alan adı → Siteyi engelle. Değişiklikler hemen kaydedilir; telefonda başka bir VPN açıksa filtre çalışmayabilir."),
            ),
        },
    )},
    {"key": "soru-coz", "title": "Soru çöz, süre kazan", "lead": "Soru çözerek ek süre kazanma ayarları, içerik ekleme ve deneme sınavı.", "videos": (
        {
            "code": "c1",
            "title": "Soru çözerek süre kazanma: oran, günlük tavan, yanlış kuralı",
            "youtube": "u4Px0Pm07kE",
            "duration": ("1:08", "PT1M8S"),
            "published": "2026-12-19",
            "summary": "Çocuk soru çözdükçe ek süre kazanır; kaç doğru cevabın bir dakika kazandıracağını siz belirlersiniz. Günlük sınır, bir günde soruyla kazanılacak en fazla süreyi ve en fazla soru sayısını belirler. Yanlış cevap kuralı açıksa, seçtiğiniz sayıda yanlışta kazanılan süreden dakika düşülür; günlük süre bunun altına inmez. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Sorular sayfası → Soru ayarları kartında anahtar; Kaç doğru cevap 1 dakika kazandırır, Günde en fazla kazanılan ve Günlük en fazla soru (eksi/artı). Yanlış cevap kuralı kartında Kaç yanlışta ceza ve Cezada düşülecek süre (0 = ceza yok); sonra Kaydet."),
                ("Android", "Profil → Ebeveyn araçları → Sorular → Soru sistemi kartında Soru çözerek süre kazanma anahtarı; 1 dakika için gereken doğru sayısı, Günlük kazanılabilir üst sınır (dk), Günlük soru üst sınırı ve yanlış cezası kutuları; sonra kartın Kaydet düğmesi."),
            ),
        },
        {
            "code": "c2",
            "title": "Çocuk tarafı: kilit ekranından soru çözme",
            "youtube": "387wrquA3l8",
            "duration": ("1:19", "PT1M19S"),
            "published": "2026-12-19",
            "summary": "Günlük süre dolunca kilit ekranı açılır. Soru çözme açıksa çocuk buradan soru çözmeye başlar ve doğru cevaplarla ek süre kazanır; kazandığı süre yetince kilit kendiliğinden açılır. Yanlış cevapta doğru şık ve varsa çözüm gösterilir, o soru daha sonra yeniden sorulur. Ekrandaki oran örnektir; oranı ve sınırları ebeveyn panelinden siz seçersiniz. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Kilit ekranında “Soru çöz — süre kazan” düğmesi soru ekranını açar. Doğru cevaplar süre kazandırır; süre yetince “Süre kazandın! Kilit açılıyor…” yazar."),
                ("Android", "Kilit ekranındaki ve çocuğun ana ekranındaki “Soru çöz, süre kazan” düğmesi soru ekranını açar. Soru ekranından çıkınca süre yetiyorsa kilit kapanır."),
            ),
        },
        {
            "code": "c3",
            "title": "İçerik ekleme ve Kütüphane",
            "youtube": "t56p1E2xAeQ",
            "duration": ("1:25", "PT1M25S"),
            "published": "2026-12-19",
            "summary": "Çocuğunuzun çözeceği soruları ve okuyacağı konu anlatımlarını Kütüphane’ye eklersiniz. Dosyayla eklenen içerik siz onaylamadan çocuğa gitmez; onaylanan sorular kilit ekranındaki soru çözmede kullanılır. Yapay zekânın hazırladığı soruları kullanıma açmadan önce gözden geçirin. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Kütüphane → İçerik Ekle: doğrulanmış içerik indirme, ChatGPT ile soru bankası ya da “İçe Aktar” ile CSV dosyası. Eklenen içerik Onay Bekleyenler’e düşer; “Kullanıma aç” ya da “Reddet”. Kendi sorularınız için Sorular → Soru bankası → “Soru ekle” ya da “Toplu ekle”."),
                ("Android", "Profil → Ebeveyn araçları → Sorular → Kütüphane ve içerik: kartın istem hazırlayıcısı ülkeye, sınıfa ve derse göre istem hazırlar; “CSV ile konu anlatımı ve soru ekle” dosyaları alır. Önizlemede “Onayla ve Kütüphane’ye ekle”. Çocuk “Kütüphanemi aç” ile okur."),
            ),
        },
        {
            "code": "c4",
            "title": "Okulda işlenen konular ve soru kapsamı",
            "youtube": "L21ib_CTSZo",
            "duration": ("1:13", "PT1M13S"),
            "published": "2026-12-19",
            "summary": "Soruların yalnız okulda işlenen konulardan gelmesini sağlayabilirsiniz. “Yalnız işlenen konulardan soru sor” kapalıyken onaylı Kütüphane’nin tamamı kullanılır; açıkken ödül testi, günlük tekrar ve sınav yalnız işlendi diye işaretlenen konulardan sorar. Hiç konu işaretli değilse çocuk soru çözmeden önce kendi konularını seçer. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Sorular → “Öğrenilen konular ve soru kapsamı”. “Kütüphanedeki konular” listesinde bütün sınıfı, bir dersi ya da tek konuyu işaretlersiniz; “İşlenen konular” listesinde tarih ve “Geri al” var. Çocuk Öğrenme Merkezi → “Okulda işlediklerim” ile kendi konularını seçer."),
                ("Android", "Profil → Ebeveyn araçları → Sorular → aynı kart. Çocuk ana ekrandaki “Okulda işlediklerim” düğmesiyle konularını işaretler; bu işaretler panelde “çocuk işaretledi” etiketiyle görünür. Sizin koyduğunuz işareti çocuk kaldıramaz."),
            ),
        },
        {
            "code": "c5",
            "title": "Deneme sınavı ve LGS denemesi",
            "youtube": "IMMX6sJE1-M",
            "duration": ("1:23", "PT1M23S"),
            "published": "2026-12-19",
            "summary": "İki tür sınav planlayabilirsiniz. Deneme sınavı Kütüphane’deki onaylı sorulardan hazırlanır; süreyi, soru sayısını ve dersleri siz seçersiniz. LGS denemesi, alika.tr’den Kütüphane’ye eklenen LGS paketindeki formlarla, sözel ve sayısal iki oturum hâlinde gerçek sınav sırasıyla yapılır. Bitince sonuç karnesi görünür. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Deneme sınavı: “Deneme sınavını etkinleştir”, süre, soru sayısı, dersler; tarih ve saat girip “Sınav ekle”, sonra “Kaydet”. “Sınavı başlat” sınavı hemen açar. Aynı sayfadaki “LGS denemesi” kartında form, kapsam ve ara seçilip “Takvime ekle”. Sonuçlar “Geçmiş sınav sonuçları” ve “LGS sonuçları” listelerinde."),
                ("Android", "Profil → Ek özellikler → “Sınav modu”. Kartlar Profil → Ebeveyn araçları → Sorular’da. Çocuk çözdüğü LGS denemelerinin sonucuna ana ekrandaki “Denemelerim” düğmesinden bakar."),
            ),
        },
    )},
    {"key": "gorev-ve-odul", "title": "Görev ve ödül", "lead": "Görevler, odak modu, süre hediye etme ve raporlar.", "videos": (
        {
            "code": "d1",
            "title": "Görevler ve “önce ödev” kapısı",
            "youtube": "Bkyxt9DTJ2Q",
            "duration": ("1:14", "PT1M14S"),
            "published": "2026-12-19",
            "summary": "Çocuğunuza evde ya da dışarıda yapılacak görevler verirsiniz. Çocuk tamamladığını bildirir; siz onaylayınca ödül süresi eklenir. AliKa görevin yapıldığını kendisi ölçmez, son karar sizindir. Ödev kapısı açıkken bekleyen ödev veya görev bitene kadar serbest ekran süresi kullanılamaz. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Görevler → “Yeni görev”: görev adı, tür (genel görev, kitap bitirme, ekran dışı görev · 2×), ödül süresi, “Görevi ekle”. “Görev listesi”nde “Onayla” ya da “Reddet”. “Görev ayarları”nda günlük sınırlar ve ödev kapısı. Çocuk Öğrenme Merkezi → “Görevler”de “Tamamladım”a basar."),
                ("Android", "Profil → Ek özellikler → “Gerçek hayat görevleri” ve “Ödev kapısı”. Görevler Panel → “Dış dünya görevleri” kartında (“Çocuğa ata”, “Onayla”, “Geri gönder”). Çocuk ana ekrandaki görev kartında “Tamamladım”a basar."),
            ),
        },
        {
            "code": "d2",
            "title": "Odak modu",
            "youtube": "EdUgSyKNLWo",
            "duration": ("1:04", "PT1M4S"),
            "published": "2026-12-19",
            "summary": "Odak modunda çocuk ekranı kendi isteğiyle bırakır. Ekrandan uzak kaldığı süre ölçülür; ödül için en kısa süreyi geçerse ekran süresi kazanır. Ödül oranını, günlük tavanı ve iki oturum arasındaki beklemeyi siz seçersiniz. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Çalışma planı → “Odak Modu”: ödül için en kısa süre, ödül oranı, günlük ödül tavanı, iki oturum arası bekleme; “Kaydet”. Çocuk soru çözme penceresindeki “Odağı Başlat” ile başlar, dönünce “Odağı Bitir”e basar. Arada başka bir pencereye geçerse oturum kesilir ve ödül verilmez."),
                ("Android", "Profil → Ek özellikler → “Odak modu”. Ayarlar Kurallar → “Odak modu” kartında. Çocuk ana ekrandaki “Odak modu” düğmesiyle başlar (“Hazırım, odağı başlat”)."),
            ),
        },
        {
            "code": "d3",
            "title": "Süre hediye etme ve rozetler",
            "youtube": "0Jn8bQGw5is",
            "duration": ("1:07", "PT1M7S"),
            "published": "2026-12-19",
            "summary": "Çocuğa yalnız o gün geçerli ek süre hediye edebilirsiniz; hediye uyku saatini aşmaz. Rozetleri siz vermezsiniz: çocuk soru çözdükçe ve üst üste günlerde çalıştıkça kendiliğinden açılır. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Ödüller → “Süre hediye et”: ek sürenin hedefini seçin (toplam süre ya da süre sınırı olan bir uygulama veya site), hazır sürelerden birine basın ya da dakikayı yazıp “Ver”e basın. “Bugünkü ek süreler” kartındaki “Sıfırla”, bugün verilen ve kazanılan bütün ek süreyi siler. Seri ve açılan rozetler aynı sayfada."),
                ("Android", "Panel ana sayfası → “Süre hediye et”: hazır süreler. Çocuk ana ekranındaki “Rozetlerim” kartında kazandığı ve devam eden rozetleri görür; seri ve rozet sayısı Profil → “Ödüller ve hedefler” bölümünde."),
            ),
        },
        {
            "code": "d4",
            "title": "Rapor ve Öğrenme ekranları",
            "youtube": "8bo7L2YiKZ0",
            "duration": ("1:10", "PT1M10S"),
            "published": "2026-12-19",
            "summary": "Rapor, cihazın ne kadar ve ne zaman kullanıldığını gösterir. Öğrenme ise çözülen soruları, güçlü ve zayıf konuları ve çalışma önerilerini bir araya getirir. Az soru çözülen konular için yorum yapılmaz. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Rapor: dönemi seçin (son 7 / 30 gün); günlere göre ekran süresi, bugünün saatlik kullanımı, en çok kullanılan uygulamalar, son olaylar, konu bazlı soru başarısı (baştan beri) ve tarama geçmişi (“Yalnız video” süzgeci). Ebeveyn paneli → Öğrenme: çözülen soru, doğruluk oranı, çalışılan gün, sınav; zayıf ve güçlü konular, çalışma önceliği ve kendini geliştirme planı."),
                ("Android", "Panel ana sayfası → “Raporlar”: Haftalık Rapor, Web / Video Geçmişi ve Olaylar sekmeleri. Aynı sayfadaki “Öğrenme” kartı, Windows’taki Öğrenme sayfasıyla aynı içeriği açar."),
            ),
        },
        {
            "code": "d5",
            "title": "Çalışma planı",
            "youtube": "c05NJoCARPg",
            "duration": ("1:24", "PT1M24S"),
            "published": "2026-12-19",
            "summary": "Çalışma planı, her ders için haftalık soru hedefini ve hangi gün hangi konunun çalışılacağını tutar; AliKa günün tekrar sorularını ve haftalık sınavı bu plana göre hazırlar. Plan her hafta yeniden kaydedilmelidir: kaydedilmeyen haftada günün tekrarı ve haftalık sınav durur, pazar akşamı hatırlatma gelir. Önce Windows’ta, sonra Android’de.",
            "where": (
                ("Windows", "Ebeveyn paneli → Çalışma planı: “Çalışma Planı” anahtarı; “Bu haftanın soru hedefleri”nde “Ders ekle” ile ders ve haftalık soru sayısı; “Haftalık takvim”de gün, saat, tür (Çalışma, Ödev, Sınav), ders ve konu; “Sınavlar ve zayıf konular”da haftalık sınav günü, zayıf konu eşiği ve “Zayıf konu seti yazdır”; Kaydet. Çocuk için “Günün tekrarı”, Öğrenme Merkezi kapalıyken sistem tepsisindeki AliKa menüsünde."),
                ("Android", "Profil → Ebeveyn araçları → Ek özellikler → “Çalışma planı”; ardından Sorular → “Çalışma planı ve haftalık takvim”: haftalık hedefler (Ders:Soru), takvim dilimleri, zayıf konu eşiği ve PDF çalışma kâğıdı; Kaydet. Çocuk günün konularını ana ekrandaki “Bugünkü çalışmalarım” kartından açar."),
            ),
        },
    )},
    {"key": "aile-ve-cihazlar", "title": "Aile ve cihazlar", "lead": "Cihaz ekleme, ebeveyn telefonundan yönetim, kardeş profilleri, çocuğun gördüğü ekranlar, kendi telefonunuzu çocuğa verirken paylaşım modu, isteğe bağlı ek özellikler, AliKa TV, ikinci ebeveyn telefonu, aile anlaşması ve aile ligi.", "videos": (
        {
            "code": "e1",
            "title": "Cihaz ekleme: QR ve 6 haneli kod",
            "youtube": "KDish30pEfg",
            "duration": ("1:24", "PT1M24S"),
            "published": "2026-12-19",
            "summary": "Aileye yeni cihaz, abonelik hangi telefondaysa o telefondan eklenir. Katılacak cihaz bir QR kodu gösterir, abonelik telefonu bu kodu okutur; iki ekranda aynı 6 haneli doğrulama kodu görünürse eşleşmeyi onaylarsınız. Önce Windows bilgisayar, sonra çocuğun telefonu.",
            "where": (
                ("Windows", "Ebeveyn paneli → menünün altındaki “Cihaz ekle” → “Telefonu bağla”: QR kodu ve 6 haneli kısa kod (3 dakika geçerli). Telefonda kod onaylanınca iki ekrandaki doğrulama kodunu karşılaştırıp “Kodlar aynı, onayla”. İki cihaz aynı Wi-Fi ağında olmalı."),
                ("Android", "Abonelik telefonu: Cihazlar → “Cihaz Ekle” ile QR kodunu okutun ya da “6 haneli kısa kodla eşleştir” ile bilgisayardaki kodu girin; cihaza ailedeki adını verip “Adı kaydet ve bitir”. Çocuğun telefonu: o telefondaki ebeveyn paneli → Cihazlar → “Aileye Katıl”; çıkan QR kodunu abonelik telefonunda okutun, doğrulama kodları aynıysa “Onayla ve Katıl”. Ekleme sırasında abonelik telefonu internete bağlı olmalı."),
            ),
        },
        {
            "code": "e3",
            "title": "Kardeşler: profil ekleme ve geçiş",
            "youtube": "ra58e8lQ3iY",
            "duration": ("1:19", "PT1M19S"),
            "published": "2026-12-19",
            "summary": "Aynı Windows bilgisayarı kullanan kardeşlere ayrı profil açın: her profilin günlük süresi, uyku saati, soru ayarları, kazanılan süresi, raporları ve kütüphanesi ayrıdır. Yeni profil yaşına uygun önerilen ayarlarla başlar; dil, internet filtresi ve izinli siteler bütün aile için ortaktır. Bilgisayarda aynı anda tek profil etkindir. Yalnız Windows.",
            "where": (
                ("Windows", "Ebeveyn paneli → Aile ve Profiller: “Çocuklar” bölümünde etkin profil “Aktif” etiketiyle görünür. Yeni kardeş için “Çocuk Ekle” kartına ad ve yaş (5–18) yazıp “Çocuk Ekle”. Bilgisayarı diğer çocuk kullanacaksa onun satırında “Geç”; ardından Kurallar sayfasında o çocuğun süresine ve uyku saatine bakıp Kaydet. “Düzenle” ad ve yaşı değiştirir; “Arşivle” profili saklar, “Geri Al” ile döner; “Kalıcı Sil” yalnız arşivdeki profilde ve ebeveyn PIN’iyle."),
                ("Android", "Android’de çocuk profili yoktur; her telefon tek çocuğa aittir. Çocuğun telefonunu aileye eklemek için “Cihaz ekleme: QR ve 6 haneli kod” videosuna bakın."),
            ),
        },
        {
            "code": "e4",
            "title": "Çocuğun gördüğü ekranlar: kilit, sayaç, “Aileme mesaj”",
            "youtube": "uSoHrG8zR1U",
            "duration": ("1:24", "PT1M24S"),
            "published": "2026-12-19",
            "summary": "Süre bitince, uyku ya da okul saatinde çocuğun ekranına kilit gelir; kilitte nedeni, bugünkü kullanım ve varsa ebeveyn mesajı yazar. Kilit yokken kalan süre Windows’ta köşedeki sayaçta, Android’de bildirimde ve isteğe bağlı süre baloncuğunda görünür. Çocuk kilitten ailesine kısa bir mesaj yazabilir; mesaj kilidi açmaz ve acil yardım aracı değildir. Önce Windows, sonra Android.",
            "where": (
                ("Windows", "Kilit ekranında “Neden kilitli?”, bugünkü kullanım ve “Ebeveyninden mesaj”; kilidi ebeveyn “Ebeveyn girişi” ve PIN ile açar. Kalan süre sayacını gizlemek için ebeveyn paneli → Ayarlar → Genel → “Kalan süre sayacını ekranda göster”. Çocuk kilitte “Aileme mesaj gönder” ile yazar; teslim, okundu ve yanıt “Mesajlarım”da görünür, okundu ve yanıtı aynı bilgisayardaki ebeveyn paneli yazar."),
                ("Android", "Kilit ekranı engelli uygulamada, uygulama ya da günlük süre bitince ve uyku saatinde gelir. Kalan süre bildirimde görünür; süre baloncuğu ebeveyn paneli → Ayarlar → “Yüzen süre baloncuğu” ile açılır. Çocuk kilitte “Ebeveynime geri bildirim gönder” ile ya da baloncuğa dokunarak yazar; mesaj ebeveyn telefonuna AliKa bildirimi olarak gelir. Mesajlar yalnız aynı ağdaki eşleşmiş aile cihazları arasında gider."),
            ),
        },
        {
            "code": "e5",
            "title": "Paylaşım modu: kendi telefonunuzu çocuğa verirken",
            "youtube": "2hSM9MbSYzE",
            "duration": ("1:24", "PT1M24S"),
            "published": "2026-12-19",
            "summary": "Telefon sizinse ve çocuğunuz ara sıra kullanıyorsa paylaşım modu, telefon çocuktayken yalnız izin verdiğiniz uygulamaları ve süreyi açar. “Çocuğa açık uygulamalar” listesi boşsa engellediklerinizin dışındaki bütün uygulamalar açılır; arama, mesaj ve ayarlar her zaman açıktır. Telefonu geri aldığınızda AliKa PIN’inizle kendi kullanımınıza dönersiniz; sizin kullanımınız çocuğun süresinden düşmez. Yalnız Android.",
            "where": (
                ("Windows", "Windows’ta paylaşım modu yoktur. Aynı bilgisayarı kullanan kardeşler için “Kardeşler: profil ekleme ve geçiş” videosuna bakın."),
                ("Android", "Kurulumdaki “Bu telefon kimin?” adımında “Ortak kullanılan telefon” ya da ebeveyn paneli → Profil → Ebeveyn araçları → “Paylaşım” → “Paylaşım modu açık”. Aynı ekranda “Engelli uygulamalar”, “Çocuğa açık uygulamalar”, “Günlük temel süre”, “Soru ödülleri dahil günlük tavan” ve “Kaydet”; “Paylaşım saatleri”nde “Yalnız belirlediğim saatlerde”. Telefonu verirken AliKa ana ekranındaki ya da hızlı ayarlardaki “Çocuğa ver”; geri alırken üstteki “Ebeveyn olarak kullan” ve AliKa PIN’i (telefonun ekran kilidi şifresi değil). Ebeveyn modu ekran kapanınca biter."),
            ),
        },
        {
            "code": "e6",
            "title": "Ek özellikler menüsü: isteğe bağlı özellikleri açma ve kapatma",
            "youtube": "Wnj9BIhkA8g",
            "duration": ("1:17", "PT1M17S"),
            "published": "2026-12-19",
            "summary": "Süre, uygulamalar, uyku saati, web filtresi ve sorular hep açıktır; odak modu, hafta sonu havuzu, çalışma planı, ödev kapısı, gerçek hayat görevleri, sınav modu, aile anlaşması, aile ligi ve Aile TV gibi isteğe bağlı özellikleri Ek özellikler menüsünden açıp kapatırsınız. Başlangıçta gerçek hayat görevleri ve Aile TV açık, diğerleri kapalıdır. Kapattığınız özellik panelde görünmez ve çocuğun telefonunda çalışmaz; ayarları silinmez, yeniden açınca kaldığı yerden devam eder. Yalnız Android.",
            "where": (
                ("Windows", "Windows’ta bu menü yoktur; her özelliğin açma anahtarı kendi sayfasındadır."),
                ("Android", "Ebeveyn paneli → Profil → Ebeveyn araçları → “Ek özellikler”. Çocuğun telefonunda “Çocuk için” başlığında Odak modu, Hafta sonu havuzu, Çalışma planı, Ödev kapısı, Gerçek hayat görevleri ve Sınav modu; “Aile” başlığında Aile anlaşması ve Aile ligi. Kendi telefonunuzda yalnız “Aile” başlığı: Aile TV ve Aile ligi. Açtığınız özelliğin ayarları panelde görünür; örneğin Odak modu Kurallar sekmesinde."),
            ),
        },
        {
            "code": "e7",
            "title": "AliKa TV: Android TV’yi kurma ve telefondan kilit saatlerini yönetme",
            "youtube": "zyccfy9zAmw",
            "duration": ("1:45", "PT1M45S"),
            "published": "2026-12-19",
            "summary": "AliKa TV yalnız Android TV ya da Google TV olan televizyonlarda çalışır. AliKa’yı televizyondaki Google Play’den kurar, ilk açılıştaki izinleri verir ve televizyonu QR kodla ebeveyn telefonuna eşleştirirsiniz. Kilidin başlama saatini ve eve dönüş saatinizi telefondan seçer, hafta sonunu serbest bırakabilirsiniz; saat seçmezseniz hafta içi gündüz için hazır bir kilit çalışır. Kilit saatlerinde canlı yayın ve uydu açık kalır, diğer uygulamalar kapanır. Televizyonu telefondan hemen kilitleyebilir ya da bir süre açabilir, telefon yanınızda değilken TV ebeveyn PIN’iyle kısa süre açabilirsiniz.",
            "where": (
                ("Android TV", "Televizyondaki Google Play → AliKa. İlk açılışta “TV korumasını kur” ekranındaki izinler; ardından televizyonda çıkan QR kodu ebeveyn telefonunda Cihazlar → Cihaz ekle ile okutun, kodlar aynıysa televizyonda “Evet, eşleştir”, telefonda “Adı kaydet ve bitir”."),
                ("Android", "Ebeveyn telefonunda Cihazlar → Uzaktan Yönetim → televizyonu seçin → “Televizyon erişimi”: kilit ve dönüş saatleri, “Hafta sonu serbest olsun”, “TV düzenini kaydet”; aynı ekranda Kilitle, Sonraki kilit saatine kadar aç, geçici açma ve TV ebeveyn PIN’i. Bu ayarlar Ek özellikler menüsünde Aile TV açıkken görünür; Aile TV baştan açıktır."),
            ),
        },
        {
            "code": "e8",
            "title": "İkinci ebeveyn telefonu: eşinizin telefonunu aileye ekleme",
            "youtube": "FF8UL_Gmes0",
            "duration": ("1:17", "PT1M17S"),
            "published": "2026-12-19",
            "summary": "İkinci ebeveynin telefonu yeni bir abonelik almadan aynı aileye katılır. Telefonda abonelik ekranında “Aile aboneliğine katıl”ı ve “Ebeveynin telefonu”nu seçer, çıkan QR kodu abonelik telefonuna okutursunuz; iki ekrandaki kodlar aynıysa onaylarsınız. Kısa kurulumda yalnız kendi PIN’inizi belirlersiniz. İkinci ebeveyn telefonu aynı Wi-Fi ağındayken çocuk cihazlarını kilitleyebilir, ek süre verebilir ve mesaj yazabilir. Yeni cihaz eklemek, aboneliği yönetmek ve aileyi sıfırlamak yalnız abonelik telefonundan yapılır.",
            "where": (
                ("Android", "İkinci telefonda: Google Play → AliKa → abonelik ekranında “Aile aboneliğine katıl” → “Ebeveynin telefonu”. Abonelik telefonunda: Cihazlar → Cihaz Ekle ile QR kodu okutun; ikinci telefonda “Onayla ve Katıl”, abonelik telefonunda “Adı kaydet ve bitir”. Yönetim: Cihazlar → Uzaktan Yönetim."),
            ),
        },
        {
            "code": "e9",
            "title": "Aile anlaşması ve Aile ligi: kuralların nedenleri ve ortak ekran hedefi",
            "youtube": "YRo61JneiFY",
            "duration": ("1:24", "PT1M24S"),
            "published": "2026-12-19",
            "summary": "İki isteğe bağlı aile özelliği; ikisi de başta kapalıdır. Aile anlaşmasında her kuralın nedenini, birlikte gözden geçirme zamanını ve kendi sözünüzü yazarsınız; kaydetmek için en az bir madde ve bir ebeveyn sözü gerekir. Anlaşma kuralları değiştirmez, süre ve engeller yine kurallardan gelir. Çocuk anlaşmayı ana ekranındaki düğmeden açar, isterse kendi sözünü ekleyip kabul eder; kabul etmemesi ceza doğurmaz. Aile liginde herkes kendine bir günlük ekran hedefi seçer, hedefte geçen her gün ortak aile halkasını doldurur; sıralama, kazanan ya da kaybeden yoktur. Tabloya dakikalar değil, yalnız hedefte geçen gün sayısı girer.",
            "where": (
                ("Android", "Açma: ebeveyn paneli → Profil → Ebeveyn araçları → “Ek özellikler” → “Aile” başlığındaki anahtarlar. Aile anlaşması: çocuğun telefonunda ebeveyn paneli → Profil → “Aile anlaşması”. Aile ligi: çocuk hedefini ana ekrandaki “Aile ligi” düğmesinden seçer; ebeveyn telefonunda Profil → “Aile ligi” ile kendi hedefinizi ve ligde görünen adınızı belirler, tabloyu “Ligi güncelle” ile yenilersiniz (cihazlar aynı Wi-Fi ağında olmalı)."),
            ),
        },
    )},
    {"key": "guvenlik-ve-hesap", "title": "Güvenlik ve hesap", "lead": "Yedekleme ve geri yükleme, koruma ve Güvenli Mod, AliKa’yı kaldırma.", "videos": (
        {
            "code": "f2",
            "title": "Yedekleme ve geri yükleme: kuralları ve aile profillerini şifreli yedekleme",
            "youtube": "i4nxbhLzmrI",
            "duration": ("1:09", "PT1M9S"),
            "published": "2026-12-19",
            "summary": "Kurallarınızı, aile profillerini ve çocuklarınızın verilerini tek bir dosyaya, belirlediğiniz bir parolayla şifreleyerek yedeklersiniz. Yedek parolası en az 8 karakter olmalıdır; parolayı unutursanız yedek açılamaz, bir yere not edin ve yedeğin bir kopyasını ayrı bir yerde saklayın. Geri yükleme iki adımdır: önce yedeğin özeti gösterilir ve bu adımda hiçbir şey değişmez; onaylayınca bu bilgisayardaki kurallar ve aile profilleri yedektekiyle değişir. Geri yükleme PIN’inizi değiştirmez.",
            "where": (
                ("Windows", "Ebeveyn paneli → sol menü → Güvenlik → “Şifreli aile yedeği”: ebeveyn PIN’i, yedek parolası ve tekrarı → “Şifreli yedek oluştur”. Geri yükleme: aynı kartta “Yedekten geri yükle” → dosyayı seçin → özet → “Evet, devam et”. Yalnız kütüphane yedeği: Kütüphane → Araçlar → Yedekleme."),
            ),
        },
        {
            "code": "f3",
            "title": "Koruma ve Güvenli Mod: çocuk hesabını standart yapma, AliKa’yı kaldırma",
            "youtube": "ZslfzuWiCGo",
            "duration": ("1:45", "PT1M45S"),
            "published": "2026-12-19",
            "summary": "Windows’ta koruma servisi AliKa ile birlikte kendiliğinden kurulur. Güvenli Mod çocuğun Windows hesabını standart hesaba çevirir ve size ayrı bir yönetici hesabı açar; böylece AliKa’yı kapatmak ya da kaldırmak yönetici onayı ister. Yönetici parolasını not edin; değişiklik oturum kapanıp açılınca geçerli olur. Windows’ta kaldırma ebeveyn PIN’i ve yönetici onayıyla yapılır ve AliKa bilgisayardaki tüm hesaplardan kaldırılır. Android’de kaldırma korumasını açarsınız; isteğe bağlı Ayar bekçisi açıkken AliKa’nın uygulama bilgisi ekranında PIN sorulur. Android’de kaldırmak için önce kaldırma korumasını kapatır, sonra Android Ayarları’ndan kaldırırsınız.",
            "where": (
                ("Windows", "Ebeveyn paneli → sol menü → Güvenlik → Güvenli Mod kartı → “Güvenli Modu etkinleştir” → Windows yönetici onayı → yönetici kullanıcı adı ve parolası → “Etkinleştir”. Kaldırma: aynı kartta ebeveyn PIN’i → “Yönetici onayıyla kaldır”; “AliKa’nın tüm yerel kullanıcı verilerini de sil” kutusu isteğe bağlıdır."),
                ("Android", "Çocuğun telefonunda ebeveyn paneli → Profil → Ebeveyn araçları → Ayarlar → Koruma modülleri → “Kaldırma korumasını aç”. Kaldırmak için önce “Kaldırma korumasını kapat”, sonra Android Ayarları → Uygulamalar → AliKa."),
            ),
        },
    )},
)

DERS_PATH = "ders"
DERS_UPDATED = ("2026-12-17", "17 Aralık 2026")

# Hata düzeltmeleri ve güncellemeler: src/data/gelisim.json'dan 9 dilde üretilir. Yorum ve oy bölümü
# yalnız kullanıcı tıklayınca Firebase girişini yükler (src/gelisim/gelisim.ts → /assets/gelisim.js, Vite).
# Yorum ve oylar ayrı, faturasız "alika-topluluk" Firebase projesinde; yorumlar onaylandıktan sonra görünür.
UPDATES_SLUG = "changelog"
UPDATES_DATA = json.loads((SRC / "data" / "gelisim.json").read_text(encoding="utf-8"))
UPDATES_LABEL = {
    "tr": "Güncellemeler", "en": "Updates", "de": "Updates", "es": "Novedades", "fr": "Mises à jour",
    "pt": "Novidades", "ru": "Обновления", "ja": "アップデート", "ko": "업데이트",
}
UPDATES_SECTION_OF_STAGE = {
    "bildirildi": "known", "dogrulandi": "known", "duzeltiliyor": "known", "tekrarlanamadi": "known", "kismen": "known",
    "duzeltildi": "coming", "gonderildi": "coming", "incelemede": "coming",
    "yayinda": "released",
}
# Planlananlar ve çalışmalar: src/data/plan.json'dan 9 dilde üretilir; hata ve güncelleme sayfasıyla sekme olarak bağlıdır.
# Yorum ve oy yoktur; içerik üretimi ve yeni özelliklerin ne durumda olduğunu anlatır.
# Sayfa anahtarı (menü ve dil seçici için); adres güncellemeler sayfasının altındadır. /roadmap/ ana sayfadaki #plan bölümüne yönlenir.
PLAN_SLUG = "changelog-plan"
PLAN_DATA = json.loads((SRC / "data" / "plan.json").read_text(encoding="utf-8"))
# Yayınlananlar katlanmış satırlar olarak durur; en yeni bu kadarı görünür, gerisi "Önceki kayıtlar" altında.
UPDATES_RELEASED_VISIBLE = 8
MONTH_NAMES = {
    "tr": ("Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"),
    "en": ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"),
    "de": ("Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"),
    "es": ("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"),
    "fr": ("janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"),
    "pt": ("janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"),
    "ru": ("января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"),
}
DERS_CHANNEL_URL = "https://www.youtube.com/@AliKaDers"
# AliKa Ders: YouTube'daki AliKa Ders kanalının konu anlatımı videoları, sınıf › ders › ünite sırasıyla.
# Kanal "çocuklar için" ayarlıdır; bu sayfayı çocuk da açabilir. Bu yüzden sayfada deneme düğmesi,
# mağaza bağlantısı ve satış dili yoktur (AliKa Ders kanal kiti §7). Videolar "Nasıl kullanılır"
# sayfasındaki gibi tıklanınca youtube-nocookie.com'dan yüklenir; kapaklar public/videos/ders/<code>.webp (960x540).
DERS_SECTIONS = (
    {"key": "7-sinif-fen", "title": "7. Sınıf Fen Bilimleri", "units": (
        {"key": "uzay-cagi", "title": "1. Ünite: Uzay Çağı", "videos": (
            {
                "code": "f7-t01",
                "title": "Uzay teknolojileri: roket, uydu, sonda ve istasyon",
                "youtube": "Lw_UtOMhPZ8",
                "duration": ("5:24", "PT5M24S"),
                "published": "2026-12-15",
                "outcome": "FB.7.1.1",
                "questions": 3,
                "summary": "Bir astronot yörüngede uzun süre deney yapmak istiyor; kurye ona uygun aracı arıyor. Roket, uydu, uzay sondası, uzay istasyonu, uzay mekiği ve teleskobu ne işe yaradığına, nerede çalıştığına ve insan taşıyıp taşımadığına göre ayırıyoruz.",
            },
            {
                "code": "f7-t02",
                "title": "Gözlem aracını modelleme: teleskop ve bilimsel model",
                "youtube": "S0fpuJbWCu8",
                "duration": ("7:10", "PT7M10S"),
                "published": "2026-12-15",
                "outcome": "FB.7.1.2",
                "questions": 3,
                "summary": "Maketçi kâğıttan bir teleskop yapıyor ama kâğıt boru ışık toplamıyor. Bu yine de bilimsel bir model mi? Model nedir, parçalar neyi gösterir, kanıt modeli nasıl değiştirir sorularıyla iyi bir modeli kuruyoruz.",
            },
            {
                "code": "f7-t03",
                "title": "Uzay atığı ve uzay kirliliği: problem, veri ve çözüm",
                "youtube": "J3fWn3lK0Eg",
                "duration": ("8:07", "PT8M7S"),
                "published": "2026-12-16",
                "outcome": "FB.7.1.3",
                "questions": 5,
                "summary": "Yörüngede boş bir taşıma kutusu kaldı. Uzay atığının ne olduğunu ve ışık kirliliğinden farkını, veriden temkinli tahmin yapmayı, önleme ve izleme önerilerini karşılaştırmayı öğreniyor, kanıta dayalı kısa bir rapor yazıyoruz.",
            },
            {
                "code": "f7-t04",
                "title": "Yıldızların yaşam döngüsü: bulutsu, kütle, süpernova",
                "youtube": "jQeVNoa867A",
                "duration": ("7:55", "PT7M55S"),
                "published": "2026-12-16",
                "outcome": "FB.7.1.4",
                "questions": 5,
                "summary": "Güneş bir gün kara deliğe dönüşecek mi? Yıldızların bulutsudan nasıl oluştuğunu, yollarının kütleye göre nasıl iki kola ayrıldığını ve görünüşün (renk, büyük görünme, ışık yılı, takımyıldız) bize ne söylediğini öğreniyoruz.",
            },
            {
                "code": "f7-t05",
                "title": "Kozmik adresimiz: yıldız, galaksi, evren ve uzay",
                "youtube": "WEOPJCBVvjk",
                "duration": ("7:11", "PT7M11S"),
                "published": "2026-12-16",
                "outcome": "FB.7.1.5",
                "questions": 5,
                "summary": "Uzaydan gelen bir mektubun zarfında yalnız “Dünya” yazıyor. Dünya’nın kozmik adresini satır satır kuruyoruz: Dünya, Güneş Sistemi, Samanyolu, evren. Yıldız, galaksi, evren ve uzay arasındaki farkı öğreniyoruz.",
            },
        )},
        {"key": "kuvvet-ve-enerji", "title": "2. Ünite: Kuvvet ve Enerjiyi Keşfedelim", "videos": (
            {
                "code": "f7-t06",
                "title": "Fiziksel iş: kuvvet, yer değiştirme, joule",
                "youtube": "wkTmUIdgjII",
                "duration": ("8:24", "PT8M24S"),
                "published": "2026-12-16",
                "outcome": "FB.7.2.1",
                "questions": 5,
                "summary": "Kutuyu yerinden oynatmadan uzun süre tutmak fiziksel iş midir? Fiziksel işin ne olduğunu, kuvvetin ne zaman iş yapmadığını ve işi neyin değiştirdiğini öğreniyoruz. İşin birimi joule.",
            },
            {
                "code": "f7-t07",
                "title": "Kinetik ve potansiyel enerji: çekim ve esneklik",
                "youtube": "J_0rvSEb7dc",
                "duration": ("8:53", "PT8M53S"),
                "published": "2026-12-16",
                "outcome": "FB.7.2.2",
                "questions": 5,
                "summary": "Rampanın üstünde kıpırdamadan duran bir kaykaycının enerjisi var mı? Kinetik enerjiyi, çekim ve esneklik potansiyel enerjisini tanıyor; yüksekliği neye göre ölçtüğümüzü ve üç enerjiyi nasıl ayırdığımızı öğreniyoruz. Karşılaştırmalar nitel, hesap yok.",
            },
            {
                "code": "f7-t08",
                "title": "Enerji dönüşümü ve enerjinin korunumu",
                "youtube": "PfrG45kGktc",
                "duration": ("9:28", "PT9M28S"),
                "published": "2026-12-16",
                "outcome": "FB.7.2.3",
                "questions": 5,
                "summary": "Hız treni vagonu aynı yükseklikteki ikinci tepeye neden çıkamıyor? Konum ve hızın birlikte nasıl değiştiğini, kinetik ve potansiyel enerjinin birbirine dönüşmesini, mekanik enerjiyi ve sürtünmede enerjinin ısı yoluyla çevreye aktarılmasını öğreniyoruz. Çubuklar nitel, hesap yok.",
            },
        )},
        {"key": "vucudumuzdaki-sistemler", "title": "3. Ünite: Vücudumuzdaki Sistemler", "videos": (
            {
                "code": "f7-t09",
                "title": "Sindirim sistemi: organlar ve görevleri",
                "youtube": "Laci9Pu48mk",
                "duration": ("9:15", "PT9M15S"),
                "published": "2026-12-16",
                "outcome": "FB.7.3.1",
                "questions": 5,
                "summary": "Yuttuğumuz bir lokma hemen mideye mi düşer? Sindirim hattının gözlem haritasını çıkarırken yedi duraklı sindirim kanalını ve organların görevlerini, fiziksel ve kimyasal sindirimin farkını, karaciğer ve pankreasın nasıl yardım ettiğini (safra enzim değildir) ve emilimin sindirimden farkını öğreniyoruz. Şemadaki kutular organların gerçek biçimini ya da uzunluğunu göstermez.",
            },
            {
                "code": "f7-t10",
                "title": "Sindirim sağlığı: bilgiyi araştırmak ve doğrulamak",
                "youtube": "cNo73U-Jupo",
                "duration": ("8:11", "PT8M11S"),
                "published": "2026-12-16",
                "outcome": "FB.7.3.2",
                "questions": 5,
                "summary": "Çok beğenilen bir sağlık paylaşımına hemen inanmalı mıyız? Sindirim sağlığı için tek bir merak sorusu seçmeyi, uygun kaynağı bulmayı, bilgiyi bağımsız bir kaynaktan doğrulamayı ve kaynağıyla kaydetmeyi öğreniyoruz; kopyalanmış sayfaların ve beğeni sayısının kanıt olmadığını görüyoruz.",
            },
            {
                "code": "f7-t11",
                "title": "Dolaşım sistemi: kalp, kan ve damarlar",
                "youtube": "GSzvp0yF9V4",
                "duration": ("6:40", "PT6M40S"),
                "published": "2026-12-16",
                "outcome": "FB.7.3.3",
                "questions": 3,
                "summary": "Kan hiç mavi olur mu? Kalbin pompa görevini ve nabzı, atardamar, toplardamar ve kılcal damarları, küçük ve büyük kan dolaşımını, oksijen oranının akciğerlerde artıp dokularda azaldığını ve kanın dört bileşeninin görevlerini tek şema üzerinde görüyoruz. Şemadaki mavi ve kırmızı, kanın oksijen düzeyini gösterir.",
            },
            {
                "code": "f7-t12",
                "title": "Kan ve organ bağışının önemi",
                "youtube": "EJ_gjYrlV_k",
                "duration": ("7:21", "PT7M21S"),
                "published": "2026-12-16",
                "outcome": "FB.7.3.4",
                "questions": 3,
                "summary": "Kan bağışı neden toplumsal bir dayanışmadır? Gönüllülüğü, bir düşünceyi gerekçe ve güvenilir bilgiyle sınamayı, kan bağışı ile organ bağışı için hangi kaynağa bakacağımızı ve baskısız, saygılı bir mesaj yazmayı öğreniyoruz.",
            },
            {
                "code": "f7-t13",
                "title": "Dolaşım sağlığı: güvenilir bilgi toplama",
                "youtube": "sIOgUI661oM",
                "duration": ("7:20", "PT7M20S"),
                "published": "2026-12-14",
                "outcome": "FB.7.3.5",
                "questions": 3,
                "summary": "Bir okul bültenindeki sağlık cümlesinin dayanağı görünmüyorsa ne yaparız? Dolaşım sağlığını destekleyen alışkanlıklar üzerine açık bir soru kurmayı, uygun aracı seçmeyi, bilgiyi ikinci bir kaynakla doğrulamayı ve ölçülü bir mesaj yazmayı öğreniyoruz.",
            },
            {
                "code": "f7-t14",
                "title": "Solunum sistemi: organlar ve görevleri",
                "youtube": "D2uvHJoyCb0",
                "duration": ("7:17", "PT7M17S"),
                "published": "2026-12-14",
                "outcome": "FB.7.3.6",
                "questions": 3,
                "summary": "Aldığımız hava akciğerlere hangi yoldan ulaşır? Maketçiyle burun, yutak, gırtlak, soluk borusu ve akciğerlerin görevlerini, oksijen ile karbon dioksidin hangi yöne geçtiğini ve akciğerin oksijen üretmediğini öğreniyoruz. Model bütün ayrıntıları göstermez.",
            },
            {
                "code": "f7-t15",
                "title": "Solunum sağlığı ve bağımlılık farkındalığı",
                "youtube": "l-1Uo1pm_Z4",
                "duration": ("7:47", "PT7M47S"),
                "published": "2026-12-14",
                "outcome": "FB.7.3.7",
                "questions": 3,
                "summary": "Solunum sağlığımız için neye dikkat etmeliyiz? Temiz ve dumansız ortamın önemini, güvenilir bilgi aracını seçmeyi, bir iddiayı doğrulamayı ve bağımlılık konusunda suçlamayan, saygılı bir farkındalık mesajı hazırlamayı öğreniyoruz.",
            },
            {
                "code": "f7-t16",
                "title": "Boşaltım sistemi: organlar ve görevleri",
                "youtube": "KuzmYQUCLC4",
                "duration": ("8:05", "PT8M5S"),
                "published": "2026-12-14",
                "outcome": "FB.7.3.8",
                "questions": 3,
                "summary": "Vücudumuzda oluşan atıklar nasıl uzaklaştırılır? Böbrek, üreter, mesane ve üretranın görevlerini, idrarın izlediği yolu, akciğer, deri, karaciğer ve kalın bağırsağın katkılarını ve dışkı ile idrarın farkını öğreniyoruz.",
            },
            {
                "code": "f7-t17",
                "title": "Boşaltım sağlığı: güvenilir bilgi toplama",
                "youtube": "Npin8Ow4aQo",
                "duration": ("7:22", "PT7M22S"),
                "published": "2026-12-14",
                "outcome": "FB.7.3.9",
                "questions": 3,
                "summary": "İki farklı sağlık önerisi görünce hangisine güveniriz? Boşaltım sağlığını destekleyen alışkanlıkları, herkes için tek bir su miktarı söylenemeyeceğini, bilgi aracını seçmeyi, ikinci kaynakla doğrulamayı ve kaynaklı kayıt tutmayı öğreniyoruz.",
            },
        )},
        {"key": "isigin-kirilmasi-ve-mercekler", "title": "4. Ünite: Işığın Kırılması ve Mercekler", "videos": (
            {
                "code": "f7-t18",
                "title": "Işığın kırılması: normal ve açılar",
                "youtube": "zCCfvz0Mpfo",
                "duration": ("7:40", "PT7M40S"),
                "published": "2026-12-14",
                "outcome": "FB.7.4.1",
                "questions": 3,
                "summary": "Bardaktaki kalem neden kırık gibi görünür? Sergi sorumlusuyla ortam sınırını, gelen ve kırılan ışını, normali, gelme ve kırılma açılarını, ışının normale ne zaman yaklaşıp ne zaman uzaklaştığını ve prizmanın beyaz ışıktaki renkleri ayırabildiğini öğreniyoruz. Çizimlerdeki açılar temsilîdir.",
            },
            {
                "code": "f7-t19",
                "title": "Mercekler: türleri ve kullanım alanları",
                "youtube": "Y-bAO5cfU_U",
                "duration": ("7:57", "PT7M57S"),
                "published": "2026-12-14",
                "outcome": "FB.7.4.2, FB.7.4.3",
                "questions": 3,
                "summary": "İnce ve kalın kenarlı mercek nasıl ayırt edilir? Sergi görevlisiyle mercek türlerini, paralel ışınların mercekten sonra nereye yöneldiğini, odağı ve büyüteç, mikroskop, teleskop, kamera, gözlük gibi araçların ne işe yaradığını öğreniyoruz. Merceklerle Güneş’e asla bakılmaz.",
            },
        )},
        {"key": "maddenin-dogasina-yolculuk", "title": "5. Ünite: Maddenin Doğasına Yolculuk", "videos": (
            {
                "code": "f7-t20",
                "title": "Atomun yapısı: parçacıklar ve modeller",
                "youtube": "ku_zCdoWxy4",
                "duration": ("7:56", "PT7M56S"),
                "published": "2026-12-14",
                "outcome": "FB.7.5.1, FB.7.5.2",
                "questions": 3,
                "summary": "Yarım kalan bir atom maketini nasıl tamamlarız? Atomun çekirdeğini, proton, nötron ve elektronu, proton sayısının element kimliğini belirlediğini, kütle ve yük dengesini ve atom modellerinin kanıtlarla zamanla nasıl değiştiğini öğreniyoruz. Modeller atomun gerçek boyutlarını gösteren fotoğraflar değildir.",
            },
            {
                "code": "f7-t21",
                "title": "Element ve bileşik: molekül modelleri",
                "youtube": "lWeUk5kSrXg",
                "duration": ("9:07", "PT9M7S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.3, FB.7.5.4",
                "questions": 3,
                "summary": "Bir madde modeli neyi anlatır? Atom türünü ve sayısını okumayı, element ile bileşiği ayırmayı, tek atomlu helyum ve sofra tuzu gibi örnekleri ve her saf maddenin moleküllerden oluşmadığını öğreniyoruz; su modellerini kâğıt dairelerle kuruyoruz.",
            },
            {
                "code": "f7-t22",
                "title": "Periyodik tablo: semboller, gruplar ve periyotlar",
                "youtube": "84Tqk94uxlY",
                "duration": ("8:44", "PT8M44S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.5, FB.7.5.6",
                "questions": 3,
                "summary": "Aynı elementin farklı dillerdeki adlarını ortak bir işaretle nasıl anlatırız? Element sembollerini, proton sayısını, katman dağılımını, elektron alışverişiyle oluşan iyonları, periyot ve grubu ve helyumun özel konumunu öğreniyoruz.",
            },
            {
                "code": "f7-t23",
                "title": "Bileşik formülleri: adlar ve gösterimler",
                "youtube": "0R-Re-cr30s",
                "duration": ("8:45", "PT8M45S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.7",
                "questions": 3,
                "summary": "Karışmış formül kartlarını adlarıyla nasıl eşleştiririz? Element sembollerini ve alt indisi okumayı, yaygın on bileşiğin adını ve formülünü, element moleküllerinin de formülle gösterildiğini ve sodyum klorürün bir oranı anlattığını öğreniyoruz.",
            },
            {
                "code": "f7-t24",
                "title": "Homojen ve heterojen karışımlar",
                "youtube": "Ryvu4RRG47g",
                "duration": ("8:47", "PT8M47S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.8",
                "questions": 3,
                "summary": "Bir bardaktaki madde saf mı, karışım mı? Mutfak gözlemcisiyle saf madde ile karışımı, bölgelere bakarak homojen ve heterojen karışımı, çözelti, çözücü ve çözünen kavramlarını ve çözünen maddenin yok olmadığını öğreniyoruz.",
            },
            {
                "code": "f7-t25",
                "title": "Çözünme hızı: etkenler ve hipotez",
                "youtube": "CnBVITWsONc",
                "duration": ("8:33", "PT8M33S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.9",
                "questions": 3,
                "summary": "Bir kaşık şeker suda ne kadar sürede çözünür? Deney günlükçüsüyle temas yüzeyinin, karıştırmanın ve su sıcaklığının çözünme süresine etkisini, sınanabilir hipotez kurmayı, değişkenleri belirlemeyi ve süre ölçerek tabloyu yorumlamayı öğreniyoruz. Çözünme hızı ile çözünürlük aynı şey değildir.",
            },
            {
                "code": "f7-t26",
                "title": "Karışımları ayırma: deney ve veri analizi",
                "youtube": "edmywQ4KPeA",
                "duration": ("8:39", "PT8M39S"),
                "published": "2026-12-15",
                "outcome": "FB.7.5.10",
                "questions": 5,
                "summary": "Tuzlu sudan hangi ürünü nasıl ayırırız? Veri yazmanıyla hedef ürüne göre eleme, mıknatıs, süzme, buharlaştırma, damıtma ve katmanla ayırma yöntemlerini, deney planı kurmayı ve ölçümleri yorumlamayı öğreniyoruz. Buharlaştırmada katı kalır, damıtmada soğutulan buhar sıvı olarak toplanır.",
            },
        )},
        {"key": "elektriklenme", "title": "6. Ünite: Elektriklenme", "videos": (
            {
                "code": "f7-t27",
                "title": "Elektriklenme ve yükler: kanıt ve yük durumu",
                "youtube": "q4eZEU3AQUI",
                "duration": ("8:53", "PT8M53S"),
                "published": "2026-12-15",
                "outcome": "FB.7.6.1, FB.7.6.3",
                "questions": 3,
                "summary": "Beresini çıkaran birinin saç telleri neden birbirinden uzaklaşır? Sergi sorumlusuyla olayı araştırmayı, uygun kaynak seçip bilgiyi doğrulamayı, proton, elektron ve nötronun yükünü, nötr, pozitif ve negatif cisimleri, itme ve çekmeyi ve elektroskobu öğreniyoruz. Tek bir belirti yük türünü her zaman göstermez.",
            },
            {
                "code": "f7-t28",
                "title": "Elektriklenme deneyleri: temaslı ve temassız",
                "youtube": "2IhHL20B_bs",
                "duration": ("8:18", "PT8M18S"),
                "published": "2026-12-15",
                "outcome": "FB.7.6.2",
                "questions": 3,
                "summary": "Tarak kâğıt parçalarını neden çeker? Deney gözlemcisiyle aynı ve zıt yüklerin itme ve çekmesini, sürtünme ve dokunmayla temaslı elektriklenmeyi, etki ile elektriklenmeyi ve güvenli, adil bir deney kurmayı öğreniyoruz.",
            },
        )},
        {"key": "surdurulebilir-yasam-ve-enerji", "title": "7. Ünite: Sürdürülebilir Yaşam ve Enerji", "videos": (
            {
                "code": "f7-t29",
                "title": "Besin ağı ve enerji: zincir, ağ ve birikim",
                "youtube": "6Bhhq7MHI5Y",
                "duration": ("8:33", "PT8M33S"),
                "published": "2026-12-15",
                "outcome": "FB.7.7.1",
                "questions": 5,
                "summary": "Bir çayırdaki canlılar birbirine nasıl bağlıdır? Doğa gözlemcisiyle üretici, tüketici ve ayrıştırıcı rollerini, okların kaynaktan tüketiciye yönünü, besin zincirini ve besin ağını, üst basamaklara aktarılan enerjinin azalmasını ve bazı maddelerin biyolojik birikimini öğreniyoruz.",
            },
            {
                "code": "f7-t30",
                "title": "Su tasarrufu: kanıta dayalı araştırma",
                "youtube": "nTEuYekiiiQ",
                "duration": ("8:52", "PT8M52S"),
                "published": "2026-12-15",
                "outcome": "FB.7.7.2",
                "questions": 5,
                "summary": "Açık bırakılan bir lavabo hakkında söylenen söz doğru mu? Su nöbetçisiyle tatlı su kaynaklarının sınırlı olduğunu, atık suyun uygun yönetilmesini, doğrudan ve dolaylı kullanımı kapsayan su ayak izini, ölçülebilir bir soru ve güvenli gözlem planı kurmayı ve eşit koşullu karşılaştırmayı öğreniyoruz.",
            },
        )},
    )},
    {"key": "7-sinif-matematik", "title": "7. Sınıf Matematik", "units": (
        {"key": "sayilar-ve-nicelikler", "title": "1. Ünite: Sayılar ve Nicelikler", "videos": (
            {
                "code": "m7-t01",
                "title": "Tam sayılar, rasyonel sayılar ve mutlak değer",
                "youtube": "3P5gWs2doa8",
                "duration": ("10:08", "PT10M8S"),
                "published": "2026-12-22",
                "questions": 5,
                "worksheet": True,
                "summary": "Asansör yarışıyla konum ve uzaklığı ayırıyor, negatif kesirleri sayı doğrusunda gösteriyor ve üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t02",
                "title": "Devirli ondalık gösterim ve kesre çevirme",
                "youtube": "6d6NQrsbsFY",
                "duration": ("11:00", "PT11M"),
                "published": "2026-12-23",
                "questions": 5,
                "worksheet": True,
                "summary": "Bir litre suyu üç bardağa paylaştırıp kalanların neden tekrar ettiğini keşfediyor, devirli ondalık gösterimleri kesre çeviriyor ve üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t03",
                "title": "Rasyonel sayıları karşılaştırma ve sıralama",
                "youtube": "8lLaKLjb_8I",
                "duration": ("11:38", "PT11M38S"),
                "published": "2026-12-23",
                "questions": 6,
                "worksheet": True,
                "summary": "0,66 litre ile 2/3 litreyi karşılaştırıyor, negatif sayıları sayı doğrusunda sıralıyor ve üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t04",
                "title": "Tam sayılarla toplama ve çıkarma problemleri",
                "youtube": "XPqAXNawC74",
                "duration": ("10:51", "PT10M51S"),
                "published": "2026-12-23",
                "questions": 5,
                "worksheet": True,
                "summary": "Sayı doğrusunda ceza silinince puanın neden arttığını gösteriyor, sıcaklık, skor ve borçla ilgili üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t05",
                "title": "Tam sayılarla çarpma, bölme ve üslü ifadeler",
                "youtube": "XXYYgxrqg1g",
                "duration": ("11:31", "PT11M31S"),
                "published": "2026-12-24",
                "questions": 5,
                "worksheet": True,
                "summary": "İki negatif sayının çarpımının neden pozitif olduğunu bir oyunla keşfediyoruz. Bölme ve üslü ifadeleri çalışıp üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t06",
                "title": "Rasyonel sayılarla işlemler",
                "youtube": "gIHUKb-gX6I",
                "duration": ("13:07", "PT13M7S"),
                "published": "2026-12-24",
                "questions": 5,
                "worksheet": True,
                "summary": "Sütü küçük ölçeklerle ölçerek kesirle bölmenin mantığını keşfediyoruz. Rasyonel sayılarla dört işlemi ve işlem önceliğini üç çözümlü yazılı sorusuyla pekiştiriyoruz.",
            },
        )},
        {"key": "geometrik-nicelikler-1", "title": "4. Ünite: Geometrik Nicelikler (1)", "videos": (
            {
                "code": "m7-t07",
                "title": "Küp yapılarının farklı yönlerden görünüşleri",
                "youtube": "1Jyq4_XL6hY",
                "duration": ("11:50", "PT11M50S"),
                "published": "2026-12-25",
                "outcome": "MAT.7.4.1",
                "questions": 4,
                "worksheet": True,
                "summary": "Üç küp üstten nasıl iki kare görünür? Eş küplerin ön, üst ve yan görünüşlerini adım adım çiziyor, gizli küpleri buluyor ve üç yazılı sorusu çözüyoruz.",
            },
            {
                "code": "m7-t08",
                "title": "Görünüşlerden küp yapıları oluşturma",
                "youtube": "uYKSWFV-mGM",
                "duration": ("10:36", "PT10M36S"),
                "published": "2026-12-25",
                "outcome": "MAT.7.4.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Aynı üç çizime hem 13 hem 15 küp nasıl uyar? Üst, ön ve yan görünüşlerden yapıyı kuruyor, en az kaç küp gerektiğini buluyor ve üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t09",
                "title": "Dikdörtgenler prizmasının açınımı ve yüzey alanı",
                "youtube": "AY-kFA7IQAY",
                "duration": ("11:57", "PT11M57S"),
                "published": "2026-12-25",
                "outcome": "MAT.7.4.2",
                "questions": 3,
                "worksheet": True,
                "summary": "İki farklı açınımla aynı kutuyu kaplamak için neden eşit miktarda kâğıt gerekir? Yüzleri katlayarak karşılıklı çiftleri buluyor, prizmanın ve küpün yüzey alanını hesaplıyor, üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t10",
                "title": "Eş küplerle hacim ölçme ve karşılaştırma",
                "youtube": "5I4-vwOqEpo",
                "duration": ("12:21", "PT12M21S"),
                "published": "2026-12-25",
                "outcome": "MAT.7.4.3",
                "questions": 3,
                "worksheet": True,
                "summary": "Üstten görünen 40 kare kutunun tamamını anlatır mı? Eş küplerle katmanları sayıyor, ölçü birimi değişince küp sayısının neden değiştiğini gösteriyor ve üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t11",
                "title": "Dikdörtgenler prizmasının hacmi",
                "youtube": "hz7IkGDVcOo",
                "duration": ("12:55", "PT12M55S"),
                "published": "2026-12-26",
                "outcome": "MAT.7.4.4",
                "questions": 3,
                "worksheet": True,
                "summary": "Kutuyu yan yatırınca hacmi değişir mi? Birim küpleri farklı yönlerden sayarak taban alanı ile dik yüksekliği neden çarptığımızı buluyor, üç yazılı sorusunu adım adım çözüyoruz.",
            },
            {
                "code": "m7-t12",
                "title": "Hacim ve sıvı ölçme birimleri",
                "youtube": "q22IdRor2m8",
                "duration": ("9:25", "PT9M25S"),
                "published": "2026-12-28",
                "outcome": "MAT.7.4.5",
                "questions": 3,
                "worksheet": True,
                "summary": "Hacim ve sıvı ölçme birimlerini karşılaştırıyor, litre, desilitre, santilitre, mililitre ve santimetreküp dönüşümleriyle günlük problemleri çözüyoruz.",
            },
            {
                "code": "m7-t13",
                "title": "Kaplama ve yüzey alanı problemleri",
                "youtube": "2KMgeUXMgoc",
                "duration": ("7:08", "PT7M8S"),
                "published": "2026-12-28",
                "outcome": "MAT.7.4.6",
                "questions": 3,
                "worksheet": True,
                "summary": "Kapaksız bir kutuyu açarak her yüzün alanını buluyoruz. 200 cm² kâğıdın yetip yetmeyeceğini hesaplıyor, aynı kutuya kapak eklediğimizde sonucun neden değiştiğini inceliyoruz.",
            },
            {
                "code": "m7-t14",
                "title": "Hacim ve dolum problemleri",
                "youtube": "FN1T7MqoO_M",
                "duration": ("6:08", "PT6M8S"),
                "published": "2026-12-18",
                "outcome": "MAT.7.4.6",
                "questions": 3,
                "worksheet": True,
                "summary": "Kapların iç ölçülerinden kapasiteyi, su seviyesinden dolu ve boş hacmi hesaplıyor, koli yerleşimi ve depo boyutlandırma problemlerini çözüyoruz.",
            },
        )},
        {"key": "istatistiksel-arastirma-sureci", "title": "6. Ünite: İstatistiksel Araştırma Süreci", "videos": (
            {
                "code": "m7-t15",
                "title": "Sürekli veri ve veri toplama planı",
                "youtube": "RIGbNO4JMbw",
                "duration": ("6:51", "PT6M51S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.6.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Kategorik, kesikli ve sürekli veriyi ayırıyor, araştırma sorusu oluşturuyor, örneklem seçimi ve ölçüm planını denetliyor, yuvarlama ve açıklık problemlerini çözüyoruz.",
            },
            {
                "code": "m7-t16",
                "title": "Nokta ve çizgi grafikleri, ortalama, ortanca ve tepe değer",
                "youtube": "K_d3C-AeOjQ",
                "duration": ("6:17", "PT6M17S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.6.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Nokta grafiğinde sıklığı okuyor, çizgi grafiğinde ölçüm ve tahmini ayırıyor, aritmetik ortalama, ortanca ve tepe değeri hesaplıyoruz.",
            },
            {
                "code": "m7-t17",
                "title": "Açıklık ve ortalama mutlak sapma",
                "youtube": "1Sy4lwQ7M_0",
                "duration": ("6:35", "PT6M35S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.6.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Açıklığı hesaplıyor, hazır ortalama mutlak sapma değerlerini yorumluyor, eksik veya silinen ölçümlerin karşılaştırmayı nasıl etkilediğini inceliyoruz.",
            },
            {
                "code": "m7-t18",
                "title": "Verilerde hata ve yanlılık",
                "youtube": "RGYi7d4RUXs",
                "duration": ("6:26", "PT6M26S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.6.2",
                "questions": 3,
                "worksheet": True,
                "summary": "Grafik eksenlerini, çoğunluk iddialarını ve örneklem seçimini sorguluyor, karşı örneklerle yanıltıcı yorumları düzeltiyoruz.",
            },
        )},
        {"key": "donusum", "title": "3. Ünite: Dönüşüm", "videos": (
            {
                "code": "m7-t19",
                "title": "Doğruya göre yansıma ve simetri",
                "youtube": "eOPFh3H75Do",
                "duration": ("6:14", "PT6M14S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.3.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Noktaları ve üçgeni doğruya göre yansıtıyor, simetri doğrusu ile dik ve eşit uzaklık ilişkisini gönye ve cetvelle inceliyoruz.",
            },
            {
                "code": "m7-t20",
                "title": "Pergelle orta dikme inşası",
                "youtube": "fN_3OCtE1c8",
                "duration": ("5:56", "PT5M56S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.3.2",
                "questions": 3,
                "worksheet": True,
                "summary": "Eş uzaklığı, pergel açıklığını ve iki çemberin ortak noktalarını kullanarak orta dikmeyi inşa ediyoruz.",
            },
            {
                "code": "m7-t21",
                "title": "Pergelle açıortay inşası",
                "youtube": "dp_owDlttCk",
                "duration": ("5:49", "PT5M49S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.3.2",
                "questions": 3,
                "worksheet": True,
                "summary": "Bir açının iki eş parçasını pergel ve ölçüsüz cetvelle oluşturuyor, açıortayın doğruluğunu gerekçelendiriyoruz.",
            },
        )},
        {"key": "geometrik-sekiller", "title": "5. Ünite: Geometrik Şekiller", "videos": (
            {
                "code": "m7-t22",
                "title": "Kenarortay, açıortay ve yükseklik",
                "youtube": "xiqiCRiWSjM",
                "duration": ("5:55", "PT5M55S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.5.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Üçgenin yardımcı elemanlarını tanıyor, ağırlık merkezini ve ikizkenar üçgendeki ilişkileri inceliyoruz.",
            },
            {
                "code": "m7-t23",
                "title": "Pergelle kenarortay inşası",
                "youtube": "Dm72ItzfMvQ",
                "duration": ("5:50", "PT5M50S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.5.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Karşı kenarın orta noktasını pergelle buluyor, köşeyi orta noktaya bağlayarak kenarortay çiziyoruz.",
            },
        )},
        {"key": "sayilar-ve-nicelikler-2", "title": "1. Ünite: Sayılar ve Nicelikler (2)", "videos": (
            {
                "code": "m7-t24",
                "title": "Oran ve karşılaştırma",
                "youtube": "9GaKw0so4_k",
                "duration": ("5:08", "PT5M8S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.1.5",
                "questions": 3,
                "worksheet": True,
                "summary": "Toplamsal ve çarpımsal karşılaştırmaları, birimli ve birimsiz oranları, parça-bütün ilişkisini örneklerle inceliyoruz.",
            },
            {
                "code": "m7-t25",
                "title": "Denk oran ve birim oran",
                "youtube": "p0K-FsZLUok",
                "duration": ("5:21", "PT5M21S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.1.5",
                "questions": 3,
                "worksheet": True,
                "summary": "Denk oranları ölçekleme, tablo, çift sayı doğrusu ve oran ışınıyla gösteriyor, birim fiyatları karşılaştırıyoruz.",
            },
            {
                "code": "m7-t26",
                "title": "Doğru ve ters orantı",
                "youtube": "NIs4fnskEQk",
                "duration": ("4:55", "PT4M55S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.1.6",
                "questions": 3,
                "worksheet": True,
                "summary": "Doğru orantıda sabit bölümü, ters orantıda sabit çarpımı kontrol ederek orantılı durumları ayırt ediyoruz.",
            },
            {
                "code": "m7-t27",
                "title": "Doğru orantı problemleri",
                "youtube": "_7Bk4SxEctY",
                "duration": ("4:57", "PT4M57S"),
                "published": "2026-12-19",
                "outcome": "MAT.7.1.7",
                "questions": 3,
                "worksheet": True,
                "summary": "Birim fiyat ve ölçekleme stratejileriyle doğru orantı problemlerini çözüyor, tablo ve grafikle sonuçları kontrol ediyoruz.",
            },
            {
                "code": "m7-t28",
                "title": "Yüzdeler",
                "youtube": "qFgjypM4u2g",
                "duration": ("4:17", "PT4M17S"),
                "published": "2026-12-21",
                "outcome": "MAT.7.1.7",
                "questions": 3,
                "worksheet": True,
                "summary": "Yüzdeyi tahmin ediyor, indirim ve zamları hesaplıyor, yüzdesi verilen bütünü buluyor ve yüzde değişimini başlangıç miktarına göre yorumluyoruz.",
            },
        )},
        {"key": "veriden-olasiliga", "title": "7. Ünite: Veriden Olasılığa", "videos": (
            {
                "code": "m7-t29",
                "title": "Olasılık ve tümleyen",
                "youtube": "ehGFhxZTMhw",
                "duration": ("4:31", "PT4M31S"),
                "published": "2026-12-21",
                "outcome": "MAT.7.7.1",
                "questions": 3,
                "worksheet": True,
                "summary": "Örnek uzayı, eşit olasılıklı olayları ve tümleyeni kartlarla keşfediyor, deneysel ve teorik olasılığı karşılaştırıyoruz.",
            },
            {
                "code": "m7-t30",
                "title": "Eşit olasılık",
                "youtube": "7IwpIDYXIqM",
                "duration": ("4:36", "PT4M36S"),
                "published": "2026-12-21",
                "outcome": "MAT.7.7.2",
                "questions": 3,
                "worksheet": True,
                "summary": "Çark, zar, renkli toplar ve kartlarla eşit olasılığı hesaplıyor, ortak çıktıları belirleyip ayrık olan ve olmayan olayları karşılaştırıyoruz.",
            },
            {
                "code": "m7-t31",
                "title": "Ayrık ve ayrık olmayan olaylar",
                "youtube": "NJcXkpOOXKk",
                "duration": ("4:40", "PT4M40S"),
                "published": "2026-12-21",
                "outcome": "MAT.7.7.3",
                "questions": 3,
                "worksheet": True,
                "summary": "Biletler, zar ve sayı kartlarıyla olayların ortak çıktılarını belirliyor, ayrık olayları ve tümleyen olayları ayırt ediyoruz.",
            },
        )},
    )},
)

ACCESS_LABELS = {
    "tr": ("İçeriğe geç", "Menü", "Geç", "Ortak ekran", "Hazır", "Yanıt gizli"),
    "en": ("Skip to content", "Menu", "Skip", "Shared screen", "Ready", "Answer hidden"),
    "de": ("Zum Inhalt", "Menü", "Überspringen", "Gemeinsamer Bildschirm", "Bereit", "Antwort verborgen"),
    "es": ("Ir al contenido", "Menú", "Saltar", "Pantalla compartida", "Listo", "Respuesta oculta"),
    "fr": ("Aller au contenu", "Menu", "Passer", "Écran partagé", "Prêt", "Réponse masquée"),
    "pt": ("Ir para o conteúdo", "Menu", "Pular", "Tela compartilhada", "Pronto", "Resposta oculta"),
    "ru": ("К содержанию", "Меню", "Пропустить", "Общий экран", "Готово", "Ответ скрыт"),
    "ja": ("本文へ", "メニュー", "スキップ", "共有画面", "準備完了", "回答は非表示"),
    "ko": ("본문으로", "메뉴", "건너뛰기", "공유 화면", "준비됨", "답변 숨김"),
}


def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def href(lang: str, slug: str = "") -> str:
    prefix = "" if lang == "tr" else f"/{lang}"
    return f"{prefix}/{slug + '/' if slug else ''}"


def page_href(lang: str, slug: str) -> str:
    anchor = REDIRECT_ANCHORS.get(slug)
    return f"{href(lang)}#{anchor}" if anchor else href(lang, slug)


def locale_switch_path(target_lang: str, slug: str = "") -> str:
    # Türkçe içerik kataloğunun asıl adresi /icerik/ (menü ve uygulama oraya bağlanır); /content/ kopyası canonical ile onu gösterir.
    if slug == "content":
        return content_href(target_lang)
    if slug == UPDATES_SLUG:
        return updates_href(target_lang)
    if slug == PLAN_SLUG:
        return plan_href(target_lang)
    return href(target_lang, slug)


def updates_href(lang: str) -> str:
    """Hata düzeltmeleri ve güncellemeler sayfası: Türkçe /gelisim/, diğer diller /<dil>/changelog/ (src/home/i18n/langs.ts ile aynı)."""
    return "/gelisim/" if lang == "tr" else f"/{lang}/{UPDATES_SLUG}/"


def plan_href(lang: str) -> str:
    """Planlananlar ve çalışmalar sayfası: Türkçe /gelisim/plan/, diğer diller /<dil>/changelog/plan/."""
    return "/gelisim/plan/" if lang == "tr" else f"/{lang}/{UPDATES_SLUG}/plan/"


def format_count(value: int, lang: str) -> str:
    return f"{value:,}".replace(",", THOUSANDS_SEPARATORS.get(lang, ","))


def legal_href(lang: str, kind: str) -> str:
    if lang == "tr":
        return "/gizlilik/" if kind == "privacy" else "/kullanim-kosullari/"
    if lang == "ja" and kind == "privacy":
        return "/ja/privacy/"
    return "/privacy/" if kind == "privacy" else "/eula/"


def content_href(lang: str) -> str:
    # Ana sayfadaki contentPath ile aynı: Türkçe katalog uygulamanın da açtığı /icerik/ adresinde.
    return "/icerik/" if lang == "tr" else href(lang, "content")


_HOME_COPY: dict[str, dict[str, dict[str, str]]] = {}


def home_copy(lang: str) -> dict[str, dict[str, str]]:
    """Ana sayfa dil dosyasından nav ve footer metinlerini okur."""
    if lang not in _HOME_COPY:
        source = (HOME_I18N / f"{lang}.ts").read_text(encoding="utf-8")
        pair = re.compile(r"(\w+): '((?:[^'\\]|\\.)*)'")
        nav_line = re.search(r"^  nav: \{(.*)\},$", source, re.M)
        footer_block = re.search(r"^  footer: \{\n(.*?)^  \},$", source, re.M | re.S)
        if not nav_line or not footer_block:
            raise ValueError(f"Home copy for {lang} has no nav/footer block")
        _HOME_COPY[lang] = {
            "nav": {key: value.replace("\\'", "'") for key, value in pair.findall(nav_line.group(1))},
            "footer": {key: value.replace("\\'", "'") for key, value in pair.findall(footer_block.group(1))},
        }
    return _HOME_COPY[lang]


def load_locales() -> dict[str, dict]:
    data = json.loads((SRC / "data" / "locales.json").read_text(encoding="utf-8"))
    missing = [lang for lang in LANGS if lang not in data]
    if missing:
        raise ValueError(f"Missing locales: {missing}")
    return data


def clear_readonly_and_retry(func, path, _error) -> None:
    os.chmod(path, stat.S_IWRITE)
    func(path)


def language_menu(locales: dict[str, dict], lang: str, slug: str = "") -> str:
    links = []
    for code in LANGS:
        current = ' aria-current="true"' if code == lang else ""
        links.append(
            f'<a href="{locale_switch_path(code, slug)}" lang="{code}"{current}>'
            f'<span aria-hidden="true">{LANGUAGE_FLAGS[code]}</span>'
            f'<span>{esc(locales[code]["name"])}</span></a>'
        )
    return "".join(links)


GUIDE_LINKS = {
    "tr": ("Kılavuz", "İçeriği AliKa’ya yükleme"),
    "en": ("Guide", "Load lessons into AliKa"),
    "de": ("Anleitung", "Lerninhalte in AliKa laden"),
    "es": ("Guía", "Cargar lecciones en AliKa"),
    "fr": ("Guide", "Importer des cours dans AliKa"),
    "pt": ("Guia", "Carregar aulas no AliKa"),
    "ru": ("Помощь", "Загрузка уроков в AliKa"),
    "ja": ("使い方", "AliKa に教材を追加"),
    "ko": ("안내", "AliKa에 학습 자료 추가"),
}


def visual_guide(lang: str) -> str:
    return "/kilavuz/" if lang == "tr" else f"/kilavuz/guide.html?lang={lang}"


def lesson_help(lang: str) -> str:
    path = visual_guide(lang)
    return (
        f'<p class="guide-links">{esc(GUIDE_LINKS[lang][1])} · '
        f'<a href="{path}#kilavuz/win/kutuphane/1">Windows</a> · '
        f'<a href="{path}#kilavuz/and/kutuphane/3">Android</a></p>'
    )


def header(locales: dict[str, dict], lang: str, slug: str = "", offer: bool = True) -> str:
    c = locales[lang]
    access = ACCESS_LABELS[lang]
    words = home_copy(lang)["nav"]
    home = href(lang)
    # Ana sayfanın üst menüsüyle aynı sıra; deneme düğmesi sağda.
    current = ' aria-current="page"'
    nav_items = (
        (f"{home}#ozellikler", words["features"], ""),
        (f"{home}#videolar", words["videos"], ""),
        (content_href(lang), words["content"], current if slug == "content" else ""),
        (visual_guide(lang), GUIDE_LINKS[lang][0], ""),
        (f"{home}#plan", words["plan"], ""),
        (f"{home}#sss", words["faq"], ""),
        (updates_href(lang), UPDATES_LABEL[lang], current if slug in (UPDATES_SLUG, PLAN_SLUG) else ""),
    )
    nav = "".join(f'<a href="{link}"{attr}>{esc(label)}</a>' for link, label, attr in nav_items)
    # Telefonda sağdaki deneme düğmesi gizlenir; menüde görünür. Çocukların da açtığı sayfalarda (offer=False) hiç yoktur.
    if offer:
        nav += f'<a class="nav-offer" href="{home}#deneme">{esc(words["offer"])}</a>'
    return f"""
    <a class="skip-link" href="#main">{esc(access[0])}</a>
    <header class="site-header" data-header>
      <a class="brand" href="{href(lang)}" aria-label="AliKa home">
        <img src="/assets/brand/alika-logo.png" width="44" height="44" alt="">
        <span>AliKa</span>
      </a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav" data-menu>
        <span></span><span></span><span></span><b>{esc(access[1])}</b>
      </button>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        {nav}
      </nav>
      <div class="header-actions">
        <details class="language-picker">
          <summary aria-label="Language"><span aria-hidden="true">{LANGUAGE_FLAGS[lang]}</span><span>{esc(c["name"])}</span></summary>
          <div class="language-list">{language_menu(locales, lang, slug)}</div>
        </details>
        {f'<a class="button button-small" href="{href(lang)}#deneme">{esc(words["offer"])}</a>' if offer else ""}
      </div>
    </header>
    """


def social_links(lang: str) -> str:
    """AliKa'nın sosyal medya hesapları: satır içi SVG simge, sayfa dilinde erişilebilir ad, yeni sekme."""
    words = home_copy(lang)["footer"]
    items = "".join(
        f'<li><a href="{esc(profile["url"])}" target="_blank" rel="me noopener" aria-label="{esc(words[profile["id"]])}">'
        f'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="{esc(profile["icon"])}"/></svg></a></li>'
        for profile in SOCIAL_PROFILES
    )
    return f'<ul class="footer-social" aria-label="{esc(words["follow"])}">{items}</ul>'


def footer(locales: dict[str, dict], lang: str) -> str:
    words = home_copy(lang)["footer"]
    home = href(lang)
    guide = GUIDE_LINKS.get(lang)
    guide_link = f'<a href="{guide}">{esc(words["guides"])}</a>' if guide else ""
    school_link = f'<a href="/okullar/">{esc(words["schools"])}</a>' if words.get("schools") else ""
    howto_link = f'<a href="/{HOWTO_PATH}/">{esc(words["howto"])}</a>' if words.get("howto") else ""
    lessons_link = f'<a href="/{DERS_PATH}/">{esc(words["lessons"])}</a>' if words.get("lessons") else ""
    tokushoho_link = '<a href="/ja/tokushoho/">特定商取引法に基づく表記</a>' if lang == "ja" else ""
    about_link = {"tr": f'<a href="/{ABOUT_PATH}/">AliKa nedir?</a>', "en": f'<a href="/{ABOUT_EN_PATH}/">What is AliKa?</a>'}.get(lang, "")
    # WhatsApp Business destek hattı: yalnız tr dil dosyasında footer.whatsapp tanımlıysa (src/home/Home.tsx ile aynı adres).
    whatsapp_link = (
        f' · <a href="{WHATSAPP_URL}" target="_blank" rel="noopener">{esc(words["whatsapp"])}</a>'
        if words.get("whatsapp") else ""
    )
    whatsapp_channel_link = (
        f' · <a href="{WHATSAPP_CHANNEL_URL}" target="_blank" rel="noopener">{esc(words["whatsappChannel"])}</a>'
        if words.get("whatsappChannel") else ""
    )
    return f"""
    <footer class="site-footer">
      <div class="footer-brand">
        <img src="/assets/brand/alika-logo.png" width="52" height="52" alt="">
        <div><strong>AliKa</strong><span>{esc(words["tagline"])}</span>{social_links(lang)}</div>
      </div>
      <div class="footer-links">
        <a href="{home}#hakkimizda">{esc(words["about"])}</a>
        {about_link}
        <a href="{home}#sss">{esc(words["faq"])}</a>
        {guide_link}
        {school_link}
        {howto_link}
        {lessons_link}
        <a href="{content_href(lang)}">{esc(words["content"])}</a>
        <a href="{updates_href(lang)}">{esc(UPDATES_LABEL[lang])}</a>
        <a href="{home}#iletisim">{esc(words["support"])}</a>
        <a href="{legal_href(lang, 'privacy')}">{esc(words["privacy"])}</a>
        <a href="{legal_href(lang, 'terms')}">{esc(words["terms"])}</a>
        {tokushoho_link}
      </div>
      <p>© 2026 ErenKa Software · <a href="mailto:destek@alika.tr">destek@alika.tr</a>{whatsapp_link}{whatsapp_channel_link}</p>
    </footer>
    """


def store_market(lang: str) -> dict[str, str]:
    return STORE_MARKETS.get(lang, STORE_MARKETS["tr"])


def microsoft_store_url(lang: str, campaign_id: str | None = None) -> str:
    return f'{MICROSOFT_STORE_BASE_URL}?cid={campaign_id or store_market(lang)["cid"]}'


def play_store_url(lang: str, campaign_id: str, medium: str) -> str:
    """Play kampanyayı referrer içindeki utm_* değerlerinden okur (pazarlama planı Ek A)."""
    referrer = quote(f"utm_source=site&utm_medium={medium}&utm_campaign={campaign_id}", safe="")
    return f"{PLAY_STORE_BASE_URL}&hl={lang}&referrer={referrer}"


def document(locales: dict[str, dict], lang: str, title: str, description: str, body: str, slug: str = "", extra_body: str = "") -> str:
    # locale_switch_path, bir sayfanın her dildeki adresidir (çoğu sayfada href ile aynı; güncellemeler sayfasında Türkçe /gelisim/).
    alternates = "\n".join(
        f'<link rel="alternate" hreflang="{code}" href="{BASE_URL}{locale_switch_path(code, slug)}">'
        for code in LANGS
    ) + f'\n<link rel="alternate" hreflang="x-default" href="{BASE_URL}{locale_switch_path(X_DEFAULT_LANG, slug)}">'
    canonical = f"{BASE_URL}{locale_switch_path(lang, slug)}"
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0A1631">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <link rel="canonical" href="{canonical}">
  {alternates}
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="icon" href="/assets/brand/alika-logo.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{BRAND_NAME.get(lang, 'AliKa')}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{og_image_url(lang)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{esc(og_image_alt(lang))}">
</head>
<body{' class="content-route"' if slug == "content" else ''}>
  {header(locales, lang, slug)}
  {body}
  {footer(locales, lang)}{extra_body}
  <script src="/assets/site.js" defer></script>
</body>
</html>
"""


def format_date(iso: str, lang: str) -> str:
    year, month, day = (int(part) for part in iso.split("-"))
    if lang == "ja":
        return f"{year}年{month}月{day}日"
    if lang == "ko":
        return f"{year}년 {month}월 {day}일"
    name = MONTH_NAMES[lang][month - 1]
    if lang == "en":
        return f"{day} {name} {year}"
    if lang == "de":
        return f"{day}. {name} {year}"
    if lang in ("es", "pt"):
        return f"{day} de {name} de {year}"
    return f"{day} {name} {year}"


def updates_section(item: dict) -> str:
    """Bir kayıt, her platformda yayına çıkınca "Yayınlananlar"a geçer. O zamana kadar hata kayıtları
    (düzeltilmiş olsalar da yayındaki sürümü kullananlar yaşadığı için) "Bilinen sorunlar"da, güncelleme
    ve geliştirmeler "Yolda olanlar"da durur; ne kadar ilerlediğini aşama çubuğu gösterir."""
    if all(info["stage"] == "yayinda" for info in item["platforms"].values()):
        return "released"
    return "known" if item["kind"] == "sorun" else "coming"


def updates_track(item: dict, platform: str, info: dict, ui: dict) -> str:
    stage = info["stage"]
    section = UPDATES_SECTION_OF_STAGE[stage]
    version = f'<span class="upd-version">{esc(ui["version"])} {esc(info["version"])}</span>' if info.get("version") else ""
    head = (
        f'<p class="upd-track-head"><strong>{esc(ui["platforms"][platform])}</strong>'
        f'<span class="upd-badge upd-badge-{section}">{esc(ui["stages"][stage])}</span>{version}</p>'
    )
    if stage in UPDATES_DATA["side_stages"]:
        return f'<div class="upd-track">{head}</div>'
    # Hata kayıtları bildirimden başlar; güncelleme kayıtları mağazaya gönderimden.
    stages = UPDATES_DATA["stages"] if item["kind"] != "guncelleme" else UPDATES_DATA["stages"][4:]
    current = stages.index(stage)
    steps = ""
    for index, name in enumerate(stages):
        state = "is-done" if index < current else "is-current" if index == current else "is-next"
        aria = ' aria-current="step"' if index == current else ""
        steps += f'<li class="{state}"{aria}><span>{esc(ui["stages"][name])}</span></li>'
    return f'<div class="upd-track">{head}<ol class="upd-steps">{steps}</ol></div>'


def updates_item(item: dict, lang: str, ui: dict) -> str:
    text = item["text"][lang]
    section = updates_section(item)
    platforms = "".join(f'<span class="upd-platform">{esc(ui["platforms"][name])}</span>' for name in item["platforms"])
    tracks = "".join(updates_track(item, name, info, ui) for name, info in item["platforms"].items())
    body = f'<p class="upd-summary">{esc(text["summary"])}</p>' if text.get("summary") else ""
    if text.get("points"):
        body += '<ul class="upd-points">' + "".join(f"<li>{esc(point)}</li>" for point in text["points"]) + "</ul>"
    meanwhile = ""
    if text.get("meanwhile") and section != "released":
        meanwhile = f'<aside class="upd-meanwhile"><strong>{esc(ui["meanwhile"])}</strong><p>{esc(text["meanwhile"])}</p></aside>'
    history = "".join(
        f'<li><time datetime="{event["date"]}">{esc(format_date(event["date"], lang))}</time>'
        f' · {esc(ui["platforms"][event["platform"]])} · {esc(ui["stages"][event["stage"]])}</li>'
        for event in item["history"]
    )
    votes = ""
    if item.get("votes"):
        votes = f"""
          <div class="upd-votes" data-votes>
            <p class="upd-votes-label">{esc(ui["votes_label"])}</p>
            <div class="upd-vote-row">
              <button type="button" class="upd-vote" data-vote="var" aria-pressed="false">{esc(ui["vote_var"])} <b data-count="var" aria-live="polite"></b></button>
              <button type="button" class="upd-vote" data-vote="duzeldi" aria-pressed="false">{esc(ui["vote_duzeldi"])} <b data-count="duzeldi" aria-live="polite"></b></button>
            </div>
            <p class="upd-note">{esc(ui["vote_note"])}</p>
          </div>"""
    return f"""
        <article class="upd-item" id="{item['id']}" data-item="{item['id']}">
          <p class="upd-meta"><span class="upd-kind upd-kind-{item['kind']}">{esc(ui["kinds"][item["kind"]])}</span>{platforms}</p>
          <h3>{esc(text["title"])}</h3>
          {tracks}
          {body}
          {meanwhile}
          <details class="upd-history"><summary>{esc(ui["history"])}</summary><ol>{history}</ol></details>{votes}
          <section class="upd-comments" data-comments aria-label="{esc(ui["comments"])}">
            <h4>{esc(ui["comments"])}</h4>
            <div class="upd-comment-list" data-comment-list></div>
            <button type="button" class="upd-write" data-write>{esc(ui["write"])}</button>
            <div data-form-slot></div>
          </section>
        </article>"""


def gelisim_tabs(lang: str, active: str) -> str:
    """İki sayfayı (düzeltmeler ve güncellemeler / planlananlar) birbirine bağlayan sekme çubuğu."""
    labels = PLAN_DATA["ui"][lang]["tabs"]
    tabs = ""
    for key, target in (("updates", updates_href(lang)), ("plan", plan_href(lang))):
        aria = ' aria-current="page"' if key == active else ""
        tabs += f'<a class="gel-tab{" is-active" if key == active else ""}" href="{target}"{aria}>{esc(labels[key])}</a>'
    return f'<nav class="gel-tabs" aria-label="{esc(labels["label"])}">{tabs}</nav>'


def release_date(item: dict) -> str:
    dates = [event["date"] for event in item["history"] if event["stage"] == "yayinda"]
    return max(dates) if dates else max(event["date"] for event in item["history"])


def updates_fold(item: dict, lang: str, ui: dict) -> str:
    """Yayınlanmış kayıt: tek satırlık özet; açılınca kartın tamamı (yorumlar dahil) görünür."""
    versions = " · ".join(
        f'{ui["platforms"][name]} {info["version"]}' if info.get("version") else ui["platforms"][name]
        for name, info in item["platforms"].items()
        # Başlık zaten sürümü söylüyorsa ("Android 0.3.19") yanına yeniden yazılmaz.
        if not (info.get("version") and info["version"] in item["text"][lang]["title"])
    )
    date = release_date(item)
    meta = f"{esc(versions)} · " if versions else ""
    return f"""
        <details class="upd-fold">
          <summary><span class="upd-fold-title">{esc(item["text"][lang]["title"])}</span><span class="upd-fold-meta"><span class="upd-kind upd-kind-{item['kind']}">{esc(ui["kinds"][item["kind"]])}</span> {meta}<time datetime="{date}">{esc(format_date(date, lang))}</time></span></summary>{updates_item(item, lang, ui)}
        </details>"""


def updates_body(lang: str) -> str:
    ui = UPDATES_DATA["ui"][lang]
    plan_ui = PLAN_DATA["ui"][lang]
    sections = ""
    for key in ("known", "coming", "released"):
        items = [item for item in UPDATES_DATA["items"] if updates_section(item) == key]
        heading, lead = ui["sections"][key]
        if key == "released":
            # Kayıt sayısı arttıkça sayfa uzamasın: yayınlananlar en yeniden eskiye katlanmış satırlar.
            items.sort(key=release_date, reverse=True)
            content = "".join(updates_fold(item, lang, ui) for item in items[:UPDATES_RELEASED_VISIBLE])
            older = items[UPDATES_RELEASED_VISIBLE:]
            if older:
                content += (
                    f'<details class="upd-older"><summary>{esc(plan_ui["older"])} ({len(older)})</summary>'
                    + "".join(updates_fold(item, lang, ui) for item in older)
                    + "</details>"
                )
        else:
            content = "".join(updates_item(item, lang, ui) for item in items)
        content = content or f'<p class="upd-empty">{esc(ui["empty"])}</p>'
        sections += f"""
      <section class="upd-section upd-section-{key}" id="{key}">
        <h2>{esc(heading)}</h2>
        <p class="upd-lead">{esc(lead)}</p>{content}
      </section>"""
    jump = " ".join(
        f'<a href="#{key}">{esc(ui["sections"][key][0])} ({sum(1 for item in UPDATES_DATA["items"] if updates_section(item) == key)})</a>'
        for key in ("known", "coming", "released")
    )
    privacy = f'{legal_href(lang, "privacy")}#gelisim-sayfasi'
    return f"""
    <main id="main" class="guide-main upd-main">
      {gelisim_tabs(lang, "updates")}
      <header class="guide-index-hero">
        <p class="eyebrow">{esc(ui["eyebrow"])}</p>
        <h1>{esc(ui["h1"])}</h1>
        <p>{esc(ui["lede"])}</p>
        <p class="guide-links"><a href="{visual_guide(lang)}">{esc(GUIDE_LINKS[lang][0])} · Windows 1.2.11 / Android 0.3.10</a></p>
      </header>
      <p class="upd-updated">{esc(ui["updated"])}: <time datetime="{UPDATES_DATA['updated']}">{esc(format_date(UPDATES_DATA['updated'], lang))}</time></p>
      <p class="upd-jump">{jump}</p>{sections}
      <aside class="guide-disclosure upd-report"><p>{ui["report"]}</p><p>{esc(ui["privacy"])} <a href="{privacy}">{esc(ui["privacy_link"])}</a></p></aside>
    </main>
    """


PLAN_SECTION_OF_STEP = {"planlandi": "planned", "hazirlik": "active", "yapimda": "active", "denemede": "active", "yayinda": "done"}


def plan_sample(sample: dict, lang: str, ui: dict) -> str:
    """Örnek: sitede barındırılan oynatıcı sayfası (public/ornek/...), sayfa içinde ve tam sayfa açılabilir.
    Çerçeve tembel yüklenir; oynatıcı kendiliğinden başlamaz (t=0)."""
    caption = sample["caption"][lang]
    return f"""
          <figure class="plan-sample">
            <iframe src="{sample['src']}" title="{esc(sample["title"][lang])}" loading="lazy"></iframe>
            <figcaption><strong>{esc(ui["sample"])}:</strong> {esc(caption)} <a href="{sample['src']}" target="_blank" rel="noopener">{esc(ui["open_full"])}</a></figcaption>
          </figure>"""


def plan_item(item: dict, lang: str, ui: dict) -> str:
    text = item["text"][lang]
    step = item["step"]
    current = PLAN_DATA["steps"].index(step)
    steps = ""
    for index, name in enumerate(PLAN_DATA["steps"]):
        state = "is-done" if index < current else "is-current" if index == current else "is-next"
        aria = ' aria-current="step"' if index == current else ""
        steps += f'<li class="{state}"{aria}><span>{esc(ui["steps"][name])}</span></li>'
    body = f'<p class="upd-summary">{esc(text["summary"])}</p>'
    for key in ("now", "next"):
        if text.get(key):
            body += f'<h4 class="plan-sub">{esc(ui[key])}</h4><ul class="upd-points">' + "".join(f"<li>{esc(point)}</li>" for point in text[key]) + "</ul>"
    sample = plan_sample(item["sample"], lang, ui) if item.get("sample") else ""
    links = ""
    if text.get("links"):
        links = '<p class="plan-links">' + " ".join(f'<a href="{esc(target)}">{esc(label)}</a>' for label, target in text["links"]) + "</p>"
    section = PLAN_SECTION_OF_STEP[step]
    return f"""
        <article class="upd-item plan-item" id="{item['id']}">
          <p class="upd-meta"><span class="upd-kind plan-area-{item['area']}">{esc(ui["areas"][item["area"]])}</span><span class="upd-badge upd-badge-{ {"active": "coming", "planned": "planned", "done": "released"}[section] }">{esc(ui["steps"][step])}</span></p>
          <h3>{esc(text["title"])}</h3>
          <div class="upd-track"><ol class="upd-steps">{steps}</ol></div>
          {body}{sample}{links}
        </article>"""


def plan_body(lang: str) -> str:
    ui = PLAN_DATA["ui"][lang]
    sections = ""
    for key in ("active", "planned", "done"):
        items = [item for item in PLAN_DATA["items"] if PLAN_SECTION_OF_STEP[item["step"]] == key]
        if not items and key != "active":
            continue
        heading, lead = ui["sections"][key]
        content = "".join(plan_item(item, lang, ui) for item in items) or f'<p class="upd-empty">{esc(UPDATES_DATA["ui"][lang]["empty"])}</p>'
        sections += f"""
      <section class="upd-section plan-section-{key}" id="{key}">
        <h2>{esc(heading)}</h2>
        <p class="upd-lead">{esc(lead)}</p>{content}
      </section>"""
    return f"""
    <main id="main" class="guide-main upd-main plan-main">
      {gelisim_tabs(lang, "plan")}
      <header class="guide-index-hero">
        <p class="eyebrow">{esc(ui["eyebrow"])}</p>
        <h1>{esc(ui["h1"])}</h1>
        <p>{esc(ui["lede"])}</p>
      </header>
      <p class="upd-updated">{esc(UPDATES_DATA["ui"][lang]["updated"])}: <time datetime="{PLAN_DATA['updated']}">{esc(format_date(PLAN_DATA['updated'], lang))}</time></p>{sections}
      <aside class="guide-disclosure upd-report"><p>{esc(ui["note"])}</p></aside>
    </main>
    """


def updates_scripts(lang: str) -> str:
    """Yorum ve oy betiğinin ayarı: sayfa dili, arayüz metinleri ve herkese açık Firebase web yapılandırması."""
    config = {
        "lang": lang,
        "ui": UPDATES_DATA["ui"][lang],
        "firebase": UPDATES_DATA["firebase"],
        "privacyHref": f'{legal_href(lang, "privacy")}#gelisim-sayfasi',
    }
    data = json.dumps(config, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f"""
  <script type="application/json" id="gelisim-config">{data}</script>
  <script type="module" src="/assets/gelisim.js"></script>"""




def guide_document(locales: dict[str, dict], title: str, description: str, canonical: str, body: str, lang: str = "tr", schema_type: str = "Article", updated: tuple[str, str] = GUIDE_UPDATED, offer: bool = True, extra_schemas: tuple[str, ...] = (), short_brand: bool = False) -> str:
    # Uzun rehber başlıkları arama sonucunda kesilmesin diye marka eki kısalır.
    suffix = "AliKa" if short_brand or lang != "tr" else BRAND_NAME["tr"]
    article_schema = {
        "@context": "https://schema.org",
        "@type": schema_type,
        "headline": title,
        "description": description,
        "mainEntityOfPage": canonical,
        "inLanguage": {"en": "en-GB", "ja": "ja-JP"}.get(lang, "tr-TR"),
        "author": {"@type": "Organization", "name": "ErenKa Software"},
        "publisher": {"@type": "Organization", "name": "ErenKa Software"},
        "dateModified": updated[0],
    }
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0A1631">
  <title>{esc(title)} — {suffix}</title>
  <meta name="description" content="{esc(description)}">
  <link rel="canonical" href="{canonical}">
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="icon" href="/assets/brand/alika-logo.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{ {'en': 'en_GB', 'ja': 'ja_JP'}.get(lang, 'tr_TR') }">
  <meta property="og:site_name" content="{BRAND_NAME["tr" if lang == "tr" else "en"]}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{og_image_url(lang)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{esc(og_image_alt(lang))}">
  <script type="application/ld+json">{json.dumps(article_schema, ensure_ascii=False, separators=(",", ":"))}</script>{"".join(f"{chr(10)}  {schema}" for schema in extra_schemas)}
</head>
<body>
  {header(locales, lang, offer=offer)}
  {body}
  {footer(locales, lang)}
  <script src="/assets/site.js" defer></script>
</body>
</html>
"""


def breadcrumb_schema(*crumbs: tuple[str, str]) -> str:
    """Sayfa yolu (BreadcrumbList): (ad, adres) çiftleri, kökten bu sayfaya."""
    schema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [{"@type": "ListItem", "position": n, "name": name, "item": url} for n, (name, url) in enumerate(crumbs, 1)],
    }
    return f'<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False, separators=(",", ":"))}</script>'


def guide_index_body() -> str:
    cards = "".join(
        f'<article class="article-card"><p class="eyebrow">AliKa rehberi</p><h2>{esc(guide["title"])}</h2>'
        f'<p>{esc(guide["description"])}</p><a class="text-link" href="/{GUIDE_BASE}/{guide["slug"]}/">Rehberi okuyun →</a></article>'
        for guide in PUBLISHED_GUIDES
    )
    return f"""
    <main id="main" class="guide-main">
      <header class="guide-index-hero">
        <p class="eyebrow">Windows ve Android · Dijital ebeveynlik</p>
        <h1>Ekran süresi için açık, uygulanabilir rehberler.</h1>
        <p>Kuralları önceden konuşmak, öğrenme akışını sınırlı tutmak ve verinin nereye gittiğini bilmek için hazırlanmış Türkçe kaynaklar.</p>
      </header>
      <section class="article-grid" aria-label="Türkçe ebeveyn rehberleri">{cards}</section>
      <p class="guide-links-note"><strong>Okullar ve rehber öğretmenler için:</strong> veli toplantısında dağıtılabilecek tek sayfalık not ve yazdırılabilir planlar <a href="/okullar/">Okullar sayfasında</a>.</p>
      <p class="guide-links-note"><strong>6–10 yaş için:</strong> cevaplı ve yazdırılabilir örnekler <a href="/{ACTIVITY_PATH}/">Görsel mantık ve örüntü etkinlikleri sayfasında</a>.</p>
      <p class="guide-links-note"><strong>Uygulamanın kullanımı için:</strong> kısa kullanım videoları <a href="/{HOWTO_PATH}/">Nasıl kullanılır sayfasında</a>.</p>
      <aside class="guide-disclosure"><strong>Açıklık notu:</strong> Bu rehberler AliKa’nın geliştiricisi ErenKa Software tarafından hazırlanmıştır. AliKa Windows ve Android için ücretli bir uygulamadır. Windows sürümü Microsoft Store’da 7 günlük denemeyle, Android aile aboneliği Google Play’de 14 günlük denemeyle sunulur; güncel fiyatı mağaza sayfası gösterir.</aside>
    </main>
    """


# LGS oturumlarındaki dersler: (anahtar, ad, soru sayısı, ağırlık katsayısı).
LGS_NET_SUBJECTS = (
    ("turkce", "Türkçe", 20, 4),
    ("matematik", "Matematik", 20, 4),
    ("fen", "Fen Bilimleri", 20, 4),
    ("inkilap", "İnkılap Tarihi", 10, 1),
    ("din", "Din Kültürü", 10, 1),
    ("ingilizce", "İngilizce", 10, 1),
)


def lgs_net_calculator() -> str:
    """Tarayıcıda çalışan net hesaplayıcı (src/scripts/site.js); girilen sayılar hiçbir yere gönderilmez."""
    def field(name: str, label: str, kind: str, count: int) -> str:
        return (f'<input type="number" min="0" max="{count}" step="1" inputmode="numeric" data-net-{kind} '
                f'aria-label="{esc(name)} {label} sayısı">')

    rows = "".join(
        f'<tr data-net-row data-count="{count}" data-weight="{weight}"><th scope="row">{esc(name)} <small>{count} soru</small></th>'
        f'<td>{field(name, "doğru", "d", count)}</td><td>{field(name, "yanlış", "y", count)}</td><td><output data-net-out>–</output></td></tr>'
        for _key, name, count, weight in LGS_NET_SUBJECTS
    )
    return (
        '<section class="lgs-net" id="net-hesaplama" data-net-calculator><h2>LGS net hesaplama</h2>'
        '<p>Her ders için doğru ve yanlış sayısını yazın. Net = doğru − yanlış ÷ 3. Ağırlıklı nette Türkçe, Matematik ve Fen Bilimleri 4 kat, '
        'diğer dersler 1 kat sayılır. Bu bir LGS puanı tahmini değildir. Yazdığınız sayılar cihazınızdan çıkmaz.</p>'
        '<div class="guide-table guide-table-fit"><table><thead><tr><th scope="col">Ders</th><th scope="col">Doğru</th><th scope="col">Yanlış</th>'
        f'<th scope="col">Net</th></tr></thead><tbody>{rows}</tbody></table></div>'
        '<p class="lgs-net-total" aria-live="polite">Toplam net: <strong data-net-total>–</strong> · Ağırlıklı net: <strong data-net-weighted>–</strong></p>'
        '<p class="lgs-net-warning" data-net-warning role="alert" hidden>Bir derste doğru ve yanlış toplamı soru sayısını aşıyor ya da sayı geçersiz; o ders toplama katılmadı.</p>'
        '<noscript><p>Hesaplayıcı için JavaScript gerekir; yukarıdaki formülle elle de hesaplayabilirsiniz.</p></noscript></section>'
    )


def guide_article_body(guide: dict) -> str:
    sections = "".join(
        f'<section><h2>{esc(heading)}</h2>{"".join(f"<p>{esc(paragraph)}</p>" for paragraph in paragraphs)}</section>'
        for heading, paragraphs in guide["sections"]
    )
    # Video dosyası sitede durur ve sayfada oynar; tıklanana kadar yalnız kapak görseli yüklenir.
    video = f'/videos/kurulum/{guide["video"]}' if guide.get("video") else ""
    video_note = f'<span>{esc(guide["video_note"])}</span>' if guide.get("video_note") else ""
    short = f'/videos/kurulum/{guide["video_short"]}' if guide.get("video_short") else ""
    short_player = (
        f'<figure class="guide-video-short"><video controls preload="none" playsinline poster="{short}.webp" aria-label="{esc(guide["video_short_label"])}">'
        f'<source src="{short}.mp4" type="video/mp4"><track kind="captions" src="{short}.tr.vtt" srclang="tr" label="Türkçe"></video>'
        f'<figcaption>{esc(guide["video_short_label"])}</figcaption></figure>'
        if short else ""
    )
    player = (
        f'<video controls preload="none" playsinline poster="{video}.webp" aria-label="{esc(guide.get("video_label", ""))}"><source src="{video}.mp4" type="video/mp4">'
        f'<track kind="captions" src="{video}.tr.vtt" srclang="tr" label="Türkçe"></video>'
    )
    video_aside = (
        f'<aside class="guide-video"><div><strong>{esc(guide.get("video_heading", "Gerçek ürün akışını izleyin"))}</strong><span>{esc(guide["video_label"])}</span>{video_note}</div>'
        + (f'<div class="guide-video-pair">{player}{short_player}</div>' if short else player)
        + "</aside>"
        if video else ""
    )
    # İki platformda geçerli rehber: Android notu ve Play düğmesi.
    android_note = guide.get("android_note")
    android_section = (
        f'<section><h2>Android telefon ve tablette</h2>{"".join(f"<p>{esc(paragraph)}</p>" for paragraph in android_note)}</section>'
        if android_note else ""
    )
    printable = guide.get("printable")
    printable_section = ""
    if printable:
        head = "".join(f'<th scope="col">{esc(column)}</th>' for column in printable["columns"])
        rows = "".join(
            f'<tr><th scope="row">{esc(row[0])}</th>{"".join(f"<td>{esc(cell)}</td>" for cell in row[1:])}</tr>'
            for row in printable["rows"]
        )
        # Düğme yalnız tabloyu yazdırır (print-plan sınıfı); sayfanın geri kalanı baskıda gizlenir.
        printable_section = (
            f'<section class="guide-print" id="yazdir"><h2>{esc(printable["title"])}</h2><p>{esc(printable["note"])}</p>'
            # "fit": karşılaştırma tablosu; telefonda yana kaydırmadan bütün sütunlar görünür.
            f'<div class="guide-table{" guide-table-fit" if printable.get("fit") else ""}"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
            '<button class="button guide-print-button" type="button" '
            'onclick="document.body.classList.add(\'print-plan\');window.print();document.body.classList.remove(\'print-plan\')">'
            f'{esc(printable.get("button", "Planı yazdırın"))}</button></section>'
        )
    # Site içindeki başka bir sayfaya bağlantı listesi (ör. paketin indirildiği İçerik bölümü).
    links = guide.get("links")
    links_section = (
        f'<section><h2>{esc(links[0])}</h2><ul class="guide-links">{"".join(f"<li><a href=\"{esc(href)}\">{esc(label)}</a></li>" for label, href in links[1])}</ul></section>'
        if links else ""
    )
    calculator_section = lgs_net_calculator() if guide.get("calculator") == "lgs-net" else ""
    product = guide.get("product")
    product_section = (
        f'<section><h2>{esc(product[0])}</h2>{"".join(f"<p>{esc(paragraph)}</p>" for paragraph in product[1])}</section>'
        if product else ""
    )
    # Mevzuat rehberlerinde ilgili rehberler ve resmî kaynaklar ayrı listelenir.
    related = guide.get("related")
    related_section = (
        f'<section><h2>İlgili rehberler</h2><ul class="guide-links">{"".join(f"<li><a href=\"/{GUIDE_BASE}/{slug}/\">{esc(label)}</a></li>" for label, slug in related)}</ul></section>'
        if related else ""
    )
    sources = guide.get("sources")
    sources_section = (
        f'<section><h2>Kaynaklar</h2><ul class="guide-links">{"".join(f"<li><a href=\"{esc(url)}\" target=\"_blank\" rel=\"noopener noreferrer\">{esc(label)}</a></li>" for label, url in sources)}</ul></section>'
        if sources else ""
    )
    # Süresi geçmiş mevsimlik rehberler: URL kalır, başta güncel rehbere yönlendiren kısa not.
    notice = guide.get("notice")
    notice_html = (
        f'<p class="guide-notice">{esc(notice[0])} <a href="{esc(notice[2])}">{esc(notice[1])}</a> {esc(notice[3])}</p>'
        if notice else ""
    )
    updated = guide.get("updated", GUIDE_UPDATED)
    platform = guide.get("platform", "both" if android_note else "windows")
    store_button = f'<a class="button" href="{microsoft_store_url("tr", guide.get("campaign_id"))}" target="_blank" rel="noopener noreferrer">Microsoft Store’da 7 günlük denemeyi açın</a>'
    if platform == "android":
        eyebrow = "Android telefon ve tablet · AliKa ebeveyn rehberi"
        disclosure = "AliKa Windows ve Android için ücretli bir uygulamadır; bu rehber Android sürümünü anlatır."
        play_href = esc(play_store_url("tr", guide["campaign_id"], "rehber"))
        cta = (
            '<section class="guide-cta"><h2>Android telefonunuzda deneyin.</h2>'
            '<p>AliKa’nın Android aile aboneliği Google Play’de 14 gün ücretsiz denemeyle başlar; deneme bitmeden iptal ederseniz ücret alınmaz. '
            'Bir abonelik 10 eşleştirilmiş aile cihazında geçerlidir. Güncel fiyatı mağaza sayfası gösterir.</p>'
            f'<div class="button-row"><a class="button" href="{play_href}" target="_blank" rel="noopener noreferrer">Google Play’de açın</a>{store_button}</div></section>'
        )
    elif platform == "both":
        eyebrow = "Windows ve Android · AliKa ebeveyn rehberi"
        disclosure = "AliKa Windows ve Android için ücretli bir uygulamadır."
        play_href = esc(play_store_url("tr", guide["campaign_id"], "rehber"))
        cta = (
            '<section class="guide-cta"><h2>Windows’ta ya da Android’de deneyin.</h2>'
            '<p>Windows sürümünü Microsoft Store’da 7 gün ücretsiz deneyebilirsiniz. '
            'Android aile aboneliği Google Play’de 14 gün ücretsiz denemeyle başlar.</p>'
            f'<div class="button-row">{store_button}<a class="button" href="{play_href}" target="_blank" rel="noopener noreferrer">Google Play’de açın</a></div></section>'
        )
    else:
        eyebrow = "Windows 10/11 · AliKa ebeveyn rehberi"
        disclosure = "AliKa Windows ve Android için ücretli bir uygulamadır; bu rehber Windows sürümünü anlatır."
        cta = (
            '<section class="guide-cta"><h2>Windows bilgisayarınızda birlikte deneyin.</h2>'
            '<p>AliKa’yı Windows 10/11 için 7 gün ücretsiz deneyebilir, ilk kuralı ve çocuk ekranını kontrol edebilirsiniz. Güncel fiyatı mağaza sayfası gösterir.</p>'
            f'{store_button}</section>'
        )
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article">
        <nav class="guide-breadcrumb" aria-label="Sayfa yolu"><a href="/">AliKa</a><span>›</span><a href="/{GUIDE_BASE}/">Rehberler</a></nav>
        <header>
          <p class="eyebrow">{esc(guide.get("eyebrow", eyebrow))}</p>
          <h1>{esc(guide["title"])}</h1>
          {notice_html}
          <p class="guide-lede">{esc(guide["lede"])}</p>
          <p class="guide-updated">Son güncelleme: <time datetime="{updated[0]}">{updated[1]}</time></p>
          <p class="guide-disclosure"><strong>Açıklık notu:</strong> Bu içerik AliKa’nın geliştiricisi ErenKa Software tarafından hazırlanmıştır. {disclosure}</p>
        </header>
        {sections}
        {calculator_section}
        {links_section}
        {printable_section}
        {related_section}
        {product_section}
        {android_section}
        {video_aside}
        {cta}
        {sources_section}
      </article>
    </main>
    """


def school_body() -> str:
    """Okullar ve rehber öğretmenler için kaynak sayfası (taslak)."""
    sections = (
        ("Okulda paylaşırken", (
            "Kaynakları okul yönetiminin bilgisi ve onayıyla, genel bir veli bilgilendirmesi olarak paylaşın. Notta satış ya da indirim teklifi yoktur; AliKa yalnızca isteyen aileler için bir seçenek olarak anılır.",
            "Bu kaynaklar için öğrencilerden veya velilerden hiçbir bilgi toplanmaz; form doldurmak ya da kayıt olmak gerekmez.",
        )),
        ("AliKa hakkında kısa bilgi", (
            "AliKa ebeveyn kontrolü, ailelerin ekran süresini önceden planlamasına yardımcı olan bir Windows ve Android uygulamasıdır. Kurallar çocuğun ekranında görünür; ebeveyn isterse çocuk, belirlenen sınır içinde soru çözerek ek süre kazanabilir.",
            "Türkiye ortaokul (5–8. sınıf) için konu anlatımı ve soru paketleri alika.tr’deki Hazır içerik sayfasındadır. Uygulama ücretlidir; deneme ve fiyat bilgisi mağaza sayfalarındadır.",
        )),
        ("İletişim", (
            "Kaynaklarla ilgili soru ve önerileriniz için destek@alika.tr adresine yazabilirsiniz.",
        )),
    )
    rendered = "".join(
        f'<section><h2>{esc(heading)}</h2>{"".join(f"<p>{esc(paragraph)}</p>" for paragraph in paragraphs)}</section>'
        for heading, paragraphs in sections
    )
    plans = "".join(
        f'<li><a href="/{GUIDE_BASE}/{guide["slug"]}/#yazdir">{esc(guide["printable"]["title"])}</a></li>'
        for guide in PUBLISHED_GUIDES if guide.get("printable") and not guide["printable"].get("fit")
    )
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article">
        <nav class="guide-breadcrumb" aria-label="Sayfa yolu"><a href="/">AliKa</a><span>›</span><span aria-current="page">Okullar</span></nav>
        <header>
          <p class="eyebrow">Ortaokul · Rehber öğretmenler ve sınıf öğretmenleri</p>
          <h1>Velilerle ekran planı konuşmak için yazdırılabilir kaynaklar.</h1>
          <p class="guide-lede">Veli toplantısında dağıtabileceğiniz tek sayfalık bilgilendirme notu ve ailelerin evde birlikte doldurduğu planlar. Kaynaklar bir uygulama gerektirmez; indirip çoğaltabilirsiniz.</p>
          <p class="guide-disclosure"><strong>Açıklık notu:</strong> Bu sayfa AliKa’nın geliştiricisi ErenKa Software tarafından hazırlanmıştır.</p>
        </header>
        <section>
          <h2>Ara tatil için veli notu (16–20 Kasım)</h2>
          <p>Tek sayfalık not, dokuz günlük tatil için dört adım ve çocukla birlikte doldurulacak bir plan tablosu içerir. Alttaki QR kod <a href="/{GUIDE_BASE}/ara-tatil-ekran-suresi-plani/">ara tatil rehberine</a> gider. Okul ve sınıf adı için boş alan bırakılmıştır.</p>
          <div class="button-row"><a class="button" href="/okullar/{ARA_TATIL_KIT_PDF}" download>Ara tatil notunu indirin (PDF)</a><a class="button" href="/okullar/ara-tatil-veli-notu/">Yazdırılabilir sayfayı açın</a></div>
          <p><strong>Veli grubuna notla birlikte gönderebileceğiniz kısa metin:</strong></p>
          <blockquote><p>{esc(ARA_TATIL_GROUP_MESSAGE)}</p></blockquote>
        </section>
        <section>
          <h2>Tek sayfalık veli notu</h2>
          <p>Not, ailece ekran planını beş adımda anlatır ve haftalık bir plan tablosu içerir. Okul ve sınıf adı için boş alan bırakılmıştır.</p>
          <div class="button-row"><a class="button" href="/okullar/{SCHOOL_KIT_PDF}" download>Veli notunu indirin (PDF)</a><a class="button" href="/okullar/veli-notu/">Yazdırılabilir sayfayı açın</a></div>
        </section>
        <section>
          <h2>Yazdırılabilir planlar</h2>
          <p>Aileler bu planları evde çocukla birlikte doldurur. Her plan ilgili rehberin içinde yazdırılabilir tablo olarak yer alır.</p>
          <ul class="guide-links">{plans}</ul>
        </section>
        <section>
          <h2>Konu anlatımı videoları</h2>
          <p>Öğrencilerinizle paylaşabileceğiniz 7. sınıf Fen Bilimleri konu anlatımı videoları ve çözümlü yazılı soruları <a href="/{DERS_PATH}/">Konu anlatımı videoları sayfasında</a>.</p>
        </section>
        {rendered}
      </article>
    </main>
    """


def school_kit_document() -> str:
    """Tek sayfalık (A4) veli bilgilendirme notu; okulda çoğaltılmak üzere."""
    steps = (
        ("Sakin bir anda konuşun.", "Çocuğunuza ekranı neler için kullandığını sorun; kuralları birlikte, tek cümleyle yazın."),
        ("Okul günü ile hafta sonunu ayırın.", "İki ayrı günlük süre, çoğu aile için tek bir sayıdan daha gerçekçidir."),
        ("Ekranların kapanacağı saati sabitleyin.", "Yemek masası gibi ekransız alanlar ailedeki herkes için geçerli olabilir."),
        ("Ekran dışı zamanı da yazın.", "Her güne küçük bir etkinlik: spor, kitap, arkadaşlar, evde bir sorumluluk."),
        ("Haftada bir 10 dakika gözden geçirin.", "Neyin işlediğini konuşun; her hafta yalnız bir şeyi değiştirin."),
    )
    step_items = "".join(f"<li><strong>{esc(title)}</strong> {esc(body)}</li>" for title, body in steps)
    days = ("Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar")
    rows = "".join(f'<tr><th scope="row">{day}</th><td></td><td></td><td></td></tr>' for day in days)
    checks = (
        "Kurallar yazıldı ve görünür bir yere asıldı.",
        "Çocuk kuralları kendi cümlesiyle anlatabiliyor.",
        "İstisnalar (bayram, proje, hastalık) konuşuldu.",
        "Haftalık gözden geçirme günü belirlendi.",
    )
    check_items = "".join(f"<li>{esc(item)}</li>" for item in checks)
    body = f"""
    <header>
      <img src="/assets/brand/alika-logo.png" alt="">
      <div><h1>Ailece Ekran Planı</h1><p>Veli bilgilendirme notu · Ortaokul (5–8. sınıf)</p></div>
    </header>
    <div class="fields"><span>Okul:</span><span>Sınıf:</span></div>
    <p>Ekran süresi tartışmaları çoğu zaman süre bittiği anda başlar. Kural önceden, birlikte ve yazılı olarak belirlendiğinde her akşam yeniden pazarlık etmek gerekmez. Bu not evde uygulayabileceğiniz basit bir plan önerir; bunun için bir uygulama kullanmanız gerekmez.</p>
    <h2>5 adımda aile planı</h2>
    <ol>{step_items}</ol>
    <h2>Haftalık planımız</h2>
    <table>
      <thead><tr><th scope="col">Gün</th><th scope="col">Ekran süresi</th><th scope="col">Ekranlar kapanır</th><th scope="col">Ekran dışı plan</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
    <h2>Ailemizin kuralları</h2>
    <ol class="lines"><li></li><li></li><li></li></ol>
    <h2>İlk hafta kontrolü</h2>
    <ul class="checks">{check_items}</ul>
    <footer>
      <p><strong>Daha fazla rehber ve yazdırılabilir plan:</strong> alika.tr/rehber</p>
      <p>Bu not, AliKa ebeveyn kontrolü uygulamasının geliştiricisi ErenKa Software tarafından hazırlanmıştır. Planı uygulamak için bir uygulama gerekmez; uygulama kullanmak tamamen isteğe bağlıdır. İletişim: destek@alika.tr</p>
    </footer>"""
    return school_kit_sheet("Ailece Ekran Planı — Veli Bilgilendirme Notu", body)


def ara_tatil_kit_document() -> str:
    """Veli kiti 1: ara tatil için tek sayfalık (A4) veli notu; QR ara tatil rehberine gider."""
    guide = next(g for g in GUIDES if g["slug"] == "ara-tatil-ekran-suresi-plani")
    printable = guide["printable"]
    steps = (
        ("Tatilden önce kısa bir aile konuşması yapın.", "Çocuğunuza tatilde neler yapmak istediğini sorun; ödevleri, ziyaretleri ve yolculukları birlikte takvime yazın."),
        ("Günlük süreyi ve kapanış saatini önceden belirleyin.", "Tatilde süre okul gününden biraz fazla olabilir; önemli olan bunun önceden belli olmasıdır."),
        ("Her güne bir ekran dışı plan yazın.", "Park, kütüphane, kutu oyunu, birlikte yemek, spor ya da kitap: günde küçük bir etkinlik yeterlidir."),
        ("Son iki günü okula dönüşe ayırın.", "21–22 Kasım’da uyku ve ekran kapanış saatini okul günlerindeki saate geri çekin."),
    )
    step_items = "".join(f"<li><strong>{esc(title)}</strong> {esc(body)}</li>" for title, body in steps)
    head = "".join(f'<th scope="col">{esc(column)}</th>' for column in printable["columns"])
    rows = "".join(
        f'<tr><th scope="row">{esc(row[0])}</th>{"<td></td>" * (len(row) - 1)}</tr>' for row in printable["rows"]
    )
    checks = (
        "Plan çoğu gün tuttu mu?",
        "En çok hangi ekran dışı etkinliği sevdik?",
        "Uyku saati okul düzenine döndü mü?",
        "Okul haftası için neyi değiştiriyoruz?",
    )
    check_items = "".join(f"<li>{esc(item)}</li>" for item in checks)
    body = f"""
    <header>
      <img src="/assets/brand/alika-logo.png" alt="">
      <div><h1>Ara Tatil Ekran Planı</h1><p>Veli bilgilendirme notu · 14–22 Kasım 2026</p></div>
    </header>
    <div class="fields"><span>Okul:</span><span>Sınıf:</span></div>
    <p>Birinci dönem ara tatili 16–20 Kasım 2026’dadır; hafta sonlarıyla birlikte 14 Kasım Cumartesi’den 22 Kasım Pazar’a kadar dokuz gün sürer. Tatilde ekran süresinin sınırsız olması gerekmez: kural tatil başlamadan, çocukla birlikte belirlendiğinde tatilin ortasında yeni bir tartışma başlamaz. Bu planı uygulamak için bir uygulama gerekmez.</p>
    <h2>Tatil başlamadan 4 adım</h2>
    <ol>{step_items}</ol>
    <h2>9 günlük planımız</h2>
    <table class="nine">
      <thead><tr>{head}</tr></thead>
      <tbody>{rows}</tbody>
    </table>
    <h2>Tatil bitince birlikte konuşun</h2>
    <ul class="checks">{check_items}</ul>
    <footer class="with-qr">
      <img class="qr" src="/okullar/ara-tatil-qr.svg" alt="Ara tatil rehberinin QR kodu">
      <div>
        <p><strong>Ayrıntılı rehber ve yazdırılabilir tablo:</strong> alika.tr/rehber/ara-tatil-ekran-suresi-plani</p>
        <p>Okulunuzun duyurusu farklıysa tarihleri kendi takviminize göre düzenleyin.</p>
        <p>Bu not, AliKa ebeveyn kontrolü uygulamasının geliştiricisi ErenKa Software tarafından hazırlanmıştır. Planı uygulamak için bir uygulama gerekmez; uygulama kullanmak tamamen isteğe bağlıdır. İletişim: destek@alika.tr</p>
      </div>
    </footer>"""
    return school_kit_sheet("Ara Tatil Ekran Planı — Veli Bilgilendirme Notu", body)


def school_kit_sheet(title: str, body: str) -> str:
    """Okulda çoğaltılan A4 veli notlarının ortak sayfa kalıbı (noindex)."""
    return f"""<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>{esc(title)}</title>
  <link rel="icon" href="/assets/brand/alika-logo.png">
  <style>
    @page {{ size: A4; margin: 14mm 15mm; }}
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; background: #e9eef5; color: #15202b; font: 10.5pt/1.45 'Segoe UI', system-ui, sans-serif; }}
    .sheet {{ width: 210mm; min-height: 297mm; margin: 16px auto; padding: 14mm 15mm; background: #fff; box-shadow: 0 8px 30px rgba(10, 22, 49, .15); }}
    header {{ display: flex; align-items: center; gap: 12px; padding-bottom: 8px; border-bottom: 3px solid #35d0e0; }}
    header img {{ width: 40px; height: 40px; }}
    h1 {{ margin: 0; color: #0a1631; font-size: 19pt; line-height: 1.1; }}
    header p {{ margin: 2px 0 0; color: #60708e; }}
    .fields {{ display: flex; gap: 24px; margin: 10px 0 6px; color: #60708e; }}
    .fields span {{ flex: 1; border-bottom: 1px solid #9aa7bd; padding-bottom: 2px; }}
    h2 {{ margin: 12px 0 5px; color: #0a1631; font-size: 12.5pt; }}
    p {{ margin: 4px 0; }}
    ol {{ margin: 4px 0; padding-left: 20px; }}
    ol li {{ margin: 3px 0; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 4px; }}
    th, td {{ border: 1px solid #9aa7bd; padding: 0 6px; height: 8.6mm; text-align: left; font-size: 10pt; }}
    thead th {{ height: auto; padding: 4px 6px; background: #e9f7f9; color: #0a1631; }}
    tbody th {{ width: 24%; font-weight: 600; }}
    ol.lines {{ margin: 2px 0 0; padding-left: 20px; }}
    ol.lines li {{ height: 8.5mm; border-bottom: 1px solid #9aa7bd; }}
    ul.checks {{ list-style: none; margin: 4px 0; padding: 0; columns: 2; column-gap: 18px; }}
    ul.checks li {{ margin: 3px 0; padding-left: 20px; position: relative; break-inside: avoid; }}
    ul.checks li::before {{ content: ''; position: absolute; left: 0; top: 3px; width: 11px; height: 11px; border: 1.5px solid #0a1631; border-radius: 2px; }}
    footer {{ margin-top: 12px; padding-top: 7px; border-top: 1px solid #c9d2e0; color: #4a5872; font-size: 8.8pt; }}
    footer strong {{ color: #0a1631; }}
    table.nine th, table.nine td {{ height: 8.2mm; font-size: 9.5pt; }}
    table.nine tbody th {{ width: 33%; }}
    footer.with-qr {{ display: flex; gap: 12px; align-items: center; }}
    footer.with-qr .qr {{ flex: none; width: 24mm; height: 24mm; }}
    footer.with-qr p {{ margin: 2px 0; }}
    .print {{ display: block; width: 210mm; margin: 0 auto 24px; text-align: right; }}
    .print button {{ padding: 10px 18px; border: 0; border-radius: 999px; background: #0a1631; color: #fff; font: 600 11pt 'Segoe UI', sans-serif; cursor: pointer; }}
    @media screen and (max-width: 840px) {{ .sheet, .print {{ width: auto; margin: 8px; min-height: 0; padding: 18px 16px; }} }}
    @media print {{ body {{ background: #fff; }} .sheet {{ width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; }} .print {{ display: none; }} }}
  </style>
</head>
<body>
  <main class="sheet">{body}
  </main>
  <p class="print"><button type="button" onclick="window.print()">Yazdır / PDF olarak kaydet</button></p>
</body>
</html>
"""


def howto_videos() -> list[dict]:
    return [video for group in HOWTO_GROUPS for video in group["videos"] if video["youtube"]]


def howto_embed(video: dict, folder: str = HOWTO_PATH) -> str:
    """Kapak görseli + oynat düğmesi. JavaScript yoksa bağlantı videoyu YouTube'da açar."""
    code, youtube = video["code"], video["youtube"]
    return (
        f'<div class="yt-embed" data-youtube="{esc(youtube)}" data-title="{esc(video["title"])}">'
        f'<a class="yt-poster" href="https://www.youtube.com/watch?v={esc(youtube)}" target="_blank" rel="noopener" data-yt-play>'
        f'<img src="/videos/{folder}/{code}.webp" width="960" height="540" alt="" loading="lazy" decoding="async">'
        f'<span class="yt-play" aria-hidden="true"></span>'
        f'<span class="yt-label">Videoyu oynatın · {esc(video["duration"][0])}</span></a></div>'
    )


def howto_body() -> str:
    """Nasıl kullanılır: başlık başlık kullanım videoları ve her videonun altında "hangi iş nerede" özeti."""
    groups = ""
    for group in HOWTO_GROUPS:
        videos = [video for video in group["videos"] if video["youtube"]]
        items = ""
        for video in videos:
            where = "".join(f"<li><strong>{esc(platform)}</strong> {esc(text)}</li>" for platform, text in video["where"])
            schema = {
                "@context": "https://schema.org",
                "@type": "VideoObject",
                "name": video["title"],
                "description": video["summary"],
                "thumbnailUrl": f"{BASE_URL}/videos/{HOWTO_PATH}/{video['code']}.webp",
                "uploadDate": f"{video['published']}T10:00:00+03:00",
                "duration": video["duration"][1],
                "embedUrl": f"https://www.youtube-nocookie.com/embed/{video['youtube']}",
                "inLanguage": "tr-TR",
            }
            items += f"""
        <article class="howto-video" id="{video['code']}">
          <h3>{esc(video['title'])}</h3>
          {howto_embed(video)}
          <p class="yt-note">Oynat düğmesine bastığınızda video YouTube’dan yüklenir. <a href="/gizlilik/">Gizlilik</a></p>
          <p>{esc(video['summary'])}</p>
          <h4>Hangi iş nerede?</h4>
          <ul class="howto-where">{where}</ul>
          <script type="application/ld+json">{json.dumps(schema, ensure_ascii=False, separators=(",", ":"))}</script>
        </article>"""
        if not items:
            items = """
        <p class="howto-pending">Bu başlığın videoları hazırlanıyor.</p>"""
        groups += f"""
      <section class="howto-group" id="{group['key']}">
        <h2>{esc(group['title'])}</h2>
        <p class="howto-lead">{esc(group['lead'])}</p>{items}
      </section>"""
    return f"""
    <main id="main" class="guide-main">
      <header class="guide-index-hero">
        <p class="eyebrow">Windows ve Android · Kullanım</p>
        <h1>AliKa nasıl kullanılır?</h1>
        <p><a href="/kilavuz/">Görsel kullanım kılavuzunu açın</a> ve aradığınız düğmeyi AliKa ekranında bulun.</p>
        <p>Her konuyu ayrı, kısa bir videoda anlatıyoruz: ne işe yarar, nasıl kullanılır, hangi iş nereden yapılır. Videolar Türkçedir.</p>
      </header>{groups}
      <p class="guide-links-note"><strong>Kurulum videoları:</strong> Windows ve Android ilk kurulum videoları <a href="/#videolar">ana sayfadaki Videolar bölümünde</a>. Ekran süresi planı için <a href="/{GUIDE_BASE}/">ebeveyn rehberlerine</a> bakabilirsiniz.</p>
      <aside class="guide-disclosure"><strong>Not:</strong> Videolardaki ekranlar uygulama arayüzünden örnek verilerle alınmıştır; gerçek aile verisi içermez. Sayılar ve saatler örnektir, kuralları aileniz belirler. Sorularınız için <a href="mailto:destek@alika.tr">destek@alika.tr</a>. Son güncelleme: {HOWTO_UPDATED[1]}.</aside>
    </main>
    """


# Ünite sayfalarının giriş cümlesi ve arama açıklaması (video başlıklarından).
DERS_UNIT_COPY = {
    "veriden-olasiliga": ("örnek uzay, eşit olasılık, tümleyen ve ayrık olaylar", "Olayların olasılıklarını hesaplama, deneysel ve teorik olasılığı karşılaştırma, eşit olasılık ve ortak çıktıları inceleme."),
    "geometrik-sekiller": ("üçgende kenarortay, açıortay ve yükseklik", "Üçgenin yardımcı elemanları ve kenarortay inşası."),
    "sayilar-ve-nicelikler-2": ("oran, denk oran, birim oran, doğru ve ters orantı, yüzdeler", "Oranları karşılaştırma, doğru ve ters orantıyı ayırt etme, doğru orantı ve yüzde problemleri."),
    "donusum": ("doğruya göre yansıma, simetri, orta dikme ve açıortay inşası",
                "Yansıma, simetri doğrusu, pergelle orta dikme ve açıortay." ),
    "istatistiksel-arastirma-sureci": ("sürekli veri, araştırma soruları ve örneklem, nokta ve çizgi grafikleri, merkez ve yayılım ölçüleri, verilerde hata ve yanlılık",
                                    "Veri toplama planı, grafik okuma, ortalama, ortanca, tepe değer, açıklık, ortalama mutlak sapma ve yanıltıcı grafikler."),
    "geometrik-nicelikler-1": ("eş küp yapılarının farklı yönlerden görünüşleri",
                              "Ön, üst ve yan görünüşler, gizli küpler ve sütun yükseklikleri."),
    "sayilar-ve-nicelikler": ("tam sayılar, rasyonel sayılar, mutlak değer ve devirli ondalık gösterimler",
                            "İşaret, sayı doğrusu, sıfıra uzaklık ve devirli sayıları kesre çevirme."),
    "uzay-cagi": ("roket ve uydular, teleskop modeli, uzay kirliliği, yıldızların yaşam döngüsü ve galaksiler",
                  "Roket ve uydular, teleskop, uzay kirliliği, yıldızlar ve galaksiler."),
    "kuvvet-ve-enerji": ("fiziksel anlamda iş, kinetik ve potansiyel enerji, enerji dönüşümü ve enerjinin korunumu",
                         "İş, kinetik ve potansiyel enerji, enerji dönüşümü ve korunumu."),
    "vucudumuzdaki-sistemler": ("sindirim, dolaşım, solunum ve boşaltım sistemleri, güvenilir sağlık bilgisi ve kan ve organ bağışı",
                                "Sindirim, dolaşım, solunum ve boşaltım sistemleri."),
    "isigin-kirilmasi-ve-mercekler": ("ışığın kırılması, normal ve açılar, mercek türleri ve kullanım alanları",
                                      "Işığın kırılması, mercek türleri ve kullanım alanları."),
    "maddenin-dogasina-yolculuk": ("atomun yapısı, element ve bileşik, periyodik tablo, formüller, karışımlar ve ayırma yöntemleri",
                                   "Atom, element, bileşik, periyodik tablo ve karışımlar."),
    "elektriklenme": ("elektrik yükleri, temaslı ve temassız elektriklenme deneyleri",
                      "Elektrik yükleri, temaslı ve temassız elektriklenme."),
    "surdurulebilir-yasam-ve-enerji": ("besin zinciri ve besin ağı, enerji aktarımı ve su tasarrufu",
                                       "Besin zinciri ve ağı, enerji aktarımı, su tasarrufu."),
}


def ders_unit_href(section: dict, unit: dict) -> str:
    return f"/{DERS_PATH}/{section['key']}/{unit['key']}/"


def ders_unit_name(unit: dict) -> str:
    """"1. Ünite: Uzay Çağı" → "Uzay Çağı"."""
    return unit["title"].split(": ", 1)[1]


def ders_units() -> list[tuple[dict, dict]]:
    return [(section, unit) for section in DERS_SECTIONS for unit in section["units"]]


def ders_video_card(section: dict, video: dict, detailed: bool) -> str:
    """Tek video. Özet ve VideoObject yalnız ünite sayfasında (detailed) yer alır; /ders/ listesinde yinelenmez."""
    meta = f'{video["questions"]} yazılı sorusu · {video["duration"][0]}'
    if outcome := video.get("outcome"):
        meta += f' · Öğrenme {"çıktıları" if "," in outcome else "çıktısı"} {outcome}'
    worksheet = ""
    if video.get("worksheet"):
        worksheet = f'<p><a href="/assets/ders/yazili/{video["code"]}.pdf">Yazılı provası ve cevap anahtarı (PDF)</a></p>'
    extra = ""
    if detailed:
        schema = {
            "@context": "https://schema.org",
            "@type": "VideoObject",
            "name": f"{section['title']}: {video['title']}",
            "description": video["summary"],
            "thumbnailUrl": f"{BASE_URL}/videos/{DERS_PATH}/{video['code']}.webp",
            "uploadDate": f"{video['published']}T10:00:00+03:00",
            "duration": video["duration"][1],
            "embedUrl": f"https://www.youtube-nocookie.com/embed/{video['youtube']}",
            "inLanguage": "tr-TR",
            "educationalLevel": "7. sınıf",
            "learningResourceType": "Konu anlatımı",
        }
        extra = (
            f'\n            <p>{esc(video["summary"])}</p>'
            f'\n            <script type="application/ld+json">{json.dumps(schema, ensure_ascii=False, separators=(",", ":"))}</script>'
        )
    level = "h2" if detailed else "h4"
    return f"""
          <article class="howto-video" id="{video['code']}">
            <{level}>{esc(video['title'])}</{level}>
            {howto_embed(video, DERS_PATH)}
            <p class="yt-note">Oynat düğmesine bastığınızda video YouTube’dan yüklenir. <a href="/gizlilik/">Gizlilik</a></p>{extra}
            <p class="ders-meta">Konu anlatımı + {esc(meta)}</p>{worksheet}
          </article>"""


def ders_disclosure() -> str:
    return f"""<aside class="guide-disclosure"><strong>Not:</strong> Konu anlatımları Türkiye Yüzyılı Maarif Modeli öğretim programına göre hazırlanır. Sorular AliKa’nın kendi örnekleridir, herhangi bir sınavdan alınmamıştır; puanlamayı okul belirler. Hata bulursanız <a href="mailto:destek@alika.tr">destek@alika.tr</a> adresine yazabilirsiniz. Son güncelleme: {DERS_UPDATED[1]}.</aside>"""


def ders_body() -> str:
    """AliKa Ders: sınıf › ders › ünite sırasıyla konu anlatımı videoları. Çocuk da açabilir; satış dili yok."""
    sections = ""
    for section in DERS_SECTIONS:
        units = ""
        for unit in section["units"]:
            items = "".join(ders_video_card(section, video, False) for video in unit["videos"])
            units += f"""
        <section class="ders-unit" id="{unit['key']}">
          <h3><a href="{ders_unit_href(section, unit)}">{esc(unit['title'])}</a></h3>
          <p>{esc(DERS_UNIT_COPY[unit['key']][1])} <a href="{ders_unit_href(section, unit)}">Anlatım özetleri →</a></p>{items}
        </section>"""
        sections += f"""
      <section class="howto-group" id="{section['key']}">
        <h2>{esc(section['title'])}</h2>{units}
      </section>"""
    return f"""
    <main id="main" class="guide-main">
      <header class="guide-index-hero">
        <p class="eyebrow">AliKa Ders · Konu anlatımı</p>
        <h1>Konu anlatımı videoları</h1>
        <p>Her videoda bir konuyu kısa bir hikâye ve görsellerle anlatıyor, ardından yazılı sorularını adım adım çözüyoruz. Videolar sınıf, ders ve ünite sırasıyla dizildi. Hepsi YouTube’daki <a href="{DERS_CHANNEL_URL}" target="_blank" rel="noopener">AliKa Ders kanalında</a>.</p>
      </header>{sections}
      {ders_disclosure()}
    </main>
    """


def ders_unit_body(section: dict, unit: dict) -> str:
    """Tek ünitenin videoları ve özetleri; /ders/ kuralı burada da geçerli (satış dili, mağaza bağlantısı yok)."""
    units = section["units"]
    index = units.index(unit)
    videos = "".join(ders_video_card(section, video, True) for video in unit["videos"])
    questions = sum(video["questions"] for video in unit["videos"])
    neighbours = []
    if index:
        neighbours.append(f'<li><a href="{ders_unit_href(section, units[index - 1])}">← {esc(units[index - 1]["title"])}</a></li>')
    if index + 1 < len(units):
        neighbours.append(f'<li><a href="{ders_unit_href(section, units[index + 1])}">{esc(units[index + 1]["title"])} →</a></li>')
    neighbours.append(f'<li><a href="/{DERS_PATH}/">Bütün konu anlatımı videoları</a></li>')
    return f"""
    <main id="main" class="guide-main">
      <nav class="guide-breadcrumb" aria-label="Sayfa yolu"><a href="/">AliKa</a><span>›</span><a href="/{DERS_PATH}/">Konu anlatımı</a></nav>
      <header class="guide-index-hero">
        <p class="eyebrow">{esc(section['title'])} · {esc(unit['title'].split(': ', 1)[0])}</p>
        <h1>{esc(ders_unit_name(unit))}: {esc(section["title"])} konu anlatımı</h1>
        <p>Bu ünitede {esc(DERS_UNIT_COPY[unit['key']][0])} anlatılıyor. {len(unit['videos'])} videoda toplam {questions} yazılı sorusu adım adım çözülüyor.</p>
      </header>
      <section class="howto-group ders-unit">{videos}
      </section>
      <ul class="guide-links">{"".join(neighbours)}</ul>
      {ders_disclosure()}
    </main>
    """


def uk_guide_body() -> str:
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article">
        <nav class="guide-breadcrumb" aria-label="Breadcrumb"><a href="/en/">AliKa</a><span>›</span><span aria-current="page">Windows screen-time guide</span></nav>
        <header>
          <p class="eyebrow">Windows 10/11 · Family screen-time guide</p>
          <h1>Setting a clear screen-time routine on a Windows family PC</h1>
          <p class="guide-lede">A useful screen-time routine starts with an agreed plan: what the limit is, when it applies, and what a child will see when it is reached.</p>
          <p class="guide-disclosure"><strong>Disclosure:</strong> This guide is published by ErenKa Software, the developer of AliKa. AliKa is available for Windows and Android; this guide covers the Windows version. It is not a substitute for a family conversation or for Microsoft&apos;s own product guidance.</p>
        </header>
        <section><h2>Start with the family rule</h2><p>Agree the daily allowance, bedtime period and any difference between school days and weekends before turning on a limit. Keep the first week simple, then review whether everyone understood the rule.</p><p>Explain what will happen at the limit and how an exception can be discussed. A rule that is visible and predictable is easier to use than one that appears without warning.</p></section>
        <section><h2>Where Microsoft Family Safety fits</h2><p>Microsoft Family Safety can be a sensible starting point for families who use a Microsoft family group. Its available options can include screen-time scheduling, app and game limits, and web or search filtering; availability depends on the account, device and browser you use.</p><p>Check Microsoft&apos;s current help before relying on a setting, particularly for web filtering and cross-device behaviour. AliKa does not claim to replace Microsoft Family Safety; families can choose the built-in tools that suit them.</p></section>
        <section><h2>What AliKa is designed to do</h2><p>This guide covers AliKa on Windows 10 and Windows 11 family PCs; an Android version is also available on Google Play. It helps a parent make an agreed rule visible on the child&apos;s screen, including the remaining time and the next step when a limit applies.</p><p>Its approach is consent-based and local-first: it is not designed for secret monitoring. Talk through what information is shown, what is not collected for this guide, and how a child can raise a concern about a rule.</p></section>
        <section><h2>Keep learning rewards bounded</h2><p>If your family chooses to use AliKa&apos;s question flow, a parent sets the question bank, the reward rule and the daily cap. A correct answer can earn a limited amount of extra time only within that family rule.</p><p>Use a small cap at first. The aim is not to promise better learning outcomes or unlimited access, but to make the next step understandable within the routine you have agreed.</p></section>
        <section><h2>A short first-week check</h2><p>Confirm that the schedule works at the intended time, the child can understand the remaining-time display, and the bedtime period fits your household. Change one setting at a time after discussing it together.</p></section>
        <section class="guide-cta"><h2>Review the Windows setup together.</h2><p>AliKa is for Windows 10 and Windows 11. The Microsoft Store page is a product page; it does not ask for a child&apos;s data to read this guide.</p><a class="button" href="{microsoft_store_url('en', UK_CAMPAIGN_ID)}" target="_blank" rel="noopener noreferrer">View AliKa for Windows in Microsoft Store</a></section>
      </article>
    </main>
    """


def download_name(row: dict) -> str:
    """Kaydedilen dosyanın adı: yüklenen ZIP'in kendi adı (site.js boş download özniteliğinde genel ad kullanır)."""
    return row["download_url"].rsplit("/", 1)[-1]


def lang_attr(row: dict) -> str:
    """Paket dili sayfa dilinden bağımsızdır (Japonya paketleri Japonca, Güney Kore paketleri Korece); Türkçe dışı başlıkları lang ile işaretler."""
    language = row.get("language", "tr")
    return "" if language == "tr" else f' lang="{esc(language)}"'


def content_package_list(rows: list[dict], lang: str, summary: str, label_key: str = "title") -> str:
    """Bir dersin ya da LGS paketinin JSONL dosyalarını açılır listede tek tek indirme bağlantısı olarak verir."""
    labels = CONTENT_LIBRARY_LABELS[lang]
    items = "".join(
        f"""<li><a href="{esc(row['download_url'])}" download="{esc(row['filename'])}"{lang_attr(row)}>{esc(row[label_key])}</a>"""
        f"""<span>{format_count(row['questions'], lang)} {esc(labels[5])}</span></li>"""
        for row in rows
    )
    return f"""<details class="package-files"><summary>{esc(summary)}</summary><ul>{items}</ul></details>"""


def content_games(catalog: dict, lang: str) -> str:
    """Ortak ekran oyun paketleri: sayfa dilindeki dört yaş grubu öne, diğer diller açılır listede."""
    section = CONTENT_SECTION_LABELS[lang]

    def band_links(packages: list[dict], count_label: str | None) -> str:
        return "".join(
            f"""<a href="{esc(package['download_url'])}" download="{esc(package['filename'])}">"""
            f"""{esc(section['age'].format(package['age_min'], package['age_max']))}"""
            + (f"<small>{esc(count_label.format(format_count(package['items'], lang)))}</small>" if count_label else "")
            + "</a>"
            for package in packages
        )

    cards = []
    for game in catalog["games"]:
        name, body = section[game["slug"]]
        by_lang: dict[str, list[dict]] = {}
        for package in game["packages"]:
            by_lang.setdefault(package["language"], []).append(package)
        own = by_lang.get(lang) or by_lang.get("en", [])
        others = "".join(
            f"""<li><span lang="{code}">{LANGUAGE_FLAGS[code]} {esc(LANGUAGE_NATIVE_NAMES[code])}</span>"""
            f"""<span class="game-band-links">{band_links(packages, None)}</span></li>"""
            for code, packages in by_lang.items() if code != lang
        )
        cards.append(f"""
        <article class="game-pack-card" data-game="{esc(game['slug'])}">
          <img src="{esc(game['art_url'])}" alt="" width="960" height="540" loading="lazy" decoding="async">
          <div>
            <h3>{esc(name)}</h3>
            <p>{esc(body)}</p>
            <p class="game-band-row">{band_links(own, section[game['item_kind']])}</p>
            <details class="package-files"><summary>{esc(section['other_langs'])}</summary><ul class="game-lang-list">{others}</ul></details>
          </div>
        </article>""")
    if not cards:
        return ""
    return f"""
      <section class="content-extra-section game-space" id="oyunlar" aria-labelledby="content-games-title">
        <div class="content-extra-heading">
          <h2 id="content-games-title">{esc(section['games_title'])}</h2>
          <p>{esc(section['games_body'])}</p>
          <p class="honesty-note">{esc(section['games_install'])}</p>
        </div>
        <div class="game-pack-grid">{"".join(cards)}</div>
      </section>"""


def content_video(name: str, label: str, lang: str, extra_class: str = "") -> str:
    """Kanal videosunun sitedeki dosyası; tıklanana kadar yalnız kapak yüklenir, YouTube'a bağlanılmaz."""
    file = f"/videos/kurulum/{name}"
    track_label = CONTENT_SECTION_LABELS[lang]["tr_name"]
    return (
        f'<video class="content-video{extra_class}" controls preload="none" playsinline poster="{file}.webp" aria-label="{esc(label)}">'
        f'<source src="{file}.mp4" type="video/mp4">'
        f'<track kind="captions" src="{file}.tr.vtt" srclang="tr" label="{esc(track_label)}"></video>'
    )


def content_library(catalog: dict, lang: str) -> str:
    labels = CONTENT_LIBRARY_LABELS[lang]
    section = CONTENT_SECTION_LABELS[lang]
    scope = CONTENT_SCOPE_LABELS[lang]
    country_order = {
        "turkiye": 0,
        "japonya": 1,
        "kore": 2,
        "ingiltere": 3,
        "rusya": 4,
    }
    countries = sorted(
        {row["country_slug"]: row["country"] for row in catalog["grades"]}.items(),
        key=lambda item: (country_order.get(item[0], 99), item[1]),
    )
    grades = sorted(
        {(row["country_slug"], row["grade_slug"], row["grade"]) for row in catalog["grades"]},
        key=lambda item: (
            country_order.get(item[0], 99),
            float(item[2]) if isinstance(item[2], int) else 11.5,
            item[1],
        ),
    )
    default_country = CONTENT_DEFAULT_COUNTRY.get(lang, "turkiye")
    country_options = "".join(
        f'<option value="{esc(slug)}"{" selected" if slug == default_country else ""}>{esc(name)}</option>'
        for slug, name in countries
    )
    # Ön hazırlık sınıfı (Güney Kore 9. sınıf, 2027학년도 programı): seçicide, kartlarda ve notta görünür.
    preview_grades = {(row["country_slug"], row["grade_slug"]) for row in catalog["grades"] if row.get("preview")}

    def grade_label(country: str, grade_slug: str, grade: object) -> str:
        label = labels[7].format(grade)
        return f"{label} · {section['kr_preview']}" if (country, grade_slug) in preview_grades else label

    def preview_note(row: dict) -> str:
        return f"\n          <p>{esc(section['kr_preview_note'])}</p>" if row.get("preview") else ""

    grade_options = "".join(
        f'<option value="{esc(grade_slug)}" data-country-option="{esc(country)}">{esc(grade_label(country, grade_slug, grade))}</option>'
        for country, grade_slug, grade in grades
    )
    grade_cards = "".join(f"""
      <article class="grade-download-card" data-content-item data-country="{esc(row['country_slug'])}" data-grade="{esc(row['grade_slug'])}">
        <div><small>{esc(row['country'])} · {esc(grade_label(row['country_slug'], row['grade_slug'], row['grade']))}</small>
          <h3>{row['subject_count']} {esc(scope[4])} · {format_count(row['notes'], lang)} {esc(labels[4])} · {format_count(row['questions'], lang)} {esc(labels[5])}</h3>{preview_note(row)}
          </div>
        <a class="button direct-download" href="{esc(row['download_url'])}" download="{esc(download_name(row))}"
           data-direct-download>{esc(labels[2])}</a>
      </article>""" for row in catalog["grades"])
    subject_cards = "".join(f"""
      <article data-content-item data-country="{esc(row['country_slug'])}" data-grade="{esc(row['grade_slug'])}">
        <small>{esc(row['country_code'])} · {esc(grade_label(row['country_slug'], row['grade_slug'], row['grade']))}</small>
        <h3{lang_attr(row)}>{esc(row['subject_title'])}</h3>
        <p>{format_count(row['notes'], lang)} {esc(labels[4])} · {format_count(row['questions'], lang)} {esc(labels[5])}</p>
        <a class="package-cta" href="{esc(row['download_url'])}" download="{esc(download_name(row))}">{esc(labels[3])}</a>
        {content_package_list(row['packages'], lang, section['packages'].format(len(row['packages'])))}
      </article>""" for row in catalog["subjects"])
    requirements_jp = (
        f"<br>{esc(section['requirements_jp'])}" if any(row["country_slug"] == "japonya" for row in catalog["grades"]) else ""
    )
    requirements_kr = (
        f"<br>{esc(section['requirements_kr'])}" if any(row["country_slug"] == "kore" for row in catalog["grades"]) else ""
    ) + (f" {esc(section['kr_preview_note'])}" if preview_grades else "")
    lgs = catalog.get("lgs") or {}
    video_lang = f'<p class="content-video-lang">{esc(section["video_lang"])}</p>' if section["video_lang"] else ""
    lgs_section = f"""
      <section class="content-extra-section" id="lgs" aria-labelledby="content-lgs-title">
        <div class="content-lgs-intro">
          <div class="content-extra-heading">
            <h2 id="content-lgs-title">{esc(section['lgs_title'])}</h2>
            <p>{esc(section['lgs_body'])}</p>
            {video_lang}
          </div>
          <figure class="content-lgs-video">
            {content_video("lgs-denemesi", section['lgs_video'], lang, " content-video-wide")}
            {content_video("lgs-denemesi-dikey", section['lgs_video'], lang, " content-video-tall")}
          </figure>
        </div>
        <article class="grade-download-card">
          <div><small>{esc(labels[7].format(lgs['grade']))} · LGS 2027</small>
            <h3>{len(lgs['packages'])} {esc(scope[4])} · {format_count(lgs['questions'], lang)} {esc(labels[5])}</h3>
            </div>
          <a class="button direct-download" href="{esc(lgs['download_url'])}" download="{esc(download_name(lgs))}" data-direct-download>{esc(section['lgs_download'])}</a>
        </article>
        {content_package_list(lgs['packages'], lang, section['packages'].format(len(lgs['packages'])), "subject")}
      </section>""" if lgs.get("packages") else ""
    prep = catalog.get("lgs_prep") or {}
    prep_cards = "".join(f"""
        <article class="grade-download-card">
          <div><small>{esc(labels[7].format(prep['grade']))} · {esc(section[label_key])}</small>
            <h3>{len(part['packages'])} {esc(scope[4])} · {format_count(part['notes'], lang)} {esc(labels[4])} · {format_count(part['questions'], lang)} {esc(labels[5])}</h3>
            </div>
          <a class="button direct-download" href="{esc(part['download_url'])}" download="{esc(download_name(part))}" data-direct-download>{esc(section[download_key])}</a>
        </article>
        {content_package_list(part['packages'], lang, section['packages'].format(len(part['packages'])), "subject")}"""
        for key, label_key, download_key in (("exam", "prep_exam", "prep_exam_download"), ("units", "prep_units", "prep_units_download"))
        if (part := prep.get(key)))
    prep_section = f"""
      <section class="content-extra-section" id="lgs-2028" aria-labelledby="content-lgs-prep-title">
        <div class="content-extra-heading">
          <h2 id="content-lgs-prep-title">{esc(section['prep_title'])}</h2>
          <p>{esc(section['prep_body'])}</p>
          <p>{esc(section['prep_note'])}</p>
        </div>
        {prep_cards}
      </section>""" if prep_cards else ""
    primary_cards = "".join(f"""
        <article class="grade-download-card">
          <div><small>{esc(section['age'].format(row['age_min'], row['age_max']))}</small>
            <h3>{esc(section['primary_body'].format(format_count(row['questions'], lang)))}</h3>
            <p>{esc(section['primary_note'])}</p></div>
          <a class="button direct-download" href="{esc(row['download_url'])}" download="{esc(row['filename'])}">{esc(section['primary_download'])}</a>
        </article>""" for row in catalog.get("primary", []) if row.get("kind") == "gorsel-etkinlikler")
    # İlkokul yaş paketleri ve BİLSEM Türkçedir: yalnız Türkçe içerik sayfasında, yaş başına indirme demetiyle.
    if lang == "tr":
        primary_rows = catalog.get("primary", [])
        age_cards = []
        for bundle in catalog.get("primary_bundles", []):
            if bundle["kind"] == "bilsem":
                rows = [row for row in primary_rows if row.get("kind") == "bilsem"]
                age = PRIMARY_TR_LABELS["bilsem_age"].format(bundle["age_min"], bundle["age_max"])
                title, body, button = (PRIMARY_TR_LABELS["bilsem_title"], PRIMARY_TR_LABELS["bilsem_body"],
                                       PRIMARY_TR_LABELS["bilsem_download"])
            else:
                english = bundle["download_url"].endswith("-ingilizce.zip")
                rows = [row for row in primary_rows if row.get("kind") == "yas" and row["age_min"] == bundle["age_min"]
                        and (row["age_min"] == 6 or row["filename"].endswith("-ing.jsonl") == english)]
                age = PRIMARY_TR_LABELS["age_top" if bundle["age_min"] == PRIMARY_TOP_AGE else "age_one"].format(bundle["age_min"])
                title = PRIMARY_TR_LABELS["age_title"].format(len(rows), format_count(bundle["notes"], lang),
                                                               format_count(bundle["questions"], lang))
                body = PRIMARY_TR_LABELS["age_body_voice" if bundle["age_min"] == 6 else "age_body"]
                if bundle["age_min"] == 6:
                    body = "Dört ilk okuma paketi ve 50 sesli İngilizce etkinliği dahildir. Uygulamada 6+ seçilince sesler de indirilir."
                if english:
                    age += " · İngilizce"
                    body = "İngilizce soru ve sesleri uygulamadaki yaş seçiminize göre indirilir."
                elif bundle["age_min"] > 6:
                    age += " · Türkçe"
                button = PRIMARY_TR_LABELS["age_download"].format(age)
            age_cards.append(f"""
        <article class="grade-download-card">
          <div><small>{esc(age)}</small>
            <h3>{esc(title)}</h3>
            <p>{esc(body)}</p></div>
          <a class="button direct-download" href="{esc(bundle['download_url'])}" download="{esc(download_name(bundle))}" data-direct-download>{esc(button)}</a>
        </article>
        {content_package_list(rows, lang, section['packages'].format(len(rows)))}""")
        if age_cards:
            primary_cards = (f"""
        <p>{esc(PRIMARY_TR_LABELS['intro'])}</p>
        <p class="honesty-note">{esc(PRIMARY_TR_LABELS['note'].format(**catalog['requirements']['primary']))}</p>"""
                             + "".join(age_cards) + primary_cards)
    # Örnek sorular sayfası yalnız Türkçedir.
    primary_samples = f'<p><a class="text-link" href="/ilkokul/">Yaşa göre soru çözün ve sesleri dinleyin →</a></p><p><a class="text-link" href="/{ACTIVITY_PATH}/">Örnek soruları görün ve yazdırın →</a></p>' if lang == "tr" else ""
    primary_section = f"""
      <section class="content-extra-section" id="ilkokul" aria-labelledby="content-primary-title">
        <div class="content-extra-heading">
          <h2 id="content-primary-title">{esc(section['primary_title'])}</h2>
          {primary_samples}
        </div>
        {primary_cards}
      </section>""" if primary_cards else ""
    return f"""
      {lgs_section}
      {prep_section}
      <div class="content-scope" data-content-scope>
        <p><strong>{esc(scope[0])}</strong> {esc(scope[1])}</p>
        <p class="content-scope-plan"><strong>{esc(scope[2])}</strong> {esc(scope[3])}</p>
      </div>
      <div class="content-filters" data-content-filters>
        <label>{esc(labels[0])}<select data-content-country>{country_options}</select></label>
        <label>{esc(labels[1])}<select data-content-grade>{grade_options}</select></label>
      </div>
      <p class="honesty-note">{esc(labels[8])}<br>{esc(section['requirements'])}{requirements_jp}{requirements_kr}</p>
      <aside class="content-howto" aria-labelledby="content-howto-title">
        <div>
          <h2 id="content-howto-title">{esc(section['howto_title'])}</h2>
          <p>{esc(section['howto_body'])}</p>
          {video_lang}
        </div>
        {content_video("icerik-ekleme", section['howto_title'], lang)}
      </aside>
      <div class="grade-downloads">{grade_cards}</div>
      <div class="package-grid" data-content-grid>{subject_cards}</div>
      {primary_section}
      {content_games(catalog, lang)}
    """


def content_page(lang: str, c: dict, catalog: dict) -> str:
    title, desc = c["pages"]["content"]
    detail = content_library(catalog, lang)
    book_labels = CONTENT_BOOK_LABELS[lang]
    country_count = len({row["country_slug"] for row in catalog["grades"]})
    grade_count = len(catalog["grades"])
    subject_count = len(catalog["subjects"])
    return f"""
    <main id="main" class="content-library-main">
      <section class="content-library-stage">
        <div class="content-book-shell">
          <div class="content-book-paper">
            <a class="content-book-back" href="{href(lang)}"><span aria-hidden="true">←</span> {esc(book_labels[0])}</a>
            <header class="content-book-heading">
              <div>
                <p class="eyebrow">{esc(c["content_kicker"])}</p>
                <p class="content-book-overline">{esc(book_labels[1])}</p>
                <h1>{esc(title)}</h1>
                <p>{esc(desc)}</p>
              </div>
              <img src="/assets/brand/alika-logo.png" width="104" height="104" alt="AliKa">
            </header>
            {lesson_help(lang)}
            <div class="content-book-stats" aria-label="{esc(c['content_body'])}">
              <span><strong>{country_count}</strong>{esc(book_labels[2])}</span>
              <span><strong>{grade_count}</strong>{esc(book_labels[3])}</span>
              <span><strong>{subject_count}</strong>{esc(book_labels[4])}</span>
            </div>
            <section class="content-book-catalog" aria-label="{esc(title)}">
              {detail}
            </section>
            <footer class="content-book-contact">
              <p>{esc(book_labels[5])}</p>
              <a href="mailto:destek@alika.tr">destek@alika.tr</a>
            </footer>
          </div>
        </div>
      </section>
    </main>
    """


def ja_guide_body(guide: dict) -> str:
    """Japonca rehber: Türkçe rehberlerle aynı düzen, Japonca etiketler ve iki mağaza düğmesi."""
    def paragraphs(items: tuple[str, ...]) -> str:
        return "".join(f"<p>{esc(paragraph)}</p>" for paragraph in items)

    def section_list(items: tuple) -> str:
        return "".join(f"<section><h2>{esc(heading)}</h2>{paragraphs(texts)}</section>" for heading, texts in items)

    def table(spec: dict) -> str:
        head = "".join(f'<th scope="col">{esc(column)}</th>' for column in spec["columns"])
        rows = "".join(
            f'<tr><th scope="row">{esc(row[0])}</th>{"".join(f"<td>{esc(cell)}</td>" for cell in row[1:])}</tr>'
            for row in spec["rows"]
        )
        return f'<div class="guide-table"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'

    sections = section_list(guide["sections"])
    comparison_section = ""
    if "comparison" in guide:
        comparison = guide["comparison"]
        comparison_section = (
            f'<section id="compare"><h2>{esc(comparison["title"])}</h2>{table(comparison)}<p>{esc(comparison["note"])}</p></section>'
        )
    after_sections = section_list(guide.get("after_sections", ()))
    printable_section = ""
    if "printable" in guide:
        printable = guide["printable"]
        printable_section = (
            f'<section class="guide-print" id="print"><h2>{esc(printable["title"])}</h2><p>{esc(printable["note"])}</p>'
            f"{table(printable)}"
            '<button class="button guide-print-button" type="button" '
            'onclick="document.body.classList.add(\'print-plan\');window.print();document.body.classList.remove(\'print-plan\')">'
            f'{esc(printable["button"])}</button></section>'
        )
    product_section = ""
    if "product" in guide:
        product_heading, product_items = guide["product"]
        product_section = f"<section><h2>{esc(product_heading)}</h2>{paragraphs(product_items)}</section>"
    related_section = ""
    if guide.get("related"):
        related_links = "".join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for label, url in guide["related"])
        related_section = f'<section><h2>関連ガイド</h2><ul class="guide-links">{related_links}</ul></section>'
    sources = "".join(
        f'<li><a href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(label)}</a></li>' for label, url in guide["sources"]
    )
    updated = guide["updated"]
    store_href = microsoft_store_url("ja", guide["campaign_id"])
    play_href = esc(play_store_url("ja", guide["campaign_id"], "guide"))
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article">
        <nav class="guide-breadcrumb" aria-label="現在の位置"><a href="/ja/">AliKa</a><span>›</span><span aria-current="page">ガイド</span></nav>
        <header>
          <p class="eyebrow">{esc(guide["eyebrow"])}</p>
          <h1>{esc(guide["title"])}</h1>
          <p class="guide-lede">{esc(guide["lede"])}</p>
          <p class="guide-updated">最終更新：<time datetime="{updated[0]}">{updated[1]}</time></p>
          <p class="guide-disclosure"><strong>作成者について：</strong>このガイドは、AliKaの開発元であるErenKa Softwareが作成しました。AliKaはWindowsとAndroid向けの有料アプリです。</p>
        </header>
        {sections}
        {comparison_section}
        {after_sections}
        {printable_section}
        {product_section}
        <section class="guide-cta"><h2>Windowsでも、Androidでも試せます。</h2>
          <p>Windows版はMicrosoft Storeで7日間無料で試せます。Androidのファミリー定期購入はGoogle Playで14日間の無料体験から始まります。Windows版の購入にAndroidは含まれません。最新の価格はストアのページで確認できます。</p>
          <div class="button-row"><a class="button" href="{store_href}" target="_blank" rel="noopener noreferrer">Microsoft Storeで見る</a><a class="button" href="{play_href}" target="_blank" rel="noopener noreferrer">Google Playで見る</a></div>
        </section>
        {related_section}
        <section><h2>出典</h2><ul class="guide-links">{sources}</ul></section>
      </article>
    </main>
    """


def redirect_document(lang: str, slug: str) -> str:
    return redirect_to(lang, page_href(lang, slug))


def redirect_to(lang: str, target: str) -> str:
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>AliKa</title>
  <meta http-equiv="refresh" content="0; url={target}">
  <script>location.replace({json.dumps(target)});</script>
</head>
<body>
  <p><a href="{target}">AliKa</a></p>
</body>
</html>
"""


def not_found_document(locales: dict[str, dict]) -> str:
    """GitHub Pages bilinmeyen her adreste bunu gösterir; bağlantılar mutlak olmalı."""
    body = """
    <main id="main" class="guide-main">
      <article class="guide-article">
        <header>
          <p class="eyebrow">404</p>
          <h1>Bu sayfa bulunamadı.</h1>
          <p class="guide-lede">Adres değişmiş ya da yanlış yazılmış olabilir. Aşağıdaki bağlantılardan devam edebilirsiniz.</p>
          <p lang="en">Page not found. <a class="text-link" href="/en/">Go to the English home page →</a></p>
        </header>
        <section class="guide-cta">
          <h2>Nereye gitmek istersiniz?</h2>
          <div class="button-row"><a class="button" href="/">Ana sayfa</a><a class="button" href="/icerik/">Hazır içerik</a><a class="button" href="/rehber/">Rehberler</a></div>
        </section>
      </article>
    </main>
    """
    return f"""<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0A1631">
  <meta name="robots" content="noindex">
  <title>Sayfa bulunamadı — AliKa</title>
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="icon" href="/assets/brand/alika-logo.png">
</head>
<body>
  {header(locales, "tr")}
  {body}
  {footer(locales, "tr")}
  <script src="/assets/site.js" defer></script>
</body>
</html>
"""


def write_page(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def build() -> None:
    locales = load_locales()
    if DIST.exists():
        # Python 3.11 yerel geliştirme ortamıyla ve Pages'in 3.12 ortamıyla uyumlu.
        shutil.rmtree(DIST, onerror=clear_readonly_and_retry)
    DIST.mkdir(parents=True)

    shutil.copytree(PUBLIC, DIST / "assets")
    download = (ROOT / "indir" / "index.html").read_text(encoding="utf-8")
    (DIST / "indir").mkdir(exist_ok=True)
    (DIST / "indir" / "index.html").write_text(
        download.replace("{{PLAY}}", esc(play_store_url("tr", "instagram_reels_tr", "social"))),
        encoding="utf-8",
    )
    demo = ROOT / "ilkokul-onizleme"
    target = DIST / "ilkokul"
    target.mkdir(exist_ok=True)
    shutil.copyfile(demo / "OFL.txt", target / "OFL.txt")
    sample = (demo / "index.html").read_text(encoding="utf-8")
    sample = sample.replace("{{PLAY}}", esc(play_store_url("tr", "site_ilkokul_tr", "guide")))
    sample = sample.replace("{{STORE}}", esc(microsoft_store_url("tr", "site_ilkokul_tr")))
    (target / "index.html").write_text(sample, encoding="utf-8")
    shutil.copytree(ROOT / "kilavuz", DIST / "kilavuz")
    shutil.copy2(SRC / "styles" / "site.css", DIST / "assets" / "site.css")
    shutil.copy2(SRC / "scripts" / "site.js", DIST / "assets" / "site.js")
    shutil.copy2(ROOT / "CNAME", DIST / "CNAME")
    (DIST / ".nojekyll").write_text("", encoding="utf-8")
    content_root = Path(os.environ.get("ALIKA_CONTENT_ROOT", ROOT / "_content"))
    catalog = build_content_catalog(content_root, DIST)

    # Dil ana sayfaları Vite ile derlenen yeni ana sayfadır (npm run build:home).
    for lang in LANGS:
        c = locales[lang]
        base = DIST if lang == "tr" else DIST / lang
        title, desc = c["pages"]["content"]
        write_page(base / "content" / "index.html", document(locales, lang, f"{title} — {BRAND_NAME.get(lang, 'AliKa')}", CONTENT_SEO_DESCRIPTION[lang], content_page(lang, c, catalog), "content"))
        for slug in REDIRECT_ANCHORS:
            write_page(base / slug / "index.html", redirect_document(lang, slug))
        ui = UPDATES_DATA["ui"][lang]
        write_page(
            DIST / updates_href(lang).strip("/") / "index.html",
            document(locales, lang, f"{ui['title']} — {BRAND_NAME.get(lang, 'AliKa')}", ui["description"], updates_body(lang), UPDATES_SLUG, updates_scripts(lang)),
        )
        plan_ui = PLAN_DATA["ui"][lang]
        write_page(
            DIST / plan_href(lang).strip("/") / "index.html",
            document(locales, lang, f"{plan_ui['title']} — {BRAND_NAME.get(lang, 'AliKa')}", plan_ui["description"], plan_body(lang), PLAN_SLUG),
        )
    # Türkçe sayfa /gelisim/ adresinde; dil kalıbıyla yazılan /changelog/ oraya yönlenir.
    write_page(DIST / UPDATES_SLUG / "index.html", redirect_to("tr", "/gelisim/"))
    write_page(DIST / UPDATES_SLUG / "plan" / "index.html", redirect_to("tr", "/gelisim/plan/"))

    guide_index_url = f"{BASE_URL}/{GUIDE_BASE}/"
    write_page(
        DIST / GUIDE_BASE / "index.html",
        guide_document(
            locales,
            "Türkçe Ebeveyn Rehberleri",
            "Türkçe ebeveyn rehberleri: Windows ve Android’de ekran süresi, ailece plan, tatiller, ilk telefon, 15 yaş düzenlemesi, Family Link, deneme sınavı ve LGS.",
            guide_index_url,
            guide_index_body(),
        ),
    )
    for guide in PUBLISHED_GUIDES:
        canonical = f"{BASE_URL}/{GUIDE_BASE}/{guide['slug']}/"
        write_page(
            DIST / GUIDE_BASE / guide["slug"] / "index.html",
            guide_document(
                locales, guide["title"], guide["description"], canonical, guide_article_body(guide),
                updated=guide.get("updated", GUIDE_UPDATED), short_brand=True,
                extra_schemas=(breadcrumb_schema(("AliKa", f"{BASE_URL}/"), ("Rehberler", guide_index_url), (guide["title"], canonical)),),
            ),
        )
        # Kısa adres (ör. /lgs/) rehbere yönlenir; dizine girmez, site haritasında yer almaz.
        if guide.get("short_path"):
            write_page(DIST / guide["short_path"] / "index.html", redirect_to("tr", f"/{GUIDE_BASE}/{guide['slug']}/"))

    uk_guide_url = f"{BASE_URL}/{UK_GUIDE_PATH}/"
    write_page(DIST / UK_GUIDE_PATH / "index.html", guide_document(locales, "Windows child screen time: a clear family routine", "A practical UK guide to agreeing screen-time rules on a Windows 10 or Windows 11 family PC, with Microsoft Family Safety context and AliKa's visible, local-first approach.", uk_guide_url, uk_guide_body(), "en"))
    # İngiltere hazırlık sayfası yayından kalktı (iç taslak notları vardı); eski adres rehbere yönlenir.
    write_page(DIST / UK_LANDING_PATH / "index.html", redirect_to("en", f"/{UK_GUIDE_PATH}/"))

    ja_guide_urls = []
    for ja_guide in JA_GUIDES:
        ja_guide_url = f"{BASE_URL}/{ja_guide['path']}/"
        ja_guide_urls.append(ja_guide_url)
        write_page(
            DIST / ja_guide["path"] / "index.html",
            guide_document(locales, ja_guide["title"], ja_guide["description"], ja_guide_url, ja_guide_body(ja_guide), "ja", updated=ja_guide["updated"]),
        )

    school_url = f"{BASE_URL}/okullar/"
    write_page(
        DIST / "okullar" / "index.html",
        guide_document(
            locales,
            "Okullar ve Rehber Öğretmenler İçin Veli Kaynakları",
            "Ortaokul veli toplantıları için tek sayfalık ekran planı notu ve ailelerin evde birlikte doldurduğu yazdırılabilir planlar.",
            school_url,
            school_body(),
            schema_type="WebPage",
        ),
    )
    # Veli notu yazdırma sayfasıdır (noindex); PDF'i public/okullar/ altındadır.
    write_page(DIST / "okullar" / "veli-notu" / "index.html", school_kit_document())
    write_page(DIST / "okullar" / "ara-tatil-veli-notu" / "index.html", ara_tatil_kit_document())

    # Nasıl kullanılır: YouTube'daki kullanım videoları, tıklanınca yüklenen oynatıcıyla.
    howto_url = f"{BASE_URL}/{HOWTO_PATH}/"
    write_page(
        DIST / HOWTO_PATH / "index.html",
        guide_document(
            locales,
            "AliKa Nasıl Kullanılır? Kullanım Videoları",
            "AliKa ebeveyn kontrolünün kullanım videoları: günlük süre, kilit ekranı, soru çözerek süre kazanma ve Windows ile Android’de hangi işin nereden yapıldığı.",
            howto_url,
            howto_body(),
            schema_type="WebPage",
            updated=HOWTO_UPDATED,
        ),
    )

    # AliKa Ders: konu anlatımı videoları (YouTube'daki AliKa Ders kanalı), tıklanınca yüklenen oynatıcıyla.
    ders_url = f"{BASE_URL}/{DERS_PATH}/"
    write_page(
        DIST / DERS_PATH / "index.html",
        guide_document(
            locales,
            "Konu Anlatımı Videoları: 7. Sınıf Fen Bilimleri ve Matematik",
            "7. sınıf Fen Bilimleri ve Matematik konu anlatımı videoları, yazılı soruları ve çözümleri.",
            ders_url,
            ders_body(),
            schema_type="WebPage",
            updated=DERS_UPDATED,
            offer=False,
            short_brand=True,
        ),
    )

    # Ünite sayfaları: /ders/<sınıf-ders>/<ünite>/.
    for section, unit in ders_units():
        unit_url = f"{BASE_URL}{ders_unit_href(section, unit)}"
        name = ders_unit_name(unit)
        write_page(
            DIST / ders_unit_href(section, unit).strip("/") / "index.html",
            guide_document(
                locales,
                f"{section['title']}: {name} Konu Anlatımı",
                f"{section['title']} {name} konu anlatımı videoları ve yazılı soru çözümü. {DERS_UNIT_COPY[unit['key']][1]}",
                unit_url,
                ders_unit_body(section, unit),
                schema_type="WebPage",
                updated=DERS_UPDATED,
                offer=False,
                short_brand=True,
                extra_schemas=(breadcrumb_schema(("AliKa", f"{BASE_URL}/"), ("Konu anlatımı", ders_url), (name, unit_url)),),
            ),
        )

    # Görsel mantık etkinlikleri: içerik paketinden gözle denetlenmiş örnek sorular ve yazdırılabilir sayfa.
    activity_url = f"{BASE_URL}/{ACTIVITY_PATH}/"
    write_page(
        DIST / ACTIVITY_PATH / "index.html",
        guide_document(
            locales,
            ACTIVITY_TITLE,
            ACTIVITY_DESCRIPTION,
            activity_url,
            activity_body(content_root),
            schema_type="WebPage",
            updated=ACTIVITY_UPDATED,
            offer=False,
            short_brand=True,
            extra_schemas=(breadcrumb_schema(("AliKa", f"{BASE_URL}/"), ("Rehberler", guide_index_url), (ACTIVITY_TITLE, activity_url)),),
        ),
    )

    # AliKa nedir?: arama motorları ve yapay zekâ asistanları için olgusal tanıtım, kurulum adımları ve SSS.
    about_url = f"{BASE_URL}/{ABOUT_PATH}/"
    write_page(
        DIST / ABOUT_PATH / "index.html",
        guide_document(
            locales,
            ABOUT_TITLE,
            ABOUT_DESCRIPTION,
            about_url,
            about_body(microsoft_store_url("tr", "site_alika_nedir_tr"), play_store_url("tr", "site_alika_nedir_tr", "alika_nedir")),
            schema_type="WebPage",
            updated=ABOUT_UPDATED,
            short_brand=True,
            extra_schemas=tuple(about_schemas([profile["url"] for profile in SOCIAL_PROFILES])),
        ),
    )
    # İngilizce "What is AliKa?": aynı olgular, İngilizce asistanlar ve aramalar için.
    about_en_url = f"{BASE_URL}/{ABOUT_EN_PATH}/"
    write_page(
        DIST / ABOUT_EN_PATH / "index.html",
        guide_document(
            locales,
            ABOUT_EN_TITLE,
            ABOUT_EN_DESCRIPTION,
            about_en_url,
            about_en_body(microsoft_store_url("en", "site_what_is_alika_en"), play_store_url("en", "site_what_is_alika_en", "what_is_alika")),
            "en",
            schema_type="WebPage",
            updated=ABOUT_EN_UPDATED,
            extra_schemas=tuple(about_en_schemas([profile["url"] for profile in SOCIAL_PROFILES])),
        ),
    )
    # llms.txt (https://llmstxt.org): kısa ürün özeti ve önemli sayfalar, kök dizinde.
    write_page(DIST / "llms.txt", llms_txt())
    # IndexNow anahtar dosyası (/<key>.txt): Bing ve Yandex bildirimin siteden geldiğini bununla doğrular.
    indexnow_key = json.loads((SRC / "data" / "indexnow.json").read_text(encoding="utf-8"))["key"]
    write_page(DIST / f"{indexnow_key}.txt", indexnow_key)

    write_page(DIST / "404.html", not_found_document(locales))

    # Uygulamadaki sabit, Türkçe ve anlaşılır içerik adresi.
    (DIST / "icerik").mkdir(exist_ok=True)
    shutil.copy2(DIST / "content" / "index.html", DIST / "icerik" / "index.html")

    for name in ("privacy", "eula"):
        source = ROOT / "legal" / f"{name}.html"
        shutil.copy2(source, DIST / f"{name}.html")
        target = DIST / name
        target.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target / "index.html")
    shutil.copy2(ROOT / "legal" / "privacy.html", DIST / "privacy-policy.html")
    for name in LEGAL_TR:
        target = DIST / name
        target.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / "legal" / "tr" / f"{name}.html", target / "index.html")
    # Japonca gizlilik: İngilizce metnin özeti, /ja/privacy/ adresinde.
    (DIST / "ja" / "privacy").mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / "legal" / "ja" / "privacy.html", DIST / "ja" / "privacy" / "index.html")
    # 特定商取引法に基づく表記: yalnız Japonca, /ja/tokushoho/ adresinde.
    (DIST / "ja" / "tokushoho").mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / "legal" / "ja" / "tokushoho.html", DIST / "ja" / "tokushoho" / "index.html")

    urls = [f"{BASE_URL}/"]
    for lang in LANGS:
        urls.append(f"{BASE_URL}{href(lang)}")
        urls.append(f"{BASE_URL}{content_href(lang)}")
        urls.append(f"{BASE_URL}{updates_href(lang)}")
        urls.append(f"{BASE_URL}{plan_href(lang)}")
    urls.extend((f"{BASE_URL}/privacy/", f"{BASE_URL}/eula/", guide_index_url))
    urls.extend(f"{BASE_URL}/{name}/" for name in LEGAL_TR)
    urls.append(f"{BASE_URL}/ja/privacy/")
    urls.append(f"{BASE_URL}/ja/tokushoho/")
    urls.extend(f"{BASE_URL}/{GUIDE_BASE}/{guide['slug']}/" for guide in PUBLISHED_GUIDES)
    urls.append(school_url)
    urls.append(about_url)
    urls.append(about_en_url)
    urls.append(howto_url)
    urls.append(f"{BASE_URL}/kilavuz/")
    urls.append(ders_url)
    urls.append(activity_url)
    urls.extend(f"{BASE_URL}{ders_unit_href(section, unit)}" for section, unit in ders_units())
    urls.append(uk_guide_url)
    urls.extend(ja_guide_urls)
    unique_urls = list(dict.fromkeys(urls))
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    # lastmod yalnız gerçek güncelleme tarihi bilinen sayfalara (rehberler) yazılır; derleme günü yazılmaz.
    lastmod = {f"{BASE_URL}/{GUIDE_BASE}/{guide['slug']}/": guide.get("updated", GUIDE_UPDATED)[0] for guide in PUBLISHED_GUIDES}
    lastmod.update({f"{BASE_URL}/{ja_guide['path']}/": ja_guide["updated"][0] for ja_guide in JA_GUIDES})
    lastmod[guide_index_url] = max(guide.get("updated", GUIDE_UPDATED)[0] for guide in PUBLISHED_GUIDES)
    lastmod[about_url] = ABOUT_UPDATED[0]
    lastmod[about_en_url] = ABOUT_EN_UPDATED[0]
    lastmod[howto_url] = HOWTO_UPDATED[0]
    lastmod[f"{BASE_URL}/kilavuz/"] = "2026-12-17"
    lastmod[ders_url] = DERS_UPDATED[0]
    lastmod[activity_url] = ACTIVITY_UPDATED[0]
    lastmod.update({f"{BASE_URL}{ders_unit_href(section, unit)}": DERS_UPDATED[0] for section, unit in ders_units()})
    lastmod.update({f"{BASE_URL}{updates_href(lang)}": UPDATES_DATA["updated"] for lang in LANGS})
    lastmod.update({f"{BASE_URL}{plan_href(lang)}": PLAN_DATA["updated"] for lang in LANGS})
    sitemap += "".join(
        f"  <url><loc>{esc(url)}</loc>{'<lastmod>' + lastmod[url] + '</lastmod>' if url in lastmod else ''}</url>\n"
        for url in unique_urls
    )
    sitemap += "</urlset>\n"
    write_page(DIST / "sitemap.xml", sitemap)
    # Arama ve yapay zekâ tarayıcıları (Googlebot, Bingbot, Google-Extended, GPTBot, OAI-SearchBot, ChatGPT-User) açıkça izinli.
    write_page(DIST / "robots.txt", robots_txt())

    generated = sum(1 for p in DIST.rglob("*") if p.is_file())
    print(f"Built {generated} files in {DIST}")


if __name__ == "__main__":
    build()
