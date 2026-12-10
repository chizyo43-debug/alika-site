"""«AliKa nedir?» sayfası (/alika-nedir/), llms.txt ve robots.txt.

Amaç: arama motorlarının ve yapay zekâ asistanlarının (ChatGPT araması Bing'i, Gemini Google'ı kullanır)
AliKa'yı doğru anlatması için tek sayfada olgusal özet, sık sorulanlar ve kurulum adımları.

Kural: buradaki her bilgi sitenin mevcut metinlerinden alınır (src/home/i18n/tr.ts, tools/build.py
rehberleri ve HOWTO_GROUPS kullanım videoları). Yeni özellik, sayı ya da fiyat yazılmaz; fiyatı
mağaza sayfası gösterir. Gizli metin, kullanıcı yorumu ya da puan (AggregateRating/Review) eklenmez.
"""
from __future__ import annotations

import html
import json

BASE_URL = "https://www.alika.tr"
ABOUT_PATH = "alika-nedir"
ABOUT_UPDATED = ("2026-12-01", "1 Aralık 2026")
MICROSOFT_STORE_ID = "9N3P9F5ZKR5S"
MICROSOFT_STORE_PAGE = f"https://apps.microsoft.com/detail/{MICROSOFT_STORE_ID}"
PLAY_STORE_PAGE = "https://play.google.com/store/apps/details?id=com.alika.parental"
SUPPORT_EMAIL = "destek@alika.tr"

ABOUT_TITLE = "AliKa Nedir? Kısa Tanıtım, Kurulum ve Sık Sorulanlar"
ABOUT_DESCRIPTION = (
    "AliKa, Windows ve Android için ebeveyn kontrolü ve öğrenme uygulamasıdır: ekran süresini aile birlikte planlar, "
    "çocuk ders sorusu çözerek ebeveynin koyduğu sınır içinde ek süre kazanır. Platformlar, ücret, içerik, gizlilik ve kurulum."
)

# Tek paragraflık özet: sayfanın başında ve llms.txt'de aynı metin.
SUMMARY = (
    "AliKa, Windows ve Android için ebeveyn kontrolü ve öğrenme uygulamasıdır. "
    "Ebeveyn günlük ekran süresini, uygulama kurallarını, uyku saatini ve görevleri belirler; çocuk kalan süresini önceden görür. "
    "Süre bitince çocuk ders soruları çözerek, ebeveynin belirlediği kural ve günlük üst sınır içinde ek süre kazanabilir. "
    "Reklam yoktur, AliKa hesabı gerekmez, temel veriler cihazda kalır. "
    "Geliştiricisi ErenKa Software’dir; sloganı “Kısıtlamıyoruz, planlıyoruz.”"
)

FACTS = (
    ("Ne", "Ebeveyn kontrolü ve öğrenme uygulaması: ekran süresi planı + soru çözerek kontrollü ek süre."),
    ("Kimin", "ErenKa Software (AliKa ekibi). Destek: destek@alika.tr."),
    ("Platformlar", "Windows 10 ve Windows 11 (Microsoft Store); Android telefon ve tablet (Google Play); Android TV ve Windows ortak ekranda aile oyunları. iPhone, iPad ve Mac sürümü yok."),
    ("Ücret", "Ücretli. Windows: abonelik değil; Microsoft Store’dan tek seferlik satın alma, 7 gün ücretsiz deneme. Android: aile aboneliği, 14 gün ücretsiz deneme, 10 eşleşmiş aile cihazı. Windows satın alımı Android’i kapsamaz. Güncel fiyat mağaza sayfasında."),
    ("Yaş", "Uygulama 5–18 yaş içindir; dil, görünüm ve maskot yaşa göre değişir. Hazır ders içeriği ise yalnız ortaokul içindir (aşağıya bakın)."),
    ("Hazır içerik", "Türkiye ortaokul (5–8. sınıf) konu anlatımları ve soruları; 8. sınıf için LGS 2027 deneme paketi; 7. sınıf için LGS 2028 hazırlık paketi; Japonya ve Güney Kore ortaokul (7–9. sınıf) müfredatları; 6–10 yaş için görsel etkinlikler (ön sürüm). Dersler: Türkçe, Matematik, Fen Bilimleri, Sosyal Bilgiler (8. sınıfta T.C. İnkılap Tarihi ve Atatürkçülük), İngilizce, Din Kültürü ve Ahlak Bilgisi, Bilişim Teknolojileri ve Yazılım (5–6. sınıf) ya da Teknoloji ve Tasarım (7–8. sınıf). Lise (9–12. sınıf) hazır içeriği yok. Kendi sorularınızı Excel ya da CSV ile ekleyebilirsiniz."),
    ("Gizlilik", "Reklam ve üçüncü taraf takip yok; AliKa hesabı ya da e-posta kaydı yok; kullanım, profil ve öğrenme verileri cihazda kalır."),
    ("Bağlantı", "Aile cihazları aynı Wi‑Fi’da QR ya da kodla eşleşir; hesap ve bulut gerekmez; ev dışından uzaktan yönetim yok."),
)

