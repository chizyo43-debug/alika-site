// Her satır Türkçe kılavuzda aranabilen bir işlemdir.
// w ve a, yalnızca o platformda gösterilecek satırları belirtir.
const handbook = (() => {
  const pages = [];
  let group;
  const rules = 'Panel → Zaman Yönetimi → Tüm kural ayrıntıları';
  const quiz = 'Profil → Sorular';
  const prefs = 'Profil → Ayarlar';
  function page(id, title, win, and, steps, media = {}) {
    pages.push({ id, group, title, win, and, steps, ...media });
  }
  group = 'İlk kullanım';
  page('kurulum','İlk kurulum ve cihaz seçimi','Kurulum sihirbazı','İlk açılış',[
    ['AliKa’yı nereye kuracağım?', 'Süreyi saymasını istediğiniz Windows bilgisayara Microsoft Store’dan kurun. İlk açılışta dili seçin ve ebeveyn için 4–12 rakamlı bir PIN oluşturun. Kurtarma kodunu oluşturup çocuğun erişemeyeceği bir yere kaydedin.', 'win'],
    ['Bu telefon kimin?', 'Google Play’den kurun. Çocuğun kendi cihazında Çocuğun telefonu, sırayla kullandığınız cihazda Ortak kullanılan telefon, yalnız yönetmek istediğiniz cihazda Ebeveynin telefonu seçin. Ebeveyn telefonunda çocuk kuralları çalışmaz.', 'and'],
    ['İlk planı oluşturun', 'Bilgilendirmeyi okuyun. Çocuğunuzla adını ve yaşını kontrol edin. Günlük süreyi, uyku saatlerini ve soru ödülünü birlikte seçin. İlk gün için tek bir oyun sınırıyla başlayabilirsiniz.'],
    ['Kurulumu tamamlayın', 'Web filtresi ve koruma seçeneklerini inceleyin. Başka bir cihazınız yoksa eşleştirmeyi atlayın. Özette süreleri doğrulayıp Kurulumu bitir’i seçin. Güvenli Mod için önce yönetici hesabıyla ilgili açıklamayı okuyun.', 'win'],
    ['PIN ve izinler', 'Ebeveyn PIN’ini oluşturun. Çocuk cihazında istenen kullanım erişimini ve uygulama üzerinde gösterme izinlerini sistem ekranında onaylayıp AliKa’ya dönün. Panelde Kurulumu tamamlayın uyarısı varsa eksik adımı açın.', 'and'],
    ['İlk kuralı deneyin', 'Çocuğunuzla birlikte bir uygulama açın. Birkaç dakika sonra ebeveyn paneline dönüp kullanımın arttığını doğrulayın. Sayacın görünmemesiyle sürenin sayılmaması ayrı sorunlardır.']
  ],{video:['windows-ilk-kurulum','android-ilk-kurulum']});
  page('bugun','Bugünkü kullanım ve kalan süre','Bugün','Panel → Günlük özet',[
    ['Kalan zamanı okuyun','Bugünkü kullanım harcanan süreyi gösterir. Ek süre verildiyse toplam hak değişebilir. Bir oyun açılmıyorsa önce oyunun kendi limitini, sonra uyku saatini kontrol edin.'],
    ['Bugünkü kurallar','Bugünkü hak ve Soru çözerek kazandı değerlerini karşılaştırın. Süre havuzu birikimini ayrı okuyun. Kuralları değiştir ile planı düzenleyin. Sizi bekleyen bölümünden görevleri açın.','win'],
    ['Hızlı işlemler','Hızlı işlemler bölümünden Zaman Yönetimi, Uygulama Yönetimi, Raporlar veya Öğrenme’yi açın. Uygulama sınırlarına bakmak için Uygulama Yönetimi’ne dokunun. Bağlı cihazları görmek için panelde Cihazlarım satırındaki Tümü’nü seçin.','and'],
    ['Hangi uygulamada ne kadar kaldı?', 'Toplam kullanım ile uygulama kullanımını ayrı okuyun. Örneğin 60 dakikalık günün 20 dakikasını 20 dakika sınırı olan bir oyunda geçiren çocuk için 40 dakika kalır. Oyun kendi sınırına ulaşmıştır.']
  ],{image:['windows-panel-bugun','android-panel'],video:['windows-ebeveyn-paneli','android-ebeveyn-paneli']});
  page('profil','Çocuk ve ebeveyn profilleri','Aile ve Profiller',prefs+' → Çocuk profili',[
    ['Ad, yaş ve profil','Çocuk Ekle ile ad ve yaşı girin. Var olan kaydı düzenledikten sonra Kaydet’i seçin. Kalıcı Sil için PIN istenir. Geçici bir değişiklik için profili silmeyin.','win'],
    ['Ebeveyn ekleme','Ebeveyn Ekle ile ad ve rolü seçin, yeni PIN’i iki kez yazın. Ebeveyn Değiştir ile kendi profilinize geçin. PIN Değiştir seçili ebeveyni etkiler.','win'],
    ['Hazır profil önerileri','Ayarlar → Aile ve Çocuk bölümünden yaş grubuna uygun önerileri inceleyin. Uygula sonrası Kurallar’ı kontrol edin. Haftalık tablo açıksa günün tablosu kullanılır.','win'],
    ['Yaşa göre görünüm','Ad ve yaşı girin. Önerilen modu kullan ile yaşa uygun ekran tarzına geçin. Elle seçimde 5–7, 8–11, 12–14 veya 15–18 yaş grubunu seçin. Yanlış seçim yaptıysanız Geri al’a dokunun.','and'],
    ['Ergen kilidi','Kapalı, Açık veya Otomatik seçin. 12 yaş ve üzerinde otomatik seçenek süre aşımı, uyku ihlali ve kaçırılan hedefler gibi durumlara tepki verir.','and'],
    ['Telefonun rolünü değiştirme','Ayarlar → Bu telefon kimin? bölümünde yeni rolü seçip ebeveyn PIN’iyle onaylayın. Çocuğun cihazında ebeveyn rolüne geçerseniz kurallar devre dışı kalır.','and']
  ]);
  page('cocuk','Çocuğun ekranı ve kilit mesajları','Çocuk ekranı → Kilit','Çocuk ekranı → Kilit',[
    ['Süren bittiğinde','Ekranın neden kapandığını kilit mesajından okuyun. Bir uygulamanın süresi bittiyse diğer izinli uygulamaları kullanabilirsiniz. Uyku saati başladıysa ek dakika kazanmak kilidi kaldırmaz.'],
    ['Soru çöz, süre kazan','Bu seçenek görünüyorsa soruyu açın, cevabı işaretleyin ve sonucu kontrol edin. Ebeveynin belirlediği doğru sayısına ulaşınca ek dakika kazanırsınız. Günlük ödül sınırı dolduysa başka soru çözmek o gün ek süre kazandırmaz.'],
    ['Biriken dakikaları kullanma','Kilit ekranında Havuzdan kullan seçeneği görünüyorsa gösterilen dakika miktarına bakıp seçin. Bakiye yetersizse, harcama tavanı dolduysa veya gece kilidi geçerliyse süre eklenmeyebilir.'],
    ['Önce görevlerini tamamla','Sıradaki sorumluluğu açın. Ödevi bitirin veya verilen işi tamamladığınızı bildirin. Ebeveyn onayı gerektiren bir işse onaydan sonra tekrar kontrol edin.'],
    ['Yardım isteme','Kilit ekranında Ebeveynime geri bildirim gönder’e dokunun. Alıcı cihazı seçin. Aileme mesajım alanına en fazla 500 karakter yazıp Gönder’e dokunun. Mesajlarım bölümünde yanıtı kontrol edin. Mesaj göndermek kilidi açmaz.','and'],
    ['Geçici izin','Kilit ekranında Ebeveyn girişi’ne dokunup telefonu ebeveyne verin. Ebeveyn, PIN ile 5 dk izin ver bölümünde PIN’ini girip Onayla’ya dokunur. Ortak telefonlarda bu işlem ebeveyn oturumunu açabilir. İzin gerekmiyorsa Ana ekrana dön’ü seçin.','and'],
    ['Ebeveyn girişi','Kilit ekranında ebeveyn kendi PIN’iyle açabilir. Yeniden kilitlenme süresini Kurallar → Uyku saati bölümünde belirleyin. Bilgisayarı Kapat düğmesi bilgisayarı kapatır.','win']
  ],{image:['windows-soru-coz','android-cocuk-ana']});
  group = 'Süre ve sınırlar';
  page('gunluk','Günlük ve haftalık süre','Kurallar → Günlük ekran süresi',rules+' → Günlük toplam süre',[
    ['Her gün aynı süreyi vermek','Her gün verilen süre alanına başlangıç hakkını dakika olarak yazın. Haftalık tablo kullan kapalıyken bu değer her gün geçerlidir. Sayfanın altından Kaydet’i seçin.','win'],
    ['Bir günde en fazla','Soru ödülleri ve havuzla ulaşılabilecek toplamı belirleyin. Başlangıç 60, tavan 75 ise bu iki kaynaktan en fazla 15 dakika daha kullanılabilir. Ebeveynin verdiği ek süre bu tavanı aşabilir.','win'],
    ['Hafta sonu farklı olsun','Haftalık tablo kullan’ı açın. Pazartesiden cumaya 60, cumartesi ve pazara 90 yazıp kaydedin. Aynı süreye dönmek için tabloyu kapatıp günlük değeri kontrol edin.','win'],
    ['Günlük toplam süre','Dakikayı girin ve kaydedin. Örneğin bir buçuk saat için 90 yazın. Muaf uygulamalar bu bütçeden düşmez. Bu alandaki 0 sınırsız kullanım demektir.','and'],
    ['Günlere ayrı süre verin','Pazartesiden pazara her günün dakika alanını düzenleyin. Hafta içi için 60, cumartesi ve pazar için 90 yazabilirsiniz. Kaydettikten sonra Zaman Yönetimi’nde bugünün hedefini kontrol edin.','and'],
    ['Haftalık tavan neyi değiştirir?', 'Haftalık tavan açık seçeneği yedi ayrı gün alanını açar. Pazartesi 60, salı 45 yazarsanız pazartesi için 60, salı için 45 dakika geçerli olur. Haftanın tamamına ortak bir kota ayrılmaz. Anahtarı kapatıp kaydederseniz günlük toplam süreye dönersiniz.', 'and'],
    ['Beklediğim süre görünmüyor','Bugünün tarihini kontrol edin. Tatil, okul veya sınav haftası için Profil takvimi açıksa o tarihe atanmış dönemi de inceleyin.']
  ],{image:['windows-kurallar','android-kurallar'],video:['ilk-gun-ayarlari','ilk-gun-ayarlari']});
  page('uyku','Uyku saati ve gece kilidi','Kurallar → Uyku saati',rules+' → Gece modu',[
    ['Ekran akşam kaçta kapansın?','Uyku saati veya Gece modu anahtarını açın. Başlangıç kilidin devreye gireceği, Bitiş yeniden kullanıma izin verileceği saattir. Örneğin 21:30 ve 07:00 girip kaydedin.'],
    ['Sabah kilit hâlâ açıksa','Cihazın tarih ve saatini kontrol edin. Başlangıç ile bitişin yerlerini ve geceyi geçen aralığı doğrulayın. Gündüz de günlük sınır veya uygulama engeli geçerli olabilir.'],
    ['PIN ile açınca kilitsiz süre','Kilit ekranını PIN ile açtığınızda yeniden kilitlenmeden kaç dakika geçeceğini belirleyin. Kalıcı saat değişikliği için Başlangıç ve Bitiş alanlarını düzenleyin.','win'],
    ['Ek dakika geceye taşınır mı?','Havuzdaki dakika uyku saatini geçersiz kılmaz. Akşam daha geç kullanıma izin vermek için doğrudan saat aralığını değiştirin.']
  ],{image:['windows-kurallar','android-kurallar']});
  page('takvim','Tatil, sınav haftası ve misafir','Takvim ve misafir',rules+' → Profil takvimi',[
    ['Okul ve tatil için farklı limit','Profil takvimini açın. Okul, Tatil ve Sınav haftası günlük tavanlarını dakika olarak girin. Tarih aralığı ekle ile dönemi ve başlangıç, bitiş günlerini seçin. Kaydedip tarih aralıkları listesine bakın.'],
    ['Takvimde tarih yokken','Hiçbir aralığa denk gelmeyen günlerin hangi profili kullanacağını seçin. Tatil bittikten sonra da tatil limiti görünüyorsa bu seçime ve bitiş tarihine bakın.'],
    ['Misafir modu','Kısa süreliğine süre kurallarını duraklatmak için misafir süresini girin. Misafir modunu başlat ile onaylayın. Erken dönmek için Misafir modunu bitir’i seçip normal planı kontrol edin.'],
    ['Tarih biçimi ve süre','Tarihleri yıl-ay-gün sırasıyla yazın. Misafir süresi 15 ile 720 dakika arasında olmalıdır.','and']
  ]);
  page('havuz','Kullanılmayan süreyi biriktirme','Kurallar → Süre havuzu ve paylaşma',rules+' → Süre Havuzu',[
    ['Süreyi ertesi güne devretme','Süre havuzunu açıp kaydedin. Kullanılmayan günlük süre belirlenen sınırlar içinde birikir. Harcamak için çocuk kilit ekranındaki Havuzdan kullan seçeneğini seçer. Uyku saati yine geçerlidir.'],
    ['Bakiyeyi kontrol etme','Kurallar’da en yüksek bakiye ile kaç gün sonra silineceğini okuyun. Bugün → Süre havuzu kartında Biriken süreyi kontrol edin.','win'],
    ['Kazanma ve harcama tavanı','Günlük kazanma tavanı bir günde birikebilen, günlük harcama tavanı ise havuzdan kullanılabilen dakikadır. Örneğin 20 dakika devredip günde en çok 10 dakika harcamaya izin verebilirsiniz.','and'],
    ['Bakiye ve son kullanma','Havuz bakiyesi tavanı ile toplam birikimi, Son kullanma süresi ile dakikaların kaç gün saklanacağını seçin. Alan görünmüyorsa Profil → Ek özellikler → Hafta sonu havuzu seçeneğine bakın.','and']
  ]);
  page('hediye','Bir defalık ek süre verme','Ödüller → Süre hediye et','Panel → Süre hediye et',[
    ['Ek süre nereye?','Toplam ekran süresi, uygulama veya site hedefini seçin. Oyun kendi limitine takıldıysa hedefi oyun olarak seçin. Hazır sürelerden birine basın veya Eklenecek dakika değerini girip Ver’i seçin.','win'],
    ['Bugünkü ek süreler','Hedef ve eklenen dakikayı kontrol edin. Yanlış hedefe verdiyseniz Sıfırla işleminden önce hangi bonusun kaldırılacağını kontrol edin. Rozetler çocuğun çalışmasıyla açılır.','win'],
    ['Bugüne dakika ekleyin','Süre hediye et kartındaki dakika düğmelerinden istediğinize dokunun. Toplam bonusun değiştiğini kontrol edin. Hediye sadece bugün kullanılabilir ve uyku saatini aşmaz.','and'],
    ['Kalıcı bir artış gerekiyorsa','Bir defalık hediye yerine günlük veya haftalık planı düzenleyin. Soru başına kazanımı değiştirmek için Sorular bölümünü açın.']
  ]);
  page('oyun','Oyun ve uygulama sınırları','Uygulama ve internet','Panel → Uygulama Yönetimi → Tüm kural ayrıntıları',[
    ['Bir oyunu 20 dakika ile sınırlayın','Uygulama limitleri altında uygulama ekleyin. Oyunu seçin, dakika alanına 20 yazın ve kaydedin. Engelli listesine de eklediyseniz oyunun kullanılabilmesi için oradaki engeli kaldırın.'],
    ['Uygulama listede yoksa','Yenile ile listeyi güncelleyin. Gerekirse Dosyadan (.exe) ile oyunun çalıştırılabilir dosyasını seçin. Başlatıcının ve oyunun farklı dosyalar olabileceğine dikkat edin.','win'],
    ['Süreyi değiştir','Sınırlı uygulamalarda satırı bulun. Süreyi değiştir ile yeni dakika değerini girin. İzinli, Sınırlı ve Engelli listelerinden durumunu kontrol edin.','and'],
    ['Uygulamayı tamamen engelleyin','Engelli uygulamalar altında uygulamayı seçip kaydedin. Yeniden izin vermek için bu listeden kaldırın. Günlük toplam süre ayrıca uygulanır.'],
    ['Yeni uygulamalar onayımı beklesin','Yeni kurulan uygulamaların kullanılmadan önce onayınıza gelmesi için bu seçeneği açın. Yeni yüklenen bir oyun açılmıyorsa önce onay durumuna bakın.'],
    ['Muaf ve eğitim uygulamaları','Muaf uygulama ekle ile günlük bütçeden düşmeyecek uygulamaları seçin. Eğitim uygulaması ekle ile ders için kullanılacakları ayrı listeleyin. Eğitim süresini Ayarlar → Eğitim modu bölümünde belirleyin.','and']
  ]);
  page('web','Web filtresi ve güvenli arama','Uygulama ve internet → Web filtresi',rules+' → Web filtresi',[
    ['Bir siteyi engelleyin','Web filtresini açın. Engelli siteler alanına yalnız alan adını girin, örneğin example.com. Ekle veya Siteyi engelle ile listeye alın. Geri almak için ilgili satırı kaldırın ve kaydedin.'],
    ['Güvenli arama','Önce web filtresini, ardından Güvenli arama’yı açın. Tek bir alan adını engellemek istiyorsanız ayrıca Engelli siteler listesine ekleyin.'],
    ['Site süre limitleri','Site adresini girip Site ekle’ye basın. Yeni satırda eksi ve artı ile günlük dakika sınırını ayarlayıp kaydedin. Süre dolunca site gün sonuna kadar kapanır. Site tamamen engellenmişse engelli listesini de kontrol edin.','win'],
    ['Tarayıcı beyaz listesi','İzin verilen tarayıcıları seçin, sonra beyaz listeyi etkinleştirip kaydedin. Kullanılmasını istediğiniz tarayıcının listede kaldığını kontrol edin.','win'],
    ['Web filtresi VPN’i','Bilgilendirmeyi okuyup kabul ediyorsanız Android’in bağlantı isteğini onaylayın. Filtre çalışmıyorsa başka bir VPN’in etkin olup olmadığına ve AliKa’nın filtre durumuna bakın.','and']
  ]);
  page('paylasim','Ortak telefon ve çocuk modu',null,'Profil → Paylaşım',[
    ['Ödünç vermeden önce','Profil → Ayarlar → Bu telefon kimin? alanından Ortak kullanılan telefon’u seçin. Paylaşım modunu açın. Kapalı durumda bu telefonda paylaşım kuralları çalışmaz.'],
    ['Çocuğa açık uygulamalar','İzin verilen uygulama ekle ile kullanılabilecek uygulamaları belirleyin. Engelli uygulama ekle ile kapalı kalacakları seçin. Aynı uygulamanın iki listede bulunmadığını kontrol edin.'],
    ['Temel süre ve günlük tavan','Temel süreyi ve soru ödülleri dahil günlük tavanı 1–1440 dakika aralığında girin. Tavanı temel süreden düşük tutmayın. Kaydettikten sonra Çocuğa ver ile çocuk moduna geçin.'],
    ['Ebeveyn moduna dönüş','Telefonu geri aldığınızda ebeveyn doğrulamasıyla çıkın. Biyometrik ile kilit aç seçeneğini kullanacaksanız cihazda kayıtlı biyometrilerin kime ait olduğunu kontrol edin.']
  ]);
  group = 'Sorular ve öğrenme';
  page('odul','Soru çözerek süre kazanma','Sorular → Soru ayarları',quiz+' → Soru sistemi',[
    ['Kaç doğru cevap 1 dakika kazandırır?', 'Soru çözerek süre kazanmayı açın. Bir dakika için 2 doğru seçerseniz 12 doğru, 6 dakika eder. Daha çok doğru gerektiren bir oran seçerseniz aynı sayıda cevap daha az süre kazandırır.'],
    ['Günlük ödül ve soru sınırı','Günde en fazla kazanılan süreyi dakika olarak girin. Ödül tavanı 5 dakika ise 12 doğruyla hesaplanan 6 dakikanın en fazla 5’i eklenir. Günlük soru üst sınırı ise kaç soru çözülebileceğini belirler.'],
    ['Soru gelmiyorsa','Soru bankasındaki dersleri ve işlenen konu seçimini kontrol edin. Otomatik matematik sorularını açarak hazır soru olmadan da işlem soruları üretebilirsiniz.'],
    ['Matematik zorluğu','Sorular → Otomatik matematik soruları üret kutusunu açıp zorluğu seçin. Günlük en fazla soru alanında 0, soru adedini sınırsız bırakır. Kaydet’i seçin.','win'],
    ['Şans Çarkı','ALTIN özelliği olan sürümlerde Şans çarkını aç anahtarını açıp Kaydet’e dokunun. Çocuk Odam ekranında ücreti ve kalan hakkı kontrol edip Çevir’e dokunur. Bu özellik mevcut sürümde gizli. Görsel, test ortamında açılan özelliği gösterir.','and']
  ],{image:['windows-soru-coz','android-odul-kurali']});
  page('yanlis','Soru süresi, yanlışlar ve ortalama','Sorular → Soru ayarları',quiz+' → Soru sistemi',[
    ['Soru başına süre sınırı','Süre sınırını açın ve saniye girin. Okuma süresi yetmiyorsa değeri artırın veya sayacı kapatın.'],
    ['Kaç yanlışta ceza?','Süre dolduğunda işaretlenmemiş cevap yanlış sayılır. Kaç yanlışta ceza alanı ile düşülecek dakikayı birlikte belirleyin. Kesinti soru kazancından yapılır. 0 yanlış seçmek cezayı kapatır.','win'],
    ['Üst üste yanlış','Ceza için üst üste yanlış alanına sayıyı, Yanlış cezası alanına dakikayı girin. İlk değeri 0 yapmak bu kuralı kapatır.','and'],
    ['Günlük ortalama','Ortalama kuralını açarsanız önce en az soru sayısını seçin. Başarı eşiğinin üstü için ödül, alt eşik için ceza dakikasını girin. Örneğin 10 soru şartı varsa 8 soruda bu kural uygulanmaz. Android’de değerlendirme dünkü ortalamaya göredir.']
  ]);
  page('banka','Kendi sorularınızı ekleme','Sorular → Soru bankası',quiz+' → Kütüphane ve içerik',[
    ['Tek soru hazırlayın','Soru ekle ile konuyu, metni ve seçenekleri yazın. Doğru şıkkı işaretleyin. Açıklama alanı varsa çözümü ekleyin. Kaydettikten sonra soruyu listede bulun.'],
    ['Excel veya CSV ile toplu ekleyin','Excel şablonu kaydet ile başlıkları alın. Doldurduğunuz dosyayı Toplu ekle → Dosyadan yükle ile açın veya satırları yapıştırın. Önizle’de doğru şıkları kontrol edip Ekle ve kaydet’i seçin.','win'],
    ['XLSX, ZIP veya CSV seçin','Cihazdan ekle altında XLSX ile konu ve soru ekle ya da İndirilen sınıf ZIP’ini ekle seçeneğini kullanın. Diğer yöntemler ve araçlar altında boş şablon, Hızlı CSV ve konu anlatımı ile soru CSV’lerini birlikte ekleme bulunur. Önizlemeyi onaylayın.','and'],
    ['Yeni soru isteği','Çocuk bankayı bitirdiğinde yeni soru ekleyip isteği kapatın. Aynı sorular yeniden gelsin istiyorsanız Çözülenleri sıfırla veya Ustalıkları sıfırla seçeneğini kullanın. Tümünü sil komutu bankadaki içeriği kaldırır.'],
    ['Dışarıda soru hazırlama','Soru üretme aracında konu ve kapsamı seçin. Verilen istemi kopyalayıp hazırlanan dosyayı ilgili içe aktarma ekranında açın. Çocuğa sunmadan önce soruları ve cevap anahtarını kendiniz gözden geçirin.']
  ],{image:[null,'android-soru-coz']});
  page('kutuphane','Ders arşivi ve konu kapsamı','Kütüphane',quiz+' → Kütüphaneyi düzenle',[
    ['Ders içeriğini yönetin','İçerik Ekle ile türü seçin. Onay Bekleyenler’de içeriği inceleyin. Ders Arşivi, Soru Bankam, Kitaplar veya Paketler altında kaydı bulun. Görünmüyorsa Reddedilenler ve Sorunlu Dosyalar bölümlerine bakın.','win'],
    ['Kütüphaneyi yedekleyin','Araçlar → Yedekleme’de ebeveyn PIN’ini girin. Yedek Oluştur ile şifreli kopyayı saklayın. Geri Yükle’de doğru dosyayı seçip işlemin etkileyeceği kayıtları kontrol ederek onaylayın.','win'],
    ['Konu anlatımı ve hazır içerik','AliKa.tr’den doğrulanmış içerik indir ile sınıf paketini seçin. Kendi metniniz için Konu anlatımı ekle altında ders, konu, başlık ve anlatımı girip Kaydet ve kullanıma hazırla’ya dokunun.','and'],
    ['Ders içeriğini toplu kaldırma','Ülke, sınıf ve ders seçin. Etkileri göster ile silinecek içerikleri okuyun. Yalnız doğru kapsamı gördüğünüzde Onayla ve kaldır’a dokunun. Tek soru için arama sonucundaki Kaldır’ı kullanın.','and'],
    ['Yalnız işlenen konulardan soru sorun','Sorular → Öğrenilen konular ve soru kapsamı bölümünde sınıfı seçin. Kütüphanedeki konulardan işlenenleri işaretleyin. Bugünkü programdaki konuları işlendi say ile o günün listesini ekleyin. Seçimi daraltmadan önce listede soru bulunduğuna bakın.']
  ]);
  page('gorev','Ödev, kitap ve gündelik görevler','Görevler → Yeni görev','Panel → Dış dünya görevleri',[
    ['Bir görev verin','Görev adını ve türünü seçin. Kitap için isterseniz yazar ve mini quiz sorusu ekleyin. Dakika ve ALTIN değerlerini belirleyin. Görevi ekle veya Çocuğa ata ile gönderin.'],
    ['Görev ödüllerini sınırlayın','Görev ayarları altında Görevler açık seçeneğini kontrol edin. Günlük maksimum görev ile sayıyı, Günlük ödül tavanı ile verilebilecek toplam dakikayı belirleyip kaydedin.','win'],
    ['Teslim edilen görevi inceleyin','Çocuk tamamladığını bildirdiğinde Onayla veya Geri gönder’i seçin. Ekran dışı 2× görevlerde ebeveyn onayıyla ödül iki katına çıkar. Ödül eklenmezse günlük tavanı kontrol edin, gerekirse Ödülü yeniden dene’ye dokunun.','and'],
    ['Ödev bitmeden oyun açılmasın','Profil → Ayarlar → Ödev ve görev kapısı altında Önce sorumlulukları tamamla’yı açın. Ödevleri beklet ve Dış dünya görevlerini beklet seçenekleriyle hangi işlerin serbest zamanı durduracağını belirleyin.','and'],
    ['Son paketten soru görevi','Profil → Sorular → Görev hazırla ile soru sayısını seçin. Çocuğa görev hazırla’ya dokunun. Son onaylı paketten seçilen sorular sabit kalır. Ödülü ebeveyn onaylar.','and'],
    ['Başka cihaza ödev gönderin','Cihaz ekle → Cihazlara işlem gönder bölümünde hedefi seçip Ödev gönder’e basın. Kütüphaneden konuyu seçip 10 soruluk ödevi gönder’i kullanın. Ödev kilidi ile bekleme kuralını değiştirin. Klasik panelde bu işlemler Ağ işlemleri altında Ödevler ve Ödev ve görevler düğmelerindedir.','win']
  ],{image:['windows-gorevler',null]});
  page('ders','Çalışma planı ve zayıf konular','Çalışma planı',quiz+' → Çalışma planı ve haftalık takvim',[
    ['Haftalık hedef','Planı etkinleştirin. Ders ve soru hedefi ekleyin. Örneğin matematik için 30, fen için 20 soru seçin. Android’de metin alanına Matematik:30, Fen:20 şeklinde yazabilirsiniz.'],
    ['Takvim dilimi ekle','Günü ve saat aralığını seçin. Okul, ödev, çalışma veya sınav türüne göre ders ve konu ekleyin. Yanlış aralığı kaldırıp doğru saatlerle yeniden ekleyin. Windows takviminde dilimler 30 dakikadır.'],
    ['Zayıf konu eşiği','Tekrar gerektiren konuları bulmak için başarı yüzdesi girin ve kaydedin. Öğrenme ekranındaki ölçülen konularla karşılaştırın. Çok az soru çözülmüş bir konu henüz sınıflandırılmayabilir.'],
    ['Çalışma kâğıdı','Zayıf konu seti yazdır ile tekrar sorularını hazırlayın. Haftalık sınav gününü seçip planı kaydedin. Öğrenme Merkezi bölümünden özel not eklemeyi ve 13 yaş üzeri için uyku saatinde ders erişimini ayrı ayrı yönetebilirsiniz.','win'],
    ['PDF hazırlayın','PDF çalışma kâğıdı oluştur ve paylaş ile tekrar konularını ve soru setini açın. Dosyada cevap anahtarı da bulunduğundan paylaşmadan önce sayfaları inceleyin.','and']
  ]);
  page('odak','Odak modu ve eğitim süresi','Çalışma planı → Odak Modu',rules+' → Odak modu',[
    ['Ekrandan uzak kalma','Odak modunu açın. Çocuk oturumu kendisi başlatır. Ödül için en kısa süreyi belirleyin. Daha kısa bir oturum ödül şartını karşılamaz.'],
    ['Oran, tavan ve bekleme','Ödül oranı uzak kalınan bir dakikanın karşılığını belirler. Günlük ödül tavanı toplam kazanımı, iki oturum arası bekleme yeni oturumun ne zaman başlayabileceğini sınırlar.'],
    ['Eğitim modu','Profil → Ayarlar → Eğitim modu’nu açın. Kurallar’da eğitim listesine eklediğiniz uygulamalar günlük oyun bütçesinden düşmez. Eğitim için günlük tavanı dakika olarak girin. Burada 0 sınırsızdır.','and'],
    ['Ders süresini oyun süresine dönüştürme','Dönüşüm oranını yüzde olarak belirleyin. %25 seçildiğinde 40 dakikalık eğitim 10 dakika kazandırabilir. Günlük bonus tavanı bunu sınırlar. Oran veya bonus tavanı 0 ise dönüşüm yapılmaz.','and']
  ]);
  page('sinav','Deneme sınavı ve LGS','Deneme sınavı',quiz+' → Deneme sınavı',[
    ['Sınavı hazırlayın','Deneme sınavını etkinleştirin. Süreyi dakika olarak girin, soru sayısını ve dersleri belirleyin. Hiç ders seçmezseniz tüm derslerden soru gelebilir. Android’de ders adlarını virgülle ayırın.'],
    ['Şimdi veya sonra başlatın','Hemen uygulamak için Sınavı başlat’ı kullanın. İleri tarih için Programlanmış sınavlar altında tarih ve saati girip Sınav ekle’yi seçin. Listede göründüğünü kontrol edin.','win'],
    ['Sınav programını yönetin','Programlanmış sınavlar altında ileri bir tarih ve saat girin. Panel → Sınav Modu bölümünde sıradaki sınavı kontrol edin. Sınav sırasında yalnızca sınav ekranı kullanılabilir.','and'],
    ['LGS denemesi','Formu seçin. Kapsamı işlenen konular veya tam LGS olarak belirleyin. Oturumlar arası arayı ayarlayın. Bugünkü kapsamla önizleme’yi inceleyip boş bir gelecek saat seçin ve Takvime ekle’ye basın. Bitince LGS sonuçları bölümüne dönün.']
  ]);
  group = 'Aile ve raporlar';
  page('esle','Telefon ve bilgisayarı eşleştirme','Cihaz ekle → Diğer cihazları bağla','Cihazlar → Diğer cihazları bağla',[
    ['Aynı ev ağına bağlanın','İki cihazı aynı yerel ağa bağlayın. Telefonu mobil veri yerine ev Wi-Fi ağına alın. Bilgisayar kabloyla aynı yönlendiriciye bağlı olabilir. Cihazların birbirini göremediği misafir ağlarından kaçının.'],
    ['Bilgisayarı telefona bağlayın','Bilgisayarda Telefonu bağla ile eşleştirme kodunu açın. Ebeveyn telefonunda Cihaz Ekle’ye dokunun. QR kodunu okutun veya kısa kod seçeneğiyle bilgisayardaki altı rakamı girin.'],
    ['Android cihazı aileye katın','Katılacak cihazda Aileye Katıl’ı açın. Ebeveyn cihazında Cihaz Ekle ile karşı cihazın kodunu okutun. Aboneliğe katılmak ile cihazın ebeveyn rolünü seçmek ayrı işlemlerdir.'],
    ['Bağlantıyı doğrulayın','Cihaz adını eşleşmiş cihazlar listesinde bulun. Kodun süresi dolarsa yeni kod üretin. Cihaz çevrimdışı görünüyorsa aynı ağa dönüp uygulamaları açın. Ev dışından yönetim desteklenmez.'],
    ['Manuel adres','Otomatik keşif cihazı bulamıyorsa kayıtlı hedefi seçin. Karşı cihazda gösterilen yerel adresi IP:port biçiminde yazıp Bağlan’a dokunun. Adres girmek eşleştirmenin yerini tutmaz.','and']
  ],{video:['ev-agi','ev-agi']});
  page('mesaj','Mesaj, kilit ve cihaz komutları','Aile sohbeti → Cihaz işlemleri','Cihazlar → Uzaktan Yönetim',[
    ['Doğru cihazı seçin','Kalıcı eşleşmiş cihazın adını kontrol edin. Sohbette bir konuşma seçin. Eski mesajlar ile önceki iletileri yükleyin. Duyuru gönder seçeneği bulunan cihazlarda tek yönlü bir mesaj da gösterebilirsiniz.'],
    ['Cihazı kilitleyin veya açın','Ekranı şimdi kilitle ya da Kilitle komutunu seçin. Geçici açma için açık kalacağı süreyi girip onaylayın. İşlemden sonra hedef cihazın durumuna bakın.'],
    ['Süre, ödev ve sınav gönderin','Cihaz ekle bölümünde LAN bağlantısını açın. Cihazlara işlem gönder altında hedefi seçin. Ekran süresi gönder, Ödev gönder veya Sınav planla’ya basın. Klasik panelde karşılıkları Ağ işlemleri altında Zaman Yönetimi, Ödevler ve Deneme sınavı’dır. Çevrimdışı hedefe gönderim bekleyebilir.','win'],
    ['Mesajları yönetin','Enter ile gönderin, Shift ve Enter ile alt satıra geçin. Temizle’den önce doğru sohbeti seçtiğinize emin olun. Eşleşmeyi kaldır cihaz bağlantısını keser.','win'],
    ['Durum, rapor ve cihaz adı','Eşleşmiş cihazda Durum veya Rapor’u seçin. Ailede görünen cihaz adını değiştirip Cihaz adını kaydet ile onaylayın. Cihazı kaldır yerel eşleşmeyi siler. Yeniden bağlamak için eşleştirme gerekir.','and']
  ]);
  page('tv','Televizyonun açık kalacağı saatler',null,'Cihazlar → Uzaktan Yönetim → Televizyon erişimi',[
    ['TV seçeneği görünmüyorsa','Bu bölüm yalnız uyumlu TV ve destekleyen sürümlerde görünür. Profil → Ek özellikler → Aile TV’yi kontrol edin. Eşleşmiş televizyonu seçip TV ayarlarını yeniden oku’ya dokunun.'],
    ['Hafta içi dönüşe kadar kilitle','Otomatik kilidi açın. Kilidin başlama saati ve Eve dönüş saati için farklı değerler girin. İsterseniz Hafta sonu serbest olsun seçeneğini işaretleyin. TV düzenini kaydet ile gönderip ayarları yeniden okuyun.'],
    ['Geçici açma ve günlük limit','Geçici açma belirlediğiniz süre boyunca, Sonraki kilit saatine kadar aç ise bir sonraki kilide kadar izin verir. Günlük toplam limiti 0–1440 dakika aralığında girip Günlük limiti gönder’e dokunun.'],
    ['TV PIN’i','TV ebeveyn PIN’i alanına yeni 4–8 rakamlı PIN’i iki kez yazın. TV PIN’ini güncelle’ye dokunun ve onay mesajını bekleyin.']
  ]);
  page('ortak','Ortak ekran ve aile oyunları','Cihaz ekle → Ortak Ekran',null,[
    ['Oyun oturumu açın','Bu özellik sürümünüzde görünüyorsa ekran adını yazın ve aynı anda katılabilecek en fazla oyuncu sayısını seçin. Hareketsizlik zaman aşımı, işlem yapılmadan ne kadar bekleneceğini belirler.'],
    ['Tur uzunluğu ve ekran süresi','Tur başına soru sayısını seçin. Birlikte oynanan zamanı da günlük bütçeden saymak istiyorsanız Oyun süresi çocuğun günlük limitinden düşsün seçeneğini açın.'],
    ['Oyuna katılma ve çıkış','Ortak ekranı aç ile oturumu başlatın. Uyumlu Android cihazda Cihazlar bölümünden Aile yarışmasına katıl seçeneğini kullanın. Bitirdiğinizde Ortak ekranı kapat’ı seçin.']
  ]);
  page('aile','Aile anlaşması, lig ve ek özellikler',null,'Profil → Ebeveyn araçları',[
    ['Ek özellikler','Odak modu, hafta sonu havuzu, çalışma planı, ödev kapısı, gerçek hayat görevleri ve sınav modu gibi bölümleri buradan görünür hale getirin. İlgili bölümden süreleri ve koşulları ayrıca belirleyin.'],
    ['Aile anlaşması','Madde ekle ile kuralı ve nedenini yazın. Birlikte gözden geçirme zamanını seçin. Ebeveyn sözünüzü ekleyip anlaşmayı kaydedin. Çocuğunuz maddeleri inceleyip kabul edebilir.'],
    ['Aile ligi','Kendi ekran hedefinizi ve ligde görünen adınızı girin. Gerekirse kendi kullanımınızı ölçmek için kullanım erişimini açın. Ligi güncelle ile ailenizin ortak ilerlemesini görün.'],
    ['Arkadaş ailesine öner','QR koduyla AliKa sitesini gösterin veya Bağlantıyı paylaş’a dokunun. Bu kod aile cihazı eşleştirmez.']
  ]);
  page('rapor','Kullanım, olaylar ve geçmiş','Rapor','Panel → Raporlar',[
    ['Gün ve saat bazında kullanım','Günlere göre ekran süresinden yoğun günleri bulun. Saatlik kullanım ile en çok kullanılan uygulamaları karşılaştırın. Son olaylar → Tümünü gör ile bir engelin ne zaman devreye girdiğine bakın.','win'],
    ['Tarama geçmişi','Tümü ile Yalnız video arasında geçiş yapın. AliKa çalışırken önde görünen sekme başlıkları kaydedilir. Geçmişi temizle ile bu kayıtları silersiniz. Konu başarıları ayrı tutulur.','win'],
    ['Haftalık karne','Son 7 Gün Ekran Süresi ve Haftalık Karne’de gece kullanımını, limiti aşan günleri ve soru sonuçlarını karşılaştırın. Olaylar listesinde kısıtlama saatine bakın.','and'],
    ['Web / Video Geçmişi','Sekme görünüyorsa Tümü veya Video ile sonuçları süzün. Yenile ile güncel kayıtları getirin. Temizle’ye dokunduğunuzda silinecek kayıt sayısını kontrol edin. Kayıtları korumak için Vazgeç’i seçin.','and'],
    ['Haftayı veya kapsülü paylaşın','Paylaşım gizliliği altında Çocuğun adını ekle seçeneğini kontrol edin. Haftayı paylaş veya Kapsülü paylaş ile önizleyin. Göndermeden önce alıcıyı kontrol edin.','and'],
    ['Karne ve kapsül','Çalışma planı → Karne ve Kapsül bölümünde karneyi etkinleştirin. Tam ad, dahil edilecek bölümler ve kapsülün kaç ayı kapsayacağını seçin. Karneyi dışa aktar ile HTML dosyası oluşturabilirsiniz.','win'],
    ['Öğrenme raporu','Öğrenme ekranında günlere göre soru sayısını ve güçlü konuları inceleyin. Çalışma önceliği alanından tekrar konusu seçin. Yeni konular yeterli sonuç toplanana kadar sınıflandırılmayabilir.'],
    ['İstatistiği sıfırla','Rapor’daki konu başarılarını sıfırlamak geçmiş ölçümleri etkiler. Amacınız aynı soruları yeniden sordurmaksa Sorular → Çözülenleri sıfırla’yı seçin.','win']
  ]);
  group = 'Ayarlar ve destek';
  page('pin','PIN değiştirme ve kurtarma','Güvenlik → PIN Değiştir',prefs+' → Ebeveyn PIN’i',[
    ['Yeni PIN belirleme','Mevcut PIN’i girin. Yeni PIN’i iki kez yazıp PIN’i değiştir’i seçin. Birden çok ebeveyn varsa yalnızca giriş yaptığınız profilin PIN’i değişir. Paneli kilitle ile yeni PIN’i deneyin.','win'],
    ['Yeni PIN belirleme','4–8 rakamlı yeni ebeveyn PIN’ini iki alana aynı şekilde yazıp PIN güncelle’ye dokunun. Paneli kapatıp tekrar açarak doğrulayın.','and'],
    ['Kurtarma kodunu saklama','Güvenlik → Kurtarma kodu oluştur ile PIN’inizi doğrulayın. Dosyaya kaydet’i seçin ve kopyanın açıldığını kontrol edin. Yeni bir kod oluşturmak eski kodu geçersiz kılar.','win'],
    ['Kurtarma kodunu saklama','İlk kurulumda Kurtarma kodu oluştur’u seçin. Adımı atladıysanız Panel → Kurulumu tamamlayın → PIN kurtarma kodu bölümüne bakın. Yeni kod oluşturunca eskisi geçersiz olur.','and'],
    ['PIN’imi unuttum','Ebeveyn paneli girişinde PIN’imi unuttum’a dokunun. Bu cihazın en son kurtarma kodunu ve eşleşen iki yeni PIN’i girin. Bekleme sayacı çıkarsa dolmasını bekleyin. Kullanılan kod geçersiz olur. Panelden hemen yeni kod oluşturun.','and'],
    ['PIN’i unuttum','Girişte PIN’i unuttum bağlantısı varsa bu bilgisayara ait 32 karakterlik kurtarma kodunu girin. Yeni PIN’i iki kez yazın. Bu bağlantı bazı Windows panel sürümlerinde görünmez. Kodu bir cihaz eşleştirme koduyla karıştırmayın.','win'],
    ['Kod bulunamıyorsa','Kodu kaydettiğiniz dosyayı veya basılı kopyayı kontrol edin. Eşleştirme kodu ve lisans kodu PIN’i yenilemez. Verileri silmeyin. Destek isterken PIN’i, kurtarma kodunu veya yedek parolasını paylaşmayın.']
  ]);
  page('koruma','Koruma, izinler ve başlangıç','Güvenlik',prefs+' → Koruma',[
    ['Koruma motoru ve otomatik başlatma','Otomatik Başlatma ile AliKa’nın Windows açılışında başlamasını sağlayın. Koruma Motoru tüm limit ve kilitleri uygular. Korumayı etkinleştir’i seçip durumu doğrulayın. Programı kapatma ve kaldırma ayrı işlemlerdir.','win'],
    ['Güvenli Mod','Çocuğun AliKa’yı kapatmasını veya kaldırmasını önlemek için yönetici yetkisi ayrı ebeveyn hesabına alınır. Yönetici olarak aç’ı seçin. Ebeveyn kullanıcı adını, parolayı ve tekrarını girin. Bilgileri güvenli şekilde saklayın.','win'],
    ['Yönetici hesabı','Etkinleştir’den önce ebeveyn hesabına erişebileceğinizden emin olun. Hesabı giriş ekranında gizleme seçeneği yalnız görünürlüğü değiştirir. İşiniz bittiğinde yönetici penceresini kapatın. Yönetici yetkisini geri ver için PIN gerekir.','win'],
    ['Kaldırma seçenekleri','Yönetici onayıyla kaldır işleminden önce şifreli yedek alın. Tüm yerel kullanıcı verilerini de sil kutusunu yalnız kayıtları da kaldırmak istiyorsanız seçin.','win'],
    ['Süre sayılmıyor','Çocuğun telefonu rolünü ve Koruma durumunu kontrol edin. Durduruldu yazıyorsa Korumayı başlat’a dokunun. İzin durumu altında Kullanım erişimi eksikse Düzelt ile Android ayarlarına gidin, AliKa’ya izin verip geri dönün.','and'],
    ['Kilit veya bildirim görünmüyor','Bildirim izni, Üstte gösterme ve Arka planda ekran açma durumlarını kontrol edin. İlgili Ayarı aç düğmesiyle sistem ekranına geçin. İzni verdikten sonra durumun güncellendiğine bakın.','and'],
    ['Koruma zaman zaman duruyor','Koruma sağlığında en uzun kesintiyi inceleyin. Pil optimizasyonu muafiyeti ve Otomatik başlatma seçeneklerini kontrol edin. Üreticiniz gerektiriyorsa Son uygulamalarda kilitle adımını izleyin.','and'],
    ['Kaldırma koruması ve ayar bekçisi','Koruma modülleri altında ilgili seçeneği açın. Android’in izin açıklamasını inceleyin. Ayar bekçisi için Erişilebilirlik ayarlarını aç ile AliKa hizmetini seçin. Sonra uygulamaya dönüp durumu kontrol edin.','and']
  ],{image:['windows-guvenli-mod',null]});
  page('gorunum','Sayaç, dil ve erişilebilirlik','Ayarlar → Genel',prefs,[
    ['Dil ve ekran','Dil ve Görünüm seçeneklerini belirleyin. Kalan süre sayacını ekranda göster’i açıp kaydedin. Öğrenme kayıtlarını İyi Oluş ve Öğrenme bölümünden yönetebilirsiniz.','win'],
    ['Yüzen süre baloncuğu','Dil seçimini yapın. Yüzen süre baloncuğu altında Baloncuğu göster’i açın. Üstte gösterme iznine ve aktif süre sınırı olduğuna bakın. Ebeveyn rolünde çocuk sayacı beklemeyin.','and'],
    ['Yumuşak iniş','İyi oluş bölümünde Yumuşak iniş’i açıp kararma eşiğine dakika girin. Sürenin sonuna yaklaşırken ekranın ne zaman kararmaya başlayacağını bu değer belirler.'],
    ['Göz molası','Göz molası hatırlatması (20-20-20) seçeneğini açın. Hatırlatma aralığını dakika olarak girin. Bu aralık günlük ekran limitini değiştirmez.'],
    ['Erişilebilirlik','Cihaz ve mesajlar → Erişilebilirlik bölümünde disleksi dostu yazı tipi, azaltılmış hareket, yüksek kontrast, renk paleti ve görünür klavye odağını seçin. Metin/pencere ölçeğini değiştirip kaydedin ve yeniden başlatın.','win'],
    ['Erişilebilirlik','Erişilebilirlik ayarlarını kullan’ı açın. Disleksi dostu yazı tipi, hareketleri azaltma, yüksek kontrast, renk paleti ve yazı boyutunu ihtiyaca göre seçin. Bunlar Ayar bekçisi için verilen sistem izninden ayrıdır.','and']
  ]);
  page('yedek','Aile yedeği ve lisans','Güvenlik → Şifreli aile yedeği',null,[
    ['Yedek oluşturun','En az sekiz karakterlik bir yedek parolası belirleyip tekrar yazın. Şifreli yedek oluştur ile kuralları, aile profillerini ve çocuk verilerini saklayın. Parolayı dosyadan ayrı koruyun. Parola unutulursa yedek açılamaz.'],
    ['Yedekten geri yükleyin','Önce mevcut durumun ayrı bir yedeğini alın. Dosyayı seçip parolayı girin. Sürüm, profil sayısı ve değişecek ayarları okuyun. Mevcut verilerin üzerine yazmayı kabul ediyorsanız onaylayın.'],
    ['Lisans ve sürüm','Ayarlar → Lisans ve sürüm bölümünde durumu inceleyin. Satın al mağazayı açar. Satın aldıysanız Yeniden kontrol et’i seçin. Erişim kodunuz varsa Erişim kodum var ile girip Kodu etkinleştir’e basın.']
  ]);
  page('destek','Bildirimler ve hata raporu','Cihaz ve mesajlar','Profil → Yardım',[
    ['Cihaz sağlığı','Yenile ile durumu güncelleyin. Bildirimler’de son uyarıları kontrol edin. Çocuk geri bildirimleri altında yanıt bekleyenleri inceleyin. Tümünü okundu işaretle ve Okunanları temizle ayrı işlemlerdir.','win'],
    ['Eksik bölüm varsa','Profil → Ek özellikler altında bölümü açın. Telefonun rolünü ve sürümünü kontrol edin. Çocuk cihazında Koruma sağlığı ile eksik sistem izinlerini inceleyin.','and'],
    ['Raporu hazırlayın','Hata raporu gönder bölümünde hangi ekranda hangi düğmeye bastığınızı ve ne beklediğinizi yazın. Raporu inceleyin. PIN, kurtarma kodu, çocuk adı veya özel mesaj eklemeyin. Paylaşım adımını yalnız göndermek istiyorsanız tamamlayın.']
  ]);
  return pages;
})();
