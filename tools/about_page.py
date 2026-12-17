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
    ("/kilavuz/", "Görsel kullanım kılavuzu", "Windows, Android ve TV ayarlarını arayın. Basacağınız düğmeyi AliKa ekranında görün."),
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


# ---------------------------------------------------------------------------------------------
# İngilizce sürüm (/en/what-is-alika/). Kaynak: src/home/i18n/en.ts ve yukarıdaki Türkçe olguların
# birebir çevirisi. İngilizce asistanlar AliKa'yı tanımıyordu (GEO ölçümü, 10 Ara 2026); bu sayfa
# özellikle "hazır içerik kimin için" sorusunu açık yazar. Yeni olgu eklenmez.
# ---------------------------------------------------------------------------------------------
ABOUT_EN_PATH = "en/what-is-alika"
ABOUT_EN_UPDATED = ("2026-12-10", "10 December 2026")
ABOUT_EN_TITLE = "What Is AliKa? Overview, Setup and FAQ"
ABOUT_EN_DESCRIPTION = (
    "AliKa is a parental control and learning app for Windows and Android: the family plans screen time together, "
    "and the child can earn limited extra time by answering school questions. Platforms, pricing, content, privacy and setup."
)

SUMMARY_EN = (
    "AliKa is a parental control and learning app for Windows and Android. "
    "The parent sets daily screen time, app rules, bedtime and tasks; the child sees the remaining time in advance. "
    "When time runs out, the child can earn extra time by answering school questions, within a rule and a daily cap the parent sets. "
    "There are no ads, no AliKa account is needed and core data stays on the device. "
    "Ready-made lessons cover middle school in Türkiye (grades 5–8, in Turkish), Japan and South Korea (grades 7–9). "
    "AliKa is made by ErenKa Software; its slogan is “We don’t restrict, we plan.”"
)

FACTS_EN = (
    ("What", "A parental control and learning app: a screen-time plan plus controlled extra time earned by answering questions."),
    ("Who", "ErenKa Software (the AliKa team). Support: destek@alika.tr."),
    ("Platforms", "Windows 10 and Windows 11 (Microsoft Store); Android phones and tablets (Google Play); Android TV and the Windows shared screen for family games. There is no iPhone, iPad or Mac version."),
    ("Price", "Paid. Windows: not a subscription; a one-time purchase in the Microsoft Store with a 7-day free trial. Android: a family subscription in Google Play with a 14-day free trial, covering 10 paired family devices. The Windows purchase does not include Android. The current price for your country is on the store page."),
    ("Ages", "The app is for ages 5–18; language, look and mascot change with age. Ready-made lessons are for middle school only (see below)."),
    ("Ready-made content", "Türkiye middle school (grades 5–8, Turkish curriculum, in Turkish): topic explanations and questions, the LGS 2027 practice exam pack for grade 8 and an LGS 2028 preparation pack for grade 7 (LGS is Türkiye’s high-school entrance exam). Japan middle school (中学校 years 1–3, shown as grades 7–9, in Japanese). South Korea middle school (중학교 years 1–3, shown as grades 7–9, in Korean; grade 9 is a preview). Visual activities for ages 6–10 that need no reading (preview). Math practice questions are generated inside the app. There is no high-school (grades 9–12) content, and the curricula of other countries (for example the UK or the US) are not available yet. You can add your own questions with Excel or CSV."),
    ("Privacy", "No ads and no third-party trackers; no AliKa account or email sign-up; usage, profile and learning data stay on the device."),
    ("Connection", "Family devices pair on the same Wi‑Fi with a QR code or a code; no account or cloud is needed; there is no remote management from outside the home."),
)

