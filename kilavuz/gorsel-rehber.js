'use strict';
// Adımların numarası platforma göre süzmeden önceki sıradır. Aynı görüntü
// birden fazla galeride kullanılabildiği için işareti adıyla birlikte seç.
const guideTargets = {
  win: {
    kurulum: {
      3: ['wk-46', 'Günlük süre'],
      4: ['wk-69', 'Güvenli Mod'],
      7: ['w-146', 'Kurulum sihirbazı'],
      8: ['wk-46', 'Günlük süre']
    },
    bugun: {
      1: ['windows-panel-bugun', 'Kalan süre'],
      2: ['windows-panel-bugun', 'Bugünkü hak'],
      4: ['windows-panel-bugun', 'En çok açılanlar'],
      5: ['windows-panel-bugun', 'Bugünkü hak'],
      6: ['w-146', 'Gelişmiş']
    },
    profil: {
      1: ['w-122', 'Yeni çocuk bilgileri'],
      2: ['w-122', 'Ebeveynler'],
      3: ['w-130', 'Yaş grubu'],
      7: ['w-122', 'Düzenle'],
      8: ['w-122', 'Arşivle'],
      9: ['w-122', 'Ebeveynler'],
      10: ['w-130', 'Yaş grubu']
    },
    cocuk: {
      2: ['windows-soru-coz', 'Cevap seçenekleri'],
      3: ['windows-soru-coz', 'Günlük ödül']
    },
    cocuktan: {
      1: ['windows-gorevler', 'Kitap görevi'],
      2: ['windows-gorevler', 'Ekran dışı görev']
    },
    calisma: {
      3: ['windows-soru-coz', 'Soru alanı'],
      4: ['windows-soru-coz', 'Soru alanı'],
      9: ['windows-soru-coz', 'Soru alanı']
    },
    gunluk: {
      1: ['windows-kurallar', 'Her gün verilen süre'],
      2: ['windows-kurallar', 'Bir günde en fazla'],
      3: ['windows-kurallar', 'Haftalık tablo'],
      7: ['windows-kurallar', 'Her gün verilen süre'],
      8: ['windows-kurallar', 'Her gün verilen süre'],
      9: ['windows-kurallar', 'Her gün verilen süre']
    },
    uyku: {
      1: ['windows-kurallar', 'Başlangıç'],
      2: ['windows-kurallar', 'Bitiş'],
      3: ['windows-kurallar', 'PIN ile geçici açma'],
      4: ['windows-kurallar', 'Uyku saati'],
      5: ['windows-kurallar', 'PIN ile geçici açma']
    },
    takvim: {
      1: ['w-20', 'Profil takvimi'],
      2: ['w-20', 'Takvim dışında'],
      5: ['w-20', 'Tarih aralığı'],
      6: ['w-20', 'Tarih aralığı ekle']
    },
    havuz: {
      2: ['windows-panel-bugun', 'Süre havuzu']
    },
    hediye: {
      1: ['w-66', 'Ek süre nereye'],
      2: ['w-66', 'Bugünkü ek süreler'],
      4: ['windows-kurallar', 'Her gün verilen süre'],
      5: ['w-66', 'Eklenecek dakika'],
      6: ['w-66', 'Sıfırla']
    },
    oyun: {
      1: ['w-28', 'Uygulama ekle'],
      2: ['w-28', 'Uygulama ekle'],
      4: ['w-28', 'Uygulama engelle'],
      5: ['w-28', 'Yeni uygulamalar'],
      7: ['w-28', 'Uygulama ekle']
    },
    web: {
      1: ['w-28', 'Site adresi'],
      2: ['wk-61', 'Güvenli arama'],
      4: ['w-28', 'Web filtresi'],
      6: ['w-28', 'Site adresi']
    },
    odul: {
      1: ['w-13', 'Bir dakika için doğru sayısı'],
      2: ['w-13', 'Günlük kazanç'],
      3: ['windows-kurallar', 'Sorular'],
      4: ['windows-kurallar', 'Sorular'],
      7: ['windows-kurallar', 'Sorular']
    },
    yanlis: {
      1: ['masaustu-yanlis', 'Soru başına süre sınırı'],
      2: ['masaustu-yanlis', 'Kaç yanlışta ceza'],
      4: ['masaustu-ortalama', 'Günlük ortalamaya göre ödül'],
      5: ['masaustu-yanlis', 'Süre (saniye)'],
      6: ['masaustu-ortalama', 'Günlük ortalamaya göre ödül']
    },
    banka: {
      1: ['w-50', 'Soru ekle'],
      2: ['w-50', 'Toplu ekle'],
      4: ['w-50', 'Soru ekle'],
      7: ['w-50', 'Toplu ekle'],
      8: ['w-50', 'Toplu ekle']
    },
    aktar: {
      1: ['w-73', 'Ders Arşivi'],
      2: ['w-73', 'İçerik Ekle'],
      3: ['w-73', 'İçerik Ekle'],
      4: ['w-50', 'Toplu ekle']
    },
    kutuphane: {
      1: ['w-73', 'Ders Arşivi'],
      2: ['w-73', 'Araçlar'],
      5: ['w-50', 'Öğrenilen konular ve soru kapsamı'],
      7: ['w-73', 'Onay Bekleyenler'],
      9: ['w-73', 'Diğer İçerikler']
    },
    gorev: {
      1: ['windows-gorevler', 'Görev adı'],
      2: ['windows-gorevler', 'Bugün verilen ödül'],
      7: ['windows-gorevler', 'Görev türü'],
      8: ['windows-gorevler', 'Görevler'],
      9: ['windows-gorevler', 'Atanmış görev']
    },
    ders: {
      1: ['w-43', 'Ders ekle'],
      2: ['w-43', 'Takvim dilimi ekle'],
      3: ['w-43', 'Zayıf konu eşiği'],
      4: ['w-43', 'Zayıf konu seti yazdır'],
      6: ['w-43', 'Takvim dilimi ekle'],
      7: ['w-43', 'Zayıf konu eşiği']
    },
    odak: {
      1: ['masaustu-odak', 'Odak Modu'],
      2: ['masaustu-odak', 'Ödül oranı'],
      5: ['masaustu-odak', 'Ödül için en kısa süre']
    },
    sinav: {
      1: ['w-59', 'Deneme sınavını etkinleştir'],
      2: ['w-59', 'Tarih ve saat'],
      4: ['w-59', 'LGS denemesi'],
      5: ['w-59', 'Sınavı başlat'],
      8: ['w-59', 'LGS denemesi']
    },
    oturum: {
      3: ['w-59', 'LGS denemesi']
    },
    esle: {
      1: ['wk-76', 'Telefonu bağla'],
      2: ['wk-76', 'Telefonu bağla'],
      6: ['w-146', 'Cihaz ekle']
    },
    gonder: {
      1: ['masaustu-gonder', 'Hedef cihaz'],
      2: ['masaustu-gonder', 'Ekran süresi gönder'],
      3: ['masaustu-gonder', 'Görev gönder'],
      4: ['masaustu-gonder', 'Soru gönder'],
      5: ['masaustu-gonder', 'Sınav planla'],
      8: ['masaustu-gonder', 'Ödev kilidi']
    },
    mesaj: {
      1: ['masaustu-gonder', 'Hedef cihaz'],
      2: ['masaustu-mesaj', 'Ekranı şimdi kilitle'],
      3: ['masaustu-gonder', 'Ekran süresi gönder'],
      4: ['masaustu-gonder', 'Sohbeti aç'],
      6: ['masaustu-mesaj', 'Sessize al'],
      10: ['masaustu-mesaj', 'Temizle'],
      11: ['masaustu-mesaj', 'Gece kilidini esnet'],
      13: ['masaustu-mesaj', 'Açık kalma süresi']
    },
    ortak: {
      1: ['masaustu-ortak', 'Ekran adı'],
      2: ['masaustu-ortak', 'Tur başına soru'],
      3: ['masaustu-ortak', 'Ortak ekranı aç'],
      4: ['masaustu-ortak', 'En fazla oyuncu']
    },
    kumanda: {
      1: ['ev-201', 'Telefondan cevaplayın']
    },
    rapor: {
      1: ['w-91', 'Saatlik kullanım'],
      7: ['w-82', 'Konu karşılaştırması'],
      11: ['w-82', 'Çalışma önceliği']
    },
    bildirim: {
      1: ['w-98', 'Yenile'],
      2: ['w-114', 'Yenile'],
      3: ['w-114', 'Geri bildirimler']
    },
    pin: {
      1: ['w-138', 'Yeni PIN'],
      3: ['w-138', 'Kurtarma kodu oluştur']
    },
    koruma: {
      1: ['windows-guvenli-mod', 'Koruma Motoru'],
      2: ['windows-guvenli-mod', 'Yönetici olarak aç'],
      3: ['windows-guvenli-mod', 'Yönetici olarak aç'],
      9: ['windows-guvenli-mod', 'Otomatik Başlatma'],
      10: ['wk-69', 'Güvenli Mod']
    },
    gorunum: {
      1: ['w-130', 'Görünüm']
    },
    yedek: {
      1: ['w-138', 'Şifreli aile yedeği'],
      2: ['w-138', 'Şifreli aile yedeği'],
      4: ['w-73', 'Araçlar']
    },
    destek: {
      3: ['w-114', 'Ne oldu?'],
      4: ['w-114', 'Raporu hazırla']
    }
  },
  and: {
    kurulum: {
      2: ['ak-22', 'Çocuğun telefonu'],
      3: ['ak-51', 'Günlük süre'],
      5: ['izin', 'Kullanım erişimi'],
      6: ['android-panel', 'Bugünkü kullanım'],
      9: ['izin', 'Kullanım erişimi'],
      10: ['a-92', 'Ek özellikler'],
      11: ['ak-51', 'Günlük süre'],
      12: ['ak-58', 'Gereken doğru sayısı']
    },
    abonelik: {
      2: ['ev-20', 'Satın almayı geri yükle'],
      3: ['ev-20', 'Aile aboneliğine katıl']
    },
    bugun: {
      1: ['android-panel', 'Bugünkü kullanım'],
      3: ['hizli', 'Zaman Yönetimi'],
      8: ['a-19', 'Günlük, haftalık veya aylık'],
      11: ['android-kurallar', 'Kurallar']
    },
    profil: {
      4: ['yas', 'Önerilen modu kullan'],
      5: ['yas', 'Ergen kilidi'],
      6: ['ak-22', 'Çocuğun telefonu'],
      11: ['yas', 'Önerilen modu kullan']
    },
    cocuk: {
      1: ['android-cocuk-ana', 'Kalan süre'],
      2: ['android-cocuk-ana', 'Soru çöz, süre kazan'],
      3: ['android-soru-coz', 'Bugünkü kazanç']
    },
    cocuktan: {
      1: ['android-cocuk-ana', 'Bugünkü çalışmalarım'],
      2: ['hizli', 'Dış dünya görevleri'],
      3: ['android-cocuk-ana', 'Bugünkü çalışmalarım'],
      4: ['android-anlasma', 'Madde'],
      5: ['vitrin', 'Vitrin'],
      7: ['vitrin', 'Satın al']
    },
    calisma: {
      1: ['android-cocuk-ana', 'Okulda işlediklerim'],
      2: ['android-cocuk-ana', 'Kütüphanemi aç'],
      8: ['android-soru-coz', 'Bugünkü kazanç'],
      10: ['yanit', 'Çözüm kâğıdını aç']
    },
    gunluk: {
      4: ['limit', 'Dakika'],
      5: ['android-hafta', 'Pazartesi'],
      6: ['android-hafta', 'Haftalık tavan açık'],
      7: ['limit', 'Dakika'],
      10: ['android-hafta', 'Cumartesi']
    },
    uyku: {
      1: ['android-gece', 'Gece modu açık'],
      2: ['android-gece', 'Bitiş'],
      4: ['android-gece', 'Başlangıç'],
      6: ['android-gece', 'Kaydet']
    },
    takvim: {
      1: ['profil-sure', 'Profil takvimini kullan'],
      2: ['profil-sure', 'Takvim dışında kullanılacak profil'],
      3: ['misafir-sure', 'Misafir süresi'],
      4: ['tarih-sec', 'Başlangıç'],
      5: ['tarih-sec', 'Kaldır']
    },
    havuz: {
      1: ['android-havuz', 'Kullanılmayan süreyi devret'],
      3: ['android-havuz', 'Günlük kazanma tavanı'],
      4: ['android-havuz', 'Havuz bakiyesi tavanı'],
      5: ['android-havuz', 'Kaydet']
    },
    hediye: {
      3: ['android-hediye', '+15 dk ver'],
      4: ['limit', 'Dakika'],
      5: ['ev-177', 'Dakika'],
      7: ['android-hediye', '+5 dk ver']
    },
    oyun: {
      1: ['android-uygulama', 'Uygulama limiti ekle'],
      3: ['uygulama', 'Sınırlı'],
      4: ['uygulama', 'Engelli'],
      5: ['android-uygulama', 'Yeni uygulamalar onayımı beklesin'],
      6: ['android-muaf', 'Muaf uygulama ekle'],
      8: ['android-uygulama', 'Yeni uygulamalar onayımı beklesin']
    },
    web: {
      1: ['android-web', 'Siteyi engelle'],
      2: ['android-web', 'Güvenli arama'],
      5: ['android-web', 'Web filtresi açık'],
      6: ['android-web', 'Alan adı'],
      7: ['android-web', 'Güvenli arama']
    },
    paylasim: {
      1: ['a-100', 'Paylaşım modu'],
      2: ['a-100', 'Çocuğa açık uygulamalar'],
      3: ['a-100', 'Günlük temel süre'],
      4: ['a-92', 'Paylaşım'],
      5: ['ak-22', 'Ortak kullanılan telefon'],
      6: ['a-100', 'Ödüller dahil tavan']
    },
    odul: {
      1: ['android-kazanc', 'Gereken doğru sayısı'],
      2: ['android-kazanc', 'Günlük kazanılabilir üst sınır'],
      3: ['android-kazanc', 'Soru çözerek süre kazanma açık'],
      7: ['android-matematik', 'Otomatik üret'],
      9: ['soru-yeni', 'Soru ekle']
    },
    yanlis: {
      1: ['android-kazanc', 'Soru başına süre sınırı'],
      3: ['android-kazanc', 'Ceza için üst üste yanlış'],
      4: ['android-kazanc', 'Dünkü ortalamaya göre ödül ve ceza'],
      7: ['android-kazanc', 'Dünkü ortalamaya göre ödül ve ceza']
    },
    banka: {
      1: ['soru-yeni', 'Soru ekle'],
      3: ['soru-yeni', 'XLSX ile konu ve soru ekle'],
      4: ['soru-yeni', 'Soru ekle'],
      5: ['icerik-indir', 'ChatGPT ile soru bankası hazırla'],
      6: ['soru-form', 'Doğru yap'],
      9: ['icerik-indir', 'Kütüphaneyi düzenle'],
      11: ['soru-form', 'Bağlı konu anlatımını seç']
    },
    aktar: {
      1: ['icerik-indir', 'AliKa.tr’den doğrulanmış içerik indir'],
      5: ['icerik-indir', 'ChatGPT ile soru bankası hazırla'],
      6: ['veri-arac', 'Hızlı CSV soru ekle'],
      7: ['soru-yeni', 'İndirilen sınıf ZIP’ini ekle'],
      8: ['icerik-indir', 'Yapay zekâ ile içerik hazırla']
    },
    kutuphane: {
      3: ['icerik-indir', 'AliKa.tr’den doğrulanmış içerik indir'],
      4: ['veri-arac', 'Ders içeriğini toplu kaldır'],
      5: ['konu-kapsam', 'Yalnız işlenen konulardan soru sor'],
      10: ['icerik-indir', 'Kütüphaneyi düzenle']
    },
    gorev: {
      1: ['hizli', 'Görev adı'],
      4: ['a-119', 'Ödev kapısı']
    },
    ders: {
      1: ['android-plan', 'Haftalık hedefler'],
      2: ['android-plan', 'Takvim dilimi ekle'],
      3: ['android-plan', 'Zayıf konu eşiği'],
      5: ['android-plan', 'PDF çalışma kâğıdı oluştur ve paylaş'],
      8: ['android-plan', 'Takvim dilimi ekle']
    },
    odak: {
      1: ['android-odak', 'Odak modu açık'],
      2: ['android-odak', 'Ödül oranı'],
      3: ['android-egitim', 'Eğitim modu açık'],
      4: ['android-egitim', 'Dönüşüm oranı'],
      6: ['android-odak', 'Ödül oranı']
    },
    sinav: {
      1: ['android-sinav', 'Deneme sınavını etkinleştir'],
      3: ['android-sinav', 'Tarih ve saat'],
      4: ['android-lgs', 'LGS denemesi'],
      7: ['android-sinav', 'Soru sayısı'],
      8: ['android-lgs', 'LGS denemesi'],
      9: ['android-sinav', 'Tarih ve saat']
    },
    oturum: {
      1: ['soru', 'Seçenekler'],
      2: ['soru', 'Boş bırak'],
      3: ['android-lgs', 'LGS denemesi'],
      4: ['sonuc', 'Açıklamalar']
    },
    esle: {
      2: ['ev-43', '6 haneli kısa kod'],
      3: ['ak-82', 'Aileye Katıl'],
      5: ['a-80', 'Manuel adres'],
      7: ['ev-43', '6 haneli kısa kod'],
      8: ['ak-82', 'Aileye Katıl']
    },
    gonder: {
      1: ['ev-92', 'Bilgisayar'],
      2: ['ev-177', 'Dakika'],
      3: ['ev-128', 'Görev'],
      4: ['ev-135', 'Soru'],
      6: ['ev-153', 'Tarih ve saat'],
      7: ['ev-158', 'Kapıyı etkinleştir'],
      9: ['ev-190', 'Günler']
    },
    mesaj: {
      1: ['ev-92', 'Bilgisayar'],
      2: ['ev-101', 'Cihazı şimdi kilitle'],
      5: ['ev-190', 'Hedef ve güncellik'],
      6: ['ev-118', 'Mesaj gönder'],
      7: ['ev-118', 'Mesaj gönder'],
      8: ['ev-118', 'Mesaj gönder'],
      9: ['ev-118', 'Mesaj gönder'],
      11: ['ev-101', 'İşlem hedefi'],
      12: ['a-80', 'Uzaktan Yönetim']
    },
    tv: {
      1: ['android-arkadas-oner', 'Aile TV'],
      2: ['tv-saat', 'Hafta içi dönüşe kadar kilitle'],
      3: ['tv-pin', 'Günlük toplam limit'],
      4: ['tv-pin', 'Yeni TV PIN’i'],
      5: ['tv-gecici', 'Durum'],
      6: ['tv-saat', 'Otomatik kilit'],
      7: ['tv-gecici', '15 dk aç']
    },
    tvayar: {
      1: ['tv-kur', 'Aile ağına telefon ekle'],
      2: ['tv-kur', 'Gerçek TV kilidini etkinleştir'],
      3: ['tv-kur', 'Gerçek TV kilidini etkinleştir'],
      4: ['tv-kur', 'Ebeveyn kurtarma'],
      6: ['tv-kur', 'Ebeveyn kurtarma']
    },
    kumanda: {
      1: ['ev-201', 'Telefondan cevaplayın'],
      4: ['ev-201', 'Telefondan cevaplayın']
    },
    aile: {
      1: ['a-92', 'Ek özellikler'],
      2: ['android-anlasma', 'Madde'],
      3: ['android-lig', 'Ligde görünen adın'],
      4: ['android-arkadas-oner', 'Arkadaş ailesine öner'],
      5: ['android-anlasma', 'Sözünüz'],
      6: ['android-lig', 'Ligi güncelle']
    },
    rapor: {
      3: ['karne', 'Haftalık Karne'],
      4: ['karne', 'Web / Video'],
      7: ['a-64', 'Soru ve doğru oranı'],
      10: ['a-64', 'Dönem'],
      11: ['a-64', 'Soru ve doğru oranı']
    },
    bildirim: {
      1: ['karne', 'Olaylar'],
      4: ['a-80', 'Uzaktan Yönetim']
    },
    pin: {
      2: ['android-pin', 'Yeni PIN'],
      4: ['android-panel', 'PIN kurtarma kodu'],
      5: ['android-pin-giris', 'PIN’imi unuttum'],
      7: ['android-pin-giris', 'PIN’imi unuttum']
    },
    koruma: {
      5: ['izin', 'Kullanım erişimi'],
      6: ['android-izin', 'Üstte gösterme'],
      7: ['android-izin', 'Pil optimizasyonu muafiyeti'],
      8: ['android-koruma', 'Kaldırma korumasını aç'],
      12: ['android-durum', 'Uygulamadan çık'],
      13: ['android-koruma', 'Kaldırma korumasını aç'],
      14: ['android-koruma', 'Erişilebilirliği aç'],
      16: ['android-koruma', 'Ayar bekçisi'],
      17: ['android-izin', 'Geliştirici seçenekleri ve USB']
    },
    gorunum: {
      2: ['android-balon', 'Baloncuğu göster'],
      3: ['android-mola', 'Yumuşak iniş'],
      4: ['android-mola', 'Göz molası hatırlatması'],
      6: ['a-110', 'Erişilebilirlik'],
      7: ['a-110', 'Erişilebilirlik'],
      10: ['android-mola', 'Göz molası hatırlatması']
    },
    destek: {
      2: ['a-92', 'Ek özellikler'],
      3: ['hata-raporu', 'Hata raporu gönder'],
      5: ['hata-raporu', 'Hata raporu gönder'],
      7: ['a-92', 'Ek özellikler']
    }
  }
};