FAQ = (
    (
        "AliKa nedir?",
        "AliKa, Windows ve Android için ebeveyn kontrolü ve öğrenme uygulamasıdır. Ebeveyn ekran süresini ve kuralları belirler; "
        "çocuk süresi bitince ders soruları çözerek, ebeveynin koyduğu sınır içinde ek süre kazanabilir. Amaç ekranı yasaklamak değil, "
        "ailece bilinen bir plan kurmaktır: “Kısıtlamıyoruz, planlıyoruz.”",
    ),
    (
        "AliKa’yı kim geliştiriyor?",
        "AliKa’yı ErenKa Software geliştirir. Hata bildirimi, öneri ve sorular için adres destek@alika.tr’dir. "
        "Bilinen sorunlar ve yoldaki güncellemeler alika.tr/gelisim sayfasında yayımlanır.",
    ),
    (
        "Hangi cihazlarda çalışır? iPhone sürümü var mı?",
        "Windows 10 ve Windows 11 bilgisayarlarda (Microsoft Store) ve Android telefon ve tabletlerde (Google Play) çalışır. "
        "Android TV ya da Windows bilgisayarın ekranı aile oyunları için ortak ekran olarak kullanılabilir. "
        "iPhone, iPad ve Mac sürümü yoktur; AliKa çocuğun Windows bilgisayarına ya da Android telefonuna veya tabletine kurulur.",
    ),
    (
        "Soru çözerek süre kazanma nasıl çalışır?",
        "Kural “1 dakika ek süre için gereken doğru cevap sayısı”dır: ebeveyn bu sayıyı ve günlük kazanılabilecek üst sınırı seçer. "
        "Çocuk soru çözer; doğru cevaplar bu kurala göre ek süreye dönüşür, yanlış cevap süre kazandırmaz ve ek süre günlük üst sınırı aşmaz. "
        "Android’de günlük soru sınırı ve üst üste yanlışlarda küçük bir süre cezası da açılabilir. Deneme sınavının sonuç karnesi ölçüm içindir, süre ödülü vermez.",
    ),
    (
        "Ücretli mi, deneme süresi var mı?",
        "Evet, AliKa ücretlidir ve her platform kendi mağazasından alınır. Windows sürümü abonelik değildir: Microsoft Store’dan tek seferlik satın alınır ve 7 gün ücretsiz denenebilir. "
        "Android’de aile aboneliği 14 gün ücretsiz denemeyle başlar ve 10 eşleşmiş aile cihazını kapsar; deneme bitmeden iptal edilirse ücret alınmaz. "
        "Windows satın alımı Android’i kapsamaz. Güncel fiyat mağaza sayfasında yazar.",
    ),
    (
        "Hangi dersler ve sınıflar için hazır içerik var?",
        "Türkiye ortaokul müfredatı (5–8. sınıf) için derslere göre konu anlatımları ve sorular, 8. sınıf için LGS 2027 deneme paketi, 7. sınıf için LGS 2028 hazırlık paketi (deneme formları ve ünite setleri); "
        "Dersler: Türkçe, Matematik, Fen Bilimleri, Sosyal Bilgiler (8. sınıfta T.C. İnkılap Tarihi ve Atatürkçülük), İngilizce, Din Kültürü ve Ahlak Bilgisi, Bilişim Teknolojileri ve Yazılım (5–6. sınıf) ya da Teknoloji ve Tasarım (7–8. sınıf). "
        "Japonya ortaokul (中学校 1–3, 7–9. sınıf, Japonca) ve Güney Kore ortaokul (중학교 1–3, 7–9. sınıf, Korece; 9. sınıf ön hazırlık) müfredatları. "
        "6–10 yaş için okuma gerektirmeyen görsel etkinlikler ön sürüm olarak indirilebilir. İlkokul ve lise ders içerikleri plan aşamasındadır; bugün lise (9–12. sınıf) için hazır içerik yoktur. "
        "Paketler alika.tr/icerik sayfasından indirilir; kendi sorularınızı Excel şablonuyla ya da CSV ile de ekleyebilirsiniz.",
    ),
    (
        "Hesap açmak gerekiyor mu? Veriler nereye gidiyor?",
        "AliKa hesabı ya da e-posta kaydı yoktur. Kullanım, profil ve öğrenme verileri cihazda kalır; uygulamada reklam, ürün telemetrisi ve üçüncü taraf takip yoktur. "
        "Android’de aile aboneliğini doğrulamak için yalnız sınırlı lisans bilgisi (rastgele cihaz kimliği ve abonelik durumu gibi) AliKa lisans hizmetine gider; "
        "çocuğa ait içerik, kullanım geçmişi ya da mesaj gitmez. Ayrıntılar gizlilik politikasındadır.",
    ),
    (
        "Çocuk AliKa’yı kapatabilir ya da kaldırabilir mi?",
        "Windows’ta Güvenli Mod açıkken çocuk standart hesaptadır; AliKa açılışta kendiliğinden başlar ve çocuk onu durduramaz ya da kaldıramaz, kaldırmak için Windows yönetici onayı gerekir. "
        "Android’de panel ve ayarlar ebeveyn PIN’iyle korunur; isteğe bağlı Ayar bekçisi açılırsa AliKa kaldırılmak ya da durdurulmak istendiğinde PIN sorar. Eksik bir izin olursa uygulama bunu açıkça gösterir.",
    ),
    (
        "AliKa çocuğu gizlice izler mi?",
        "Hayır. AliKa saklanmaz: kurulumda açık rıza istenir, çalışırken görünür bir gösterge vardır ve çocuk kalan süresini ve kuralı kendi ekranında görür. "
        "Amaç gizli gözetim değil, ailede herkesin bildiği şeffaf kurallardır.",
    ),
    (
        "Bilgisayar ve telefon birlikte çalışır mı?",
        "Evet. Windows ve Android cihazlar aynı Wi‑Fi ağında QR ya da kodla eşleşir; görevler, mesajlar ve kazanılan süre aile cihazları arasında gider. "
        "Aile ağı evin ağında şifreli çalışır, hesap ve bulut gerekmez. Ev dışından internet üzerinden uzaktan yönetim yoktur.",
    ),
    (
        "Google Family Link ya da Microsoft Family Safety’den farkı ne?",
        "Google Family Link ücretsizdir ve birçok aile için yeterlidir; Google’ın yardım sayfalarına göre ebeveyn ve çocuk için Google Hesabı ister, evden uzaktayken yönetim ve konum gibi özellikler sunar. "
        "Microsoft Family Safety de Microsoft hesabı ve aile grubuyla çalışan yerleşik bir seçenektir; AliKa bunların yerine geçme iddiasında değildir. "
        "AliKa ücretlidir, hesap açtırmaz, verileri cihazda tutar, ev dışından uzaktan yönetim ve konum sunmaz; farkı, çocuğun ders sorusu çözerek ek süre kazanması ve kuralın çocuk ekranında görünür olmasıdır. "
        "Yan yana karşılaştırma “Google Family Link ile AliKa arasındaki fark” rehberindedir.",
    ),
    (
        "Telefonu çocukla paylaşan ebeveyn ne yapabilir?",
        "Android’de “Çocuğa ver” ile kısıtlı bir oturum açılır: yalnız ebeveynin izin verdiği uygulamalar açılır, ebeveyn moduna PIN ile dönülür.",
    ),
    (
        "Kardeşler aynı bilgisayarı kullanıyorsa?",
        "Aynı Windows bilgisayarda her çocuğun kendi profili, süresi, kuralı ve raporu olur; anne ve baba için ayrı ebeveyn PIN’i tanımlanabilir.",
    ),
)