FAQ_EN = (
    (
        "What is AliKa?",
        "AliKa is a parental control and learning app for Windows and Android. The parent sets screen time and rules; "
        "when time runs out, the child can earn extra time by answering school questions, within a limit the parent sets. "
        "The aim is not to ban screens but to agree on a plan the whole family knows: “We don’t restrict, we plan.”",
    ),
    (
        "Who makes AliKa?",
        "AliKa is made by ErenKa Software. For bug reports, ideas and questions, write to destek@alika.tr. "
        "Known issues and upcoming updates are published on the Updates page (alika.tr/en/changelog/).",
    ),
    (
        "Which devices does it run on? Is there an iPhone version?",
        "AliKa runs on Windows 10 and Windows 11 computers (Microsoft Store) and on Android phones and tablets (Google Play). "
        "An Android TV or the screen of a Windows computer can be used as a shared screen for family games. "
        "There is no iPhone, iPad or Mac version; AliKa is installed on the child’s Windows PC or Android phone or tablet.",
    ),
    (
        "How does earning time by answering questions work?",
        "The rule is “the number of correct answers needed for 1 minute of extra time”: the parent chooses this number and the daily earning cap. "
        "The child answers questions; correct answers turn into extra time under this rule, wrong answers never earn time and extra time never goes past the daily cap. "
        "On Android, a daily question limit and a small time penalty for repeated wrong answers can also be turned on. The result report of a practice exam is for measuring progress and does not award time.",
    ),
    (
        "Is it paid, and is there a free trial?",
        "Yes, AliKa is paid, and each platform is bought from its own store. The Windows version is not a subscription: it is a one-time purchase in the Microsoft Store and can be tried free for 7 days. "
        "On Android, the family subscription starts with a 14-day free trial and covers 10 paired family devices; if you cancel before the trial ends, you are not charged. "
        "The Windows purchase does not include Android. The current price for your country is on the store page.",
    ),
    (
        "Which subjects and grades have ready-made content?",
        "For the Turkish middle-school curriculum (grades 5–8, in Turkish): topic explanations and questions by subject, the LGS 2027 practice exam pack for grade 8 and an LGS 2028 preparation pack for grade 7 (practice exam forms and unit sets). "
        "The Turkish subjects are Turkish, Mathematics, Science, Social Studies (in grade 8: History of the Turkish Revolution and Kemalism), English, Religious Culture and Ethics, and Information Technologies and Software (grades 5–6) or Technology and Design (grades 7–8). "
        "Also available: the Japanese middle-school curriculum (中学校 years 1–3, shown as grades 7–9, in Japanese) and the South Korean middle-school curriculum (중학교 years 1–3, shown as grades 7–9, in Korean; grade 9 is a preview). "
        "Visual activities for ages 6–10 that need no reading are available as a preview, and math practice questions are generated inside the app. "
        "Primary and high-school subject content and the curricula of other countries are in the planning stage; today there is no high-school (grades 9–12) content. "
        "Packs are downloaded from the Content page (alika.tr/en/content/); you can also add your own questions with the Excel template or CSV.",
    ),
    (
        "Is AliKa useful outside Türkiye?",
        "The parental control part (screen time, app rules, bedtime, web filter, tasks and reports) does not depend on a curriculum. "
        "Ready-made lessons exist only for Türkiye, Japan and South Korea; families elsewhere can add their own questions with Excel or CSV and use the math practice questions generated inside the app. "
        "The setup videos are in Turkish for now; the steps are the same in every language.",
    ),
    (
        "Do I need an account? Where does the data go?",
        "There is no AliKa account or email sign-up. Usage, profile and learning data stay on the device; the app has no ads, no product telemetry and no third-party trackers. "
        "On Android, only limited license information (such as a random device ID and the subscription status) goes to the AliKa licensing service to verify the family subscription; "
        "no child content, usage history or messages are sent. Details are in the privacy policy.",
    ),
    (
        "Can my child stop or uninstall AliKa?",
        "On Windows, with Safe Mode on, the child uses a standard account; AliKa starts automatically at startup and the child cannot stop or uninstall it. Removing it needs Windows administrator approval. "
        "On Android, the panel and settings are protected by the parent PIN; if a permission is missing, the app shows it clearly.",
    ),
    (
        "Does AliKa secretly monitor my child?",
        "No. AliKa does not hide: setup asks for clear consent, a visible indicator shows while it runs, and the child sees the remaining time and the rule on their own screen. "
        "The goal is not secret surveillance but transparent rules that everyone in the family knows.",
    ),
    (
        "Do the computer and the phone work together?",
        "Yes. Windows and Android devices pair on the same Wi‑Fi with a QR code or a code; tasks, messages and earned time move between family devices. "
        "The family network runs encrypted on your home network, with no account or cloud. There is no remote management over the internet from outside the home.",
    ),
    (
        "How is it different from Google Family Link or Microsoft Family Safety?",
        "Google Family Link is free and is enough for many families; according to Google’s help pages it needs a Google Account for the parent and the child and offers features such as management from away from home and location. "
        "Microsoft Family Safety is a built-in option that works with a Microsoft account and a family group. AliKa does not claim to replace them. "
        "AliKa is paid, needs no account, keeps data on the device and offers no remote management or location; its difference is that the child earns extra time by answering school questions and the rule is visible on the child’s screen.",
    ),
    (
        "What if a parent shares their own phone with the child?",
        "On Android, “Hand to child” opens a restricted session: only the apps the parent allows can open, and the parent returns to parent mode with the PIN.",
    ),
    (
        "What if siblings share one computer?",
        "On one Windows PC, each child has their own profile, time, rules and reports; each parent can have a separate parent PIN.",
    ),
)

