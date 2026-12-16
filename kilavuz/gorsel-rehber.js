'use strict';
// Adımların numarası platforma göre süzmeden önceki sıradır. Aynı görüntü
// birden fazla galeride kullanılabildiği için işareti adıyla birlikte seç.
const guideTargets = {
  win: {
    kurulum: {
      1: ['ayar-win-dil', 'Türkçe'],
      3: ['wk-46', 'Günlük süre'],
      4: ['wk-69', 'Güvenli Mod'],
      6: ['windows-panel-bugun', 'Kullanılan süre'],
      7: ['ayar-win-bilgi', 'Onay kutusu'],
      8: ['wk-46', 'Günlük süre']
    },
    bugun: {
      1: ['windows-panel-bugun', 'Kalan süre'],
      2: ['windows-panel-bugun', 'Bugünkü hak'],
      4: ['windows-panel-bugun', 'En çok açılanlar'],
      5: ['windows-panel-bugun', 'Bugünkü hak'],
      6: ['ayar-win-ileri', 'Zaman Yönetimi'],
      7: ['ayar-win-kisa', 'Paneli Aç'],
      10: ['ayar-win-fazla', 'Uygulama ve site sınırları']
    },
    profil: {
      1: ['w-122', 'Yeni çocuk bilgileri'],
      2: ['ornek-win-ebeveyn', 'Ebeveyn adı'],
      3: ['w-130', 'Yaş grubu'],
      7: ['w-122', 'Düzenle'],
      8: ['w-122', 'Arşivle'],
      9: ['ornek-win-ebeveyn', 'Rol'],
      10: ['w-130', 'Yaş grubu'],
      12: ['ayar-win-arsiv', 'Geri Al']
    },
    cocuk: {
      1: ['ayar-win-kilit', 'Kilit nedeni'],
      2: ['windows-soru-coz', 'Cevap seçenekleri'],
      3: ['ayar-win-kilit', 'Havuzdan 15 dk kullan'],
      4: ['ornek-win-cocuk-gorev', 'Tamamladım · kitap'],
      7: ['ayar-win-kilit', 'Ebeveyn girişi']
    },
    cocuktan: {
      1: ['ornek-win-cocuk-gorev', 'Tamamladım · kitap'],
      2: ['ornek-win-cocuk-gorev', 'Tamamladım · ekran dışı'],
      6: ['ayar-win-gorus', 'Aileme mesaj']
    },
    calisma: {
      1: ['ayar-win-konu', 'Kesirler'],
      3: ['ornek-win-pratik', 'Ödülsüz pratik başlat'],
      4: ['ornek-win-ses', 'Çözüm Kâğıdı'],
      5: ['ayar-win-plan', 'Plan oluştur'],
      6: ['ayar-win-studio', 'Cevabı kontrol et'],
      7: ['ayar-win-odak', 'Odağı Bitir'],
      9: ['ornek-win-ses', 'Model sesi dinle'],
      12: ['ornek-win-kayit', 'Kaydı tamamla'],
      13: ['ornek-win-dinle', 'Kaydımı dinle'],
      14: ['ornek-win-kagit', 'Kalem 1']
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
      3: ['ayar-win-misafir', 'Misafir modunu başlat'],
      5: ['w-20', 'Tarih aralığı'],
      6: ['w-20', 'Tarih aralığı ekle'],
      7: ['ayar-win-sayac', 'Bitiş saati ve kalan süre'],
      8: ['w-20', 'Dönem limitleri']
    },
    havuz: {
      1: ['ayar-win-havuz', 'Süre havuzu'],
      2: ['windows-panel-bugun', 'Süre havuzu'],
      6: ['ayar-win-detay', 'Süre Havuzu']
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
      7: ['ayar-win-program', 'Uygulama ara']
    },
    web: {
      1: ['w-28', 'Site adresi'],
      2: ['wk-61', 'Güvenli arama'],
      3: ['ayar-win-site', 'Site ekle'],
      4: ['ayar-win-tarayici', 'Beyaz liste'],
      6: ['w-28', 'Site adresi']
    },
    odul: {
      1: ['w-13', 'Bir dakika için doğru sayısı'],
      2: ['w-13', 'Günlük kazanç'],
      3: ['ornek-win-matematik', 'Otomatik üret'],
      4: ['ornek-win-matematik', 'Orta'],
      6: ['ayar-win-sorular', 'Soru sistemi açık'],
      7: ['ornek-win-matematik', 'Otomatik üret'],
      8: ['ayar-win-carkayar', 'Şans Çarkı’nı etkinleştir']
    },
    yanlis: {
      1: ['masaustu-yanlis', 'Soru başına süre sınırı'],
      2: ['masaustu-yanlis', 'Kaç yanlışta ceza'],
      4: ['masaustu-ortalama', 'Günlük ortalamaya göre ödül'],
      5: ['masaustu-yanlis', 'Süre (saniye)'],
      6: ['masaustu-ortalama', 'Günlük ortalamaya göre ödül']
    },
    banka: {
      1: ['ornek-win-soru', '+ Soru ekle'],
      2: ['w-50', 'Toplu ekle'],
      4: ['ornek-win-istek', 'İsteği kapat'],
      5: ['ayar-win-sihir', 'İstemi kopyala ve ChatGPT’yi aç'],
      6: ['ayar-win-duzen', 'B doğru'],
      7: ['w-50', 'Toplu ekle'],
      8: ['ayar-win-toplu', 'Önizle'],
      10: ['ornek-win-soru', 'Düzenle']
    },
    aktar: {
      1: ['ayar-win-ekle', 'Doğrulanmış içerik indir'],
      2: ['ayar-win-ekle', 'XLSX içe aktar'],
      3: ['ayar-win-ekle', 'Konu ve soru CSV'],
      4: ['w-50', 'Toplu ekle'],
      7: ['ayar-win-bul', 'İndirilen dosyayı bul ve denetle']
    },
    kutuphane: {
      1: ['w-73', 'Ders Arşivi'],
      2: ['ayar-win-arsivyedek', 'Yedek oluştur'],
      5: ['w-50', 'Öğrenilen konular ve soru kapsamı'],
      6: ['ayar-win-zorluk', 'Ara'],
      7: ['w-73', 'Onay Bekleyenler'],
      8: ['ayar-win-sinif', 'Kaydet'],
      9: ['ayar-win-kitap', 'Oyun ekle']
    },
    gorev: {
      1: ['ornek-win-ekle', 'Görev adı'],
      2: ['ornek-win-gorev-ayar', 'Ödül tavanını artır'],
      6: ['ornek-win-odev', '10 soruluk ödevi gönder'],
      7: ['ornek-win-ekle', 'Kitap bitirme'],
      8: ['ornek-win-gorev-ayar', 'Serbest süreyi beklet'],
      9: ['ornek-win-gorevler', 'Ödülü dene'],
      12: ['ornek-win-gorevler', 'Onayla']
    },
    ders: {
      1: ['w-43', 'Ders ekle'],
      2: ['w-43', 'Takvim dilimi ekle'],
      3: ['w-43', 'Zayıf konu eşiği'],
      4: ['w-43', 'Zayıf konu seti yazdır'],
      6: ['w-43', 'Takvim dilimi ekle'],
      7: ['w-43', 'Zayıf konu eşiği'],
      9: ['ayar-win-yonet', 'İncele']
    },
    odak: {
      1: ['masaustu-odak', 'Odak Modu'],
      2: ['masaustu-odak', 'Ödül oranı'],
      5: ['masaustu-odak', 'Ödül için en kısa süre']
    },
    sinav: {
      1: ['w-59', 'Deneme sınavını etkinleştir'],
      2: ['w-59', 'Tarih ve saat'],
      4: ['ornek-win-lgs', 'Form 1'],
      5: ['ayar-win-sinav', 'Sınavı başlat'],
      6: ['ornek-win-oturum', 'Sınavı durdur'],
      8: ['ornek-win-lgs', 'İşlenen konular']
    },
    oturum: {
      1: ['ornek-win-ilk', 'Soru ve kalan süre'],
      2: ['ornek-win-ilk', 'Boş bırak'],
      3: ['ornek-win-lgs', 'Oturum önizlemesi'],
      4: ['ornek-win-sonuc', 'Açıklamalar'],
      5: ['ornek-win-son', 'Sınavı bitir']
    },
    esle: {
      1: ['wk-76', 'Telefonu bağla'],
      2: ['wk-76', 'Telefonu bağla'],
      3: ['ak-82', 'Aileye Katıl'],
      4: ['ornek-win-baglanti', 'Bağlantı durumu'],
      6: ['ornek-win-esleme', 'Kodlar aynı, onayla'],
      9: ['ayar-win-cihaz', 'Cihaz adını düzenle']
    },
    gonder: {
      1: ['ornek-win-odev', 'Ders tableti'],
      2: ['masaustu-gonder', 'Ekran süresi gönder'],
      3: ['masaustu-gonder', 'Görev gönder'],
      4: ['masaustu-gonder', 'Soru gönder'],
      5: ['masaustu-gonder', 'Sınav planla'],
      8: ['masaustu-gonder', 'Ödev kilidi']
    },
    mesaj: {
      1: ['ornek-win-odev', 'Ders tableti'],
      2: ['masaustu-mesaj', 'Ekranı şimdi kilitle'],
      3: ['masaustu-gonder', 'Ekran süresi gönder'],
      4: ['masaustu-gonder', 'Sohbeti aç'],
      6: ['ornek-win-mesaj', 'Yanıtla · gelen'],
      7: ['ornek-win-mesaj', 'Tekrar dene'],
      10: ['ornek-win-mesaj', 'Temizle'],
      11: ['masaustu-mesaj', 'Gece kilidini esnet'],
      13: ['masaustu-mesaj', 'Açık kalma süresi'],
      14: ['ornek-win-baglanti', 'Bağlantı durumu']
    },
    ortak: {
      1: ['masaustu-ortak', 'Ekran adı'],
      2: ['masaustu-ortak', 'Tur başına soru'],
      3: ['masaustu-ortak', 'Ortak ekranı aç'],
      4: ['masaustu-ortak', 'En fazla oyuncu']
    },
    kumanda: {
      1: ['ev-201', 'Telefondan cevaplayın'],
      2: ['ayar-and-sec', '60'],
      3: ['ayar-and-cevir', 'Çarkı çevir']
    },
    rapor: {
      1: ['w-91', 'Saatlik kullanım'],
      2: ['ayar-win-gecmis', 'Tümü'],
      6: ['ayar-win-karne', 'Karne modülü aktif'],
      7: ['w-82', 'Konu karşılaştırması'],
      8: ['ayar-win-istatistik', 'İstatistiği sıfırla'],
      9: ['ayar-win-karne', 'Ekran süresi'],
      10: ['ayar-win-cikti', 'Karne dönemi'],
      11: ['w-82', 'Çalışma önceliği']
    },
    bildirim: {
      1: ['ayar-win-olay', 'Yenile'],
      2: ['ayar-win-olay', 'Teknik ayrıntılar'],
      3: ['ornek-win-bildirim', 'Yanıtla']
    },
    pin: {
      1: ['w-138', 'Yeni PIN'],
      3: ['w-138', 'Kurtarma kodu oluştur'],
      6: ['ayar-win-pin', 'Kurtarma kodu'],
      7: ['ayar-win-pin', 'Kurtarma kodu']
    },
    koruma: {
      1: ['windows-guvenli-mod', 'Koruma Motoru'],
      2: ['windows-guvenli-mod', 'Yönetici olarak aç'],
      3: ['windows-guvenli-mod', 'Yönetici olarak aç'],
      4: ['ayar-win-kaldir', 'Yerel verileri de sil'],
      9: ['windows-guvenli-mod', 'Otomatik Başlatma'],
      10: ['wk-69', 'Güvenli Mod'],
      11: ['ayar-win-kapat', 'AliKa’yı Kapat']
    },
    gorunum: {
      1: ['w-130', 'Görünüm'],
      3: ['ayar-win-iyi', 'Yumuşak iniş'],
      4: ['ayar-win-iyi', 'Göz molası hatırlatması'],
      5: ['ayar-win-erisim', 'Erişilebilirlik'],
      7: ['ayar-win-erisim', '%100'],
      8: ['ayar-win-iyi', 'Öğrenme kaydını aç'],
      9: ['ayar-win-iyi', 'Aralığı azalt']
    },
    yedek: {
      1: ['ornek-win-yedek', 'Şifreli yedek oluştur'],
      2: ['ornek-win-yedek', 'Yedekten geri yükle'],
      3: ['ayar-win-lisans', 'Satın al'],
      4: ['ayar-win-arsivyedek', 'Geri yükle'],
      5: ['ayar-win-satin', 'Satın al']
    },
    destek: {
      1: ['w-114', 'Yenile'],
      3: ['w-114', 'Ne oldu?'],
      4: ['w-114', 'Raporu hazırla'],
      6: ['windows-kurallar', 'Haftalık tablo']
    }
  },
  and: {
    kurulum: {
      2: ['ak-22', 'Çocuğun telefonu'],
      3: ['ak-51', 'Günlük süre'],
      5: ['izin', 'Kullanım erişimi'],
      6: ['android-panel', 'Bugünkü kullanım'],
      9: ['izin', 'Kullanım erişimi'],
      10: ['ayar-and-eka', 'Odak modu'],
      11: ['ak-51', 'Günlük süre'],
      12: ['ak-58', 'Gereken doğru sayısı']
    },
    abonelik: {
      1: ['ayar-and-plan', 'Aylık'],
      2: ['ev-20', 'Satın almayı geri yükle'],
      3: ['ev-20', 'Aile aboneliğine katıl'],
      4: ['ayar-and-kod', 'Erişim kodu']
    },
    bugun: {
      1: ['android-panel', 'Bugünkü kullanım'],
      3: ['ayar-and-hiz', 'Zaman Yönetimi'],
      4: ['ayar-and-uygsure', 'Kelime oyunu · 20 dk'],
      8: ['a-19', 'Günlük, haftalık veya aylık'],
      9: ['ayar-and-ozet', 'Bonusu sıfırla'],
      11: ['android-kurallar', 'Kurallar']
    },
    profil: {
      4: ['yas', 'Önerilen modu kullan'],
      5: ['yas', 'Ergen kilidi'],
      6: ['ak-22', 'Çocuğun telefonu'],
      11: ['yas', 'Önerilen modu kullan']
    },
    cocuk: {
      1: ['ayar-and-kilit', 'Kilit nedeni'],
      2: ['android-cocuk-ana', 'Soru çöz, süre kazan'],
      3: ['ayar-and-havuz', 'Havuzdan 15 dk kullan'],
      4: ['ayar-and-kapi', 'Tamamladım · Deniz Feneri'],
      5: ['ayar-and-yardim', 'Aileme mesajım'],
      6: ['ayar-and-izinpin', 'PIN']
    },
    cocuktan: {
      1: ['ornek-and-kitap', 'Bitirdim · ebeveyne gönder'],
      2: ['ornek-and-disari', 'Ekranı kullanmadım · ebeveyne gönder'],
      3: ['ornek-and-odev', 'Okudum, 10 soruluk mini quize başla'],
      4: ['ornek-and-soz', 'Kabul ediyorum'],
      5: ['vitrin', 'Vitrin'],
      7: ['vitrin', 'Satın al'],
      8: ['ornek-and-odevsoru', 'C seçeneği']
    },
    calisma: {
      1: ['android-cocuk-ana', 'Okulda işlediklerim'],
      2: ['android-cocuk-ana', 'Kütüphanemi aç'],
      7: ['ayar-and-odak', 'Odağı bitir'],
      8: ['android-soru-coz', 'Bugünkü kazanç'],
      9: ['ornek-and-ses', 'Model sesi dinle'],
      10: ['yanit', 'Çözüm kâğıdını aç'],
      11: ['ayar-and-konular', 'Kesirler'],
      15: ['ornek-and-kayit', 'Kaydı tamamla'],
      16: ['ornek-and-dinle', 'Kaydımı dinle ve karşılaştır']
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
      4: ['ayar-and-ortak', 'Biyometrik ile kilit aç'],
      5: ['ak-22', 'Ortak kullanılan telefon'],
      6: ['a-100', 'Ödüller dahil tavan']
    },
    odul: {
      1: ['android-kazanc', 'Gereken doğru sayısı'],
      2: ['android-kazanc', 'Günlük kazanılabilir üst sınır'],
      3: ['android-kazanc', 'Soru çözerek süre kazanma açık'],
      5: ['ayar-and-carkayar', 'Şans çarkını aç'],
      7: ['android-matematik', 'Otomatik üret'],
      9: ['ornek-and-quiz', 'İsteği temizle']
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
      4: ['ornek-and-quiz', 'İsteği temizle'],
      5: ['icerik-indir', 'ChatGPT ile soru bankası hazırla'],
      6: ['soru-form', 'Doğru yap'],
      9: ['ornek-and-kaldir', 'Kaldır · birinci soru'],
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
      1: ['ornek-and-ata-yerel', 'Görev adı'],
      3: ['ornek-and-teslim', 'Onayla'],
      4: ['a-119', 'Ödev kapısı'],
      5: ['ornek-and-hazirla', 'Çocuğa görev hazırla'],
      10: ['ornek-and-ata-yerel', 'Çocuğa ata'],
      11: ['ornek-and-teslim', 'Geri gönder'],
      13: ['ornek-and-isler', 'Ödülü yeniden dene']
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
      4: ['ornek-and-lgs', 'Form 1'],
      7: ['android-sinav', 'Soru sayısı'],
      8: ['ornek-and-lgs', 'İşlenen konular'],
      9: ['android-sinav', 'Tarih ve saat']
    },
    oturum: {
      1: ['soru', 'Seçenekler'],
      2: ['soru', 'Boş bırak'],
      3: ['ornek-and-lgs', 'Oturum önizlemesi'],
      4: ['sonuc', 'Açıklamalar']
    },
    esle: {
      1: ['ayar-and-ag', 'Yerel ağ erişimine izin ver'],
      2: ['ev-43', '6 haneli kısa kod'],
      3: ['ak-82', 'Aileye Katıl'],
      4: ['ornek-and-cihaz', 'Eşleşmiş cihaz'],
      5: ['a-80', 'Manuel adres'],
      6: ['ayar-and-onay', 'Onayla ve Katıl'],
      7: ['ev-43', '6 haneli kısa kod'],
      8: ['ak-82', 'Aileye Katıl'],
      10: ['ayar-and-ag', 'Yerel ağ erişimine izin ver']
    },
    gonder: {
      1: ['ornek-and-family', 'Bu cihazı seç'],
      2: ['ev-177', 'Dakika'],
      3: ['ornek-and-ata', 'Görev'],
      4: ['ornek-and-soru', 'Soru'],
      6: ['ornek-and-sinav', 'Tarih ve saat'],
      7: ['ornek-and-kapisi', 'Kapıyı etkinleştir'],
      9: ['ornek-and-family', 'Oyuna davet et'],
      10: ['ornek-and-ilet', 'Konu anlatımı · 10 bağlı soru']
    },
    mesaj: {
      1: ['ornek-and-family', 'Bu cihazı seç'],
      2: ['ornek-and-family', 'Cihazı şimdi kilitle'],
      5: ['ornek-and-cihaz', 'Cihaz adını kaydet'],
      6: ['ornek-and-chat', 'Yanıtla · gelen'],
      7: ['ornek-and-chat', 'Yeniden dene'],
      8: ['ornek-and-chat', 'Mesaj yazın'],
      9: ['ornek-and-chat', 'Konuşma seçenekleri'],
      11: ['ornek-and-gece', 'Dakika'],
      12: ['ornek-and-komut', 'Ping'],
      15: ['ornek-and-kilit', 'Uygula'],
      16: ['ornek-and-reply', 'İptal'],
      17: ['ornek-and-ayir', 'Cihazı aileden kaldır'],
      18: ['ornek-and-secenek', 'Bildirimleri sessize al']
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
      5: ['ayar-and-tv', 'TV süre bakiyesi'],
      6: ['tv-kur', 'Ebeveyn kurtarma']
    },
    kumanda: {
      1: ['ev-201', 'Telefondan cevaplayın'],
      2: ['ayar-and-sec', '60'],
      3: ['ayar-and-cevir', 'Çarkı çevir'],
      4: ['ev-201', 'Telefondan cevaplayın'],
      5: ['ayar-and-meteor', 'KALKAN'],
      6: ['ayar-and-bekleme', 'Kalkış']
    },
    aile: {
      1: ['ayar-and-eka', 'Odak modu'],
      2: ['android-anlasma', 'Madde'],
      3: ['android-lig', 'Ligde görünen adın'],
      4: ['android-arkadas-oner', 'Arkadaş ailesine öner'],
      5: ['android-anlasma', 'Sözünüz'],
      6: ['android-lig', 'Ligi güncelle']
    },
    rapor: {
      3: ['karne', 'Haftalık Karne'],
      4: ['karne', 'Web / Video'],
      5: ['ayar-and-hafta', 'Haftayı paylaş'],
      7: ['a-64', 'Soru ve doğru oranı'],
      10: ['a-64', 'Dönem'],
      11: ['a-64', 'Soru ve doğru oranı']
    },
    bildirim: {
      1: ['karne', 'Olaylar'],
      4: ['ornek-and-chat', 'Mesaj yazın'],
      5: ['ornek-and-gecmis', 'Eski mesajlar']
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
      15: ['ayar-and-kalici', 'Otomatik başlatma · Ayarı aç'],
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
      2: ['ayar-and-eka', 'Odak modu'],
      3: ['hata-raporu', 'Hata raporu gönder'],
      5: ['hata-raporu', 'Hata raporu gönder'],
      6: ['android-hafta', 'Pazartesi'],
      7: ['ayar-and-dar', 'Ayrıntıyı aç']
    }
  }
};