# Kurulum adımları: "AliKa Nasıl Kullanılır?" videolarının (a2, a3) özetinden.
HOWTO_WINDOWS = (
    ("Microsoft Store’dan yükleyin", "Çocuğun kullandığı Windows 10 ya da Windows 11 bilgisayarda Microsoft Store’dan AliKa’yı yükleyin; 7 günlük ücretsiz deneme buradan başlar."),
    ("Kurulum sihirbazını açın", "Uygulamayı ilk açtığınızda kurulum sihirbazı kendiliğinden başlar. Dili seçin."),
    ("Ebeveyn PIN’i ve kurtarma kodu", "Ebeveyn PIN’ini belirleyin; kurtarma kodunu bilgisayardan ayrı, güvenli bir yerde saklayın."),
    ("Rıza ve gizlilik", "Rıza ve gizlilik adımını okuyup onaylayın."),
    ("Çocuğun adı ve sınıfı", "Çocuğunuzun adını ve sınıfını girin; görünüm ve içerik buna göre ayarlanır."),
    ("Ekran süresi ve uyku saati", "Günlük ekran süresini ve uyku saatini belirleyin."),
    ("Soru çözerek süre kazanma", "1 dakika ek süre için gereken doğru cevap sayısını ve günlük üst sınırı seçin."),
    ("Uygulama ve internet korumaları", "Uygulama kurallarını, web korumasını ve güvenli aramayı ayarlayın."),
    ("Güvenli Mod", "Güvenli Mod’u açın: çocuk hesabı standart hesaba geçer ve çocuk AliKa’yı durduramaz ya da kaldıramaz."),
    ("Diğer cihazlar ve özet", "İsterseniz diğer aile cihazlarını bağlayın, özeti kontrol edin. Ebeveyn panelini sonradan görev çubuğundaki AliKa simgesine sağ tıklayıp “Ebeveyn Panelini Aç” ile ve PIN’inizle açarsınız."),
)
HOWTO_ANDROID = (
    ("Google Play’den yükleyin", "Çocuğun Android telefonuna ya da tabletine Google Play’den AliKa’yı yükleyin; aile aboneliği 14 günlük ücretsiz denemeyle başlar."),
    ("Dil ve “Bu telefon kimin?”", "Uygulamayı ilk açtığınızda kurulum kendiliğinden başlar. Dili seçin ve telefonun kime ait olduğunu belirtin."),
    ("Ebeveyn PIN’i ve kurtarma kodu", "Ebeveyn PIN’ini belirleyin; kurtarma kodunu telefondan ayrı, güvenli bir yerde saklayın."),
    ("Açık bilgilendirme", "AliKa’nın ne yaptığını anlatan açık bilgilendirmeyi okuyup onaylayın."),
    ("Çocuğun adı ve sınıfı", "Çocuğunuzun adını ve sınıfını girin."),
    ("Ekran süresi ve uyku saati", "Günlük ekran süresini ve uyku saatini belirleyin."),
    ("Soru çözerek süre kazanma", "1 dakika ek süre için gereken doğru cevap sayısını, günlük üst sınırı ve günlük soru sınırını seçin."),
    ("Uygulama ve internet korumaları", "Uygulama kurallarını ve web filtresini ayarlayın; filtre engellediğiniz siteleri kapatır, Google, YouTube ve Bing’de güvenli aramayı zorlar."),
    ("Gerekli izinler", "Kullanım erişimi, bildirim ve web filtresi için bir kez istenen VPN iznini verin; filtreleme cihazda yapılır, veri dışarı gönderilmez."),
    ("Diğer cihazlar ve özet", "İsterseniz ebeveyn telefonunu ve diğer aile cihazlarını aynı Wi‑Fi’da QR ya da kodla eşleştirin, özeti kontrol edin. Ebeveyn telefonunda kurulum 6 adımdır."),
)