// Bazı düğmeler yalnız belirli bir kayıt, oturum veya cihaz varsa görünür.
// Bu adımlarda başlangıç noktası ile sonraki işlemi ayır.
const guideNotes = {
  win: {
    kurulum7:'Kuruluma dönmek için Kurulum sihirbazı’nı açın. İlk kurulumda dil ve bilgilendirme adımlarıyla başlayın.',
    calisma3:'Bu örnek normal soru ekranıdır. Süre kazanmak istemiyorsanız çocuğun çalışma bölümünden Ödülsüz pratik başlat’ı seçin.',
    calisma4:'Sorunun araçlarından Çözüm Kâğıdı’nı açın. Bu metin sorusu örneğinde araç çubuğu görünmüyor. Çizimi kapatınca doğru şıkkı ayrıca seçin.',
    calisma9:'Bu örnek metin sorusudur. Sesli soruda aynı alanda Model sesi dinle’yi, kayıt istenirse Kendi sesimi kaydet’i seçin.',
    gorev8:'Görevler’i açın. Aşağıdaki Görev ayarları bölümünde ödevler ve görevler tamamlanana kadar serbest süreyi bekleten seçeneği açıp kaydedin.',
    gorev9:'İşlem yapmak istediğiniz kaydı bulun. Bekleyen görevde İptal et, ödülü verilememiş görevde Ödülü dene görünür. İşlem düğmeleri görevin durumuna bağlıdır.',
    esle6:'Cihaz ekle ile eşleştirmeyi başlatın. Sonraki ekranda kodlar aynıysa onaylayın. Farklıysa işlemi iptal edin.',
    odul4:'Sorular bölümünü açın. Otomatik matematik sorularında zorluk seviyesini seçin.',
    odul7:'Sorular bölümünü açın. Otomatik üret’i etkinleştirin ve zorluk seviyesini seçin.',
    sinav5:'Yalnız hemen başlatmak istiyorsanız bu düğmeyi kullanın. İptal için Programlanmış sınavlar listesindeki ilgili kaydı bulun.',
    yedek2:'Şifreli aile yedeği başlığına ilerleyin. Altındaki geri yükleme seçeneğiyle yedek dosyanızı seçin. Bu örnekte bölümün başlığı görünüyor.'
  },
  and: {
    kurulum2:'Telefonun kullanımına uygun rolü seçin. Örnekte çocuğun telefonu işaretli. Ortak telefon ve ebeveyn telefonu diğer iki seçenektir.',
    cocuktan1:'Atanmış kitap görevini Bugünkü çalışmalarım bölümünden açın. Mini quiz varsa yanıtlayıp Bitirdim veya Onaya gönder’i seçin.',
    cocuktan4:'Bu örnekte anlaşmanın ebeveyn tarafından düzenlenen maddesi görünüyor. Çocuk cihazında Aile anlaşmamız’ı açın, maddeleri okuyup Kabul ediyorum veya Şimdilik değil’i seçin.',
    gunluk10:'Örnekte cumartesi işaretli. Yalnız değiştireceğiniz günün dakikasını düzenleyin ve haftalık bölümün altındaki Kaydet’e dokunun.',
    banka4:'Yeni bir soru ekleyin ve kaydedin. Sonra çocuğun bekleyen isteğini kapatın. Tümünü sil’i kullanmayın.',
    banka9:'Kütüphaneyi düzenle’yi açın. Soru ara ile kaydı bulun ve yalnız o satırdaki Kaldır’ı seçin. Tek soru için toplu kaldırma seçeneklerini kullanmayın.',
    odul9:'Çocuğunuz soru istediyse yeni soruyu ekleyip kaydedin. Ardından İsteği temizle’yi seçin.',
    sinav9:'Tarih ve saati kontrol edin. Sınav zaten listeleniyorsa tekrar eklemeyin. Hedef cihazda sınav modunun ve programın etkin olduğunu doğrulayın.',
    mesaj5:'Bu örnekte hedef ve son güncelleme bilgisi görünüyor. Ad değiştirmek için cihazın işlem ekranına dönün ve Cihaz adını kaydet’i kullanın.',
    mesaj6:'Doğru cihazda Mesaj gönder ile konuşmayı açın. İlgili mesajda Yanıtla’yı, bildirimler için konuşma menüsünden Sessize al’ı seçin.',
    mesaj7:'Mesaj gönder ile konuşmayı açın. Gönderilemedi yazıyorsa Tekrar dene’yi kullanın. Sıradaki mesajı yeniden göndermeyin.',
    mesaj9:'Mesaj gönder ile konuşmaya geçin. Konuşma içinde Bu cihazda işlem yap’ı seçin. Alıcıyı değiştirmek için Konuşmalara dön’ü kullanın.',
    mesaj11:'Önce hedefi ve bağlantıyı kontrol edin. Destekleyen cihazda Gece kilidini esnet’i seçin. Bu örnekte yalnız hedef görünüyor.',
    bildirim4:'Uzaktan Yönetim’i açıp hedefi seçin. Çocuktan geri bildirim bölümünde iletiyi açarak yanıtınızı yazın.',
    pin7:'Bu girişte cihazın son kurtarma kodu gerekir. Dosyayı veya basılı kopyayı kontrol edin. Eşleştirme kodu ve lisans kodu burada çalışmaz.',
    koruma16:'Ayar bekçisi etkinse korunan sistem ekranlarında ebeveyn PIN’i istenir. Bu örnekte anahtar kapalıdır.'
  }
};