HOWTO_WINDOWS_EN = (
    ("Install from the Microsoft Store", "On the Windows 10 or Windows 11 computer your child uses, install AliKa from the Microsoft Store; the 7-day free trial starts here."),
    ("Open the setup wizard", "The setup wizard starts by itself the first time you open the app. Choose the language."),
    ("Parent PIN and recovery code", "Set the parent PIN; keep the recovery code somewhere safe, away from the computer."),
    ("Consent and privacy", "Read and confirm the consent and privacy step."),
    ("Child’s name and grade", "Enter your child’s name and grade; the look and content adjust to it."),
    ("Screen time and bedtime", "Set daily screen time and bedtime."),
    ("Earning time with questions", "Choose the number of correct answers needed for 1 minute of extra time and the daily cap."),
    ("App and internet protection", "Set app rules, web protection and safe search."),
    ("Safe Mode", "Turn on Safe Mode: the child’s account becomes a standard account and the child cannot stop or uninstall AliKa."),
    ("Other devices and summary", "Connect other family devices if you like and check the summary. Later, open the parent panel by right-clicking the AliKa icon on the taskbar and choosing to open the parent panel, then entering your PIN."),
)
HOWTO_ANDROID_EN = (
    ("Install from Google Play", "Install AliKa from Google Play on your child’s Android phone or tablet; the family subscription starts with a 14-day free trial."),
    ("Language and “Whose phone is this?”", "Setup starts by itself the first time you open the app. Choose the language and say whose phone it is."),
    ("Parent PIN and recovery code", "Set the parent PIN; keep the recovery code somewhere safe, away from the phone."),
    ("Clear disclosure", "Read and confirm the clear disclosure of what AliKa does."),
    ("Child’s name and grade", "Enter your child’s name and grade."),
    ("Screen time and bedtime", "Set daily screen time and bedtime."),
    ("Earning time with questions", "Choose the number of correct answers needed for 1 minute of extra time, the daily cap and the daily question limit."),
    ("App and internet protection", "Set app rules and the web filter; the filter blocks the sites you choose and enforces safe search on Google, YouTube and Bing."),
    ("Required permissions", "Grant usage access, notifications and the VPN permission the web filter asks for once; filtering happens on the device and no data is sent out."),
    ("Other devices and summary", "If you like, pair the parent phone and other family devices on the same Wi‑Fi with a QR code or a code, and check the summary. Setup on the parent phone takes 6 steps."),
)

KEY_LINKS_EN = (
    ("/kilavuz/guide.html?lang=en", "Visual guide", "Find controls on Windows, Android and TV screens."),
    ("/en/", "English home page", "Features, platforms, free trial and FAQ."),
    ("/en/content/", "Ready-made content", "Lesson, LGS, primary and game packs; downloading and adding them to the app."),
    ("/en/guides/windows-child-screen-time/", "Windows child screen-time guide", "Agreeing screen-time rules on a Windows 10 or Windows 11 family PC."),
    ("/en/changelog/", "Updates", "Known issues, upcoming and released updates."),
    ("/privacy/", "Privacy policy", "Which data stays on the device and what goes where."),
    ("/alika-nedir/", "AliKa nedir? (Turkish)", "The same overview in Turkish, with links to Turkish guides and setup videos."),
)