# Sayfada ve llms.txt'de verilen önemli bağlantılar (adres, ad, kısa açıklama).
KEY_LINKS = (
    ("/", "Ana sayfa", "Özellikler, platformlar, ücretsiz deneme ve sık sorulanlar."),
    ("/nasil-kullanilir/", "Nasıl kullanılır", "Kurulum ve kullanım videoları; hangi işin Windows’ta ve Android’de hangi menüde olduğu."),
    ("/icerik/", "Hazır içerik", "Ders, LGS, ilkokul ve oyun paketleri; indirme ve uygulamaya ekleme."),
    ("/rehber/", "Ebeveyn rehberleri", "Windows ve Android’de ekran süresi, ailece plan, ilk telefon, Family Link farkı, evde LGS denemesi."),
    ("/rehber/evde-deneme-sinavi/", "Evde deneme sınavı", "Tarih, ders, soru sayısı ve süre seçimi; konu konu sonuç karnesi (5–8. sınıf)."),
    ("/rehber/lgs-hazirlik-evde-calisma-duzeni/", "LGS’ye hazırlık düzeni", "Haftalık plan, kısa tekrar, deneme günü ve sonuçtan konu seçme."),
    ("/rehber/evde-lgs-denemesi/", "Evde LGS denemesi", "İki oturumlu süreli prova, net hesaplayıcı ve takip tablosu."),
    ("/rehber/family-link-alika-farki/", "Google Family Link ile AliKa farkı", "Ücret, hesap, uzaktan yönetim, konum ve verinin yeri karşılaştırması."),
    ("/rehber/soru-cozerek-ekran-suresi-kazanma/", "Soru çözerek ekran süresi kazanma", "Ödül kuralı, günlük üst sınır ve yanlış cevap."),
    ("/ders/", "Konu anlatımı videoları", "7. sınıf Fen Bilimleri konu anlatımı videoları."),
    ("/etkinlikler/gorsel-mantik/", "Görsel mantık etkinlikleri", "6–10 yaş için cevaplı örnek sorular ve yazdırılabilir sayfa (ön sürüm paketten)."),
    ("/gelisim/", "Gelişim", "Bilinen sorunlar, yoldaki ve yayınlanan güncellemeler."),
    ("/okullar/", "Okullar için", "Veli toplantısı notu ve yazdırılabilir aile planları."),
    ("/gizlilik/", "Gizlilik politikası", "Hangi verinin cihazda kaldığı, neyin nereye gittiği."),
)