// Bazı düğmeler yalnız belirli bir kayıt, oturum veya cihaz varsa görünür.
// Bu adımlarda başlangıç noktası ile sonraki işlemi ayır.
const guideNotes = {
  win: {
    pin7:'Kodunuz yoksa Cancel ile çıkın. Dosyanızı veya basılı kopyayı kontrol edin. Eşleştirme ve lisans kodları burada geçmez.',
    esle3:'Bu işlem aileye katılacak Android cihazda yapılır. Bilgisayarda Cihaz ekle’yi açın ve iki ekrandaki kodları karşılaştırın.',
    destek6:'Seçili çocuk ve gün doğruysa haftalık tabloyu kontrol edin. Kaydedilen süre farklıysa takvim istisnalarına ve uygulama sınırlarına bakın.',
    takvim8:'Aynı güne birden çok dönem denk gelirse önce Sınav haftası, sonra Tatil, ardından Okul süresi geçerlidir.',
    kurulum7:'Kuruluma dönmek için Kurulum sihirbazı’nı açın. İlk kurulumda dil ve bilgilendirme adımlarıyla başlayın.',
  },
  and: {
    destek6:'Örnekte pazartesi işaretli. Kendi gününüzdeki dakikayı kontrol edin. Kaydet sonrasında aynı günün değerini doğrulayın.',
    esle1:'İki cihaz aynı yerel ağda olmalı. Sistem bu uyarıyı gösteriyorsa AliKa için yerel ağ erişimine de izin verin.',
    cocuk6:'Ana ekranda Ebeveyn girişi’ne dokunun. Ardından ebeveyn PIN’ini bu alana girip Onayla’yı seçin.',
    kurulum2:'Telefonun kullanımına uygun rolü seçin. Örnekte çocuğun telefonu işaretli. Ortak telefon ve ebeveyn telefonu diğer iki seçenektir.',
    gunluk10:'Örnekte cumartesi işaretli. Yalnız değiştireceğiniz günün dakikasını düzenleyin ve haftalık bölümün altındaki Kaydet’e dokunun.',
    sinav9:'Tarih ve saati kontrol edin. Sınav zaten listeleniyorsa tekrar eklemeyin. Hedef cihazda sınav modunun ve programın etkin olduğunu doğrulayın.',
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
          '<span class="pv-crop"><img draggable="false" alt="'+src.title+' ekranı" src="'+src.file+'" style="width:'+pct(src.width/w)+';height:'+pct(src.height/h)+';left:'+pct(-x/w)+';top:'+pct(-y/h)+'"></span>'+
          '<span aria-hidden="true" class="pv-overlay"><span class="pv-box" style="left:'+pct((pin.x-x)/w)+';top:'+pct((pin.y-y)/h)+';width:'+pct(pin.w/w)+';height:'+pct(pin.h/h)+'"></span></span>'+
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
