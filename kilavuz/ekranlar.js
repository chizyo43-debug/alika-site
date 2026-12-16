// Koordinatlar özgün dosyanın piksel cinsinden sol, üst, genişlik ve yüksekliğidir.
// Aynı ekran birden fazla konuda kullanılır. Adım numaraları platform süzgecinden öncedir.
const pictureGuide = (() => {
  const sources = {};
  const maps = {win:{}, and:{}};
  const source = (key, file, width, height, area, title) =>
    sources[key] = {file,width,height,area,title};
  const asset = key => '../screens/platform/'+key+'.webp';
  const web = (key,title,area=[0,0,1192,900]) => source(key,asset(key),1600,900,area,title);
  const mobile = (key,title,file,area=[0,0,1080,2300]) =>
    source(key,file ? 'ekranlar/'+file+'.png' : asset(key),1080,2400,area,title);
  function frame(key,title,area) {
    const crop = area || (key.startsWith('wk-') ? [56,0,1808,966] :
      key.startsWith('w-') ? [264,0,924,1080] :
      key.startsWith('a-') ? [94,65,452,935] : [1276,81,448,922]);
    source(key,'ekranlar/'+key+'.png',1920,1080,crop,title);
  }
  function guide(os,topics,id,title,rows,entry=false) {
    for(const spec of topics.split(' ')) {
      const [topic,steps=''] = spec.split(':');
      const list = maps[os][topic] ||= [];
      list.push({id,title,entry,steps:steps.split(',').filter(Boolean).map(Number),
        points:rows.map(([x,y,w,h,label,action])=>({x,y,w,h,label,action}))});
    }
  }
  const W=(...args)=>guide('win',...args);
  const A=(...args)=>guide('and',...args);

  // Varsayılan Windows paneli. Düğme sınırları 768 piksel genişlikteki
  // uygulama kartından alınır. Yerel baskı çıktısı iki kat çözünürlüktedir.
  function desktop(topic,title,height,rows,top=0,bottom=height) {
    const key='masaustu-'+topic;
    const isAverage=topic==='ortalama';
    const file=isAverage?'yanlis':topic;
    source(key,'ekranlar/masaustu-'+file+'.png',1536,height*2,[0,top*2,1536,(bottom-top)*2],title);
    W(isAverage?'yanlis:4,6':topic==='gonder'?'gonder mesaj:3':topic,key,title,
      rows.map(([x,y,w,h,label,action])=>[x*2,y*2,w*2,h*2,label,action]));
  }
  desktop('odak','Odak Modu · Süre ve ödül',542,[
    [675,37,56,48,'Odak Modu','Sağdaki anahtarı açın. Çocuğunuz oturumu kendisi başlatır.'],
    [523,128,208,48,'Ödül için en kısa süre','Eksi ve artıyla ödül kazanmak için gereken en kısa süreyi belirleyin.'],
    [523,248,208,48,'Günlük tavan','Bir günde odaktan kazanılabilecek toplam süreyi ayarlayın.'],
    [523,188,208,48,'Ödül oranı','1× seçildiğinde ekrandan uzak geçen her dakika bir dakika kazandırır.'],
    [523,308,208,48,'İki oturum arası bekleme','Yeni oturumdan önce geçmesi gereken süreyi seçin.'],
    [667,470,89,48,'Kaydet','Çalışma planının sonundaki Kaydet düğmesine basın.']
  ]);
  desktop('mesaj','Aile sohbeti · Cihaz işlemleri',387,[
    [49,140,170,48,'Ekranı şimdi kilitle','Önce doğru cihazın sohbetinde olduğunuzu kontrol edin. Bu düğme hemen kilit komutu gönderir.'],
    [49,260,149,48,'Ekranı geçici aç','Üstte açık kalma süresini ayarlayın. Ardından bu düğmeye basın.'],
    [206,260,170,48,'Gece kilidini esnet','Önce üstteki süreyi belirleyin. Gece kuralına geçici izin vermek için buraya basın.'],
    [406,37,154,48,'Eşleşmeyi kaldır','Bu işlem cihazı aileden ayırır. Yalnız sohbeti silmek istiyorsanız Temizle’yi kullanın.'],
    [152,37,143,48,'Cihaz işlemleri','Sohbeti seçin. Kilit ve süre düğmeleri görünmüyorsa bu düğmeyle açın.'],
    [511,200,208,48,'Açık kalma süresi','Eksi ve artıyla izin süresini belirleyin. Sonra alttaki iki komuttan uygun olanını seçin.'],
    [37,37,107,48,'Sessize al','Bu konuşmanın bildirimlerini sessize alın. Aynı düğmeden sesi geri açabilirsiniz.'],
    [303,37,95,48,'Temizle','Yalnız bu bilgisayardaki konuşmayı temizler. Cihazın aile bağlantısı sürer.']
  ]);
  desktop('gonder','Cihazlara işlem gönder · Hedef ve işlem',574,[
    [37,208,226,60,'Hedef cihaz','Önce listeden çocuğun cihazını seçin. Alt bölümde o cihazın desteklediği işlemler görünür.'],
    [388,346,168,48,'Ekran süresi gönder','Kazanılmış dakikayı girin. Onaydan önce cihazı ve süreyi kontrol edin.'],
    [37,402,168,48,'Görev gönder','Adı, açıklamayı ve varsa onay ödülünü yazın.'],
    [212,402,168,48,'Soru gönder','Soru metnini, şıkları ve doğru cevabı girin.'],
    [388,402,168,48,'Sınav planla','Hedef cihaz için tarih, saat, süre ve soru sayısını belirleyin.'],
    [564,402,168,48,'Ödev gönder','Göndereceğiniz konu anlatımını kütüphaneden seçin.'],
    [37,458,168,48,'Ödev kilidi','Ödev tamamlanana kadar uygulanacak kuralı açın veya kapatın.'],
    [564,346,168,48,'Son 7 Gün Ekran Süresi','Seçili cihazın haftalık kullanım raporunu getirin.'],
    [212,346,168,48,'Sohbeti aç','Cihazın konuşmasını açın. Kilit komutlarına Cihaz işlemleri’nden ulaşın.'],
    [37,346,168,48,'Adını değiştir','Cihazları ayırt etmek için liste adını değiştirin.']
  ]);
  desktop('ortak','Ortak Ekran · Oyuncular ve oyun',830,[
    [37,301,694,48,'Ekran adı','Telefonlarda görünecek adı yazın.'],
    [523,361,208,48,'En fazla oyuncu','Eksi ve artıyla oyuncu sınırını seçin.'],
    [523,421,208,48,'Hareketsizlik zaman aşımı','İşlem yapılmadığında kaç dakika sonra kapanacağını belirleyin.'],
    [523,481,208,48,'Tur başına soru','Tek turda sorulacak soru sayısını ayarlayın.'],
    [675,541,56,48,'Oyun süresi çocuğun günlük limitinden düşsün','Oyun dakikalarını günlük haktan düşmek için anahtarı açın.'],
    [37,655,168,48,'Oyunlar','Oynayacağınız oyunu seçin. Örnekte yüklü derslerden karma bir tur seçili.'],
    [37,715,89,48,'Kaydet','Adı, oyuncu sayısını, süreyi ve oyun seçimini kaydedin.'],
    [37,188,148,48,'Ortak ekranı aç','Kaydettikten sonra bu düğmeye basın. Oturum açıkken aynı yerde Ortak ekranı kapat görünür.']
  ]);
  desktop('yanlis','Soru sayacı ve yanlış cezası',1033,[
    [675,37,56,48,'Soru başına süre sınırı','Önce sağdaki anahtarı açın. Kapalıyken saniye düğmeleri kullanılamaz.'],
    [523,97,208,48,'Süre (saniye)','Her soru için izin verilen saniyeyi eksi ve artıyla ayarlayın.'],
    [523,275,208,48,'Kaç yanlışta ceza','Kaç yanlışın cezaya yol açacağını belirleyin. Sıfır seçerseniz yanlış cezası uygulanmaz.'],
    [523,335,208,48,'Cezada düşülecek süre','Yanlış eşiğinde düşülecek dakikayı seçin. Ardından aşağı kaydırıp Kaydet’e basın.']
  ],0,456);
  desktop('ortalama','Günlük ortalama · Ödül ve ceza',1033,[
    [675,495,56,48,'Günlük ortalamaya göre ödül','Anahtarı açarak alttaki beş değeri düzenleyin.'],
    [523,623,208,48,'En az kaç soru','Günlük ortalama hesabı için gereken en az soru sayısını belirleyin.'],
    [523,683,208,48,'Başarı eşiği','Ödül için aşılması gereken başarı yüzdesini ayarlayın.'],
    [523,743,208,48,'Ödül','Verilecek dakikayı ayarlayın.'],
    [523,803,208,48,'Ceza eşiği','Bu yüzdenin altında kalındığında ceza uygulanır.'],
    [523,863,208,48,'Ceza','Düşülecek dakikayı seçin.'],
    [667,961,89,48,'Kaydet','Soru ayarlarındaki değişiklikleri kaydedin.']
  ],456);

  // AliKa'nın Windows, Android ve TV arayüzleri örnek verilerle çizildi.
  // Aynı uzun ayar sayfasının farklı bölümleri aynı yerel PNG'yi kullanır.
  const panel = (id,file,width,height,area,title) =>
    source(id,'ekranlar/panel-'+file+'.png',width,height,area,title);
  panel('odak-modu','odak',938,471,[0,8,684,381],'Odak Modu');
  W('odak','odak-modu','Klasik panel · Odak süresi ve ödül',[
    [27,83,125,30,'Odak Modu','Kutuyu işaretleyin. Kaydettikten sonra odak oturumunu çocuk kendi ekranından başlatır.'],
    [227,161,87,35,'Minimum süre','Ödül için çocuğun en az kaç dakika ekrandan uzak kalacağını yazın.'],
    [534,161,87,35,'Günlük tavan','Bir günde odaktan kazanılabilecek toplam dakikayı girin.'],
    [227,203,87,35,'Ödül oranı','Örnekteki 1.0 değeriyle ekran dışında geçen her dakika için bir dakika kazanılır.'],
    [534,203,87,35,'Bekleme süresi','Yeni oturumdan önce geçmesi gereken dakikayı girin.'],
    [27,324,150,35,'Kaydet','Değerleri kontrol edip Kaydet’e basın.']
  ]);
  panel('cihaz-komut','mesaj',488,488,[0,0,488,488],'Cihaz işlemleri');
  W('mesaj','cihaz-komut','Klasik panel · Cihaz işlemleri',[
    [35,125,418,60,'Ekranı şimdi kilitle','Önce üstteki cihaz adını doğrulayın. Örnekte komut Tablet adlı cihaza gider.'],
    [35,197,418,60,'Ekranı geçici aç','Açık kalma süresini dakika olarak girin ve onaylayın.'],
    [35,269,418,60,'Gece kilidini esnet','Gece kısıtlamasına geçici izin vermek için bu düğmeyi kullanın.'],
    [35,357,418,60,'Cihazı aileden kaldır','Yalnız eşleşmeyi kaldırmak istediğinizde seçin. Sohbet geçmişini temizlemek için konuşmadaki Temizle’yi kullanın.'],
    [35,429,418,53,'Kapat','Komut vermeden sohbete dönün.']
  ]);
  panel('ag-islem','gonder',938,1042,[16,155,900,657],'Ağ işlemleri');
  W('gonder mesaj:3','ag-islem','Klasik panel · Ağ işlemleri',[
    [139,226,325,35,'Hedef cihaz','Listeden çocuğun cihazını seçin. Aşağıdaki işlemler seçili cihazın desteklediği özelliklere göre değişir.'],
    [346,573,135,40,'Zaman Yönetimi','Göndermek istediğiniz kazanılmış dakikayı belirtin. Onaylamadan önce hedefi tekrar kontrol edin.'],
    [45,620,82,40,'Görevler','Görev adını, açıklamasını ve varsa ödülünü girin.'],
    [134,620,181,40,'Soru Çöz — Süre Kazan','Soru veya mini sınav göndermek için bu düğmeye basın. Seçenekleri yazıp doğru cevabı işaretleyin.'],
    [322,620,123,40,'Deneme sınavı','Sınavın tarihini, saatini, süresini ve soru sayısını belirleyin.'],
    [45,664,78,40,'Ödevler','Gönderilecek konu anlatımını kütüphaneden seçin.'],
    [130,664,139,40,'Ödev ve görevler','Ödev kilidini açma ve kapatma seçeneklerine buradan ulaşın.'],
    [488,573,176,40,'Son 7 Gün Ekran Süresi','Seçili cihazın haftalık kullanım raporunu isteyin.'],
    [207,572,132,42,'Duyuru gönder','Seçilen cihazın desteklediği mesaj veya duyuru penceresini açın.']
  ]);
  panel('ortak-ayar','ortak',938,652,[14,18,912,497],'Ortak Ekran');
  W('ortak','ortak-ayar','Klasik panel · Ortak ekran',[
    [255,133,250,35,'Ekran adı','Telefonlarda görünecek adı yazın. Örnekte Salon PC kullanılıyor.'],
    [255,178,100,35,'En fazla oyuncu','Katılabilecek oyuncu sayısını listeden seçin.'],
    [255,223,100,35,'Hareketsizlik zaman aşımı','İşlem yapılmazsa oturumun kaç dakika sonra kapanacağını girin.'],
    [255,268,100,35,'Tur başına soru','Bir turda gösterilecek soru sayısını seçin.'],
    [45,313,367,30,'Oyun süresi çocuğun günlük limitinden düşsün','Oyun dakikalarını günlük haktan düşmek için işaretleyin.'],
    [255,353,375,35,'Oyunlar','Oynanacak oyunu listeden seçin.'],
    [45,445,125,35,'Kaydet','Ayarları oturum başlatmadan saklayın.'],
    [45,403,187,35,'Ortak ekranı aç','Oturumu başlatın. Oyuncular telefonlarından bu ekranın adına bağlanabilir.'],
    [242,403,187,35,'Ortak ekranı kapat','Oturum bittiğinde ortak ekranı buradan kapatın.']
  ]);
  panel('yanlis-ayar','yanlis',938,1055,[0,0,672,455],'Soru sınırları');
  W('yanlis','yanlis-ayar','Klasik panel · Sayaç ve yanlış cezası',[
    [27,133,194,30,'Soru başına süre sınırı','Her soru için geri sayım kullanılacaksa kutuyu işaretleyin.'],
    [352,366,100,35,'Süre (saniye)','Sayaç açıkken tek bir soruya ayrılacak saniyeyi yazın.'],
    [352,245,100,35,'Kaç yanlışta ceza','Örnekte her 3 yanlışta ceza uygulanır. Cezayı kaldırmak için 0 girin.'],
    [352,284,100,35,'Cezada düşülecek süre','Yanlış eşiğine gelindiğinde düşülecek dakikayı girin. Örnekte 2 dakika.'],
    [352,167,100,35,'Günlük en fazla kazanç','Soru çözerek bir günde kazanılabilecek dakikayı sınırlayın.'],
    [352,206,100,35,'Günlük en fazla soru','Günlük soru sınırını yazın. Sınırsız olması için 0 girin. Sayfanın sonundan kaydedin.']
  ]);
  panel('ortalama','yanlis',938,1055,[0,450,672,348],'Günlük ortalama');
  W('yanlis:4,6','ortalama','Klasik panel · Günlük ortalama',[
    [27,567,314,30,'Günlük ortalama ödül/cezayı etkinleştir','Gün sonu hesabını açmak için kutuyu işaretleyin.'],
    [352,601,100,35,'En az kaç soru','Bu sayıdan daha az soru çözülürse günlük ortalama kuralı uygulanmaz.'],
    [352,640,100,35,'Başarı eşiği','Ödül için aşılması gereken başarı yüzdesini yazın.'],
    [352,679,100,35,'Ödül','Verilecek dakikayı girin.'],
    [352,718,100,35,'Ceza eşiği','Bu yüzdenin altına düşüldüğünde ceza uygulanır.'],
    [352,757,100,35,'Ceza','Düşülecek dakikayı yazın ve sayfanın sonundan kaydedin.']
  ]);
  panel('profil-sure','takvim',840,5600,[16,20,808,1220],'Profil takvimi');
  A('takvim','profil-sure','Okul, tatil ve sınav günlerini ayarlayın',[
    [680,338,104,64,'Profil takvimini kullan','Profil takvimi satırında Ayrıntıyı aç’a dokunun. Ardından bu anahtarı açın.'],
    [56,483,728,209,'Takvim dışında kullanılacak profil','Özel bir tarih aralığı yokken uygulanacak seçeneği belirleyin. Mevcut haftalık ayar normal programı korur.'],
    [56,762,728,116,'Okul günlük tavanı','Okul günlerinin toplam süresini dakika olarak yazın.'],
    [56,940,728,116,'Tatil günlük tavanı','Tatil günlerinde geçerli olacak dakika sınırını yazın.'],
    [56,1118,728,116,'Sınav günlük tavanı','Sınav haftası için dakika sınırını girin. Aşağı kaydırıp tarihleri ekleyin ve kaydedin.']
  ]);
  panel('tarih-sec','takvim',840,5600,[16,1239,808,833],'Tarih aralıkları');
  A('takvim:4,5','tarih-sec','Dönem ekleyin veya kaldırın',[
    [56,1452,728,184,'Dönem türü','Yeni aralık için Okul, Tatil veya Sınav haftası’nı seçin.'],
    [56,1644,356,188,'Başlangıç','İlk günü yıl-ay-gün biçiminde yazın. Örnek olarak 2027-01-18 girebilirsiniz.'],
    [428,1644,356,188,'Bitiş','Son günü aynı biçimde girin. Örnekteki tatil 2027-01-22’de bitiyor.'],
    [56,1840,728,80,'Tarih aralığı ekle','Yeni aralığı üstteki listeye ekleyin.'],
    [604,1299,180,80,'Kaldır','Silmek istediğiniz tarihlerin yanındaki Kaldır’a dokunun. Bu düğme yalnız mevcut dönemlerde görünür.'],
    [56,1952,728,80,'Kaydet','Listedeki tarihleri kontrol edin. Ekleme veya silme işlemini Kaydet ile tamamlayın.']
  ]);
  panel('misafir-sure','takvim',840,5600,[16,2090,808,620],'Misafir modu');
  A('takvim:3','misafir-sure','Misafir süresini başlatın',[
    [56,2436,728,116,'Misafir süresi','Misafir modu satırındaki ayrıntıları açın. 15 ile 720 dakika arasında bir süre yazın.'],
    [56,2576,728,80,'Misafir modunu başlat','Geçici duraklatmayı başlatın ve ebeveyn PIN’iyle onaylayın.']
  ]);
  panel('soru-yeni','sorular',840,6200,[19,4522,802,806],'Cihazdan ekle');
  A('banka aktar:7 kutuphane:3','soru-yeni','Tek soru veya dosya ekleyin',[
    [428,5086,356,96,'Soru ekle','Tek soru yazmak için dokunun. Sonraki görselde soru formunu inceleyin.'],
    [56,5086,356,96,'Konu anlatımı ekle','Soruyu bağlayabileceğiniz bir anlatım yoksa önce bu düğmeyle ilgili konuyu ekleyin.'],
    [56,4640,728,80,'XLSX ile konu ve soru ekle','Hazırladığınız Excel dosyasını seçip önizlemeyi kontrol edin.'],
    [56,4752,728,80,'İndirilen sınıf ZIP’ini ekle','Sınıf paketini ZIP biçiminde seçin.'],
    [56,4982,728,80,'Dosyadan / toplu veri ekle','Toplu veri ekleme seçeneklerini buradan açın.'],
    [56,5214,728,80,'Diğer yöntemler ve araçlar','CSV, şablon ve toplu kaldırma düğmelerini göstermek için bu satıra dokunun.']
  ]);
  panel('soru-form','ekle',800,2700,[0,0,800,1726],'Soru ekle');
  A('banka:6,11','soru-form','Soru formunu doldurun',[
    [48,246,704,80,'Bağlı konu anlatımını seç','İlgili anlatımı seçin. Liste boşsa Vazgeç’e dokunun, Konu anlatımı ekle ile bir kayıt oluşturup geri dönün.'],
    [48,350,704,136,'Soru','Çocuğun göreceği soru metnini yazın.'],
    [48,588,515,288,'Şık 1 ve Şık 2','İlk iki seçeneği doldurun. Beş şıkka kadar ekleyebilirsiniz. Arada boş şık bırakmayın.'],
    [563,768,189,80,'Doğru yap','Doğru cevabın yanındaki düğmeye dokunun. Görsel ikinci şıkkın düğmesini gösteriyor. Seçilen şıkta ✓ Doğru yazar.'],
    [48,1356,704,188,'Açıklama','İsterseniz yanlış cevap verildiğinde gösterilecek çözümü yazın.'],
    [606,1600,146,80,'Kaydet','Anlatım, soru ve en az iki şık olmadan bu düğme etkinleşmez. Doğru şıkkı kontrol ettikten sonra kaydedin.']
  ]);
  panel('icerik-indir','sorular',840,6200,[16,3744,808,812],'Kütüphane ve içerik');
  A('aktar banka:5 kutuphane:3','icerik-indir','Hazır içerik indirin veya soru bankası hazırlayın',[
    [56,4111,728,80,'AliKa.tr’den doğrulanmış içerik indir','Hazır paketi seçin ve içerik önizlemesini kontrol edin.'],
    [56,4223,728,80,'Yapay zekâ ile içerik hazırla','Konu anlatımı için aracı, dili ve kapsamı seçin.'],
    [56,4335,728,80,'ChatGPT ile soru bankası hazırla','Soru bankası için sınıfı, dersi, konuyu ve soru sayısını seçin.'],
    [56,3924,728,80,'Kütüphaneyi düzenle','Mevcut içeriği klasörler halinde açmak ve düzenlemek için buraya dokunun.']
  ]);
  panel('veri-arac','sorular',840,6200,[16,5191,808,865],'Diğer yöntemler ve araçlar');
  A('aktar:6 kutuphane:4 banka:9','veri-arac','CSV, şablon ve kaldırma düğmeleri',[
    [56,5214,728,80,'Diğer yöntemler ve araçlar','Seçenekler kapalıysa bu düğmeyi kullanarak genişletin.'],
    [56,5326,728,80,'Hızlı CSV soru ekle','Hazır soru CSV’sini buradan seçin.'],
    [56,5556,728,80,'Konu anlatımı + soru CSV dosyalarını seç','Anlatım ve soru dosyalarını birlikte içeri alın.'],
    [56,5660,356,113,'Boş XLSX şablonunu indir','Tablo başlıklarını ve biçimi görmek için boş şablonu indirin.'],
    [428,5660,356,113,'Excel şablonu kaydet','Şablonu kaydedeceğiniz konumu seçin.'],
    [56,5797,356,113,'Ders içeriğini toplu kaldır','Yalnız belirli bir dersi kaldıracaksanız bunu seçin. Etkileri ve kapsamı onaydan önce kontrol edin.'],
    [428,5797,356,113,'Tümünü sil','Tek soru veya tek ders için kullanmayın. Bu düğme tüm soru bankasını temizler.']
  ]);
  panel('arsiv-yonet','kutuphane',840,1760,[16,16,808,1232],'Kütüphane yönetimi');
  A('kutuphane','arsiv-yonet','Kütüphaneyi düzenle ekranında bölüm seçin',[
    [64,64,712,264,'Ders Arşivi','Ders klasörünü açın. Sınıflandırma için ilgili kayda girin. Örnek kütüphanede henüz içerik yok.'],
    [64,352,712,264,'Onay Bekleyenler','İnceleme bekleyen kayıtları burada bulun.'],
    [64,640,712,264,'Diğer İçerikler','Ders arşivinde bulamadığınız içerikleri bu bölümde kontrol edin.'],
    [64,928,712,264,'Araçlar','Klasörleri yeniden oluşturma işlemi için Araçlar’ı açın.']
  ]);
  panel('konu-kapsam','sorular',840,6200,[16,1969,808,808],'Öğrenilen konular ve soru kapsamı');
  A('kutuphane:5','konu-kapsam','Soruları işlenen konularla sınırlayın',[
    [680,2086,104,64,'Yalnız işlenen konulardan soru sor','Sorular bölümündeki bu anahtarı açın. Alt tarafta işlenen konu listesini kontrol edin.'],
    [56,2439,229,64,'Tüm sınıflar','Sınıf filtresini seçin. Kütüphanede içerik yoksa önce bir konu ekleyin.']
  ]);
  panel('hata-raporu','destek',840,7000,[16,2269,808,589],'Hata raporu');
  A('destek','hata-raporu','Yardım sayfasından hata raporu hazırlayın',[
    [56,2588,728,96,'Hata raporu gönder','Yardım sayfasının sonuna kaydırın. Düğmeye dokunun ve sorunu yazın. Paylaşım ekranında alıcıyı ve eki kontrol edip gönderin.']
  ]);
  panel('tv-saat','tv',840,9000,[8,1849,824,1027],'Televizyon erişimi');
  A('tv','tv-saat','Telefondan TV saatlerini belirleyin',[
    [32,2073,776,81,'Kilidin başlama saati','Saate dokunun ve kilidin başlayacağı zamanı seçin. Çizgiler görünüyorsa önce TV bağlantısını ve saat bilgisini kontrol edin.'],
    [32,2258,776,81,'Eve dönüş saati','Hafta içi kilidin sona ereceği saati seçin.'],
    [704,2403,104,64,'Otomatik kilit','Günlük kilit düzenini kullanmak için açın. Otomatik kilidi kaldırmak istiyorsanız kapatın ve değişikliği kaydedin.'],
    [704,2540,104,64,'Hafta içi dönüşe kadar kilitle','Seçtiğiniz iki saat arasında hafta içi kilit uygulanması için açın.'],
    [704,2660,104,64,'Hafta sonu serbest olsun','Hafta sonunda bu saat aralığının uygulanmaması için açın.'],
    [32,2772,776,80,'TV düzenini kaydet','Saatleri kontrol edin. Kaydedip TV’den onay gelmesini bekleyin.']
  ]);
  panel('tv-gecici','tv',840,9000,[8,1141,824,714],'TV komutları');
  A('tv:3,5,7','tv-gecici','TV’yi şimdi açın veya kilitleyin',[
    [208,1165,191,80,'Durum','Seçili TV’nin güncel durumunu alın. Saat ayarını değiştirmek için Televizyon erişimi bölümüne kaydırın.'],
    [32,1437,380,80,'Kilitle','Seçili TV’yi hemen kilitleyin.'],
    [428,1429,380,113,'Sonraki kilit saatine kadar aç','TV’nin bir sonraki kilit saatine kadar açık kalmasını sağlar.'],
    [32,1639,248,80,'15 dk aç','Çeyrek saatlik geçici izin verin.'],
    [296,1639,248,80,'30 dk aç','Yarım saatlik geçici izin verin.'],
    [560,1639,248,80,'60 dk aç','Bir saatlik geçici izin verin.'],
    [32,1759,776,80,'+15 dk','Süreye 15 dakika ekler. Geçici açma için üstteki üç düğmeden birini kullanın.']
  ]);
  panel('tv-pin','tv',840,9000,[8,2865,824,902],'TV ebeveyn PIN’i ve günlük limit');
  A('tv:4','tv-pin','TV PIN’ini veya günlük limiti değiştirin',[
    [32,3053,776,136,'Yeni TV PIN’i','TV için 4–8 rakamlı bir ebeveyn PIN’i girin.'],
    [32,3213,776,136,'Yeni TV PIN’i (tekrar)','Aynı PIN’i yeniden yazın.'],
    [32,3381,776,80,'TV PIN’ini güncelle','Yeni PIN’i eşleşmiş TV’ye gönderin ve işlem sonucunu kontrol edin.'],
    [32,3493,776,136,'Günlük toplam limit','TV için günlük toplam süreyi dakika olarak yazın.'],
    [32,3661,776,80,'Günlük limiti gönder','Süre değişikliğini TV’ye göndermek için bu ayrı düğmeye dokunun.']
  ]);
  panel('tv-kur','tvayar',1920,1360,[14,12,1892,1232],'AliKa TV ayarları');
  A('tvayar','tv-kur','TV’de Ayarlar sekmesini açın',[
    [1176,138,660,80,'Aile ağına telefon ekle','Kumandayla bu düğmeyi seçin. TV’deki kodu ebeveyn telefonuyla tarayın ve iki cihazdaki kodları karşılaştırın.'],
    [68,1078,362,112,'Gerçek TV kilidini etkinleştir','Uydu TV dışını engelle kartındaki düğmeyi seçin. Açılan izin ekranındaki açıklamayı okuyun ve kurulumu tamamlayın.'],
    [542,922,353,268,'TV kullanım ölçümü','Bu kartta Açık yazıyorsa ölçüm izni hazırdır. Kurulum gerekli yazıyorsa karttaki izin düğmesini kullanın.'],
    [1016,1102,362,80,'Ayarı aç','Süre bitiş ekranı kartından gerekli sistem iznini açın.'],
    [1490,1077,362,113,'Zamanlama iznini aç','Dakik zaman kilidi için TV’nin zamanlama iznini kontrol edin.'],
    [1176,254,660,80,'Ebeveyn kurtarma','Telefon kullanılamıyorsa kumandayla bu seçeneği açın. Mevcut TV ebeveyn PIN’iniz gerekir.']
  ]);
  web('windows-panel-bugun','Bugün');
  web('windows-kurallar','Kurallar');
  web('windows-gorevler','Görevler');
  web('windows-guvenli-mod','Güvenlik');
  web('windows-soru-coz','Çocuğun soru ekranı',[220,0,1300,872]);
  frame('w-13','Kurallar',[277,526,903,519]);
  frame('w-20','Takvim ve misafir',[270,125,920,855]);
  frame('w-28','Uygulama ve internet',[270,127,920,890]);
  frame('w-43','Çalışma planı',[270,125,920,895]);
  frame('w-50','Sorular',[270,113,920,925]);
  frame('w-59','Deneme sınavı',[270,105,920,943]);
  frame('w-66','Ödüller',[270,135,920,882]);
  frame('w-73','Kütüphane',[270,15,920,342]);
  frame('w-82','Öğrenme',[270,8,920,920]);
  frame('w-91','Rapor',[270,8,920,990]);
  frame('w-98','Bildirimler',[270,10,920,344]);
  frame('w-105','Aile sohbeti',[270,10,920,340]);
  frame('w-114','Cihaz ve mesajlar',[270,128,920,912]);
  frame('w-122','Aile ve Profiller',[270,132,920,856]);
  frame('w-130','Ayarlar',[270,121,920,919]);
  frame('w-138','Güvenlik',[270,120,920,936]);
  frame('w-146','Sol menü',[0,607,256,468]);
  frame('wk-19','Kurulum · Ebeveyn PIN’i');
  frame('wk-46','Kurulum · Ekran süresi');
  frame('wk-54','Kurulum · Sorular');
  frame('wk-61','Kurulum · Uygulama ve internet');
  frame('wk-69','Kurulum · Koruma');
  frame('wk-76','Kurulum · Diğer cihazları bağla');

  W('gunluk:1,2,3,8,9','windows-kurallar','Günlük sınırı değiştirin',[
    [18,132,212,48,'Kurallar','Aile panelinin solundan Kurallar’ı açın.'],
    [935,298,210,48,'Her gün verilen süre','Eksi ile süreyi azaltın, artı ile artırın. Ortadaki değer günlük başlangıç hakkıdır.'],
    [935,358,210,48,'Bir günde en fazla','Ödül ve havuz dahil üst sınırı bu satırdaki artı ve eksi ile ayarlayın.'],
    [1083,463,61,40,'Haftalık tablo','Günler farklı olacaksa sağdaki anahtarı açın. Günleri düzenledikten sonra sayfanın aşağısındaki Kaydet’e basın.']
  ]);
  W('uyku','windows-kurallar','Uyku saatlerini ayarlayın',[
    [1083,578,61,40,'Uyku saati','Sağdaki anahtarı açın. Yeşil görünüyorsa zaten açık.'],
    [312,659,144,51,'Başlangıç','Sol saat kutusundan akşam kilidinin başlayacağı saati seçin.'],
    [484,659,148,51,'Bitiş','Sağdaki kutudan sabah kilidin kalkacağı saati seçin.'],
    [935,750,210,51,'PIN ile geçici açma','Ebeveyn PIN’iyle açıldığında kaç dakika serbest kalacağını belirleyin. Sonra aşağı kaydırıp kaydedin.']
  ]);
  W('bugun','windows-panel-bugun','Bugünkü hakkı okuyun',[
    [303,137,231,84,'Kullanılan süre','Bugün harcanan süre burada görünür.'],
    [1017,136,137,82,'Kalan süre','Çocuğun bugün kullanabileceği dakikaya bakın.'],
    [304,435,205,105,'Soru ödülü','Soruyla kazanılan dakikayı ve doğru sayısını birlikte okuyun.'],
    [747,435,214,105,'Doğru cevap oranı','Doğru sayısını toplam soru sayısıyla karşılaştırın.'],
    [973,435,186,109,'En çok açılanlar','Bugün en çok kullanılan uygulamalar bu kartta sıralanır.'],
    [308,238,630,43,'Bugünkü hak','Günlük planı, soruyla kazanılan süreyi ve üst sınırı bu satırda karşılaştırın.']
  ]);
  W('havuz','windows-panel-bugun','Biriken süreyi bulun',[
    [18,79,213,49,'Bugün','Sol menüden Bugün’e geçin.'],
    [521,430,210,120,'Süre havuzu','Bu karttaki birikimi okuyun. Havuzu açmak veya kapatmak için Kurallar sayfasında aşağı kaydırın.']
  ]);
  W('hediye','w-66','Süre hediye edin',[
    [308,265,117,30,'Ek süre nereye','Bu başlığın altında toplam süre, uygulama veya site hedefini seçin. Örnek ekranda hedef listesi boş.'],
    [310,407,765,57,'Eklenecek dakika','Hediye edeceğiniz dakika sayısını yazın.'],
    [1082,408,65,56,'Ver','Seçimi kontrol edip bir kez Ver’e basın.'],
    [307,548,185,40,'Bugünkü ek süreler','Ver’e bastıktan sonra eklenen süreyi bu başlığın altında kontrol edin.'],
    [310,603,89,54,'Sıfırla','Yalnız bugünkü ek süreleri kaldırmak istiyorsanız bu düğmeye basın.']
  ]);
  W('hediye:4,5 bugun:2,5','windows-panel-bugun','Bugün ekranından hızlı işlem',[
    [397,327,84,53,'+15 dk','Bugünlük 15 dakika vermek için bu düğmeye bir kez basın.'],
    [312,675,146,52,'Görevlere git','Onay bekleyen işleri açmak için bu düğmeye basın.']
  ]);
  W('oyun','w-28','Uygulama sınırı veya engeli',[
    [310,271,151,55,'Uygulama ekle','Süre vermek için bu düğmeyi kullanın. Açılan listeden uygulamayı seçin.'],
    [310,488,176,54,'Uygulama engelle','Hiç açılmasını istemediğiniz uygulama için bu ayrı düğmeyi kullanın.'],
    [1083,569,62,40,'Yeni uygulamalar','Yeni kurulumlar için onay istemek istiyorsanız bu anahtarı açıp değişiklikleri kaydedin.']
  ]);
  W('web','w-28','Site sınırı ve web filtresi',[
    [311,789,725,56,'Site adresi','Süre sınırı için alan adını bu kutuya yazın.'],
    [1037,790,108,53,'Site ekle','Siteyi listeye ekleyin ve süreyi düzenleyin.'],
    [1083,910,62,43,'Web filtresi','Filtreyi buradan açın. Engelli site ve güvenli arama seçenekleri için aşağı kaydırın.']
  ]);
  W('takvim','w-20','Döneme özel süre planlayın',[
    [1083,177,62,42,'Profil takvimi','Anahtarı açın.'],
    [935,410,210,168,'Dönem limitleri','Okul, tatil ve sınav haftasının sürelerini ayrı ayrı düzenleyin.'],
    [311,637,690,66,'Takvim dışında','Özel bir dönem yokken kullanılacak süreyi seçin.'],
    [311,848,668,91,'Tarih aralığı','Dönemi seçin. Başlangıç ve bitiş günlerini girin.'],
    [980,882,165,55,'Tarih aralığı ekle','Aralığı listeye ekleyip kaydedin. Misafir modu için bu bölümün altına ilerleyin.']
  ]);
  W('gorev cocuktan:1,2','windows-gorevler','Görev oluşturun',[
    [20,287,214,51,'Görevler','Sol menüden Görevler’i seçin.'],
    [310,742,834,57,'Görev adı','Yeni görev başlığının altındaki boş kutuya görev adını yazın.'],
    [310,845,838,52,'Görev türü','Genel görev, kitap bitirme veya ekran dışı görev seçeneklerinden birini seçin. Ödül ve ekleme düğmesi için aşağı kaydırın.']
  ]);
  W('gorev:8,9 cocuktan','windows-gorevler','Görevi değerlendirin',[
    [304,510,490,70,'Onay bekleyen kayıt','Durumunda ebeveyn onayı bekliyor yazan görevi bulun.'],
    [886,520,95,54,'Onayla','İş tamamlandıysa ilgili satırda Onayla’yı seçin.'],
    [985,520,95,54,'Reddet','Görev tamamlanmamışsa Onayla yerine Reddet’i kullanın.']
  ]);
  W('ders','w-43','Haftalık planı düzenleyin',[
    [1083,177,62,42,'Çalışma Planı','Bölümün sağındaki anahtarı açın.'],
    [310,392,124,57,'Ders ekle','Haftalık soru hedefi için bir ders ekleyin.'],
    [310,588,194,57,'Takvim dilimi ekle','Dersin gün ve saat aralığını seçmek için bu düğmeyi kullanın.'],
    [931,800,214,53,'Zayıf konu eşiği','Tekrar gerektiren konular için doğru cevap yüzdesini ayarlayıp kaydedin.'],
    [309,939,196,54,'Zayıf konu seti yazdır','Tekrar edilecek sorular için çalışma kâğıdını buradan hazırlayın.']
  ]);
  W('odul','w-13','Soru ödülünü belirleyin',[
    [929,903,216,54,'Bir dakika için doğru sayısı','Kurallar’daki Soru çöz, süre kazan bölümünde bir dakika için gereken doğru sayısını seçin.'],
    [929,963,216,55,'Günlük kazanç','Bir günde soruyla kazanılabilecek dakika sınırını seçin ve kaydedin.']
  ]);
  W('banka aktar','w-50','Soru bankasını açın',[
    [311,518,125,54,'Soru ekle','Tek soru yazacaksanız ilk düğmeyi seçin.'],
    [440,518,123,54,'Toplu ekle','Birden çok soruyu yapıştırmak veya dosyadan almak için ikinci düğmeyi seçin.'],
    [566,518,184,54,'Excel şablonu kaydet','Boş tabloyu buradan alın. Sağındaki Tümünü sil düğmesi bankayı temizler.'],
    [310,846,256,54,'Çözülenleri sıfırla','Aynı soruları yeniden sordurmak için bu düğmeyi kullanın.']
  ]);
  W('sinav oturum','w-59','Deneme sınavını planlayın',[
    [1084,409,61,43,'Deneme sınavını etkinleştir','Anahtarı açın.'],
    [935,462,209,111,'Süre ve soru sayısı','İlk satırdan dakika, ikinci satırdan soru sayısı seçin.'],
    [312,781,708,58,'Tarih ve saat','Planlı sınav için ileri bir tarih ve saat girin.'],
    [1026,780,119,60,'Sınav ekle','Bu düğmeyle takvime ekleyip kaydedin.'],
    [310,254,134,54,'Sınavı başlat','Yalnız hemen başlatmak istediğinizde kullanın.']
  ]);
  W('sinav:4,8 oturum:3','w-59','LGS ayarlarına giriş',[
    [303,890,245,59,'LGS denemesi','Programlanmış sınavlardan aşağı kaydırın. LGS formu ve kapsamı bu başlık altında açılır.']
  ],true);
  W('kutuphane aktar:1,2,3 yedek:4','w-73','Kütüphane sekmeleri',[
    [289,125,114,55,'Ders Arşivi','Eklenen içeriği dersine göre bulun.'],
    [407,125,161,55,'Onay Bekleyenler','Çocuğa açmadan önce paketi burada inceleyin.'],
    [572,125,109,55,'İçerik Ekle','Dosyayı veya paketi eklemek için bu sekmeyi seçin.'],
    [686,125,133,55,'Soru Bankam','Kendi sorularınızı buradan açın.'],
    [822,125,136,55,'Diğer İçerikler','Kitap ve diğer kaynaklara geçin.'],
    [962,125,99,55,'Araçlar','Kütüphane yedeği ve sorunlu dosyalar için bu sekmeye geçin.']
  ]);
  W('kutuphane:5','w-50','İşlenen konuları bulun',[
    [302,135,409,54,'Öğrenilen konular ve soru kapsamı','Sorular sayfasının bu bölümünde sınıf ve kapsam seçimini yapın.'],
    [305,338,274,53,'Kütüphanedeki konular','Kapsamda olmasını istediğiniz konuları bu başlığın altında işaretleyin.']
  ]);
  W('rapor','w-91','Raporu okuyun',[
    [285,109,252,54,'Rapor dönemi','Son 7 gün veya Son 30 gün’ü seçin.'],
    [305,476,370,54,'Saatlik kullanım','Günün hangi saatinde kullanım arttığını buradan inceleyin.'],
    [760,824,133,55,'Tümünü gör','Son olayların tamamına ulaşın.']
  ]);
  W('rapor:7,11 calisma','w-82','Öğrenme verileri',[
    [286,109,247,53,'Dönem seçimi','Öğrenme sayfasında 7 veya 30 günlük dönemi seçin.'],
    [303,494,843,60,'Konu karşılaştırması','Tekrar gereken konular ile güçlü konuları yan yana inceleyin.'],
    [303,603,352,55,'Çalışma önceliği','Öncelikli konular burada görünür.']
  ]);
  W('bildirim','w-98','Olayları güncelleyin',[
    [310,166,107,58,'Yenile','Bildirimler sayfasında son olayları getirin. Kayıt yoksa liste boş kalır.']
  ]);
  W('mesaj','w-105','Sohbeti başlatma',[
    [300,152,282,113,'Sohbetler','Eşleşmiş cihazı soldaki listede seçin. Görselde henüz bir sohbet seçilmemiş.'],
    [611,149,406,105,'Konuşma alanı','Hedefi seçince konuşma ve cihaz işlemleri bu tarafta açılır.']
  ],true);
  W('destek bildirim:2,3','w-114','Sağlık, geri bildirim ve rapor',[
    [1055,165,93,56,'Yenile','Cihaz Sağlığı’nın son durumunu alın.'],
    [309,570,385,57,'Geri bildirimler','Önce çocuğun mesajlarını inceleyin. Okundu işaretleme ve temizleme ayrı işlemlerdir.'],
    [311,846,835,101,'Ne oldu?','Kısa bir açıklama girin. PIN veya özel bilgi yazmayın.'],
    [310,953,175,59,'Raporu hazırla','Teknik kayıt dosyasını oluşturun ve paylaşmadan önce kontrol edin.']
  ]);
  W('profil','w-122','Aile profillerini yönetin',[
    [942,205,108,58,'Düzenle','Mevcut çocuk profilini değiştirmek için adının sağındaki Düzenle’yi seçin.'],
    [308,404,840,273,'Yeni çocuk bilgileri','Adı, yaşı ve ergen kilidi seçimini girin.'],
    [311,680,138,56,'Çocuk Ekle','Yeni profili listeye ekleyin.'],
    [1012,862,136,57,'PIN Değiştir','Bir ebeveynin PIN’ini değiştirmek için kendi satırındaki düğmeyi seçin.'],
    [1055,207,93,55,'Arşivle','Profili etkin listeden çıkarmak için doğru çocuğun satırındaki Arşivle’yi kullanın. Kalıcı silme ayrı işlemdir.'],
    [309,825,201,101,'Ebeveynler','Ebeveynler listesinin hemen altındaki Ebeveyn Ekle formuna kaydırın. Adı ve rolü seçin, PIN alanlarını doldurun.']
  ]);
  W('gorunum profil:3,10','w-130','Dil, görünüm ve sayaç',[
    [310,372,205,56,'Türkçe','Dil bölümünden Türkçe’yi seçin. Dil seçimi hemen uygulanır.'],
    [310,544,332,55,'Görünüm','Açık veya Koyu düğmesine basarak temayı seçin.'],
    [1084,658,61,44,'Kalan süre sayacı','Sayacı göstermek için satırın sağındaki anahtarı kullanın.'],
    [309,885,836,115,'Yaş grubu','Yaşa göre otomatiği veya uygun yaş grubunu seçip kaydedin.']
  ]);
  W('pin yedek','w-138','PIN ve kurtarma kodu',[
    [310,214,837,85,'Mevcut PIN','Önce geçerli ebeveyn PIN’ini girin.'],
    [310,307,837,187,'Yeni PIN','Aynı yeni PIN’i iki kutuya da girin.'],
    [310,501,138,55,'PIN’i değiştir','İki girişi kontrol ettikten sonra onaylayın.'],
    [310,839,207,54,'Kurtarma kodu oluştur','Kurtarma kodu bölümünde PIN’i tekrar girip bu düğmeyi kullanın.'],
    [302,973,303,56,'Şifreli aile yedeği','Yedekleme ve geri yükleme alanları bu başlığın devamındadır.']
  ]);
  W('koruma','windows-guvenli-mod','Koruma durumunu denetleyin',[
    [308,56,842,52,'Otomatik Başlatma','Windows açıldığında korumanın nasıl başladığını başlığın altındaki durum satırından okuyun.'],
    [308,301,842,52,'Koruma Motoru','Koruma hizmetinin durumunu buradan okuyun.'],
    [308,478,837,245,'Güvenli Mod','Etkin korumaları ve her satırın sağındaki durumu kontrol edin.'],
    [310,763,162,55,'Yönetici olarak aç','Hesap değişikliği gerekiyorsa bu düğmeyi seçin. Windows yönetici onayı istenir.']
  ]);
  W('esle gonder ortak kumanda bugun:6 kurulum:7','w-146','Sol menünün altını bulun',[
    [14,792,226,43,'Güvenlik','PIN ve yedek seçenekleri için bu sayfaya geçin.'],
    [11,849,227,51,'Cihaz ekle','Eşleştirme ve ortak ekran işlemleri için buradan başlayın.'],
    [11,902,227,49,'Kurulum sihirbazı','Eksik bir kurulum adımını yeniden açın.'],
    [11,953,227,51,'Gelişmiş','Tüm bölüm kısayollarını açın.'],
    [11,1006,227,48,'Paneli kilitle','İşiniz bittiğinde ebeveyn panelini yeniden kilitleyin.']
  ],true);
  W('kurulum','wk-19','İlk kurulum · PIN',[
    [119,466,1684,204,'PIN','Üst kutuya ebeveyn PIN’ini yazın.'],
    [119,710,1684,212,'Tekrar','Aynı PIN’i alt kutuya da yazın.']
  ]);
  W('kurulum:3,8 gunluk:7','wk-46','İlk kurulum · Günlük plan',[
    [1248,240,552,157,'Günlük süre','Eksi ve artı ile başlangıç süresini ayarlayın.'],
    [1248,396,552,156,'Üst sınır','Ödüller dahil ulaşılacak üst sınırı seçin.'],
    [136,710,864,198,'Uyku saatleri','Başlangıç ve bitiş saatlerini ayrı ayrı girin.']
  ]);
  W('odul:1,2','wk-54','İlk kurulum · Ödül',[
    [1248,400,552,152,'Doğru sayısı','Bir dakika kazanmak için gereken doğru sayısını değiştirin.'],
    [1248,554,552,160,'Günlük sınır','Sorudan günde en fazla kaç dakika kazanılacağını seçin.']
  ]);
  W('web:2,4,6 oyun:5','wk-61','İlk kurulum · İnternet',[
    [1633,468,144,86,'Web koruması','Web korumasını sağdaki anahtarla açın veya kapatın.'],
    [1633,660,144,86,'Güvenli arama','Arama sonuçlarını filtrelemek için bu seçeneği açın.'],
    [1633,864,144,84,'Yeni uygulamalar','Yeni uygulamalar için ebeveyn onayı istiyorsanız bu anahtarı açın.']
  ]);
  W('kurulum:4 koruma:2','wk-69','Kurulumda korumayı kontrol edin',[
    [125,513,1673,117,'Koruma servisi','Satırın sağındaki durumu okuyun.'],
    [1633,701,144,88,'Güvenli Mod','Kurulumdaki bu seçenek için ebeveyn hesabı açıklamasını inceleyin.']
  ]);
  W('esle:1,2,6','wk-76','Telefonu bilgisayara bağlayın',[
    [133,592,385,132,'Telefonu bağla','İki cihazı aynı ağa alın. Bu düğmeye bastıktan sonra telefonda Cihaz Ekle’yi açın.']
  ]);
  W('cocuk calisma:3,4,9','windows-soru-coz','Çocuğun soru ekranı',[
    [276,31,545,118,'Kazanma kuralı','Bir dakika için gereken doğru sayısını soru ekranının üstünde okuyun.'],
    [1165,32,325,111,'Günlük ödül','Bugün kazanılan süreyi ve bir sonraki dakikaya ilerlemeyi kontrol edin.'],
    [252,573,1120,220,'Cevap seçenekleri','Soruyu okuyun ve seçtiğiniz şıkkın üzerine basın.']
  ]);

  mobile('android-panel','Ebeveyn paneli');
  mobile('android-kurallar','Kurallar özeti');
  mobile('android-cocuk-ana','Çocuğun ana ekranı');
  mobile('android-odul-kurali','Sorular');
  mobile('android-soru-coz','Soru çözme');
  mobile('yanit','Yanlışın ardından','06_yanlis_cevap',[0,542,1080,1450]);
  mobile('soru','Sınav sorusu','07a_sinav_soru',[0,230,1080,1380]);
  mobile('son','Son soru','07b_sinav_son_soru',[0,230,1080,1270]);
  mobile('sonuc','Sınav sonucu','08_sonuc_karnesi',[0,112,1080,1512]);
  mobile('uygulama','Uygulama Yönetimi','10b_uygulama_yonetimi',[0,240,1080,1620]);
  mobile('limit','Kuralların ayrıntıları','10c_gunluk_limit',[0,250,1080,1860]);
  mobile('karne','Raporlar','11b_haftalik_karne',[0,240,1080,1560]);
  mobile('yas','Ayarlar · Çocuk profili','12b_ayar_yas_ekran_tarzi',[0,241,1080,1760]);
  mobile('vitrin','Odam · Vitrin','15a_vitrin_efekt',[0,244,1080,1760]);
  mobile('izin','İzin sihirbazı','23_kurulum_izin_sihirbazi',[0,125,1080,1990]);
  mobile('hizli','Panel · Hızlı işlemler','25_dis_dunya_gorevleri',[0,245,1080,1765]);
  frame('a-19','Zaman Yönetimi');
  frame('a-54','Sınav Modu');
  frame('a-64','Öğrenme');
  frame('a-80','Cihazlar',[94,65,452,570]);
  frame('a-92','Profil · Ebeveyn araçları',[94,475,452,506]);
  frame('a-100','Paylaşım');
  frame('a-110','Ayarlar · Dil ve erişilebilirlik');
  frame('a-119','Ek özellikler');
  frame('a-128','Yardım');
  frame('ak-22','İlk kurulum · Telefonun rolü',[1276,81,448,565]);
  frame('ak-51','İlk kurulum · Ekran süresi',[1276,81,448,741]);
  frame('ak-58','İlk kurulum · Sorular',[1276,81,448,565]);
  frame('ak-66','İlk kurulum · İnternet',[1276,81,448,636]);
  frame('ak-82','İlk kurulum · Bağlantı',[1276,81,448,474]);
  frame('ev-20','Aile aboneliği',[1276,255,448,580]);
  frame('ev-43','Kısa kodla eşleştirme',[1276,82,448,366]);
  frame('ev-92','Aile cihazları');
  frame('ev-101','Bilgisayar işlemleri',[1276,81,448,931]);
  frame('ev-112','TV seçimi');
  frame('ev-118','Telefon işlemleri');
  frame('ev-128','Görev gönder',[1276,245,448,518]);
  frame('ev-135','Mini quiz',[1276,250,448,553]);
  frame('ev-141','Ödev için anlatım seçme',[1276,245,448,463]);
  frame('ev-153','Sınav planla',[1276,267,448,481]);
  frame('ev-158','Ödev ve görev kapısı',[1276,250,448,466]);
  frame('ev-177','Süre paylaş',[1276,365,448,331]);
  frame('ev-190','Haftalık analiz',[1276,94,448,515]);
  frame('ev-201','TV ve telefon kumandası',[50,165,1830,843]);
  frame('ev-211','Cihazı aileden kaldır',[1276,125,448,530]);
  const quick = {
    time:[62,602,456,244,'Zaman Yönetimi','Paneli Hızlı işlemler’e kadar kaydırın. Zaman Yönetimi’ne dokunun.'],
    exam:[553,602,466,244,'Sınav Modu','Panelde Hızlı işlemler altından Sınav Modu’na dokunun.'],
    app:[61,870,462,235,'Uygulama Yönetimi','Hızlı işlemler’de alt soldaki Uygulama Yönetimi’ni açın.'],
    report:[556,870,461,235,'Raporlar','Haftalık kullanım ve olaylar için Raporlar’a dokunun.']
  };
  const profile = {
    quiz:[111,522,416,69,'Sorular','Profilde Ebeveyn araçları’na kaydırın ve Sorular’a dokunun. Soru bankası bu bölümde.'],
    share:[111,601,416,80,'Paylaşım','Ortak cihazınızın kullanım kuralları için Paylaşım’a dokunun.'],
    extra:[111,687,416,63,'Ek özellikler','İsteğe bağlı bir özelliği açmak veya kapatmak için Ek özellikler’e dokunun.'],
    settings:[111,759,416,65,'Ayarlar','PIN, dil, cihaz rolü ve koruma ayarları için Ayarlar’a dokunun.'],
    help:[111,832,416,68,'Yardım','Uygulama bilgilerine ve hata raporu seçeneklerine buradan ulaşın.']
  };
  const more = {
    focus:[461,293,59,39,'Odak modu','Ek özellikler’de Odak modu anahtarını açın. Süreleri Kurallar’dan ayarlayın.'],
    pool:[461,362,59,39,'Hafta sonu havuzu','Bu anahtarı açın. Sonra Kurallar’da Süre Havuzu bölümüne gidin.'],
    study:[461,425,59,39,'Çalışma planı','Çalışma planını görünür yapmak için anahtarı açın. Ayrıntılar Profil → Sorular’dadır.'],
    gate:[461,491,59,39,'Ödev kapısı','Anahtarı açın. Ardından Ayarlar’da hangi sorumlulukların bekletileceğini seçin.'],
    tasks:[461,560,59,39,'Gerçek hayat görevleri','Bu özelliği açınca panelde Dış dünya görevleri’ni arayın.'],
    exam:[461,625,59,39,'Sınav modu','Kapalıysa sınav seçeneklerini bu anahtarla açın.'],
    agreement:[461,762,59,40,'Aile anlaşması','Aile anlaşmasını görünür yapın. Maddeleri Profil’den ekleyin.'],
    league:[461,831,59,40,'Aile ligi','Ligi açtıktan sonra Profil’den hedefinizi belirleyin.']
  };
  A('kurulum profil:6 paylasim:1','ak-22','Telefonun rolünü seçin',[
    [1300,268,391,47,'Çocuğun telefonu','Cihaz yalnızca çocuğunuza aitse ilk satırı seçin.'],
    [1300,326,391,47,'Ortak kullanılan telefon','Telefonu çocuğa zaman zaman veriyorsanız ikinci satırı seçin.'],
    [1300,384,391,47,'Ebeveynin telefonu','Kendi yönetim telefonunuz için son satırı seçin.'],
    [1585,551,121,55,'Devam et','Seçiminizden sonra Devam et’e dokunun.']
  ]);
  A('kurulum:3,11 gunluk:7 uyku:4','ak-51','İlk kurulumdaki süreler',[
    [1299,294,252,58,'Günlük süre','Eksi ve artı ile başlangıç süresini ayarlayın.'],
    [1299,382,252,56,'Günlük üst sınır','Ödüller dahil günlük tavanı değiştirin.'],
    [1640,449,65,43,'Uyku saati','Anahtarı açın. Altındaki başlangıç ve bitişi kontrol edin.'],
    [1299,507,252,166,'Başlangıç ve bitiş','Saatlerin iki yanındaki düğmelerle uyku aralığını seçin.'],
    [1590,748,114,52,'Devam et','Süreleri kontrol edip sonraki adıma geçin.']
  ]);
  A('kurulum:12 odul:3','ak-58','İlk kurulumdaki ödül',[
    [1299,369,252,56,'Gereken doğru sayısı','Bir dakika için gereken doğru sayısını ayarlayın.'],
    [1299,478,252,57,'Günlük ödül tavanı','Soruyla kazanılabilecek toplam süreyi seçin.'],
    [1585,549,123,54,'Devam et','Özet satırını kontrol edip devam edin.']
  ]);
  A('kurulum:5,9 koruma','izin','İzinleri doğrulayın',[
    [86,518,910,323,'Kullanım erişimi','Satırın sağındaki izin durumuna bakın. Eksikse ilgili sistem ayarından izin verin.'],
    [86,908,910,327,'Üstte gösterme','Kilit ekranının gösterilebilmesi için bu satırı kontrol edin.'],
    [86,1300,910,347,'Bildirim izni','Hatırlatmalar görünmüyorsa bildirimlerin durumuna bakın.'],
    [86,1722,910,358,'Pil optimizasyonu','Arka plan kesintilerinde bu kartın yönlendirmesini izleyin. Görselde izinler verilmiş olabilir.']
  ]);
  A('abonelik','ev-20','Abonelik seçeneklerini bulun',[
    [1379,542,239,53,'Satın almayı geri yükle','Aboneliğiniz varsa aynı mağaza hesabıyla satın almayı geri yükleyin.'],
    [1379,601,239,51,'Aile aboneliğine katıl','Yeni cihazı mevcut aileye eklemek için bu ayrı seçeneği kullanın.']
  ]);
  A('bugun hediye','android-panel','Panelde süreleri okuyun',[
    [50,2104,228,153,'Panel','Alt menüden Panel’e dokunun.'],
    [54,1045,954,265,'Bugünkü kullanım','Kullanılan süreyi ve hedefi bu kartta karşılaştırın.'],
    [54,1361,954,235,'Bonus süre','Verdiğiniz dakikaların toplamını burada kontrol edin. Süre hediye et kartı için panelde aşağı kaydırın.']
  ]);
  A('pin:4,5,7 kurulum:6','android-panel','Kurtarma koduna ulaşın',[
    [48,678,973,237,'Kurulumu tamamlayın','İlk kurulumda atlandıysa eksik adım burada listelenir.'],
    [42,755,995,173,'PIN kurtarma kodu','Tamamla satırına dokunun. Oluşturduğunuz kodu güvenli bir yere kaydedin.']
  ]);
  A('pin koruma:8,12,13,14,16,17 profil:11 gorunum:2,3,4,10','a-92','Profilde Ayarlar’ı bulun',[profile.settings],true);
  A('profil','yas','Yaş ve ekran tarzı',[
    [76,556,920,166,'Yaş','Profil → Ayarlar’da çocuğun yaşını bu alana girin.'],
    [852,872,155,105,'Önerilen modu kullan','Yaşa göre öneri almak için Önerilen modu kullan satırının sağındaki anahtarı açın.'],
    [76,1286,920,185,'Yaş grubu seçimi','Otomatik veya elle seçeceğiniz yaş grubu için bu listeyi açın.'],
    [76,1500,920,191,'Ergen kilidi','Kapalı, açık veya otomatik seçimini bu listeden yapın.']
  ]);
  A('gorunum','a-110','Görünümü ayarlayın',[
    [123,209,127,51,'Dil','Örnekte Türkçe seçili. Dili değiştirmek için istediğiniz dilin yanındaki daireye dokunun.'],
    [461,864,60,40,'Erişilebilirlik','Erişilebilirlik ayarlarını kullan anahtarını açın. Yazı ve renk seçenekleri için aşağı kaydırın.']
  ]);
  A('gunluk uyku:1,6 oyun:1,3 odak:1,2','limit','Kural ayrıntıları',[
    [76,813,924,170,'Dakika','Günlük toplam süre kartına istediğiniz dakikayı yazın. Bu alana 0 yazarsanız süre sınırı kalkar.'],
    [76,1018,924,152,'Kaydet','Yeni günlük toplamı bu düğmeyle kaydedin.'],
    [694,1251,310,136,'Haftalık tavan','Günlere ayrı süre yazmak için bu satırdaki Ayrıntıyı aç’a dokunun.'],
    [694,1484,310,136,'Gece modu','Uyku saatlerini girmek için Gece modu satırını açın.'],
    [694,1716,310,136,'Odak modu','Odak süresi ve ödül ayarları için bu satırı açın.'],
    [694,1948,310,136,'Uygulama süre limitleri','Tek bir uygulamanın günlük süresini değiştirmek için son satırı açın.']
  ]);
  A('gunluk:6,5,10 uyku:2 bugun:8','a-19','Zaman Yönetimi’nden kurallara geçin',[
    [116,157,256,47,'Günlük, haftalık veya aylık','Önce görmek istediğiniz dönemi seçin.'],
    [447,317,86,52,'Düzenle','Uygulama limitlerini değiştirmek için Düzenle’ye dokunun.'],
    [128,758,383,73,'Tüm kural ayrıntıları','Haftalık plan veya uyku ayarları için bu düğmeyle ayrıntılara geçin.']
  ]);
  A('uyku bugun:11','android-kurallar','Gece saatini kontrol edin',[
    [547,2107,245,158,'Kurallar','Alt menüde Kurallar’ı açın.'],
    [187,382,808,163,'Haftalık program ve uyku','Etkin uyku aralığı burada görünür. Saatler için Gece modu ayrıntılarını açın.'],
    [187,575,808,161,'Günlük limit','Bugün geçerli olan süreyi okuyun.']
  ]);
  A('takvim bugun:3','hizli','Zaman ayarlarına giriş',[quick.time],true);
  A('takvim:1,2,3,4,5','a-19','Takvime ulaşın',[
    [128,758,383,73,'Tüm kural ayrıntıları','Bu düğmeye dokunun. Açılan ekranda Profil takvimi veya Misafir modu kartına kadar aşağı kaydırın.']
  ],true);
  A('oyun','uygulama','Uygulama Yönetimi',[
    [68,395,155,122,'İzinli','Kurala takılmadan açılabilen uygulamaları kontrol edin.'],
    [255,395,200,122,'Sınırlı','Süre sınırı olan uygulamalar için bu sekmeyi seçin.'],
    [465,395,207,122,'Engelli','Engellenen uygulamalar için bu sekmeyi seçin.'],
    [66,1668,955,163,'Tüm kural ayrıntıları','Uygulama eklemek veya kuralları değiştirmek için ayrıntılara geçin.']
  ]);
  A('oyun:5,6,8','hizli','Uygulama ayarlarına giriş',[quick.app],true);
  A('web','ak-66','Kurulumdaki web ayarları',[
    [1641,244,62,54,'Web koruması','Web filtresini açın. Gerekli VPN iznini onaylayın.'],
    [1641,324,62,50,'Güvenli arama','Arama sonuçlarını filtrelemek için bu anahtarı kullanın.'],
    [1641,381,62,49,'Yeni uygulamalar','Yeni uygulamalar siz onaylayana kadar kapalı kalsın istiyorsanız bu anahtarı açın.'],
    [1290,436,412,190,'İletişim uygulamaları','Bu bölümde uygun uygulamalar varsa hangilerinin erişilebilir kalacağını belirleyin.']
  ]);
  A('web:2,5,6,7 oyun:5','android-kurallar','Koruma durumuna bakın',[
    [191,767,811,155,'Kurulum izni','Yeni uygulamaların onay gerektirip gerektirmediğine bakın.'],
    [191,957,811,154,'İnternet filtresi','Filtrenin durumunu buradan doğrulayın. Engelli site listesini kural ayrıntılarında düzenleyin.']
  ]);
  A('paylasim','a-100','Ortak telefon kullanımını ayarlayın',[
    [460,328,63,42,'Paylaşım modu','Ortak telefonda bu anahtarı açın.'],
    [113,395,398,86,'Engelli uygulamalar','Bu başlığın altında engellenecek uygulamaları belirleyin.'],
    [113,532,398,102,'Çocuğa açık uygulamalar','Çocuğun kullanabileceği uygulamaları burada seçin.'],
    [119,709,402,73,'Günlük temel süre','İlk kutuya başlangıç hakkını yazın.'],
    [119,813,402,64,'Ödüller dahil tavan','Alt kutuya toplam sınırı yazın. Sonra aşağı kaydırıp kaydedin.']
  ]);
  A('paylasim:1,4,5','a-92','Ortak kullanım ayarlarına giriş',[profile.share],true);
  A('odul','android-odul-kurali','Ödül kuralı',[
    [841,546,177,128,'Soru sistemi','Soru çözerek süre kazanma anahtarını açın.'],
    [77,781,933,157,'Gereken doğru sayısı','Bir dakika için kaç doğru gerektiğini ilk alana yazın.'],
    [77,1028,933,153,'Günlük dakika sınırı','Ödül olarak verilebilecek en fazla dakikayı girin.'],
    [77,1277,933,150,'Günlük soru sınırı','Buraya dakika yerine soru adedini yazın.']
  ]);
  A('yanlis','android-odul-kurali','Yanlışlar ve sayaç',[
    [77,1522,933,152,'Kaç yanlışta ceza','Üst üste yanlış sayısını girin. 0 ile bu kuralı kapatabilirsiniz.'],
    [77,1764,933,159,'Yanlış cezası','Kesilecek dakikayı ayrı kutuya yazın.'],
    [841,1954,177,135,'Soru başına süre sınırı','Sayacı açmak için anahtarı kullanın. Saniye alanı için aşağı kaydırın.']
  ]);
  A('banka aktar kutuphane ders:1,2,3,5,8 odul:7,9 sinav:4,7,8,9','a-92','Soru ve içerik ayarlarına giriş',[profile.quiz],true);
  A('gorev cocuktan:1,2','hizli','Dış dünya görevi verin',[
    [37,1153,969,316,'Dış dünya görevleri','Panelde hızlı işlemlerin altına kaydırın. Bu örnekte temel görev formu görünüyor.'],
    [69,1518,931,170,'Görev adı','Görevi kısa ve anlaşılır şekilde yazın.'],
    [69,1703,931,131,'Çocuğa ata','Varsa ödül seçeneklerini kontrol edin, sonra Çocuğa ata’ya dokunun.']
  ]);
  A('sinav','a-54','Sınav ayarlarını açın',[
    [112,396,413,71,'Deneme sınavı','Önce etkinlik durumunu ve süreyi okuyun.'],
    [115,476,410,61,'Sınav programını yönet','Tarih, süre ve soru sayısını değiştirmek için bu düğmeye dokunun.']
  ]);
  A('sinav:3 oturum:1','hizli','Sınav Modu’na giriş',[quick.exam],true);
  A('odak:1,2','a-54','Odak süresi ayarlarına giriş',[
    [113,534,409,61,'Odak Modu ayarları','Sınav Modu ekranındaki bu düğmeden odak kurallarına ulaşın. Eğitim modu ayrı olarak Profil → Ayarlar’dadır.']
  ],true);
  for(const [topic,point] of Object.entries({odak:more.focus,havuz:more.pool,ders:more.study,gorev:more.tasks,sinav:more.exam})){
    A(topic,'a-119','Ek özelliklerde görünür yapın',[point]);
  }
  A('gorev:4','a-119','Ödev kapısı',[more.gate]);
  A('aile:1,2,5,3,6','a-119','Aile araçlarını açın',[more.agreement,more.league]);
  A('aile destek:2 havuz:4 ders','a-92','Ek özelliklere giriş',[profile.extra],true);
  A('rapor bildirim','karne','Rapor sekmeleri',[
    [25,397,309,155,'Haftalık','Günlük toplamlar ve karne için ilk sekmeyi seçin.'],
    [372,397,356,155,'Web / Video','Geçmişe bakmak için orta sekmeye dokunun.'],
    [751,397,296,155,'Olaylar','Kilidin neden devreye girdiğini araştırmak için son sekmeye geçin.'],
    [60,788,969,685,'Haftalık Karne','Ekran süresini, gece kullanımını ve soru sonucunu bu kartta karşılaştırın.']
  ]);
  A('rapor:7,11','a-64','Öğrenme sonuçları',[
    [119,218,402,44,'Dönem','Son 7 gün veya Son 30 gün ile dönemi değiştirin.'],
    [117,307,418,126,'Soru ve doğru oranı','Çözülen soru sayısıyla doğruluk oranını birlikte okuyun.']
  ]);
  A('rapor:3 bildirim:1','hizli','Raporlara ulaşın',[quick.report],true);
  A('destek','a-92','Yardım’a giriş',[profile.help],true);
  A('destek','a-128','Yardım başlıkları',[
    [112,373,408,114,'Bugün','Kullanımın nerede gösterildiğini okuyun.'],
    [112,520,408,149,'Kurallar','Ayarların nasıl kaydedildiğini kontrol edin. Hata raporu için sayfayı aşağı kaydırın.']
  ],true);

  A('esle mesaj:5,12 bildirim:4','a-80','Cihazlara bağlanın',[
    [117,304,403,76,'Cihaz Ekle','Diğer cihazları bağla bölümünde Cihaz Ekle satırına dokunun.'],
    [106,390,412,68,'Uzaktan Yönetim','Eşleştirmeden sonra hedef adının burada görünmesini bekleyin.'],
    [111,487,310,71,'Manuel adres','Yalnız otomatik keşif çalışmazsa hedefin gösterdiği adres ve portu kullanın. Görseldeki değer örnektir.'],
    [430,487,98,71,'Bağlan','Eşleşmiş cihazı ve adresi kontrol edip Bağlan’a dokunun.']
  ]);
  A('esle:2,7','ev-43','Kamera yerine kısa kod',[
    [1297,207,408,72,'6 haneli kısa kod','Bilgisayarda o anda görünen altı rakamı girin.'],
    [1446,284,108,48,'Onayla','Onayla’ya dokunun, sonra iki ekrandaki doğrulama kodlarını karşılaştırın.']
  ]);
  A('esle:3,8 kurulum:10','ak-82','Aileye katılın veya cihaz ekleyin',[
    [1302,343,394,50,'Aileye Katıl','Aileye katılacak cihazda ilk düğmeyi kullanın.'],
    [1302,400,394,50,'Cihaz Ekle','Ebeveyn cihazında yeni bağlantı için ikinci düğmeyi seçin.']
  ]);
  A('gonder mesaj','ev-92','Önce hedef cihazı seçin',[
    [1300,349,135,48,'Bilgisayar','Bilgisayar adını ve çevrimiçi durumunu kontrol edin. Bu cihazı seç’e dokunun.'],
    [1300,666,135,48,'Televizyon','TV’ye işlem gönderecekseniz o cihazın altındaki düğmeyi kullanın.'],
    [1300,825,135,48,'Telefon','Çocuğun telefonu için telefonun altındaki Bu cihazı seç’e dokunun.']
  ]);
  A('mesaj:2,11,12','ev-101','Bilgisayarı kilitleyin veya açın',[
    [1292,411,416,46,'İşlem hedefi','Kilit komutunu göndermeden önce adın doğru ve cihazın çevrimiçi olduğundan emin olun.'],
    [1290,900,420,46,'Cihazı şimdi kilitle','Hemen kilitlemek istiyorsanız bu satırı seçin.'],
    [1290,963,420,45,'Kilidi geçici aç','Belirli bir süre kullanım izni için alttaki satıra dokunun.']
  ]);
  A('mesaj:1,6,7,8,9 gonder:1','ev-118','Telefonda işlem seçin',[
    [1296,456,409,61,'Mesaj gönder','Sohbeti destekleyen hedefte Mesaj gönder’i seçin.'],
    [1296,521,409,61,'Süre paylaş / aktar','Kazanılmış dakika göndermek için bu satırı açın.'],
    [1296,582,409,60,'Soru veya mini quiz','Soru ve seçenek girişi için bu satıra geçin.'],
    [1296,646,409,57,'Görev gönder','Görev adı ve ödülünü yazacağınız formu açın.']
  ]);
  A('gonder:2 hediye:5','ev-177','Kazanılan dakikayı aktarın',[
    [1294,414,406,82,'Hedef adı','Dakikayı alacak cihazın adını kontrol edin.'],
    [1298,513,298,66,'Dakika','Aktarılacak miktarı yazın. Bu işlem mevcut kazanılmış bakiyeyi kullanır.'],
    [1614,602,88,56,'Gönder','Bir kez gönderin. Sonucu beklerken aynı işlemi tekrar etmeyin.']
  ]);
  A('gonder:3','ev-128','Görev formu',[
    [1299,442,296,62,'Görev','Eşleşmiş cihaza göndereceğiniz görevi yazın.'],
    [1299,518,296,65,'Nasıl yapılacak?','Çocuğun anlayacağı kısa bir açıklama ekleyin.'],
    [1299,593,296,67,'Onay ödülü','Onayladığınızda eklenecek dakikayı girin.'],
    [1612,681,94,56,'Gönder','Hedef cihazı kontrol edip gönderin.']
  ]);
  A('gonder:4','ev-135','Mini quiz gönderin',[
    [1299,400,296,64,'Soru','Soru metnini girin.'],
    [1299,478,296,143,'İki seçenek','Birinci ve ikinci seçeneği ayrı ayrı yazın.'],
    [1299,633,296,67,'Doğru seçenek','Doğru cevaba göre 1 veya 2 girin.'],
    [1613,721,92,55,'Gönder','Soruyu ve seçimi kontrol edip gönderin.']
  ]);
  A('gonder:7','ev-158','Ödev ve görev kapısı',[
    [1312,474,175,40,'Kapıyı etkinleştir','Ana seçeneği etkinleştirin.'],
    [1312,524,238,40,'Bitmemiş ödevler','Serbest zamanı bekletecekse ödevleri işaretleyin.'],
    [1312,574,248,40,'Bitmemiş görevler','Dış dünya görevleri için ikinci seçimi yapın.'],
    [1613,641,92,55,'Gönder','Bu ayarı seçtiğiniz cihaza gönderin.']
  ]);
  A('gonder','ev-141','Ödev seçilemiyorsa',[
    [1290,473,411,150,'Eksik içerik uyarısı','Bu örnekte uygun konu anlatımı bulunmuyor. Kütüphaneye onaylı ve en az 10 bağlı sorusu olan bir anlatım ekleyin.'],
    [1633,630,68,49,'Geri','Seçim ekranından çıkıp içeriği tamamladıktan sonra yeniden deneyin.']
  ]);
  A('gonder:6','ev-153','Hedef cihazda sınav planlayın',[
    [1299,437,296,66,'Tarih ve saat','Gelecekte bir tarih yazın. Tarihle saatin arasına T koyun.'],
    [1299,514,296,67,'Süre','Dakikayı girin.'],
    [1299,591,296,67,'Soru sayısı','Kaç soru sorulacağını yazın.'],
    [1613,676,93,56,'Gönder','Hedefi son kez doğrulayın, sonra gönderin.']
  ]);
  A('gonder:9 rapor:10','ev-190','Haftalık analiz',[
    [1292,266,413,126,'Günler','Günlerin sürelerini karşılaştırın.'],
    [1290,396,417,151,'Hedef ve güncellik','Adı, görev sayısını ve son eşitleme bilgisini kontrol edin. Çevrimdışı cihazın verisi eksik olabilir.']
  ]);
  A('mesaj:5','ev-211','Cihazı aileden ayırma',[
    [1314,503,371,45,'Cihaz adı','Uyarıdaki adın aileden çıkarmak istediğiniz cihaza ait olduğunu doğrulayın.'],
    [1431,558,79,61,'Geri','Yanlış cihazsa Geri ile işlemi iptal edin.'],
    [1515,558,196,61,'Cihazı aileden kaldır','Yalnız bağlantıyı sonlandırmak istiyorsanız bu işlemi onaylayın.']
  ]);
  A('tv tvayar','ev-112','TV’yi telefondan seçin',[
    [1293,266,413,72,'Televizyonun adı','TV kaydının adını ve bağlantı durumunu kontrol edin. Bu örnekte cihaz çevrimdışı.'],
    [1300,349,135,48,'Bu cihazı seç','TV’ye ait düğmeye dokunun. Saat ayarları için bağlı cihazın Televizyon erişimi bölümüne geçin.']
  ],true);
  A('cocuk calisma','android-cocuk-ana','Çocuğun ana ekranı',[
    [65,693,939,445,'Kalan süre','Çocuk kalan süreyi, kullandığı ve kazandığı dakikayı bu karttan izler.'],
    [90,1551,904,140,'Kütüphanemi aç','Konu anlatımı veya kitaplar için ilk düğmeye dokunun.'],
    [90,1705,904,139,'Okulda işlediklerim','İşlenen konuları seçmek için bu düğmeye dokunun.'],
    [117,2066,846,121,'Soru çöz, süre kazan','Ödüllü soru ekranını açmak için bu düğmeye dokunun.']
  ]);
  A('cocuk:2 calisma:8','android-soru-coz','Soruyu cevaplama',[
    [230,135,794,201,'Ödül kuralı','Bu örnekte bir doğru cevap bir dakika kazandırıyor. Değer aile ayarına göre değişir.'],
    [220,337,814,243,'Bugünkü kazanç','Kazanılan süre ve bir sonraki dakika göstergesi burada.'],
    [77,1554,945,714,'Cevabı seç','Soruya ait seçeneklerden birine dokunun.']
  ]);
  A('calisma:10 yanlis:3','yanit','Yanlış cevabı inceleyin',[
    [72,1070,941,300,'Yanıtı karşılaştır','Senin cevabın ve Doğru cevap işaretlerine bakın.'],
    [256,1677,562,157,'Çözüm kâğıdını aç','Elle not almak için bu düğmeye dokunun.']
  ]);
  A('cocuktan:5,7','vitrin','Odam · Vitrin',[
    [542,298,498,139,'Vitrin','Parçaları incelemek için Vitrin’e geçin.'],
    [42,449,997,136,'Rozetlerim','Kazanılan rozetleri görmek için bu seçeneği kullanın.'],
    [75,1169,426,141,'Satın al','Ayı için ALTIN bedelini kontrol edin. Satın almak için kartın altındaki düğmeye dokunun.']
  ]);
  A('oturum','soru','Bir sorudan diğerine geçin',[
    [67,756,955,605,'Seçenekler','Doğru olduğunu düşündüğünüz seçeneğe dokunun.'],
    [61,1391,298,166,'Boş bırak','Yanıtlamayacaksanız soldaki düğmeyi kullanın.'],
    [657,1391,365,166,'Sonraki soru','Yanıtladıktan sonra sağdaki düğmeyle ilerleyin.']
  ]);
  A('oturum:3','son','Son soruyu bitirin',[
    [671,1294,367,151,'Sınavı bitir','Yanıtları kontrol ettikten sonra son sorudaki bu düğmeyle sınavı bitirin.']
  ]);
  A('oturum:4','sonuc','Sonuç kartı',[
    [26,210,849,153,'Doğru oranı','İlk satırdaki doğru sayısını ve yüzdeyi okuyun.'],
    [29,1228,1011,195,'Açıklamalar','Konu anlatımı veya açıklama olup olmadığına bakın.'],
    [41,1452,998,143,'Kapat','Sonucu inceledikten sonra kartı kapatın.']
  ]);
  for(const system of ['win','and']){
    guide(system,'kumanda','ev-201','TV ve telefon kumandası',[
      [71,194,946,319,'TV’de soruyu okuyun','Ortak ekranda soruyu ve tur bilgisini okuyun.'],
      [1509,507,362,271,'Telefondan cevaplayın','Telefon kumandasında cevabınızı seçin. Bu örnek Işık Hızı Rallisi’nden.']
    ]);
  }
  W('yanlis odul:3,4,7','windows-kurallar','Yanlış ve süre ayarlarına giriş',[
    [18,392,215,51,'Sorular','Sol menüde Sorular’ı seçin. Açılan sayfada Soru ayarları bölümünü bulun.']
  ],true);
  A('odak:3,4,6','a-92','Eğitim modu için Ayarlar’ı açın',[
    [111,759,416,65,'Ayarlar','Profil → Ayarlar’a girin. Eğitim modu satırına kadar aşağı kaydırın.']
  ],true);
  A('cocuktan:3,4','android-cocuk-ana','Çocuğun çalışma alanı',[
    [75,1290,940,255,'Bugünkü çalışmalarım','Atanmış bir ödev olduğunda çocuğun çalışmaları bu bölümde görünür.']
  ],true);
  source('android-arkadas-oner','ekranlar/android-arkadas-oner.png',1236,2550,[0,0,1236,1190],'Ek özellikler · Aile');
  A('aile:4','android-arkadas-oner','Arkadaş ailesine öner seçeneğini açın',[
    [987,954,174,114,'Arkadaş ailesine öner','Ek özellikler → Aile bölümünde “Arkadaş ailesine öner” satırının sağındaki anahtarı açın. Paylaşmak için Profil’e dönüp aynı adlı seçeneğe dokunun.']
  ]);

  // Android ebeveyn panelindeki ayarların kendi ekranları. Önceki paylaşım bağlantılarının sırası korunur.
  source('android-hediye','ekranlar/android-hediye.png',824,485,[0,0,824,485],'Süre hediye et');
  A('hediye','android-hediye','Süre hediye et',[
    [21,241,386,86,'+5 dk ver','Bugüne beş dakika eklemek için bir kez dokunun.'],
    [417,241,386,86,'+15 dk ver','Örneğin 15 dakika vermek için bu düğmeye bir kez dokunun. Yukarıdaki toplamı kontrol edin.'],
    [21,353,386,86,'+30 dk ver','Bugüne yarım saat ekler. Hediye edilen süre uyku saatini aşmaz.'],
    [417,353,386,86,'+60 dk ver','Bugüne bir saat ekler. Bu işlem günlük planı değiştirmez.']
  ]);
  source('android-plan','ekranlar/android-plan.png',824,1250,[0,0,824,1250],'Çalışma planı ve haftalık takvim');
  A('ders','android-plan','Çalışma planı ve haftalık takvim',[
    [689,104,118,78,'Çalışma planını etkinleştir','Çalışma planını açın ve haftanın hedeflerini girin.'],
    [21,392,782,190,'Haftalık hedefler','Ders ile soru sayısını iki noktayla ayırın. Örneğin Matematik:30 yazın.'],
    [21,693,782,142,'Zayıf konu eşiği','Tekrar gerektiren konuları belirlemek için başarı yüzdesini girin.'],
    [21,935,782,86,'PDF çalışma kâğıdı oluştur ve paylaş','Sonuçlar ve kütüphanedeki sorularla çalışma kâğıdı hazırlamak için dokunun.'],
    [21,1031,782,86,'Takvim dilimi ekle','Günü ve saatleri seçin. Çakışan dilimleri düzeltin.'],
    [21,1127,782,86,'Kaydet','Hedef ve dilim değişikliklerini kaydedin.']
  ]);
  source('android-havuz','ekranlar/android-havuz.png',824,1237,[0,0,824,1237],'Süre havuzu');
  A('havuz','android-havuz','Süre havuzu',[
    [689,293,118,78,'Kullanılmayan süreyi devret','Kullanılmayan süreyi biriktirmek için bu anahtarı açın.'],
    [21,439,782,122,'Günlük kazanma tavanı','Bir günde havuza aktarılabilecek dakikayı yazın.'],
    [21,617,782,122,'Günlük harcama tavanı','Havuzdan günde en fazla kaç dakika kullanılacağını belirleyin.'],
    [21,795,782,122,'Havuz bakiyesi tavanı','Buraya toplam birikim sınırını yazın. Bu alan mevcut bakiyeyi göstermez.'],
    [21,973,782,122,'Son kullanma süresi','Birikimin kaç gün geçerli kalacağını girin.'],
    [21,1113,782,86,'Kaydet','Dört sınırı kontrol edip kaydedin.']
  ]);
  source('android-gece','ekranlar/android-gece.png',824,695,[0,0,824,695],'Gece modu');
  A('uyku','android-gece','Gece modu',[
    [689,207,118,78,'Gece modu açık','Gece kilidini kullanmak için anahtarı açın.'],
    [21,307,386,142,'Başlangıç','Kilidin başlayacağı saati ve dakikayı girin. Ek süre bu saati değiştirmez.'],
    [417,307,386,142,'Bitiş','Sabah kilidin kalkacağı saati kontrol edin.'],
    [21,567,782,86,'Kaydet','Her iki alanı da SS:DD biçiminde doldurup kaydedin.']
  ]);
  source('android-odak','ekranlar/android-odak.png',824,1260,[0,0,824,1260],'Odak modu');
  A('odak','android-odak','Odak modu',[
    [689,293,118,78,'Odak modu açık','Ekrandan uzak kalmayı ödüllendirmek için odak modunu açın.'],
    [21,439,782,122,'Minimum uzak kalma süresi','Ödül kazanmak için gereken en kısa süreyi dakika olarak girin.'],
    [21,617,782,122,'Günlük ödül sınırı','Günde kazanılabilecek toplam dakikayı belirleyin.'],
    [21,795,782,122,'Ödül oranı','Ekrandan uzak geçirilen bir dakika için kazanılacak süreyi yazın.'],
    [21,973,782,122,'Oturumlar arası bekleme','İki oturum arasında kaç dakika beklenmesi gerektiğini girin.']
  ]);
  source('android-uygulama','ekranlar/android-uygulama.png',824,1190,[0,0,824,1190],'Uygulama kuralları');
  A('oyun','android-uygulama','Uygulama kuralları',[
    [21,208,782,86,'Uygulama limiti ekle','Oyunu seçip dakika sınırını girin.'],
    [689,682,118,78,'Yeni uygulamalar onayımı beklesin','Yeni kurulacak uygulamalar için onay istemek üzere bu anahtarı açın.'],
    [21,1025,782,86,'Engelli uygulama ekle','Engellemek istediğiniz uygulamayı listeden seçin.']
  ]);
  source('android-muaf','ekranlar/android-muaf.png',824,955,[0,0,824,955],'Muaf ve eğitim uygulamaları');
  A('oyun odak','android-muaf','Muaf ve eğitim uygulamaları',[
    [21,346,782,86,'Muaf uygulama ekle','Kurallardan muaf tutacağınız uygulamayı seçin.'],
    [21,827,782,86,'Eğitim uygulaması ekle','Eğitim için kullanılacak uygulamayı seçin.']
  ]);
  source('android-web','ekranlar/android-web.png',824,986,[0,0,824,986],'Web filtresi');
  A('web','android-web','Web filtresi',[
    [689,381,118,78,'Web filtresi açık','Filtreyi açın. Android yerel VPN izni isterse açıklamayı okuyun ve onaylayın.'],
    [689,493,118,78,'Güvenli arama','Arama sonuçlarını filtrelemek için bu anahtarı açın.'],
    [21,703,782,142,'Alan adı','Yalnız alan adını girin. Örneğin example.com yazın.'],
    [21,863,782,86,'Siteyi engelle','Alan adını kontrol edin. Ardından bu düğmeye dokunun.']
  ]);
  source('android-kazanc','ekranlar/android-kazanc.png',824,1599,[0,0,824,1599],'Soru sistemi ve günlük sınırlar');
  A('odul yanlis','android-kazanc','Soru sistemi ve günlük sınırlar',[
    [689,104,118,78,'Soru çözerek süre kazanma açık','Sorular gelmiyorsa önce soru sisteminin açık olduğunu kontrol edin.'],
    [21,258,782,122,'Gereken doğru sayısı','Bir dakika kazanmak için gereken doğru sayısını yazın.'],
    [21,436,782,122,'Günlük kazanılabilir üst sınır','Bir günde sorulardan kazanılabilecek toplam dakikayı girin.'],
    [21,614,782,122,'Günlük soru üst sınırı','Günlük soru sayısını belirleyin.'],
    [21,792,782,122,'Ceza için üst üste yanlış','Kaç yanlışta ceza uygulanacağını yazın. 0 ile kapatılır.'],
    [21,970,782,122,'Yanlış cezası','Ceza uygulandığında düşülecek dakikayı yazın.'],
    [689,1122,118,78,'Soru başına süre sınırı','Her soru için süre sınırı istiyorsanız bu anahtarı açın.'],
    [689,1469,118,78,'Dünkü ortalamaya göre ödül ve ceza','Dünkü ortalamayı kullanmak için bu anahtarı açın.']
  ]);
  source('android-matematik','ekranlar/android-matematik.png',824,343,[0,0,824,343],'Otomatik matematik soruları');
  A('odul','android-matematik','Otomatik matematik soruları',[
    [689,106,118,78,'Otomatik üret','Matematik sorusu üretmek için açın. Yalnız kendi soru bankanızı kullanmak için kapatın.'],
    [21,230,421,70,'Soru zorluğu','Kolay, Orta veya Zor seçeneklerinden birini seçin.']
  ]);
  source('android-sinav','ekranlar/android-sinav.png',824,1220,[0,0,824,1220],'Deneme sınavı ve programı');
  A('sinav','android-sinav','Deneme sınavı ve programı',[
    [689,114,118,78,'Deneme sınavını etkinleştir','Deneme sınavını açın. Süre ve soru adedini belirleyip kaydedin.'],
    [21,268,782,122,'Süre','Sınav süresini dakika olarak yazın.'],
    [21,446,782,122,'Soru sayısı','En az bir soru olacak şekilde soru adedini girin.'],
    [21,925,782,142,'Tarih ve saat','Programlanmış sınavlar bölümünde gelecekteki boş bir saati ekrandaki biçimle girin.'],
    [21,1085,782,86,'Sınav ekle','Tarihi ve saati kontrol ettikten sonra sınavı programa ekleyin.']
  ]);
  source('android-lgs','ekranlar/android-lgs.png',824,565,[0,0,824,565],'LGS denemesi');
  A('sinav oturum','android-lgs','LGS denemesi',[
    [21,37,782,204,'LGS denemesi','Deneme sınavının altında bu bölümü bulun. Form ve kapsam seçenekleri için önce LGS deneme paketini Kütüphane’den içe aktarın. Örnekte paket yüklü değil.']
  ]);
  source('android-pin','ekranlar/android-pin.png',824,530,[0,0,824,530],'Ebeveyn PIN’i');
  A('pin','android-pin','Ebeveyn PIN’i',[
    [21,93,782,142,'Yeni PIN','En az dört haneli yeni ebeveyn PIN’inizi girin.'],
    [21,245,782,142,'Yeni PIN (tekrar)','PIN’i doğrulamak için aynı rakamları yeniden yazın.'],
    [21,413,782,86,'Kaydet','İki girişi kontrol edip kaydedin.']
  ]);
  source('android-durum','ekranlar/android-durum.png',824,1040,[0,0,824,1040],'Koruma ve uygulamadan çıkış');
  A('koruma','android-durum','Koruma ve uygulamadan çıkış',[
    [21,459,782,86,'Korumayı başlat','Örnekte koruma durdurulmuş. Takip ve kısıtlamaları yeniden başlatmak için bu düğmeyi kullanın.'],
    [21,914,782,102,'Uygulamadan çık','Bu düğme ekranları kapatır. Koruma zaten çalışıyorsa arka planda devam eder.']
  ]);
  source('android-balon','ekranlar/android-balon.png',824,710,[0,0,824,710],'Yüzen süre baloncuğu');
  A('gorunum','android-balon','Yüzen süre baloncuğu',[
    [689,289,118,78,'Baloncuğu göster','Kalan süreyi ekranda görmek için bu anahtarı açın.'],
    [657,499,146,86,'Üstte gösterme','İzin eksikse Düzelt’e dokunarak Android ayarlarına gidin.']
  ]);
  source('android-mola','ekranlar/android-mola.png',824,940,[0,0,824,940],'İyi oluş');
  A('gorunum','android-mola','İyi oluş',[
    [689,287,118,78,'Yumuşak iniş','Süre bitimine yaklaşırken ekranın kademeli kararması için açın.'],
    [21,433,782,122,'Kararma eşiği','Kararmanın kaç dakika önce başlayacağını girip Kaydet’e dokunun.'],
    [689,815,118,78,'Göz molası hatırlatması','Mola hatırlatmalarını bu anahtardan açıp kapatın.']
  ]);
  source('android-egitim','ekranlar/android-egitim.png',824,975,[0,0,824,975],'Eğitim modu');
  A('odak','android-egitim','Eğitim modu',[
    [689,204,118,78,'Eğitim modu açık','Eğitim modu için bu anahtarı açın.'],
    [21,350,782,122,'Eğitim için günlük tavan','Eğitim süresini dakika olarak girin. 0 sınırsızdır.'],
    [21,528,782,122,'Dönüşüm oranı','Oyun süresine dönüştürülecek oranı yüzde olarak yazın. 0 dönüşümü kapatır.'],
    [21,706,782,122,'Günlük bonus tavanı','Günde en çok kaç dakika kazanılabileceğini belirleyip kaydedin.']
  ]);
  source('android-koruma','ekranlar/android-koruma.png',824,1190,[0,0,824,1190],'Koruma modülleri');
  A('koruma','android-koruma','Koruma modülleri',[
    [21,316,782,86,'Kaldırma korumasını aç','Android’in cihaz yöneticisi açıklamasını inceleyip onaylayın.'],
    [21,666,486,92,'Ayar bekçisi','Durumu buradan kontrol edin. Örnekte Ayar bekçisi kapalı.'],
    [21,958,782,86,'Uygulama bilgilerini aç','Bu uyarı görünüyorsa önce uygulama bilgilerindeki izin açıklamalarını izleyin.'],
    [21,1070,782,86,'Erişilebilirliği aç','Ayar bekçisi için erişilebilirlik ekranını açın. Android’in izin açıklamasını okuyun.']
  ]);
  source('android-izin','ekranlar/android-izin.png',824,815,[0,0,824,815],'İzin durumu');
  A('koruma','android-izin','İzin durumu',[
    [657,172,146,86,'Üstte gösterme','Kilit görünmüyorsa bu satırdaki Düzelt düğmesini kullanın.'],
    [657,362,146,86,'Bildirim izni','Bildirimler için bu satırdaki Düzelt düğmesine dokunun.'],
    [657,552,146,86,'Pil optimizasyonu muafiyeti','Pil ayarlarını incelemek için bu satırdaki Düzelt düğmesine dokunun.'],
    [21,734,782,49,'Geliştirici seçenekleri ve USB','Bu satırda cihazın bildirdiği durumu okuyun.']
  ]);
  source('android-hafta','ekranlar/android-hafta.png',824,1778,[0,0,824,1778],'Haftalık tavan');
  A('gunluk','android-hafta','Haftalık tavan',[
    [689,291,118,78,'Haftalık tavan açık','Her güne ayrı dakika vermek için bu anahtarı açın.'],
    [21,437,782,122,'Pazartesi','Pazartesi için toplam süreyi dakika olarak girin.'],
    [21,615,782,122,'Salı','Salı için toplam süreyi dakika olarak girin.'],
    [21,793,782,122,'Çarşamba','Çarşamba için toplam süreyi dakika olarak girin.'],
    [21,971,782,122,'Perşembe','Perşembe için toplam süreyi dakika olarak girin.'],
    [21,1149,782,122,'Cuma','Cuma için toplam süreyi dakika olarak girin.'],
    [21,1327,782,122,'Cumartesi','Cumartesi için toplam süreyi dakika olarak girin.'],
    [21,1505,782,122,'Pazar','Pazar için toplam süreyi dakika olarak girin.'],
    [21,1653,782,86,'Kaydet','Yedi günü kontrol edip haftalık tavanın altındaki Kaydet’e dokunun.']
  ]);
  source('android-anlasma','ekranlar/android-anlasma.png',824,1661,[0,0,824,1661],'Aile anlaşması');
  A('aile','android-anlasma','Aile anlaşması',[
    [53,380,718,142,'Madde','Birlikte belirlediğiniz maddeyi yazın.'],
    [53,528,718,142,'Neden','Bu maddeyi neden seçtiğinizi açıklayın.'],
    [53,819,718,102,'Madde ekle','Gözden geçirme aralığını seçip maddeyi ekleyin.'],
    [53,1136,718,142,'Sözünüz','Ebeveyn olarak kendi sözünüzü yazın.'],
    [53,1284,718,102,'Söz ekle','Yazdığınız sözü anlaşmaya ekleyin.'],
    [29,1478,766,102,'Anlaşmayı kaydet','En az bir madde ve bir ebeveyn sözü ekledikten sonra kaydedin.']
  ]);
  source('android-lig','ekranlar/android-lig.png',824,1144,[0,0,824,1144],'Aile ligi');
  A('aile','android-lig','Aile ligi',[
    [53,342,718,142,'Ligde görünen adın','Aile tablosunda görünecek adı yazın.'],
    [53,494,676,214,'Süreni seç','Kendi günlük hedefinizi seçin.'],
    [29,750,766,102,'Ligi güncelle','Çocuk cihazlarından son verileri almak ve aile tablosunu yenilemek için dokunun.']
  ]);
  W('cocuktan gorev','windows-gorevler','Görev listesindeki kayıtlar',[
    [307,411,570,88,'Kitap görevi','Kitap başlığını ve varsa soruyu kontrol edin. Bu ebeveyn listesidir. Çocuk kendi görevinde Bitirdim veya Onaya gönder ile yanıt verir.'],
    [307,326,470,72,'Ekran dışı görev','Görevin türü ve ödülü başlığın altında yazar. Çocuk kendi görev ekranında tamamlandığını bildirir.'],
    [307,237,450,79,'Atanmış görev','İlgili görevi ve durumunu bulun. Kayıt için sunulan işlemler görevin durumuna göre değişir.'],
    [307,202,587,33,'Bugün verilen ödül','Bugünkü toplamı kontrol edin. Sınırları değiştirmek için aynı sayfada Görev ayarları bölümüne kaydırın.']
  ]);
  W('calisma','windows-soru-coz','Çocuğun soru alanı',[
    [248,221,1225,145,'Soru alanı','Örnekte normal bir metin sorusu var. Ses ve çözüm araçları soru türüne ve sürüme göre görünür.']
  ],true);
  A('tv','android-arkadas-oner','Ek özellikler · Aile TV',[
    [987,556,174,114,'Aile TV','Ebeveyn telefonunda Aile TV’yi açın. Ardından eşleşmiş televizyonu seçin.']
  ]);
  A('kurulum','a-92','Profilde ek özellikler',[profile.extra],true);
  // Aynı denetimi anlatan ek konulara, görseli ve işaretleri kopyalamadan bağla.
  function also(os, topic, from, id) {
    const route = maps[os][from].find(r=>r.id===id);
    maps[os][topic].push({...route,steps:[]});
  }
  also('win','hediye','gunluk','windows-kurallar');
  also('and','hediye','gunluk','limit');
  also('and','odul','banka','soru-yeni');
  also('and','cocuktan','aile','android-anlasma');
  also('and','kurulum','gunluk','limit');
  also('and','kurulum','bugun','android-panel');
  also('and','mesaj','gonder','ev-190');
  source('android-pin-giris','ekranlar/android-pin-giris.png',824,1630,[0,318,824,1000],'Ebeveyn paneli girişi');
  A('pin','android-pin-giris','PIN kurtarma ekranını açın',[
    [45,1150,734,102,'PIN’imi unuttum','Panel girişinde PIN’imi unuttum’a dokunun. Bu cihazın en son kurtarma kodunu ve eşleşen iki yeni PIN’i girin.']
  ]);
  return {sources,maps};
})();