def _esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def _ld(value: dict) -> str:
    return '<script type="application/ld+json">' + json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + "</script>"


def about_schemas(social_urls: list[str]) -> list[str]:
    """Organization, SoftwareApplication, FAQPage ve iki HowTo; hepsi sayfada görünen metinle aynı."""
    return _schemas(
        social_urls,
        page_url=f"{BASE_URL}/{ABOUT_PATH}/",
        lang="tr",
        app_name="AliKa Ebeveyn Kontrolü",
        alternate_names=["AliKa", "AliKa Parental Control"],
        summary=SUMMARY,
        features=[
            "Çocuk ekran süresi, uyku saati ve uygulama kuralları",
            "Soru çözerek kontrollü ek süre kazanma",
            "Web filtresi ve güvenli arama",
            "Görevler ve ebeveyn onayı",
            "Ebeveyn raporları",
            "Şifreli yerel aile ağı",
            "Türkiye ortaokul (5–8. sınıf) hazır içerik ve LGS 2027 deneme paketi",
        ],
        faq=FAQ,
        howtos=(
            ("AliKa Windows’a nasıl kurulur?", "kurulum-windows", HOWTO_WINDOWS, "Windows 10 ya da Windows 11 bilgisayar"),
            ("AliKa Android’e nasıl kurulur?", "kurulum-android", HOWTO_ANDROID, "Android telefon ya da tablet"),
        ),
    )


def _schemas(
    social_urls: list[str],
    *,
    page_url: str,
    lang: str,
    app_name: str,
    alternate_names: list[str],
    summary: str,
    features: list[str],
    faq: tuple[tuple[str, str], ...],
    howtos: tuple[tuple[str, str, tuple[tuple[str, str], ...], str], ...],
) -> list[str]:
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
        "name": app_name,
        "alternateName": alternate_names,
        "description": summary,
        "url": page_url,
        "inLanguage": lang,
        "applicationCategory": "UtilitiesApplication",
        "applicationSubCategory": "Parental control",
        "operatingSystem": "Windows 10, Windows 11, Android",
        "installUrl": [MICROSOFT_STORE_PAGE, PLAY_STORE_PAGE],
        "publisher": {"@id": org_id},
        "author": {"@id": org_id},
        "featureList": features,
        "audience": {"@type": "PeopleAudience", "suggestedMinAge": 5, "suggestedMaxAge": 18},
    }
    faq_schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "url": page_url,
        "inLanguage": lang,
        "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
            for q, a in faq
        ],
    }

    def howto(name: str, anchor: str, steps: tuple[tuple[str, str], ...], supply: str) -> dict:
        return {
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": name,
            "inLanguage": lang,
            "url": f"{page_url}#{anchor}",
            "tool": [{"@type": "HowToTool", "name": supply}],
            "step": [
                {"@type": "HowToStep", "position": i, "name": title, "text": text, "url": f"{page_url}#{anchor}-{i}"}
                for i, (title, text) in enumerate(steps, 1)
            ],
        }

    return [_ld(organization), _ld(app), _ld(faq_schema)] + [_ld(howto(*item)) for item in howtos]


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
          <p lang="en">English: <a href="/{ABOUT_EN_PATH}/">What is AliKa?</a></p>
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


def about_en_schemas(social_urls: list[str]) -> list[str]:
    """İngilizce sayfanın şemaları: Türkçe sayfayla aynı yapı, aynı Organization @id."""
    return _schemas(
        social_urls,
        page_url=f"{BASE_URL}/{ABOUT_EN_PATH}/",
        lang="en",
        app_name="AliKa Parental Control",
        alternate_names=["AliKa", "AliKa Ebeveyn Kontrolü"],
        summary=SUMMARY_EN,
        features=[
            "Child screen time, bedtime and app rules",
            "Controlled extra time earned by answering questions",
            "Web filter and safe search",
            "Tasks and parent approval",
            "Parent reports",
            "Encrypted local family network",
            "Ready-made middle-school content for Türkiye (grades 5–8), Japan and South Korea (grades 7–9)",
        ],
        faq=FAQ_EN,
        howtos=(
            ("How to install AliKa on Windows", "setup-windows", HOWTO_WINDOWS_EN, "A Windows 10 or Windows 11 computer"),
            ("How to install AliKa on Android", "setup-android", HOWTO_ANDROID_EN, "An Android phone or tablet"),
        ),
    )