def _esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def _ld(value: dict) -> str:
    return '<script type="application/ld+json">' + json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + "</script>"


def about_schemas(social_urls: list[str]) -> list[str]:
    """Organization, SoftwareApplication, FAQPage ve iki HowTo; hepsi sayfada görünen metinle aynı."""
    page_url = f"{BASE_URL}/{ABOUT_PATH}/"
    org_id = f"{BASE_URL}/#organization"
    organization = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": org_id,
        "name": "ErenKa Software",
        "url": f"{BASE_URL}/",
        "logo": f"{BASE_URL}/assets/brand/alika-logo.png",
        "email": SUPPORT_EMAIL,
        "brand": {"@type": "Brand", "name": "AliKa"},
        "sameAs": social_urls,
    }
    app = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "AliKa Ebeveyn Kontrolü",
        "alternateName": ["AliKa", "AliKa Parental Control"],
        "description": SUMMARY,
        "url": page_url,
        "inLanguage": "tr",
        "applicationCategory": "UtilitiesApplication",
        "applicationSubCategory": "Parental control",
        "operatingSystem": "Windows 10, Windows 11, Android",
        "installUrl": [MICROSOFT_STORE_PAGE, PLAY_STORE_PAGE],
        "publisher": {"@id": org_id},
        "author": {"@id": org_id},
        "featureList": [
            "Çocuk ekran süresi, uyku saati ve uygulama kuralları",
            "Soru çözerek kontrollü ek süre kazanma",
            "Web filtresi ve güvenli arama",
            "Görevler ve ebeveyn onayı",
            "Ebeveyn raporları",
            "Şifreli yerel aile ağı",
            "Türkiye ortaokul (5–8. sınıf) hazır içerik ve LGS 2027 deneme paketi",
        ],
        "audience": {"@type": "PeopleAudience", "suggestedMinAge": 5, "suggestedMaxAge": 18},
    }
    faq = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "url": page_url,
        "inLanguage": "tr",
        "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
            for q, a in FAQ
        ],
    }

    def howto(name: str, anchor: str, steps: tuple[tuple[str, str], ...], supply: str) -> dict:
        return {
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": name,
            "inLanguage": "tr",
            "url": f"{page_url}#{anchor}",
            "tool": [{"@type": "HowToTool", "name": supply}],
            "step": [
                {"@type": "HowToStep", "position": i, "name": title, "text": text, "url": f"{page_url}#{anchor}-{i}"}
                for i, (title, text) in enumerate(steps, 1)
            ],
        }

    return [
        _ld(organization),
        _ld(app),
        _ld(faq),
        _ld(howto("AliKa Windows’a nasıl kurulur?", "kurulum-windows", HOWTO_WINDOWS, "Windows 10 ya da Windows 11 bilgisayar")),
        _ld(howto("AliKa Android’e nasıl kurulur?", "kurulum-android", HOWTO_ANDROID, "Android telefon ya da tablet")),
    ]


