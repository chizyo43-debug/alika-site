// Ek açıklamalar, aynı başlığın mevcut bağlantılarını koruyarak kılavuza katılır.
(() => {
  const page = id => handbook.find(item => item.id === id);
  const add = (id, steps) => page(id).steps.push(...steps);
  const after = (parent, id, title, win, and, steps) => {
    const item = page(parent);
    handbook.splice(handbook.indexOf(item)+1, 0, {id, group:item.group, title, win, and, steps});
  };
  const rules = 'Panel → Zaman Yönetimi → Tüm kural ayrıntıları';
  const settings = 'Profil → Ayarlar';
  const quiz = 'Profil → Sorular';
  add('kurulum', [
    ['Giriş, geri dönme ve kuruluma devam etme','Dili seçin. Açık bilgilendirme metnini okuyun ve kabul ediyorsanız ilerleyin. Geri ile bir önceki adımı düzeltin. Şimdilik atla yalnız sunulduğu adımı erteler. Kaydedilmiş PIN varsa mevcut PIN ile girin. Sonradan Kurulum sihirbazı’nı açıp eksik adımları tamamlayın.','win'],
    ['Başlangıçta önerilen kurallar','Ekran süresi adımında günlük süre, üst sınır, uyku saatleri ve havuzu gözden geçirin. Sorularda doğru sayısı ile kazanılabilecek dakikayı kontrol edin. Web filtresi, güvenli arama ve yeni uygulama onayı ayrı ayrı seçilir. Güvenli Mod’u seçtiyseniz özetteki kurulum düğmesi bu işleme de geçer.','win'],
    ['İzin sihirbazı','İlk kurulum PIN’i 4–8 rakamdır. İzin sihirbazında Verilmedi yazan satırı açın. Sistem ekranında AliKa’yı seçip izni verdikten sonra geri dönün. Kamera, QR kodu okumak içindir. Ayar bekçisi isteğe bağlıdır. Üreticiye özel bölüm varsa Üretici ayarını aç ile ilgili ekrana geçin.','and'],
    ['Bir bölüm neden görünmüyor?','Panel ve Profil’deki kısayollar telefonun rolüne göre değişir. Zaman Yönetimi ve Uygulama Yönetimi çocuk cihazında, Paylaşım ortak cihazda aranmalıdır. Ek özellikler’de yalnız o rolün desteklediği seçenekler görünür. Sırf menüyü görmek için telefonun rolünü değiştirmeyin.','and']
  ]);
  add('bugun',[
    ['Bugünkü hakkın bileşenleri','Bugün kullandığı süre, toplam hak ve kalan süreyi aynı çocuk için okuyun. Sizin verdiğiniz ile Soru çözerek kazandı ayrı kalemlerdir. Ek süre ver düğmesiyle günlük planı değiştirmeden süre ekleyin. En çok açılan kartından uygulamayı, Doğru cevap oranı kartından bugünkü başarıyı kontrol edin.','win'],
    ['Gelişmiş ve Paneli kilitle','Sol menüde Gelişmiş’i açın. Bir başlık seçildiğinde aynı panelde o sayfa açılır. Bir ayarı değiştirdiyseniz önce Kaydet’e basın ve kaydedildiğini doğrulayın. İşiniz bittiğinde Paneli kilitle ile girişi tekrar PIN’e bağlayın.','win'],
    ['Görev çubuğundan kısa panel','Windows bildirim alanındaki AliKa simgesinden kısa paneli açın. Bugünkü toplamı ve kalan hakkı okuyun. Ayrıntılı kuralları değiştirmek için Paneli Aç ile ebeveyn girişine geçin.','win'],
    ['Günlük, haftalık ve aylık görünüm','Panel → Zaman Yönetimi ekranında dönemi seçin. Kullanım dağılımını ve uygulama limitlerini inceleyin. Düzenle veya Tüm kural ayrıntıları ile süre alanlarına geçin. Kaydettikten sonra aynı dönem ve hedefe geri dönün.','and']
  ]);
  add('profil',[
    ['Çocuk seçme ve düzenleme','Aile ve Profiller’de etkin çocuğun adını kontrol edin. Önce açık sayfalardaki değişiklikleri kaydedin. Düzenle ile adı ve 5–18 arası yaşı yazın. Kaydet değişikliği uygular, Vazgeç formu kapatır. Ekleme sırasında Ergen kilidi seçimini de inceleyin.','win'],
    ['Arşivleme ve kalıcı silme','Arşivle, profili aktif listeden ayırır. Etkin çocuk arşivlenirse diğer çocuğa geçilebilir. İşlemden sonra etkin adı tekrar okuyun. Kalıcı Sil için PIN vermeden önce aile yedeği alın. Bir süre kullanmayacağınız profil için arşivlemeyi seçin.','win'],
    ['Anne, baba ve vasi','Ebeveyn Ekle’de adı ve rolü seçin. Yeni ebeveynin PIN’ini iki kez, onay alanına kendi PIN’inizi girin. Profil değiştirirken geçeceğiniz ebeveynin PIN’i gerekir. Oturumdaki ebeveyni arşivlemek için önce başka bir ebeveyne geçin. Son etkin ebeveyni kaldıramazsınız.','win'],
    ['Yaş grubu ve ergen kilidi','Ayarlar → Aile ve Çocuk’ta Yaşa göre otomatik veya uygun yaş grubunu seçin. Ergen kilidinde Kapalı, Açık veya Otomatik seçimini yapın. Hazır profil önerilerini uyguladıysanız çocuğa özel süreleri, soru kurallarını ve görünümü tekrar kontrol edin.','win'],
    ['Önerilen mod ve elle seçim','Çocuğun adını en fazla 24 karakterle girin. Önerilen mod yaşa göre ekran tarzı seçer. Küçük yaşlarda maskot ve sesler, büyük yaşlarda daha sade bir görünüm öne çıkar. Değişikliği kaydedince yaş geçişi özetini okuyun. Geri al görünüyorsa önceki profile dönebilirsiniz.','and']
  ]);
  add('gunluk',[
    ['0 dakika yazarsam ekran kapanır mı?','Her gün verilen süre alanında 0, günlük sınırı kaldırır. Bir günde en fazla alanında 0, ek süreler için üst sınırı kaldırır. Bu iki alan 0–1440 dakika aralığındadır. Bir oyuna hiç izin vermemek istiyorsanız Engelli uygulamalar’ı kullanın.','win'],
    ['Artı, eksi ve haftalık satırlar','Ana günlük süre ile tavan düğmeleri 15’er dakika ilerler. Haftalık tablo açıksa tek günlük alan pasifleşir. Yedi satıra 0–1440 arasında tam dakika girin. Gün atlamayın. Kaydet’ten sonra Bugün ekranındaki hakkı kontrol edin.','win'],
    ['Bir günün süresini değiştirme','Haftalık tavan bölümünde yedi satırdan yalnız istediğiniz günü düzenleyin. O bölümün Kaydet düğmesine basın. Boş veya sayıya çevrilemeyen bir gün 0 olarak kaydedilebilir. Günlük toplam alanını ayrıca kaydetmek haftalık satırları değiştirmez.','and']
  ]);
  add('uyku',[
    ['Geçici açma kaç dakika sürer?','PIN ile açınca kilitsiz süre alanını 1–240 dakika arasında ayarlayın. Bu değer bilgisayarın kilit ekranından yapılan ebeveyn açılışını etkiler. Başka cihaza verilen Geçici aç komutunun süresini ayrıca seçersiniz.','win'],
    ['Saatleri kaydedemiyorum','Gece modu açık anahtarını açın. Saatleri iki haneli saat ve dakika olarak yazın. Örneğin 9.30 yerine 09:30 kullanın. Alanları kontrol edin, bu bölümden kaydedin ve tekrar açıp iki saati okuyun.','and']
  ]);
  add('takvim',[
    ['Tatil aralığını kaldırma','Tarih aralıkları listesinde yanlış dönemi başlangıç ve bitişinden tanıyın. Kaldır ile silin, gerekiyorsa doğru tarihleri ekleyin. Takvim ayarlarını kaydedin. Takvimi kapattığınızda normal süre planını kontrol edin.'],
    ['Tarih aralığı eklenmiyor','Bitiş başlangıçtan önce olamaz. Windows panelinde en fazla 64 aralık ve her aralık için en fazla iki yıl seçilebilir. Eski tarihleri gözden geçirin. Okul, Tatil ve Sınav haftası için ayrı ayrı 0–1440 dakika girilebilir.','win'],
    ['Misafir sayacını kontrol etme','15–720 dakika arasında süre seçin. Başlatmadan önce etkin profili ve beklenen bitiş saatini kontrol edin. Misafir geldikçe takvime yeni bir tatil eklemeniz gerekmez.','win']
  ]);
  add('havuz',[
    ['Dört sınırı birlikte okuyun','Günlük kazanma ve harcama tavanları 0–1440 dakika, toplam bakiye tavanı 0–10080 dakika, son kullanma süresi 1–365 gün aralığındadır. Örneğin 30, 10, 60 ve 7 seçerseniz bir günde en çok 30 dakika eklenir, en çok 10 dakika harcanır. Bakiye 60 dakikayı geçmez.','and'],
    ['Klasik panelde ayrıntılı havuz','Süre Havuzu kartı ayrıntılıysa günlük kazanma, günlük harcama, toplam bakiye tavanı ve son kullanma gününü ayrı girin. Yalnız anahtar ile özetin göründüğü panelde havuzu açıp kapatabilir, görünen bakiye ve saklama sınırlarını okuyabilirsiniz.','win']
  ]);
  add('hediye',[
    ['Hediye mi, aktarım mı?','Süre hediye et ile çocuğa bugünlük dakika verirsiniz. Süre paylaş / aktar işleminde ise gönderici cihazda önceden kazanılmış dakika gerekir. İkinci işlemde hedefe geçmeden önce bakiyeyi ve gönderim durumunu kontrol edin.'],
    ['Bugünkü ek süreleri sıfırla','Ödüller → Bugünkü ek süreler’de tüm hedefleri inceleyin. Sıfırla bugünkü ek süreleri topluca etkiler. Birkaç hedef varsa hepsini sıfırlamak istediğinizden emin olun. Normal günlük süre değişmez.','win']
  ]);
  add('oyun',[
    ['Listede arama ve iptal','Uygulama ekle veya Uygulama engelle ile seçim penceresini açın. Aramaya program adının kısa bir parçasını yazın. Uygun satırı seçin. Kapat seçimden çıkar. Limit satırını kaldırmak için satırdaki kaldırma işlemini kullanın ve Kaydet’e basın.','win'],
    ['Yeni uygulama onayı ile muafiyet','Yeni uygulamalar onayımı beklesin anahtarı yeni kurulumları etkiler. Engelli, muaf ve eğitim listelerinde uygulamaya göre işlem yapın. Muafiyetini kaldırmak istediğiniz uygulamanın satırını silin. Kullanımı tekrar günlük toplamdan izleyin.','and']
  ]);
  add('web',[
    ['Filtreye ne yazmalıyım?','Adres çubuğundan yalnız alan adını alın. https://example.com/oyun yerine example.com yazın. Arama filtresi ile site engeli farklı çalışır. İzin verilen bir arama sonucu, engellenen siteyi açma hakkı vermez.'],
    ['Google, YouTube ve Bing','Güvenli arama bu hizmetlerde sonuçları filtrelemeye yöneliktir. Bir uygulamanın tamamını durdurmak için Engelli uygulamalar’ı kullanın. VPN iznini iptal ettiyseniz filtreyi yeniden açıp sistem onayını kontrol edin.','and']
  ]);
  add('paylasim',[
    ['Çocuk ve ebeveyn oturumları','Çocuk modunda izin verdiğiniz listeyi açıp tek tek kontrol edin. Ebeveyn olarak kullan ile kendi oturumunuza dönün. Biyometrik giriş açıksa kayıtlı yüz veya parmak izi de oturum açabilir. Çocuğunuzun biyometrisi kayıtlıysa bu seçeneği kapalı tutun.'],
    ['Günlük bütçe örneği','Temel süreye 30, soru ödülleri dahil günlük tavana 45 yazın. Çocuk ödülle en çok 15 dakika daha kazanabilir. Bu iki alanda 0 kullanılamaz. Kaydedildi mesajını görmeden ekranı kapatmayın.']
  ]);
  add('odul',[
    ['Soru sistemi açık ve ödül sınırı','Sorular’da sistemi açın. Bir dakika için 1–20 doğru, günlük soru ödülü için 0–600 dakika, günlük soru sayısı için 0–5000 girebilirsiniz. İki günlük sınır alanında 0 sınırı kaldırır. Ödüle ara vermek için Soru sistemi açık anahtarını kapatın.','win'],
    ['Otomatik üret ve matematik zorluğu','Otomatik matematik sorularını açın. Kolay, orta veya zor seviyeyi seçin. Bir sonraki soruda seviyeyi kontrol edin. Yalnız kendi soru bankanızdan soru gelmesini istiyorsanız otomatik üretimi kapatın.'],
    ['Şans Çarkı ve ALTIN','ALTIN özelliği olan klasik sürümlerde Ödüller → Şans Çarkı’nı etkinleştir seçeneğini işaretleyip kaydedin. ÇEVİR düğmesi için yeterli ALTIN ve günlük hak gerekir. Bu özellik mevcut sürümde gizli. Görsel, test ortamında açılan özelliği gösterir.','win'],
    ['Son sonuçlar ve yeni soru isteği','Çocuğunuz soru istediğinde bankaya yeni içerik ekleyin ve İsteği temizle’ye dokunun. Ustalıkları sıfırla ile bilinen soruları tekrar sorabilirsiniz. Son sonuçlar altında tamamlanan soru görevlerini kontrol edin.','and']
  ]);
  add('yanlis',[
    ['Sayaç ve yanlış aralığı','Soru süresini 5–3600 saniye seçin. Kaç yanlışta ceza için 0–100, kesilecek süre için 0–600 dakika girin. Örneğin 3 ve 2 ile her üç yanlışta soru kazancından iki dakika düşer.','win'],
    ['Ertesi gün ödülü nasıl hesaplanır?','Günlük ortalamayı açın. En az 1–500 soru, eşikler için %1–100 ve ödül ile ceza için ayrı ayrı 0–600 dakika seçin. Örneğin alt eşik %40, üst eşik %80 ve asgari 10 soruda 9 doğru ertesi güne ödül, 3 doğru kesinti getirir. 6 doğru iki eşik arasında kalır.','win'],
    ['Zaman dolması ve dünkü ortalama','Sayaç en az 5 saniyedir. Süre dolarsa yanlış kuralı da devreye girebilir. Dünkü ortalamaya göre ödül/ceza altında asgari soru, başarı ve başarısızlık eşikleri ile iki dakika alanını ayrı doldurun. Yüzdeleri 0–100 arasında yazın. Alt eşiği üst eşikten küçük seçin.','and']
  ]);
  add('banka',[
    ['Doğru şık ve bağlı anlatım','Şıkları birbirinden ayırın ve doğru cevabı işaretleyin. Android’de konu anlatımını seçin ve doğru şıkkın yanındaki Doğru yap’a dokunun. Açıklama yanlış cevapta görünür. Kaydın ardından Soru ara alanından birkaç kelimeyle bulun. Önceki ve Sonraki ile sayfa değiştirin.'],
    ['Toplu ekle için metin biçimi','İlk satıra soruyu, altına her satırda bir seçenek yazın. Örneğin “2 + 3 kaçtır?” sorusunun altına “A) 4” ve “B) 5*” yazın. Yıldızı doğru şıkkın sonuna koyun. En fazla beş şık kullanın. Çok sayıda soruda en altta 1-B 2-C şeklinde cevap anahtarı da kullanabilirsiniz.','win'],
    ['Önizlemede eksik soru var','Tablo yapıştırırken soru, dört veya beş seçenek ve doğru cevap sütunları kullanın. Doğru cevap harf, sıra numarası veya şık metni olabilir. Atlandı satırlarında boş soru, eksik şık veya yanlış cevap numarasını düzeltin. Önizle’ye tekrar basın. Soru sayısını kontrol edip Ekle ve kaydet’e basın.','win'],
    ['Bir soruyu kaldırma ve toplu silme','Soru ara ile kaydı bulun. Tek kayıt için satırındaki Kaldır’ı kullanın. Ders içeriğini toplu kaldır menüsünde dersin etkilerini inceleyin. Devam eden ödeve bağlı içeriği kaldırmadan önce ödevi bitirin. Büyük paket kaydedilirken ekranı kapatmayın.','and']
  ]);
  after('banka','aktar','Dosya, paket ve soru hazırlama','Kütüphane → İçerik Ekle',quiz+' → Kütüphane ve içerik',[
    ['Hazır içerik indirme','Kolay başlangıç bölümünde doğrulanmış içerikleri açın. Ülke, sınıf ve ders seçimini kontrol edin. İndirdiğiniz dosyayı uzantısına uygun içe aktarma aracıyla açın. Önizlemede görünen ders ve soru sayısını doğrulayın.'],
    ['XLSX, .alika, PDF ve EPUB','Bilgisayarımdan ekle altında dosyanıza uygun satırı seçin. Ders ve soru tablosu için AliKa XLSX V1, paket için AliKa içerik paketi, PDF, EPUB veya metin için Belge veya kitap seçilir. Boş şablonu Diğer yöntemler ve araçlar’dan kaydedin.','win'],
    ['İki CSV veya hazır klasör','Konu anlatımı + soru CSV için iki dosyayı aynı klasöre koyun. Tek soru dosyasında Hızlı soru CSV dosyasını seç’i kullanın. Çok sayıda dosyada Hazır klasörü tara ile yalnız içerik klasörünü seçin. Bulunan kayıtları kontrol etmeden onaylamayın.','win'],
    ['Toplu ekle ekranında istem hazırlama','Sorular → Toplu ekle altında sabit biçim metnini koruyun. Düzenlenebilir bölümde ders, konu ve istediğiniz soru sayısını yazın. Kopyala iki bölümü birlikte alır. Dış araçtan gelen içeriği önce Önizle ile denetleyin. Çocuk bilgilerini eklemeyin.','win'],
    ['ChatGPT ile soru bankası hazırla','Ülke, içerik dili, sınıf, ders, konu ve soru sayısını girin. Güvenli istemi hazırla ile önizleyin. Kopyala ve ChatGPT’yi aç ile kendi hesabınıza geçin. Çocuk bilgisi paylaşmayın. Tamamlanmış ZIP’i indirin ve ChatGPT soru bankası ZIP’ini yükle ile doğrulayın. Özeti okuyup onaylayın.','and'],
    ['Konu anlatımı veya hızlı CSV','Yapay zekâ ile içerik hazırla bölümünde hedef aracı, konuyu, dosya biçimini ve alt konu başına soru adedini seçin. İstemi TXT kaydet ile saklayabilir veya aracı açabilirsiniz. Yanıtı panodan ya da dosyadan alın. Hızlı CSV için İndirilen CSV’yi seç ve doğrula’yı kullanın.','and'],
    ['Dosya kabul edilmiyor','Sınıf ZIP’i, soru bankası ZIP’i ve XLSX farklı içe aktarma seçenekleridir. Özgün dosyayı doğru araçla yeniden seçin. Dosya uzantısını değiştirmek içeriği dönüştürmez. Önizleme ile onay arasında kütüphane değiştiyse yeni özeti okuyun.']
  ]);
  add('kutuphane',[
    ['Arama ve filtreleri temizleme','Ders Arşivi’nde ders, konu veya başlık arayın. Müfredat, sınıf ve zorluk seçimlerini kontrol edin. Sonuç yoksa aramayı temizleyip Tüm müfredatlar ve Tüm zorluklar’a dönün. Soru önizlemede doğru cevabı kontrol edin. Hata bildir seçeneğiyle yanlış içeriği işaretleyebilirsiniz.','win'],
    ['Onay, ret ve geri alma','Onay Bekleyenler’de içeriği açın. Uygunsa Kullanıma aç’ı seçin. Reddet ile ayrılan paketi Reddedilenler → Geri al üzerinden yeniden değerlendirebilirsiniz. Sonra İçerik Ekle ve bekleyenler listesini kontrol edin.','win'],
    ['Sınıflandırılmamış içerik','Kaydı açın. Ülke kodu, müfredat, sınıf, ders ve konuyu belirleyin. İçeriği ders arşivine yerleştir ile kaydedin. Arşivde hedef konuyu tekrar açın. Kaynağı kaldır işlemiyle yalnızca sınıflandırmayı değiştirmeyi karıştırmayın.','win'],
    ['Kitap, oyun ve sorunlu dosyalar','Diğer İçerikler’de kitap durumunu Okunacak, Okunuyor, Duraklatıldı, Tamamlandı veya Yarım bırakıldı olarak takip edin. Oyun ekle görünüyorsa desteklenen kaynağı seçin. Araçlar’daki Zaman Çizelgesi ve Sorunlu Dosyalar’dan son işlemleri inceleyin.','win'],
    ['Sınıflandırmayı düzenle','Kütüphane yönetiminde içeriği açın. Müfredat, sınıf, ders, üst konu ve alt konuyu düzeltip Kaydet’e dokunun. Vazgeç değişikliği bırakır. Sorularda ara ile sonucu bulun. Gelişmiş bilgileri göster ile anlatım ve soru sayılarına bakın. Gerekirse Klasörleri yeniden oluştur’u kullanın.','and']
  ]);
  add('gorev',[
    ['Görev türü ve ödül alanları','Görev adını yazın. Kitap bitirme veya ekran dışı görev türünü seçin. Görev başına 0–240 dakika ve 0–1000 ALTIN alanlarını kontrol edin. Görevler açık seçiliyken günde en fazla 1–20 görev ve 0–1440 ödül dakikası belirlenebilir. Günlük ödül tavanında 0 sınırı kaldırır.','win'],
    ['Serbest ekran süresini bekletme','Görev ayarlarında Ödev ve görevler tamamlanmadan serbest ekran süresini kullanma seçeneğini açıp kaydedin. Atanmış iş varken yalnız çalışma yolları açık kalır. Bekleyen görevi inceleyip onaylayın veya reddedin. Durumunu listede doğrulayın.','win'],
    ['Görevi silme ve ödülü yeniden deneme', 'Bekleyen görevi kaldırmak için doğru satırdaki Sil’i seçin. Onay kaydedildiği hâlde süre eklenmediyse Ödülü dene’yi kullanın. Silme onayından önce görev adını yeniden kontrol edin. Silmekten vazgeçtiyseniz Evet, devam et’e basmadan 6 saniye bekleyin.', 'win'],
    ['Görevi gönderemiyorum','Görev adı ve yazar en çok 120, mini quiz sorusu 300 karakterdir. Görev ödülü 0–60 dakikadır. ALTIN alanına ekran dışı görevde en fazla 500, diğer görevde 1000 girin. Günlük tavan dolduysa tekrar görev göndermeden ödül durumuna bakın.','and'],
    ['Geri gönder, İptal et ve Kaydı kaldır','Yeniden yapılması gereken işi geri gönderin. Artık gerekli olmayan görevi iptal edin. Kaydı kaldır ile listedeki kaydı kaldırmadan önce ödül durumunu kontrol edin. Ödeme sorunu için Ödülü yeniden dene’yi kullanın.','and']
  ]);
  add('ders',[
    ['Haftalık takvimde çakışma','En fazla 30 ders hedefi ve 60 zaman dilimi ekleyin. Aynı gün iki dilimi üst üste getirmeyin. Bitiş başlangıçtan sonra gelmelidir. Okul dışındaki dilimlerde dersi seçin. Ders ve konu penceresinde Seç ile onaylayın. Dersi kaldır seçimi temizler.','win'],
    ['Zayıf konular listesi neden boş?','Eşik %1–100 arasındadır. En az beş soru çözülen konularda doğru oranı eşiğin altındaysa konu listeye girer. Örneğin beşte üç doğru %60 eder. Eşik %70 ise bu konu tekrar listesine girebilir. Eşiği kaydedin, ardından soru bankasında o konudan soru olduğunu kontrol edin.','win'],
    ['Gün, saat ve hedefleri düzeltme','Dilimde gün ve türü seçin. Başlangıç ve bitişi yarım saatlik adımlarla ayarlayın. Ders ve konuyu yazın. Kaldır yalnız seçtiğiniz dilimi çıkarır. Hedef satırında ders ve adedi iki noktayla, farklı dersleri virgülle ayırın. Eşik için 0–100 kullanın.','and']
  ]);
  add('odak',[
    ['Örnek odak ayarı','En kısa süre 5–240 dakika, oran 0,25–10 kat, günlük tavan 0–1440 dakika, bekleme 0–240 dakikadır. Örneğin 20 dakika uzak kalma ve 0,5 oran, tavan uygunsa 10 dakika kazandırır. Günlük tavanda 0 sınırı kaldırır.','win'],
    ['Ondalık oran ve eğitim uygulamaları','Odak oranına 0,5 yazarsanız ödüle hak kazanan her iki dakika için bir dakika hesaplanır. Eğitim modu için ayrıca Kurallar → Eğitim uygulamaları listesini doldurun. Buradaki dönüşüm oranı yüzdeyle girilir.','and']
  ]);
  add('sinav',[
    ['Planlı sınavı başlatma veya iptal etme','Yerel deneme süresi 5–300 dakika, soru sayısı 5–200 arasındadır. Saatinden sonra bir saat içinde geciken sınavı başlatabilirsiniz. Hazır sınav yoksa Sınavı başlat yeni bir oturum açabilir. Listeden çıkarma, çocuğun açık sınav penceresini kapatmayabilir.','win'],
    ['Sınavı durdur ve sınavı iptal et', 'Süren oturum için Sınavı durdur’u seçin. Henüz başlamamış sınavı iptal etmek için Programlanmış sınavlar listesinde tarihini kontrol edin, satırdaki Sil’e basın ve değişikliği kaydedin.', 'win'],
    ['Soru sayısı, tarih ve ara','Süre ve soru adedi en az 1 olmalı. Yeni oturuma ekrandaki biçimle tarih ve saat yazın. LGS için geçmişte kalmış veya dolu saate kayıt yapılamaz. Ara yok seçimiyle ikinci oturuma beklemeden geçilir.','and'],
    ['İşlenen konular mı, tam LGS mi?','İşlenen konular seçildiğinde önizlemede kapsanan soru sayısını okuyun. Eksikse önce sınıfı ve işlenen konu listesini kontrol edin. Tam LGS bütün formu kapsar. Sonuçları incelerken aynı form ve kapsamı karşılaştırın.']
  ]);
  after('cocuk','cocuktan','Çocuğun görevleri ve aileye yanıtı','Çocuk ekranı → Kütüphanem','Çocuk ekranı → Bugünkü çalışmalarım',[
    ['Kitabı bitirdim, şimdi ne yapmalıyım?','Kitap görevini açın. Mini quiz varsa yanıtınızı yazın. Bitirdim veya Onaya gönder ile ebeveyne iletin. Ebeveyn onayı bekleniyor yazıyorsa aynı görevi tekrar göndermeyin.'],
    ['Ekran dışı görev','Görevi gerçekten tamamladığınızda Ekranı kullanmadım seçeneğiyle bildirin. İki kat ödül için ekran dışı görev türü, çocuğun beyanı ve ebeveyn onayı gerekir. Ebeveyn geri gönderdiyse istenen düzeltmeyi yapın.'],
    ['Konu anlatımlı ödev','Eğitim ödevi’ni açın. Önce konu anlatımını okuyun. Okudum, 10 soruluk mini quize başla ile ilerleyin. Cevapları tamamlayıp Bitir’e dokunun. Özette doğru sayısı ve yüzdeyi görün. İçerik açılamazsa ebeveynin ilgili konuya bağlı soruları kontrol etmesi gerekir.','and'],
    ['Aile anlaşmasını inceleme','Aile anlaşmamız’da maddeleri, nedenlerini, ailenin sözünü ve gözden geçirme tarihini okuyun. Kendi sözünüzü ekleyip Kabul ediyorum’u seçin veya Şimdilik değil ile bekletin. Daha önce verdiğiniz onayı Kabulümü geri çek ile geri alabilirsiniz.','and'],
    ['Odam, vitrin ve rozetler','Odam / Vitrin’den Avatarım’ı açın. Şapka, Aksesuar veya Efekt bölümünü seçin. ALTIN bakiyesini kontrol edip istediğiniz öğeyi seçin. Rozetlerim başarıları gösterir. ALTIN bakiyesiyle kalan ekran dakikası ayrı değerlerdir.','and'],
    ['Bir kuralla ilgili soru sorma','Aileme mesaj ekranında isteğinizi 1–500 karakterle anlatın. Durumu yenile ile yeni yanıtı kontrol edin. Ebeveyn yanıtı bölümünde mesajın cevabını okuyun.','win']
  ]);
  after('cocuktan','calisma','Çocuğun ders, pratik ve odak ekranı','Kütüphanem → Öğrenme Merkezi','Çocuk ekranı → Kütüphanemi aç',[
    ['İşlenen konuları seçme','Okulda işlediklerim → Konuları seç ile ders ve konuyu bulun. İşledik ile işaretleyin. Ebeveyn, Sorular’daki kapsam bölümünde bu kaydı görebilir. Yanlış işaretlenen konuyu oradan geri alabilir.'],
    ['Bir konuyu tekrar etme','Ders, konu veya anlatım ara alanına birkaç kelime yazın. Kaldığın yerden devam et ya da Baştan başla ile açın. İleri ile bölümleri geçin. Bitirdim’den sonra Soruları çöz veya Baştan oku’yu seçin. Soru ekranında Bu konuyu yeniden öğren yalnız bağlı bir konu anlatımı varsa açılır.','and'],
    ['Kısa quiz ve ödülsüz pratik','Ödülsüz pratik başlat ile tekrar yapabilirsiniz. Bu modda süre, ALTIN, ceza, kota ve ustalık değişmez. Süre kazanmak için normal Soru çöz ekranına dönün. Soru kalmadıysa Ebeveynden yeni soru iste seçeneğini kullanın.','win'],
    ['Çözüm Kâğıdı ve hata bildirimi','Soru üzerinde Çözüm Kâğıdı’nı açın. Araç çubuğundan renk seçip fare veya kalemle yazın. Temizle çizimleri kaldırır. Kapat ile soruya dönün, doğru şıkkı ayrıca seçin. Hatalı bir soru için Hata bildir’i kullanın.','win'],
    ['Sınav için kendi planınızı oluşturma','Plan oluştur bölümünde sınav adını, tarihini ve her dersin konularını yazın. Eksik içerik uyarısı varsa hangi konunun anlatım veya sorusunun bulunmadığına bakın. Kendi notumu ekle görünmüyorsa ebeveynin Öğrenme Merkezi ayarını kontrol etmesi gerekir.','win'],
    ['Çalışma Defterim ve ders stüdyosu','Stüdyoda çözümlü örneği açın. Deftere ekle ile örneği kaydedin. Düğme listesini aşağı kaydırıp Not ekle veya Bu adıma yer imi ekle’yi seçin. Notunuzu yazıp Notu kaydet’e basın. Sorulara geç ile deneme sorusunu açın. Konudan hatırlat ipucu verir. Şıkkı işaretleyip Cevabı kontrol et’e basın. Çalışma Defterimi aç ile kayıtlarınıza dönün.','win'],
    ['Odak oturumu','Odak özelliğini açın. Başlamadan önce gerekli süreyi okuyun. Telefonu veya bilgisayarı kullanmadan bekleyin. Odağı bitir ile erken çıkarsanız ödül koşulu karşılanmayabilir. Kayıt hatası, günlük sınır veya bekleme süresi uyarısı varsa yeni oturumdan önce uyarıyı okuyun.'],
    ['Soru isteği ve kalan hak','Konularımı seç ile soru kapsamını inceleyin. Bir sonraki dakika için kaç doğru gerektiği ekranda yazar. Bütün soruları bildiyseniz Yeni soru iste’ye dokunun. Günlük ödül sınırı dolduysa yeni soru eklenmesi o günün sınırını yükseltmez.','and']
  ]);
  after('sinav','oturum','Sınava girme ve sonuçları okuma','Çocuk ekranı → Hazır sınav','Çocuk ekranı → Sınava başla',[
    ['Sınav başlarken','Saat geldiğinde hazır sınavı açın. Sınav saati geçti uyarısında ebeveyn takvimden yeni bir saat seçebilir. Alıştırma yapmak istediğinizde planlı denemeyi başlatmadan önce sınavın adı ve süresini kontrol edin.'],
    ['Bir soruyu boş bırakma','Cevabı seçip Sonraki soru ile ilerleyin. Bilmiyorsanız Boş bırak’ı seçin. Sınavı bitir düğmesinden önce cevaplarınızı kontrol edin. Süre bittiğinde oturum otomatik tamamlanabilir.'],
    ['LGS’de iki oturum','Sözel ve sayısal oturumları ayrı takip edin. Kontrol ekranında Sorulara dön ile eksikleri inceleyin. Oturumu bitir’den sonra seçilen ara süresini izleyin. Sonuçta doğru, yanlış ve boş sayılarını ayrı okuyun.'],
    ['Yanlışları inceleme', 'Windows’ta Sonuç karnesi altındaki konu özetine ve Açıklamalar bölümüne bakın. Android’de Çözümleri gör ile verdiğiniz cevabı doğru seçenekle karşılaştırın.']
  ]);
  add('esle',[
    ['QR sonrasında iki ekranı kontrol edin','İki cihazda da görünen doğrulama kodlarını karşılaştırın. Aynıysa onaylayın. Farklıysa Reddet veya İptal’i seçin ve yeniden başlatın. İşlem sonunda hedef adı eşleşenler listesine eklenmelidir. Yeni cihaz için Başka cihaz bağla’yı seçin.'],
    ['Kameram kodu okumuyor','Kamera İzni Ver’e veya AliKa izin ayarını aç’a dokunun. Kameraya izin verip eşleştirmeye dönün. Windows ile bağlantıda 6 haneli kısa kodla eşleştir’i de kullanabilirsiniz. Ev ağında arama bittiğinde bilgisayar adını doğrulayın.','and'],
    ['Katılım ve yanıt kodları','Güvenli katılım kodunu diğer aile cihazına gösterin. Karşı cihaz yanıt verince Yanıtı Tara veya Yanıt kodunu elle gir ile güvenli yanıtı alın. Onayla ve Katıl’dan sonra cihaz adını yazıp Adı kaydet ve bitir’e dokunun. Kodu kopyala ve Kodu paylaş seçeneklerini yalnız kendi aile cihazlarınız arasında kullanın.','and'],
    ['Bağlantı anahtarı ve bilgisayar adı','Aile bağlantısı açıkken Cihazlara işlem gönder bölümünden eşleşmiş cihazı seçin. Adını değiştir’e basın. Cihaz adını düzenle kutusuna yeni adı yazıp Kaydet’e basın. İşlem listesi hedef cihazın rolüne ve sürümüne göre değişir.','win']
  ]);
  after('esle','gonder','Eşleşmiş cihaza süre, görev veya sınav gönderme','Cihaz ekle → Cihazlara işlem gönder → Hedef cihaz','Aile cihazları ve ağ işlemleri → Bu cihazı seç',[
    ['Hedefi seçme','Çocuk adını ve hedef cihazı kontrol edin. İşlem listesinde yalnız cihazın desteklediği seçenekler görünür. Ebeveyn olarak kullan istenirse kendi PIN’inizle doğrulayın. Aynı cihazda süre vermek için doğrudan Süre hediye et’i kullanın.'],
    ['Süre paylaş / aktar','Kazanılmış bakiyeden 1–240 dakika seçin. Gönderim bekliyorsa alıcıya henüz eklenmemiştir. İki cihazı da ev ağına bağlayın. Yeniden göndermeden önce hedefteki süreyi ve işlem sonucunu kontrol edin. Yetersiz bakiye, aktarım izni ve günlük aktarım tavanı işlemi durdurabilir.'],
    ['Görev gönder','Görev adını, isteniyorsa nasıl yapılacağını ve 0–120 dakika onay ödülünü yazın. Hedef çocuğun görev listesine geldiğini kontrol edin. Bu sınır başka cihaza gönderilen görev içindir.'],
    ['Soru veya mini quiz gönder','Soruyu ve en az iki farklı şıkkı girin. Doğru şık olarak dolu bir seçeneği işaretleyin. Gönder’i kullanın. Karşı cihazda soru göründükten sonra sonuca bakın.'],
    ['Sınav planla','Yerel takvimde seçilen tarih ve saati kontrol edin. Hedef cihaz için 1–240 dakika ve 1–200 soru girin. Windows panelinde en fazla bir yıl ileride bir saat seçin. Gönderdikten sonra hedef cihazın sınav takvimini doğrulayın.','win'],
    ['Sınav planla','Tarih ve saati araya T koyarak yazın. Örneğin 2027-05-04T17:30 biçimini kullanın ve gelecek bir tarih seçin. Süre 1–240 dakika, soru sayısı 1–200 olmalı. Bu alanlar hedef cihaza gönderilen sınava aittir.','and'],
    ['Ödev ve görev kapısı','Kapıyı etkinleştir’i açın. Bitmemiş ödevleri engelle ve Bitmemiş görevleri engelle ile hangi eksiklerin serbest zamanı durduracağını belirleyin. Eğitime bağlı ödev gönderirken konu anlatımıyla bağlantılı soruların yüklü olduğunu kontrol edin.','and'],
    ['Ödev kilidi ve haftalık rapor','Kütüphaneden ilgili anlatımı seçin. 10 soruluk ödevi gönder’i kullanın. Ödev kilidini aç veya kapat seçiminiz hedefe komut olarak gider. Bu alan karşı cihazın mevcut durumunu göstermeyebilir. Raporu getir ile o cihazın özetini alın.','win'],
    ['Davet ve haftalık analiz','Oyuna davet et ile seçili cihaza davet yollayın. Ortak ekrana bağlan ile oturuma geçin. Haftalık analiz ve grafikler seçeneği cihazın haftalık kullanımını açar. Cihazı aileden kaldır ile bağlantıyı kesmeden önce hedef adı tekrar kontrol edin.','and']
  ]);
  add('mesaj',[
    ['Yanıtlama ve sessize alma','Mesajdan Yanıtla’yı seçin ve alıntıyı kontrol edin. İptal ile alıntıyı kaldırabilirsiniz. Sessize al bildirim sesini keser. Tekrar duymak için Sesi aç veya Bildirim sesini aç’ı seçin.'],
    ['Mesaj gitmiyor','Gönderilmek üzere sırada durumunda bağlantıyı bekleyin. Gönderilemedi yazıyorsa Tekrar dene’yi kullanın. Gönderildi ile Teslim edildi farklı durumlardır. Eski mesajları yükle ile önceki iletilere geçin.'],
    ['Mesaj uzunluğu','Mesaj boş olamaz. En fazla 2.000 karakter ve 8.192 bayt kullanılabilir. Kopyaladığınız metin reddedilirse görünmeyen karakterleri temizleyin veya metni kısa parçalar halinde yeniden yazın.','and'],
    ['Konuşma seçenekleri','Aile mesajları’nda konuşmayı seçin. Bu cihazda işlem yap ile desteklenen cihaz komutlarını açın. Konuşmalara dön ile alıcı değiştirin. Sağ üstteki üç noktadan bildirim ve geçmiş seçeneklerine ulaşabilirsiniz.','and'],
    ['Mesajı silmek mi, cihazı ayırmak mı?','Temizle seçili sohbeti bu bilgisayardan kaldırır. Eşleşmeyi kaldır cihazla bağlantıyı keser, yerel mesaj geçmişi kalır. Eski mesajlar penceresini Kapat ile kapatabilirsiniz.','win'],
    ['Gece kilidini esnet','Önce hedefi seçin. Açık kalma süresini dakika olarak belirleyin. Gece kilidini esnet yalnız seçtiğiniz istisnayı gönderir. Düzenli değişiklik gerekiyorsa hedef cihazdaki uyku planını düzenleyin.']
  ]);
  add('tv',[
    ['Durum ile saatlerin farkı','Şu anda TV açık, gündüz kilidi, ebeveyn kilidi ve günlük süre bitti bildirimlerini ayırt edin. Gerekirse TV ayarlarını yeniden oku’ya dokunun. Kilidin nedene göre kaldırıldığını ve bir sonraki zaman kontrolünü ekrandan doğrulayın.'],
    ['Otomatik kilidi tamamen kapatma','Otomatik kilit seçimini değiştirip düzeni kaydedin. Bu, sonraki kilide kadar aç seçeneğinden farklı olarak zamanlamayı kalıcı olarak değiştirir. Eski düzene dönmek için otomatik kilidi yeniden etkinleştirin ve saatleri okuyun.']
  ]);
  after('tv','tvayar','TV’de ilk kurulum ve kumanda',null,'AliKa TV → Ayarlar',[
    ['Telefonla eşleştir','TV ve ebeveyn telefonunu aynı ev ağına bağlayın. Aile ağına telefon ekle ile QR kodunu açın. Telefonda tarayın. Doğrulama kodları aynıysa Evet, eşleştir’i seçin. Son onay alınamadıysa yeni QR kodunu aynı telefonla tarayın.'],
    ['Gerçek TV kilidini etkinleştir','Kurulum bölümündeki açık bilgilendirmeyi okuyun. TV kullanım ölçümü, Süre bitiş ekranı ve Dakik zaman kilidi satırlarında bekleyen izinleri Ayarı aç veya Zamanlama iznini aç ile tamamlayın. Her adımdan sonra AliKa’ya dönüp durumunu kontrol edin.'],
    ['Uydu TV dışını engelle','Bu seçim etkin olduğunda kilit saatlerinde uydu TV dışındaki uygulamalar AliKa’nın kilit ekranına geri dönebilir. Ebeveyn telefonunda saatleri kaydedin. TV’de Telefon bağlı durumunu ve hafta içi kilit aralığını doğrulayın.'],
    ['Telefon kullanılamıyorsa','Ebeveyn kurtarma bölümünde mevcut TV ebeveyn PIN’ini girin. Ekrandaki geçici açma süresini kontrol edin. Telefon değiştiyse Yeni ebeveyn telefonu eşleştir ile yeni bağlantıyı tamamlayın. İşiniz bittiğinde Kurtarmayı kapat’ı seçin.'],
    ['Aile Panosu','Aile profilini, haftalık özeti, TV süre bakiyesini ve çalışma serisini okuyun. Telefon aranıyor yazıyorsa önce yerel ağı kontrol edin. Oyunun hazırlanması tamamlanmadan birden fazla kez başlatmayın.']
  ]);
  add('ortak',[
    ['Oyuncu, zaman aşımı ve soru sayısı','2–10 oyuncu, 1–240 dakika hareketsizlik ve tur başına 1–50 soru seçilebilir. Ekran adını yazın. Oyunlar bölümünde kullanılacak oyunları seçin. Kaydet’ten sonra bağlı oyuncu sayısını kontrol edin.']
  ]);
  after('ortak','kumanda','Aile oyunlarında telefon kumandası','Ortak Ekran → Oyunlar','Aile Yarışması Kumandası',[
    ['Oyuna katılma','Desteklenen sürümlerde ortak ekranı açın. Telefonlarda aynı ev ağından katılın ve oyuncu isimlerini kontrol edin. Ev sahibi Başla’yı seçer. Bekleme ekranında kaldıysanız bağlı oyuncu sayısına ve seçilen oyuna bakın.'],
    ['Ders soruları ve harf turu','Soru açılınca telefondan şıkkı seçin. Cevabın kaydedildi mesajını bekleyin. Harf turunda verilen harfle ilgili alanları doldurup Cevapları gönder’i seçin. Tur sonuçları ortak ekranda görünür.'],
    ['Çark ve kelime tahmini','Sıra size gelince Çarkı çevir’i seçin. Harfi gönder ile tek harf deneyin. Kelimeyi biliyorsanız Kelime tahmini alanını doldurup Kelimeyi çöz’e basın. Denenmiş harfler ile sıra bilgisini ortak ekrandan izleyin.'],
    ['Işık Hızı Rallisi ve Uzay İstasyonu','Oyun listesinde varsa Ralli’de tur sayısını seçip telefondan başlayın. Cevapları ve süreyi ortak ekrandan izleyin. Uzay İstasyonu’nda oyunculara gelen komutları birlikte takip edin. Yetersiz oyuncu uyarısında eksik telefonun yeniden katılmasını bekleyin.','and']
  ]);
  add('aile',[
    ['Madde ve ebeveyn sözü','Madde alanına kısa bir kural, Neden alanına gerekçesini yazın. Birlikte gözden geçirme için 2 hafta, 1 ay veya 3 ay seçin. Madde ekle ile listeye alın. Ebeveyn sözü alanından kendi taahhüdünüzü ekleyip Anlaşmayı kaydet’e dokunun. Tek maddeyi Kaldır ile silin. Tüm anlaşma için ikinci onay istenir.'],
    ['Aile tablosunda eksik veri','Ligde görünen adınızı ve hedefinizi kontrol edin. Ebeveynin kendi kullanımını da ölçmek istiyorsanız kendi cihazında kullanım erişimi gerekir. Ligi güncelle ile yeni sonuçları alın. Aile halkası ortak ilerlemeyi gösterir.']
  ]);
  add('rapor',[
    ['Karne bölümleri ve kapsül süresi','Çalışma planı → Karne ve Kapsül’de ekran süresi, ders ve konu hedefi ya da sınavlardan en az bir bölüm seçin. Kapsül için 1–12 ay belirleyin. Tam ad göster seçimini kontrol edin. Önce kaydedin, ardından HTML olarak dışa aktarın.','win'],
    ['Karnede hangi dönemi görüyorum?','Haftalık, aylık veya yıllık görünümde tarih aralığına bakın. Ekran süresi ile çalışılan günleri ayrı okuyun. Yıllık Kapsül’ü paylaşırken çocuğun adının eklenip eklenmediğini yeniden kontrol edin.'],
    ['Verilerin ayrıntısına inme','Öğrenme’de günlere göre çözülen soru, doğruluk oranı ve sınav sayılarını birlikte inceleyin. Ardından Güçlü konular, Çalışma önceliği ve Kendini geliştirme planı bölümlerinden bir ders seçin. Az sayıda sonuç varsa daha fazla çalışma kaydı bekleyin.']
  ]);
  after('rapor','bildirim','Bildirim, olay ve çocuk mesajı','Bildirimler → Yenile','Panel → Raporlar → Olaylar',[
    ['Hangi kural devreye girdi?','Çocuğun ekranındaki uyarı saatine yakın kaydı açın. Süre limiti, gece kilidi veya uygulama engeli bilgisini okuyun. Zamanı ve cihazı karşılaştırın. Olaylar geçmişi gösterir. Değişikliği Kurallar’da yapın.'],
    ['Teknik ayrıntılar ve anomaliler','Cihaz ve mesajlar → Cihaz Sağlığı’ndan son kontrol saatini okuyun. Uyarı satırında tekrar sayısını ve son görülme zamanını inceleyin. Klasik panelde Olaylar ve Anomaliler → Etkinleştir ve Yenile ile listeyi güncelleyin. İstenen onarım için ebeveyn PIN’i gerekir.','win'],
    ['Çocuğa yanıt verin','Cihaz ve mesajlar → Çocuk geri bildirimleri’nde ilgili kaydı seçin. Yanıtla ile 1–500 karakter yazın. Tümünü okundu işaretle mesajları okundu yapar. Okunanları temizle listeden kaldırır. Önce yanıt bekleyenleri gözden geçirin.','win'],
    ['Çocuktan geri bildirime yanıt', 'Uzaktan Yönetim’de Eski mesajlar bölümünden iletiyi okuyun. Cevap yazmak için Aile cihazları’nda aynı cihazı seçin, Mesaj gönder’i açın. Mesaj yazın alanına cevabınızı girip Gönder’e dokunun. Yanıt ayrı bir sohbet iletisi olarak gider.', 'and']
  ]);
  add('koruma',[
    ['Başlangıç ve koruma durumunu ayırın','Otomatik Başlatma bilgisayar açılışını, Koruma Motoru o anda kuralların uygulanmasını yönetir. Durum SORUNLU görünüyorsa Başlangıçta başlatmayı etkinleştir’i kullanın. Klasik panelde Korumayı yeniden başlat seçeneği varsa ardından Cihaz Sağlığı’nı yenileyin.','win'],
    ['Güvenli Mod kurulumu ve oturum kapatma','Ebeveyn kullanıcı adı mevcut Windows hesabından farklı olmalıdır. PIN ile aynı olsun seçildiğinde yönetici parolası PIN’e bağlanır. Ayrı parola seçtiyseniz iki kez yazın. İpucunda parolanızı paylaşmayın. Yetki değişikliği için oturum kapanabilir. Açık belgeleri kaydedin, sonra Şimdi oturumu kapat’ı seçin. İptal geri sayımı durdurur.','win'],
    ['AliKa’yı Kapat ve Korumayı kapat','Programı Kapat bölümündeki AliKa’yı Kapat ile oturumdaki uygulamadan çıkarsınız. Korumanın durumunu ayrıca Koruma Motoru kartından kontrol edin. Yalnız ebeveyn panelinden çıkacaksanız Paneli kilitle’yi kullanın.','win'],
    ['Uygulamadan çıkınca ne olur?','Koruma çalışıyorken Uygulamadan çık yalnız ekranları kapatır. Korumayı durdur onaylandığında takip ve kısıtlamalar durur. Yeniden başlatmak için Koruma → Korumayı başlat’a dokunun. Çalışıyor durumunu ve kullanım sayacını kontrol edin.','and'],
    ['Kaldırma koruması','Kaldırma korumasını aç, sistemin cihaz yöneticisi onayını ister. Kaldırmak isteyen ebeveyn önce AliKa’daki Kaldırma korumasını kapat işlemini onaylamalıdır. Uygulamayı kaldırmadan önce cihazda tutulan kayıtlarınızı gözden geçirin.','and'],
    ['Ayar bekçisi ve izin denetimi','Ayar bekçisi isteğe bağlıdır. Uygulama bilgileri veya cihaz yöneticisi kapatma ekranı açıldığında ebeveyn PIN’i isteyebilir. 1. Uygulama bilgilerini aç ve 2. Erişilebilirliği aç yönlendirmelerini cihazdaki sırayla izleyin. İzin durumu’na geri dönüp sonucu okuyun.','and'],
    ['Otomatik yeniden başlatma','Korumayı kalıcı yap bölümünden pil optimizasyonu için Düzelt’i, otomatik başlatma ve pil tasarrufu için Ayarı aç’ı seçin. Telefonun sistem ayarını değiştirip AliKa’ya dönün ve Yaptım’ı işaretleyin. Son uygulamalar için ekrandaki üretici yönergesini izleyin. Yaptım kutusu yalnızca bir hatırlatmadır.','and']
  ]);
  add('gorunum',[
    ['Ölçek ve renk seçimi','Erişilebilirlik anahtarını açın. Yazı seçimi okumayı, azaltılmış hareket geçişleri, yüksek kontrast yazı ile zemin farkını, renk paleti göstergelerin ayırt edilmesini etkiler. Yazı boyutunu değiştirince uzun bir menüyü açıp okunabilirliği kontrol edin.'],
    ['Klavye odağı ve öğrenme kaydı','Klavye dolaşımı ve görünür odak açıkken Tab ile hangi öğeye geçildiğini kontrol edin. Ayarlar’daki Öğrenme kaydını aç ise çözülen soru, sınav ve okunan ders notlarının gelişim raporlarında kullanılmasını sağlar.','win'],
    ['Göz molası kilitler mi?','Hatırlatma aralığı 1–120 dakikadır. Yumuşak iniş için 0–60 dakika seçilebilir. Ekranın kapanacağı saat için Uyku saati bölümünü kullanın.','win'],
    ['Göz molası ve sayaç','Göz molası hatırlatması 20 saniye uzağa bakmayı öneren bir bildirimdir. Ekranı kilitlemez. Bildirim gelmiyorsa bildirim iznine, baloncuk görünmüyorsa üstte gösterme iznine bakın.','and']
  ]);
  add('yedek',[
    ['Hangi yedeği geri yüklemeliyim?','Kütüphane → Araçlar’daki yedek ders içeriğine, Güvenlik → Şifreli aile yedeği kurallar ve profillere yöneliktir. İkisini ayrı saklayın. Yedek onayı geçersiz oldu uyarısında dosyayı yeniden seçip özeti tekrar inceleyin.'],
    ['Başlangıçtaki lisans ekranı','Satın al ile Microsoft Store’u açın. Zaten aldıysanız aynı mağaza hesabını kontrol edip Yeniden kontrol et’e basın. AKY1 ile başlayan bir erişim kodunuz varsa tamamını girip Kodu etkinleştir’i seçin. Başka cihazda kullanılmış bir kod ikinci bilgisayarı etkinleştirmez.']
  ]);
  add('destek',[
    ['Raporu oluşturduktan sonra','Ne oldu? alanına kısa bir açıklama ekleyin. Raporu hazırla ile son yedi günün teknik kaydından dosya oluşturulur. Ekranda verilen adı kontrol edin. Paylaşmak istiyorsanız dosyayı e-postaya ekleyip içeriği inceleyin. Hazırlanamazsa boş disk alanını kontrol edin.','win'],
    ['Rapor paylaşım ekranı açılmıyor','Yardım → Hata raporu gönder bölümünde en fazla 2.000 karakterle belirtinin ne zaman başladığını yazın. Raporu hazırlayın. Cihazda uygun e-posta veya paylaşım uygulaması yoksa raporun otomatik gönderildiğini varsaymayın.','and'],
    ['Ayar kaybolmuş görünüyor','Önce doğru çocuk, cihaz ve günün seçili olduğundan emin olun. Kaydet sonrasında görünen uyarıyı okuyun. Sayfayı tekrar açıp değeri doğrulayın. Özel takvim, haftalık tablo ve uygulama sınırının günlük planla birlikte nasıl çalıştığına bakın.']
  ]);
  add('mesaj',[
    ['Ping, Kilitle, Kilidi Aç ve +15 dk','Cihazlar → Uzaktan Yönetim’de Ping ile hedefin yanıt verip vermediğini kontrol edin. Durum ile geçerli bilgileri isteyin. Kilitle veya Kilidi Aç ile anlık komut gönderin. +15 dk bir defalık süre ekler. Sonucu okumadan düğmeye yeniden dokunmayın.','and'],
    ['Geçici açma süresi','Aile sohbeti → Cihaz işlemleri’nde 1–480 dakika seçin. Ekranı geçici aç veya Gece kilidini esnet ile komutu gönderin. Sürekli geçerli olmasını istediğiniz bir saati Kurallar’dan düzenleyin.','win']
  ]);
  add('tv',[
    ['15, 30 veya 60 dakika','Televizyon seçiliyken Geçici açma altında 15, 30 ya da 60 dakikayı seçin. +15 dk ile süre eklemek ve Sonraki kilit saatine kadar aç ile kilidi geçici kaldırmak ayrı işlemlerdir. Durum’u yeniden okuyun.']
  ]);
  add('hediye',[
    ['Hızlı süre düğmeleri','Panel → Süre hediye et kartında +5, +15, +30 veya +60 dakikadan birini seçin. Örneğin 15 dakika vermek için +15’e bir kez dokunun. Bonus süre toplamını kontrol edin.','and']
  ]);
  add('calisma',[
    ['Sesli soruyu yanıtlama', 'Model sesi dinle ile başlayın. Windows’ta Sesimi kaydet, Android’de Kendi sesimi kaydet ile kayıt başlatın. Mikrofon iznini kontrol edin. Konuşmanız bitince Kaydı tamamla’yı seçin, kendi kaydınızı dinleyip cevabı işaretleyin.']
  ]);
  add('profil',[
    ['Arşivden geri alma','Arşivlenmiş kaydı seçip Geri al’a basın. Adın etkin listede yeniden göründüğünü kontrol edin. Bu işlem yalnız arşivlenen kayıtlar içindir. Kalıcı silmeyi geri almaz.','win']
  ]);
  add('kurulum',[
    ['Çocuğunuz ve önerilen süreler','Çocuğunuz adımında adı yazıp sınıfı seçin. İlk kurulumdaki artı ve eksi düğmeleri günlük süreyi 15–600 dakika arasında 15’er dakika değiştirir. Kazanılan süre dahil üst sınır en çok 720 dakikadır. Sınır yok seçeneğinde ek tavan uygulanmaz. Uyku başlangıç ve bitişi yarım saatlik adımlarla değişir.','and'],
    ['İlk soru ödülü ve iletişim uygulamaları','Kurulumda 1 dakika için 1–10 doğru, günlük soru ödülü için 15–240 dakika seçebilirsiniz. Uygulama ve internet bölümünde web korumasını, güvenli aramayı ve yeni kurulum onayını kontrol edin. Süre dolduğunda da ulaşılmasını istediğiniz iletişim uygulamalarını işaretleyin. Özet ekranında Çocuğun göreceği ekran ile Sonraya bırakılanlar’ı kontrol edin.','and']
  ]);
  after('kurulum','abonelik','Aile aboneliği ve erişim kodu',null,'İlk açılış → AliKa aile aboneliği',[
    ['Aylık veya yıllık plan','Planın üzerinde görünen fiyatı, varsa ücretsiz deneme süresini ve yenileme tarihini Google Play onay ekranında kontrol edin. Aylık veya Yıllık düğmesi ilgili teklifi açar. İşlem tamamlanınca Abonelik etkin mesajını bekleyin.'],
    ['Satın almayı geri yükle','Aboneliği aldığınız Google Play hesabı açıkken internet bağlantısını kontrol edin. Satın almayı geri yükle’ye dokunun. Geçerli abonelik görünmüyorsa tekrar satın almadan önce mağazadaki hesap ve abonelik durumuna bakın.'],
    ['Aile aboneliğine katıl','Ailenizde etkin bir abonelik varsa yeni cihazda Aile aboneliğine katıl’ı açın. Aile cihazıyla kod alışverişini tamamlayın. Cihazın aboneliğe dahil edilmesi ile bu cihazdaki ebeveyn veya çocuk rolü ayrı seçimlerdir.'],
    ['Ücretsiz erişim kodu','Size verilmiş bir kod varsa ilgili alanı açıp girin. Kod doğrulanırken bekleyin. Reddedilirse bağlantıyı, yazımı ve kodun daha önce kullanılıp kullanılmadığını kontrol edin. Uygulama inceleme erişimi yalnız kendisine inceleme kodu verilen kişiler içindir.']
  ]);
  add('cocuktan',[
    ['Vitrinden öğe alma','Vitrin’de Karakter, Şapka, Aksesuar, Arka plan veya Efekt bölümünü açın. Satın al düğmesindeki ALTIN miktarını bakiyenizle karşılaştırın. Yetersizse gereken ek miktar gösterilir. Aldığınız parçayı Avatarım’da kontrol edin.','and']
  ]);
  add('calisma',[
    ['Çözüm kâğıdı ve görsel soru','Çözüm kâğıdını aç ile parmak veya kalemle yazın. Geri al son çizgiyi, Temizle bütün çizimi kaldırır. Kâğıt kaydedilmez ve sonraki soruda temizlenir. Görsel soruda tekrar simgesi sıradaki ipucunu vurgular. Cevabınızı görsel seçeneğe dokunarak verin.','and'],
    ['Sınıf, ünite ve konu seçimi','Konularımı seç’te sınıfı açın. Tüm konuları kapsamak için sınıf satırını, daha dar bir seçim için üniteyi açıp tek tek konuları işaretleyin. Soru sayılarına bakın. Sınıfı belirsiz bölümünde sınıf bilgisi eksik kayıtlar bulunabilir.','and']
  ]);
  add('esle',[
    ['Yerel ağ izni gerekli','Yerel ağ erişimine izin ver’i seçin. İstek açılmıyorsa Uygulama izinlerini aç ile sistemden kontrol edin. Bu izin eksikken cihaz keşfi, aile sohbeti ve uzaktan işlemler durabilir. İki cihazı da aynı ağa bağlayıp yeniden deneyin.','and']
  ]);
  add('koruma',[
    ['Ayar ekranında ebeveyn PIN’i isteniyor','Ayar bekçisi açıksa korumayı etkileyen sistem ekranlarına girmek için ebeveyn PIN’i gerekir. Doğru PIN onayından sonra işlemi bir dakika içinde tamamlayın. Fazla yanlış denemede ekrandaki süreyi bekleyin. Vazgeç doğrulamayı kapatır.','and']
  ]);
  add('bugun',[
    ['Eski Bugünün özeti ekranı','Bütçeye sayılan süre ile muaf uygulamaların süresini ayrı okuyun. Süre ekle yalnız bugünü etkiler. Bonusu sıfırla hem verilen hem kazanılan bonusu kaldırır. Onay kutusunda Vazgeç’i seçerseniz süre değişmez.','and']
  ]);
  add('destek',[
    ['Bölümleri açma ve kaydetme','Ayrıntıyı aç ile gizli alanları gösterin. Daralt yalnız görünümü toplar. Değişikliği bölümün Kaydet düğmesiyle onaylayın veya otomatik kaydın sonucunu bekleyin. Kaydedilemedi yazıyorsa alan değerlerini kontrol edin ve sayfayı yeniden açarak son kaydı doğrulayın.','and']
  ]);
  add('takvim',[
    ['İki dönem aynı tarihe denk gelirse','Windows’ta önce Sınav haftası, sonra Tatil, ardından Okul geçerlidir. Örneğin tatil içinde bir sınav haftası varsa o günler için sınav süresini kontrol edin.','win']
  ]);
  add('sinav',[
    ['Takvime eklendi ama sınav başlamadı','LGS için İşlenen konular seçildiğinde yeterli soru bulunamayabilir. Bugünkü kapsamla önizleme’de gereken sayıya bakın. Eksik ders paketini veya konu işaretlerini kontrol edin. Sınav saatinde de soru sayısı yetersizse oturum başlamaz.','and']
  ]);
  add('mesaj',[
    ['Cihaz çevrimdışıysa','Kilit ve geçici açma komutları için cihazın çevrimiçi olması gerekir. Bu komutlar kuyrukta beklemez. Hedef tekrar bağlandığında önce durumunu okuyun, gerekiyorsa komutu yeniden verin.','win']
  ]);
  add('tvayar',[
    ['Kumandadan saat düzeltme','Ebeveyn kurtarma’da kayıtlı saati seçin veya −30 ve +30 ile yarım saat değiştirin. Değişiklik doğrudan uygulanır. İlk kez saat belirliyorsanız iki farklı saat seçin ve Kaydet’e basın.']
  ]);
  add('kumanda',[
    ['Uzay İstasyonu’nda kalkan','Kumandanızdaki komutu takip edin. Sizden kalkan istenirse kendi telefonunuzdaki kalkan düğmesine dokunun. Ortak ekrandan kaç kalkanın açık olduğunu kontrol edin. Oyuncu sayısı düşerse yeniden katılımı bekleyin.','and']
  ]);
  add('bugun',[
    ['Kurallar’daki Daha fazla seçenek','Uygulama ve site sınırları satırı sizi Uygulama ve internet’e, Yanlış cevap kuralı satırı Sorular’a götürür. Önce açık sayfada yaptığınız değişiklikleri kaydedin. Kaydedince eklenecek veya Kaydedince kaldırılacak yazıları işlemin hâlâ beklediğini gösterir.','win'],
    ['Kurallar özeti','Kurallar’da Haftalık program ve uyku, Ders çalışma programı, Kurulum izni ve İnternet filtresi satırlarına bakın. Yeni uygulamalar onaya düşer yazıyorsa yeni kurulan uygulamayı ayrıca onaylamak gerekir. Ayrıntı için Tüm kural ayrıntıları’nı açın.','and']
  ]);
  add('banka',[
    ['Soruyu düzenle','Arama sonuçlarında doğru sorunun satırından düzenlemeyi açın. Konu, soru, seçenekler ve doğru şıkkı kontrol edin. Kaydet ile değişikliği uygulayın. Vazgeç düzenlemeyi bırakır. Soruyu yeniden bulup doğru şık ve açıklamanın korunduğunu doğrulayın.','win'],
    ['Bağlı konu anlatımını seç','Soru ekle formunda bir konu anlatımı seçmeniz gerekir. Düğme kapalıysa Kütüphane ve içerik bölümüne dönüp Konu anlatımı ekle’ye dokunun. Soruyu yazın, ilk iki şıkkı doldurun ve doğru şıkkı işaretleyin. Arada boş şık kalırsa Kaydet etkinleşmez. Dosyayla aktarıyorsanız İçe aktarma önizlemesi’nde sayı ve kapsamı kontrol edin.','and']
  ]);
  add('ders',[
    ['Çocuk notlarını ve planlarını yönet','Klasik panelde Öğrenme Merkezi’nden Sınav çalışma planları ve Çocukların özel notları bölümlerini açın. İncele ile kayda bakın. Çocuğunuzla notların ebeveyn tarafından da görülebildiğini konuşun. 13 yaş ve üzeri için uyku saatinde ders erişimi verilse bile okul ve uyku saatlerindeki pratik ödül kazandırmaz.','win']
  ]);
  add('koruma',[
    ['Geliştirici seçenekleri ve USB uyarısı','Çocuk telefonunda izin durumunda uyarı görünüyorsa Android’in Geliştirici seçenekleri bölümünü kontrol edin. Artık gerekli olmayan USB hata ayıklamayı kapatın. AliKa’ya dönüp uyarının güncellendiğine bakın.','and']
  ]);
  add('aktar',[
    ['İçerik hazırlayıcısında kapsam','Hedef yapay zekâ ve İçerik dili alanlarını seçin. Tüm dersler veya Belirli konu seçimini yapın. Konu adını yazın ve dosya biçimini kontrol edin. Gemini yanıtını içe aktar görünüyorsa panoyu veya Yanıt dosyası seç’i kullanın. Hazırlanan içeriği kendiniz inceleyin.','and']
  ]);
  add('kumanda',[
    ['Kalkış ve ortak komutlar','Yeterli sayıda oyuncu bağlandığında Kalkış’a dokunun. Senin panelin bölümündeki düğmeleri inceleyin. Yüksek sesle söyle uyarısındaki komutu ekibe okuyun. İlgili düğme sizdeyse BAS, AÇ veya KAPA işlemini uygulayın. Tur sonunda Yeniden kalkış ile tekrar oynayabilirsiniz.','and']
  ]);
  add('gorev',[
    ['Teslim edilen kitabı onaylama', 'Görev listesinde kitabı ve çocuğun yanıtını kontrol edin. Onayla ile ödülü verin veya Reddet ile teslimi geri çevirin.', 'win'],
    ['Ödül eklenmedi veya görev iptal edildi', 'Onaylanan görevde ödül yazılamadıysa Ödülü yeniden dene’ye dokunun. İptal edilen kayıtta Kaydı kaldır görünür. Bekleyen görevde İptal et’i kullanın.', 'and']
  ]);
  add('calisma',[
    ['Ses kaydını bitirme', 'Sözcüğü söyledikten sonra Kaydı tamamla’ya bas. Sonraki ekranda dinleyebilir veya tekrar kaydedebilirsin.', 'win'],
    ['Kendi sesini dinleme', 'Kaydımı dinle ile son kaydı dinle. Model sesi yeniden dinle ile karşılaştır. Yeniden kaydet ile tekrar dene.', 'win'],
    ['Çözüm Kâğıdı araçları', 'Bir kalem rengi seçip çiz. Temizle çizimleri siler. Kapat ile soruya dön ve doğru cevabı ayrıca seç.', 'win']
  ]);
  add('cocuktan',[
    ['Konu anlatımından sonra soruyu yanıtlama', 'Soruyu oku ve yanıtının bulunduğu satıra dokun. Üstteki sayaç kaçıncı soruda olduğunu gösterir. Seçeneklerin sırası değişebilir.', 'and']
  ]);
  add('gonder',[
    ['Konu anlatımlı ödev gönderme', 'Aile cihazları’nda hedefi seçip Ödev gönder’i açın. En az 10 bağlı soru içeren onaylı konular listelenir. Doğru cihazı ve konuyu kontrol edin. Konuya dokunduğunuzda gönderim başlar.', 'and']
  ]);
  add('mesaj',[
    ['Geçici açma işlemini onaylama', 'Aile cihazları’nda hedefi seçin. Kilidi geçici aç penceresinde Uygula’ya dokunun. Gece kilidi için ayrı süre alanını kullanın.', 'and'],
    ['Yanıt alıntısını kaldırma', 'Alıntı yanlışsa İptal’e dokunun. Ardından doğru iletide Yanıtla’yı seçip metni yeniden kontrol edin.', 'and'],
    ['Cihazı aileden çıkarma', 'Cihazı aileden kaldır seçeneğiyle açılan pencerede adı kontrol edin. Yanlış cihazsa Geri’yi seçin. Onay, cihazın aile bağlantısını kaldırır.', 'and'],
    ['Konuşma bildirimlerini kapatma', 'Konuşmanın sağ üstündeki üç noktaya dokunun. Bildirimleri sessize al’ı seçin. Geçmişi temizle konuşma kaydını etkiler.', 'and']
  ]);
  add('bildirim',[
    ['Önceki iletiyi bulma', 'Uzaktan Yönetim’de Eski mesajlar başlığının altında iletiyi ve teslim durumunu kontrol edin. Yanıt yazmak için aynı cihazın konuşmasına geçin.', 'and']
  ]);
  add('oturum',[
    ['Sınavı bitirme', 'Son soruda seçtiğin yanıtın yanında Senin cevabın yazar. Cevabını kontrol et ve Sınavı bitir’e bas.', 'win']
  ]);
  add('calisma',[
    ['Telefonda kaydı bitirme', 'Model sesi dinledikten sonra Kendi sesimi kaydet’i seç. Konuşman bitince Kaydı tamamla’ya dokun.', 'and'],
    ['Telefonda kaydı karşılaştırma', 'Kaydımı dinle ve karşılaştır ile kendi sesini dinle. İstersen tekrar kaydet. Ardından cevabını seç.', 'and']
  ]);

  // Mevcut adım bağlantılarının sırasını koru.
  add("ders",[["Takvim dilimine konu bağlama","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin.","win"]]);
  add("ders",[["Haftalık sınav gününü seçme","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin.","win"]]);
  add("profil",[["Çocuk profilleri arasında geçiş","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.","win"]]);
  add("profil",[["Çocuğun adını ve yaşını düzeltme","Çocuklar’da Düzenle’ye basın. Adı ve yaşı değiştirip Kaydet’i seçin. Değişiklik istemiyorsanız Vazgeç’i kullanın.","win"]]);
  add("profil",[["Arşivden kalıcı silme onayı","Arşivde Kalıcı Sil’e bastığınızda açılır. Çocuğun adını kontrol edin. PIN ile onay tüm profil verilerini geri alınamaz biçimde siler. Profil kalsın istiyorsanız Vazgeç’e basın.","win"]]);
  add("profil",[["Ebeveyn seçme ve arşivleme","Ebeveynler listesinde diğer hesabın yanındaki Geç’i seçin. PIN Değiştir ilgili hesaba aittir. Oturum açtığınız ebeveynin satırında Arşivle görünmez.","win"]]);
  add("profil",[["Diğer ebeveynin PIN’iyle giriş","Ebeveynler’de Geç’e basınca üstte yazan kişinin PIN’ini girin ve geçişi onaylayın. Yanlış hesap açıldıysa Vazgeç’i seçin.","win"]]);
  add("profil",[["Ebeveyn hesabının PIN’ini değiştirme","Ebeveynler’de ilgili satırdan PIN Değiştir’i seçin. Yeni PIN’i iki kez yazın. Son kutuya kendi PIN’inizi girip onaylayın.","win"]]);
  add("esle",[["Bilgisayarda yerel ağ eşleşmesini kaldırma","Cihaz ve mesajlar’da Ekosistem anahtarını kontrol edin. Bağlantıyı kesmek için listedeki cihaz adını doğrulayıp yalnızca o satırdaki Kaldır’a basın.","win"]]);
  add("ortak",[["Açık ortak ekranı kapatma","Ortak Ekran açıkken üstteki düğme kapanış içindir. Oturumu bitirmek için bu düğmeye basın. Alttaki Kaydet yalnızca seçenekleri kaydeder.","win"]]);
  add("gorev",[["Kitap görevine kontrol sorusu ekleme","Görevler → Yeni görev’de Kitap bitirme’yi seçin. Kitabın adını, yazarı ve çocuğun yanıtlayacağı soruyu girin. Ödül süresini ayarlayıp görevi ekleyin.","win"]]);
  add("kutuphane",[["Reddedilen içeriği yeniden inceleme","Kütüphane → Onay Bekleyenler’de içeriği inceleyip Kullanıma aç veya Reddet’i seçin. Reddedilenlerde Geri al reddi kaldırır. Silinmiş paket içeriğini gerekirse yeniden içe aktarın.","win"]]);
  add("banka",[["Yarım kalan bankaya devam etme","Kütüphane → Soru Bankam’da dosya bekleyen oturumun yanındaki Devam et’i seçin. Sil yalnızca hazırlık oturumu içindir. Kaldır seçili dersteki kişisel soruları etkiler.","win"]]);
  add("aktar",[["Hızlı CSV ile soru üretme","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez.","win"]]);
  add("pin",[["Kilitli paneli açma","Ebeveyn PIN’inizi kutuya girin ve Aç’a basın. Bu ekran mevcut PIN’i ister. Yeni PIN belirlemek için panelde Güvenlik’e geçin.","win"]]);
  add("kurulum",[["İlk kurulumda ad ve sınıf","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz.","win"]]);
  add("kurulum",[["Kurulum sonunda atlanan adımlar","Özette süreyi ve ödül kuralını kontrol edin. Eksik adımları Bugün’den tamamlayabilirsiniz. Değişiklik için Geri’ye, hazır olduğunuzda Kurulumu bitir’e basın.","win"]]);
  add("koruma",[["Otomatik başlatma açıkken","Otomatik Başlatma açıkken aynı yerde Kapat görünür. Devre dışı bırakırsanız bilgisayar açıldığında AliKa kendiliğinden başlamayabilir.","win"]]);
  add("koruma",[["Motor etkin olduğunda görünen seçenek","Durum açıksa bu düğme korumayı durdurur. Süre ve engelleme kurallarının uygulanmasını istiyorsanız motoru açık bırakın.","win"]]);
  add("koruma",[["Güvenli Mod için yönetici hesabı","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin.","win"]]);
  add("koruma",[["Güvenli Mod’da yönetici yetkisini geri verme","Güvenli Mod’un yönetici görünümünde geri yükleme alanına ebeveyn PIN’ini girin. Hesap ve işlemi kontrol edip onaylayın. Alttaki kaldırma bölümü ayrı bir işlemdir.","win"]]);
  add("gonder",[["Seçilen cihaza kazanılmış dakika gönderme","Cihaz ve mesajlar’da hedefi seçin. Ekran süresi gönder’e basın. Eksi ve artıyla gönderilecek kazanılmış dakikayı belirleyin. Cihazı ve miktarı kontrol edip Gönder’e basın.","win"]]);
  add("gonder",[["Diğer cihaz için görev ve ödül","Hedef cihazda Görev gönder’i seçin. Görevi yazıp onay ödülünü dakika olarak belirleyin. Gönder’e bastıktan sonra işlem sonucunu kontrol edin.","win"]]);
  add("gonder",[["Gönderilecek sorunun doğru şıkkını seçme","Soru gönder’i açın. Soruyu ve en az iki seçeneği yazın. Doğru şıkkın solundaki daireyi seçin. Boş şıklar gönderilmez. Gönder ile hedef cihazın soru koleksiyonuna ekleyin.","win"]]);
  add("gonder",[["Başka cihazda sınav planlama","Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin.","win"]]);
  add("gonder",[["Ödev kilidini uzaktan açma ve kapatma","Ödev kilidi’nde hedef cihazın mevcut durumu gösterilmez. Uygulanmasını istediğiniz durumu seçin. Ödev kilidini kapat düğmesi bekletmeyi kaldırır.","win"]]);
  add("mesaj",[["Sohbet yerine duyuru gösteren cihazlar","Cihaz ve mesajlar’da Duyuru gönder görünen cihazı seçin. Mesajınızı kutuya yazın ve Gönder’e basın. Sohbeti destekleyen cihazda aynı yerde Sohbeti aç bulunur.","win"]]);
  add("rapor",[["Diğer cihazın son yedi gününü isteme","Cihaz ve mesajlar’da cihazı seçin. Son 7 Gün Ekran Süresi’ni ve ardından Raporu getir’i seçin. Sonucu seçtiğiniz cihazın adıyla eşleştirin.","win"]]);
  add("mesaj",[["Eski mesajlar neden ayrı açılıyor?","Aile sohbetinde Eski mesajlar’ı açın. Alıcısı veya göndereni belirlenemeyen kayıtlar burada salt okunur gösterilir. Sohbete dönmek için Kapat’a basın.","win"]]);
  add("koruma",[["Güvenli Mod sonrasında oturum geri sayımı","Güvenli Mod kurulduktan sonra Windows oturumunun kapanması için geri sayım başlar. Kaydedilmemiş işiniz varsa İptal’e basın. Hazır olduğunuzda oturumu kapatın. Yetki değişikliği oturum kapanınca uygulanır.","win"]]);
  add("pin",[["Yeni kurtarma kodunu dosyaya kaydetme","Güvenlik’te kodu oluşturduktan sonra Dosyaya kaydet’e basın. Dosyanın güvenli bir yerde olduğunu doğruladıktan sonra kaydettiğinizi onaylayın. Kod yalnızca bir kez gösterilir. Resimdeki kod örnektir.","win"]]);
  add("yedek",[["Aile yedeğini geri yüklemeden önce","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir.","win"]]);
  add("yedek",[["Kütüphane yedeğini geri yüklemeden önce","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın.","win"]]);
  add("kurulum",[["Kodu oluşturdum ama Devam açılmıyor","Kodunuzu Dosyaya kaydet ile saklayın. Dosyayı kontrol edip Kodu güvenli bir yere kaydettim kutusunu işaretleyin. Ardından Devam’a basın. Resimdeki kod örnektir.","win"]]);
  add("koruma",[["Ayarlar’dan Güvenlik sayfasına geçme","Ayarlar’da Güvenlik ve aile profilleri kartına inin. Güvenlik sayfasını aç ile PIN, kurtarma kodu, yedek ve koruma seçeneklerine geçin.","win"]]);
  add("banka",[["Sorular’dan Soru Bankam’a geçme","Sorular’da ChatGPT ile soru bankası ve hızlı CSV açıklamasının altındaki Kütüphane’yi aç düğmesine basın. Soru Bankam sekmesi açılır.","win"]]);
  add("mesaj",[["Arşivi sohbet listesinden açma","Aile sohbeti → Sohbetler altında Eski mesajlar’a basın. Bu düğme yalnızca arşiv varsa görünür. Normal konuşma için üstteki cihaz satırını seçin.","win"]]);
  add("mesaj",[["Bir mesaja yanıt vermekten vazgeçme","Yanıtla’ya bastıktan sonra yazı alanının üstünde alıntı belirir. Alıntının yanındaki Vazgeç’i seçerseniz yanıt bağlantısı kalkar. Yeni mesajı göndermek için Gönder’e basın.","win"]]);
  add("gorunum",[["Bilgisayarda açık ve koyu görünüm","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin.","win"]]);
  add("esle",[["Bağlantı beklenirken eşleştirmeyi durdurma","Bilgisayarda Telefonu bağla’ya bastıktan sonra kendi ekranınızdaki QR’ı veya kısa kodu kullanın. Kılavuzdaki örnek kod eşleştirme yapmaz. Beklemeyi durdurmak için Vazgeç’e basın.","win"]]);
  add("paylasim",[["Ortak telefonda süre ve gece modu","Profil → Paylaşım’da izin verilen ve engellenen uygulamaları ayrı seçin. Temel dakika ve ödüller dahil tavanı yazıp Kaydet’e dokunun. Gece modu için en alttaki Ayrıntıyı aç’ı kullanın.","and"]]);
  add("gorunum",[["Telefonda uygulama dilini değiştirme","Profil → Ayarlar → Dil’de istediğiniz dilin yanındaki daireye dokunun. Türkçe’ye geri dönmek için en üstteki seçeneği kullanın.","and"]]);
  add("gorunum",[["Erişilebilirlik seçeneklerini kaydetme","Profil → Ayarlar’da Dil’in altına kaydırın. Erişilebilirlik ayarlarını kullan’ı açın. Yazı tipi, hareket, kontrast, renk paleti ve boyutu seçip bu bölümün Kaydet düğmesine dokunun.","and"]]);
  add("profil",[["Telefonda çocuk profili ve yaş seçimi","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun.","and"]]);
  add("profil",[["İlk kurulumdan sonra telefonun rolü","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir.","and"]]);
  add("gorunum",[["Göz molası aralığını değiştirme","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun.","and"]]);
  add("koruma",[["Ayarlar’dan ebeveyn panelini kapatma","Profil → Ayarlar’ın en altında Paneli kapat’a dokunun. Koruma durumunu değiştirmek için ayrı Koruma bölümüne gidin.","and"]]);
  add("koruma",[["Eksik izin için doğru Düzelt düğmesi","Ayarlar → İzin durumu’nda eksik iznin kendi satırındaki Düzelt’e dokunun. Android ayarından döndüğünüzde Verildi yazısını kontrol edin. Verilmiş izinlerde Düzelt görünmez.","and"]]);
  add("yanlis",[["Soru süresini saniye olarak girme","Profil → Sorular’da Soru başına süre sınırı’nı açın. Altında çıkan saniye alanına süreyi yazıp hemen altındaki Kaydet’e dokunun. Yanlış sayısı ve düşülecek dakika bu bölümde ayrı kutulardır.","and"]]);
  add("yanlis",[["Dünkü ortalama için sınırları kaydetme","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın.","and"]]);
  add("odul",[["Otomatik matematik için zorluk","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun.","and"]]);
  add("banka",[["Telefondan konu anlatımı ekleme","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın.","and"]]);
  add("aktar",[["Telefonda şablon ve CSV seçeneklerini açma","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler.","and"]]);
  add("rapor",[["Öğrenme raporunda tarih aralığı","Panel → Öğrenme’de Son 7 gün veya Son 30 gün’e dokunun. Seçilen tarih aralığı hemen altında görünür. Veri oluşması için çocuk soru çözmüş olmalıdır.","and"]]);
  add("rapor",[["Öğrenme ekranından ayrıntılı rapora geçme","Öğrenme ekranının en altına kaydırın. Ayrıntılı ekranlar altında Raporlar’a dokunun. Aynı bölümden Sorular ve Sınav Modu’na da geçebilirsiniz.","and"]]);
  add("tvayar",[["Kumandadan ebeveyn PIN’i girme","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın.","and"]]);
  add("tvayar",[["TV’de ilk kez kilit ve dönüş saati belirleme","Ebeveyn kurtarma’da iki boş saat kutusunu ayrı ayrı açın. Kilit ve eve dönüş saatleri farklı olmalı. Hafta içi ve hafta sonu tercihlerini kontrol edip Kaydet’i seçin. Önceden plan varsa saatler doğrudan değişir.","and"]]);
  add("tvayar",[["TV’yi yalnızca geçici olarak açma","Ebeveyn kurtarma’da 15, 30 veya 60 dakika seçin. Bir sonraki kilit saatine kadar açma seçeneği de vardır. Bu işlemler için otomatik kilidi tamamen kapatmanız gerekmez.","and"]]);
  add("tvayar",[["TV’de otomatik kilidi yeniden açma","Ebeveyn kurtarma ekranında Otomatik kilit bölümüne inin. Otomatik kilidi yeniden etkinleştiren düğmeyi seçin. Saatleri kontrol edip Kurtarmayı kapat ile çıkın.","and"]]);
})();