// Her adımda tek hedef vurgulanır. Kaynak görüntü değiştirilmez.
function attachPictureGuide(system, topic, chosen, query, linked, shared) {
  const routes = pictureGuide.maps[system][topic];
  const host = document.getElementById('picture-guide');
  const dialog = document.getElementById('picture-view');
  if (!routes?.length || !host) return;
  const initial = {
    win: {havuz:2,aktar:2,yedek:5,esle:2,kumanda:2,mesaj:5},
    and: {uyku:2,hediye:3,bildirim:3,calisma:3}
  };
  const targets = new Map();
  for (const [step,[id,label]] of Object.entries(guideTargets[system]?.[topic] || {})) {
    const screen = routes.findIndex(r=>r.id===id && r.points.some(p=>p.label===label));
    if(screen<0) continue;
    targets.set(Number(step),{screen,pin:routes[screen].points.findIndex(p=>p.label===label)});
  }
  const defaultRoute = Math.max(0,routes.findIndex(r=>!r.steps.length));
  let index = 0, point = 0, zoom = false;
  let activeStep = 0;
  function locate(n, term='') {
    activeStep = n;
    const exact = targets.get(n);
    index = exact?.screen ?? defaultRoute;
    point = exact?.pin ?? ((initial[system][topic] || 1)-1);
    const target = fold(term);
    if (target.length < 3) return;
    let best = 0;
    routes.forEach((route,i)=>route.points.forEach((pin,j)=>{
      const label = fold(pin.label);
      const score = label === target ? 3 : label.includes(target) ? 2 : target.includes(label) && label.length>5 ? 1 : 0;
      if (score>best) { best=score; index=i; point=j; }
    }));
  }
  locate(query || linked ? chosen.number : 0,query);
  if (shared && routes[shared.screen]?.points[shared.pin]) {
    index = shared.screen;
    point = shared.pin;
  }
  const clamp = (v,min,max)=>Math.max(min,Math.min(v,max));
  function bounds(src,p,closeup) {
    const [x,y,w,h] = src.area;
    if (!closeup) return src.area;
    // Çerçeve ile ekranı aynı koordinat sisteminde tut.
    const cw = Math.min(w,Math.max(w*.30,p.w*1.42,Math.min(w,h)*.48));
    const ch = Math.min(h,Math.max(p.h*1.7,cw*.61));
    return [clamp(p.x+(p.w-cw)/2,x,x+w-cw),clamp(p.y+(p.h-ch)/2,y,y+h-ch),cw,ch];
  }
  function draw(container, large) {
    const route = routes[index], pin = route.points[point];
    const activeTarget = targets.get(activeStep);
    const note = activeTarget?.screen===index && activeTarget.pin===point
      ? guideNotes[system][topic+activeStep] : null;
    host.dataset.screen = String(index + 1);
    host.dataset.pin = String(point + 1);
    const src = pictureGuide.sources[route.id];
    const [x,y,w,h] = bounds(src,pin,large && zoom);
    const tall = w/h < .82;
    const pct = n=>(100*n).toFixed(4)+'%';
    const middle = pct((pin.y-y+pin.h/2)/h);
    const active = document.activeElement;
    const focus = active && container.contains(active) ? active.dataset?.action : null;
    const options = routes.map((r,i)=>'<option value="'+i+'"'+(i===index?' selected':'')+'>'+(i+1)+' · '+r.title+'</option>').join('');
    const close = large ? '<button class="pv-x" data-action="close" aria-label="Görseli kapat">×</button>' : '';
    const actions = route.points.map((p,i)=>
      '<button class="pv-item" data-action="point-'+i+'" aria-pressed="'+(i===point)+'"><span>'+(i+1)+'</span>'+p.label+'</button>').join('');
    const controls = '<div class="pv-controls"><button data-action="back" aria-label="Önceki işaret"'+(point===0 && index===0?' disabled':'')+'>←</button>'+
      '<span>'+(point+1)+' / '+route.points.length+'</span><button data-action="next" aria-label="Sonraki işaret"'+(point===route.points.length-1 && index===routes.length-1?' disabled':'')+'>→</button></div>';
    const tool = large ? (zoom?'Ekranın tamamı':'Yakınlaştır') : 'Büyüt';
    container.innerHTML =
      '<section class="pv'+(tall?' pv-tall':'')+(large?' pv-large':'')+(large && zoom?' pv-detail':'')+'" aria-label="İşaretli AliKa ekranı">'+
        '<div class="pv-heading"><div><span class="pv-type">'+(route.entry?'Menüye giriş':'Görsel anlatım')+
        (routes.length>1?' · '+(index+1)+' / '+routes.length:'')+'</span><strong>'+route.title+'</strong></div>'+close+'</div>'+
        (routes.length>1?'<select class="pv-select" data-action="gallery" aria-label="Diğer uygulama ekranları">'+options+'</select>':'')+
        '<div class="pv-body"><div class="pv-display">'+
          '<button class="pv-picture" data-action="picture" aria-label="'+src.title+' · '+pin.label+' · '+tool+'" style="--ratio:'+(w/h).toFixed(6)+'">'+
          '<span class="pv-crop"><img draggable="false" alt="'+src.title+' ekranı" src="'+src.file+'" style="width:'+pct(src.width/w)+';height:'+pct(src.height/h)+';left:'+pct(-x/w)+';top:'+pct(-y/h)+'">'+
          '<span aria-hidden="true" class="pv-box" style="left:'+pct((pin.x-x)/w)+';top:'+pct((pin.y-y)/h)+';width:'+pct(pin.w/w)+';height:'+pct(pin.h/h)+'"></span></span>'+
          '<b aria-hidden="true" class="pv-pin" style="--at:'+middle+'">'+(point+1)+'</b></button>'+
          '<button class="pv-zoom" data-action="zoom">'+icon('expand')+tool+'</button></div>'+
          '<div class="pv-read"><div class="pv-help" aria-live="polite" aria-atomic="true"><div class="pv-action"><strong>'+(point+1)+'. '+pin.label+'</strong>'+controls+'</div><p>'+(note||pin.action)+'</p></div>'+
          '<div class="pv-index" role="group" aria-label="Görseldeki işaretler">'+actions+'</div></div></div>'+
      '</section>';
    container.querySelector('img').onerror=()=>{
      const display=container.querySelector('.pv-display');
      display.textContent='Görsel açılamadı. Aşağıdaki adımlardan devam edebilirsiniz.';
    };
    if(focus){
      const same=container.querySelector('[data-action="'+focus+'"]');
      (same && !same.disabled ? same : container.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});
    }
  }
  function paint() {
    const target=dialog.open ? dialog : host;
    draw(target,dialog.open);
    const picture=target.querySelector('.pv-picture');
    const rect=picture.getBoundingClientRect();
    const top=dialog.open ? dialog.getBoundingClientRect().top : 0;
    if(rect.top<top || rect.bottom>innerHeight){
      picture.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function openViewer() {
    zoom=false;
    dialog.showModal();
    draw(dialog,true);
    dialog.querySelector('[data-action=close]').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function move(change) {
    if (point+change>=0 && point+change<routes[index].points.length) point+=change;
    else if (index+change>=0 && index+change<routes.length) {
      index+=change;
      point=change===1 ? 0 : routes[index].points.length-1;
      zoom=false;
    } else return;
    paint();
  }
  function interact(event) {
    const button=event.target.closest('button[data-action]');
    if (!button) return;
    const action=button.dataset.action;
    if(action==='close') return dialog.close();
    if(action==='back'||action==='next') return move(action==='next'?1:-1);
    if(action==='zoom'||action==='picture'){
      if(!dialog.open) return openViewer();
      zoom=!zoom;
    } else if (action.startsWith('point-')) point=Number(action.slice(6));
    paint();
  }
  function choose(event) {
    if(event.target.dataset.action!=='gallery') return;
    index=Number(event.target.value);
    point=0;
    zoom=false;
    paint();
  }
  host.onclick=interact;
  host.onchange=choose;
  dialog.onclick=e=>{ if(e.target===dialog)dialog.close(); else interact(e); };
  dialog.onchange=choose;
  dialog.onkeydown=e=>{
    if(e.target.tagName==='SELECT')return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
  };
  dialog.onclose=()=>{
    dialog.replaceChildren();
    zoom=false;
    const restore=document.activeElement && host.contains(document.activeElement);
    draw(host,false);
    if(restore)host.querySelector('[data-action=zoom]').focus({preventScroll:true});
  };
  document.querySelectorAll('#article details[data-step]').forEach(row=>{
    const step=Number(row.dataset.step);
    if(!targets.has(step)) return;
    const btn=document.createElement('button');
    btn.className='pv-link';
    btn.type='button';
    btn.textContent='İlgili ekranı aç';
    btn.setAttribute('aria-label','İlgili ekranı aç · '+row.querySelector('summary').lastChild.textContent);
    btn.onclick=()=>{locate(step);openViewer();};
    row.append(btn);
  });
  draw(host,false);
}