def about_en_body(store_url: str, play_url: str) -> str:
    facts = "".join(f"<tr><th scope=\"row\">{_esc(k)}</th><td>{_esc(v)}</td></tr>" for k, v in FACTS_EN)

    def steps(anchor: str, items: tuple[tuple[str, str], ...]) -> str:
        return "".join(
            f'<li id="{anchor}-{i}"><strong>{_esc(title)}.</strong> {_esc(text)}</li>'
            for i, (title, text) in enumerate(items, 1)
        )

    faq = "".join(f"<section><h3>{_esc(q)}</h3><p>{_esc(a)}</p></section>" for q, a in FAQ_EN)
    links = "".join(f'<li><a href="{path}">{_esc(name)}</a>: {_esc(text)}</li>' for path, name, text in KEY_LINKS_EN)
    return f"""
    <main id="main" class="guide-main">
      <article class="guide-article about-page">
        <header>
          <p class="eyebrow">Overview · Windows and Android</p>
          <h1>What is AliKa?</h1>
          <p class="guide-lede">{_esc(SUMMARY_EN)}</p>
          <p lang="tr">Türkçe: <a href="/{ABOUT_PATH}/">AliKa nedir?</a></p>
        </header>
        <section aria-labelledby="at-a-glance">
          <h2 id="at-a-glance">At a glance</h2>
          <table class="about-facts"><tbody>{facts}</tbody></table>
        </section>
        <section aria-labelledby="how-it-works">
          <h2 id="how-it-works">How does it work?</h2>
          <ol>
            <li><strong>Agree on the rule.</strong> The parent sets daily time, apps, bedtime and tasks.</li>
            <li><strong>The plan is visible.</strong> The child sees the remaining time and when to stop in advance; no surprise cut-offs.</li>
            <li><strong>Answer questions, earn time.</strong> The parent chooses how many correct answers 1 minute of extra time takes and the daily cap; extra time never goes past that cap.</li>
            <li><strong>Talk about the week.</strong> Reports show usage and learning together.</li>
          </ol>
        </section>
        <section aria-labelledby="setup-windows">
          <h2 id="setup-windows">Setup on Windows</h2>
          <ol>{steps("setup-windows", HOWTO_WINDOWS_EN)}</ol>
          <p><a class="button" href="{_esc(store_url)}" target="_blank" rel="noopener noreferrer">AliKa in the Microsoft Store</a></p>
        </section>
        <section aria-labelledby="setup-android">
          <h2 id="setup-android">Setup on Android</h2>
          <ol>{steps("setup-android", HOWTO_ANDROID_EN)}</ol>
          <p><a class="button" href="{_esc(play_url)}" target="_blank" rel="noopener noreferrer">AliKa on Google Play</a></p>
          <p>Ready-made lesson packs are downloaded from the <a href="/en/content/">Content</a> page and added from the Windows parent panel.</p>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">Frequently asked questions</h2>
          {faq}
        </section>
        <section aria-labelledby="key-pages">
          <h2 id="key-pages">Key pages</h2>
          <ul>{links}</ul>
        </section>
        <aside class="guide-disclosure"><strong>Disclosure:</strong> This page is written by ErenKa Software, the maker of AliKa, and only describes the product as it is today. Prices are shown on the store pages. Questions: <a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>. Last updated: {ABOUT_EN_UPDATED[1]}.</aside>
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

Full English overview, setup steps and FAQ: [What is AliKa?]({BASE_URL}/{ABOUT_EN_PATH}/)

## Bir bakışta

{facts}

## Ayrıntılı tanıtım

- [AliKa nedir? Kısa tanıtım, kurulum ve sık sorulanlar]({BASE_URL}/{ABOUT_PATH}/): Olgusal özet, Windows ve Android kurulum adımları, sık sorulanlar.
- [What is AliKa? Overview, setup and FAQ (English)]({BASE_URL}/{ABOUT_EN_PATH}/): The same overview in English.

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