def about_body(store_url: str, play_url: str) -> str:
    facts = "".join(f"<tr><th scope=\"row\">{_esc(k)}</th><td>{_esc(v)}</td></tr>" for k, v in FACTS)

    def steps(anchor: str, items: tuple[tuple[str, str], ...]) -> str:
        return "".join(
            f'<li id="{anchor}-{i}"><strong>{_esc(title)}.</strong> {_esc(text)}</li>'
            for i, (title, text) in enumerate(items, 1)
        )

    faq = "".join(f"<section><h3>{_esc(q)}</h3><p>{_esc(a)}</p></section>" for q, a in FAQ)
    links = "".join(f'<li><a href="{path}">{_esc(name)}</a>: {_esc(text)}</li>' for path, name, text in KEY_LINKS)
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article about-page">
        <header>
          <p class="eyebrow">Kısa tanıtım · Windows ve Android</p>
          <h1>AliKa nedir?</h1>
          <p class="guide-lede">{_esc(SUMMARY)}</p>
        </header>
        <section aria-labelledby="ozet">
          <h2 id="ozet">Bir bakışta</h2>
          <table class="about-facts"><tbody>{facts}</tbody></table>
        </section>
        <section aria-labelledby="nasil-calisir">
          <h2 id="nasil-calisir">Nasıl çalışır?</h2>
          <ol>
            <li><strong>Kuralı birlikte koyun.</strong> Günlük süreyi, uygulamaları, uyku saatini ve görevleri ebeveyn belirler.</li>
            <li><strong>Plan görünür olur.</strong> Çocuk kalan süresini ve ne zaman duracağını önceden görür; sürpriz kesinti olmaz.</li>
            <li><strong>Soru çöz, süre kazan.</strong> Ebeveyn 1 dakika ek süre için gereken doğru cevap sayısını ve günlük üst sınırı seçer; ek süre bu sınırı aşmaz.</li>
            <li><strong>Haftayı konuşun.</strong> Raporlar kullanımı ve öğrenmeyi birlikte gösterir.</li>
          </ol>
        </section>
        <section class="inline-links" aria-labelledby="ogrenme-duzeni">
          <h2 id="ogrenme-duzeni">AliKa’nın öğrenme düzeni</h2>
          <p>Parçalar bu sırayla kullanılabilir; hepsini kullanmak zorunda değilsiniz.</p>
          <ol>
            <li><strong>Konu anlatımı.</strong> <a href="/ders/">7. sınıf Fen Bilimleri videoları</a> ve hazır <a href="/icerik/">ders paketlerindeki</a> notlar.</li>
            <li><strong>Soru.</strong> Çocuk soruları kendi ekranında çözer; küçük yaşlar için <a href="/etkinlikler/gorsel-mantik/">görsel mantık etkinlikleri</a> vardır.</li>
            <li><strong>Deneme.</strong> Tarihini ve derslerini sizin seçtiğiniz <a href="/rehber/evde-deneme-sinavi/">deneme sınavı</a> ya da <a href="/rehber/evde-lgs-denemesi/">LGS denemesi</a>.</li>
            <li><strong>Karne.</strong> Sonuçta konu konu doğru, yanlış ve boş görünür.</li>
            <li><strong>Tekrar.</strong> Zayıf çıkan konuları <a href="/rehber/lgs-hazirlik-evde-calisma-duzeni/">haftalık çalışma planına</a> siz eklersiniz.</li>
          </ol>
        </section>
        <section aria-labelledby="kurulum-windows">
          <h2 id="kurulum-windows">Windows’a kurulum</h2>
          <ol>{steps("kurulum-windows", HOWTO_WINDOWS)}</ol>
          <p><a class="button" href="{_esc(store_url)}" target="_blank" rel="noopener noreferrer">Microsoft Store’da AliKa</a></p>
        </section>
        <section aria-labelledby="kurulum-android">
          <h2 id="kurulum-android">Android’e kurulum</h2>
          <ol>{steps("kurulum-android", HOWTO_ANDROID)}</ol>
          <p><a class="button" href="{_esc(play_url)}" target="_blank" rel="noopener noreferrer">Google Play’de AliKa</a></p>
          <p>Kurulumun ve kullanımın videoları <a href="/nasil-kullanilir/">Nasıl kullanılır</a> sayfasında. Hazır ders paketlerini <a href="/icerik/">İçerik</a> sayfasından indirip Windows ebeveyn panelinden ekleyip kullanıma açarsınız.</p>
        </section>
        <section aria-labelledby="sss">
          <h2 id="sss">Sık sorulanlar</h2>
          {faq}
        </section>
        <section aria-labelledby="baglantilar">
          <h2 id="baglantilar">Önemli sayfalar</h2>
          <ul>{links}</ul>
        </section>
        <aside class="guide-disclosure"><strong>Açıklık notu:</strong> Bu sayfa AliKa’nın geliştiricisi ErenKa Software tarafından hazırlanmıştır ve yalnız ürünün bugünkü durumunu anlatır. Fiyatlar mağaza sayfalarında yazar. Sorularınız için <a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>. Son güncelleme: {ABOUT_UPDATED[1]}.</aside>
      </article>
    </main>
    """


def llms_txt() -> str:
    """https://llmstxt.org biçimi: başlık, kısa özet, ayrıntı ve bağlantı listeleri. Yalnız olgusal bilgi."""
    facts = "\n".join(f"- {k}: {v}" for k, v in FACTS)
    links = "\n".join(f"- [{name}]({BASE_URL}{path}): {text}" for path, name, text in KEY_LINKS)
    return f"""# AliKa

> {SUMMARY}

AliKa (Türkçe marka adı: AliKa Ebeveyn Kontrolü; İngilizce: AliKa Parental Control) is a paid parental control and learning app for Windows 10/11 and Android, made by ErenKa Software. Parents set daily screen time, app rules, bedtime and tasks; the child sees the plan and can earn limited extra time by answering school questions under a rule and daily cap the parent sets. No ads, no AliKa account, core data stays on the device. There is no iPhone, iPad or Mac version.

Key facts that are often confused:

- Pricing: the Windows version is NOT a subscription; it is a one-time purchase in the Microsoft Store (7-day free trial). Android is a family subscription in Google Play (14-day free trial, 10 paired family devices). The Windows purchase does not include Android.
- Reward rule: the parent sets how many correct answers are needed for 1 minute of extra time, plus a daily cap. Wrong answers never earn time.
- Ages vs. grades: the app is designed for ages 5–18, but ready-made school content covers middle school only: Türkiye grades 5–8 (Turkish curriculum, LGS exam practice), Japan and South Korea grades 7–9. There is no high-school (grades 9–12) content for Türkiye.
- No remote management from outside the home and no location tracking; family devices pair on the same Wi‑Fi.

## Bir bakışta

{facts}

## Ayrıntılı tanıtım

- [AliKa nedir? Kısa tanıtım, kurulum ve sık sorulanlar]({BASE_URL}/{ABOUT_PATH}/): Olgusal özet, Windows ve Android kurulum adımları, sık sorulanlar.

## Önemli sayfalar

{links}

## İndirme

- [Microsoft Store (Windows 10/11)]({MICROSOFT_STORE_PAGE}): Tek seferlik satın alma, 7 gün ücretsiz deneme.
- [Google Play (Android)]({PLAY_STORE_PAGE}): Aile aboneliği, 14 gün ücretsiz deneme, 10 eşleşmiş aile cihazı.

## Optional

- [English home page]({BASE_URL}/en/): Product overview in English.
- [日本語]({BASE_URL}/ja/): 日本語のトップページ.
- [한국어]({BASE_URL}/ko/): 한국어 홈페이지.
- [Kullanım koşulları]({BASE_URL}/kullanim-kosullari/)

İletişim: {SUPPORT_EMAIL}
"""


# Arama ve yapay zekâ tarayıcıları açıkça izinli; geri kalan herkes için de site açıktır.
ALLOWED_CRAWLERS = ("Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User")


def robots_txt() -> str:
    groups = "".join(f"User-agent: {name}\nAllow: /\n\n" for name in ALLOWED_CRAWLERS)
    return f"{groups}User-agent: *\nAllow: /\n\nSitemap: {BASE_URL}/sitemap.xml\n"
