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
        points:rows.map(([x,y,w,h,label,action,detail])=>({x,y,w,h,label,action,detail}))});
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
    [667,470,89,48,'Kaydet','Çalışma planının sonundaki Kaydet düğmesine basın.'],
    [523,128,48,48,"Ödül için en kısa süre · Azalt","“Ödül için en kısa süre” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,128,48,48,"Ödül için en kısa süre · Artır","“Ödül için en kısa süre” satırında değeri artırmak için sağdaki artıya basın."],
    [523,248,48,48,"Günlük tavan · Azalt","“Günlük tavan” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,248,48,48,"Günlük tavan · Artır","“Günlük tavan” satırında değeri artırmak için sağdaki artıya basın."],
    [523,188,48,48,"Ödül oranı · Azalt","“Ödül oranı” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,188,48,48,"Ödül oranı · Artır","“Ödül oranı” satırında değeri artırmak için sağdaki artıya basın."],
    [523,308,48,48,"İki oturum arası bekleme · Azalt","“İki oturum arası bekleme” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,308,48,48,"İki oturum arası bekleme · Artır","“İki oturum arası bekleme” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  desktop('mesaj','Aile sohbeti · Cihaz işlemleri',387,[
    [49,140,170,48,'Ekranı şimdi kilitle','Önce doğru cihazın sohbetinde olduğunuzu kontrol edin. Bu düğme hemen kilit komutu gönderir.'],
    [49,260,149,48,'Ekranı geçici aç','Üstte açık kalma süresini ayarlayın. Ardından bu düğmeye basın.'],
    [206,260,170,48,'Gece kilidini esnet','Önce üstteki süreyi belirleyin. Gece kuralına geçici izin vermek için buraya basın.'],
    [406,37,154,48,'Eşleşmeyi kaldır','Bu işlem cihazı aileden ayırır. Yalnız sohbeti silmek istiyorsanız Temizle’yi kullanın.'],
    [152,37,143,48,'Cihaz işlemleri','Sohbeti seçin. Kilit ve süre düğmeleri görünmüyorsa bu düğmeyle açın.'],
    [511,200,208,48,'Açık kalma süresi','Eksi ve artıyla izin süresini belirleyin. Sonra alttaki iki komuttan uygun olanını seçin.'],
    [37,37,107,48,'Sessize al','Bu konuşmanın bildirimlerini sessize alın. Aynı düğmeden sesi geri açabilirsiniz.'],
    [303,37,95,48,'Temizle','Yalnız bu bilgisayardaki konuşmayı temizler. Cihazın aile bağlantısı sürer.'],
    [511,200,48,48,"Açık kalma süresi · Azalt","“Açık kalma süresi” satırında değeri azaltmak için soldaki eksiye basın."],
    [671,200,48,48,"Açık kalma süresi · Artır","“Açık kalma süresi” satırında değeri artırmak için sağdaki artıya basın."]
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
    [37,188,148,48,'Ortak ekranı aç','Kaydettikten sonra bu düğmeye basın. Oturum açıkken aynı yerde Ortak ekranı kapat görünür.'],
    [523,361,48,48,"En fazla oyuncu · Azalt","“En fazla oyuncu” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,361,48,48,"En fazla oyuncu · Artır","“En fazla oyuncu” satırında değeri artırmak için sağdaki artıya basın."],
    [523,421,48,48,"Hareketsizlik zaman aşımı · Azalt","“Hareketsizlik zaman aşımı” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,421,48,48,"Hareketsizlik zaman aşımı · Artır","“Hareketsizlik zaman aşımı” satırında değeri artırmak için sağdaki artıya basın."],
    [523,481,48,48,"Tur başına soru · Azalt","“Tur başına soru” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,481,48,48,"Tur başına soru · Artır","“Tur başına soru” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  desktop('yanlis','Soru sayacı ve yanlış cezası',1033,[
    [675,37,56,48,'Soru başına süre sınırı','Önce sağdaki anahtarı açın. Kapalıyken saniye düğmeleri kullanılamaz.'],
    [523,97,208,48,'Süre (saniye)','Her soru için izin verilen saniyeyi eksi ve artıyla ayarlayın.'],
    [523,275,208,48,'Kaç yanlışta ceza','Kaç yanlışın cezaya yol açacağını belirleyin. Sıfır seçerseniz yanlış cezası uygulanmaz.'],
    [523,335,208,48,'Cezada düşülecek süre','Yanlış eşiğinde düşülecek dakikayı seçin. Ardından aşağı kaydırıp Kaydet’e basın.'],
    [523,97,48,48,"Süre (saniye) · Azalt","“Süre (saniye)” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,97,48,48,"Süre (saniye) · Artır","“Süre (saniye)” satırında değeri artırmak için sağdaki artıya basın."],
    [523,275,48,48,"Kaç yanlışta ceza · Azalt","“Kaç yanlışta ceza” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,275,48,48,"Kaç yanlışta ceza · Artır","“Kaç yanlışta ceza” satırında değeri artırmak için sağdaki artıya basın."],
    [523,335,48,48,"Cezada düşülecek süre · Azalt","“Cezada düşülecek süre” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,335,48,48,"Cezada düşülecek süre · Artır","“Cezada düşülecek süre” satırında değeri artırmak için sağdaki artıya basın."]
  ],0,456);
  desktop('ortalama','Günlük ortalama · Ödül ve ceza',1033,[
    [675,495,56,48,'Günlük ortalamaya göre ödül','Anahtarı açarak alttaki beş değeri düzenleyin.'],
    [523,623,208,48,'En az kaç soru','Günlük ortalama hesabı için gereken en az soru sayısını belirleyin.'],
    [523,683,208,48,'Başarı eşiği','Ödül için aşılması gereken başarı yüzdesini ayarlayın.'],
    [523,743,208,48,'Ödül','Verilecek dakikayı ayarlayın.'],
    [523,803,208,48,'Ceza eşiği','Bu yüzdenin altında kalındığında ceza uygulanır.'],
    [523,863,208,48,'Ceza','Düşülecek dakikayı seçin.'],
    [667,961,89,48,'Kaydet','Soru ayarlarındaki değişiklikleri kaydedin.'],
    [523,623,48,48,"En az kaç soru · Azalt","“En az kaç soru” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,623,48,48,"En az kaç soru · Artır","“En az kaç soru” satırında değeri artırmak için sağdaki artıya basın."],
    [523,683,48,48,"Başarı eşiği · Azalt","“Başarı eşiği” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,683,48,48,"Başarı eşiği · Artır","“Başarı eşiği” satırında değeri artırmak için sağdaki artıya basın."],
    [523,743,48,48,"Ödül · Azalt","“Ödül” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,743,48,48,"Ödül · Artır","“Ödül” satırında değeri artırmak için sağdaki artıya basın."],
    [523,803,48,48,"Ceza eşiği · Azalt","“Ceza eşiği” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,803,48,48,"Ceza eşiği · Artır","“Ceza eşiği” satırında değeri artırmak için sağdaki artıya basın."],
    [523,863,48,48,"Ceza · Azalt","“Ceza” satırında değeri azaltmak için soldaki eksiye basın."],
    [683,863,48,48,"Ceza · Artır","“Ceza” satırında değeri artırmak için sağdaki artıya basın."]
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
    [207,572,132,42,'Duyuru gönder','Seçilen cihazın desteklediği mesaj veya duyuru penceresini açın.'],
    [45,573,156,40,'Cihaz adını düzenle','Önce hedef cihazı kontrol edin. Ardından adını değiştirmek için bu düğmeye basın.']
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
    [352,206,100,35,'Günlük en fazla soru','Günlük soru sınırını yazın. Sınırsız olması için 0 girin. Sayfanın sonundan kaydedin.'],
    [26,64,166,32,'Soru sistemi açık','Soru çözerek süre kazanmayı bu kutudan açıp kapatın.'],
    [26,98,278,32,'Otomatik matematik soruları üret','AliKa’nın matematik sorusu hazırlamasını istiyorsanız işaretleyin.']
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
    [56,1118,728,116,'Sınav günlük tavanı','Sınav haftası için dakika sınırını girin. Aşağı kaydırıp tarihleri ekleyin ve kaydedin.'],
    [648,82,134,74,'Daralt','Profil takvimi seçeneklerini gizler. Takvimi kapatmaz.'],
    [56,482,358,114,"Mevcut haftalık ayar","Takvim dışında kullanılacak profil için “Mevcut haftalık ayar” seçeneğine dokunun."],
    [428,492,356,80,"Okul","Takvim dışında kullanılacak profil için “Okul” seçeneğine dokunun."],
    [56,614,358,80,"Tatil","Takvim dışında kullanılacak profil için “Tatil” seçeneğine dokunun."],
    [428,614,356,80,"Sınav haftası","Takvim dışında kullanılacak profil için “Sınav haftası” seçeneğine dokunun."]
  ]);
  panel('tarih-sec','takvim',840,5600,[16,1239,808,833],'Tarih aralıkları');
  A('takvim:4,5','tarih-sec','Dönem ekleyin veya kaldırın',[
    [56,1452,728,184,'Dönem türü','Yeni aralık için Okul, Tatil veya Sınav haftası’nı seçin.'],
    [56,1664,356,168,"Başlangıç","İlk günü yıl-ay-gün biçiminde yazın. Örnek olarak 2027-01-18 girebilirsiniz."],
    [428,1664,356,168,"Bitiş","Son günü aynı biçimde girin. Örnekteki tatil 2027-01-22’de bitiyor."],
    [56,1840,728,80,'Tarih aralığı ekle','Yeni aralığı üstteki listeye ekleyin.'],
    [604,1299,180,80,'Kaldır','Silmek istediğiniz tarihlerin yanındaki Kaldır’a dokunun. Bu düğme yalnız mevcut dönemlerde görünür.'],
    [56,1952,728,80,'Kaydet','Listedeki tarihleri kontrol edin. Ekleme veya silme işlemini Kaydet ile tamamlayın.'],
    [56,1452,356,80,"Okul","Tarih aralığı ekle altında “Okul” seçeneğine dokunun. İlk ve son günü girin."],
    [428,1452,356,80,"Tatil","Tarih aralığı ekle altında “Tatil” seçeneğine dokunun. İlk ve son günü girin."],
    [56,1556,728,80,"Sınav haftası","Tarih aralığı ekle altında “Sınav haftası” seçeneğine dokunun. İlk ve son günü girin."]
  ]);
  panel('misafir-sure','takvim',840,5600,[16,2090,808,620],'Misafir modu');
  A('takvim:3','misafir-sure','Misafir süresini başlatın',[
    [56,2436,728,116,'Misafir süresi','Misafir modu satırındaki ayrıntıları açın. 15 ile 720 dakika arasında bir süre yazın.'],
    [56,2576,728,80,'Misafir modunu başlat','Geçici duraklatmayı başlatın ve ebeveyn PIN’iyle onaylayın.'],
    [648,2154,134,74,'Daralt','Misafir modu seçeneklerini gizler. Oturumu sonlandırmaz.']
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
    [48,608,536,116,"Şık 1","İlk yanıtı bu kutuya yazın. Bir altındaki Şık 2 alanını da doldurun. İsterseniz arada boşluk bırakmadan üç şık daha ekleyebilirsiniz."],
    [563,768,189,80,"Doğru yap · 2. şık","Doğru cevabın yanındaki düğmeye dokunun. Görsel ikinci şıkkın düğmesini gösteriyor. Seçilen şıkta ✓ Doğru yazar.",[29,579,741,769]],
    [48,1356,704,188,'Açıklama','İsterseniz yanlış cevap verildiğinde gösterilecek çözümü yazın.'],
    [606,1600,146,80,'Kaydet','Anlatım, soru ve en az iki şık olmadan bu düğme etkinleşmez. Doğru şıkkı kontrol ettikten sonra kaydedin.'],
    [441,1600,157,80,'Vazgeç','Soruyu kaydetmeden formu kapatın.'],
    [48,892,515,136,'Şık 3','Bu seçeneğin metnini girin.'],
    [563,920,189,80,'Doğru yap · 3. şık','Doğru yanıt 3. seçenekse aynı satırdaki Doğru yap’a basın.',[29,579,741,769]],
    [48,1044,515,136,'Şık 4','Bu seçeneğin metnini girin.'],
    [563,1072,189,80,'Doğru yap · 4. şık','Doğru yanıt 4. seçenekse aynı satırdaki Doğru yap’a basın.',[29,579,741,769]],
    [48,1196,515,136,'Şık 5','Bu seçeneğin metnini girin.'],
    [563,1224,189,80,'Doğru yap · 5. şık','Doğru yanıt 5. seçenekse aynı satırdaki Doğru yap’a basın.',[29,579,741,769]],
    [595,616,157,80,"Doğru · 1. şık","Onay işareti doğru olarak seçilen yanıtı gösterir. Değiştirmek için istediğiniz şıkkın yanındaki Doğru yap’a dokunun.",[29,579,741,769]],
    [48,760,515,116,"Şık 2","İkinci yanıtı bu kutuya yazın. Doğru yanıt buysa aynı satırın sağındaki Doğru yap’a dokunun."]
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
    [56,5797,356,113,"Ders içeriğini toplu kaldır","Örnekte içerik olmadığı için kaldırma düğmeleri soluk. Kayıtlarınız varsa yalnızca ilgili dersi seçin ve onaylamadan önce kapsamını kontrol edin."],
    [428,5797,356,113,"Tümünü sil","Boş bankada bu düğme kullanılamaz. Tek bir dersi kaldıracaksanız Tümünü sil yerine soldaki Ders içeriğini toplu kaldır’ı seçin."]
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
    [704,2403,104,64,'Otomatik kilit','Günlük kilit düzenini kullanmak için açın. Otomatik kilidi kaldırmak istiyorsanız kapatın ve değişikliği kaydedin.',[16,2376,810,383]],
    [704,2540,104,64,'Hafta içi dönüşe kadar kilitle','Seçtiğiniz iki saat arasında hafta içi kilit uygulanması için açın.',[16,2376,810,383]],
    [704,2660,104,64,'Hafta sonu serbest olsun','Hafta sonunda bu saat aralığının uygulanmaması için açın.',[16,2376,810,383]],
    [32,2772,776,80,"TV düzenini kaydet","Örnekte saatler henüz seçilmemiş. Kilidin başlama saatini ve eve dönüş saatini belirleyin. TV düzenini kaydet etkinleşince dokunun ve TV’den onay gelmesini bekleyin."]
  ]);
  panel('tv-gecici','tv',840,9000,[8,1141,824,714],'TV komutları');
  A('tv:3,5,7','tv-gecici','TV’yi şimdi açın veya kilitleyin',[
    [208,1165,191,80,'Durum','Seçili TV’nin güncel durumunu alın. Saat ayarını değiştirmek için Televizyon erişimi bölümüne kaydırın.'],
    [32,1437,380,80,'Kilitle','Seçili TV’yi hemen kilitleyin.'],
    [428,1429,380,113,'Sonraki kilit saatine kadar aç','TV’nin bir sonraki kilit saatine kadar açık kalmasını sağlar.'],
    [32,1639,248,80,'15 dk aç','Çeyrek saatlik geçici izin verin.'],
    [296,1639,248,80,'30 dk aç','Yarım saatlik geçici izin verin.'],
    [560,1639,248,80,'60 dk aç','Bir saatlik geçici izin verin.'],
    [32,1759,776,80,'+15 dk','Süreye 15 dakika ekler. Geçici açma için üstteki üç düğmeden birini kullanın.'],
    [32,1165,160,80,'Ping','Televizyonun bağlantıya yanıt verip vermediğini kontrol edin.'],
    [32,1285,776,80,'Rapor','TV’nin kullanım raporunu açın.']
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
    [68,1078,362,112,'Gerçek TV kilidini etkinleştir','Uydu TV dışını engelle kartındaki düğmeyi seçin. Açılan izin ekranındaki açıklamayı okuyun ve kurulumu tamamlayın.',[14,870,468,357]],
    [542,922,353,268,'TV kullanım ölçümü','Bu kartta Açık yazıyorsa ölçüm izni hazırdır. Kurulum gerekli yazıyorsa karttaki izin düğmesini kullanın.'],
    [1016,1102,362,80,'Ayarı aç','Süre bitiş ekranı kartından gerekli sistem iznini açın.',[963,870,468,357]],
    [1490,1077,362,113,'Zamanlama iznini aç','Dakik zaman kilidi için TV’nin zamanlama iznini kontrol edin.',[1437,870,466,357]],
    [1176,254,660,80,'Ebeveyn kurtarma','Telefon kullanılamıyorsa kumandayla bu seçeneği açın. Mevcut TV ebeveyn PIN’iniz gerekir.']
  ]);
  web('windows-panel-bugun','Bugün');
  web('windows-kurallar','Kurallar');
  web('windows-gorevler','Görevler');
  web('windows-guvenli-mod','Güvenlik');
  web('windows-soru-coz','Çocuğun soru ekranı',[220,0,1300,872]);
  source('w-13','ekranlar/w-13.png?v=20261216i',1314,429,[0,0,1314,429],'Kurallar');
  frame('w-20','Takvim ve misafir',[270,125,920,855]);
  frame('w-28','Uygulama ve internet',[270,127,920,890]);
  frame('w-43','Çalışma planı',[270,125,920,895]);
  source('w-50','ekranlar/w-50.png?v=20261216i',1314,1757,[0,0,1314,1757],'Sorular');
  frame('w-59','Deneme sınavı',[270,105,920,975]);
  source('w-66','ekranlar/w-66.png?v=20261216i',1314,1040,[0,0,1314,1040],'Ödüller');
  frame('w-73','Kütüphane',[270,15,920,342]);
  frame('w-82','Öğrenme',[270,8,920,920]);
  frame('w-91','Rapor',[270,8,920,990]);
  frame('w-98','Bildirimler',[270,10,920,344]);
  frame('w-105','Aile sohbeti',[270,10,920,340]);
  frame('w-114','Cihaz ve mesajlar',[270,128,920,952]);
  frame('w-122','Aile ve Profiller',[270,132,920,856]);
  frame('w-130','Ayarlar',[270,121,920,959]);
  frame('w-138','Güvenlik',[270,120,920,936]);
  frame('w-146','Sol menü',[0,607,256,468]);
  source("wk-19","ekranlar/wk-19.png?v=20261216j",1020,597,[0,0,1020,597],"İlk kurulum · Ebeveyn PIN’i");
  source("wk-46","ekranlar/wk-46.png?v=20261216j",1020,804,[0,0,1020,804],"İlk kurulum · Günlük plan");
  source("wk-54","ekranlar/wk-54.png?v=20261216j",1020,656,[0,0,1020,656],"İlk kurulum · Soru ödülü");
  source("wk-61","ekranlar/wk-61.png?v=20261216j",1020,708,[0,0,1020,708],"İlk kurulum · İnternet");
  source("wk-69","ekranlar/wk-69.png?v=20261216j",1020,522,[0,0,1020,522],"İlk kurulum · Koruma");
  source("wk-76","ekranlar/wk-76.png?v=20261216j",1020,483,[0,0,1020,483],"İlk kurulum · Telefon bağlantısı");

  W('gunluk:1,2,3,8,9','windows-kurallar','Günlük sınırı değiştirin',[
    [18,132,212,48,'Kurallar','Aile panelinin solundan Kurallar’ı açın.'],
    [935,298,210,48,'Her gün verilen süre','Eksi ile süreyi azaltın, artı ile artırın. Ortadaki değer günlük başlangıç hakkıdır.'],
    [935,358,210,48,'Bir günde en fazla','Ödül ve havuz dahil üst sınırı bu satırdaki artı ve eksi ile ayarlayın.'],
    [1083,463,61,40,'Haftalık tablo','Günler farklı olacaksa sağdaki anahtarı açın. Günleri düzenledikten sonra sayfanın aşağısındaki Kaydet’e basın.'],
    [1078,839,91,50,"Kaydet","Bir süreyi değiştirdiğinizde sağ alttaki Kaydet etkinleşir. Kaydet’e basarak günlük sınırı uygulayın."],
    [935,298,48,48,"Her gün verilen süre · Azalt","“Her gün verilen süre” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,298,48,48,"Her gün verilen süre · Artır","“Her gün verilen süre” satırında değeri artırmak için sağdaki artıya basın."],
    [935,358,48,48,"Bir günde en fazla · Azalt","“Bir günde en fazla” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,358,48,48,"Bir günde en fazla · Artır","“Bir günde en fazla” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  W('uyku','windows-kurallar','Uyku saatlerini ayarlayın',[
    [1083,578,61,40,'Uyku saati','Sağdaki anahtarı açın. Yeşil görünüyorsa zaten açık.'],
    [312,659,144,51,'Başlangıç','Sol saat kutusundan akşam kilidinin başlayacağı saati seçin.'],
    [484,659,148,51,'Bitiş','Sağdaki kutudan sabah kilidin kalkacağı saati seçin.'],
    [935,750,210,51,'PIN ile geçici açma','Ebeveyn PIN’iyle açıldığında kaç dakika serbest kalacağını belirleyin. Sonra aşağı kaydırıp kaydedin.'],
    [1078,839,91,50,"Kaydet","Saatleri veya geçici açma süresini değiştirdiğinizde Kaydet etkinleşir. Sağ alttaki düğmeye basın."],
    [935,752,48,48,"PIN ile geçici açma · Azalt","“PIN ile geçici açma” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,752,48,48,"PIN ile geçici açma · Artır","“PIN ile geçici açma” satırında değeri artırmak için sağdaki artıya basın."]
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
    [38,222,238,72,'Ek süre nereye','Genel kullanım hakkı için Toplam süre’yi seçin. Yalnız bir uygulama veya site için süre verecekseniz yanındaki ilgili hedefi seçin.'],
    [38,516,1132,72,'Eklenecek dakika','Hediye edeceğiniz dakika sayısını yazın.'],
    [1182,516,95,72,'Ver','Seçimi kontrol edip bir kez Ver’e basın.'],
    [32,728,325,129,'Bugünkü ek süreler','Bugün verilen süreleri kontrol edin. Bu örnekte toplam süreye 15 dakika eklenmiş.'],
    [38,886,125,72,'Sıfırla','Yalnız bugünkü ek süreleri kaldırmak istiyorsanız bu düğmeye basın.'],
    [288,222,238,72,'Uygulama','Yalnız seçtiğiniz uygulamaya süre vermek için adını seçin.'],
    [538,222,238,72,'Site','Yalnız ilgili web sitesine süre vermek için adresini seçin.'],
    [38,392,113,72,'+5 dk','Seçili hedefe doğrudan 5 dakika ekler. Ayrıca Ver’e basmayın.'],
    [162,392,126,72,'+15 dk','Seçili hedefe doğrudan 15 dakika ekler. Ayrıca Ver’e basmayın.'],
    [300,392,126,72,'+30 dk','Seçili hedefe doğrudan 30 dakika ekler. Ayrıca Ver’e basmayın.'],
    [437,392,108,72,'+1 sa','Seçili hedefe doğrudan 60 dakika ekler. Ayrıca Ver’e basmayın.']
  ]);
  W('hediye:4,5 bugun:2,5','windows-panel-bugun','Bugün ekranından hızlı işlem',[
    [397,327,84,53,'+15 dk','Bugünlük 15 dakika vermek için bu düğmeye bir kez basın.'],
    [312,675,146,52,'Görevlere git','Onay bekleyen işleri açmak için bu düğmeye basın.'],
    [488,327,84,53,'+30 dk','Bugünkü süreye 30 dakika ekleyin.'],
    [580,327,72,53,'+1 sa','Bugünkü süreye bir saat ekleyin.']
  ]);
  W('oyun','w-28','Uygulama sınırı veya engeli',[
    [310,271,151,55,'Uygulama ekle','Süre vermek için bu düğmeyi kullanın. Açılan listeden uygulamayı seçin.'],
    [310,488,176,54,'Uygulama engelle','Hiç açılmasını istemediğiniz uygulama için bu ayrı düğmeyi kullanın.'],
    [1085,578,58,35,'Yeni uygulamalar','Yeni kurulumlar için onay istemek istiyorsanız bu anahtarı açıp değişiklikleri kaydedin.']
  ]);
  W('web','w-28','Site sınırı ve web filtresi',[
    [311,789,725,56,'Site adresi','Süre sınırı için alan adını bu kutuya yazın.'],
    [1037,790,108,53,'Site ekle','Siteyi listeye ekleyin ve süreyi düzenleyin.'],
    [1085,914,58,36,'Web filtresi','Filtreyi buradan açın. Engelli site ve güvenli arama seçenekleri için aşağı kaydırın.']
  ]);
  W('takvim','w-20','Döneme özel süre planlayın',[
    [1085,179,58,36,'Profil takvimi','Anahtarı açın.'],
    [934,408,210,171,"Dönem limitleri","Okul, tatil ve sınav haftasının sürelerini ayrı ayrı düzenleyin."],
    [310,642,665,52,"Takvim dışında","Özel bir dönem yokken kullanılacak süreyi seçin."],
    [310,860,669,73,"Tarih aralığı","Dönemi seçin. Başlangıç ve bitiş günlerini girin."],
    [980,882,165,55,'Tarih aralığı ekle','Aralığı listeye ekleyip kaydedin. Misafir modu için bu bölümün altına ilerleyin.'],
    [935,409,48,48,"Okul süresi · Azalt","“Okul süresi” satırında değeri azaltmak için soldaki eksiye basın.",[881,386,303,213]],
    [1095,409,48,48,"Okul süresi · Artır","“Okul süresi” satırında değeri artırmak için sağdaki artıya basın.",[881,386,303,213]],
    [935,469,48,48,"Tatil süresi · Azalt","“Tatil süresi” satırında değeri azaltmak için soldaki eksiye basın.",[881,386,303,213]],
    [1095,469,48,48,"Tatil süresi · Artır","“Tatil süresi” satırında değeri artırmak için sağdaki artıya basın.",[881,386,303,213]],
    [935,529,48,48,"Sınav haftası süresi · Azalt","“Sınav haftası süresi” satırında değeri azaltmak için soldaki eksiye basın.",[881,386,303,213]],
    [1095,529,48,48,"Sınav haftası süresi · Artır","“Sınav haftası süresi” satırında değeri artırmak için sağdaki artıya basın.",[881,386,303,213]],
    [312,644,160,48,"Takvim dışında · Normal günlük süre","Tarih aralığı tanımlanmayan günlerde “Normal günlük süre” seçeneğini kullanmak için bu düğmeye basın."],
    [479,644,160,48,"Takvim dışında · Okul","Tarih aralığı tanımlanmayan günlerde “Okul” seçeneğini kullanmak için bu düğmeye basın."],
    [646,644,160,48,"Takvim dışında · Tatil","Tarih aralığı tanımlanmayan günlerde “Tatil” seçeneğini kullanmak için bu düğmeye basın."],
    [813,644,160,48,"Takvim dışında · Sınav haftası","Tarih aralığı tanımlanmayan günlerde “Sınav haftası” seçeneğini kullanmak için bu düğmeye basın."],
    [312,883,217,48,"Dönem türü","Açılır listeden okul, tatil veya sınav haftasını seçin."],
    [536,883,216,48,"Başlangıç tarihi","İlk günü girin veya takvim simgesinden seçin."],
    [760,883,216,48,"Bitiş tarihi","Son günü seçtikten sonra Tarih aralığı ekle’ye basın."]
  ]);
  W('gorev cocuktan:1,2','windows-gorevler','Görev oluşturun',[
    [20,287,214,51,'Görevler','Sol menüden Görevler’i seçin.'],
    [310,742,834,57,'Görev adı','Yeni görev başlığının altındaki boş kutuya görev adını yazın.'],
    [310,845,838,52,'Görev türü','Genel görev, kitap bitirme veya ekran dışı görev seçeneklerinden birini seçin. Ödül ve ekleme düğmesi için aşağı kaydırın.'],
    [312,849,272,48,"Genel görev","Görev türü satırında “Genel görev” seçeneğine basın."],
    [592,849,272,48,"Kitap bitirme","Görev türü satırında “Kitap bitirme” seçeneğine basın."],
    [872,849,272,48,"Ekran dışı görev · 2×","Görev türü satırında “Ekran dışı görev · 2×” seçeneğine basın."]
  ]);
  W('gorev:8,9 cocuktan','windows-gorevler','Görevi değerlendirin',[
    [304,510,490,70,'Onay bekleyen kayıt','Durumunda ebeveyn onayı bekliyor yazan görevi bulun.'],
    [886,520,95,54,'Onayla','İş tamamlandıysa ilgili satırda Onayla’yı seçin.'],
    [985,520,95,54,'Reddet','Görev tamamlanmamışsa Onayla yerine Reddet’i kullanın.'],
    [1085,520,62,54,'Sil','Yalnız bu görevi kaldırmak istiyorsanız satırın sonundaki Sil’i seçin. Onayı geri çevirmek için Reddet’i kullanın.']
  ]);
  W('ders','w-43','Haftalık planı düzenleyin',[
    [1085,179,58,36,'Çalışma Planı','Bölümün sağındaki anahtarı açın.'],
    [310,392,124,57,'Ders ekle','Haftalık soru hedefi için bir ders ekleyin.'],
    [310,588,194,57,'Takvim dilimi ekle','Dersin gün ve saat aralığını seçmek için bu düğmeyi kullanın.'],
    [931,800,214,53,'Zayıf konu eşiği','Tekrar gerektiren konular için doğru cevap yüzdesini ayarlayıp kaydedin.'],
    [309,939,196,54,'Zayıf konu seti yazdır','Tekrar edilecek sorular için çalışma kâğıdını buradan hazırlayın.'],
    [935,803,48,48,"Zayıf konu eşiği · Azalt","Bu örnekte en düşük değere ulaşıldığı için eksi düğmesi soluk. “Zayıf konu eşiği” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,803,48,48,"Zayıf konu eşiği · Artır","“Zayıf konu eşiği” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  W('odul','w-13','Soru ödülünü belirleyin',[
    [965,95,312,72,'Bir dakika için doğru sayısı','İlk satırda eksi ve artıyla bir dakika için gereken doğru sayısını ayarlayın.'],
    [965,185,312,72,'Günlük kazanç','İkinci satırda eksi ve artıyla günlük kazanç sınırını ayarlayın. Değişikliği sayfanın altındaki Kaydet ile uygulayın.'],
    [38,321,247,72,'Tüm soru ayarları','Soru bankasını ve diğer soru kurallarını açın.'],
    [965,95,72,72,"Bir dakika için doğru sayısı · Azalt","“Bir dakika için doğru sayısı” satırında değeri azaltmak için soldaki eksiye basın."],
    [1205,95,72,72,"Bir dakika için doğru sayısı · Artır","“Bir dakika için doğru sayısı” satırında değeri artırmak için sağdaki artıya basın."],
    [965,185,72,72,"Günlük kazanç · Azalt","“Günlük kazanç” satırında değeri azaltmak için soldaki eksiye basın."],
    [1205,185,72,72,"Günlük kazanç · Artır","“Günlük kazanç” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  W('banka aktar','w-50','Soru bankasını açın',[
    [38,991,181,72,'Soru ekle','Yeni bir soru yazmak için + Soru ekle’ye basın.'],
    [230,991,171,72,'Toplu ekle','Birden çok soruyu yapıştırmak veya dosyadan almak için ikinci düğmeyi seçin.'],
    [414,991,284,72,'Excel şablonu kaydet','Boş tabloyu buradan alın. Sağındaki Tümünü sil düğmesi bankayı temizler.'],
    [236,1603,378,72,'Çözülenleri sıfırla','Aynı soruları yeniden sordurmak için bu düğmeyi kullanın.'],
    [709,991,179,72,'Tümünü sil','Bankanın tamamını silmek istiyorsanız bu düğmeyi kullanın. Tek soru için satırındaki Sil’i seçin.'],
    [38,1126,1159,72,'Soru ara','Sorunun metninden bir bölüm yazın.'],
    [1028,1216,148,72,'Düzenle','Bu satırdaki soruyu düzenleyin.'],
    [1188,1216,88,72,'Sil','Yalnız bu satırdaki soruyu kaldırın.'],
    [448,1324,136,72,'Önceki','Önceki sonuç sayfasına dönün. Tek sayfada bu düğme pasiftir.'],
    [723,1324,143,72,'Sonraki','Sonraki sonuç sayfasına geçin. Tek sayfada bu düğme pasiftir.'],
    [38,1603,187,72,'İsteği kapat','Çocuğun yeni soru isteğini karşılayınca bildirimi kapatın.']
  ]);
  W('sinav oturum','w-59','Deneme sınavını planlayın',[
    [1085,410,58,36,'Deneme sınavını etkinleştir','Anahtarı açın.'],
    [934,462,210,110,"Süre ve soru sayısı","İlk satırdan dakika, ikinci satırdan soru sayısı seçin."],
    [312,781,708,58,'Tarih ve saat','Planlı sınav için ileri bir tarih ve saat girin.'],
    [1026,780,119,60,'Sınav ekle','Bu düğmeyle takvime ekleyip kaydedin.'],
    [310,254,134,54,'Sınavı başlat','Yalnız hemen başlatmak istediğinizde kullanın.'],
    [1078,1018,91,50,"Kaydet","Sınav ayarlarında değişiklik yaptıktan sonra sağ alttaki Kaydet’e basın. Örnekte kaydedilmemiş değişiklik yok."],
    [935,464,48,48,"Sınav süresi · Azalt","Bu örnekte en düşük değere ulaşıldığı için eksi düğmesi soluk. “Sınav süresi” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,464,48,48,"Sınav süresi · Artır","“Sınav süresi” satırında değeri artırmak için sağdaki artıya basın."],
    [935,524,48,48,"Soru sayısı · Azalt","Bu örnekte en düşük değere ulaşıldığı için eksi düğmesi soluk. “Soru sayısı” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,524,48,48,"Soru sayısı · Artır","“Soru sayısı” satırında değeri artırmak için sağdaki artıya basın."]
  ]);
  W('sinav:4,8 oturum:3','w-59','LGS ayarlarına giriş',[
    [303,890,245,59,'LGS denemesi','Programlanmış sınavlardan aşağı kaydırın. LGS formu ve kapsamı bu başlık altında açılır.']
  ],true);
  W('kutuphane aktar:1,2,3 yedek:4','w-73','Kütüphane sekmeleri',[
    [286,128,116,52,'Ders Arşivi','Eklenen içeriği dersine göre bulun.'],
    [406,128,160,52,'Onay Bekleyenler','Çocuğa açmadan önce paketi burada inceleyin.'],
    [570,128,109,52,'İçerik Ekle','Dosyayı veya paketi eklemek için bu sekmeyi seçin.'],
    [683,128,132,52,'Soru Bankam','Kendi sorularınızı buradan açın.'],
    [820,128,136,52,'Diğer İçerikler','Kitap ve diğer kaynaklara geçin.'],
    [958,128,89,52,'Araçlar','Kütüphane yedeği ve sorunlu dosyalar için bu sekmeye geçin.']
  ]);
  W('kutuphane:5','w-50','İşlenen konuları bulun',[
    [1193,38,84,72,'Öğrenilen konular ve soru kapsamı','Yalnız işlenen konulardan soru sormak için sağ üstteki anahtarı açın. Sınıf süzgecini kullanmak için anahtarı kapatın.'],
    [69,722,33,33,'Kütüphanedeki konular','Dersin sağındaki oka basıp listeyi açın. İşlediğiniz konunun yanındaki kutuyu işaretleyin. Bu örnekte konu Kesirler.',[8,527,445,272]],
    [38,235,238,72,'Tüm sınıflar','Sınıf filtresini kaldırın.'],
    [288,235,238,72,'5. sınıf','Örnekte yalnız 5. sınıfı seçer. Siz çocuğunuzun sınıfını seçin.'],
    [38,565,33,33,'Sınıfın tamamı','Sınıftaki tüm konular işlendiyse bu kutuyu seçin.',[8,527,445,272]],
    [57,650,33,33,'Dersin tamamı','Dersin bütün konularını tek seferde işaretleyin.',[8,527,445,272]],
    [1226,646,42,40,'Konuları göster','Ders satırının sağındaki oka basarak konuları açın veya daraltın.']
  ]);
  W('rapor','w-91','Raporu okuyun',[
    [288,114,226,49,"Rapor dönemi","Son 7 gün veya Son 30 gün’ü seçin."],
    [305,476,370,54,'Saatlik kullanım','Günün hangi saatinde kullanım arttığını buradan inceleyin.'],
    [760,824,133,55,'Tümünü gör','Son olayların tamamına ulaşın.'],
    [288,114,106,49,"Son 7 gün","Bir haftalık sonuçları görmek için Son 7 gün’ü seçin."],
    [401,114,113,49,"Son 30 gün","Otuz günlük sonuçları görmek için Son 30 gün’ü seçin."]
  ]);
  W('rapor:7,11 calisma','w-82','Öğrenme verileri',[
    [288,114,226,49,"Dönem seçimi","Öğrenme sayfasında 7 veya 30 günlük dönemi seçin."],
    [303,494,843,60,'Konu karşılaştırması','Tekrar gereken konular ile güçlü konuları yan yana inceleyin.'],
    [303,603,352,55,'Çalışma önceliği','Öncelikli konular burada görünür.'],
    [288,114,106,49,"Son 7 gün","Bir haftalık sonuçları görmek için Son 7 gün’ü seçin."],
    [401,114,113,49,"Son 30 gün","Otuz günlük sonuçları görmek için Son 30 gün’ü seçin."]
  ]);
  W('bildirim','w-98','Olayları güncelleyin',[
    [310,166,107,58,'Yenile','Bildirimler sayfasında son olayları getirin. Kayıt yoksa liste boş kalır.']
  ]);
  W('mesaj','w-105','Sohbeti başlatma',[
    [289,149,299,87,"Sohbetler","Sohbetler listesinde cihazın adını seçin. Bu örnekte liste boş. Önce eşleştirmeyi tamamlayın."],
    [604,149,564,70,"Konuşma alanı","Cihazı seçmeden önce burada “Bir sohbet seçin” yazar. Cihaz seçildiğinde mesajlar bu bölümde görünür."]
  ],true);
  W('destek bildirim:2,3','w-114','Sağlık, geri bildirim ve rapor',[
    [1059,172,84,48,"Yenile","Cihaz Sağlığı’nın son durumunu alın."],
    [312,575,393,49,"Geri bildirimler","Önce çocuğun mesajlarını inceleyin. Okundu işaretleme ve temizleme ayrı işlemlerdir."],
    [312,850,830,95,"Ne oldu?","Kısa bir açıklama girin. PIN veya özel bilgi yazmayın."],
    [313,960,142,48,"Raporu hazırla","Ne oldu? alanının hemen altındaki Raporu hazırla’ya basın. Paylaşmadan önce dosyanın içeriğini kontrol edin."],
    [1078,1018,91,50,'Kaydet','Değişiklik yaptıktan sonra sağ alttaki Kaydet’e basın. Bekleyen değişiklik yoksa düğme soluk görünür.'],
    [313,576,210,48,"Tümünü okundu işaretle","Tüm geri bildirimleri okundu olarak işaretler."],
    [531,576,174,48,"Okunanları temizle","Yalnız okunmuş bildirimler temizlenir. Düğme soluksa önce ilgili bildirimi okundu olarak işaretleyin."]
  ]);
  W('profil','w-122','Aile profillerini yönetin',[
    [944,211,100,48,"Düzenle","Mevcut çocuk profilini değiştirmek için adının sağındaki Düzenle’yi seçin."],
    [308,404,840,273,'Yeni çocuk bilgileri','Adı, yaşı ve ergen kilidi seçimini girin.'],
    [312,686,116,48,"Çocuk Ekle","Yeni profili listeye ekleyin."],
    [1016,869,128,48,"PIN Değiştir","Bir ebeveynin PIN’ini değiştirmek için kendi satırındaki düğmeyi seçin."],
    [1052,211,90,48,"Arşivle","Profili etkin listeden çıkarmak için doğru çocuğun satırındaki Arşivle’yi kullanın. Kalıcı silme ayrı işlemdir."],
    [309,825,201,101,'Ebeveynler','Ebeveynler listesinin hemen altındaki Ebeveyn Ekle formuna kaydırın. Adı ve rolü seçin, PIN alanlarını doldurun.'],
    [312,439,830,48,"Çocuk adı","Çocuk Ekle bölümünün ilk kutusuna yeni profilin adını yazın."],
    [312,533,830,48,"Yaş","İkinci kutuya çocuğun yaşını girin."],
    [312,627,830,48,"Ergen kilidi","Çocuk Ekle’nin üstündeki açılır listeden ergen kilidi tercihini seçin."]
  ]);
  W('gorunum profil:3,10','w-130','Dil, görünüm ve sayaç',[
    [310,372,205,56,'Türkçe','Dil bölümünden Türkçe’yi seçin. Dil seçimi hemen uygulanır.'],
    [310,544,332,55,'Görünüm','Açık veya Koyu düğmesine basarak temayı seçin.'],
    [1085,662,58,36,'Kalan süre sayacı','Sayacı göstermek için satırın sağındaki anahtarı kullanın.'],
    [309,885,836,115,'Yaş grubu','Yaşa göre otomatiği veya uygun yaş grubunu seçip kaydedin.'],
    [1078,1018,91,50,"Kaydet","Aile ve Çocuk bölümündeki yaş grubu değişikliğini sağ alttaki Kaydet ile uygulayın."],
    [312,264,202,48,"Deutsch","Panel dilini değiştirmek için “Deutsch” düğmesine basın."],
    [522,264,202,48,"English","Panel dilini değiştirmek için “English” düğmesine basın."],
    [732,264,202,48,"Español","Panel dilini değiştirmek için “Español” düğmesine basın."],
    [942,264,202,48,"Français","Panel dilini değiştirmek için “Français” düğmesine basın."],
    [312,320,202,48,"日本語","Panel dilini değiştirmek için “日本語” düğmesine basın."],
    [522,320,202,48,"한국어","Panel dilini değiştirmek için “한국어” düğmesine basın."],
    [732,320,202,48,"Português","Panel dilini değiştirmek için “Português” düğmesine basın."],
    [942,320,202,48,"Русский","Panel dilini değiştirmek için “Русский” düğmesine basın."],
    [312,551,160,48,"Açık görünüm","Açık renkleri kullanmak için Görünüm altında Açık’a basın."],
    [480,551,160,48,"Koyu görünüm","Koyu renkleri kullanmak için Görünüm altında Koyu’ya basın."],
    [312,894,202,48,"Yaşa göre otomatik","Yaş grubu altında “Yaşa göre otomatik” seçeneğine basın. Ardından Kaydet’i seçin."],
    [522,894,202,48,"5–7 yaş","Yaş grubu altında “5–7 yaş” seçeneğine basın. Ardından Kaydet’i seçin."],
    [732,894,202,48,"8–11 yaş","Yaş grubu altında “8–11 yaş” seçeneğine basın. Ardından Kaydet’i seçin."],
    [942,894,202,48,"12–14 yaş","Yaş grubu altında “12–14 yaş” seçeneğine basın. Ardından Kaydet’i seçin."],
    [312,950,202,48,"15–18 yaş","Yaş grubu altında “15–18 yaş” seçeneğine basın. Ardından Kaydet’i seçin."]
  ]);
  W('pin yedek','w-138','PIN ve kurtarma kodu',[
    [312,257,830,49,"Mevcut PIN","Önce geçerli ebeveyn PIN’ini girin."],
    [312,351,830,48,"Yeni PIN","Yeni PIN’i bu alana yazın. Bir altındaki PIN’i tekrar girin alanına aynı rakamları yazın."],
    [312,505,130,48,"PIN’i değiştir","İki girişi kontrol ettikten sonra onaylayın."],
    [310,839,207,54,'Kurtarma kodu oluştur','Kurtarma kodu bölümünde PIN’i tekrar girip bu düğmeyi kullanın.'],
    [302,973,303,56,'Şifreli aile yedeği','Yedekleme ve geri yükleme alanları bu başlığın devamındadır.'],
    [311,776,834,52,'Kurtarma için ebeveyn PIN’i','Kurtarma kodu bölümünde kendi PIN’inizi girin. Ardından Kurtarma kodu oluştur’a basın.'],
    [312,445,830,48,"Yeni PIN tekrarı","İkinci kez aynı yeni PIN’i girin. Ardından PIN’i değiştir’e basın."]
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
  W('kurulum','wk-19',"İlk kurulum · Ebeveyn PIN’i",[
    [38,218,945,72,"PIN","İlk kutuya ebeveyn PIN’ini girin. İkinci kutuya aynısını yazarak Devam’a basın."],
    [38,358,945,72,"Tekrar","İlk kutuya ebeveyn PIN’ini girin. İkinci kutuya aynısını yazarak Devam’a basın."],
    [38,486,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,486,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('kurulum:3,8 gunluk:7','wk-46',"İlk kurulum · Günlük plan",[
    [671,167,72,72,"Günlük süreyi azalt","İlk kurulumun günlük dakikasını azaltın."],
    [911,167,72,72,"Günlük süreyi artır","Her gün verilen süre satırındaki artı düğmesiyle günlük süreyi artırın."],
    [671,257,72,72,"Üst sınırı azalt","Bu satırda eksiyle değeri azaltın. Günlük süreyi ve ödüllerle çıkılabilecek üst sınırı ayrı belirleyin. Uyku saatlerini ve kullanılmayan sürenin havuza aktarılmasını kontrol edip Devam’a basın."],
    [911,257,72,72,"Üst sınırı artır","Bir günde en fazla satırındaki artı düğmesiyle ödüller dahil günlük üst sınırı artırın."],
    [899,347,84,72,"Uyku saati","Günlük süreyi ve ödüllerle çıkılabilecek üst sınırı ayrı belirleyin. Uyku saatlerini ve kullanılmayan sürenin havuza aktarılmasını kontrol edip Devam’a basın."],
    [38,476,240,72,"Başlangıç","Günlük süreyi ve ödüllerle çıkılabilecek üst sınırı ayrı belirleyin. Uyku saatlerini ve kullanılmayan sürenin havuza aktarılmasını kontrol edip Devam’a basın."],
    [296,476,240,72,"Bitiş","Günlük süreyi ve ödüllerle çıkılabilecek üst sınırı ayrı belirleyin. Uyku saatlerini ve kullanılmayan sürenin havuza aktarılmasını kontrol edip Devam’a basın."],
    [899,566,84,72,"Süre havuzu","Günlük süreyi ve ödüllerle çıkılabilecek üst sınırı ayrı belirleyin. Uyku saatlerini ve kullanılmayan sürenin havuza aktarılmasını kontrol edip Devam’a basın."],
    [38,693,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,693,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('odul:1,2','wk-54',"İlk kurulum · Soru ödülü",[
    [671,167,72,72,"Doğru sayısını azalt","Bu satırda eksiyle değeri azaltın. Bir dakikanın kaç doğru cevapla kazanılacağını ve bir günde en fazla kaç dakika kazanılabileceğini belirleyin. Devam’a basın."],
    [911,167,72,72,"Doğru sayısını artır","Bu satırda artıyla değeri artırın. Bir dakikanın kaç doğru cevapla kazanılacağını ve bir günde en fazla kaç dakika kazanılabileceğini belirleyin. Devam’a basın."],
    [671,257,72,72,"Günlük sınırı azalt","Bu satırda eksiyle değeri azaltın. Bir dakikanın kaç doğru cevapla kazanılacağını ve bir günde en fazla kaç dakika kazanılabileceğini belirleyin. Devam’a basın."],
    [911,257,72,72,"Günlük sınırı artır","Bu satırda artıyla değeri artırın. Bir dakikanın kaç doğru cevapla kazanılacağını ve bir günde en fazla kaç dakika kazanılabileceğini belirleyin. Devam’a basın."],
    [38,544,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,544,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('web:2,4,6 oyun:5','wk-61',"İlk kurulum · İnternet",[
    [899,187,84,72,"Web koruması","Web koruması, güvenli arama ve yeni uygulamalar için tercihlerinizi ayrı ayrı seçin. Devam’a basın."],
    [899,296,84,72,"Güvenli arama","Arama sonuçlarını süzmek için web korumasını ve bu anahtarı açın."],
    [899,414,84,72,"Yeni uygulamalar","Web koruması, güvenli arama ve yeni uygulamalar için tercihlerinizi ayrı ayrı seçin. Devam’a basın."],
    [38,596,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,596,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('kurulum:4 koruma:2','wk-69',"İlk kurulum · Koruma",[
    [899,275,84,72,"Güvenli Mod","Servis durumunu okuyun. Güvenli Mod seçeneği desteklenen bilgisayarda görünür. Hesap değişikliği ve oturum kapanışı açıklamasını okuyup Devam’a basın."],
    [38,411,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,411,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('esle:1,2,6','wk-76',"İlk kurulum · Telefon bağlantısı",[
    [38,200,216,72,"Telefonu bağla","İki cihazı aynı ağa alın. Telefonu bağla’ya basın ve telefonun Cihaz Ekle ekranını açın. Daha sonra bağlamak isterseniz Şimdilik atla’yı seçebilirsiniz."],
    [38,372,106,72,"Geri","Bir önceki ekrana dönün."],
    [665,372,167,72,"Şimdilik atla","İki cihazı aynı ağa alın. Telefonu bağla’ya basın ve telefonun Cihaz Ekle ekranını açın. Daha sonra bağlamak isterseniz Şimdilik atla’yı seçebilirsiniz."],
    [850,372,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W('cocuk calisma:3,4,9','windows-soru-coz','Çocuğun soru ekranı',[
    [276,31,545,118,'Kazanma kuralı','Bir dakika için gereken doğru sayısını soru ekranının üstünde okuyun.'],
    [1165,32,325,111,'Günlük ödül','Bugün kazanılan süreyi ve bir sonraki dakikaya ilerlemeyi kontrol edin.'],
    [248,576,1104,214,"Cevap seçenekleri","Soruyu okuyun ve seçtiğiniz şıkkın üzerine basın."],
    [248,577,538,92,"A · 14 cm","Örnekteki dört yanıttan birini seçin. A seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [812,577,540,92,"B · 12 cm","Örnekteki dört yanıttan birini seçin. B seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [248,695,538,92,"C · 7 cm","Örnekteki dört yanıttan birini seçin. C seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [812,695,540,92,"D · 10 cm","Örnekteki dört yanıttan birini seçin. D seçeneğini işaretlemek için bu düğmeyi kullanın."]
  ]);

  source("android-panel","ekranlar/android-panel.png?v=20261216j",824,1750,[0,0,824,1750],"Ebeveyn paneli ve eksik adımlar");
  source("android-kurallar","ekranlar/android-kurallar.png?v=20261216j",824,636,[0,0,824,636],"Kurallar özeti");
  mobile('android-cocuk-ana','Çocuğun ana ekranı');
  source("android-odul-kurali","ekranlar/android-odul-kurali.png?v=20261216j",824,1358,[0,0,824,1358],"Ödül kuralı ve sayaç kapalıyken");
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
  source("a-92","ekranlar/a-92.png?v=20261216j",824,1230,[0,0,824,1230],"Profilde ebeveyn araçları");
  source("a-100","ekranlar/a-100.png?v=20261216k",824,2264,[0,0,824,2264],"Ortak telefonda süre ve gece modu");
  source("a-110","ekranlar/a-110.png?v=20261216k",824,1366,[0,0,824,1366],"Erişilebilirlik seçeneklerini kaydetme");
  source("a-119","ekranlar/a-119.png?v=20261216j",824,1632,[0,0,824,1632],"Ek özellikler");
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
  frame('ev-112','TV seçimi',[1276,81,448,931]);
  frame('ev-118','Telefon işlemleri',[1276,81,448,931]);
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
    quiz:[32,73,760,123,"Sorular","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    share:[32,212,760,155,"Paylaşım","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    agreement:[32,383,760,123,"Aile anlaşması","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    league:[32,522,760,123,"Aile ligi","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    invite:[32,661,760,123,"Arkadaş ailesine öner","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    extra:[32,800,760,123,"Ek özellikler","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    settings:[32,939,760,123,"Ayarlar","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."],
    help:[32,1078,760,123,"Yardım","Profil’de Ebeveyn araçları’na kaydırın. Telefonda görünen seçenekler cihaz rolüne ve açılan özelliklere göre değişir."]
  };
  const more = {
    back:[16,4,96,96,"Geri","Bir önceki ekrana dönün."],
    focus:[664,375,104,64,"Odak modu","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,336,746,136]],
    pool:[664,506,104,64,"Hafta sonu havuzu","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,467,746,136]],
    study:[664,631,104,64,"Çalışma planı","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,592,746,136]],
    gate:[664,757,104,64,"Ödev kapısı","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,718,746,136]],
    tasks:[664,888,104,64,"Gerçek hayat görevleri","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,849,746,136]],
    exam:[664,1019,104,64,"Sınav modu","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,980,746,136]],
    agreement:[664,1273,104,64,"Aile anlaşması","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,1234,746,136]],
    league:[664,1404,104,64,"Aile ligi","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,1365,746,136]],
    invite:[664,1535,104,64,"Arkadaş ailesine öner","Profil → Ek özellikler’de kullanacağınız özelliğin anahtarını açın. Özelliğin ayrıntılarını kendi sayfasından ayarlayın. Cihazın rolüne göre seçenekler değişir.",[39,1496,746,136]]
  };
  A('kurulum profil:6 paylasim:1','ak-22','Telefonun rolünü seçin',[
    [1300,268,391,47,'Çocuğun telefonu','Cihaz yalnızca çocuğunuza aitse ilk satırı seçin.'],
    [1300,326,391,47,'Ortak kullanılan telefon','Telefonu çocuğa zaman zaman veriyorsanız ikinci satırı seçin.'],
    [1300,384,391,47,'Ebeveynin telefonu','Kendi yönetim telefonunuz için son satırı seçin.'],
    [1585,551,121,55,'Devam et','Seçiminizden sonra Devam et’e dokunun.'],
    [1298,552,76,48,'Geri','Önceki adıma dönün.']
  ]);
  A('kurulum:3,11 gunluk:7 uyku:4','ak-51','İlk kurulumdaki süreler',[
    [1299,294,252,58,'Günlük süre','Eksi ve artı ile başlangıç süresini ayarlayın.'],
    [1299,382,252,56,'Günlük üst sınır','Ödüller dahil günlük tavanı değiştirin.'],
    [1640,449,65,43,'Uyku saati','Anahtarı açın. Altındaki başlangıç ve bitişi kontrol edin.'],
    [1299,507,252,166,'Başlangıç ve bitiş','Saatlerin iki yanındaki düğmelerle uyku aralığını seçin.'],
    [1579,748,122,52,'Devam et','Süreleri kontrol edip sonraki adıma geçin.'],
    [1643,685,58,37,'Kullanılmayan süreyi biriktir','Artan süreyi havuza aktarmak için bu anahtarı açın.'],
    [1300,298,60,50,"Günlük süre · Eksi","“Günlük süre” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,252,304,205]],
    [1486,298,60,50,"Günlük süre · Artı","“Günlük süre” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,252,304,205]],
    [1300,386,60,50,"Günlük üst sınır · Eksi","“Günlük üst sınır” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,252,304,205]],
    [1486,386,60,50,"Günlük üst sınır · Artı","“Günlük üst sınır” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,252,304,205]],
    [1300,531,60,50,"Uyku başlangıcı · Eksi","“Uyku başlangıcı” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,490,304,209]],
    [1486,531,60,50,"Uyku başlangıcı · Artı","“Uyku başlangıcı” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,490,304,209]],
    [1300,619,60,50,"Uyku bitişi · Eksi","“Uyku bitişi” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,490,304,209]],
    [1486,619,60,50,"Uyku bitişi · Artı","“Uyku bitişi” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,490,304,209]]
  ]);
  A('kurulum:12 odul:3','ak-58','İlk kurulumdaki ödül',[
    [1299,369,252,56,'Gereken doğru sayısı','Bir dakika için gereken doğru sayısını ayarlayın.'],
    [1299,478,252,57,'Günlük ödül tavanı','Soruyla kazanılabilecek toplam süreyi seçin.'],
    [1585,549,123,54,'Devam et','Özet satırını kontrol edip devam edin.'],
    [1643,251,58,37,'Soru çözerek süre kazanma','Çocuğun doğru cevaplarla süre kazanabilmesi için anahtarı açın.'],
    [1300,370,60,50,"Gereken doğru sayısı · Eksi","“Gereken doğru sayısı” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,342,298,205]],
    [1486,370,60,50,"Gereken doğru sayısı · Artı","“Gereken doğru sayısı” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,342,298,205]],
    [1300,480,60,50,"Günlük ödül tavanı · Eksi","“Günlük ödül tavanı” satırında değeri azaltmak için soldaki eksiye dokunun.",[1283,342,298,205]],
    [1486,480,60,50,"Günlük ödül tavanı · Artı","“Günlük ödül tavanı” satırında değeri artırmak için sağdaki artıya dokunun.",[1283,342,298,205]]
  ]);
  A('kurulum:5,9 koruma','izin','İzinleri doğrulayın',[
    [86,518,910,323,'Kullanım erişimi','Satırın sağındaki izin durumuna bakın. Eksikse ilgili sistem ayarından izin verin.'],
    [86,908,910,327,'Üstte gösterme','Kilit ekranının gösterilebilmesi için bu satırı kontrol edin.'],
    [86,1300,910,347,'Bildirim izni','Hatırlatmalar görünmüyorsa bildirimlerin durumuna bakın.'],
    [86,1722,910,358,'Pil optimizasyonu','Arka plan kesintilerinde bu kartın yönlendirmesini izleyin. Görselde izinler verilmiş olabilir.']
  ]);
  A('abonelik','ev-20','Abonelik seçeneklerini bulun',[
    [1303,546,394,43,'Satın almayı geri yükle','Aboneliğiniz varsa aynı mağaza hesabıyla satın almayı geri yükleyin.'],
    [1303,604,394,43,'Aile aboneliğine katıl','Yeni cihazı mevcut aileye eklemek için bu ayrı seçeneği kullanın.'],
    [1394,666,213,38,'Uygulama inceleme erişimi','Uygulama incelemesi için ayrılan giriştir. Satın aldığınız aboneliği geri yüklemek için ilk düğmeyi kullanın.']
  ]);
  A('bugun hediye','android-panel',"Ebeveyn paneli ve eksik adımlar",[
    [32,1201,760,171,"Zaman Yönetimi","Günlük plan ve kural ayrıntıları için Zaman Yönetimi’ni açın."],
    [32,680,760,244,"Bugünkü kullanım","Günlük özette kullanılan süreyi ve toplam bütçeyi okuyun."],
    [32,941,760,178,"Bonus süre","Ek süreyi bu kartta kontrol edin. Süre hediye et kartı için aşağı kaydırın."],
    [32,1388,372,171,"Uygulama Yönetimi","Sınırlı ve engelli uygulamalar için Uygulama Yönetimi’ni açın."],
    [420,1388,372,171,"Raporlar","Kullanım geçmişini incelemek için Raporlar’a geçin."],
    [32,1575,760,155,"Öğrenme","Soru ve sınav sonuçlarını görmek için Öğrenme’yi açın."]
  ]);
  A('pin:4,5,7 kurulum:6','android-panel',"Ebeveyn paneli ve eksik adımlar",[
    [32,339,760,123,"PIN kurtarma kodu","İlk kurulumda atlandıysa PIN kurtarma kodu satırındaki Tamamla’ya dokunun. Kodu güvenli yerde saklayın."],
    [32,474,760,123,"Diğer cihazlar","Eşleştirmeyi ertelediyseniz bu satıra dokunarak devam edin."]
  ]);
  A('pin koruma:8,12,13,14,16,17 profil:11 gorunum:2,3,4,10','a-92','Profilde Ayarlar’ı bulun',[profile.settings,...Object.values(profile).filter(p=>p!==profile.settings)],true);
  A('profil','yas','Yaş ve ekran tarzı',[
    [76,556,920,166,'Yaş','Profil → Ayarlar’da çocuğun yaşını bu alana girin.'],
    [852,872,155,105,'Önerilen modu kullan','Yaşa göre öneri almak için Önerilen modu kullan satırının sağındaki anahtarı açın.'],
    [76,1286,920,185,'Yaş grubu seçimi','Otomatik veya elle seçeceğiniz yaş grubu için bu listeyi açın.'],
    [76,1500,920,191,'Ergen kilidi','Kapalı, açık veya otomatik seçimini bu listeden yapın.']
  ]);
  A('gorunum','a-110',"Erişilebilirlik seçeneklerini kaydetme",[
    [664,208,104,64,"Erişilebilirlik","Profil → Ayarlar’da Dil bölümünün altına kaydırın. Seçenekler soluksa önce Erişilebilirlik ayarlarını kullan anahtarını açın.",[36,184,752,112]],
    [664,320,104,64,"Disleksi dostu yazı tipi","Erişilebilirlik açıkken Disleksi dostu yazı tipi satırının sağındaki anahtarı açın. Alttaki Kaydet’e dokunun.",[36,296,752,112]],
    [664,432,104,64,"Hareketleri azalt","Hareketleri azalt satırının sağındaki anahtarı açın. Tercihinizi bu bölümün altındaki Kaydet düğmesiyle kaydedin.",[36,408,752,112]],
    [664,544,104,64,"Yüksek kontrast","Yüksek kontrast satırındaki anahtarı açın ve Kaydet’e dokunun.",[36,520,752,112]],
    [664,656,104,64,"Renkleri ayırt etme paleti","Renkleri ayırt etme paleti satırının sağındaki anahtarı açın ve Kaydet’e dokunun.",[36,632,752,112]],
    [80,831,48,48,"1,0×","Standart boyut için 1.0× yanındaki daireyi seçin. Ardından Kaydet’e dokunun.",[52,773,342,455]],
    [80,935,48,48,"1,25×","Yazıyı yüzde 25 büyütmek için 1.25× yanındaki daireyi seçin ve Kaydet’e dokunun.",[52,773,342,455]],
    [80,1039,48,48,"1,5×","Yazıyı yüzde 50 büyütmek için 1.5× yanındaki daireyi seçin ve Kaydet’e dokunun.",[52,773,342,455]],
    [80,1143,48,48,"2,0×","Yazıyı iki kat büyütmek için 2.0× yanındaki daireyi seçin ve Kaydet’e dokunun.",[52,773,342,455]],
    [56,1243,194,80,"Kaydet","Yazı boyutu seçeneklerinin hemen altındaki Kaydet’e dokunun. Bu tercihler yalnızca bu cihazda geçerlidir."]
  ]);
  A('gunluk uyku:1,6 oyun:1,3 odak:1,2','limit','Kural ayrıntıları',[
    [76,813,924,170,'Dakika','Günlük toplam süre kartına istediğiniz dakikayı yazın. Bu alana 0 yazarsanız süre sınırı kalkar.'],
    [76,1018,924,152,'Kaydet','Yeni günlük toplamı bu düğmeyle kaydedin.'],
    [694,1251,310,136,'Haftalık tavan','Günlere ayrı süre yazmak için bu satırdaki Ayrıntıyı aç’a dokunun.',[21,1211,1038,200]],
    [694,1484,310,136,'Gece modu','Uyku saatlerini girmek için Gece modu satırını açın.',[21,1444,1038,200]],
    [694,1716,310,136,'Odak modu','Odak süresi ve ödül ayarları için bu satırı açın.',[21,1676,1038,200]],
    [694,1948,310,136,'Uygulama süre limitleri','Tek bir uygulamanın günlük süresini değiştirmek için son satırı açın.',[21,1908,1038,200]],
    [795,423,197,135,'Daralt','Günlük toplam süre bölümünü daraltır. Kayıtlı sınırı değiştirmez.']
  ]);
  A('gunluk:6,5,10 uyku:2 bugun:8','a-19','Zaman Yönetimi’nden kurallara geçin',[
    [110,155,246,50,"Günlük, haftalık veya aylık","Önce görmek istediğiniz dönemi seçin."],
    [447,317,86,52,'Düzenle','Uygulama limitlerini değiştirmek için Düzenle’ye dokunun.'],
    [128,758,383,73,'Tüm kural ayrıntıları','Haftalık plan veya uyku ayarları için bu düğmeyle ayrıntılara geçin.'],
    [110,155,78,50,"Günlük","Günlük süreyi görmek için soldaki Günlük seçeneğine dokunun."],
    [197,155,84,50,"Haftalık","Haftalık süreyi görmek için ortadaki Haftalık seçeneğine dokunun."],
    [290,155,66,50,"Aylık","Aylık süreyi görmek için sağdaki Aylık seçeneğine dokunun."]
  ]);
  A('uyku bugun:11','android-kurallar',"Kurallar özeti",[
    [32,75,760,123,"Haftalık program ve uyku","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."],
    [32,214,760,123,"Günlük limit","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."]
  ]);
  A('takvim bugun:3','hizli','Zaman ayarlarına giriş',[quick.time],true);
  A('takvim:1,2,3,4,5','a-19','Takvime ulaşın',[
    [128,758,383,73,'Tüm kural ayrıntıları','Bu düğmeye dokunun. Açılan ekranda Profil takvimi veya Misafir modu kartına kadar aşağı kaydırın.']
  ],true);
  A('oyun','uygulama','Uygulama Yönetimi',[
    [42,397,180,136,'İzinli','Kurala takılmadan açılabilen uygulamaları kontrol edin.'],
    [242,397,199,136,'Sınırlı','Süre sınırı olan uygulamalar için bu sekmeyi seçin.'],
    [460,397,221,136,'Engelli','Engellenen uygulamalar için bu sekmeyi seçin.'],
    [44,1674,992,132,"Tüm kural ayrıntıları","Uygulama eklemek veya kuralları değiştirmek için ayrıntılara geçin."],
    [44,1406,992,234,"Paylaşım","Telefonu çocuk ve ebeveyn birlikte kullanıyorsa paylaşım ayarlarını buradan açın."]
  ]);
  A('oyun:5,6,8','hizli','Uygulama ayarlarına giriş',[quick.app],true);
  A('web','ak-66','Kurulumdaki web ayarları',[
    [1643,259,58,37,'Web koruması','Web filtresini açın. Gerekli VPN iznini onaylayın.',[1284,225,434,226]],
    [1643,325,58,37,'Güvenli arama','Arama sonuçlarını filtrelemek için bu anahtarı kullanın.',[1284,225,434,226]],
    [1643,385,58,37,'Yeni uygulamalar','Yeni uygulamalar siz onaylayana kadar kapalı kalsın istiyorsanız bu anahtarı açın.',[1284,225,434,226]],
    [1290,436,412,190,'İletişim uygulamaları','Bu bölümde uygun uygulamalar varsa hangilerinin erişilebilir kalacağını belirleyin.'],
    [1580,623,122,54,'Devam et','İnternet ayarlarını kontrol edip sonraki adıma geçin.']
  ]);
  A('web:2,5,6,7 oyun:5','android-kurallar',"Kurallar özeti",[
    [32,353,760,123,"Kurulum izni","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."],
    [32,492,760,123,"İnternet filtresi","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."]
  ]);
  A('paylasim','a-100',"Ortak telefonda süre ve gece modu",[
    [664,372,104,64,"Paylaşım modu","Profil → Paylaşım’da Paylaşım modu açık anahtarını açın. Uygulama ve süre seçenekleri etkinleşir. Tercihlerinizi Kaydet ile saklayın."],
    [56,605,712,80,"Engelli uygulama ekle","Paylaşım modunu açın. Engelli uygulama ekle’ye dokunun ve engelleyeceğiniz uygulamayı seçin."],
    [56,894,712,80,"İzin verilen uygulama ekle","Çocuğa açık uygulamalar altında İzin verilen uygulama ekle’ye dokunun. Liste boşken süre içinde tüm normal uygulamalar açılabilir."],
    [56,1068,712,116,"Günlük temel süre","Günlük temel süre alanına çocuğa her gün verilecek dakikayı yazın. 1 ile 1440 arasında bir değer girin."],
    [56,1254,712,116,"Ödüller dahil tavan","Soru ödülleri dahil günlük tavan alanına toplam dakika sınırını yazın. Sonra Kaydet’e dokunun."],
    [664,1504,104,64,"Biyometrik ile kilit aç","Parmak izi veya yüz ile ebeveyn oturumu açmak için anahtarı açın. Cihazda kayıtlı tüm biyometrik verilerin kimlere ait olduğunu kontrol edin."],
    [56,1900,712,80,"Kaydet","Paylaşım seçeneklerini uygulamak için Biyometrik ile kilit aç bölümünün altındaki Kaydet’e dokunun."],
    [562,2140,206,80,"Gece modu ayrıntıları","Gece modu kartındaki Ayrıntıyı aç düğmesine dokunun."]
  ]);
  A('paylasim:1,4,5','a-92','Ortak kullanım ayarlarına giriş',[profile.share],true);
  A('odul','android-odul-kurali',"Ödül kuralı ve sayaç kapalıyken",[
    [664,111,104,64,"Soru sistemi","Soru çözerek dakika kazanılmasını bu anahtarla açın."],
    [56,261,712,116,"Gereken doğru sayısı","Bir dakika için gereken doğru sayısını yazın."],
    [56,439,712,116,"Günlük dakika sınırı","Bir günde verilebilecek en yüksek ödülü dakika olarak girin."],
    [56,617,712,116,"Günlük soru sınırı","Günlük soru adedini yazın."]
  ]);
  A('yanlis','android-odul-kurali',"Ödül kuralı ve sayaç kapalıyken",[
    [56,795,712,116,"Kaç yanlışta ceza","Üst üste kaç yanlışta ceza uygulanacağını yazın. Sıfır bu kuralı kapatır."],
    [56,973,712,116,"Yanlış cezası","Kesilecek süreyi dakika olarak yazın."],
    [664,1129,104,64,"Soru başına süre sınırı","Saniye alanını görmek için anahtarı açın."],
    [56,1241,712,80,"Kaydet","Profil → Sorular’da üst sınırları girin. Sayaç kapalıyken saniye alanı görünmez. Bu bölümün altındaki Kaydet’e dokunun."]
  ]);
  A('banka aktar kutuphane ders:1,2,3,5,8 odul:7,9 sinav:4,7,8,9','a-92','Soru ve içerik ayarlarına giriş',[profile.quiz],true);
  A('gorev cocuktan:1,2','hizli','Dış dünya görevi verin',[
    [37,1153,969,316,'Dış dünya görevleri','Panelde hızlı işlemlerin altına kaydırın. Bu örnekte temel görev formu görünüyor.'],
    [69,1518,931,170,'Görev adı','Görevi kısa ve anlaşılır şekilde yazın.'],
    [69,1703,931,131,"Çocuğa ata","Önce Görev adı kutusunu doldurun. Varsa ödül seçeneklerini kontrol edin ve Çocuğa ata’ya dokunun."]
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
  A('aile:1,2,5,3,6','a-119','Aile araçlarını açın',[more.agreement,more.league,more.invite,more.back]);
  A('aile destek:2 havuz:4 ders','a-92','Ek özelliklere giriş',[profile.extra],true);
  A('rapor bildirim','karne','Rapor sekmeleri',[
    [0,399,347,135,'Haftalık','Günlük toplamlar ve karne için ilk sekmeyi seçin.'],
    [367,399,348,135,'Web / Video','Geçmişe bakmak için orta sekmeye dokunun.'],
    [733,399,347,135,'Olaylar','Kilidin neden devreye girdiğini araştırmak için son sekmeye geçin.'],
    [60,788,969,685,'Haftalık Karne','Ekran süresini, gece kullanımını ve soru sonucunu bu kartta karşılaştırın.']
  ]);
  A('rapor:7,11','a-64','Öğrenme sonuçları',[
    [110,217,419,49,"Dönem","Son 7 gün veya Son 30 gün ile dönemi değiştirin."],
    [117,307,418,126,'Soru ve doğru oranı','Çözülen soru sayısıyla doğruluk oranını birlikte okuyun.'],
    [110,217,205,49,"Son 7 gün","Bir haftalık sonuçları görmek için Son 7 gün’ü seçin."],
    [324,217,205,49,"Son 30 gün","Otuz günlük sonuçları görmek için Son 30 gün’ü seçin."]
  ]);
  A('rapor:3 bildirim:1','hizli','Raporlara ulaşın',[quick.report],true);
  A('destek','a-92','Yardım’a giriş',[profile.help],true);
  A('destek','a-128','Yardım başlıkları',[
    [112,373,408,114,'Bugün','Kullanımın nerede gösterildiğini okuyun.'],
    [112,520,408,149,'Kurallar','Ayarların nasıl kaydedildiğini kontrol edin. Hata raporu için sayfayı aşağı kaydırın.'],
    [112,676,408,135,'Sorular','Soru çözerek süre kazanma ile ilgili açıklamayı okuyun.']
  ],true);

  A('esle mesaj:5,12 bildirim:4','a-80','Cihazlara bağlanın',[
    [110,315,420,64,"Cihaz Ekle","Diğer cihazları bağla bölümünde Cihaz Ekle satırına dokunun."],
    [108,394,416,58,"Uzaktan Yönetim","Eşleştirmeden sonra hedef adının burada görünmesini bekleyin."],
    [110,497,309,60,"Manuel adres","Yalnız otomatik keşif çalışmazsa hedefin gösterdiği adres ve portu kullanın. Görseldeki değer örnektir."],
    [428,506,102,42,"Bağlan","Eşleşmiş cihazı ve adresi kontrol edip Bağlan’a dokunun."],
    [110,244,420,64,"Aileye Katıl","Mevcut aileye bu cihazdan katılmak için ilk satırı seçin."]
  ]);
  A('esle:2,7','ev-43','Kamera yerine kısa kod',[
    [1297,207,408,72,'6 haneli kısa kod','Bilgisayarda o anda görünen altı rakamı girin.'],
    [1446,284,108,48,'Onayla','Onayla’ya dokunun, sonra iki ekrandaki doğrulama kodlarını karşılaştırın.'],
    [1460,341,80,54,'Geri','Kodu onaylamadan önceki ekrana dönün.']
  ]);
  A('esle:3,8 kurulum:10','ak-82','Aileye katılın veya cihaz ekleyin',[
    [1302,343,394,50,'Aileye Katıl','Aileye katılacak cihazda ilk düğmeyi kullanın.'],
    [1302,400,394,50,'Cihaz Ekle','Ebeveyn cihazında yeni bağlantı için ikinci düğmeyi seçin.'],
    [1301,470,117,49,'Şimdilik atla','Cihazları daha sonra eşleştirmek için bu seçeneğe dokunun.'],
    [1579,470,122,50,'Devam et','Bağlantıyı tamamladığınızda etkinleşen düğmeyle ilerleyin.']
  ]);
  A('gonder mesaj','ev-92','Önce hedef cihazı seçin',[
    [1301,354,130,38,'Bilgisayar','Bilgisayar adını ve çevrimiçi durumunu kontrol edin. Bu cihazı seç’e dokunun.',[1284,257,278,150]],
    [1301,671,130,38,'Televizyon','TV’ye işlem gönderecekseniz o cihazın altındaki düğmeyi kullanın.',[1284,574,278,150]],
    [1301,829,130,38,'Telefon','Çocuğun telefonu için telefonun altındaki Bu cihazı seç’e dokunun.',[1284,732,278,150]],
    [1301,513,130,38,'İkinci ebeveyn','İkinci ebeveynin satırındaki Bu cihazı seç düğmesine dokunun.',[1284,416,278,150]],
    [1292,933,416,46,'Duyuru gönder','Önce üstteki cihaz adını kontrol edin. Duyuru yazmak için bu düğmeyi kullanın.'],
    [1292,96,82,45,'Geri','Cihaz listesinden önceki ekrana dönün.']
  ]);
  A('mesaj:2,11,12','ev-101','Bilgisayarı kilitleyin veya açın',[
    [1292,412,416,46,'İşlem hedefi','Kilit komutunu göndermeden önce adın doğru ve cihazın çevrimiçi olduğundan emin olun.'],
    [1290,900,420,46,'Cihazı şimdi kilitle','Hemen kilitlemek istiyorsanız bu satırı seçin.'],
    [1290,963,420,45,'Kilidi geçici aç','Belirli bir süre kullanım izni için alttaki satıra dokunun.'],
    [1292,96,82,45,'Geri','Cihaz listesinden önceki ekrana dönün.'],
    [1301,354,130,38,'Bu cihazı seç','Ev Bilgisayarı satırındaki seçim düğmesine dokunun.',[1284,257,278,150]],
    [1292,463,416,46,'Duyuru gönder','İşlem başlığında seçtiğiniz cihazı görüyorsanız duyuruyu buradan yazın.'],
    [1292,526,416,43,'Süre paylaş / aktar','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,589,416,43,'Soru veya mini quiz gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,651,416,43,'Görev gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,714,416,43,'Ödev gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,776,416,43,'Sınav planla','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,839,416,43,'Ödev/görev kapısını yönet','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.']
  ]);
  A('mesaj:1,6,7,8,9 gonder:1','ev-118','Telefonda işlem seçin',[
    [1292,460,416,44,'Mesaj gönder','Sohbeti destekleyen hedefte Mesaj gönder’i seçin.'],
    [1292,522,416,45,'Süre paylaş / aktar','Düğme etkin olduğunda süre paylaşımını açar. Bu örnekte işlem kullanılamıyor.'],
    [1292,585,416,44,'Soru veya mini quiz','Soru ve seçenek girişi için bu satıra geçin.'],
    [1292,647,416,45,'Görev gönder','Görev adı ve ödülünü yazacağınız formu açın.'],
    [1292,96,82,45,'Geri','Cihaz listesinden önceki ekrana dönün.'],
    [1300,348,135,48,'Bu cihazı seç','İşlem yapacağınız çocuğun telefonunu seçin.'],
    [1292,710,416,45,'Ödev gönder','Konu anlatımı ve ona bağlı sorulardan oluşan ödevi seçin.'],
    [1292,772,416,45,'Sınav planla','Tarih, saat, süre ve soru sayısını belirleyin.'],
    [1292,835,416,45,'Ödev/görev kapısını yönet','Tamamlanması gereken ödev ve görevleri seçin.'],
    [1292,897,416,45,'Cihazı şimdi kilitle','Doğru telefonu seçtiğinizi kontrol edip kilitleme komutunu verin.'],
    [1292,960,416,45,'Kilidi geçici aç','Telefondaki kilidi geçici olarak açma işlemini başlatın.']
  ]);
  A('gonder:2 hediye:5','ev-177','Kazanılan dakikayı aktarın',[
    [1294,414,406,82,'Hedef adı','Dakikayı alacak cihazın adını kontrol edin.'],
    [1298,513,298,66,'Dakika','Aktarılacak miktarı yazın. Bu işlem mevcut kazanılmış bakiyeyi kullanır.'],
    [1614,602,88,56,'Gönder','Bir kez gönderin. Sonucu beklerken aynı işlemi tekrar etmeyin.'],
    [1550,602,62,56,'Geri','Göndermeden önceki ekrana dönün.']
  ]);
  A('gonder:3','ev-128','Görev formu',[
    [1299,442,296,62,'Görev','Eşleşmiş cihaza göndereceğiniz görevi yazın.'],
    [1299,518,296,65,'Nasıl yapılacak?','Çocuğun anlayacağı kısa bir açıklama ekleyin.'],
    [1299,593,296,67,'Onay ödülü','Onayladığınızda eklenecek dakikayı girin.'],
    [1612,681,94,56,'Gönder','Hedef cihazı kontrol edip gönderin.'],
    [1550,681,62,56,'Geri','Göndermeden önceki ekrana dönün.']
  ]);
  A('gonder:4','ev-135','Mini quiz gönderin',[
    [1299,400,296,64,'Soru','Soru metnini girin.'],
    [1300,480,291,60,"1. seçenek","İlk yanıtı bu alana, ikinci yanıtı hemen alttaki kutuya yazın."],
    [1300,630,291,66,"Doğru seçenek","Doğru cevaba göre 1 veya 2 girin."],
    [1613,721,92,55,'Gönder','Soruyu ve seçimi kontrol edip gönderin.'],
    [1550,721,62,55,'Geri','Göndermeden önceki ekrana dönün.'],
    [1300,560,291,60,"2. seçenek","İkinci yanıtı girin. Bu yanıt doğruysa Doğru seçenek kutusuna 2 yazın."]
  ]);
  A('gonder:7','ev-158','Ödev ve görev kapısı',[
    [1312,474,175,40,'Kapıyı etkinleştir','Ana seçeneği etkinleştirin.'],
    [1312,524,238,40,'Bitmemiş ödevler','Serbest zamanı bekletecekse ödevleri işaretleyin.'],
    [1312,574,248,40,'Bitmemiş görevler','Dış dünya görevleri için ikinci seçimi yapın.'],
    [1613,641,92,55,'Gönder','Bu ayarı seçtiğiniz cihaza gönderin.'],
    [1550,641,62,55,'Geri','Göndermeden önceki ekrana dönün.']
  ]);
  A('gonder','ev-141','Ödev seçilemiyorsa',[
    [1290,473,411,150,'Eksik içerik uyarısı','Bu örnekte uygun konu anlatımı bulunmuyor. Kütüphaneye onaylı ve en az 10 bağlı sorusu olan bir anlatım ekleyin.'],
    [1633,630,68,49,'Geri','Seçim ekranından çıkıp içeriği tamamladıktan sonra yeniden deneyin.']
  ]);
  A('gonder:6','ev-153','Hedef cihazda sınav planlayın',[
    [1299,437,296,66,'Tarih ve saat','Gelecekte bir tarih yazın. Tarihle saatin arasına T koyun.'],
    [1299,514,296,67,'Süre','Dakikayı girin.'],
    [1299,591,296,67,'Soru sayısı','Kaç soru sorulacağını yazın.'],
    [1613,676,93,56,'Gönder','Hedefi son kez doğrulayın, sonra gönderin.'],
    [1550,676,62,56,'Geri','Göndermeden önceki ekrana dönün.']
  ]);
  A('gonder:9 rapor:10','ev-190','Haftalık analiz',[
    [1292,171,413,213,'Günler','Günlerin sürelerini karşılaştırın.'],
    [1290,396,417,151,'Hedef ve güncellik','Adı, görev sayısını ve son eşitleme bilgisini kontrol edin. Çevrimdışı cihazın verisi eksik olabilir.']
  ]);
  A('mesaj:5','ev-211','Cihazı aileden ayırma',[
    [1314,503,371,45,'Cihaz adı','Uyarıdaki adın aileden çıkarmak istediğiniz cihaza ait olduğunu doğrulayın.'],
    [1431,558,79,61,'Geri','Yanlış cihazsa Geri ile işlemi iptal edin.'],
    [1515,558,196,61,'Cihazı aileden kaldır','Yalnız bağlantıyı sonlandırmak istiyorsanız bu işlemi onaylayın.']
  ]);
  A('tv tvayar','ev-112','TV’yi telefondan seçin',[
    [1293,266,413,72,'Televizyonun adı','TV kaydının adını ve bağlantı durumunu kontrol edin. Bu örnekte cihaz çevrimdışı.'],
    [1301,354,130,38,'Bu cihazı seç','TV’ye ait düğmeye dokunun. Saat ayarları için bağlı cihazın Televizyon erişimi bölümüne geçin.',[1284,257,278,150]],
    [1292,96,82,45,'Geri','Cihaz listesinden önceki ekrana dönün.'],
    [1292,463,416,46,'Duyuru gönder','İşlem başlığında seçtiğiniz cihazı görüyorsanız duyuruyu buradan yazın.'],
    [1292,900,416,46,'Cihazı şimdi kilitle','Önce hedefin Salon TV olduğunu doğrulayın. TV’yi kilitlemek için bu düğmeyi kullanın.'],
    [1292,963,416,45,'Kilidi geçici aç','Seçili televizyon için geçici açma işlemini başlatın.'],
    [1292,526,416,43,'Süre paylaş / aktar','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,589,416,43,'Soru veya mini quiz gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,651,416,43,'Görev gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,714,416,43,'Ödev gönder','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,776,416,43,'Sınav planla','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.'],
    [1292,839,416,43,'Ödev/görev kapısını yönet','Bu örnekte düğme soluk olduğu için kullanılamıyor. Aile cihazlarından bu işlemi destekleyen çevrimiçi bir çocuk cihazı seçin.']
  ],true);
  A('cocuk calisma','android-cocuk-ana','Çocuğun ana ekranı',[
    [65,693,939,445,'Kalan süre','Çocuk kalan süreyi, kullandığı ve kazandığı dakikayı bu karttan izler.'],
    [90,1551,904,140,'Kütüphanemi aç','Konu anlatımı veya kitaplar için ilk düğmeye dokunun.'],
    [90,1705,904,139,'Okulda işlediklerim','İşlenen konuları seçmek için bu düğmeye dokunun.'],
    [117,2066,846,121,'Soru çöz, süre kazan','Ödüllü soru ekranını açmak için bu düğmeye dokunun.']
  ]);
  A('cocuk:2 calisma:8','android-soru-coz','Soruyu cevaplama',[
    [239,146,737,140,'Ödül kuralı','Bu örnekte bir doğru cevap bir dakika kazandırıyor. Değer aile ayarına göre değişir.'],
    [52,320,978,265,'Bugünkü kazanç','Kazanılan süre ve bir sonraki dakika göstergesi burada.'],
    [56,1590,968,680,"Cevabı seç","Soruya ait seçeneklerden birine dokunun."],
    [56,1590,968,157,"A · Modelin kapsamadığı ortam","Yanıt olarak seçtiğiniz satıra dokunun. A seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [56,1767,968,157,"B · Aynı renk, tüm ortamlar","Yanıt olarak seçtiğiniz satıra dokunun. B seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [56,1944,968,157,"C · Modelin adı","Yanıt olarak seçtiğiniz satıra dokunun. C seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [56,2121,968,149,"D · Metal ve yük farkları","Yanıt olarak seçtiğiniz satıra dokunun. D seçeneğini işaretlemek için bu düğmeyi kullanın."]
  ]);
  A('calisma:10 yanlis:3','yanit','Yanlış cevabı inceleyin',[
    [72,1070,941,300,'Yanıtı karşılaştır','Senin cevabın ve Doğru cevap işaretlerine bakın.'],
    [53,1703,974,114,'Çözüm kâğıdını aç','Elle not almak için bu düğmeye dokunun.']
  ]);
  A('cocuktan:5,7','vitrin','Odam · Vitrin',[
    [542,298,498,139,'Vitrin','Parçaları incelemek için Vitrin’e geçin.'],
    [42,449,997,136,'Rozetlerim','Kazanılan rozetleri görmek için bu seçeneği kullanın.'],
    [75,1169,426,141,"Satın al · Ayı","Ayı için ALTIN bedelini kontrol edin. Satın almak için kartın altındaki düğmeye dokunun.",[46,730,487,610]],
    [43,298,493,139,'Avatarım','Sahip olduğunuz parçaları görmek için Avatarım’a dokunun.'],
    [581,1171,424,137,'Satın al · Robot','Robotun ALTIN bedelini kontrol edin. Robot için sağdaki düğmeyi kullanın.',[550,730,491,610]],
    [74,1825,425,136,'Satın al · Penguen','Penguen için en alttaki Satın al düğmesini kullanın.',[45,1387,485,607]]
  ]);
  A('oturum','soru','Bir sorudan diğerine geçin',[
    [46,780,988,574,"Seçenekler","Doğru olduğunu düşündüğünüz seçeneğe dokunun."],
    [43,1405,338,134,'Boş bırak','Yanıtlamayacaksanız soldaki düğmeyi kullanın.'],
    [629,1405,409,134,'Sonraki soru','Yanıtladıktan sonra sağdaki düğmeyle ilerleyin.'],
    [46,780,988,130,"A · Look at the screen, please.","Örnekteki dört yanıttan birini seçin. A seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [46,928,988,130,"B · Write this down, please.","Örnekteki dört yanıttan birini seçin. B seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [46,1076,988,130,"C · Talk with your peers, please.","Örnekteki dört yanıttan birini seçin. C seçeneğini işaretlemek için bu düğmeyi kullanın."],
    [46,1224,988,130,"D · Check your answers, please.","Örnekteki dört yanıttan birini seçin. D seçeneğini işaretlemek için bu düğmeyi kullanın."]
  ]);
  A('oturum:3','son','Son soruyu bitirin',[
    [671,1294,367,151,'Sınavı bitir','Yanıtları kontrol ettikten sonra son sorudaki bu düğmeyle sınavı bitirin.'],
    [43,1305,338,135,'Boş bırak','Son soruyu yanıtlamadan geçmek istiyorsanız bu düğmeyi kullanın.']
  ]);
  A('oturum:4','sonuc','Sonuç kartı',[
    [26,210,849,153,'Doğru oranı','İlk satırdaki doğru sayısını ve yüzdeyi okuyun.'],
    [29,1228,1011,195,'Açıklamalar','Konu anlatımı veya açıklama olup olmadığına bakın.'],
    [41,1452,998,143,'Kapat','Sonucu inceledikten sonra kartı kapatın.']
  ]);
  for(const system of ['win','and']){
    guide(system,'kumanda','ev-201','TV ve telefon kumandası',[
      [101,276,492,390,'TV’de soruyu okuyun','Ortak ekranda soruyu ve tur bilgisini okuyun.'],
      [1509,507,362,271,'Telefondan cevaplayın','Telefon kumandasında cevabınızı seçin. Bu örnek Işık Hızı Rallisi’nden.'],
      [1512,513,355,59,"A · 4","Telefon kumandasında en üstteki A düğmesine dokunun."],
      [1512,581,355,59,"B · 5","Telefon kumandasında üstten ikinci sıradaki B düğmesine dokunun."],
      [1512,650,355,59,"C · 6","Telefon kumandasında üstten üçüncü sıradaki C düğmesine dokunun."],
      [1512,719,355,59,"D · 7","Telefon kumandasında en alttaki D düğmesine dokunun."]
    ]);
  }
  W('yanlis odul:3,4,7','windows-kurallar','Yanlış ve süre ayarlarına giriş',[
    [18,392,215,51,'Sorular','Sol menüde Sorular’ı seçin. Açılan sayfada Soru ayarları bölümünü bulun.']
  ],true);
  A('odak:3,4,6','a-92','Eğitim modu için Ayarlar’ı açın',[profile.settings],true);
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
    [21,1113,782,86,'Kaydet','Dört sınırı kontrol edip kaydedin.'],
    [664,48,138,68,'Daralt · Süre havuzu','Süre havuzu bölümünü daraltın. Kuralın durumu değişmez.']
  ]);
  source('android-gece','ekranlar/android-gece.png',824,695,[0,0,824,695],'Gece modu');
  A('uyku','android-gece','Gece modu',[
    [689,207,118,78,'Gece modu açık','Gece kilidini kullanmak için anahtarı açın.'],
    [21,307,386,142,'Başlangıç','Kilidin başlayacağı saati ve dakikayı girin. Ek süre bu saati değiştirmez.'],
    [417,307,386,142,'Bitiş','Sabah kilidin kalkacağı saati kontrol edin.'],
    [21,567,782,86,'Kaydet','Her iki alanı da SS:DD biçiminde doldurup kaydedin.'],
    [664,97,138,68,'Daralt · Gece modu','Gece modu bölümünü daraltın. Kuralın durumu değişmez.',[9,67,806,137]]
  ]);
  source('android-odak','ekranlar/android-odak.png',824,1260,[0,0,824,1260],'Odak modu');
  A('odak','android-odak','Odak modu',[
    [689,293,118,78,'Odak modu açık','Ekrandan uzak kalmayı ödüllendirmek için odak modunu açın.'],
    [21,439,782,122,'Minimum uzak kalma süresi','Ödül kazanmak için gereken en kısa süreyi dakika olarak girin.'],
    [21,617,782,122,'Günlük ödül sınırı','Günde kazanılabilecek toplam dakikayı belirleyin.'],
    [21,795,782,122,'Ödül oranı','Ekrandan uzak geçirilen bir dakika için kazanılacak süreyi yazın.'],
    [21,973,782,122,'Oturumlar arası bekleme','İki oturum arasında kaç dakika beklenmesi gerektiğini girin.'],
    [21,1118,782,86,'Kaydet','Odak süresini ve ödül ayarlarını kaydedin.'],
    [664,48,138,68,'Daralt · Odak modu','Odak modu bölümünü daraltın. Kuralın durumu değişmez.',[9,18,806,137]]
  ]);
  source('android-uygulama','ekranlar/android-uygulama.png',824,1190,[0,0,824,1190],'Uygulama kuralları');
  A('oyun','android-uygulama','Uygulama kuralları',[
    [21,208,782,86,'Uygulama limiti ekle','Oyunu seçip dakika sınırını girin.'],
    [689,682,118,78,'Yeni uygulamalar onayımı beklesin','Yeni kurulacak uygulamalar için onay istemek üzere bu anahtarı açın.'],
    [21,1025,782,86,'Engelli uygulama ekle','Engellemek istediğiniz uygulamayı listeden seçin.'],
    [664,48,138,68,'Daralt · Uygulama süre limitleri','Uygulama süre limitleri bölümünü daraltın. Kuralın durumu değişmez.',[9,18,806,137]],
    [664,394,138,68,'Daralt · Yeni kurulan uygulamalar','Yeni kurulan uygulamalar bölümünü daraltın. Kuralın durumu değişmez.',[9,364,806,137]],
    [664,854,138,68,'Daralt · Engelli uygulamalar','Engelli uygulamalar bölümünü daraltın. Kuralın durumu değişmez.',[9,824,806,137]]
  ]);
  source('android-muaf','ekranlar/android-muaf.png',824,955,[0,0,824,955],'Muaf ve eğitim uygulamaları');
  A('oyun odak','android-muaf','Muaf ve eğitim uygulamaları',[
    [21,346,782,86,'Muaf uygulama ekle','Kurallardan muaf tutacağınız uygulamayı seçin.'],
    [21,827,782,86,'Eğitim uygulaması ekle','Eğitim için kullanılacak uygulamayı seçin.'],
    [664,48,138,68,'Daralt · Muaf uygulamalar','Muaf uygulamalar bölümünü daraltın. Kuralın durumu değişmez.',[9,18,806,137]],
    [664,528,138,68,'Daralt · Eğitim uygulamaları','Eğitim uygulamaları bölümünü daraltın. Kuralın durumu değişmez.',[9,498,806,137]]
  ]);
  source('android-web','ekranlar/android-web.png',824,986,[0,0,824,986],'Web filtresi');
  A('web','android-web','Web filtresi',[
    [689,381,118,78,'Web filtresi açık','Filtreyi açın. Android yerel VPN izni isterse açıklamayı okuyun ve onaylayın.',[7,347,814,253]],
    [689,493,118,78,'Güvenli arama','Arama sonuçlarını filtrelemek için bu anahtarı açın.',[7,347,814,253]],
    [21,703,782,142,'Alan adı','Yalnız alan adını girin. Örneğin example.com yazın.'],
    [21,863,782,86,"Siteyi engelle","Örnekte adres alanı boş. Alan adını girin, ardından Siteyi engelle’ye dokunun. Engellerin uygulanması için Web filtresi açık anahtarını kontrol edin."],
    [664,48,138,68,'Daralt · Web filtresi','Web filtresi bölümünü daraltın. Kuralın durumu değişmez.',[9,18,806,137]]
  ]);
  source("android-kazanc","ekranlar/android-kazanc.png?v=20261216j",824,1540,[0,0,824,1540],"Soru süresini saniye olarak girme");
  A('odul yanlis','android-kazanc',"Soru süresini saniye olarak girme",[
    [664,111,104,64,"Soru çözerek süre kazanma açık","Soru çözerek dakika kazanılmasını bu anahtarla açın."],
    [56,261,712,116,"Gereken doğru sayısı","Bir dakika için gereken doğru sayısını yazın."],
    [56,439,712,116,"Günlük kazanılabilir üst sınır","Bir günde verilebilecek en yüksek ödülü dakika olarak girin."],
    [56,617,712,116,"Günlük soru üst sınırı","Günlük soru adedini yazın."],
    [56,795,712,116,"Ceza için üst üste yanlış","Üst üste kaç yanlışta ceza uygulanacağını yazın. Sıfır bu kuralı kapatır."],
    [56,973,712,116,"Yanlış cezası","Kesilecek süreyi dakika olarak yazın."],
    [664,1129,104,64,"Soru başına süre sınırı","Saniye alanını görmek için anahtarı açın."],
    [56,1271,712,116,"Süre (saniye)","Profil → Sorular’da Soru başına süre sınırı’nı açın. Altında çıkan saniye alanına süreyi yazıp hemen altındaki Kaydet’e dokunun. Yanlış sayısı ve düşülecek dakika bu bölümde ayrı kutulardır."],
    [56,1419,712,80,"Kaydet","Profil → Sorular’da Soru başına süre sınırı’nı açın. Altında çıkan saniye alanına süreyi yazıp hemen altındaki Kaydet’e dokunun. Yanlış sayısı ve düşülecek dakika bu bölümde ayrı kutulardır."]
  ]);
  source("android-matematik","ekranlar/android-matematik.png?v=20261216j",824,344,[0,0,824,344],"Otomatik matematik için zorluk");
  A('odul','android-matematik',"Otomatik matematik için zorluk",[
    [664,112,104,64,"Otomatik üret","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun."],
    [56,232,143,64,"Kolay","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun."],
    [215,232,129,64,"Orta","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun."],
    [360,232,111,64,"Zor","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun."]
  ]);
  source('android-sinav','ekranlar/android-sinav.png',824,1220,[0,0,824,1220],'Deneme sınavı ve programı');
  A('sinav','android-sinav','Deneme sınavı ve programı',[
    [689,114,118,78,'Deneme sınavını etkinleştir','Deneme sınavını açın. Süre ve soru adedini belirleyip kaydedin.'],
    [21,268,782,122,'Süre','Sınav süresini dakika olarak yazın.'],
    [21,446,782,122,'Soru sayısı','En az bir soru olacak şekilde soru adedini girin.'],
    [21,925,782,142,'Tarih ve saat','Programlanmış sınavlar bölümünde gelecekteki boş bir saati ekrandaki biçimle girin.'],
    [21,1085,782,86,'Sınav ekle','Tarihi ve saati kontrol ettikten sonra sınavı programa ekleyin.'],
    [21,743,782,86,'Kaydet','Sınav süresini, soru sayısını ve dersleri kaydedin.'],
    [21,597,782,125,'Dersler','Ders adlarını virgülle ayırın. Tüm dersler için kutuyu boş bırakın.']
  ]);
  source('android-lgs','ekranlar/android-lgs.png',824,565,[0,0,824,565],'LGS denemesi');
  A('sinav oturum','android-lgs','LGS denemesi',[
    [21,37,782,204,'LGS denemesi','Deneme sınavının altında bu bölümü bulun. Form ve kapsam seçenekleri için önce LGS deneme paketini Kütüphane’den içe aktarın. Örnekte paket yüklü değil.']
  ]);
  source('android-pin','ekranlar/android-pin.png',824,530,[0,0,824,530],'Ebeveyn PIN’i');
  A('pin','android-pin','Ebeveyn PIN’i',[
    [21,93,782,142,'Yeni PIN','En az dört haneli yeni ebeveyn PIN’inizi girin.'],
    [21,245,782,142,'Yeni PIN (tekrar)','PIN’i doğrulamak için aynı rakamları yeniden yazın.'],
    [21,413,782,86,"Kaydet","Yeni PIN’i iki alana da aynı şekilde yazın. Kaydet etkinleştiğinde dokunun."]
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
  source("android-mola","ekranlar/android-mola.png?v=20261216j",824,1300,[0,0,824,1300],"Göz molası aralığını değiştirme");
  A('gorunum','android-mola',"Göz molası aralığını değiştirme",[
    [664,329,104,64,"Yumuşak iniş","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."],
    [56,471,712,116,"Kararma eşiği","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."],
    [56,611,712,80,"Eşiği kaydet","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."],
    [664,897,104,64,"Göz molası hatırlatması","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."],
    [56,1039,712,116,"Hatırlatma aralığı","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."],
    [56,1179,712,80,"Aralığı kaydet","Profil → Ayarlar → İyi oluş’ta Göz molası hatırlatması’nı açın. Altında beliren aralığı dakika olarak girin. Kararma eşiğinin kendi Kaydet düğmesi vardır. Mola için en alttaki Kaydet’e dokunun."]
  ]);
  source('android-egitim','ekranlar/android-egitim.png',824,975,[0,0,824,975],'Eğitim modu');
  A('odak','android-egitim','Eğitim modu',[
    [689,204,118,78,'Eğitim modu açık','Eğitim modu için bu anahtarı açın.'],
    [21,350,782,122,'Eğitim için günlük tavan','Eğitim süresini dakika olarak girin. 0 sınırsızdır.'],
    [21,528,782,122,'Dönüşüm oranı','Oyun süresine dönüştürülecek oranı yüzde olarak yazın. 0 dönüşümü kapatır.'],
    [21,706,782,122,'Günlük bonus tavanı','Günde en çok kaç dakika kazanılabileceğini belirleyip kaydedin.'],
    [21,850,782,86,'Kaydet','Eğitim modu için belirlediğiniz sınırları kaydedin.']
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
    [657,172,146,86,'Üstte gösterme','Kilit görünmüyorsa bu satırdaki Düzelt düğmesini kullanın.',[11,159,803,110]],
    [657,362,146,86,'Bildirim izni','Bildirimler için bu satırdaki Düzelt düğmesine dokunun.',[11,349,803,110]],
    [657,552,146,86,'Pil optimizasyonu muafiyeti','Pil ayarlarını incelemek için bu satırdaki Düzelt düğmesine dokunun.',[11,539,803,110]],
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
    [21,1653,782,86,'Kaydet','Yedi günü kontrol edip haftalık tavanın altındaki Kaydet’e dokunun.'],
    [664,48,138,68,'Daralt · Haftalık tavan','Haftalık tavan bölümünü daraltın. Kuralın durumu değişmez.']
  ]);
  source('android-anlasma','ekranlar/android-anlasma.png',824,1661,[0,0,824,1661],'Aile anlaşması');
  A('aile','android-anlasma','Aile anlaşması',[
    [53,380,718,142,'Madde','Birlikte belirlediğiniz maddeyi yazın.'],
    [53,528,718,142,'Neden','Bu maddeyi neden seçtiğinizi açıklayın.'],
    [53,819,718,102,'Madde ekle','Gözden geçirme aralığını seçip maddeyi ekleyin.'],
    [53,1136,718,142,'Sözünüz','Ebeveyn olarak kendi sözünüzü yazın.'],
    [53,1284,718,102,'Söz ekle','Yazdığınız sözü anlaşmaya ekleyin.'],
    [29,1478,766,102,"Anlaşmayı kaydet","En az bir madde ve bir ebeveyn sözü ekleyin. Gözden geçirme süresini seçin. Ardından en alttaki Anlaşmayı kaydet düğmesine dokunun."],
    [54,708,151,98,'2 hafta','Maddeyi birlikte gözden geçirme aralığını 2 hafta olarak seçin. Ardından Madde ekle’ye dokunun.'],
    [219,708,118,98,'1 ay','Maddeyi birlikte gözden geçirme aralığını 1 ay olarak seçin. Ardından Madde ekle’ye dokunun.'],
    [350,708,119,98,'3 ay','Maddeyi birlikte gözden geçirme aralığını 3 ay olarak seçin. Ardından Madde ekle’ye dokunun.']
  ]);
  source('android-lig','ekranlar/android-lig.png',824,1144,[0,0,824,1144],'Aile ligi');
  A('aile','android-lig','Aile ligi',[
    [53,342,718,142,'Ligde görünen adın','Aile tablosunda görünecek adı yazın.'],
    [53,494,676,214,'Süreni seç','Kendi günlük hedefinizi seçin.'],
    [29,750,766,102,'Ligi güncelle','Çocuk cihazlarından son verileri almak ve aile tablosunu yenilemek için dokunun.'],
    [56,498,186,94,"Hedef yok","Süre hedefi için “Hedef yok” seçeneğine, ardından Ligi güncelle’ye dokunun."],
    [260,498,132,94,"60 dk","Süre hedefi için “60 dk” seçeneğine, ardından Ligi güncelle’ye dokunun."],
    [409,498,132,94,"90 dk","Süre hedefi için “90 dk” seçeneğine, ardından Ligi güncelle’ye dokunun."],
    [558,498,148,94,"120 dk","Süre hedefi için “120 dk” seçeneğine, ardından Ligi güncelle’ye dokunun."],
    [56,610,148,94,"180 dk","Süre hedefi için “180 dk” seçeneğine, ardından Ligi güncelle’ye dokunun."],
    [222,610,148,94,"240 dk","Süre hedefi için “240 dk” seçeneğine, ardından Ligi güncelle’ye dokunun."]
  ]);
  W('cocuktan gorev','windows-gorevler','Görev listesindeki kayıtlar',[
    [307,411,570,88,'Kitap görevi','Kitap başlığını ve varsa soruyu kontrol edin. Bu ebeveyn listesidir. Çocuk kendi görevinde Bitirdim veya Onaya gönder ile yanıt verir.'],
    [307,326,470,72,'Ekran dışı görev','Görevin türü ve ödülü başlığın altında yazar. Çocuk kendi görev ekranında tamamlandığını bildirir.'],
    [307,237,450,79,'Atanmış görev','İlgili görevi ve durumunu bulun. Kayıt için sunulan işlemler görevin durumuna göre değişir.'],
    [307,202,587,33,'Bugün verilen ödül','Bugünkü toplamı kontrol edin. Sınırları değiştirmek için aynı sayfada Görev ayarları bölümüne kaydırın.'],
    [945,249,135,54,'Tamamlandı · atanmış görev','İlgili satırdaki görevi tamamlandı olarak işaretleyin.',[778,224,406,296]],
    [1085,249,62,54,'Sil · atanmış görev','Yalnız bu görevi kaldırmak için satır sonundaki Sil’i seçin.',[778,224,406,296]],
    [945,334,135,54,'Tamamlandı · ekran dışı görev','İlgili satırdaki görevi tamamlandı olarak işaretleyin.',[778,224,406,296]],
    [1085,334,62,54,'Sil · ekran dışı görev','Yalnız bu görevi kaldırmak için satır sonundaki Sil’i seçin.',[778,224,406,296]],
    [945,427,135,54,'Tamamlandı · kitap','İlgili satırdaki görevi tamamlandı olarak işaretleyin.',[778,224,406,296]],
    [1085,427,62,54,'Sil · kitap','Yalnız bu görevi kaldırmak için satır sonundaki Sil’i seçin.',[778,224,406,296]]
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
    [45,1150,734,102,'PIN’imi unuttum','Panel girişinde PIN’imi unuttum’a dokunun. Bu cihazın en son kurtarma kodunu ve eşleşen iki yeni PIN’i girin.'],
    [49,711,726,123,'PIN','Ebeveyn PIN’inizi girin. Unuttuysanız alttaki PIN’imi unuttum bağlantısını kullanın.'],
    [49,931,726,85,'Onayla','Girdiğiniz PIN ile ebeveyn panelini açın.'],
    [49,1042,726,85,'Vazgeç','Panele girmeden önceki ekrana dönün.']
  ]);
  // Koşula bağlı ekranlar, AliKa test ortamındaki örnek cihaz ve içeriklerle açıldı.
  source('ornek-win-ekle','ekranlar/ornek-win-ekle.png',1314,621,[0,0,1314,621],'Yeni görev ve ödül süresi');
  W('gorev','ornek-win-ekle','Yeni görev ve ödül süresi',[
    [38,145,1239,72,'Görev adı','Çocuğun ne yapacağını yazın.'],
    [38,286,405,72,'Genel görev','Günlük bir sorumluluk için seçin.'],
    [455,286,405,72,'Kitap bitirme','Kitabı belirtin ve isterseniz bitiş sorusu ekleyin.'],
    [872,286,405,72,'Ekran dışı görev · 2×','Ekran kullanılmadan tamamlanan görev için iki kat ödülü seçin.'],
    [965,376,72,72,'Ödülü azalt','Dakika sayısını düşürün.'],
    [1205,376,72,72,'Ödülü artır','Dakika sayısını yükseltin.'],
    [38,511,179,72,'Görevi ekle','Adı, türü ve ödülü kontrol edip görevi ekleyin.']
  ]);
  source('ornek-win-gorev-ayar','ekranlar/ornek-win-gorev-ayar.png',1314,656,[0,0,1314,656],'Günlük sınırlar ve serbest ekran süresi');
  W('gorev','ornek-win-gorev-ayar','Günlük sınırlar ve serbest ekran süresi',[
    [1193,114,84,72,'Görevler açık','Görev sistemini etkinleştirin.'],
    [965,204,72,72,'Görev sayısını azalt','Günlük görev sınırını düşürün.'],
    [1205,204,72,72,'Görev sayısını artır','Günlük görev sınırını yükseltin.'],
    [965,294,72,72,'Ödül tavanını azalt','Günde kazanılabilecek toplam süreyi düşürün.'],
    [1205,294,72,72,'Ödül tavanını artır','Ödül tavanını artırıp süreyi kontrol edin.'],
    [1193,404,84,72,'Serbest süreyi beklet','Açıkken ödevler ve görevler bitene kadar yalnız çalışma yolları kullanılabilir.'],
    [38,544,133,72,'Kaydet','Yeni sınırları ve bekletme ayarını uygulayın.']
  ]);
  source('ornek-win-gorevler','ekranlar/ornek-win-gorevler.png',1314,647,[0,0,1314,647],'Onay bekleyen, aktif ve ödülü verilemeyen görevler');
  W('gorev cocuktan','ornek-win-gorevler','Onay bekleyen, aktif ve ödülü verilemeyen görevler',[
    [893,182,133,72,'Onayla','Kitap sorusunun yanıtını okuyun. Uygunsa teslimi onaylayın.'],
    [1038,182,138,72,'Reddet','Yanıt yeterli değilse teslimi reddedin.'],
    [1188,182,88,72,'Sil · kitap','Yalnız bu kitap görevinin kaydını kaldırır.'],
    [984,337,192,72,'Tamamlandı','Ekran dışı görevin yapıldığını kontrol edip tamamlayın.'],
    [1188,337,88,72,'Sil · ekran dışı','Bu satırdaki görevi kaldırır.'],
    [1094,464,183,72,'Ödülü dene','Onay kaydedilmiş ancak süre eklenememişse bu satırdan yeniden deneyin.']
  ]);
  source('ornek-win-cocuk-gorev','ekranlar/ornek-win-cocuk-gorev.png',745,405,[0,0,745,405],'Çocuk ekranında bekleyen görevler');
  W('cocuktan','ornek-win-cocuk-gorev','Çocuk ekranında bekleyen görevler',[
    [30,95,151,52,'Tamamladım · kitap','Kitabı bitirdiğinde kendi kitabının altındaki düğmeye bas.',[8,0,395,346]],
    [30,264,151,52,'Tamamladım · ekran dışı','Görevi bitirince buraya bas. Ekran kullanımıyla ilgili soruyu yanıtla ve onayı bekle.',[8,0,395,346]]
  ]);
  source('ornek-win-pratik','ekranlar/ornek-win-pratik.png',745,172,[0,0,745,172],'Ödülsüz çalışma');
  W('calisma','ornek-win-pratik','Ödülsüz çalışma',[
    [16,59,257,67,'Ödülsüz pratik başlat','Süre kazanmadan soru çözmek için buradan başla.']
  ]);
  source('ornek-win-ses','ekranlar/ornek-win-ses.png',850,918,[0,205,850,713],'Sesli soru');
  W('calisma','ornek-win-ses','Sesli soru',[
    [154,854,120,48,'Kapat','Soru ekranından çık.'],
    [546,854,150,48,'Çözüm Kâğıdı','Not almak için çizim panelini aç.'],
    [45,342,368,48,'Model sesi dinle','Sözcüğün okunuşunu dinle.'],
    [419,342,369,48,'Sesimi kaydet','Mikrofon hazır olduğunda kaydı başlat.'],
    [34,411,765,58,'Kalem','Duyduğun sözcüğün karşılığı “Kalem” ise bu şıkkı seç.'],
    [34,479,765,58,'Kitap','Duyduğun sözcüğün karşılığı “Kitap” ise bu şıkkı seç.'],
    [34,547,765,58,'Çanta','Duyduğun sözcüğün karşılığı “Çanta” ise bu şıkkı seç.'],
    [34,615,765,58,'Defter','Duyduğun sözcüğün karşılığı “Defter” ise bu şıkkı seç.'],
    [659,790,140,48,'Hata bildir','Sorudaki bir hatayı bildirmek için buraya bas.']
  ]);
  source('ornek-win-kayit','ekranlar/ornek-win-kayit.png',850,918,[0,205,850,713],'Kayıt sırasında');
  W('calisma','ornek-win-kayit','Kayıt sırasında',[
    [154,854,120,48,'Kapat','Soru ekranından çık.'],
    [546,854,150,48,'Çözüm Kâğıdı','Not almak için çizim panelini aç.'],
    [45,342,375,48,'Model sesi yeniden dinle','Örnek okunuşu tekrar dinle.'],
    [426,342,362,48,'Kaydı tamamla','Konuşman bitince kaydı durdur.'],
    [34,411,765,58,'Kalem','Duyduğun sözcüğün karşılığı “Kalem” ise bu şıkkı seç.'],
    [34,479,765,58,'Kitap','Duyduğun sözcüğün karşılığı “Kitap” ise bu şıkkı seç.'],
    [34,547,765,58,'Çanta','Duyduğun sözcüğün karşılığı “Çanta” ise bu şıkkı seç.'],
    [34,615,765,58,'Defter','Duyduğun sözcüğün karşılığı “Defter” ise bu şıkkı seç.'],
    [659,790,140,48,'Hata bildir','Sorudaki bir hatayı bildirmek için buraya bas.']
  ]);
  source('ornek-win-dinle','ekranlar/ornek-win-dinle.png',850,918,[0,205,850,713],'Kayıt sonrası');
  W('calisma','ornek-win-dinle','Kayıt sonrası',[
    [154,854,120,48,'Kapat','Soru ekranından çık.'],
    [546,854,150,48,'Çözüm Kâğıdı','Not almak için çizim panelini aç.'],
    [45,342,252,48,'Model sesi yeniden dinle','Örnek okunuşu dinle.'],
    [303,342,239,48,'Yeniden kaydet','Tekrar söylemek için yeni bir kayıt başlat.'],
    [548,342,240,48,'Kaydımı dinle','Kendi sesini model sesle karşılaştır.'],
    [34,411,765,58,'Kalem','Duyduğun sözcüğün karşılığı “Kalem” ise bu şıkkı seç.'],
    [34,479,765,58,'Kitap','Duyduğun sözcüğün karşılığı “Kitap” ise bu şıkkı seç.'],
    [34,547,765,58,'Çanta','Duyduğun sözcüğün karşılığı “Çanta” ise bu şıkkı seç.'],
    [34,615,765,58,'Defter','Duyduğun sözcüğün karşılığı “Defter” ise bu şıkkı seç.'],
    [659,790,140,48,'Hata bildir','Sorudaki bir hatayı bildirmek için buraya bas.']
  ]);
  source('ornek-win-kagit','ekranlar/ornek-win-kagit.png',785,642,[0,0,785,642],'Çözüm Kâğıdı araçları');
  W('calisma','ornek-win-kagit','Çözüm Kâğıdı araçları',[
    [8,4,48,48,'Kalem 1','Çizim için soldan 1. rengi seç.'],
    [60,4,48,48,'Kalem 2','Çizim için soldan 2. rengi seç.'],
    [112,4,48,48,'Kalem 3','Çizim için soldan 3. rengi seç.'],
    [164,4,48,48,'Kalem 4','Çizim için soldan 4. rengi seç.'],
    [695,4,80,48,'Temizle','Kâğıttaki tüm çizimleri siler.'],
    [607,4,80,48,'Kapat','Soruya geri dönüp cevabı ayrıca işaretle.']
  ]);
  source('ornek-win-lgs','ekranlar/ornek-win-lgs.png',1314,1182,[0,0,1314,1035],'LGS formu, oturumlar ve takvim');
  W('sinav oturum','ornek-win-lgs','LGS formu, oturumlar ve takvim',[
    [38,174,238,72,'Form 1','İlk kitapçığı seçin.'],
    [288,174,238,72,'Form 2','İkinci kitapçığı seçin.'],
    [538,174,238,72,'Form 3','Üçüncü kitapçığı seçin.'],
    [38,278,238,72,'İşlenen konular','Kapsamı çalışılan konularla sınırlayın.'],
    [288,278,238,72,'Tam LGS','Paketin tamamından deneme hazırlayın.'],
    [38,429,1239,72,'Oturumlar arası ara','Sözel ve sayısal oturum arasındaki süreyi seçin.'],
    [38,926,1027,72,'Tarih ve saat','Başlangıç gününü ve saatini girin.'],
    [1077,926,200,72,'Takvime ekle','Programı kontrol edip denemeyi bir kez ekleyin.'],
    [35,530,1240,351,'Oturum önizlemesi','Sözel ve sayısal soru sayılarını, süreleri ve arayı burada kontrol edin.']
  ]);
  source('ornek-win-oturum','ekranlar/ornek-win-oturum.png',1314,566,[0,0,1314,566],'Devam eden sınav');
  W('sinav oturum','ornek-win-oturum','Devam eden sınav',[
    [38,410,193,72,'Sınavı başlat','Yeni bir sınav başlatmadan önce çalışan oturumu kontrol edin.'],
    [242,410,205,72,'Sınavı durdur','Üstteki saati ve kalan süreyi kontrol edin. Yalnız bu oturumu sonlandırmak istiyorsanız kullanın.']
  ]);
  source('ornek-win-esleme','ekranlar/ornek-win-esleme.png',1314,374,[0,0,1314,374],'Eşleştirme kodunu karşılaştırma');
  W('esle','ornek-win-esleme','Eşleştirme kodunu karşılaştırma',[
    [38,218,262,72,'Kodlar aynı, onayla','İki cihazınızdaki altı hane aynıysa onaylayın. Görseldeki sayı örnektir.'],
    [312,218,138,72,'Reddet','Kodlar farklıysa veya isteği tanımıyorsanız reddedin.']
  ]);
  source('ornek-win-ebeveyn','ekranlar/ornek-win-ebeveyn.png',1314,1001,[0,0,1314,1001],'İkinci ebeveyni ekleme');
  W('profil','ornek-win-ebeveyn','İkinci ebeveyni ekleme',[
    [38,192,1239,72,'Ebeveyn adı','Yeni ebeveynin adını girin.'],
    [38,332,1239,72,'Rol','Anne, baba veya vasi rolünü seçin.'],
    [38,473,1239,72,'Yeni PIN','Yeni ebeveyn kendi kodunu belirlesin.'],
    [38,613,1239,72,'PIN tekrarı','Yeni kodu tekrar yazın.'],
    [38,754,1239,72,'Kendi PIN’iniz','İşlemi mevcut ebeveynin koduyla doğrulayın.'],
    [38,844,197,72,'Ebeveyn Ekle','Adı ve rolü kontrol edip kişiyi ekleyin.']
  ]);
  source('ornek-win-yedek','ekranlar/ornek-win-yedek.png',1314,765,[0,0,1314,765],'Şifreli aile yedeği');
  W('yedek','ornek-win-yedek','Şifreli aile yedeği',[
    [38,192,1239,72,'Ebeveyn PIN’i','İşlem için kendi PIN’inizi girin.'],
    [38,332,1239,72,'Yedek parolası','En az sekiz karakterlik bir parola belirleyip güvenli bir yerde saklayın.'],
    [38,473,1239,72,'Parola tekrarı','Aynı parolayı ikinci kez yazın.'],
    [38,609,272,72,'Şifreli yedek oluştur','Yedek dosyasını oluşturup saklayacağınız konumu seçin.'],
    [321,609,271,72,'Yedekten geri yükle','Doğru yedek dosyasını seçin. Geri yüklemeden önce güncel verileri yedekleyin.']
  ]);
  source('ornek-win-istek','ekranlar/ornek-win-istek.png',1314,302,[0,0,1314,302],'Çocuğun yeni soru isteği');
  W('odul banka','ornek-win-istek','Çocuğun yeni soru isteği',[
    [38,145,187,72,'İsteği kapat','Üstte istenen konuyu kontrol edin. Yeni soruları ekledikten sonra isteği kapatın.'],
    [236,145,378,72,'Çözülenleri sıfırla','Bilinen soruların yeniden sorulmasını sağlar. Yalnız isteği kapatmak için kullanmayın.']
  ]);
  source('ornek-win-matematik','ekranlar/ornek-win-matematik.png',1314,288,[0,0,1314,288],'Otomatik matematik soruları');
  W('odul','ornek-win-matematik','Otomatik matematik soruları',[
    [1193,38,84,72,'Otomatik üret','Otomatik matematik sorularını açın.'],
    [38,178,238,72,'Kolay','Başlangıç düzeyini seçin.'],
    [288,178,238,72,'Orta','Orta zorlukta sorular üretin.'],
    [538,178,238,72,'Zor','Daha zor alıştırmalar için seçin.']
  ]);
  source('ornek-win-soru','ekranlar/ornek-win-soru.png',1314,584,[0,0,1314,584],'Kayıtlı soruyu bulma ve düzenleme');
  W('banka','ornek-win-soru','Kayıtlı soruyu bulma ve düzenleme',[
    [38,141,181,72,'+ Soru ekle','Boş bir soru formu açın.'],
    [230,141,171,72,'Toplu ekle','Birden fazla soruyu birlikte eklemek için açın.'],
    [414,141,284,72,'Excel şablonu kaydet','Dosya düzenini görmek için şablonu kaydedin.'],
    [709,141,179,72,'Tümünü sil','Bütün soruları etkiler. Tek bir soru için satırdaki Sil’i kullanın.'],
    [38,276,1159,72,'Soru ara','Sorudan birkaç sözcük yazın.'],
    [1028,366,148,72,'Düzenle','Soru metni ve doğru şıkkı kontrol etmek için ilgili satırı açın.'],
    [1188,366,88,72,'Sil','Yalnız seçtiğiniz soruyu kaldırır.'],
    [448,474,136,72,'Önceki','Önceki sayfaya dönün. İlk sayfada kullanılamaz.'],
    [723,474,143,72,'Sonraki','Daha fazla soru varsa sonraki sayfayı açın.']
  ]);
  source('ornek-win-mesaj','ekranlar/ornek-win-mesaj.png',840,1121,[0,0,840,1121],'Eşleşmiş cihazla konuşma');
  W('mesaj bildirim','ornek-win-mesaj','Eşleşmiş cihazla konuşma',[
    [38,126,162,72,'Sessize al','Bu konuşmanın bildirimlerini susturun.'],
    [211,126,216,72,'Cihaz işlemleri','Üstte adı yazan cihazın işlemlerini açın.'],
    [439,126,143,72,'Temizle','Bu konuşmanın geçmişini temizler. Önce alıcıyı kontrol edin.'],
    [38,210,231,72,'Eşleşmeyi kaldır','Cihazın aile bağlantısını kaldırır. Sohbeti temizlemek için kullanmayın.'],
    [56,364,230,72,'Eski mesajları yükle','Daha önceki iletileri görüntüleyin.'],
    [57,583,98,72,'Yanıtla · gelen','Çocuğun mesajını alıntılayarak cevap yazın.'],
    [536,762,98,72,'Yanıtla · giden','Kendi mesajınıza bağlı bir yanıt başlatın.'],
    [639,762,144,72,'Tekrar dene','Bağlantı döndüğünde yalnız başarısız iletiyi tekrar gönderin.'],
    [38,872,615,131,'Mesaj alanı','İletinizi yazın. Yeni satır için Shift ve Enter’a birlikte basın.'],
    [664,930,138,72,'Gönder','Üstteki alıcıyı ve metni kontrol ettikten sonra gönderin.']
  ]);
  source('ornek-and-kitap','ekranlar/ornek-and-kitap.png',824,1680,[0,0,824,1000],'Kitap bitişini bildir');
  A('cocuktan','ornek-and-kitap','Kitap bitişini bildir',[
    [40,48,154,80,'Geri','Önceki ekrana dön.'],
    [40,660,744,136,'Yanıtın','Kitabın adını kontrol et. Varsa bitiş sorusunu yanıtla.'],
    [40,860,744,80,"Bitirdim · ebeveyne gönder","Önce kitabın sorusunu Yanıtın alanında cevapla. Bitirdim · ebeveyne gönder’e dokun ve onayı bekle."]
  ]);
  source('ornek-and-disari','ekranlar/ornek-and-disari.png',824,1680,[0,0,824,770],'Ekran dışı görev bildirimi');
  A('cocuktan','ornek-and-disari','Ekran dışı görev bildirimi',[
    [40,48,154,80,'Geri','Önceki ekrana dön.'],
    [40,644,744,80,'Ekranı kullanmadım · ebeveyne gönder','Görevi ekran kullanmadan bitirdiysen buraya dokun. İki kat ödülü ebeveynin onaylar.']
  ]);
  source('ornek-and-soz','ekranlar/ornek-and-soz.png',824,2540,[0,0,824,1210],'Aile anlaşması · çocuk ekranı');
  A('cocuktan','ornek-and-soz','Aile anlaşması · çocuk ekranı',[
    [32,40,154,80,'Geri','Önceki ekrana dön.'],
    [32,779,760,136,'Senin sözün','Kuralları ve ailenin sözünü oku. Dilersen kendi sözünü ekle.'],
    [32,939,760,96,'Kabul ediyorum','Maddelere katılıyorsan onayla.'],
    [32,1059,760,96,'Şimdilik değil','Henüz karar vermediysen bu seçeneğe dokun.']
  ]);
  source('ornek-and-odev','ekranlar/ornek-and-odev.png',824,2540,[0,0,824,540],'Atanmış ödev · konu anlatımı');
  A('cocuktan gorev','ornek-and-odev','Atanmış ödev · konu anlatımı',[
    [40,409,744,80,'Okudum, 10 soruluk mini quize başla','Konu anlatımını okuyunca aynı konuya bağlı sorulara geç.']
  ]);
  source('ornek-and-odevsoru','ekranlar/ornek-and-odevsoru.png',824,2540,[0,0,824,968],'Ödev · ilk soru');
  A('cocuktan gorev','ornek-and-odevsoru','Ödev · ilk soru',[
    [40,495,744,96,'A seçeneği','45 yanıtını vermek için bu satıra dokun.'],
    [40,603,744,96,'B seçeneği','55 yanıtını vermek için bu satıra dokun.'],
    [40,711,744,96,'C seçeneği','75 yanıtını vermek için bu satıra dokun.'],
    [40,819,744,96,'D seçeneği','95 yanıtını vermek için bu satıra dokun.']
  ]);
  source('ornek-and-quiz','ekranlar/ornek-and-quiz.png',824,12000,[0,0,824,485],'Yeni soru isteği');
  A('odul banka','ornek-and-quiz','Yeni soru isteği',[
    [24,272,776,80,'İsteği temizle','Yeni soruları kaydettikten sonra bekleyen isteği kapatın.'],
    [24,368,776,80,'Ustalıkları sıfırla','Bilinen soruların yeniden sorulmasını sağlar. İsteği kapatmak için üstteki düğmeyi kullanın.']
  ]);
  source('ornek-and-hazirla','ekranlar/ornek-and-quiz.png',824,12000,[0,4610,824,550],'Son paketten görev hazırlama');
  A('gorev','ornek-and-hazirla','Son paketten görev hazırlama',[
    [24,4899,776,116,'Soru sayısı','En son onayladığınız paketten kaç soru seçileceğini yazın.'],
    [24,5039,776,80,'Çocuğa görev hazırla','Soru sayısını kontrol edip bu paketten görev oluşturun.']
  ]);
  source('ornek-and-kaldir','ekranlar/ornek-and-quiz.png',824,12000,[0,7025,824,630],'Soru bankasında tek kayıt ve toplu silme');
  A('banka','ornek-and-kaldir','Soru bankasında tek kayıt ve toplu silme',[
    [24,7042,380,113,'Ders içeriğini toplu kaldır','Dersin tamamını etkileyen işlemi önizleyin.'],
    [420,7042,380,113,'Tümünü sil','Bütün soruları etkiler. Tek soru için satırındaki Kaldır’ı kullanın.'],
    [24,7179,776,136,'Soru ara','Sorunun birkaç kelimesini yazarak sonuçları daraltın.'],
    [668,7373,132,80,'Kaldır · birinci soru','İlk satırdaki metni kontrol edin. Yalnız bu soruyu kaldırmak için dokunun.',[8,7269,808,374]],
    [668,7536,132,80,'Kaldır · ikinci soru','İkinci satırdaki soruyu kaldırmak için bu düğmeyi kullanın.',[8,7269,808,374]]
  ]);
  source('ornek-and-lgs','ekranlar/ornek-and-lgs.png',824,2300,[0,0,824,1702],'Yüklü LGS paketi · kapsam ve oturumlar');
  A('sinav oturum','ornek-and-lgs','Yüklü LGS paketi · kapsam ve oturumlar',[
    [24,317,162,64,'Form 1','Yüklü paketten formu seçin.'],
    [24,472,279,64,'İşlenen konular','İşlenen konulara göre soru dağılımını kontrol edin.'],
    [319,472,188,64,'Tam LGS','Tüm konulardan deneme hazırlayın.'],
    [24,705,171,64,'Ara yok','Oturumları arka arkaya başlatın.'],
    [211,705,142,64,'15 dk','İki oturum arasında 15 dakika ara verin.'],
    [369,705,142,64,'30 dk','İki oturum arasında 30 dakika ara verin.'],
    [527,705,142,64,'45 dk','İki oturum arasında 45 dakika ara verin.'],
    [24,801,189,64,'1 sa 0 dk','İki oturum arasında 60 dakika ara verin.'],
    [229,801,207,64,'1 sa 30 dk','İki oturum arasında 90 dakika ara verin.'],
    [452,801,189,64,'2 sa 0 dk','İki oturum arasında 120 dakika ara verin.'],
    [24,905,776,495,'Oturum önizlemesi','Sözel ve sayısal bölümlerin sürelerini, soru sayılarını ve arayı kontrol edin.'],
    [24,1423,776,136,'Tarih ve saat','Denemenin başlangıcını alanda gösterilen biçimde girin.'],
    [24,1583,776,80,'Takvime ekle','Programı kontrol edin. Deneme zaten listede ise tekrar eklemeyin.']
  ]);
  source('ornek-and-cihaz','ekranlar/ornek-and-cihaz.png',824,703,[0,0,824,703],'Eşleşmiş cihazı adlandırma');
  A('mesaj esle gonder','ornek-and-cihaz','Eşleşmiş cihazı adlandırma',[
    [0,194,824,105,'Eşleşmiş cihaz','Teknik adı ve görünen adı karşılaştırarak doğru cihazı seçin.'],
    [0,323,824,136,'Ailede görünen cihaz adı','Ailede kolay tanınacak bir ad yazın.'],
    [0,491,824,80,"Cihaz adını kaydet","Ailede görünen cihaz adı alanına yeni adı yazın. Cihaz adını kaydet’e dokunun ve listedeki adı kontrol edin."],
    [0,611,824,80,'Cihazı kaldır','Bu cihazın eşleşmesini kaldırır. Ad değiştirmek için üstteki Kaydet’i kullanın.']
  ]);
  source('ornek-and-family','ekranlar/ornek-and-family.png',824,2540,[0,0,824,2440],'Aile cihazları · seçili tabletin işlemleri');
  A('mesaj gonder gorev bildirim kumanda','ornek-and-family','Aile cihazları · seçili tabletin işlemleri',[
    [32,40,154,80,'Geri','Önceki ekrana dönün.'],
    [56,543,241,64,'Bu cihazı seç','Cihazın adını, rolünü ve bağlantısını kontrol edin. Örnek tablet çevrimdışı görünüyor.',[27,356,435,270]],
    [32,752,760,80,'Mesaj gönder','Seçilen cihazın konuşmasını açın.'],
    [32,872,760,80,'Süre paylaş / aktar','Yalnız uygun cihazlarda kullanılabilir. Ebeveyn rolünde kapalı görünebilir.'],
    [32,992,760,80,'Soru veya mini quiz gönder','Soruyu, iki seçeneği ve doğru cevabı hazırlayın.'],
    [32,1112,760,80,'Görev gönder','Görev adını, açıklamasını ve onay ödülünü yazın.'],
    [32,1232,760,80,'Ödev gönder','En az 10 bağlı soru içeren onaylı konu anlatımlarını açın.'],
    [32,1352,760,80,'Sınav planla','Tarih, süre ve soru sayısını ayarlayın.'],
    [32,1472,760,80,'Ödev/görev kapısını yönet','Bitmemiş ödev ve görevler için engeli ayrı ayrı seçin.'],
    [32,1592,760,80,'Cihazı şimdi kilitle','Yalnız doğru hedefi seçtiğinizi doğruladıktan sonra kullanın.'],
    [32,1712,760,80,'Kilidi geçici aç','Seçili cihazın geçici açma penceresine geçin.'],
    [32,1832,760,80,'Gece kilidini esnet','Geçici açma süresini dakika olarak belirleyin.'],
    [32,1952,760,80,'Cihazı aileden kaldır','Aileden çıkarılacak cihazın adını onay ekranında kontrol edin.'],
    [32,2072,760,80,'Oyuna davet et','Desteklenen cihazı oyun oturumuna davet edin.'],
    [32,2192,760,80,'Ortak ekrana bağlan','Ortak ekranın açık ve erişilebilir olduğunu kontrol edin.'],
    [32,2312,760,80,'Haftalık analiz ve grafikler','Seçili cihazın hafta içindeki kullanımını inceleyin.']
  ]);
  source('ornek-and-gece','ekranlar/ornek-and-gece.png',683,532,[0,0,683,532],'Gece kilidini esnetme süresi');
  A('mesaj','ornek-and-gece','Gece kilidini esnetme süresi',[
    [48,208,560,132,'Dakika','Seçili cihaz için 1 ile 480 arasında bir süre yazın.'],
    [356,396,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [488,396,147,80,'Uygula','Cihazın adını ve dakikayı kontrol ederek geçici açmayı uygulayın.']
  ]);
  source('ornek-and-kilit','ekranlar/ornek-and-kilit.png',560,384,[0,0,560,384],'Geçici açma onayı');
  A('mesaj','ornek-and-kilit','Geçici açma onayı',[
    [233,248,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [365,248,147,80,'Uygula','Seçili cihazın kilidini geçici olarak açmayı onaylayın.']
  ]);
  source('ornek-and-ayir','ekranlar/ornek-and-ayir.png',641,384,[0,0,641,384],'Aileden çıkarma onayı');
  A('mesaj esle','ornek-and-ayir','Aileden çıkarma onayı',[
    [131,248,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [263,248,330,80,'Cihazı aileden kaldır','Adı yazılı cihazın aile bağlantısını kaldırır. Emin değilseniz Geri’yi seçin.']
  ]);
  source('ornek-and-ata','ekranlar/ornek-and-ata.png',824,832,[0,0,824,832],'Tablete görev gönderme');
  A('gonder gorev','ornek-and-ata','Tablete görev gönderme',[
    [48,204,560,136,'Görev','Yapılacak işi kısaca yazın.'],
    [48,356,560,136,'Nasıl yapılacak?','Çocuğun izleyeceği adımları açıklayın.'],
    [48,508,560,132,'Onay ödülü','Onay sonrası verilecek dakikayı belirtin.'],
    [493,696,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [625,696,151,80,'Gönder','Üstteki hedefi ve girdiğiniz bilgileri son kez kontrol edip gönderin.']
  ]);
  source('ornek-and-sinav','ekranlar/ornek-and-sinav.png',824,824,[0,0,824,824],'Tablete sınav planlama');
  A('gonder sinav','ornek-and-sinav','Tablete sınav planlama',[
    [48,204,560,132,'Tarih ve saat','Gün ve saat arasına T koyun. Örnekteki biçimi izleyin.'],
    [48,352,560,132,'Süre','Sınav süresini dakika olarak girin.'],
    [48,500,560,132,'Soru sayısı','Çocuğun çözeceği soru sayısını belirleyin.'],
    [493,688,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [625,688,151,80,'Gönder','Üstteki hedefi ve girdiğiniz bilgileri son kez kontrol edip gönderin.']
  ]);
  source('ornek-and-soru','ekranlar/ornek-and-soru.png',824,984,[0,0,824,984],'Tablete iki seçenekli mini quiz gönderme');
  A('gonder','ornek-and-soru','Tablete iki seçenekli mini quiz gönderme',[
    [48,204,560,136,'Soru','Tek doğru yanıtı olan bir soru yazın.'],
    [48,356,560,136,'1. seçenek','İlk cevabı yazın.'],
    [48,508,560,136,'2. seçenek','İkinci cevabı yazın.'],
    [48,660,560,132,'Doğru seçenek','Doğru cevabın sıra numarasını girin. Yalnız 1 veya 2 yazın.'],
    [493,848,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [625,848,151,80,'Gönder','Üstteki hedefi ve girdiğiniz bilgileri son kez kontrol edip gönderin.']
  ]);
  source('ornek-and-kapisi','ekranlar/ornek-and-kapisi.png',824,624,[0,0,824,624],'Ödev ve görev kapısı');
  A('gonder gorev','ornek-and-kapisi','Ödev ve görev kapısı',[
    [72,168,48,48,'Kapıyı etkinleştir','Alttaki koşulları uygulamak için ana kutuyu işaretleyin.',[50,132,583,307]],
    [72,264,48,48,'Bitmemiş ödevleri engelle','Ödevler bitene kadar serbest kullanımı bekletin.',[50,132,583,307]],
    [72,360,48,48,'Bitmemiş görevleri engelle','Görevler bitene kadar serbest kullanımı bekletin.',[50,132,583,307]],
    [493,488,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.'],
    [625,488,151,80,'Gönder','Üstteki hedefi ve girdiğiniz bilgileri son kez kontrol edip gönderin.']
  ]);
  source('ornek-and-ilet','ekranlar/ornek-and-ilet.png',824,601,[0,0,824,601],'Tablete konu anlatımlı ödev gönderme');
  A('gonder gorev','ornek-and-ilet','Tablete konu anlatımlı ödev gönderme',[
    [48,256,728,153,'Konu anlatımı · 10 bağlı soru','Önce cihazı ve konuyu kontrol edin. Konu satırına dokununca gönderim başlar.'],
    [660,465,116,80,'Geri','İşlemi uygulamadan pencereyi kapatın.']
  ]);
  source('ornek-and-ata-yerel','ekranlar/ornek-and-isler.png',824,2540,[0,0,824,810],'Görev atama ve tür seçimi');
  A('gorev','ornek-and-ata-yerel','Görev atama ve tür seçimi',[
    [24,181,776,136,'Görev adı','Yapılacak işi en fazla 120 karakterle yazın.'],
    [48,357,48,48,'Kitap bitirme görevi','Kitap ve mini quiz alanlarını açın.',[24,321,580,207]],
    [48,453,48,48,'Ekran dışı görev · 2×','Ekran kullanılmadan yapılacak görevi seçin.',[24,321,580,207]],
    [24,571,776,116,'Dakika','Ödülü 0–60 dakika arasında belirleyin.'],
    [24,711,776,80,"Çocuğa ata","Adı boşken düğme soluk görünür. Görevin adını yazın, türü ve dakikayı kontrol edin. Görev zaten aşağıdaki listedeyse yeniden atamayın."]
  ]);
  source('ornek-and-isler','ekranlar/ornek-and-isler.png',824,2540,[0,817,824,944],'Ödülü eksik ve iptal edilmiş görevler');
  A('gorev','ornek-and-isler','Ödülü eksik ve iptal edilmiş görevler',[
    [48,1069,376,80,'Ödülü yeniden dene','Onay kaydedilmiş ancak süre eklenememişse ödülü bu satırdan tekrar deneyin.'],
    [48,1357,214,80,'Kaydı kaldır','İptal edilmiş kaydın adını kontrol edin. Listedeki kaydı kaldırmak için dokunun.'],
    [48,1645,148,80,'İptal et','Artık yapılmayacak görevi geri çekin.']
  ]);
  source('ornek-and-teslim','ekranlar/ornek-and-isler.png',824,2540,[0,1768,824,772],'Ekran dışı görev ve kitap teslimi');
  A('gorev cocuktan','ornek-and-teslim','Ekran dışı görev ve kitap teslimi',[
    [48,2006,148,80,'İptal et','Ekran dışı görev artık gerekmiyorsa iptal edin.'],
    [48,2401,196,80,'Onayla','Soruyu ve çocuğun yanıtını karşılaştırın. Uygunsa teslimi onaylayın.'],
    [260,2401,261,80,'Geri gönder','Görevin yeniden yapılması gerekiyorsa çocuğa geri gönderin.']
  ]);
  source('ornek-and-komut','ekranlar/ornek-and-komut.png',824,757,[0,0,824,757],'Seçili cihazın uzaktan yönetimi');
  A('mesaj esle','ornek-and-komut','Seçili cihazın uzaktan yönetimi',[
    [0,116,160,80,'Ping','Seçilen cihazın cevap verip vermediğini kontrol edin. Görseldeki adres sadece test içindir.'],
    [176,116,191,80,'Durum','Cihazın güncel durumunu isteyin.'],
    [0,236,824,80,'Rapor','Kullanım raporunu isteyin.'],
    [0,388,181,80,'Kilitle','Yalnız üstte adı yazan hedefi kilitlemek istiyorsanız seçin.'],
    [197,388,214,80,'Kilidi Aç','Seçili cihazın kilidini açın.'],
    [427,388,192,80,'+15 dk','Hedefe 15 dakika ekleyin. Sonucu kontrol etmeden tekrarlamayın.'],
    [0,500,824,136,'Günlük toplam limit','0 ile 1440 arasında dakika girin.'],
    [0,668,824,80,'Günlük limiti gönder','Yeni günlük sınırı seçili cihaza iletin.']
  ]);
  source('ornek-and-gecmis','ekranlar/ornek-and-remote.png',824,2540,[0,1793,824,229],'Uzaktan Yönetim · eski mesajlar');
  A('bildirim mesaj','ornek-and-gecmis','Uzaktan Yönetim · eski mesajlar',[
    [24,1897,682,84,'Eski mesajlar','İletiyi ve teslim durumunu buradan okuyun. Cevap yazmak için Aile cihazları’nda aynı cihazı seçip Mesaj gönder’i açın.']
  ]);
  source('ornek-and-chat','ekranlar/ornek-and-chat.png',824,1680,[0,0,824,1680],'Aile mesajları · konuşma');
  A('mesaj bildirim','ornek-and-chat','Aile mesajları · konuşma',[
    [16,16,96,96,'Konuşmalara dön','Başka bir alıcı seçmek için geri dönün.'],
    [712,16,96,96,'Konuşma seçenekleri','Bildirim, geçmiş ve cihaz işlemlerini açın.'],
    [24,148,776,80,'Bu cihazda işlem yap','Konuştuğunuz cihazın desteklediği işlemleri açın.'],
    [24,256,776,80,'Eski mesajları yükle','Daha önceki mesajları gösterin.'],
    [630,596,146,80,'Yanıtla · gelen','Çocuğun mesajını alıntılayarak yanıt yazın.',[357,418,463,524]],
    [630,817,146,80,'Yanıtla · giden','Gönderdiğiniz bir iletiyi alıntılayın.',[357,418,463,524]],
    [493,913,283,80,'Yeniden dene','Yalnız gönderilemeyen mesaj için bağlantı döndüğünde dokunun.'],
    [16,1480,577,184,'Mesaj yazın','Metni girin. Alttaki sayaç 2000 karakter sınırını gösterir.'],
    [609,1552,199,112,"Gönder","Örnekte mesaj alanı boş olduğu için düğme soluk. Mesajınızı yazın, alıcıyı kontrol edin ve sağdaki Gönder’e dokunun."]
  ]);
  source('ornek-and-reply','ekranlar/ornek-and-reply.png',824,1680,[0,1310,824,370],'Alıntılanan mesajı kontrol etme');
  A('mesaj bildirim','ornek-and-reply','Alıntılanan mesajı kontrol etme',[
    [692,1360,116,80,'İptal','Yanlış mesajı seçtiyseniz alıntıyı kaldırın.'],
    [16,1480,577,184,'Yanıt metni','Yukarıdaki alıntıyı kontrol edip yanıtınızı yazın.'],
    [609,1552,199,112,'Gönder','Yanıtı konuşmaya gönderin.']
  ]);
  source('ornek-win-takvim','ekranlar/ornek-win-takvim.png',1314,348,[0,0,1314,348],'Programlanmış sınavlar');
  W('sinav','ornek-win-takvim','Programlanmış sınavlar',[
    [1188,95,88,72,'Sil','İptal etmek istediğiniz sınavı tarihinden bulun. Satırdaki Sil’i seçip değişikliği kaydedin.'],
    [38,237,1058,72,'Tarih ve saat','Yeni sınavın başlangıcını girin.'],
    [1107,237,169,72,'Sınav ekle','Yeni kaydı listeye ekleyin. Tarihi kontrol edip değişiklikleri kaydedin.']
  ]);
  source('ornek-win-bildirim','ekranlar/ornek-win-bildirim.png',1314,693,[0,0,1314,693],'Çocuktan gelen geri bildirime yanıt');
  W('bildirim','ornek-win-bildirim','Çocuktan gelen geri bildirime yanıt',[
    [745,152,230,72,'Okundu işaretle','Yalnız bu iletiyi okundu olarak işaretleyin.'],
    [988,152,134,72,'Yanıtla','İletinin altında yanıt kutusunu açın.'],
    [1134,152,143,72,'Temizle','Bu iletiyi listeden kaldırır.'],
    [38,287,1239,131,'Yanıtınız','En fazla 500 karakterlik bir yanıt yazın.'],
    [38,430,138,72,'Gönder','Yanıtı kontrol edip çocuğa iletin.'],
    [188,430,136,72,'Vazgeç','Göndermeden yanıt kutusunu kapatın.'],
    [38,538,320,72,'Tümünü okundu işaretle','Listedeki bütün iletileri okundu yapın.'],
    [369,538,263,72,'Okunanları temizle','Okunmuş kayıtları topluca kaldırır. Önce yanıt bekleyenleri kontrol edin.']
  ]);
  source('ornek-and-secenek','ekranlar/ornek-and-secenek.png',824,2540,[0,0,346,320],'Konuşma seçenekleri');
  A('mesaj','ornek-and-secenek','Konuşma seçenekleri',[
    [0,16,346,96,'Bu cihazda işlem yap','Konuştuğunuz cihazın işlemlerine geçin.'],
    [0,112,346,96,'Bildirimleri sessize al','Bu konuşmanın bildirimlerini susturun. Geri açmak için aynı menüye dönün.'],
    [0,208,346,96,'Geçmişi temizle','Konuşma geçmişini temizler. Önce konuştuğunuz cihazı doğrulayın.']
  ]);
  source('ornek-win-odev','ekranlar/ornek-win-odev.png',1314,1022,[0,0,1314,1022],'Eşleşmiş tablete konu anlatımlı ödev');
  W('gorev mesaj gonder','ornek-win-odev','Eşleşmiş tablete konu anlatımlı ödev',[
    [38,267,301,91,'Ders tableti','Adı, cihaz rolünü ve bağlantıyı kontrol edin.'],
    [38,474,238,72,'Adını değiştir','Seçilen cihaza ayırt edici bir ad verin.'],
    [288,474,238,72,'Sohbeti aç','Hedef cihazdaki kişiyle konuşmaya geçin.'],
    [538,474,238,72,'Ekran süresi gönder','Göndereceğiniz süreyi belirleyin.'],
    [788,474,238,72,'Son 7 Gün Ekran Süresi','Cihazın haftalık kullanımını inceleyin.'],
    [1038,474,238,72,'Görev gönder','Günlük görev formunu açın.'],
    [38,558,238,72,'Soru gönder','Soruyu ve şıkları hazırlayın.'],
    [288,558,238,72,'Sınav planla','Sınav tarihini ve süresini belirleyin.'],
    [538,558,238,72,'Ödev gönder','Kütüphanedeki uygun anlatımları listeleyin.'],
    [788,558,238,72,'Ödev kilidi','Bekletme kuralını kontrol edin.'],
    [38,775,1239,72,'Konu anlatımı','En az 10 bağlı soru olan konuyu seçin.'],
    [38,865,318,72,'10 soruluk ödevi gönder','Yukarıdaki cihazı ve seçili konuyu doğrulayıp ödevi gönderin.']
  ]);

  source('ornek-win-ilk','ekranlar/ornek-win-ilk.png',680,732,[0,0,680,732],'Deneme · soru ve kalan süre');
  W('oturum','ornek-win-ilk','Deneme · soru ve kalan süre',[
    [18,672,140,48,'Boş bırak','Bu soruyu yanıtlamadan geçmek için seç.'],
    [492,672,170,48,'Sonraki soru','Seçiminden sonra bir sonraki soruya geç.'],
    [34,184,612,58,'A · 45','45 yanıtını seçmek için bu satıra bas.'],
    [34,252,612,58,'B · 60','60 yanıtını seçmek için bu satıra bas.'],
    [34,320,612,58,'C · 75','75 yanıtını seçmek için bu satıra bas.'],
    [34,388,612,58,'D · 105','105 yanıtını seçmek için bu satıra bas.'],
    [446,22,207,35,'Soru ve kalan süre','Hangi soruda olduğunu ve ne kadar süren kaldığını burada kontrol et.']
  ]);
  source('ornek-win-son','ekranlar/ornek-win-son.png',680,732,[0,0,680,732],'Deneme · son soruyu kontrol etme');
  W('oturum','ornek-win-son','Deneme · son soruyu kontrol etme',[
    [18,672,140,48,'Boş bırak','Bu soruyu yanıtlamadan geçmek için seç.'],
    [492,672,170,48,'Sınavı bitir','Seçimini kontrol ettikten sonra sınavı bitir.'],
    [34,184,612,58,'A · 75','75 yanıtını seçmek için bu satıra bas.'],
    [34,252,612,58,'B · 90','90 yanıtını seçmek için bu satıra bas.'],
    [34,320,612,58,'C · 105','105 yanıtını seçmek için bu satıra bas.'],
    [34,388,612,58,'D · 135','135 yanıtını seçmek için bu satıra bas.'],
    [446,22,207,35,'Soru ve kalan süre','Hangi soruda olduğunu ve ne kadar süren kaldığını burada kontrol et.']
  ]);
  source('ornek-win-sonuc','ekranlar/ornek-win-sonuc.png',680,732,[0,0,680,732],'Sonuç karnesi ve açıklamalar');
  W('oturum','ornek-win-sonuc','Sonuç karnesi ve açıklamalar',[
    [522,672,140,48,'Kapat','Karneni inceledikten sonra çık.'],
    [38,229,598,61,'Konu özeti','Doğru, yanlış ve boş sayılarını ders ve konu satırından oku.'],
    [32,296,605,134,'Açıklamalar','Çözümü bulunan soruların açıklamalarını burada oku.']
  ]);
  source('ornek-win-baglanti','ekranlar/ornek-win-baglanti.png',840,1518,[0,0,840,719],'Çevrimdışı cihaz · kilit işlemleri');
  W('mesaj esle','ornek-win-baglanti','Çevrimdışı cihaz · kilit işlemleri',[
    [38,126,162,72,'Sessize al','Bu konuşmanın bildirimlerini susturun.'],
    [211,126,216,72,'Cihaz işlemleri','Üstte adı yazan cihazın işlemlerini açın.'],
    [439,126,143,72,'Temizle','Bu konuşmanın geçmişini temizler. Önce alıcıyı kontrol edin.'],
    [38,210,231,72,'Eşleşmeyi kaldır','Cihazın aile bağlantısını kaldırır. Sohbeti temizlemek için kullanmayın.'],
    [56,409,254,72,'Ekranı şimdi kilitle','Bu komut için cihazın çevrimiçi olmasını bekleyin.'],
    [473,499,72,72,'Süreyi azalt','Geçici açma süresini kısaltın.'],
    [713,499,72,72,'Süreyi artır','Geçici açma süresini uzatın.'],
    [56,589,224,72,'Ekranı geçici aç','Seçili cihaz bağlandığında ekranı belirlenen süreyle açın.'],
    [292,589,255,72,'Gece kilidini esnet','Hedef çevrimiçiyken ayarladığınız süre boyunca gece kilidini esnetin.'],
    [36,82,160,36,'Bağlantı durumu','Çevrim dışı yazıyorsa kilit komutları sıraya alınmaz. İki cihazın bağlantısını kontrol edin.']
  ]);
  source('ornek-and-ses','ekranlar/ornek-and-ses.png',824,2540,[0,0,824,1110],'Sesli soru · örneği dinleme');
  A('calisma','ornek-and-ses','Sesli soru · örneği dinleme',[
    [24,407,776,80,'Model sesi dinle','Önce örnek okunuşu dinle.'],
    [24,511,776,80,"Kendi sesimi kaydet","Önce Model sesi dinle’ye dokun. Dinleme bittikten sonra mikrofon iznini kontrol et ve Kendi sesimi kaydet’e dokun."],
    [0,653,824,96,'A · Kalem','Dinleme ve kayıt adımlarından sonra yanıtın “Kalem” ise bu şıkkı seç.'],
    [0,761,824,96,'B · Kitap','Dinleme ve kayıt adımlarından sonra yanıtın “Kitap” ise bu şıkkı seç.'],
    [0,869,824,96,'C · Çanta','Dinleme ve kayıt adımlarından sonra yanıtın “Çanta” ise bu şıkkı seç.'],
    [0,977,824,96,'D · Defter','Dinleme ve kayıt adımlarından sonra yanıtın “Defter” ise bu şıkkı seç.']
  ]);
  source('ornek-and-kayit','ekranlar/ornek-and-kayit.png',824,2540,[0,0,824,1110],'Sesli soru · kayıt sırasında');
  A('calisma','ornek-and-kayit','Sesli soru · kayıt sırasında',[
    [24,407,776,80,'Model sesi yeniden dinle','Örneği yeniden dinle.'],
    [24,511,776,80,'Kaydı tamamla','Sözcüğü söyledikten sonra kaydı durdur.'],
    [0,653,824,96,'A · Kalem','Dinleme ve kayıt adımlarından sonra yanıtın “Kalem” ise bu şıkkı seç.'],
    [0,761,824,96,'B · Kitap','Dinleme ve kayıt adımlarından sonra yanıtın “Kitap” ise bu şıkkı seç.'],
    [0,869,824,96,'C · Çanta','Dinleme ve kayıt adımlarından sonra yanıtın “Çanta” ise bu şıkkı seç.'],
    [0,977,824,96,'D · Defter','Dinleme ve kayıt adımlarından sonra yanıtın “Defter” ise bu şıkkı seç.']
  ]);
  source('ornek-and-dinle','ekranlar/ornek-and-dinle.png',824,2540,[0,0,824,1200],'Sesli soru · kendi kaydını dinleme');
  A('calisma','ornek-and-dinle','Sesli soru · kendi kaydını dinleme',[
    [24,407,776,80,'Model sesi yeniden dinle','Örneği yeniden dinle.'],
    [24,511,776,80,'Kendi sesimi kaydet','Mikrofon iznini kontrol edip kendi kaydını başlat.'],
    [24,607,776,80,'Kaydımı dinle ve karşılaştır','Kaydını dinleyip model sesle karşılaştır.'],
    [0,749,824,96,'A · Kalem','Dinleme ve kayıt adımlarından sonra yanıtın “Kalem” ise bu şıkkı seç.'],
    [0,857,824,96,'B · Kitap','Dinleme ve kayıt adımlarından sonra yanıtın “Kitap” ise bu şıkkı seç.'],
    [0,965,824,96,'C · Çanta','Dinleme ve kayıt adımlarından sonra yanıtın “Çanta” ise bu şıkkı seç.'],
    [0,1073,824,96,'D · Defter','Dinleme ve kayıt adımlarından sonra yanıtın “Defter” ise bu şıkkı seç.']
  ]);

  // Test profilleriyle alınan ayar ekranları. Koordinatlar özgün piksellerdir.
  W('kurulum', 'windows-panel-bugun', 'Bugünkü hakkı okuyun', [
    [303,137,231,84,'Kullanılan süre','Bugün harcanan süre burada görünür.'],
    [1017,136,137,82,'Kalan süre','Çocuğun bugün kullanabileceği dakikaya bakın.'],
    [304,435,205,105,'Soru ödülü','Soruyla kazanılan dakikayı ve doğru sayısını birlikte okuyun.'],
    [747,435,214,105,'Doğru cevap oranı','Doğru sayısını toplam soru sayısıyla karşılaştırın.'],
    [973,435,186,109,'En çok açılanlar','Bugün en çok kullanılan uygulamalar bu kartta sıralanır.'],
    [308,238,630,43,'Bugünkü hak','Günlük planı, soruyla kazanılan süreyi ve üst sınırı bu satırda karşılaştırın.']
  ]);

  W('cocuk', 'ornek-win-cocuk-gorev', 'Çocuk ekranında bekleyen görevler', [
    [30,95,151,52,'Tamamladım · kitap','Kitabı bitirdiğinde kendi kitabının altındaki düğmeye bas.',[8,0,395,346]],
    [30,264,151,52,'Tamamladım · ekran dışı','Görevi bitirince buraya bas. Ekran kullanımıyla ilgili soruyu yanıtla ve onayı bekle.',[8,0,395,346]]
  ]);

  W('esle', 'ak-82', 'Aileye katılın veya cihaz ekleyin', [
    [1302,343,394,50,'Aileye Katıl','Aileye katılacak cihazda ilk düğmeyi kullanın.'],
    [1302,400,394,50,'Cihaz Ekle','Ebeveyn cihazında yeni bağlantı için ikinci düğmeyi seçin.'],
    [1301,470,117,49,'Şimdilik atla','Cihazları daha sonra eşleştirmek için bu seçeneğe dokunun.'],
    [1579,470,122,50,'Devam et','Bağlantıyı tamamladığınızda etkinleşen düğmeyle ilerleyin.']
  ]);

  W('destek', 'windows-kurallar', 'Günlük sınırı değiştirin', [
    [18,132,212,48,'Kurallar','Aile panelinin solundan Kurallar’ı açın.'],
    [935,298,210,48,'Her gün verilen süre','Eksi ile süreyi azaltın, artı ile artırın. Ortadaki değer günlük başlangıç hakkıdır.'],
    [935,358,210,48,'Bir günde en fazla','Ödül ve havuz dahil üst sınırı bu satırdaki artı ve eksi ile ayarlayın.'],
    [1083,463,61,40,'Haftalık tablo','Günler farklı olacaksa sağdaki anahtarı açın. Günleri düzenledikten sonra sayfanın aşağısındaki Kaydet’e basın.'],
    [1078,839,91,50,"Kaydet","Bir süreyi değiştirdiğinizde sağ alttaki Kaydet etkinleşir. Kaydet’e basarak günlük sınırı uygulayın."],
    [935,298,48,48,"Her gün verilen süre · Azalt","“Her gün verilen süre” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,298,48,48,"Her gün verilen süre · Artır","“Her gün verilen süre” satırında değeri artırmak için sağdaki artıya basın."],
    [935,358,48,48,"Bir günde en fazla · Azalt","“Bir günde en fazla” satırında değeri azaltmak için soldaki eksiye basın."],
    [1095,358,48,48,"Bir günde en fazla · Artır","“Bir günde en fazla” satırında değeri artırmak için sağdaki artıya basın."]
  ]);

  A('cocuk', 'ornek-and-kitap', 'Kitap bitişini bildir', [
    [40,48,154,80,'Geri','Önceki ekrana dön.'],
    [40,660,744,136,'Yanıtın','Kitabın adını kontrol et. Varsa bitiş sorusunu yanıtla.'],
    [40,860,744,80,"Bitirdim · ebeveyne gönder","Önce kitabın sorusunu Yanıtın alanında cevapla. Bitirdim · ebeveyne gönder’e dokun ve onayı bekle."]
  ]);

  A('destek', 'android-hafta', 'Haftalık tavan', [
    [689,291,118,78,'Haftalık tavan açık','Her güne ayrı dakika vermek için bu anahtarı açın.'],
    [21,437,782,122,'Pazartesi','Pazartesi için toplam süreyi dakika olarak girin.'],
    [21,615,782,122,'Salı','Salı için toplam süreyi dakika olarak girin.'],
    [21,793,782,122,'Çarşamba','Çarşamba için toplam süreyi dakika olarak girin.'],
    [21,971,782,122,'Perşembe','Perşembe için toplam süreyi dakika olarak girin.'],
    [21,1149,782,122,'Cuma','Cuma için toplam süreyi dakika olarak girin.'],
    [21,1327,782,122,'Cumartesi','Cumartesi için toplam süreyi dakika olarak girin.'],
    [21,1505,782,122,'Pazar','Pazar için toplam süreyi dakika olarak girin.'],
    [21,1653,782,86,'Kaydet','Yedi günü kontrol edip haftalık tavanın altındaki Kaydet’e dokunun.'],
    [664,48,138,68,'Daralt · Haftalık tavan','Haftalık tavan bölümünü daraltın. Kuralın durumu değişmez.']
  ]);

  source('ayar-win-dil', 'ekranlar/ayar-win-dil.png', 1020, 681, [0,0,1020,681], 'İlk açılış · Dil');
  W('kurulum:1', 'ayar-win-dil', 'İlk açılış · Dil', [
    [38,275,227,72,'Deutsch','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [277,275,227,72,'English','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [516,275,227,72,'Español','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [755,275,227,72,'Français','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [38,359,227,72,'日本語','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [277,359,227,72,'한국어','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [516,359,227,72,'Português (Brasil)','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [755,359,227,72,'Русский','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [38,443,227,72,'Türkçe','Panel ve çocuk ekranlarının dilini seçin. Ardından Devam’a basın.'],
    [849,570,133,72,'Devam','Seçilen dille PIN adımına geçin.']
  ]);

  source('ayar-win-ilkpin', 'ekranlar/ayar-win-ilkpin.png', 1020, 704, [0,0,1020,704], 'Ebeveyn PIN’i');
  W('kurulum pin', 'ayar-win-ilkpin', 'Ebeveyn PIN’i', [
    [38,325,945,72,'PIN','Çocuğun bilmediği 4–12 rakam girin.'],
    [38,466,945,72,'PIN tekrarı','Aynı sayıyı tekrar yazın.'],
    [38,594,107,72,'Geri','Dil seçimine dönün.'],
    [849,594,133,72,'Devam','PIN’i doğrulayıp kurtarma adımına geçin.']
  ]);

  source('ayar-win-kurtar', 'ekranlar/ayar-win-kurtar.png', 1020, 513, [0,0,1020,513], 'Kurtarma kodu');
  W('kurulum pin', 'ayar-win-kurtar', 'Kurtarma kodu', [
    [38,275,304,72,'Kurtarma kodu oluştur','Kodu oluşturup güvenli bir yere kaydedin.'],
    [38,402,107,72,'Geri','Önceki adıma dönün.'],
    [664,402,167,72,'Şimdilik atla','Kod oluşturmayı erteler. Daha sonra Güvenlik bölümünden oluşturabilirsiniz.'],
    [849,402,133,72,'Devam','Kodu kaydettiğinizi onayladıktan sonra ilerleyin.']
  ]);

  source('ayar-win-bilgi', 'ekranlar/ayar-win-bilgi.png', 1020, 977, [0,0,1020,977], 'Rıza ve gizlilik');
  W('kurulum:7', 'ayar-win-bilgi', 'Rıza ve gizlilik', [
    [38,710,36,36,'Onay kutusu','Bilgilendirmeyi okuyun. Yalnız kabul ediyorsanız kutuyu işaretleyin.',[16,683,864,96]],
    [38,866,107,72,'Geri','Önceki adıma dönün.'],
    [849,866,133,72,'Devam','Onay verdiyseniz kurulumu sürdürün.']
  ]);

  source('ayar-win-ileri', 'ekranlar/ayar-win-ileri.png', 1314, 552, [0,0,1314,552], 'Gelişmiş · Çocuk ve Kurallar');
  W('bugun:6', 'ayar-win-ileri', 'Gelişmiş · Çocuk ve Kurallar', [
    [1187,95,90,72,"Zaman Yönetimi","Günlere göre süreleri görmek için Zaman Yönetimi satırındaki ilk Aç düğmesine basın.",[893,65,421,454]],
    [1187,204,90,72,"Uygulamaları yönet","Uygulamaları yönet satırında sağdaki ikinci Aç düğmesine basın.",[893,65,421,454]],
    [1187,314,90,72,"Kurallar","Kurallar satırındaki üçüncü Aç düğmesine basın.",[893,65,421,454]],
    [1187,423,90,72,"Sınav","Sınav Modu satırındaki dördüncü Aç düğmesine basın.",[893,65,421,454]]
  ]);

  source('ayar-win-arsiv', 'ekranlar/ayar-win-arsiv.png', 1314, 269, [0,0,1314,269], 'Çocuklar · Arşivlenmiş profil');
  W('profil:12', 'ayar-win-arsiv', 'Çocuklar · Arşivlenmiş profil', [
    [818,95,148,72,'Düzenle','Bu çocuğun adını ve profil bilgilerini inceleyin.'],
    [978,95,135,72,'Geri Al','Arşivlenen profili etkin listeye döndürün.'],
    [1125,95,151,72,'Kalıcı Sil','Yalnız kaydı kalıcı olarak kaldırmak istiyorsanız seçin. Bu işlem geri alınamaz.']
  ]);

  source('ayar-win-fazla', 'ekranlar/ayar-win-fazla.png?v=20261216h', 1314, 444, [0,0,1314,444], 'Kurallar · Daha fazla seçenek');
  W('bugun:10', 'ayar-win-fazla', 'Kurallar · Daha fazla seçenek', [
    [1128,95,148,72,'Uygulama ve site sınırları','“Uygulama ve site sınırları” satırındaki Düzenle’ye basın. Uygulama ve internet ayarları açılır.',[865,56,449,344]],
    [1128,204,148,72,'Yanlış cevap kuralı','“Yanlış cevap kuralı” satırındaki Düzenle’ye basın. Sorular sayfası açılır.',[865,56,449,344]],
    [1128,314,148,72,'Yeni uygulamalar','En alttaki Düzenle’ye basın. Yeni kurulan uygulamalar için onay kuralını inceleyin.',[865,56,449,344]]
  ]);

  source('ayar-win-misafir', 'ekranlar/ayar-win-misafir.png', 1314, 468, [0,0,1314,468], 'Misafir modu · Başlatma');
  W('takvim:3', 'ayar-win-misafir', 'Misafir modu · Başlatma', [
    [965,222,72,72,'Süreyi azalt','Süreyi 15 dakika azaltın. En az 15 dakika seçebilirsiniz.'],
    [1205,222,72,72,'Süreyi artır','Süreyi 15 dakika artırın. En fazla 720 dakika seçebilirsiniz.'],
    [38,312,298,72,'Misafir modunu başlat','Etkin profili ve süreyi kontrol edip geçici arayı başlatın.'],
    [348,312,283,72,"Misafir modunu bitir","Bu örnekte misafir modu kapalı olduğu için düğme soluk. Aktif bir oturumu erken bitirmek için Misafir modunu bitir’e basın."]
  ]);

  source('ayar-win-sayac', 'ekranlar/ayar-win-sayac.png', 1314, 468, [0,0,1314,468], 'Misafir modu · Kalan süre');
  W('takvim:7', 'ayar-win-sayac', 'Misafir modu · Kalan süre', [
    [965,222,72,72,'Süreyi azalt','Süreyi 15 dakika azaltın. En az 15 dakika seçebilirsiniz.'],
    [1205,222,72,72,'Süreyi artır','Süreyi 15 dakika artırın. En fazla 720 dakika seçebilirsiniz.'],
    [38,312,298,72,'Misafir modunu başlat','Etkin profili ve süreyi kontrol edip geçici arayı başlatın.'],
    [348,312,283,72,'Misafir modunu bitir','Sayaç açıksa misafir modunu erken sonlandırıp normal plana dönün.'],
    [38,141,1239,63,'Bitiş saati ve kalan süre','Sayaç satırında normal kuralların ne zaman döneceğine bakın.']
  ]);

  source('ayar-win-havuz', 'ekranlar/ayar-win-havuz.png', 1314, 255, [0,0,1314,255], 'Kurallar · Süre havuzu');
  W('havuz:1', 'ayar-win-havuz', 'Kurallar · Süre havuzu', [
    [1193,38,84,72,'Süre havuzu','Devretmeyi açın. Bakiye sınırı ve saklama süresini okuyup Kurallar sayfasını kaydedin.']
  ]);

  source('ayar-win-site', 'ekranlar/ayar-win-site.png', 1314, 360, [0,0,1314,360], 'Site süre limitleri');
  W('web:3', 'ayar-win-site', 'Site süre limitleri', [
    [882,141,72,72,'Dakikayı azalt','Bu alan adı için günlük süreyi azaltın.'],
    [1098,141,72,72,'Dakikayı artır','Bu siteye daha uzun süre tanıyın.'],
    [1188,141,88,72,'Sil','Yalnız bu satırdaki süre sınırını kaldırır.'],
    [38,249,1075,72,'Site adresi','Alan adını yazın. Örnekte example.org kullanılmıştır.'],
    [1124,249,152,72,'Site ekle','Adresi listeye ekleyin. Ardından dakikayı ayarlayıp değişiklikleri kaydedin.']
  ]);

  source('ayar-win-program', 'ekranlar/ayar-win-program.png', 1314, 485, [0,0,1314,485], 'Uygulama seçimi');
  W('oyun:7', 'ayar-win-program', 'Uygulama seçimi', [
    [1151,39,124,72,'Kapat','Seçiciyi kapatıp listeye dönün.'],
    [39,129,1013,72,'Uygulama ara','Programın adını veya dosya adını yazın.'],
    [39,219,232,72,'Dosyadan (.exe)','Listede yoksa programın çalıştırılabilir dosyasını seçin.'],
    [283,219,125,72,'Yenile','Bilgisayardaki uygulama listesini yeniden yükleyin.'],
    [1163,354,106,72,'Ekle','Bu uygulamayı seçili listeye ekleyin. Süre sınırı koyuyorsanız dakikayı da düzenleyin.']
  ]);

  source('ayar-win-tarayici', 'ekranlar/ayar-win-tarayici.png', 1314, 363, [0,0,1314,363], 'Tarayıcı beyaz listesi');
  W('web:4', 'ayar-win-tarayici', 'Tarayıcı beyaz listesi', [
    [1193,38,84,72,'Beyaz liste','Seçtiğiniz tarayıcılara izin vermek için listeyi etkinleştirip kaydedin.'],
    [38,253,301,72,'Microsoft Edge','Bu satır her zaman izinlidir ve kapatılamaz.'],
    [350,253,301,72,'Firefox','Firefox kullanımına izin vermek için seçin.'],
    [663,253,301,72,'Chrome','Chrome kullanımına izin vermek için seçin.']
  ]);

  source('ayar-win-iyi', 'ekranlar/ayar-win-iyi.png?v=20261216h', 1314, 659, [0,0,1314,659], 'İyi Oluş ve Öğrenme');
  W('gorunum:3,4,8,9', 'ayar-win-iyi', 'İyi Oluş ve Öğrenme', [
    [1193,123,84,72,'Öğrenme kaydını aç','Çözülen soruları ve çalışmaları raporlarda kullanmak için açın.'],
    [1193,249,84,72,'Yumuşak iniş','Ekranın süre sonuna doğru kararmasını etkinleştirin.'],
    [965,348,72,72,'Eşiği azalt','Kararmayı süre sonuna yaklaştırın.'],
    [1205,348,72,72,'Eşiği artır','Kararmanın daha erken başlamasını sağlayın.'],
    [1193,457,84,72,'Göz molası hatırlatması','Düzenli göz molası hatırlatmalarını açın.'],
    [965,547,72,72,'Aralığı azalt','Hatırlatma aralığının solundaki eksi (−) düğmesiyle dakikayı azaltın.'],
    [1205,547,72,72,'Aralığı artır','Hatırlatma aralığının sağındaki artı (+) düğmesiyle dakikayı artırın.']
  ]);

  source('ayar-win-erisim', 'ekranlar/ayar-win-erisim.png', 1314, 920, [0,0,1314,920], 'Cihaz ve mesajlar · Erişilebilirlik');
  W('gorunum:5,7', 'ayar-win-erisim', 'Cihaz ve mesajlar · Erişilebilirlik', [
    [1193,95,84,72,'Erişilebilirlik','Alttaki seçenekleri düzenlemek için açın.'],
    [1193,231,84,72,'Disleksi dostu yazı tipi','Okumayı kolaylaştıran yazı tipini deneyin.'],
    [1193,321,84,72,'Azaltılmış hareket','Geçişlerdeki hareketi azaltın.'],
    [1193,411,84,72,'Yüksek kontrast','Metin ile arka plan arasındaki farkı artırın.'],
    [1193,501,84,72,'Renk paleti','Göstergelerin renklerini daha kolay ayırt etmek için açın.'],
    [1193,591,84,72,'Klavye odağı','Tab ile seçili denetimin görünmesini sağlayın.'],
    [38,762,238,72,'%100','Normal boyutu kullanın.'],
    [288,762,238,72,'%125','Metni ve pencereyi dörtte bir büyütün.'],
    [538,762,238,72,'%150','Bir buçuk kat ölçeği deneyin.'],
    [788,762,238,72,'%200','İki kat ölçek için seçin. Kaydettikten sonra programı yeniden başlatın.']
  ]);

  source('ayar-win-lisans', 'ekranlar/ayar-win-lisans.png', 1314, 732, [0,0,1314,732], 'Ayarlar · Lisans ve sürüm');
  W('yedek:3', 'ayar-win-lisans', 'Ayarlar · Lisans ve sürüm', [
    [38,175,138,72,'Satın al','Microsoft Store’daki satın alma sayfasını açın.'],
    [188,175,257,72,'Yeniden kontrol et','Daha önce satın aldıysanız aynı mağaza hesabıyla lisansı yeniden sorgulayın.'],
    [31,285,204,68,'Erişim kodum var','Kod girişini açın.'],
    [38,400,1239,72,'Erişim kodu','Size verilen AKY1 kodunun tamamını girin. Kodu başkalarıyla paylaşmayın.'],
    [38,484,231,72,'Kodu etkinleştir','Kodu doğrulatın ve sonucu kontrol edin.']
  ]);

  source('ayar-win-satin', 'ekranlar/ayar-win-satin.png', 540, 929, [0,0,540,929], 'İlk açılış · Deneme süresi doldu');
  W('yedek:5', 'ayar-win-satin', 'İlk açılış · Deneme süresi doldu', [
    [38,374,465,72,'Satın al','Microsoft Store’daki satın alma sayfasını açın.'],
    [38,464,465,72,'Satın aldım — yeniden kontrol et','Daha önce satın aldıysanız aynı mağaza hesabıyla lisansı yeniden sorgulayın.'],
    [31,574,204,68,'Erişim kodum var','Kod girişini açın.'],
    [38,689,465,72,'Erişim kodu','Size verilen AKY1 kodunun tamamını girin. Kodu başkalarıyla paylaşmayın.'],
    [38,773,231,72,'Kodu etkinleştir','Kodu doğrulatın ve sonucu kontrol edin.']
  ]);

  source('ayar-win-kapat', 'ekranlar/ayar-win-kapat.png', 1314, 324, [0,0,1314,324], 'Programı Kapat');
  W('koruma:11', 'ayar-win-kapat', 'Programı Kapat', [
    [38,169,211,72,'AliKa’yı Kapat','Çalışan uygulamadan çıkış içindir. Yalnız panelden ayrılmak için Paneli kilitle’yi kullanın.']
  ]);

  source('ayar-win-sorular', 'ekranlar/ayar-win-sorular.png', 1314, 465, [0,0,1314,465], 'Sorular · Ödül ve günlük sınırlar');
  W('odul:6', 'ayar-win-sorular', 'Sorular · Ödül ve günlük sınırlar', [
    [1193,38,84,72,'Soru sistemi açık','Soru çözerek süre kazanmayı açın veya durdurun.'],
    [965,174,72,72,'Doğru sayısını azalt','Bir dakika için daha az doğru cevap isteyin.'],
    [1205,174,72,72,'Doğru sayısını artır','Bir dakika için en fazla 20 doğru isteyebilirsiniz.'],
    [965,264,72,72,'Ödül tavanını azalt','Günlük dakika sınırını düşürün. Sıfır sınırı kaldırır.'],
    [1205,264,72,72,'Ödül tavanını artır','Günlük ödül sınırını yükseltin.'],
    [965,354,72,72,'Soru sınırını azalt','Günlük soru sayısını düşürün. Sıfır sınırı kaldırır.'],
    [1205,354,72,72,'Soru sınırını artır','Günlük soru sayısını yükseltin.']
  ]);

  source('ayar-win-duzen', 'ekranlar/ayar-win-duzen.png', 1239, 1146, [0,0,1239,1146], 'Soru düzenleyicisi · Doğru şık');
  W('banka:6', 'ayar-win-duzen', 'Soru düzenleyicisi · Doğru şık', [
    [27,116,1185,72,'Ders','Sorunun dersini yazın.'],
    [27,245,1185,131,'Soru','Soru metnini girin.'],
    [45,448,36,36,'A doğru','Doğru yanıt A ise bu daireyi seçin.'],
    [153,430,1059,72,'A seçeneği','A şıkkının metnini yazın.'],
    [45,532,36,36,'B doğru','Doğru yanıt B ise bu daireyi seçin.'],
    [153,514,1059,72,'B seçeneği','B şıkkının metnini yazın.'],
    [45,616,36,36,'C doğru','Doğru yanıt C ise bu daireyi seçin.'],
    [153,598,1059,72,'C seçeneği','C şıkkının metnini yazın.'],
    [45,700,36,36,'D doğru','Doğru yanıt D ise bu daireyi seçin.'],
    [153,682,1059,72,'D seçeneği','D şıkkının metnini yazın.'],
    [45,784,36,36,'E doğru','Doğru yanıt E ise bu daireyi seçin.'],
    [153,766,1059,72,'E seçeneği','E şıkkının metnini yazın.'],
    [27,895,1185,98,'Açıklama','Doğru cevabın nedenini açıklayın.'],
    [27,1044,133,72,'Kaydet','Tek bir doğru şıkkın seçildiğini doğrulayıp kaydedin.'],
    [172,1044,136,72,'Vazgeç','Düzenleyiciyi kaydetmeden kapatın.']
  ]);

  source('ayar-win-toplu', 'ekranlar/ayar-win-toplu.png?v=20261216h', 1314, 1680, [0,0,1314,1680], 'Toplu soru ekle');
  W('banka:8 aktar', 'ayar-win-toplu', 'Toplu soru ekle', [
    [56,354,1203,203,'Sabit bölüm','Çıktı biçimi için verilen kuralları koruyun.'],
    [56,568,1203,164,'İstem metni','Ülke, sınıf ve ders bilgilerini kendi çalışmanıza göre düzenleyin.'],
    [56,744,148,72,'Kopyala','Hazırladığınız istemi panoya alın.'],
    [38,968,1239,72,'Konu','Gerekirse sorulara ortak bir konu yazın.'],
    [38,1058,251,72,'Dosyadan yükle','Hazır dosyayı seçin.'],
    [38,1148,1239,359,'Soruları yapıştır','Soru, şıklar ve doğru cevap bilgisini buraya yapıştırın.'],
    [38,1570,129,72,'Önizle','Atlanan satırları inceleyin. Düzeltirseniz tekrar önizleyin.'],
    [179,1570,211,72,'Ekle ve kaydet','Önizlemede soru sayısı ve cevaplar doğruysa Ekle ve kaydet’e basın.'],
    [402,1570,136,72,'Vazgeç','Toplu eklemeyi kapatın.']
  ]);

  source('ayar-win-sihir', 'ekranlar/ayar-win-sihir.png', 1314, 1398, [0,0,1314,1398], 'Soru bankamı hazırla · Kapsam');
  W('banka:5 aktar', 'ayar-win-sihir', 'Soru bankamı hazırla · Kapsam', [
    [39,233,1236,72,'Ülke','Müfredatın ülkesini belirleyin.'],
    [39,374,84,72,'1. sınıf','Hedef sınıf 1 ise burayı seçin.'],
    [135,374,84,72,'2. sınıf','Hedef sınıf 2 ise burayı seçin.'],
    [231,374,84,72,'3. sınıf','Hedef sınıf 3 ise burayı seçin.'],
    [327,374,84,72,'4. sınıf','Hedef sınıf 4 ise burayı seçin.'],
    [423,374,84,72,'5. sınıf','Hedef sınıf 5 ise burayı seçin.'],
    [519,374,84,72,'6. sınıf','Hedef sınıf 6 ise burayı seçin.'],
    [615,374,84,72,'7. sınıf','Hedef sınıf 7 ise burayı seçin.'],
    [711,374,84,72,'8. sınıf','Hedef sınıf 8 ise burayı seçin.'],
    [807,374,84,72,'9. sınıf','Hedef sınıf 9 ise burayı seçin.'],
    [903,374,84,72,'10. sınıf','Hedef sınıf 10 ise burayı seçin.'],
    [999,374,84,72,'11. sınıf','Hedef sınıf 11 ise burayı seçin.'],
    [1095,374,84,72,'12. sınıf','Hedef sınıf 12 ise burayı seçin.'],
    [39,515,238,72,'Tek konu','Yalnız aşağıdaki konuyu kullanın.'],
    [289,515,238,72,'Dersin tamamı','Seçilen dersin tamamını kapsayın.'],
    [538,515,238,72,'Tüm dersler','Sınıfın tamamını kapsayın.'],
    [39,655,1236,72,'Ders','Ders adını seçin veya yazın.'],
    [39,796,1236,72,'Konu','Tek konu seçtiyseniz konuyu girin.'],
    [39,936,84,72,'25 soru','Bankada 25 soru isteyin.'],
    [135,936,84,72,'50 soru','Bankada 50 soru isteyin.'],
    [231,936,84,72,'100 soru','Bankada 100 soru isteyin.'],
    [327,936,84,72,'200 soru','Bankada 200 soru isteyin.'],
    [39,1077,1236,72,'Banka adı','Listede tanıyacağınız bir ad verin.'],
    [39,1242,396,72,'İstemi kopyala ve ChatGPT’yi aç','Seçimlerinizi doğrulayın. İstemi açılan sayfaya yapıştırın.'],
    [447,1242,418,72,'İçerik kataloğu','Hazır içeriklere bakın.'],
    [877,1242,136,72,'Vazgeç','Sihirbazı kapatın.']
  ]);

  source('ayar-win-bul', 'ekranlar/ayar-win-bul.png', 1314, 1488, [0,0,1314,1488], 'Soru bankası · Dosyayı doğrula');
  W('banka aktar:7', 'ayar-win-bul', 'Soru bankası · Dosyayı doğrula', [
    [39,233,1236,72,'Ülke','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,374,84,72,'1. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [135,374,84,72,'2. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [231,374,84,72,'3. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [327,374,84,72,'4. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [423,374,84,72,'5. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [519,374,84,72,'6. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [615,374,84,72,'7. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [711,374,84,72,'8. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [807,374,84,72,'9. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [903,374,84,72,'10. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [999,374,84,72,'11. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [1095,374,84,72,'12. sınıf','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,515,238,72,'Tek konu','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [289,515,238,72,'Dersin tamamı','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [538,515,238,72,'Tüm dersler','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,655,1236,72,'Ders','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,796,1236,72,'Konu','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,936,84,72,'25 soru','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [135,936,84,72,'50 soru','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [231,936,84,72,'100 soru','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [327,936,84,72,'200 soru','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,1077,1236,72,'Banka adı','Hazırlanan isteğin seçimleri kilitlidir. Dosyayı denetlemeden önce bu değeri kontrol edin.'],
    [39,1242,391,72,'İndirilen dosyayı bul ve denetle','Bu istek için indirilen özgün ZIP dosyasını seçin.'],
    [442,1242,378,72,'Tam bankayı kütüphaneye kur','Denetim tamamlandığında sayı ve konu doğruysa kurulumu onaylayın.'],
    [833,1242,418,72,'İçerik kataloğu','Hazır içerikleri açın.'],
    [39,1326,136,72,'Vazgeç','Kurulum yapmadan kapatın.']
  ]);

  source('ayar-win-ekle', 'ekranlar/ayar-win-ekle.png', 1314, 1382, [0,0,1314,1382], 'Kütüphane · İçerik Ekle');
  W('aktar:1,2,3 banka', 'ayar-win-ekle', 'Kütüphane · İçerik Ekle', [
    [1187,251,90,72,'Doğrulanmış içerik indir','Doğrulanmış içerik satırında Aç’a basın. Katalogdan ülke, sınıf ve ders seçin.'],
    [1159,360,118,72,'Soru bankası hazırla','Kapsam ve soru sayısını belirlemek için Başla’ya basın.'],
    [1119,533,157,72,"XLSX içe aktar","Bilgisayarımdan ekle bölümünde XLSX satırındaki ilk İçe Aktar düğmesiyle dosyayı seçip önizleyin.",[902,494,412,367]],
    [1119,642,157,72,"AliKa paketi","Bilgisayarımdan ekle bölümünde AliKa içerik paketi satırındaki ikinci İçe Aktar düğmesiyle doğrulanmış .alika dosyasını seçin.",[902,494,412,367]],
    [1119,752,157,72,"Belge veya kitap","Bilgisayarımdan ekle bölümünde Belge veya kitap satırındaki üçüncü İçe Aktar düğmesine basın. PDF, EPUB veya metin belgesi seçin.",[902,494,412,367]],
    [1094,925,182,72,'TXT kaydet','“Boş AliKa XLSX şablonunu indir” satırındaki TXT kaydet düğmesine basın. Şablonun kaydedileceği yeri seçin.'],
    [1119,1034,157,72,"Konu ve soru CSV","Diğer yöntemler ve araçlar bölümünde Konu anlatımı + soru CSV satırında İçe Aktar’a basın. Birlikte hazırlanmış iki dosyayı seçin.",[906,894,408,461]],
    [1119,1144,157,72,"Hızlı soru CSV","Hızlı soru CSV dosyasını seç satırındaki İçe Aktar’a basın ve tek dosyayı doğrulayın.",[906,894,408,461]],
    [1084,1253,193,72,'Klasörü tara','Desteklenen içeriklerin bulunduğu klasörü seçin.']
  ]);

  source('ayar-win-zorluk', 'ekranlar/ayar-win-zorluk.png', 1314, 1449, [0,0,1314,1449], 'Ders Arşivi · Arama ve soru önizleme');
  W('kutuphane:6', 'ayar-win-zorluk', 'Ders Arşivi · Arama ve soru önizleme', [
    [38,38,107,72,'Geri','Bir üst düzeye çıkın.'],
    [162,38,129,72,'Ders Arşivi','Arşivin başına dönün.'],
    [304,38,139,72,'Matematik','Örnekte seçilen derse geri dönün.'],
    [38,128,1239,72,'Ara','Ders, konu veya başlık arayın. Tüm kayıtları görmek için metni silin.'],
    [38,262,238,72,'Tüm müfredatlar','Müfredat filtresini kaldırın.'],
    [288,262,238,72,'MEB','Yalnız MEB müfredatını gösterin.'],
    [38,505,238,72,'Tüm zorluklar','Zorluk filtresini kaldırın.'],
    [288,505,238,72,'Zorluk 1','Yalnız 1. düzeydeki soruları gösterin.'],
    [538,505,238,72,'Zorluk 2','Yalnız 2. düzeydeki soruları gösterin.'],
    [788,505,238,72,'Zorluk 3','Yalnız 3. düzeydeki soruları gösterin.'],
    [1038,505,238,72,'Zorluk 4','Yalnız 4. düzeydeki soruları gösterin.'],
    [38,589,238,72,'Zorluk 5','Yalnız 5. düzeydeki soruları gösterin.'],
    [1152,895,124,72,'Kapat','Soru önizlemesini kapatın.'],
    [62,1263,175,72,'Hata bildir','İçerikteki yanlışı bildirin.'],
    [249,1263,214,72,'Kaynağı kaldır','Kaynağı silmek istiyorsanız etkisini kontrol edin. Bu işlem filtreleri temizlemez.']
  ]);

  source('ayar-win-sinif', 'ekranlar/ayar-win-sinif.png', 1239, 852, [0,0,1239,852], 'Sınıflandırılmamış içerik');
  W('kutuphane:8', 'ayar-win-sinif', 'Sınıflandırılmamış içerik', [
    [0,142,1239,72,'Ülke kodu','Türkiye için TR girin.'],
    [0,270,1239,72,'Müfredat','İlgili müfredatı yazın.'],
    [0,399,1239,72,'Sınıf','Hedef sınıfı girin.'],
    [0,527,1239,72,'Ders','İçeriğin ait olduğu dersi girin.'],
    [0,656,1239,72,'Konu','Doğru konu adını yazın.'],
    [0,740,133,72,'Kaydet','İçeriği arşive yerleştirin. Ardından ilgili konuyu kontrol edin.']
  ]);

  source('ayar-win-kitap', 'ekranlar/ayar-win-kitap.png', 1314, 530, [0,0,1314,530], 'Diğer İçerikler · Kitaplar ve paketler');
  W('kutuphane:9', 'ayar-win-kitap', 'Diğer İçerikler · Kitaplar ve paketler', [
    [38,374,166,72,'Oyun ekle','Desteklenen oyun paketini seçip onaydan önce içeriği inceleyin.']
  ]);

  source('ayar-win-arsivyedek', 'ekranlar/ayar-win-arsivyedek.png', 1314, 740, [0,0,1314,740], 'Kütüphane · Yedekleme');
  W('kutuphane:2 yedek:4', 'ayar-win-arsivyedek', 'Kütüphane · Yedekleme', [
    [38,204,630,72,'Ebeveyn PIN’i','İşlemi ebeveyn olarak doğrulayın.'],
    [38,365,630,72,'Yedek parolası','Oluştururken yeni parola belirleyin. Geri yüklerken dosyanın parolasını girin.'],
    [38,493,630,72,'Parola tekrarı','Yeni yedek için aynı parolayı yeniden girin.'],
    [38,583,207,72,'Yedek oluştur','Kütüphanenin şifreli kopyasını kaydedin.'],
    [257,583,170,72,'Geri yükle','Dosyayı seçip etkilenecek kayıtları kontrol edin.']
  ]);

  source('ayar-win-merkez', 'ekranlar/ayar-win-merkez.png', 1314, 432, [0,0,1314,432], 'Öğrenme Merkezi · Erişim');
  W('ders calisma', 'ayar-win-merkez', 'Öğrenme Merkezi · Erişim', [
    [1193,95,84,72,'Öğrenme Merkezi','Öğrenme özelliklerini etkinleştirin.'],
    [1193,185,84,72,'Çocuk notları','Çocuğun kendi notunu eklemesine izin verin.'],
    [1193,275,84,72,'Uyku saatinde ders','İzin verilen yaş grubunun ders erişimini düzenleyin.']
  ]);

  source('ayar-win-cihaz', 'ekranlar/ayar-win-cihaz.png', 1314, 863, [0,0,1314,863], 'Cihazlara işlem gönder · Ad değiştirme');
  W('esle:9', 'ayar-win-cihaz', 'Cihazlara işlem gönder · Ad değiştirme', [
    [38,267,301,91,'Hedef cihaz','Adını değiştireceğiniz eşleşmiş cihazı seçin.'],
    [38,474,238,72,'Adını değiştir','Ad düzenleme işlemini seçin.'],
    [38,598,1239,72,'Cihaz adını düzenle','Kolay tanınacak bir ad yazın.'],
    [38,706,133,72,'Kaydet','Yeni adı kaydedip cihaz listesinde kontrol edin.']
  ]);

  source('ayar-win-sinav', 'ekranlar/ayar-win-sinav.png', 1314, 566, [0,0,1314,566], 'Planlı sınav · Başlama zamanı');
  W('sinav:5', 'ayar-win-sinav', 'Planlı sınav · Başlama zamanı', [
    [38,410,193,72,'Sınavı başlat','Tarihi, süreyi ve soru sayısını kontrol edip sınavı başlatın.'],
    [242,410,207,72,'Sınavı iptal et','Yalnız bu sınavı iptal etmek için kullanın.']
  ]);

  source('ayar-win-gecmis', 'ekranlar/ayar-win-gecmis.png', 1314, 495, [0,0,1314,495], 'Tarama geçmişi');
  W('rapor:2', 'ayar-win-gecmis', 'Tarama geçmişi', [
    [38,153,110,72,'Tümü','Kaydedilen tüm başlıkları gösterin.'],
    [160,153,177,72,'Yalnız video','Listeyi video kayıtlarına daraltın.'],
    [38,340,229,72,'Geçmişi temizle','Yalnız kayıtları silmek istiyorsanız kullanın.']
  ]);

  source('ayar-win-istatistik', 'ekranlar/ayar-win-istatistik.png', 1314, 366, [0,0,1314,366], 'Başarı istatistiği');
  W('rapor:8', 'ayar-win-istatistik', 'Başarı istatistiği', [
    [38,210,226,72,'İstatistiği sıfırla','Konu başarı kayıtlarını sıfırlar. Soruları yeniden çözdürmek için Sorular bölümünü kullanın.']
  ]);

  source('ayar-win-karne', 'ekranlar/ayar-win-karne.png', 1314, 737, [0,0,1314,737], 'Çalışma planı · Karne ve Kapsül');
  W('rapor:6,9', 'ayar-win-karne', 'Çalışma planı · Karne ve Kapsül', [
    [1193,95,84,72,'Karne modülü aktif','Karne hazırlamayı açın.'],
    [1193,185,84,72,'Tam ad göster','Paylaşım öncesinde adın görünürlüğünü kontrol edin.'],
    [38,355,238,72,'Ekran süresi','Günlük süreleri karneye ekleyin.'],
    [288,355,238,72,'Ders ve konu hedefi','Çalışma hedeflerini dahil edin.'],
    [538,355,238,72,'Sınavlar','Sınav sonuçlarını dahil edin.'],
    [965,445,72,72,'Ayı azalt','Kapsülün süresini bir ay kısaltın.'],
    [1205,445,72,72,'Ayı artır','En çok 12 ay seçebilirsiniz.'],
    [38,582,338,72,'Karneyi dışa aktar (HTML)','Önce ayarları kaydedin. Sonra HTML dosyasını oluşturun.']
  ]);

  source('ayar-win-cikti', 'ekranlar/ayar-win-cikti.png', 1770, 1295, [190,0,1390,1240], 'Dışa aktarılan haftalık karne');
  W('rapor:10', 'ayar-win-cikti', 'Dışa aktarılan haftalık karne', [
    [260,40,495,59,'Karne dönemi','Başlıkta haftalık, aylık veya yıllık dönemi okuyun.'],
    [260,104,48,39,'Ad bilgisi','Örnekte tam ad kapalı olduğu için yalnız baş harf görünür.'],
    [330,147,108,36,'Tarih','Karnenin oluşturulduğu tarihi kontrol edin.'],
    [894,270,300,125,'Çalışılan gün','Dönemde kaç gün çalışıldığını okuyun.'],
    [250,465,1270,340,'Günlük süreler','Grafikte tarih ve kullanım dakikalarını karşılaştırın.']
  ]);

  source('ayar-win-olay', 'ekranlar/ayar-win-olay.png', 1314, 305, [0,0,1314,305], 'Bildirimler · Olay saati ve ayrıntılar');
  W('bildirim:1,2', 'ayar-win-olay', 'Bildirimler · Olay saati ve ayrıntılar', [
    [38,38,125,72,'Yenile','Son kayıtları yükleyin. Kilit saatiyle olay saatini karşılaştırın.'],
    [30,200,176,58,'Teknik ayrıntılar','Seçilen olayın ayrıntısını açın.']
  ]);

  source('ayar-win-uyari', 'ekranlar/ayar-win-uyari.png', 1314, 258, [0,0,1314,258], 'Sistem uyarıları');
  W('bildirim destek', 'ayar-win-uyari', 'Sistem uyarıları', [
    [32,133,1248,98,'Tekrar ve son görülme','Aynı uyarının kaç kez oluştuğunu ve en son ne zaman görüldüğünü kontrol edin.']
  ]);

  source('ayar-win-yanit', 'ekranlar/ayar-win-yanit.png', 1314, 536, [0,0,1314,536], 'Çocuk geri bildirimleri');
  W('destek bildirim', 'ayar-win-yanit', 'Çocuk geri bildirimleri', [
    [745,152,230,72,'Okundu işaretle','Yalnız bu mesajı okundu olarak işaretleyin.'],
    [988,152,134,72,'Yanıtla · kural','Bu mesaja cevap yazın.',[762,114,552,256]],
    [1134,152,143,72,'Temizle · kural','Yalnız bu kaydı kaldırın.',[762,114,552,256]],
    [988,272,134,72,'Yanıtla · ödev','Ödev mesajına cevap yazın.',[762,114,552,256]],
    [1134,272,143,72,'Temizle · ödev','Ödev bildirimini kaldırın.',[762,114,552,256]],
    [38,380,320,72,'Tümünü okundu işaretle','Okunmamış bildirimleri topluca işaretleyin.'],
    [369,380,263,72,'Okunanları temizle','Okundu durumundaki kayıtları temizleyin.']
  ]);

  source('ayar-win-kisa', 'ekranlar/ayar-win-kisa.png', 370, 354, [0,0,370,354], 'Bildirim alanı · Kısa panel');
  W('bugun:7', 'ayar-win-kisa', 'Bildirim alanı · Kısa panel', [
    [328,25,21,31,'Kapat','Yalnız kısa paneli kapatın.'],
    [32,101,89,29,'Bugünkü kullanım','Bugün geçen süreyi okuyun.'],
    [206,184,36,26,'Koruma','Koruma durumunu kontrol edin.'],
    [30,251,45,26,'Hedef','Planlanan günlük süreyi okuyun.'],
    [180,251,78,26,'Kalan süre','Bugün kullanılabilecek süreyi görün.'],
    [21,290,328,43,'Paneli Aç','Kuralları düzenlemek için ebeveyn girişini açın.']
  ]);

  source('ayar-win-kilit', 'ekranlar/ayar-win-kilit.png', 1160, 940, [0,0,1160,940], 'Günlük sınır · Çocuk kilit ekranı');
  W('cocuk:1,3,7 havuz', 'ayar-win-kilit', 'Günlük sınır · Çocuk kilit ekranı', [
    [474,257,600,74,'Kilit nedeni','Başlığı ve altındaki kuralı okuyun.'],
    [474,390,600,26,'Neden kilitli?','Kilidin hangi kurala bağlı olduğunu kontrol edin.'],
    [977,469,77,43,'Havuz bakiyesi','Biriken dakikaları okuyun.'],
    [500,526,548,54,'Havuzdan 15 dk kullan','Bakiyeniz ve günlük harcama hakkınız yeterliyse süreyi kullanın.'],
    [480,626,279,54,'Ders Çalış','Erişime açık dersleri ve görevleri bulun.'],
    [789,626,279,54,'Aileme mesaj gönder','Kural hakkında ailenize yazın.'],
    [1010,871,126,53,'Ebeveyn girişi','Ebeveyn kendi PIN’iyle giriş yapar.'],
    [24,871,144,53,'Bilgisayarı Kapat','Bu düğme bilgisayarı kapatır. Devam etmek istiyorsanız kullanmayın.']
  ]);

  source('ayar-win-gorus', 'ekranlar/ayar-win-gorus.png', 620, 570, [0,0,620,510], 'Kilit ekranı · Aileme mesaj');
  W('cocuktan:6 cocuk', 'ayar-win-gorus', 'Kilit ekranı · Aileme mesaj', [
    [24,114,572,120,'Aileme mesaj','Sorunuzu en fazla 500 karakterle yazın.'],
    [24,288,100,51,'Gönder','Mesajı eşleşmiş aile cihazına iletin.'],
    [132,288,120,50,'Durumu yenile','Teslim durumunu ve yeni yanıtı kontrol edin.'],
    [525,288,71,50,'Kapat','Kilit ekranına dönün.'],
    [35,452,550,23,'Ebeveyn yanıtı','Gelen cevabı ilgili mesajın altında okuyun.']
  ]);

  source('ayar-win-konu', 'ekranlar/ayar-win-konu.png', 780, 480, [0,0,780,205], 'Okulda işlediklerim · Konu seçimi');
  W('calisma:1', 'ayar-win-konu', 'Okulda işlediklerim · Konu seçimi', [
    [26,28,30,26,"Sınıfın tamamı","Tüm sınıfın konularını kapsamak istiyorsanız işaretleyin.",[6,0,336,202]],
    [30,94,34,28,"Dersin tamamı","Bu dersteki bütün konuları seçin.",[6,0,336,202]],
    [80,82,190,49,"Dersi aç","Konu listesini açmak veya kapatmak için ders başlığına basın."],
    [44,148,30,30,"Kesirler","Yalnız işlediğiniz konuyu işaretleyin. Parantez içindeki sayı soru adedidir.",[6,0,336,202]]
  ]);

  source('ayar-win-plan', 'ekranlar/ayar-win-plan.png', 740, 395, [0,0,740,328], 'Sınav çalışma planı');
  W('calisma:5', 'ayar-win-plan', 'Sınav çalışma planı', [
    [497,24,147,50,'Planı düzenle','Mevcut planın süresini ve konularını değiştirin.'],
    [656,24,61,50,'Sil','Yalnız bu planı kaldırmak istiyorsanız seçin.'],
    [159,104,554,19,'Sınav adı','Sınavı tanıyacağınız bir ad girin.'],
    [159,133,554,19,'Sınav tarihi','Sınav gününü ekrandaki biçimde yazın.'],
    [159,162,554,19,'Günlük dakika','Her gün ayıracağınız çalışma süresini girin.'],
    [159,191,554,19,'Konular','Ders ve konuyu aralarına eğik çizgi koyarak yazın.'],
    [27,248,140,54,'Plan oluştur','Planı kaydedin. Ardından eksik içerik uyarılarını inceleyin.']
  ]);

  source('ayar-win-studio', 'ekranlar/ayar-win-studio.png', 820, 840, [0,0,820,840], 'Ders stüdyosu · Deneme sorusu');
  W('calisma:6', 'ayar-win-studio', 'Ders stüdyosu · Deneme sorusu', [
    [708,10,92,55,'Kapat','Soru penceresini kapatın.'],
    [41,154,143,53,'Konudan hatırlat','Soruyu yanıtlamadan önce ders ipucunu okuyun.'],
    [92,226,662,55,'A · 1/4','A seçeneğini işaretleyin.'],
    [92,297,662,55,'B · 2/4','B seçeneğini işaretleyin.'],
    [92,368,662,55,'C · 3/4','C seçeneğini işaretleyin.'],
    [92,439,662,55,'D · 4/4','D seçeneğini işaretleyin.'],
    [24,767,156,59,'Önceki aşama','Bir önceki çalışma ekranına dönün.'],
    [606,765,190,63,'Cevabı kontrol et','Şıkkı seçtikten sonra yanıtı denetleyin.']
  ]);

  source('ayar-win-not', 'ekranlar/ayar-win-not.png', 570, 370, [0,0,570,370], 'Notlarım');
  W('calisma', 'ayar-win-not', 'Notlarım', [
    [18,64,534,197,'Not metni','Dersle ilgili kısa notunuzu yazın.'],
    [411,300,141,56,'Notu kaydet','Yazıyı saklayıp çalışma defterinden kontrol edin.']
  ]);

  source('ayar-win-defter', 'ekranlar/ayar-win-defter.png', 890, 710, [0,0,890,710], 'Çalışma Defterim');
  W('calisma', 'ayar-win-defter', 'Çalışma Defterim', [
    [788,13,83,53,'Kapat','Defteri kapatın.'],
    [663,270,169,54,'Defterden çıkar','Kaydedilen örneği kaldırın.'],
    [658,337,174,54,'Örneğin dersini aç','Örneğin bağlı olduğu derse dönün.'],
    [43,499,170,52,'Notun dersini aç','Notun kaydedildiği derse gidin.'],
    [703,499,131,52,'Notu kaldır','İlgili notu silmek için seçin.'],
    [43,653,170,52,'Yer iminin dersini aç','Kaydedilen ders adımına dönün.'],
    [671,653,163,52,'Yer imini kaldır','İlgili yer imini listeden çıkarın.']
  ]);

  source('ayar-win-odak', 'ekranlar/ayar-win-odak.png', 450, 320, [62,0,326,245], 'Çocuk ekranı · Odak oturumu');
  W('calisma:7 odak', 'ayar-win-odak', 'Çocuk ekranı · Odak oturumu', [
    [167,64,115,50,'Geçen süre','Oturum süresini ödül koşuluyla karşılaştırın.'],
    [135,166,180,48,'Odağı Bitir','Oturumu bitirir. Erken bitirirseniz ödül alamayabilirsiniz.']
  ]);

  source('ayar-win-detay', 'ekranlar/ayar-win-detay.png', 790, 423, [0,0,555,349], 'Klasik panel · Süre Havuzu');
  W('havuz:6', 'ayar-win-detay', 'Klasik panel · Süre Havuzu', [
    [15,68,101,24,'Süre Havuzu','Kullanılmayan süreyi biriktirmeyi açın.'],
    [275,134,80,28,'Günlük kazanma','Bir günde birikebilecek dakika miktarını yazın.'],
    [275,166,80,28,'Günlük harcama','Bir günde harcanabilecek dakika miktarını yazın.'],
    [275,198,80,28,'Bakiye tavanı','Toplam birikim sınırını belirleyin.'],
    [275,230,80,28,'Son kullanma süresi','Birikimin kaç gün saklanacağını yazın.'],
    [15,294,120,28,'Kaydet','Dört sınırı kontrol edip kaydedin.']
  ]);

  source('ayar-win-yonet', 'ekranlar/ayar-win-yonet.png', 835, 370, [0,0,835,222], 'Öğrenme Merkezi · Planlar ve özel notlar');
  W('ders:9', 'ayar-win-yonet', 'Öğrenme Merkezi · Planlar ve özel notlar', [
    [728,63,89,28,'Planı düzenle','Çalışma planının günlük süresini düzenleyin.'],
    [662,63,60,28,'Planı sil','Seçilen planı kaldırır.',[545,30,289,187]],
    [747,169,70,28,'İncele','Bu çocuğun notunu açın.'],
    [681,169,60,28,'Notu sil','Yalnız seçilen özel notu kaldırır.',[545,30,289,187]]
  ]);

  source('ayar-win-carkayar', 'ekranlar/ayar-win-carkayar.png', 800, 255, [0,0,560,202], 'Şans Çarkı · Destekleyen sürümler');
  W('odul:8', 'ayar-win-carkayar', 'Şans Çarkı · Destekleyen sürümler', [
    [30,61,162,24,'Şans Çarkı’nı etkinleştir','ALTIN özelliği bulunan sürümlerde çarkı açın.'],
    [30,156,120,28,'Kaydet','Çevirme ücretini ve kalan hakkı kontrol edip kaydedin.']
  ]);

  source('ayar-win-cark', 'ekranlar/ayar-win-cark.png', 450, 604, [0,0,450,535], 'Şans Çarkı · Örnek çocuk ekranı');
  W('odul', 'ayar-win-cark', 'Şans Çarkı · Örnek çocuk ekranı', [
    [16,12,67,28,'ALTIN','Çevirme ücretine yetecek bakiye var mı kontrol edin.'],
    [393,12,41,28,'Kalan hak','Bugünkü çevirme hakkını okuyun.'],
    [135,420,180,48,'ÇEVİR','Gösterilen ücret karşılığında bir çevirme başlatın.']
  ]);

  source('ayar-win-pin', 'ekranlar/ayar-win-pin.png', 320, 105, [0,0,320,105], 'Klasik panel · PIN kurtarma');
  W('pin:6,7', 'ayar-win-pin', 'Klasik panel · PIN kurtarma', [
    [63,26,194,19,'Kurtarma kodu','Bu bilgisayara ait 32 karakterlik kodu girin. Kodunuzu kimseyle paylaşmayın.'],
    [75,55,80,26,'OK','Yeni PIN girişine ilerleyin ve yeni PIN’i iki kez yazın.'],
    [165,55,80,26,'Cancel','Kodunuz yoksa işlemi veri kaybetmeden kapatın.']
  ]);

  source('ayar-win-kaldir', 'ekranlar/ayar-win-kaldir.png', 600, 285, [0,0,600,187], 'Klasik panel · Kaldırma onayı');
  W('koruma:4', 'ayar-win-kaldir', 'Klasik panel · Kaldırma onayı', [
    [20,60,540,24,'Yerel verileri de sil','Verileri korumak istiyorsanız boş bırakın. İşaretlerseniz kayıtlarınız da silinir.'],
    [460,134,120,28,'Vazgeç','Kaldırmayı başlatmadan geri dönün.'],
    [250,134,200,28,'Yönetici onayıyla kaldır','Yedeğinizi kontrol ettikten sonra kaldırma talebine devam edin.']
  ]);

  source('ayar-and-plan', 'ekranlar/ayar-and-plan.png', 824, 2540, [0,568,824,1412], 'Abonelik · Test teklifleri');
  A('abonelik:1', 'ayar-and-plan', 'Abonelik · Test teklifleri', [
    [88,1098,648,80,'Aylık','Aylık teklifin güncel fiyatını ve yenileme tarihini Google Play’de kontrol edin.'],
    [88,1210,648,80,'Yıllık','Yıllık teklifi açın. Görseldeki teklifler test verisidir.'],
    [88,1330,648,80,'Ücretsiz erişim kodu','AliKa’nın verdiği kodunuz varsa bu pencereyi açın.'],
    [88,1450,648,80,'Satın almayı geri yükle','Satın aldığınız Google Play hesabıyla tekrar deneyin.'],
    [88,1562,648,80,'Aile aboneliğine katıl','Mevcut aile aboneliğine katılın.'],
    [201,1674,422,80,'Uygulama inceleme erişimi','Yalnız inceleme kodu verilen kişiler içindir.']
  ]);

  source('ayar-and-kod', 'ekranlar/ayar-and-kod.png', 824, 784, [0,0,824,784], 'Ücretsiz aile lisansı');
  A('abonelik:4', 'ayar-and-kod', 'Ücretsiz aile lisansı', [
    [48,456,728,136,'Erişim kodu','Size verilen tek kullanımlık kodu girin.'],
    [295,648,145,80,'Vazgeç','Kodu kullanmadan kapatın.'],
    [456,648,320,80,"Kodu etkinleştir","Önce Erişim kodu alanına kodunuzu yazın. Kodu etkinleştir düğmesine dokunun ve doğrulama sonucunu bekleyin."]
  ]);

  source('ayar-and-ozet', 'ekranlar/ayar-and-ozet.png', 824, 2540, [0,1240,824,425], 'Bugünün özeti · Bonus süre');
  A('bugun:9', 'ayar-and-ozet', 'Bugünün özeti · Bonus süre', [
    [56,1422,712,80,'Süre ekle','Bu güne ek süre tanımlayın.'],
    [56,1534,712,80,'Bonusu sıfırla','Örnekte bonus 0 dakika olduğu için düğme soluk görünüyor. Bonus varsa silmek için düğmeye dokunup onaylayın.']
  ]);

  source('ayar-and-sifir', 'ekranlar/ayar-and-sifir.png', 824, 432, [0,0,824,432], 'Bonus sıfırlama onayı');
  A('bugun', 'ayar-and-sifir', 'Bonus sıfırlama onayı', [
    [326,296,145,80,'Vazgeç','Bugünkü bonusu değiştirmeden dönün.'],
    [487,296,289,80,'Bonusu sıfırla','Verilen ve kazanılan bonusları birlikte sıfırlar.']
  ]);

  source('ayar-and-uygsure', 'ekranlar/ayar-and-uygsure.png', 824, 4500, [0,2240,824,290], 'Bugünün özeti · Uygulama başına');
  A('bugun:4', 'ayar-and-uygsure', 'Bugünün özeti · Uygulama başına', [
    [50,2350,724,64,'Kelime oyunu · 20 dk','Bu satır yalnız ilgili uygulamanın kullanımını gösterir. Günlük toplamdan ayrı değerlendirin.'],
    [50,2423,724,64,'Okuyucu · 10 dk','İkinci uygulamanın kendi süresini okuyun.']
  ]);

  source('ayar-and-kilit', 'ekranlar/ayar-and-kilit.png', 824, 2540, [0,1000,824,1530], 'Çocuk ekranı · Süre doldu');
  A('cocuk', 'ayar-and-kilit', 'Çocuk ekranı · Süre doldu', [
    [80,1328,664,101,'Kilit nedeni','Ekranın uygulama sınırı, günlük süre, uyku saati veya görev nedeniyle mi kapandığını okuyun.'],
    [80,1520,664,112,'Ana ekrana dön','Başka bir izinli uygulamaya geçin.'],
    [80,1664,664,112,'Ebeveynime geri bildirim gönder','Mesaj yazma ekranını açın.'],
    [501,2380,243,96,'Ebeveyn girişi','PIN girişi için telefonu ebeveyne verin.']
  ]);

  source('ayar-and-izinpin', 'ekranlar/ayar-and-izinpin.png', 824, 2540, [0,795,824,955], 'Ebeveyn girişi · Geçici izin');
  A('cocuk:6', 'ayar-and-izinpin', 'Ebeveyn girişi · Geçici izin', [
    [80,1290,664,136,'PIN','Ebeveyn kendi PIN’ini girer. Bu örnekte izin beş dakikadır.'],
    [80,1450,664,112,'Onayla','PIN’i doğrulayıp geçici izin verin.'],
    [80,1586,664,112,'Vazgeç','Süre vermeden kilit ekranına dönün.']
  ]);

  source('ayar-and-yardim', 'ekranlar/ayar-and-yardim.png', 824, 2540, [0,24,824,1336], 'Çocuk ekranı · Aileme mesaj');
  A('cocuk:5', 'ayar-and-yardim', 'Çocuk ekranı · Aileme mesaj', [
    [64,72,116,80,'Geri','Mesajı göndermeden geri dönün.'],
    [64,475,359,64,'Alıcı cihaz','Ulaşmak istediğiniz eşleşmiş aile cihazını seçin.'],
    [64,579,696,288,'Aileme mesajım','İsteğinizi en fazla 500 karakterle anlatın.'],
    [64,891,696,112,'Gönder','Mesajı seçtiğiniz cihaza iletin. Göndermek kilidi açmaz.'],
    [64,1035,696,80,'Soru çöz, süre kazan','Uygunsa sorulara geçin.'],
    [64,1187,184,49,'Mesajlarım','Gönderilen mesajların durumunu ve yanıtı buradan kontrol edin.']
  ]);

  source('ayar-and-odak', 'ekranlar/ayar-and-odak.png', 824, 2540, [0,36,824,720], 'Odak sürüyor');
  A('calisma:7 odak', 'ayar-and-odak', 'Odak sürüyor', [
    [32,595,760,112,'Odağı bitir','Oturumu sonlandırmadan önce geçen sürenin ödüle yettiğini kontrol edin.']
  ]);

  source('ayar-and-konular', 'ekranlar/ayar-and-konular.png', 824, 2540, [0,0,824,560], 'Konularımı seç · Sınıf, ders ve ünite');
  A('calisma:11', 'ayar-and-konular', 'Konularımı seç · Sınıf, ders ve ünite', [
    [688,48,104,64,'Sınıfın tamamı','Sınıfın bütün konularını tek seferde işaretlemek için açın.'],
    [144,152,646,96,'Dersi aç','Ders adına dokunarak üniteleri açın.'],
    [72,176,48,48,'Dersin tamamı','Bu dersteki tüm konuları kapsayın.',[44,155,470,386]],
    [88,272,48,48,'Ünite','Yalnız bu üniteyi işaretleyin.',[44,155,470,386]],
    [120,368,48,48,'Kesirler','12 soru içeren bu konuyu tek başına seçin.',[44,155,470,386]],
    [120,464,48,48,'Çarpanlar','8 soru içeren bu konuyu seçin.',[44,155,470,386]]
  ]);

  source('ayar-and-carkayar', 'ekranlar/ayar-and-carkayar.png', 824, 2540, [0,0,824,597], 'Şans Çarkı · Destekleyen sürümler');
  A('odul:5', 'ayar-and-carkayar', 'Şans Çarkı · Destekleyen sürümler', [
    [664,258,104,64,'Şans çarkını aç','ALTIN desteği olan sürümlerde çarkı açın.'],
    [56,464,712,80,'Kaydet','Ücreti ve günlük hakkı okuyup ayarı kaydedin.']
  ]);

  source('ayar-and-cark', 'ekranlar/ayar-and-cark.png', 824, 2540, [0,0,824,900], 'Şans Çarkı · Örnek çocuk ekranı');
  A('odul', 'ayar-and-cark', 'Şans Çarkı · Örnek çocuk ekranı', [
    [296,766,233,80,'Çevir','Kalan hakkı ve gösterilen ALTIN ücretini kontrol edin. Düğme bir çevirme başlatır.']
  ]);

  source('ayar-and-ag', 'ekranlar/ayar-and-ag.png', 824, 2540, [0,0,824,780], 'Yerel ağ erişimi');
  A('esle:1,10', 'ayar-and-ag', 'Yerel ağ erişimi', [
    [64,377,696,80,'Yerel ağ erişimine izin ver','İki cihazı aynı ev ağına alın. Bu uyarı görünürse sistem iznini açın.'],
    [64,497,696,80,'Uygulama izinlerini aç','İstek çıkmadığında sistem ayarlarından yerel ağ iznini inceleyin.']
  ]);

  source('ayar-and-onay', 'ekranlar/ayar-and-onay.png', 824, 2540, [0,0,824,780], 'Aileye katılma · Kod karşılaştırma');
  A('esle:6', 'ayar-and-onay', 'Aileye katılma · Kod karşılaştırma', [
    [198,195,429,112,'Doğrulama kodu','Bu örnek kodu kullanmayın. Kendi iki ekranınızdaki altı rakamı karşılaştırın.'],
    [257,497,310,80,'Onayla ve Katıl','Yalnız iki ekrandaki kodlar aynıysa onaylayın.'],
    [338,649,149,80,'Reddet','Kodlar farklıysa vazgeçip eşleştirmeyi yeniden başlatın.']
  ]);
  W('esle', 'ayar-and-onay', 'Aileye katılma · Kod karşılaştırma', [
    [198,195,429,112,'Doğrulama kodu','Bu örnek kodu kullanmayın. Kendi iki ekranınızdaki altı rakamı karşılaştırın.'],
    [257,497,310,80,'Onayla ve Katıl','Yalnız iki ekrandaki kodlar aynıysa onaylayın.'],
    [338,649,149,80,'Reddet','Kodlar farklıysa vazgeçip eşleştirmeyi yeniden başlatın.']
  ]);

  source('ayar-and-tv', 'ekranlar/ayar-and-tv.png', 2000, 1120, [0,0,2000,807], 'TV · Aile Panosu');
  A('tvayar:5', 'ayar-and-tv', 'TV · Aile Panosu', [
    [52,90,425,197,'Aile profili','TV’de hangi profilin özetlendiğine bakın.'],
    [546,90,425,197,'Bugünkü kullanım','Bugün kullanılan süreyi okuyun.'],
    [1040,90,425,197,'Bu hafta','Yedi günlük toplamı kontrol edin.'],
    [1534,90,425,197,'TV süre bakiyesi','Televizyonda kullanılabilecek dakikaları okuyun.'],
    [52,440,425,197,'Doğru cevap','Doğru sayısını kontrol edin.'],
    [546,440,425,197,'Çalışma serisi','Arka arkaya kaç gün çalışıldığını görün.'],
    [1040,440,425,197,'Rozetler','Kazanılan ve toplam rozet sayısını karşılaştırın.'],
    [1534,440,425,197,'Güçlü konu','Yeterli kayıt varsa öne çıkan konuyu okuyun.']
  ]);

  source('ayar-and-sec', 'ekranlar/ayar-and-sec.png', 824, 2540, [0,0,824,875], 'Telefon kumandası · Soru turu');
  for (const [platform, steps] of [[A, 'kumanda:2'], [W, 'kumanda:2']]) {
    platform(steps, 'ayar-and-sec', 'Telefon kumandası · Soru turu', [
      [32,285,760,80,'30','Bu şıkkı göndermek için dokunun. Seçimden önce soruyu okuyun.'],
      [32,437,760,80,'45','Bu şıkkı göndermek için dokunun. Seçimden önce soruyu okuyun.'],
      [32,589,760,80,'60','Örnekte doğru seçenek 60. Dokunduktan sonra cevabın kaydedilmesini bekleyin.'],
      [32,741,760,80,'90','Bu şıkkı göndermek için dokunun. Seçimden önce soruyu okuyun.']
    ]);
  }

  source('ayar-and-sehir', 'ekranlar/ayar-and-sehir.png', 824, 2540, [0,0,824,880], 'Telefon kumandası · Harf turu');
  for (const [platform, steps] of [[A, 'kumanda'], [W, 'kumanda']]) {
    platform(steps, 'ayar-and-sehir', 'Telefon kumandası · Harf turu', [
      [32,167,760,136,'İsim','Verilen harfle başlayan bir isim yazın.'],
      [32,359,760,136,'Şehir','Aynı harfle bir şehir girin.'],
      [32,551,760,136,'Hayvan','Bu harfle başlayan bir hayvan adı girin.'],
      [32,751,760,80,'Cevapları gönder','Kutuları kontrol edip yanıtları ortak ekrana iletin.']
    ]);
  }

  source('ayar-and-cevir', 'ekranlar/ayar-and-cevir.png', 824, 2540, [0,0,824,970], 'Telefon kumandası · Sıra sizde');
  for (const [platform, steps] of [[A, 'kumanda:3'], [W, 'kumanda:3']]) {
    platform(steps, 'ayar-and-cevir', 'Telefon kumandası · Sıra sizde', [
      [32,568,760,80,'Çarkı çevir','Sıra sizdeyse çevirin. Sonra harf alanı açılır.'],
      [32,676,760,136,'Kelime tahmini','Tüm kelimeyi biliyorsanız buraya yazın.'],
      [32,840,760,80,'Kelimeyi çöz','Yazdığınız tam tahmini gönderin.']
    ]);
  }

  source('ayar-and-harf', 'ekranlar/ayar-and-harf.png', 824, 2540, [0,0,824,1200], 'Telefon kumandası · Harf ve çözüm');
  for (const [platform, steps] of [[A, 'kumanda'], [W, 'kumanda']]) {
    platform(steps, 'ayar-and-harf', 'Telefon kumandası · Harf ve çözüm', [
      [32,637,760,136,'Harf','Denenmemiş bir harf yazın.'],
      [32,801,760,80,'Harfi gönder','Tek harfi gönderin ve tahtayı kontrol edin.'],
      [32,909,760,136,'Kelime tahmini','Tam yanıtı buraya girin.'],
      [32,1073,760,80,'Kelimeyi çöz','Kelimeyi göndermek için dokunun.']
    ]);
  }

  source('ayar-and-bekleme', 'ekranlar/ayar-and-bekleme.png', 824, 2540, [0,0,824,455], 'Uzay İstasyonu · Hazırlık');
  A('kumanda:6', 'ayar-and-bekleme', 'Uzay İstasyonu · Hazırlık', [
    [64,256,696,128,'Kalkış','Yeterli oyuncu bağlandığında turu başlatın.']
  ]);

  source('ayar-and-sektor', 'ekranlar/ayar-and-sektor.png', 824, 2540, [0,0,824,905], 'Uzay İstasyonu · Senin panelin');
  A('kumanda', 'ayar-and-sektor', 'Uzay İstasyonu · Senin panelin', [
    [82,718,302,92,'BAS','Örnekte Pırıl Yıldız komutu veriliyor. Pırıl Yıldız’ın altındaki BAS düğmesine dokunun.',[41,623,742,212]],
    [440,718,149,92,'KAPA','Komut bu aygıtı kapatmanızı istiyorsa seçin.',[41,623,742,212]],
    [593,718,149,92,'AÇ','Komut bu aygıtı açmanızı istiyorsa seçin.',[41,623,742,212]]
  ]);

  source('ayar-and-meteor', 'ekranlar/ayar-and-meteor.png', 824, 2540, [0,0,824,740], 'Uzay İstasyonu · Meteor yağmuru');
  A('kumanda:5', 'ayar-and-meteor', 'Uzay İstasyonu · Meteor yağmuru', [
    [192,216,440,440,'KALKAN','Kalkan komutunda kendi telefonunuzdaki düğmeye dokunun. Ortak ekrandan durumu kontrol edin.']
  ]);

  source('ayar-and-zafer', 'ekranlar/ayar-and-zafer.png', 824, 2540, [0,0,824,430], 'Uzay İstasyonu · Tur sonu');
  A('kumanda', 'ayar-and-zafer', 'Uzay İstasyonu · Tur sonu', [
    [64,224,696,128,'Yeniden kalkış','Yeni bir tur başlatmak için dokunun.']
  ]);

  source('ayar-and-hafta', 'ekranlar/ayar-and-hafta.png', 824, 2540, [0,865,824,420], 'Paylaşım gizliliği');
  A('rapor:5', 'ayar-and-hafta', 'Paylaşım gizliliği', [
    [664,999,104,64,'Çocuğun adını ekle','Adın görünmesini istemiyorsanız kapalı bırakın.'],
    [32,1143,372,80,'Haftayı paylaş','Haftalık karneyi paylaşmadan önce alıcıyı ve adı kontrol edin.'],
    [420,1143,372,80,'Kapsülü paylaş','Yıllık kapsül için paylaşım seçeneklerini açın.']
  ]);

  source('ayar-and-kalici', 'ekranlar/ayar-and-kalici.png', 824, 2540, [0,0,824,1160], 'Korumayı kalıcı yap · Üreticiye göre değişir');
  A('koruma:15', 'ayar-and-kalici', 'Korumayı kalıcı yap · Üreticiye göre değişir', [
    [628,237,140,80,'Pil optimizasyonu · Düzelt','Gerekliyse AliKa için pil optimizasyonu ayarını açın.',[38,196,752,210]],
    [80,580,48,48,'Otomatik başlatma · Yaptım','Telefonun ayarını değiştirdikten sonra bu kutuyu işaretleyin.',[38,417,752,245]],
    [609,564,159,80,'Otomatik başlatma · Ayarı aç','Üreticinin başlangıç ayarına gidin ve AliKa’ya izin verin.',[38,417,752,245]],
    [80,813,48,48,'Pil tasarrufu · Yaptım','Kısıtlamayı kaldırdıktan sonra işaretleyin.',[38,652,752,239]],
    [609,797,159,80,'Pil tasarrufu · Ayarı aç','AliKa için arka plan kısıtlamasını kontrol edin.',[38,652,752,239]],
    [80,1046,48,48,'Son uygulamalar · Yaptım','Son uygulamalarda AliKa’yı kilitledikten sonra işaretleyin. Bu kutular sistem ayarlarını değiştirmez.',[36,890,752,236]]
  ]);

  source('ayar-and-eka', 'ekranlar/ayar-and-eka.png', 824, 4500, [0,0,824,1660], 'Ek özellikler · Çocuk cihazı');
  A('aile:1 destek:2 kurulum:10', 'ayar-and-eka', 'Ek özellikler · Çocuk cihazı', [
    [16,4,96,96,'Geri','Profil ekranına dönün.'],
    [664,375,104,64,'Odak modu','Odak ayarlarını görünür hale getirin.',[39,336,746,136]],
    [664,506,104,64,'Hafta sonu havuzu','Hafta sonu süre seçeneklerini açın.',[39,467,746,136]],
    [664,631,104,64,'Çalışma planı','Ders hedefi ve plan ayarlarını açın.',[39,592,746,136]],
    [664,757,104,64,'Ödev kapısı','Ödev koşulunu yapılandırmak için açın.',[39,718,746,136]],
    [664,888,104,64,'Gerçek hayat görevleri','Görev atama ve kontrol seçeneklerini açın.',[39,849,746,136]],
    [664,1019,104,64,'Sınav modu','Sınav ayarlarını görünür hale getirin.',[39,980,746,136]],
    [664,1273,104,64,'Aile anlaşması','Aile kurallarını birlikte belirlemek için açın.',[39,1234,746,136]],
    [664,1404,104,64,'Aile ligi','Aile hedeflerini görünür hale getirin.',[39,1365,746,136]],
    [664,1535,104,64,'Arkadaş ailesine öner','Öneri seçeneğini etkinleştirin.',[39,1496,746,136]]
  ]);

  source('ayar-and-ek', 'ekranlar/ayar-and-ek.png', 824, 2540, [0,0,824,765], 'Ek özellikler · Ebeveyn cihazı');
  A('aile kurulum tv', 'ayar-and-ek', 'Ek özellikler · Ebeveyn cihazı', [
    [16,4,96,96,'Geri','Profile dönün.'],
    [664,375,104,64,'Aile TV','TV kilidi ve dönüş saati ayarlarını açın.',[39,336,746,136]],
    [664,506,104,64,'Aile ligi','Aile hedeflerini açın.',[39,467,746,136]],
    [664,637,104,64,'Arkadaş ailesine öner','Öneri seçeneğini açın.',[39,598,746,136]]
  ]);

  source('ayar-and-ortak', 'ekranlar/ayar-and-ortak.png', 824, 4500, [0,0,824,2030], 'Paylaşım · Ebeveyn oturumu');
  A('paylasim:4', 'ayar-and-ortak', 'Paylaşım · Ebeveyn oturumu', [
    [696,1502,104,64,"Biyometrik ile kilit aç","Bu örnekte paylaşım kapalı olduğundan anahtar soluk. Önce kartın üstündeki Paylaşım modu açık anahtarını açın. Yalnız ebeveynin biyometrik verileri kayıtlıysa bu seçeneği açıp Kaydet’e dokunun."],
    [24,1898,776,80,'Kaydet','Paylaşım ayarlarını onaylayın.'],
    [696,332,104,64,"Paylaşım modu açık","Biyometrik ile kilit aç seçeneğini kullanmak için önce bu anahtarı açın. Ardından kartın altına kaydırın."]
  ]);

  source('ayar-and-hiz', 'ekranlar/ayar-and-hiz.png', 824, 4500, [0,771,824,640], 'Panel · Hızlı işlemler');
  A('bugun:3', 'ayar-and-hiz', 'Panel · Hızlı işlemler', [
    [0,860,824,171,'Zaman Yönetimi','Süre ve zamanlama ayarlarını açın.'],
    [0,1047,404,171,'Uygulama Yönetimi','Uygulamaların sınırlarına ve engellerine gidin.'],
    [420,1047,404,171,'Raporlar','Kullanım geçmişini inceleyin.'],
    [0,1234,824,155,'Öğrenme','Soru çözme durumunu ve çalışma önerilerini açın.']
  ]);

  source('ayar-and-dar', 'ekranlar/ayar-and-dar.png', 824, 2540, [0,0,824,1080], 'Kurallar · Bölümleri açıp kapatma');
  A('destek:7', 'ayar-and-dar', 'Kurallar · Bölümleri açıp kapatma', [
    [663,44,137,80,'Daralt','Bu bölümün ayrıntılarını kapatır. Kuralın etkinliğini değiştirmez.'],
    [24,304,776,116,'Dakika','Günlük toplam süreyi düzenleyin.'],
    [24,452,776,80,'Kaydet','Bu bölümdeki değişikliği kaydedin.'],
    [594,620,206,80,"Haftalık tavan · Ayrıntıyı aç","Her güne ayrı dakika vermek için Haftalık tavan kartının sağındaki Ayrıntıyı aç’a dokunun.",[5,577,814,487]],
    [594,788,206,80,'Profil takvimi','Profil takvimi satırındaki Ayrıntıyı aç’a dokunun.',[5,577,814,487]],
    [594,956,206,80,'Misafir modu','Misafir modu satırındaki Ayrıntıyı aç’a dokunun.',[5,577,814,487]]
  ]);

  source('ayar-win-kilitpin', 'ekranlar/ayar-win-kilitpin.png', 925, 940, [0,698,925,242], 'Kilit ekranı · Ebeveyn PIN’i');
  W('cocuk', 'ayar-win-kilitpin', 'Kilit ekranı · Ebeveyn PIN’i', [
    [267,725,118,48,'Ebeveyn PIN’i','Ebeveyn PIN’ini buraya girin.'],
    [399,727,74,45,'Aç','PIN ile doğrulayıp ekran kilidini açın.'],
    [775,871,126,53,'Ebeveyn girişi','PIN satırını gösterin veya gizleyin.'],
    [24,871,144,53,'Bilgisayarı Kapat','Yalnız bilgisayarı kapatmak istiyorsanız seçin.']
  ]);

  source('ayar-win-ornek', 'ekranlar/ayar-win-ornek.png', 980, 780, [0,0,980,780], 'Çözümlü örnek · Defter');
  W('calisma', 'ayar-win-ornek', 'Çözümlü örnek · Defter', [
    [24,341,134,50,'Gelişmiş bilgiler','İçeriğin teknik bilgilerini gösterin.'],
    [866,12,92,55,'Kapat','Ders okuyucuyu kapatın.'],
    [19,538,925,57,'Deftere ekle','Bu örneği çalışma defterinde saklayın.'],
    [19,601,925,57,'Çalışma Defterimi aç','Kaydedilen örnekleri görün. Not ve yer imi için buradaki listeyi aşağı kaydırın.'],
    [24,706,156,59,'Önceki aşama','Konuya geri dönün.'],
    [799,704,157,63,'Sorulara geç','Örnekten sonra deneme sorularını açın.']
  ]);

  source('ayar-win-kaydir', 'ekranlar/ayar-win-kaydir.png', 980, 780, [0,565,980,215], 'Çözümlü örnek · Listeyi aşağı kaydırınca');
  W('calisma', 'ayar-win-kaydir', 'Çözümlü örnek · Listeyi aşağı kaydırınca', [
    [19,568,925,57,'Not ekle','Bu ders adımı için bir not yazın.'],
    [19,631,925,57,'Bu adıma yer imi ekle','Bu örneğe daha sonra dönmek için yer imi bırakın.'],
    [24,706,156,59,'Önceki aşama','Konuya dönün.'],
    [799,704,157,63,'Sorulara geç','Soru çözmeye başlayın.']
  ]);

  source('ayar-win-kapi', 'ekranlar/ayar-win-kapi.png', 1160, 940, [0,0,1160,940], 'Görev kilidi · Bekleyen iş');
  W('cocuk:4', 'ayar-win-kapi', 'Görev kilidi · Bekleyen iş', [
    [474,501,600,69,'Bekleyen görev','İşin adını ve açıklamasını okuyun.'],
    [480,658,279,54,'Ders Çalış','Görev listesini açın. Kitabı bitirdiğinizde ilgili satırdaki Tamamladım düğmesini kullanın.'],
    [789,658,279,54,'Aileme mesaj gönder','Görevle ilgili yardım isteyin.'],
    [1010,871,126,53,'Ebeveyn girişi','Yalnız ebeveyn kendi PIN’iyle giriş yapar.'],
    [24,871,144,53,'Bilgisayarı Kapat','Yalnız bilgisayarı kapatmak istiyorsanız seçin.']
  ]);

  source('ayar-and-havuz', 'ekranlar/ayar-and-havuz.png', 824, 2540, [0,817,824,1713], 'Günlük sınır · Birikmiş süreyi kullanma');
  A('cocuk:3 havuz', 'ayar-and-havuz', 'Günlük sınır · Birikmiş süreyi kullanma', [
    [80,1327,664,112,'Ana ekrana dön','Kilit ekranından ana ekrana dönün.'],
    [120,1590,584,129,'Havuzdan 15 dk kullan','Örnekte 45 dakika var. Harcama hakkınız varsa düğmeye dokunarak 15 dakika kullanın.'],
    [80,1783,664,112,'Ebeveynime geri bildirim gönder','Ailenize mesaj göndermek için dokunun.'],
    [501,2380,243,96,'Ebeveyn girişi','PIN girişi için cihazı ebeveyne verin.']
  ]);

  source('ayar-and-kapi', 'ekranlar/ayar-and-kapi.png', 824, 2540, [0,704,824,1826], 'Görev kilidi · Sıradaki sorumluluğun');
  A('cocuk:4', 'ayar-and-kapi', 'Görev kilidi · Sıradaki sorumluluğun', [
    [144,1444,227,80,'Tamamladım · Masayı hazırla','İşi bitirdikten sonra kendi görev satırınızdaki düğmeye dokunun.',[96,1346,399,422]],
    [144,1664,227,80,'Tamamladım · Deniz Feneri','Kitap görevini açın. Soru varsa yanıtlayıp ebeveyninize gönderin.',[96,1346,399,422]],
    [80,1840,664,112,'Ana ekrana dön','Kilit ekranından çıkın. Bekleyen görev silinmez.'],
    [80,1984,664,112,'Ebeveynime geri bildirim gönder','Yardıma ihtiyacınız varsa ailenize yazın.'],
    [501,2380,243,96,'Ebeveyn girişi','Ebeveyn PIN’ini girmek için telefonu ebeveyne verin.']
  ]);

  // Windows 1.2.11 ve Android 0.3.10 uygulama ekranları.
  source("guncel-win-hafta","ekranlar/guncel-win-hafta.png",1314,576,[0,0,1314,576],"Haftanın her gününe ayrı süre");
  source("guncel-win-sure","ekranlar/guncel-win-sure.png",1314,360,[0,0,1314,360],"Eklenen uygulamanın dakikasını değiştirme");
  source("guncel-win-engel","ekranlar/guncel-win-engel.png",1314,486,[0,0,1314,486],"Engeli kaldırma ve yeni uygulamalar");
  source("guncel-win-filtre","ekranlar/guncel-win-filtre.png",1314,554,[0,0,1314,554],"Engel listesine site ekleme ve listeden çıkarma");
  source("guncel-win-donem","ekranlar/guncel-win-donem.png",1314,416,[0,0,1314,416],"Bir tarih aralığını kaldırma");
  source("guncel-win-yil","ekranlar/guncel-win-yil.png",1314,557,[0,0,1314,557],"Okul, tatil ve sınav haftasının dakikaları");
  source("guncel-win-hedef","ekranlar/guncel-win-hedef.png",1314,360,[0,0,1314,360],"Dersin haftalık soru hedefini değiştirme");
  source("guncel-win-dilim","ekranlar/guncel-win-dilim.png",1314,533,[0,0,1314,533],"Haftalık takvimde çakışmayı giderme");
  source("guncel-win-konu","ekranlar/guncel-win-konu.png",1080,645,[0,0,1080,645],"Takvim dilimine konu bağlama");
  source("guncel-win-sinavgun","ekranlar/guncel-win-sinavgun.png",1314,726,[0,0,1314,726],"Haftalık sınav gününü seçme");
  source("guncel-win-odak","ekranlar/guncel-win-odak.png",1314,602,[0,0,1314,602],"Odak süresi, ödül oranı ve bekleme");
  source("guncel-win-tavsiye","ekranlar/guncel-win-tavsiye.png",1314,434,[0,0,1314,434],"Hazır profil önerilerini karşılaştırma");
  source("guncel-win-ergen","ekranlar/guncel-win-ergen.png",1314,809,[0,0,1314,809],"Ekran tarzı ve ergen kilidi");
  source("guncel-win-sec","ekranlar/guncel-win-sec.png",1314,488,[0,0,1314,488],"Çocuk profilleri arasında geçiş");
  source("guncel-win-cocuk","ekranlar/guncel-win-cocuk.png",1239,395,[0,0,1239,395],"Çocuğun adını ve yaşını düzeltme");
  source("guncel-win-cocuklar","ekranlar/guncel-win-cocuklar.png",1314,672,[0,0,1314,672],"Çocuk eklerken kilit seçimi");
  source("guncel-win-kalici","ekranlar/guncel-win-kalici.png",1239,296,[0,0,1239,296],"Arşivden kalıcı silme onayı");
  source("guncel-win-ebeveyn","ekranlar/guncel-win-ebeveyn.png",1314,378,[0,0,1314,378],"Ebeveyn seçme ve arşivleme");
  source("guncel-win-gecis","ekranlar/guncel-win-gecis.png",1239,297,[0,0,1239,297],"Diğer ebeveynin PIN’iyle giriş");
  source("guncel-win-degistir","ekranlar/guncel-win-degistir.png",1239,524,[0,0,1239,524],"Ebeveyn hesabının PIN’ini değiştirme");
  source("guncel-win-ag","ekranlar/guncel-win-ag.png",1314,501,[0,0,1314,501],"Bilgisayarda yerel ağ eşleşmesini kaldırma");
  source("guncel-win-ac","ekranlar/guncel-win-ac.png",1314,1184,[0,0,1314,1184],"Ortak ekranı başlatmadan önce");
  source("guncel-win-ekran","ekranlar/guncel-win-ekran.png",1314,1184,[0,0,1314,1184],"Açık ortak ekranı kapatma");
  source("guncel-win-yazar","ekranlar/guncel-win-yazar.png",1314,951,[0,0,1314,951],"Kitap görevine kontrol sorusu ekleme");
  source("guncel-win-yanlis","ekranlar/guncel-win-yanlis.png",1314,285,[0,0,1314,285],"Soru süresini saniye olarak ayarlama");
  source("guncel-win-ceza","ekranlar/guncel-win-ceza.png",1314,342,[0,0,1314,342],"Yanlış sayısı ve düşülecek dakika");
  source("guncel-win-ort","ekranlar/guncel-win-ort.png",1314,674,[0,0,1314,674],"Ortalama için eşik ve dakika seçimi");
  source("guncel-win-onay","ekranlar/guncel-win-onay.png",1314,534,[0,0,1314,534],"Reddedilen içeriği yeniden inceleme");
  source("guncel-win-banka","ekranlar/guncel-win-banka.png",1239,467,[0,0,1239,467],"Yarım kalan bankaya devam etme");
  source("guncel-win-csv","ekranlar/guncel-win-csv.png",1314,1071,[0,0,1314,1071],"Hızlı CSV ile soru üretme");
  source("guncel-win-giris","ekranlar/guncel-win-giris.png",1770,471,[0,0,1770,471],"Kilitli paneli açma");
  source("guncel-win-child","ekranlar/guncel-win-child.png",1020,596,[0,0,1020,596],"İlk kurulumda ad ve sınıf");
  source("guncel-win-summary","ekranlar/guncel-win-summary.png",1020,882,[0,0,1020,882],"Kurulum sonunda atlanan adımlar");
  source("guncel-win-anahtar","ekranlar/guncel-win-anahtar.png",1314,377,[0,0,1314,377],"Otomatik başlatmayı açma");
  source("guncel-win-kapat","ekranlar/guncel-win-kapat.png",1314,330,[0,0,1314,330],"Otomatik başlatma açıkken");
  source("guncel-win-motor","ekranlar/guncel-win-motor.png",1314,435,[0,0,1314,435],"Koruma motorunun durumunu denetleme");
  source("guncel-win-durdur","ekranlar/guncel-win-durdur.png",1314,435,[0,0,1314,435],"Motor etkin olduğunda görünen seçenek");
  source("guncel-win-guvenli","ekranlar/guncel-win-guvenli.png",1314,1625,[0,0,1314,1625],"Güvenli Mod için yönetici hesabı");
  source("guncel-win-onar","ekranlar/guncel-win-onar.png",1314,1160,[0,0,1314,1160],"Güvenli Mod’da yönetici yetkisini geri verme");
  source("guncel-win-vertime","ekranlar/guncel-win-vertime.png",1239,464,[0,0,1239,464],"Seçilen cihaza kazanılmış dakika gönderme");
  source("guncel-win-vertask","ekranlar/guncel-win-vertask.png",1239,588,[0,0,1239,588],"Diğer cihaz için görev ve ödül");
  source("guncel-win-verquiz","ekranlar/guncel-win-verquiz.png",1239,1076,[0,0,1239,1076],"Gönderilecek sorunun doğru şıkkını seçme");
  source("guncel-win-verexam","ekranlar/guncel-win-verexam.png",1239,678,[0,0,1239,678],"Başka cihazda sınav planlama");
  source("guncel-win-verassignment_gate","ekranlar/guncel-win-verassignment_gate.png",1239,551,[0,0,1239,551],"Ödev kilidini uzaktan açma ve kapatma");
  source("guncel-win-vermessage","ekranlar/guncel-win-vermessage.png",1239,539,[0,0,1239,539],"Sohbet yerine duyuru gösteren cihazlar");
  source("guncel-win-verweekly","ekranlar/guncel-win-verweekly.png",1239,374,[0,0,1239,374],"Diğer cihazın son yedi gününü isteme");
  source("guncel-win-arsiv","ekranlar/guncel-win-arsiv.png",1314,278,[0,0,1314,278],"Eski mesajlar neden ayrı açılıyor?");
  source("guncel-win-sonuc","ekranlar/guncel-win-sonuc.png",1239,356,[0,0,1239,356],"Güvenli Mod sonrasında oturum geri sayımı");
  source("guncel-win-kod","ekranlar/guncel-win-kod.png",1314,660,[0,0,1314,660],"Yeni kurtarma kodunu dosyaya kaydetme");
  source("guncel-win-geri","ekranlar/guncel-win-geri.png",1314,803,[0,0,1314,803],"Aile yedeğini geri yüklemeden önce");
  source("guncel-win-arsivgeri","ekranlar/guncel-win-arsivgeri.png",1314,777,[0,0,1314,777],"Kütüphane yedeğini geri yüklemeden önce");
  source("guncel-win-kurtarma","ekranlar/guncel-win-kurtarma.png",1020,656,[0,0,1020,656],"Kodu oluşturdum ama Devam açılmıyor");
  source("guncel-win-koruma","ekranlar/guncel-win-koruma.png",1314,252,[0,0,1314,252],"Ayarlar’dan Güvenlik sayfasına geçme");
  source("guncel-win-bankagec","ekranlar/guncel-win-bankagec.png",1314,200,[0,0,1314,200],"Sorular’dan Soru Bankam’a geçme");
  source("guncel-win-sohbet","ekranlar/guncel-win-sohbet.png",450,345,[0,0,450,345],"Arşivi sohbet listesinden açma");
  source("guncel-win-vazgec","ekranlar/guncel-win-vazgec.png",765,296,[0,0,765,296],"Bir mesaja yanıt vermekten vazgeçme");
  source("guncel-win-diller","ekranlar/guncel-win-diller.png",1314,872,[0,0,1314,872],"Bilgisayarda açık ve koyu görünüm");
  source("guncel-win-bekleme","ekranlar/guncel-win-bekleme.png",1239,395,[0,0,1239,395],"Bağlantı beklenirken eşleştirmeyi durdurma");
  source("guncel-and-dil","ekranlar/guncel-and-dil.png",824,1135,[0,0,824,1135],"Telefonda uygulama dilini değiştirme");
  source("guncel-and-cocuk","ekranlar/guncel-and-cocuk.png",824,1439,[0,0,824,1439],"Telefonda çocuk profili ve yaş seçimi");
  source("guncel-and-rol","ekranlar/guncel-and-rol.png",824,996,[0,0,824,996],"İlk kurulumdan sonra telefonun rolü");
  source("guncel-and-panel","ekranlar/guncel-and-panel.png?v=20261216k",824,530,[0,0,824,530],"Ayarlar’dan ebeveyn panelini kapatma");
  source("guncel-and-izin","ekranlar/guncel-and-izin.png",824,810,[0,0,824,810],"Eksik izin için doğru Düzelt düğmesi");
  source("guncel-and-ortalama","ekranlar/guncel-and-ortalama.png",824,1242,[0,0,824,1242],"Dünkü ortalama için sınırları kaydetme");
  source("guncel-and-ekle","ekranlar/guncel-and-ekle.png",824,1460,[0,0,824,1460],"Telefondan konu anlatımı ekleme");
  source("guncel-and-araclar","ekranlar/guncel-and-araclar.png",824,843,[0,0,824,843],"Telefonda şablon ve CSV seçeneklerini açma");
  source("guncel-and-konular","ekranlar/guncel-and-konular.png",824,800,[0,0,824,800],"Öğrenilen konular ve sınıf");
  source("guncel-and-ogren","ekranlar/guncel-and-ogren.png",824,648,[0,0,824,648],"Öğrenme raporunda tarih aralığı");
  source("guncel-and-ayrinti","ekranlar/guncel-and-ayrinti.png",824,430,[0,0,824,430],"Öğrenme ekranından ayrıntılı rapora geçme");
  source("guncel-and-tvpin","ekranlar/guncel-and-tvpin.png",1920,435,[0,0,1920,435],"Kumandadan ebeveyn PIN’i girme");
  source("guncel-and-tvilk","ekranlar/guncel-and-tvilk.png",1920,760,[0,0,1920,760],"TV’de ilk kez kilit ve dönüş saati belirleme");
  source("guncel-and-tvsaat","ekranlar/guncel-and-tvsaat.png",1920,660,[0,0,1920,660],"TV’yi yalnızca geçici olarak açma");
  source("guncel-and-tvac","ekranlar/guncel-and-tvac.png",1920,195,[0,0,1920,195],"TV’de otomatik kilidi yeniden açma");
  W("gunluk","guncel-win-hafta","Haftanın her gününe ayrı süre",[
    [965,95,72,72,"Günlük süreyi azalt","Haftalık tablo açıksa bu alan pasiftir. Her gün için aynı süreyi vermek isterseniz önce haftalık tabloyu kapatın."],
    [1205,95,72,72,"Günlük süreyi artır","Haftalık tablo açıkken günlük süre düğmeleri pasiftir. Her güne aynı süreyi vermek için önce haftalık tabloyu kapatın, ardından artıya basın."],
    [965,185,72,72,"Üst sınırı azalt","Bir günde en fazla satırındaki eksi düğmesiyle ödüller dahil günlük üst sınırı azaltın."],
    [1205,185,72,72,"Üst sınırı artır","Bir günde en fazla satırındaki artı düğmesiyle ödüller dahil günlük üst sınırı artırın."],
    [1193,340,84,72,"Haftalık tablo","Haftalık tabloyu açın. Pazartesiden pazara her kutuya o gün için dakika yazın. Bir günde en fazla değeri ek süreleri de sınırlar. Kurallar sayfasında Kaydet’e basın."],
    [38,465,167,72,"Pazartesi","Pazartesi için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[8,414,402,145]],
    [216,465,167,72,"Salı","Salı için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[99,414,402,145]],
    [395,465,167,72,"Çarşamba","Çarşamba için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[278,414,402,145]],
    [574,465,167,72,"Perşembe","Perşembe için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[457,414,402,145]],
    [752,465,167,72,"Cuma","Cuma için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[635,414,402,145]],
    [931,465,167,72,"Cumartesi","Cumartesi için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[814,414,402,145]],
    [1110,465,167,72,"Pazar","Pazar için toplam dakikayı bu kutuya yazın ve Kurallar’ı kaydedin.",[902,414,402,145]]
  ]);
  W("oyun","guncel-win-sure","Eklenen uygulamanın dakikasını değiştirme",[
    [880,141,72,72,"Dakikayı azalt","Bu satırda eksiyle değeri azaltın. Uygulama ve internet bölümünde Uygulama limitleri’ni açın. Oyun satırındaki eksi ve artıyla dakikayı değiştirin. Sil yalnızca bu sınırı kaldırır. Kaydet’e basın."],
    [1096,141,72,72,"Dakikayı artır","Bu satırda artıyla değeri artırın. Uygulama ve internet bölümünde Uygulama limitleri’ni açın. Oyun satırındaki eksi ve artıyla dakikayı değiştirin. Sil yalnızca bu sınırı kaldırır. Kaydet’e basın."],
    [1186,141,90,72,"Sınırı sil","Uygulama ve internet bölümünde Uygulama limitleri’ni açın. Oyun satırındaki eksi ve artıyla dakikayı değiştirin. Sil yalnızca bu sınırı kaldırır. Kaydet’e basın."],
    [38,249,219,72,"Uygulama ekle","Uygulama ve internet bölümünde Uygulama limitleri’ni açın. Oyun satırındaki eksi ve artıyla dakikayı değiştirin. Sil yalnızca bu sınırı kaldırır. Kaydet’e basın."]
  ]);
  W("oyun","guncel-win-engel","Engeli kaldırma ve yeni uygulamalar",[
    [1186,141,90,72,"Sil · Engeli kaldır","Engeli kaldırmak için yalnızca ilgili uygulamanın karşısındaki Sil’e basın. Örnekteki uygulama Yarış."],
    [38,249,253,72,"Uygulama engelle","Uygulama engelle’ye basın ve engellenecek uygulamayı seçin."],
    [1193,367,84,72,"Yeni uygulamalar","Yeni kurulan uygulamaların onayınızı beklemesi için bu anahtarı açın."]
  ]);
  W("web","guncel-win-filtre","Engel listesine site ekleme ve listeden çıkarma",[
    [1193,38,84,72,"Web filtresi","Web filtresi satırındaki anahtarı açın. Engellenecek siteleri alt bölümden ekleyebilirsiniz."],
    [1193,193,84,72,"Güvenli arama","Web filtresi açıkken Güvenli arama anahtarını açın."],
    [1186,334,90,72,"Engeli sil","Engeli kaldırmak istediğiniz alan adının karşısındaki Sil’e basın."],
    [38,442,1119,72,"Alan adı","Yalnızca alan adını yazın. Örneğin example.org yazıp Ekle’ye basın."],
    [1169,442,108,72,"Ekle · Siteyi engelle","Alan adını kontrol edin ve yanındaki Ekle düğmesine basın."]
  ]);
  W("takvim","guncel-win-donem","Bir tarih aralığını kaldırma",[
    [1186,152,90,72,"Aralığı sil","Takvim ve misafir → Tarih aralıkları’nda dönemi ve iki tarihi kontrol edin. Sil yalnızca seçtiğiniz aralığı kaldırır. Değişikliği kaydedin."],
    [38,305,322,72,"Dönem","Takvim ve misafir → Tarih aralıkları’nda dönemi ve iki tarihi kontrol edin. Sil yalnızca seçtiğiniz aralığı kaldırır. Değişikliği kaydedin."],
    [372,305,322,72,"Başlangıç tarihi","Takvim ve misafir → Tarih aralıkları’nda dönemi ve iki tarihi kontrol edin. Sil yalnızca seçtiğiniz aralığı kaldırır. Değişikliği kaydedin."],
    [706,305,322,72,"Bitiş tarihi","Takvim ve misafir → Tarih aralıkları’nda dönemi ve iki tarihi kontrol edin. Sil yalnızca seçtiğiniz aralığı kaldırır. Değişikliği kaydedin."],
    [1040,305,237,72,"Tarih aralığı ekle","Takvim ve misafir → Tarih aralıkları’nda dönemi ve iki tarihi kontrol edin. Sil yalnızca seçtiğiniz aralığı kaldırır. Değişikliği kaydedin."]
  ]);
  W("takvim","guncel-win-yil","Okul, tatil ve sınav haftasının dakikaları",[
    [965,95,72,72,"Okulu azalt","Bu satırda eksiyle değeri azaltın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [1205,95,72,72,"Okulu artır","Bu satırda artıyla değeri artırın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [965,185,72,72,"Tatili azalt","Bu satırda eksiyle değeri azaltın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [1205,185,72,72,"Tatili artır","Bu satırda artıyla değeri artırın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [965,275,72,72,"Sınav haftasını azalt","Bu satırda eksiyle değeri azaltın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [1205,275,72,72,"Sınav haftasını artır","Bu satırda artıyla değeri artırın. Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin.",[905,69,409,306]],
    [38,445,238,72,"Normal günlük süre","Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin."],
    [288,445,238,72,"Okul","Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin."],
    [538,445,238,72,"Tatil","Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin."],
    [788,445,238,72,"Sınav haftası","Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin."]
  ]);
  W("ders","guncel-win-hedef","Dersin haftalık soru hedefini değiştirme",[
    [880,141,72,72,"Hedefi azalt","Bu satırda eksiyle değeri azaltın. Çalışma planında Ders ekle ile dersi seçin. Satırdaki eksi ve artı soru hedefini beşer değiştirir. Sil o dersin hedefini kaldırır. Kaydet’e basın."],
    [1096,141,72,72,"Hedefi artır","Bu satırda artıyla değeri artırın. Çalışma planında Ders ekle ile dersi seçin. Satırdaki eksi ve artı soru hedefini beşer değiştirir. Sil o dersin hedefini kaldırır. Kaydet’e basın."],
    [1186,141,90,72,"Hedefi sil","Çalışma planında Ders ekle ile dersi seçin. Satırdaki eksi ve artı soru hedefini beşer değiştirir. Sil o dersin hedefini kaldırır. Kaydet’e basın."],
    [38,249,162,72,"Ders ekle","Çalışma planında Ders ekle ile dersi seçin. Satırdaki eksi ve artı soru hedefini beşer değiştirir. Sil o dersin hedefini kaldırır. Kaydet’e basın."]
  ]);
  W("ders","guncel-win-dilim","Haftalık takvimde çakışmayı giderme",[
    [57,195,291,72,"Gün","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [360,195,291,72,"Başlangıç","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [663,195,291,72,"Bitiş","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [966,195,291,72,"Etkinlik türü","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [57,313,897,72,"Ders ve konu","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [1167,313,90,72,"Dilimi sil","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."],
    [38,422,250,72,"Takvim dilimi ekle","Çalışma planında bir dilim ekleyin. Günü, başlangıcı, bitişi ve etkinlik türünü seçin. Aynı günün saatleri çakışmasın. Ders ve konu kutusuyla içeriği seçip planı kaydedin."]
  ]);
  W("ders","guncel-win-konu","Takvim dilimine konu bağlama",[
    [33,141,245,72,"5. sınıf","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."],
    [33,281,245,72,"Matematik","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."],
    [33,422,245,72,"Tüm konular","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."],
    [290,422,245,72,"Doğal sayılar","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."],
    [546,422,245,72,"Kesirler","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."],
    [33,538,183,72,"Dersi kaldır","Ders ve konu bağlantısını bu takvim diliminden çıkarın."],
    [801,538,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."],
    [950,538,97,72,"Seç","Dilimdeki ders kutusuna basın. Sınıfı, dersi ve isterseniz tek bir konuyu seçin. Tüm konular dersi korur. Dersi kaldır ders bağlantısını kaldırır. Onayladıktan sonra planı kaydedin."]
  ]);
  W("ders","guncel-win-sinavgun","Haftalık sınav gününü seçme",[
    [38,145,84,72,"Pazartesi","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [134,145,84,72,"Salı","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [230,145,84,72,"Çarşamba","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [326,145,84,72,"Perşembe","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [422,145,84,72,"Cuma","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [519,145,84,72,"Cumartesi","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [615,145,84,72,"Pazar","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [965,286,72,72,"Eşiği azalt","Bu satırda eksiyle değeri azaltın. Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [1205,286,72,72,"Eşiği artır","Bu satırda artıyla değeri artırın. Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."],
    [38,570,284,72,"Zayıf konu seti yazdır","Çalışma planı → Sınavlar ve zayıf konular’da haftanın gününü seçin. Zayıf konu eşiğini ayarlayın. Listede bir konunun görünmesi için o konudan en az beş soru çözülmüş olmalı. Planı kaydedin."]
  ]);
  W("odak","guncel-win-odak","Odak süresi, ödül oranı ve bekleme",[
    [1193,38,84,72,"Odak Modu","Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [965,174,72,72,"Asgari süreyi azalt","Bu satırda eksiyle değeri azaltın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [1205,174,72,72,"Asgari süreyi artır","Bu satırda artıyla değeri artırın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [965,264,72,72,"Ödül oranını azalt","Bu satırda eksiyle değeri azaltın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [1205,264,72,72,"Ödül oranını artır","Bu satırda artıyla değeri artırın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [965,354,72,72,"Tavanı azalt","Bu satırda eksiyle değeri azaltın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [1205,354,72,72,"Tavanı artır","Bu satırda artıyla değeri artırın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [965,444,72,72,"Beklemeyi azalt","Bu satırda eksiyle değeri azaltın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."],
    [1205,444,72,72,"Beklemeyi artır","Bu satırda artıyla değeri artırın. Çalışma planında Odak Modu’nu açın. Ödül için gereken en kısa süreyi, oranı ve günlük tavanı seçin. Son satır iki oturum arasındaki beklemeyi belirler. Kaydedin."]
  ]);
  W("profil","guncel-win-tavsiye","Hazır profil önerilerini karşılaştırma",[
    [38,141,238,72,"5–7 yaş","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."],
    [288,141,238,72,"8–11 yaş","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."],
    [538,141,238,72,"12–14 yaş","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."],
    [788,141,238,72,"15–18 yaş","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."],
    [38,277,137,72,"Önerileri uygula","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."]
  ]);
  W("profil","guncel-win-ergen","Ekran tarzı ve ergen kilidi",[
    [38,226,301,72,"Yaşa göre otomatik","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [350,226,301,72,"5–7 yaş","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [663,226,301,72,"8–11 yaş","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [976,226,301,72,"12–14 yaş","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [38,310,301,72,"15–18 yaş","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [38,561,238,72,"Ergen kilidi kapalı","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [288,561,238,72,"Ergen kilidi açık","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [538,561,238,72,"Otomatik ergen kilidi","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."],
    [38,697,218,72,"Profilleri yönet","Ayarlar → Aile ve Çocuk bölümünde görünüm için yaşı seçin. Ergen kilidinin Kapalı, Açık veya Otomatik seçimini ayrıca yapın. Kaydedin."]
  ]);
  W("profil","guncel-win-sec","Çocuk profilleri arasında geçiş",[
    [980,95,148,72,"Deniz’i düzenle","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.",[805,77,509,228]],
    [1140,95,136,72,"Deniz’i arşivle","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.",[805,77,509,228]],
    [869,204,99,72,"Ege’ye geç","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.",[805,77,509,228]],
    [980,204,148,72,"Ege’yi düzenle","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.",[805,77,509,228]],
    [1140,204,136,72,"Ege’yi arşivle","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz.",[805,77,509,228]],
    [815,314,148,72,"Ada’yı düzenle","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz."],
    [975,314,136,72,"Ada’yı geri al","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz."],
    [1124,314,153,72,"Ada’yı kalıcı sil","Aile ve Profiller’de diğer çocuğun yanındaki Geç’e basın. Düzenlemeden önce etkin adı kontrol edin. Arşivdeki çocuğu Geri Al ile tekrar görünür yapabilirsiniz."]
  ]);
  W("profil","guncel-win-cocuk","Çocuğun adını ve yaşını düzeltme",[
    [0,109,1239,72,"Çocuğun adı","Çocuklar’da Düzenle’ye basın. Adı ve yaşı değiştirip Kaydet’i seçin. Değişiklik istemiyorsanız Vazgeç’i kullanın."],
    [0,237,1239,72,"Yaş","Çocuklar’da Düzenle’ye basın. Adı ve yaşı değiştirip Kaydet’i seçin. Değişiklik istemiyorsanız Vazgeç’i kullanın."],
    [0,321,133,72,"Kaydet","Çocuklar’da Düzenle’ye basın. Adı ve yaşı değiştirip Kaydet’i seçin. Değişiklik istemiyorsanız Vazgeç’i kullanın."],
    [145,321,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  W("profil","guncel-win-cocuklar","Çocuk eklerken kilit seçimi",[
    [38,145,1239,72,"Ad","Aile ve Profiller → Çocuk Ekle bölümünde ad, yaş ve kilit seçimini kontrol edin. Çocuk Ekle’ye basın."],
    [38,286,1239,72,"Yaş","Aile ve Profiller → Çocuk Ekle bölümünde ad, yaş ve kilit seçimini kontrol edin. Çocuk Ekle’ye basın."],
    [38,427,1239,72,"Ergen kilidi","Yaş ve profil koşullarını kontrol edin. İstediğiniz seçeneği belirleyip kaydedin."],
    [38,517,174,72,"Çocuk Ekle","Aile ve Profiller → Çocuk Ekle bölümünde ad, yaş ve kilit seçimini kontrol edin. Çocuk Ekle’ye basın."]
  ]);
  W("profil","guncel-win-kalici","Arşivden kalıcı silme onayı",[
    [0,139,1239,72,"Ebeveyn PIN’i","Arşivde Kalıcı Sil’e bastığınızda açılır. Çocuğun adını kontrol edin. PIN ile onay tüm profil verilerini geri alınamaz biçimde siler. Profil kalsın istiyorsanız Vazgeç’e basın."],
    [0,223,153,72,"Kalıcı silme onayı","Arşivde Kalıcı Sil’e bastığınızda açılır. Çocuğun adını kontrol edin. PIN ile onay tüm profil verilerini geri alınamaz biçimde siler. Profil kalsın istiyorsanız Vazgeç’e basın."],
    [165,223,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  W("profil","guncel-win-ebeveyn","Ebeveyn seçme ve arşivleme",[
    [1087,95,190,72,"Aslı için PIN değiştir","Ebeveynler listesinde diğer hesabın yanındaki Geç’i seçin. PIN Değiştir ilgili hesaba aittir. Oturum açtığınız ebeveynin satırında Arşivle görünmez.",[800,63,514,246]],
    [827,204,99,72,"Can’a geç","Ebeveynler listesinde diğer hesabın yanındaki Geç’i seçin. PIN Değiştir ilgili hesaba aittir. Oturum açtığınız ebeveynin satırında Arşivle görünmez.",[800,63,514,246]],
    [938,204,190,72,"Can için PIN değiştir","Ebeveynler listesinde diğer hesabın yanındaki Geç’i seçin. PIN Değiştir ilgili hesaba aittir. Oturum açtığınız ebeveynin satırında Arşivle görünmez.",[800,63,514,246]],
    [1140,204,136,72,"Can’ı arşivle","Ebeveynler listesinde diğer hesabın yanındaki Geç’i seçin. PIN Değiştir ilgili hesaba aittir. Oturum açtığınız ebeveynin satırında Arşivle görünmez.",[800,63,514,246]]
  ]);
  W("profil","guncel-win-gecis","Diğer ebeveynin PIN’iyle giriş",[
    [0,139,1239,72,"Seçilen ebeveynin PIN’i","Ebeveynler’de Geç’e basınca üstte yazan kişinin PIN’ini girin ve geçişi onaylayın. Yanlış hesap açıldıysa Vazgeç’i seçin."],
    [0,223,237,72,"Ebeveyn Değiştir","Ebeveynler’de Geç’e basınca üstte yazan kişinin PIN’ini girin ve geçişi onaylayın. Yanlış hesap açıldıysa Vazgeç’i seçin."],
    [249,223,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  W("profil","guncel-win-degistir","Ebeveyn hesabının PIN’ini değiştirme",[
    [0,109,1239,72,"Yeni PIN","Ebeveynler’de ilgili satırdan PIN Değiştir’i seçin. Yeni PIN’i iki kez yazın. Son kutuya kendi PIN’inizi girip onaylayın."],
    [0,237,1239,72,"Yeni PIN tekrarı","Üst kutuya yazdığınız yeni PIN’i tekrar girin."],
    [0,366,1239,72,"Kendi PIN’iniz","Ebeveynler’de ilgili satırdan PIN Değiştir’i seçin. Yeni PIN’i iki kez yazın. Son kutuya kendi PIN’inizi girip onaylayın."],
    [0,450,187,72,"PIN’i değiştir","Ebeveynler’de ilgili satırdan PIN Değiştir’i seçin. Yeni PIN’i iki kez yazın. Son kutuya kendi PIN’inizi girip onaylayın."],
    [199,450,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  W("esle","guncel-win-ag","Bilgisayarda yerel ağ eşleşmesini kaldırma",[
    [1193,38,84,72,"Ekosistem","Cihaz ve mesajlar’da Ekosistem anahtarını kontrol edin. Bağlantıyı kesmek için listedeki cihaz adını doğrulayıp yalnızca o satırdaki Kaldır’a basın."],
    [1151,328,125,72,"Cihazı kaldır","Cihaz ve mesajlar’da Ekosistem anahtarını kontrol edin. Bağlantıyı kesmek için listedeki cihaz adını doğrulayıp yalnızca o satırdaki Kaldır’a basın."]
  ]);
  W("ortak","guncel-win-ac","Ortak ekranı başlatmadan önce",[
    [38,237,219,72,"Ortak ekranı aç","Ekran adını ve oyun ayarlarını kontrol edin. Değişiklik yaptıysanız önce Kaydet’e, ardından Ortak ekranı aç’a basın."],
    [38,406,1239,72,"Ekran adı","Ortak ekranın cihazlarda hangi adla görüneceğini yazın. Değişikliği alttaki Kaydet düğmesiyle saklayın."],
    [965,496,72,72,"Oyuncuyu azalt","En fazla oyuncu satırındaki eksi düğmesiyle oyuncu sayısını azaltın."],
    [1205,496,72,72,"Oyuncuyu artır","En fazla oyuncu satırındaki artı düğmesiyle oyuncu sayısını artırın."],
    [965,586,72,72,"Zaman aşımını azalt","Eksi düğmesiyle hareketsizlik halinde beklenecek süreyi kısaltın."],
    [1205,586,72,72,"Zaman aşımını artır","Artı düğmesiyle hareketsizlik halinde beklenecek süreyi uzatın."],
    [965,676,72,72,"Soruyu azalt","Tur başına soru satırında eksiye basarak bir turdaki soru sayısını azaltın."],
    [1205,676,72,72,"Soruyu artır","Tur başına soru satırında artıya basarak bir turdaki soru sayısını artırın."],
    [1193,766,84,72,"Süreden düş","Oyunda geçen sürenin çocuğun günlük limitinden düşmesini istiyorsanız bu anahtarı açın."],
    [38,936,238,72,"Ders Quiz’i","Yüklü derslerden karma sorular için Ders Quiz’i seçeneğini kullanın."],
    [38,1026,133,72,"Kaydet","Bu örnekte kaydedilmemiş değişiklik olmadığı için Kaydet gri görünüyor. Bir ayarı değiştirdiğinizde Kaydet’e basın. Bu düğme oturumu açmaz veya kapatmaz."]
  ]);
  W("ortak","guncel-win-ekran","Açık ortak ekranı kapatma",[
    [38,237,258,72,"Ortak ekranı kapat","Açık oturumu bitirmek için Ortak ekranı kapat’a basın."],
    [38,406,1239,72,"Ekran adı","Ortak ekranın cihazlarda hangi adla görüneceğini yazın. Değişikliği alttaki Kaydet düğmesiyle saklayın."],
    [965,496,72,72,"Oyuncuyu azalt","En fazla oyuncu satırındaki eksi düğmesiyle oyuncu sayısını azaltın."],
    [1205,496,72,72,"Oyuncuyu artır","En fazla oyuncu satırındaki artı düğmesiyle oyuncu sayısını artırın."],
    [965,586,72,72,"Zaman aşımını azalt","Eksi düğmesiyle hareketsizlik halinde beklenecek süreyi kısaltın."],
    [1205,586,72,72,"Zaman aşımını artır","Artı düğmesiyle hareketsizlik halinde beklenecek süreyi uzatın."],
    [965,676,72,72,"Soruyu azalt","Tur başına soru satırında eksiye basarak bir turdaki soru sayısını azaltın."],
    [1205,676,72,72,"Soruyu artır","Tur başına soru satırında artıya basarak bir turdaki soru sayısını artırın."],
    [1193,766,84,72,"Süreden düş","Oyunda geçen sürenin çocuğun günlük limitinden düşmesini istiyorsanız bu anahtarı açın."],
    [38,936,238,72,"Ders Quiz’i","Yüklü derslerden karma sorular için Ders Quiz’i seçeneğini kullanın."],
    [38,1026,133,72,"Kaydet","Bu örnekte kaydedilmemiş değişiklik olmadığı için Kaydet gri görünüyor. Bir ayarı değiştirdiğinizde Kaydet’e basın. Bu düğme oturumu açmaz veya kapatmaz."]
  ]);
  W("gorev","guncel-win-yazar","Kitap görevine kontrol sorusu ekleme",[
    [38,145,1239,72,"Görev adı · Kitap adı","Kitap bitirme görevinde kitabın adını Görev adı alanına yazın."],
    [38,286,405,72,"Genel görev","Kitap veya ekran dışı etkinlik gerektirmeyen görevler için Genel görev’i seçin."],
    [455,286,405,72,"Kitap bitirme","Kitap bitirme’yi seçin. Görev adı alanına kitap adını yazın. Yazar ve mini quiz sorusu isteğe bağlıdır."],
    [872,286,405,72,"Ekran dışı görev","Ekran dışı görev seçeneğini kullanın. Bu seçenekteki 2× işaretine dikkat edin."],
    [38,421,1239,72,"Yazar","İsterseniz Yazar alanına kitabın yazarını yazın."],
    [38,549,1239,98,"Mini quiz sorusu","Çocuğun kitaptan yanıtlayacağı soruyu Mini quiz sorusu alanına yazabilirsiniz. Bu alan isteğe bağlıdır."],
    [965,706,72,72,"Ödülü azalt","Ödül süresi satırında eksiye basarak dakika sayısını azaltın."],
    [1205,706,72,72,"Ödülü artır","Ödül süresi satırında artıya basarak dakika sayısını artırın."],
    [38,841,177,72,"Görevi ekle","Görev adını, türünü ve ödül süresini kontrol edip Görevi ekle’ye basın."]
  ]);
  W("yanlis","guncel-win-yanlis","Soru süresini saniye olarak ayarlama",[
    [1193,38,84,72,"Süre sınırı","Sorular → Soru başına süre sınırı anahtarını açın. Eksi ve artı ile saniyeyi ayarlayın ve kaydedin."],
    [965,128,72,72,"Saniyeyi azalt","Bu satırda eksiyle değeri azaltın. Sorular → Soru başına süre sınırı anahtarını açın. Eksi ve artı ile saniyeyi ayarlayın ve kaydedin."],
    [1205,128,72,72,"Saniyeyi artır","Bu satırda artıyla değeri artırın. Sorular → Soru başına süre sınırı anahtarını açın. Eksi ve artı ile saniyeyi ayarlayın ve kaydedin."]
  ]);
  W("yanlis","guncel-win-ceza","Yanlış sayısı ve düşülecek dakika",[
    [965,95,72,72,"Yanlış sayısını azalt","Bu satırda eksiyle değeri azaltın. Sorular → Yanlış cevap kuralı’nda üst satır yanlış sayısını, alt satır düşülecek dakikayı belirler. Üst satırda sıfır cezayı kapatır. Kaydedin."],
    [1205,95,72,72,"Yanlış sayısını artır","Bu satırda artıyla değeri artırın. Sorular → Yanlış cevap kuralı’nda üst satır yanlış sayısını, alt satır düşülecek dakikayı belirler. Üst satırda sıfır cezayı kapatır. Kaydedin."],
    [965,185,72,72,"Cezayı azalt","Bu satırda eksiyle değeri azaltın. Sorular → Yanlış cevap kuralı’nda üst satır yanlış sayısını, alt satır düşülecek dakikayı belirler. Üst satırda sıfır cezayı kapatır. Kaydedin."],
    [1205,185,72,72,"Cezayı artır","Bu satırda artıyla değeri artırın. Sorular → Yanlış cevap kuralı’nda üst satır yanlış sayısını, alt satır düşülecek dakikayı belirler. Üst satırda sıfır cezayı kapatır. Kaydedin."]
  ]);
  W("yanlis","guncel-win-ort","Ortalama için eşik ve dakika seçimi",[
    [1193,38,84,72,"Günlük ortalama","Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [965,202,72,72,"Soru sayısını azalt","Bu satırda eksiyle değeri azaltın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [1205,202,72,72,"Soru sayısını artır","Bu satırda artıyla değeri artırın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [965,292,72,72,"Başarı eşiğini azalt","Bu satırda eksiyle değeri azaltın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [1205,292,72,72,"Başarı eşiğini artır","Bu satırda artıyla değeri artırın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [965,382,72,72,"Ödülü azalt","Bu satırda eksiyle değeri azaltın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [1205,382,72,72,"Ödülü artır","Bu satırda artıyla değeri artırın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [965,472,72,72,"Ceza eşiğini azalt","Bu satırda eksiyle değeri azaltın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [1205,472,72,72,"Ceza eşiğini artır","Bu satırda artıyla değeri artırın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [965,562,72,72,"Cezayı azalt","Bu satırda eksiyle değeri azaltın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."],
    [1205,562,72,72,"Cezayı artır","Bu satırda artıyla değeri artırın. Sorular’da günlük ortalama anahtarını açın. En az soru sayısını, iki yüzde eşiğini ve bunların dakika karşılığını ayarlayın. Kaydet’e basın."]
  ]);
  W("kutuphane","guncel-win-onay","Reddedilen içeriği yeniden inceleme",[
    [932,186,194,72,"Kullanıma aç","Kütüphane → Onay Bekleyenler’de içeriği inceleyip Kullanıma aç veya Reddet’i seçin. Reddedilenlerde Geri al reddi kaldırır. Silinmiş paket içeriğini gerekirse yeniden içe aktarın."],
    [1138,186,138,72,"Reddet","İçeriği reddetmeden önce başlığı kontrol edin."],
    [1145,405,132,72,"Reddi geri al","Bu işlem ret kaydını kaldırır. Silinen içeriği tekrar içe aktarmanız gerekebilir."]
  ]);
  W("banka","guncel-win-banka","Yarım kalan bankaya devam etme",[
    [977,57,160,72,"Devam et","Kütüphane → Soru Bankam’da dosya bekleyen oturumun yanındaki Devam et’i seçin. Sil yalnızca hazırlık oturumu içindir. Kaldır seçili dersteki kişisel soruları etkiler."],
    [1149,57,90,72,"Oturumu sil","Kütüphane → Soru Bankam’da dosya bekleyen oturumun yanındaki Devam et’i seçin. Sil yalnızca hazırlık oturumu içindir. Kaldır seçili dersteki kişisel soruları etkiler."],
    [1114,376,125,72,"Dersin sorularını kaldır","Ders adını ve etkilenecek soru sayısını doğrulayın. Yalnızca o dersteki kişisel soruları kaldırmak istiyorsanız onaylayın."]
  ]);
  W("aktar","guncel-win-csv","Hızlı CSV ile soru üretme",[
    [39,262,1236,72,"Ülke","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [39,402,84,72,"1. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [135,402,84,72,"2. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [231,402,84,72,"3. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [327,402,84,72,"4. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [423,402,84,72,"5. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [519,402,84,72,"6. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [615,402,84,72,"7. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [711,402,84,72,"8. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [807,402,84,72,"9. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [903,402,84,72,"10. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [999,402,84,72,"11. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [1095,402,84,72,"12. sınıf","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [39,543,1236,72,"Ders","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [39,683,1236,72,"Konu","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [39,824,84,72,"25 soru","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [135,824,84,72,"50 soru","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [231,824,84,72,"100 soru","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [327,824,84,72,"200 soru","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [39,914,393,72,"İstemi kopyala","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [444,914,380,72,"CSV’yi bul ve doğrula","Kütüphane → İçerik Ekle → Hızlı soru CSV yolunu açın. Ülke, sınıf, ders, konu ve adedi seçin. İstemi kopyalayın. Dosyayı indirdikten sonra CSV’yi bulup doğrulayın. Bu yöntem görsel üretmez."],
    [837,914,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  W("pin","guncel-win-giris","Kilitli paneli açma",[
    [653,190,465,72,"Ebeveyn PIN’i","Ebeveyn PIN’inizi kutuya girin ve Aç’a basın. Bu ekran mevcut PIN’i ister. Yeni PIN belirlemek için panelde Güvenlik’e geçin."],
    [653,325,465,72,"Aç","Ebeveyn PIN’inizi kutuya girin ve Aç’a basın. Bu ekran mevcut PIN’i ister. Yeni PIN belirlemek için panelde Güvenlik’e geçin."]
  ]);
  W("kurulum","guncel-win-child","İlk kurulumda ad ve sınıf",[
    [38,218,945,72,"Çocuğun adı","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz."],
    [38,356,227,72,"5. sınıf","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz."],
    [277,356,227,72,"6. sınıf","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz."],
    [516,356,227,72,"7. sınıf","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz."],
    [755,356,227,72,"8. sınıf","Çocuğun adını yazın, sınıf düğmelerinden birini seçin ve Devam’a basın. Geri ile önceki adıma dönebilirsiniz."],
    [38,484,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,484,133,72,"Devam","Bu adımdaki seçimi kontrol edip bir sonraki adıma geçin."]
  ]);
  W("kurulum","guncel-win-summary","Kurulum sonunda atlanan adımlar",[
    [38,770,106,72,"Geri","Bir önceki ekrana dönün."],
    [771,770,211,72,"Kurulumu bitir","Özette süreyi ve ödül kuralını kontrol edin. Eksik adımları Bugün’den tamamlayabilirsiniz. Değişiklik için Geri’ye, hazır olduğunuzda Kurulumu bitir’e basın."]
  ]);
  W("koruma","guncel-win-anahtar","Otomatik başlatmayı açma",[
    [38,222,90,72,"Aç","Güvenlik → Otomatik Başlatma bölümünde durum kapalıysa Aç düğmesi görünür. Koruma servisi çalışıyorsa AliKa servisle başlar ve bu düğmeye gerek kalmaz."]
  ]);
  W("koruma","guncel-win-kapat","Otomatik başlatma açıkken",[
    [38,175,125,72,"Kapat","Otomatik Başlatma açıkken aynı yerde Kapat görünür. Devre dışı bırakırsanız bilgisayar açıldığında AliKa kendiliğinden başlamayabilir."]
  ]);
  W("koruma","guncel-win-motor","Koruma motorunun durumunu denetleme",[
    [38,278,271,72,"Korumayı etkinleştir","Güvenlik → Koruma Motoru bölümünde durum kapalıysa Korumayı etkinleştir’i seçin. Windows yönetici onayı isteyebilir. Sonrasında durum satırını kontrol edin."]
  ]);
  W("koruma","guncel-win-durdur","Motor etkin olduğunda görünen seçenek",[
    [38,278,227,72,"Korumayı kapat","Durum açıksa bu düğme korumayı durdurur. Süre ve engelleme kurallarının uygulanmasını istiyorsanız motoru açık bırakın."]
  ]);
  W("koruma","guncel-win-guvenli","Güvenli Mod için yönetici hesabı",[
    [38,474,1239,72,"Yönetici kullanıcı adı","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin."],
    [38,576,36,36,"PIN ile aynı olsun","Yönetici hesabı için ayrı bir parola girmek istiyorsanız işareti kaldırın.",[16,539,448,111]],
    [38,686,1239,72,"Yönetici parolası","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin."],
    [38,815,1239,72,"Parolayı tekrar girin","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin."],
    [38,943,1239,72,"Parola ipucu","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin."],
    [38,1027,167,72,"Etkinleştir","Güvenlik → Güvenli Mod’u yönetici olarak açın. Hesap adını ve parolayı doğrulayın. PIN’den farklı bir parola kullanacaksanız PIN ile aynı olsun seçimini kaldırın. Oturum kapanmadan önce çalışmalarınızı kaydedin."],
    [38,1117,418,72,"Başlangıçta başlat","Otomatik başlatmayı yeniden etkinleştirmek için kullanın."],
    [38,1268,1239,72,"Kaldırma PIN’i","Yalnızca AliKa’yı bu bilgisayardan kaldırmak istiyorsanız bu alana ebeveyn PIN’ini girin."],
    [38,1358,36,36,"Yerel verileri de sil","Yerel kopyaları korumak için bu kutuyu boş bırakın. İşaretlerseniz kaldırma sırasında bu bilgisayardaki veriler geri alınamaz biçimde silinir.",[13,1339,566,73]],
    [38,1469,303,72,"Yönetici onayıyla kaldır","Kaldırmayı başlatmadan önce veri silme seçimini kontrol edin. Bu işlem bilgisayardaki tüm hesapları etkiler."]
  ]);
  W("koruma","guncel-win-onar","Güvenli Mod’da yönetici yetkisini geri verme",[
    [38,338,418,72,"Başlangıçta başlat","Otomatik başlatmayı yeniden etkinleştirmek için kullanın."],
    [38,485,1239,72,"Geri yükleme PIN’i","Güvenli Mod’un yönetici görünümünde geri yükleme alanına ebeveyn PIN’ini girin. Hesap ve işlemi kontrol edip onaylayın. Alttaki kaldırma bölümü ayrı bir işlemdir."],
    [38,569,322,72,"Yetkiyi geri ver","Güvenli Mod’un yönetici görünümünde geri yükleme alanına ebeveyn PIN’ini girin. Hesap ve işlemi kontrol edip onaylayın. Alttaki kaldırma bölümü ayrı bir işlemdir."],
    [38,671,36,36,"Ebeveyn hesabını gizle","Ebeveyn hesabını Windows giriş ekranında gizlemek istiyorsanız kutuyu işaretleyin.",[17,634,540,105]],
    [38,804,1239,72,"Kaldırma PIN’i","Yalnızca AliKa’yı bu bilgisayardan kaldırmak istiyorsanız bu alana ebeveyn PIN’ini girin."],
    [38,894,36,36,"Yerel verileri de sil","Yerel kopyaları korumak için bu kutuyu boş bırakın. İşaretlerseniz kaldırma sırasında bu bilgisayardaki veriler geri alınamaz biçimde silinir.",[13,875,566,73]],
    [38,1004,303,72,"Yönetici onayıyla kaldır","Kaldırmayı başlatmadan önce veri silme seçimini kontrol edin. Bu işlem bilgisayardaki tüm hesapları etkiler."]
  ]);
  W("gonder","guncel-win-vertime","Seçilen cihaza kazanılmış dakika gönderme",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [927,255,72,72,"Dakikayı azalt","Bu satırda eksiyle değeri azaltın. Cihaz ve mesajlar’da hedefi seçin. Ekran süresi gönder’e basın. Eksi ve artıyla gönderilecek kazanılmış dakikayı belirleyin. Cihazı ve miktarı kontrol edip Gönder’e basın."],
    [1167,255,72,72,"Dakikayı artır","Bu satırda artıyla değeri artırın. Cihaz ve mesajlar’da hedefi seçin. Ekran süresi gönder’e basın. Eksi ve artıyla gönderilecek kazanılmış dakikayı belirleyin. Cihazı ve miktarı kontrol edip Gönder’e basın."],
    [0,345,137,72,"Dakikayı gönder","Cihaz ve mesajlar’da hedefi seçin. Ekran süresi gönder’e basın. Eksi ve artıyla gönderilecek kazanılmış dakikayı belirleyin. Cihazı ve miktarı kontrol edip Gönder’e basın."]
  ]);
  W("gonder","guncel-win-vertask","Diğer cihaz için görev ve ödül",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,289,1239,72,"Görev adı","Hedef cihazda Görev gönder’i seçin. Görevi yazıp onay ödülünü dakika olarak belirleyin. Gönder’e bastıktan sonra işlem sonucunu kontrol edin."],
    [927,379,72,72,"Ödülü azalt","Bu satırda eksiyle değeri azaltın. Hedef cihazda Görev gönder’i seçin. Görevi yazıp onay ödülünü dakika olarak belirleyin. Gönder’e bastıktan sonra işlem sonucunu kontrol edin."],
    [1167,379,72,72,"Ödülü artır","Bu satırda artıyla değeri artırın. Hedef cihazda Görev gönder’i seçin. Görevi yazıp onay ödülünü dakika olarak belirleyin. Gönder’e bastıktan sonra işlem sonucunu kontrol edin."],
    [0,469,137,72,"Görevi gönder","Hedef cihazda Görev gönder’i seçin. Görevi yazıp onay ödülünü dakika olarak belirleyin. Gönder’e bastıktan sonra işlem sonucunu kontrol edin."]
  ]);
  W("gonder","guncel-win-verquiz","Gönderilecek sorunun doğru şıkkını seçme",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,289,1239,131,"Soru metni","Soru gönder’i açın. Soruyu ve en az iki seçeneği yazın. Doğru şıkkın solundaki daireyi seçin. Boş şıklar gönderilmez. Gönder ile hedef cihazın soru koleksiyonuna ekleyin."],
    [18,502,36,36,"A doğru","Doğru cevap A ise metin kutusunun solundaki daireyi seçin."],
    [126,484,1113,72,"A seçeneği","A şıkkının metnini girin. En az iki seçenek dolu olmalı."],
    [18,586,36,36,"B doğru","Doğru cevap B ise metin kutusunun solundaki daireyi seçin."],
    [126,568,1113,72,"B seçeneği","B şıkkının metnini girin. En az iki seçenek dolu olmalı."],
    [18,670,36,36,"C doğru","Doğru cevap C ise metin kutusunun solundaki daireyi seçin."],
    [126,652,1113,72,"C seçeneği","C şıkkının metnini girin. En az iki seçenek dolu olmalı."],
    [18,754,36,36,"D doğru","Doğru cevap D ise metin kutusunun solundaki daireyi seçin."],
    [126,736,1113,72,"D seçeneği","D şıkkının metnini girin. En az iki seçenek dolu olmalı."],
    [18,838,36,36,"E doğru","Doğru cevap E ise metin kutusunun solundaki daireyi seçin."],
    [126,820,1113,72,"E seçeneği","E şıkkının metnini girin. En az iki seçenek dolu olmalı."],
    [0,956,137,72,"Soruyu gönder","Soru gönder’i açın. Soruyu ve en az iki seçeneği yazın. Doğru şıkkın solundaki daireyi seçin. Boş şıklar gönderilmez. Gönder ile hedef cihazın soru koleksiyonuna ekleyin."]
  ]);
  W("gonder","guncel-win-verexam","Başka cihazda sınav planlama",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,289,1239,72,"Tarih ve saat","Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."],
    [927,379,72,72,"Süreyi azalt","Bu satırda eksiyle değeri azaltın. Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."],
    [1167,379,72,72,"Süreyi artır","Bu satırda artıyla değeri artırın. Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."],
    [927,469,72,72,"Soruyu azalt","Bu satırda eksiyle değeri azaltın. Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."],
    [1167,469,72,72,"Soruyu artır","Bu satırda artıyla değeri artırın. Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."],
    [0,559,137,72,"Sınavı gönder","Sınav planla’yı seçip ileri bir tarih ve saat girin. Üstteki eksi ve artı süreyi, alttakiler soru sayısını değiştirir. Gönder ile planı iletin."]
  ]);
  W("gonder","guncel-win-verassignment_gate","Ödev kilidini uzaktan açma ve kapatma",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,432,219,72,"Ödev kilidini aç","Hedef cihazda bekleyen çalışma tamamlanana kadar serbest kullanımı bekletir."],
    [231,432,258,72,"Ödev kilidini kapat","Seçili cihazın bekletme kuralını kaldırır. Görevleri silmez."]
  ]);
  W("mesaj","guncel-win-vermessage","Sohbet yerine duyuru gösteren cihazlar",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,289,1239,131,"Duyuru metni","Cihaz ve mesajlar’da Duyuru gönder görünen cihazı seçin. Mesajınızı kutuya yazın ve Gönder’e basın. Sohbeti destekleyen cihazda aynı yerde Sohbeti aç bulunur."],
    [0,420,137,72,"Duyuruyu gönder","Cihaz ve mesajlar’da Duyuru gönder görünen cihazı seçin. Mesajınızı kutuya yazın ve Gönder’e basın. Sohbeti destekleyen cihazda aynı yerde Sohbeti aç bulunur."]
  ]);
  W("rapor","guncel-win-verweekly","Diğer cihazın son yedi gününü isteme",[
    [0,81,238,72,"Adını değiştir","Seçili cihazın görünen adını düzenleyin."],
    [250,81,238,72,"Duyuru gönder","Bu cihazda gösterilecek metni göndermek için duyuru formunu açın."],
    [500,81,238,72,"Ekran süresi gönder","Kazanılmış dakikayı aktarmak için süre formunu açın."],
    [751,81,238,72,"Son 7 gün","Son yedi günün kullanımını istemek için rapor formuna geçin."],
    [1001,81,238,72,"Görev gönder","Görevi ve ödülünü yazacağınız formu açın."],
    [0,165,238,72,"Soru gönder","Soruyu ve doğru şıkkı girmek için soru formunu açın."],
    [250,165,238,72,"Sınav planla","Tarih, süre ve soru sayısını belirlemek için sınav formunu açın."],
    [500,165,238,72,"Ödev gönder","Hazır konu anlatımını seçmek için ödev formuna geçin."],
    [751,165,238,72,"Ödev kilidi","Kilidi açma ve kapatma seçeneklerine buradan ulaşın."],
    [0,255,194,72,"Raporu getir","Cihaz ve mesajlar’da cihazı seçin. Son 7 Gün Ekran Süresi’ni ve ardından Raporu getir’i seçin. Sonucu seçtiğiniz cihazın adıyla eşleştirin."]
  ]);
  W("mesaj","guncel-win-arsiv","Eski mesajlar neden ayrı açılıyor?",[
    [1152,38,125,72,"Kapat","Aile sohbetinde Eski mesajlar’ı açın. Alıcısı veya göndereni belirlenemeyen kayıtlar burada salt okunur gösterilir. Sohbete dönmek için Kapat’a basın."]
  ]);
  W("koruma","guncel-win-sonuc","Güvenli Mod sonrasında oturum geri sayımı",[
    [18,267,279,72,"Şimdi oturumu kapat","Güvenli Mod kurulduktan sonra Windows oturumunun kapanması için geri sayım başlar. Kaydedilmemiş işiniz varsa İptal’e basın. Hazır olduğunuzda oturumu kapatın. Yetki değişikliği oturum kapanınca uygulanır."],
    [309,267,111,72,"İptal","Geri sayımı durdurmak için basın. Yetki değişikliğinin uygulanması için daha sonra oturumu kapatın."]
  ]);
  W("pin","guncel-win-kod","Yeni kurtarma kodunu dosyaya kaydetme",[
    [38,272,1239,72,"Ebeveyn PIN’i","Güvenlik’te kodu oluşturduktan sonra Dosyaya kaydet’e basın. Dosyanın güvenli bir yerde olduğunu doğruladıktan sonra kaydettiğinizi onaylayın. Kod yalnızca bir kez gösterilir. Resimdeki kod örnektir."],
    [38,504,228,72,"Dosyaya kaydet","Güvenlik’te kodu oluşturduktan sonra Dosyaya kaydet’e basın. Dosyanın güvenli bir yerde olduğunu doğruladıktan sonra kaydettiğinizi onaylayın. Kod yalnızca bir kez gösterilir. Resimdeki kod örnektir."],
    [277,504,392,72,"Kodu kaydettiğimi onayla","Güvenlik’te kodu oluşturduktan sonra Dosyaya kaydet’e basın. Dosyanın güvenli bir yerde olduğunu doğruladıktan sonra kaydettiğinizi onaylayın. Kod yalnızca bir kez gösterilir. Resimdeki kod örnektir."]
  ]);
  W("yedek","guncel-win-geri","Aile yedeğini geri yüklemeden önce",[
    [38,192,1239,72,"Ebeveyn PIN’i","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."],
    [38,332,1239,72,"Yedek parolası","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."],
    [38,473,1239,72,"Yeni yedek için tekrar","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."],
    [38,609,270,72,"Yedek oluştur","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."],
    [320,609,267,72,"Geri yükle","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."],
    [599,609,217,72,"Evet, devam et","Güvenlik → Şifreli aile yedeği’nde PIN ve yedek parolasını girin. Geri yükle ile dosyayı seçin. Çocuk ve ayar sayılarını kontrol edin. Evet, devam et mevcut kuralları ve aile profillerini değiştirir."]
  ]);
  W("yedek","guncel-win-arsivgeri","Kütüphane yedeğini geri yüklemeden önce",[
    [38,204,630,72,"Ebeveyn PIN’i","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."],
    [38,365,630,72,"Yedek parolası","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."],
    [38,493,630,72,"Yeni yedek için tekrar","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."],
    [38,583,207,72,"Yedek oluştur","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."],
    [257,583,169,72,"Geri Yükle","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."],
    [438,583,217,72,"Evet, devam et","Kütüphane → Araçlar’da PIN ve yedek parolasıyla Geri Yükle’yi seçin. Doğrulama sonrasında içerik sayılarını okuyun. Evet, devam et mevcut kütüphanenin üzerine yazar. Önce güncel bir yedek alın."]
  ]);
  W("kurulum","guncel-win-kurtarma","Kodu oluşturdum ama Devam açılmıyor",[
    [38,327,228,72,"Dosyaya kaydet","Kodunuzu Dosyaya kaydet ile saklayın. Dosyayı kontrol edip Kodu güvenli bir yere kaydettim kutusunu işaretleyin. Ardından Devam’a basın. Resimdeki kod örnektir."],
    [38,435,36,36,"Kodu güvenli bir yere kaydettim","Kodunuzu Dosyaya kaydet ile saklayın. Dosyayı kontrol edip Kodu güvenli bir yere kaydettim kutusunu işaretleyin. Ardından Devam’a basın. Resimdeki kod örnektir.",[12,406,463,95]],
    [38,544,106,72,"Geri","Bir önceki ekrana dönün."],
    [850,544,133,72,"Devam","Devam düğmesi kodu sakladığınızı onaylayana kadar gri kalır. Önce kurtarma kodunuzu güvenli bir yere kaydedin, ardından onay kutusunu işaretleyip Devam’a basın."]
  ]);
  W("koruma","guncel-win-koruma","Ayarlar’dan Güvenlik sayfasına geçme",[
    [38,141,278,72,"Güvenlik sayfasını aç","Ayarlar’da Güvenlik ve aile profilleri kartına inin. Güvenlik sayfasını aç ile PIN, kurtarma kodu, yedek ve koruma seçeneklerine geçin."]
  ]);
  W("banka","guncel-win-bankagec","Sorular’dan Soru Bankam’a geçme",[
    [36,88,232,74,"Kütüphane’yi aç","Sorular’da ChatGPT ile soru bankası ve hızlı CSV açıklamasının altındaki Kütüphane’yi aç düğmesine basın. Soru Bankam sekmesi açılır."]
  ]);
  W("mesaj","guncel-win-sohbet","Arşivi sohbet listesinden açma",[
    [38,95,375,122,"Ders tableti","Aile sohbeti → Sohbetler altında Eski mesajlar’a basın. Bu düğme yalnızca arşiv varsa görünür. Normal konuşma için üstteki cihaz satırını seçin."],
    [38,235,375,72,"Eski mesajlar","Aile sohbeti → Sohbetler altında Eski mesajlar’a basın. Bu düğme yalnızca arşiv varsa görünür. Normal konuşma için üstteki cihaz satırını seçin."]
  ]);
  W("mesaj","guncel-win-vazgec","Bir mesaja yanıt vermekten vazgeçme",[
    [655,0,110,72,"Alıntıdan vazgeç","Yanıtla’ya bastıktan sonra yazı alanının üstünde alıntı belirir. Alıntının yanındaki Vazgeç’i seçerseniz yanıt bağlantısı kalkar. Yeni mesajı göndermek için Gönder’e basın."],
    [0,84,616,131,"Mesaj yazın","Yanıtla’ya bastıktan sonra yazı alanının üstünde alıntı belirir. Alıntının yanındaki Vazgeç’i seçerseniz yanıt bağlantısı kalkar. Yeni mesajı göndermek için Gönder’e basın."],
    [628,143,137,72,"Gönder","Yanıtla’ya bastıktan sonra yazı alanının üstünde alıntı belirir. Alıntının yanındaki Vazgeç’i seçerseniz yanıt bağlantısı kalkar. Yeni mesajı göndermek için Gönder’e basın."]
  ]);
  W("gorunum","guncel-win-diller","Bilgisayarda açık ve koyu görünüm",[
    [38,175,301,72,"Deutsch","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [350,175,301,72,"English","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [663,175,301,72,"Español","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [976,175,301,72,"Français","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [38,259,301,72,"日本語","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [350,259,301,72,"한국어","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [663,259,301,72,"Português (Brasil)","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [976,259,301,72,"Русский","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [38,343,301,72,"Türkçe","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [38,605,238,72,"Açık","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [288,605,238,72,"Koyu","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."],
    [1193,761,84,72,"Kalan süre sayacı","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."]
  ]);
  W("esle","guncel-win-bekleme","Bağlantı beklenirken eşleştirmeyi durdurma",[
    [378,259,137,72,"Vazgeç","Değişikliği onaylamadan çıkın."]
  ]);
  A("gorunum","guncel-and-dil","Telefonda uygulama dilini değiştirme",[
    [80,127,48,48,"Türkçe","Arayüzü Türkçe diline geçirmek için bu satırdaki daireye dokunun.",[61,86,398,316]],
    [80,239,48,48,"English","Arayüzü English diline geçirmek için bu satırdaki daireye dokunun.",[61,104,398,316]],
    [80,351,48,48,"Deutsch","Arayüzü Deutsch diline geçirmek için bu satırdaki daireye dokunun.",[61,216,398,316]],
    [80,463,48,48,"Español","Arayüzü Español diline geçirmek için bu satırdaki daireye dokunun.",[61,328,398,316]],
    [80,575,48,48,"Français","Arayüzü Français diline geçirmek için bu satırdaki daireye dokunun.",[61,440,398,316]],
    [80,687,48,48,"Português","Arayüzü Português diline geçirmek için bu satırdaki daireye dokunun.",[61,552,398,316]],
    [80,799,48,48,"Русский","Arayüzü Русский diline geçirmek için bu satırdaki daireye dokunun.",[61,664,398,316]],
    [80,911,48,48,"日本語","Arayüzü 日本語 diline geçirmek için bu satırdaki daireye dokunun.",[61,776,398,316]],
    [80,1023,48,48,"한국어","Arayüzü 한국어 diline geçirmek için bu satırdaki daireye dokunun.",[61,811,398,316]]
  ]);
  A("profil","guncel-and-cocuk","Telefonda çocuk profili ve yaş seçimi",[
    [56,237,712,136,"Ad","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."],
    [56,435,712,116,"Yaş","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."],
    [664,620,104,64,"Önerilen modu kullan","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."],
    [56,871,712,136,"Yaş grubu seçimi","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."],
    [56,1023,712,136,"Ergen kilidi","Yaş ve profil koşullarını kontrol edin. İstediğiniz seçeneği belirleyip kaydedin."],
    [56,1317,712,80,"Kaydet","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."]
  ]);
  A("profil","guncel-and-rol","İlk kurulumdan sonra telefonun rolü",[
    [80,336,48,48,"Çocuğun telefonu","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir.",[58,305,548,343]],
    [80,448,48,48,"Ortak kullanılan telefon","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir.",[58,305,548,343]],
    [80,560,48,48,"Ebeveynin telefonu","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir.",[58,305,548,343]],
    [56,873,258,80,"Aileye Katıl","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir."],
    [330,873,240,80,"Cihaz Ekle","Profil → Ayarlar’da Bu telefon kimin? bölümünü açın. Rolü seçmeden önce açıklamayı okuyun. Alttaki Aileye Katıl ve Cihaz Ekle düğmeleri farklı bağlantı işlemleri içindir."]
  ]);
  A("koruma","guncel-and-panel","Ayarlar’dan ebeveyn panelini kapatma",[
    [32,405,760,80,"Paneli kapat","Ayarlar’ın en altına kaydırın. Dürüst sınırlar kartının altında Paneli kapat’a dokunarak ebeveyn panelinden çıkın."]
  ]);
  A("koruma","guncel-and-izin","Eksik izin için doğru Düzelt düğmesi",[
    [628,167,140,80,"Üstte gösterme · Düzelt","Üstte gösterme satırındaki ilk Düzelt’e dokunun. Android ayarlarında AliKa’nın diğer uygulamaların üzerinde görünmesine izin verin.",[11,154,803,110]],
    [628,357,140,80,"Bildirim izni · Düzelt","Bildirim izni satırındaki ikinci Düzelt’e dokunun. AliKa bildirimlerini etkinleştirin.",[11,344,803,110]],
    [628,547,140,80,"Pil optimizasyonu · Düzelt","Pil optimizasyonu muafiyeti satırındaki üçüncü Düzelt’e dokunun. AliKa için arka plan çalışmasına izin verin.",[11,534,803,110]]
  ]);
  A("yanlis","guncel-and-ortalama","Dünkü ortalama için sınırları kaydetme",[
    [664,112,104,64,"Dünkü ortalamaya göre ödül ve ceza","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,262,712,116,"En az soru sayısı","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,440,712,116,"Başarı eşiği","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,618,712,116,"Ödül dakikası","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,796,712,116,"Başarısızlık eşiği","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,974,712,116,"Ceza dakikası","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."],
    [56,1122,712,80,"Kaydet","Profil → Sorular → Dünkü ortalamaya göre ödül ve ceza bölümünde anahtarı açın. En az soru sayısı ile başarı ve başarısızlık eşiklerini yazın. Ödül ve ceza dakika cinsindendir. Alttaki Kaydet’i kullanın."]
  ]);
  A("banka","guncel-and-ekle","Telefondan konu anlatımı ekleme",[
    [56,168,712,80,"Kütüphaneyi düzenle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,355,712,80,"AliKa.tr’den doğrulanmış içerik indir","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,467,712,80,"Yapay zekâ ile içerik hazırla","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,579,712,80,"ChatGPT ile soru bankası hazırla","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,884,712,80,"XLSX ile konu ve soru ekle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,996,712,80,"İndirilen sınıf ZIP’ini ekle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,1226,712,80,"Dosyadan toplu veri ekle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [56,1330,348,113,"Konu anlatımı ekle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."],
    [420,1330,348,113,"Soru ekle","Profil → Sorular’da Kütüphane ve içerik bölümüne inin. Cihazdan ekle altında Konu anlatımı ekle’yi seçin. Tek soru girmek için yanındaki Soru ekle düğmesini kullanın."]
  ]);
  A("aktar","guncel-and-araclar","Telefonda şablon ve CSV seçeneklerini açma",[
    [56,13,712,80,"Diğer yöntemler ve araçlar","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler."],
    [56,125,712,80,"Hızlı CSV soru ekle","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler."],
    [56,355,712,80,"Konu anlatımı ve soru CSV","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler."],
    [56,459,348,113,"Boş XLSX şablonunu indir","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler."],
    [420,459,348,113,"Excel şablonu kaydet","Profil → Sorular’da Diğer yöntemler ve araçlar’a dokunun. Konu ve sorular için birlikte CSV seçebilir veya boş XLSX şablonunu indirebilirsiniz. Alt sıradaki kaldırma seçenekleri mevcut içeriği etkiler."],
    [56,596,348,113,"Ders içeriğini toplu kaldır","Örnekte soru bankası boş olduğu için bu düğme pasif. İçerik varsa yalnızca ilgili dersi seçin ve kaldırılacak içeriği onaydan önce kontrol edin."],
    [420,596,348,113,"Tümünü sil","Banka boşken bu düğme pasiftir. Tümünü sil, bankanın tamamını etkiler. Tek ders için soldaki düğmeyi kullanın."]
  ]);
  A("kutuphane","guncel-and-konular","Öğrenilen konular ve sınıf",[
    [664,112,104,64,"Yalnız işlenen konulardan soru sor","Profil → Sorular’da yalnızca işlenen konulardan soru sormak için anahtarı açın. Sınıf seçimine dokunup kütüphanedeki konuları kontrol edin."],
    [56,465,229,64,"Tüm sınıflar","Profil → Sorular’da yalnızca işlenen konulardan soru sormak için anahtarı açın. Sınıf seçimine dokunup kütüphanedeki konuları kontrol edin."]
  ]);
  A("rapor","guncel-and-ogren","Öğrenme raporunda tarih aralığı",[
    [16,4,96,96,"Geri","Bir önceki ekrana dönün."],
    [32,219,372,96,"Son 7 gün","Panel → Öğrenme’de Son 7 gün veya Son 30 gün’e dokunun. Seçilen tarih aralığı hemen altında görünür. Veri oluşması için çocuk soru çözmüş olmalıdır."],
    [420,219,372,96,"Son 30 gün","Panel → Öğrenme’de Son 7 gün veya Son 30 gün’e dokunun. Seçilen tarih aralığı hemen altında görünür. Veri oluşması için çocuk soru çözmüş olmalıdır."]
  ]);
  A("rapor","guncel-and-ayrinti","Öğrenme ekranından ayrıntılı rapora geçme",[
    [32,83,760,96,"Sorular","Öğrenme ekranının en altına kaydırın. Ayrıntılı ekranlar altında Raporlar’a dokunun. Aynı bölümden Sorular ve Sınav Modu’na da geçebilirsiniz."],
    [32,195,760,96,"Sınav Modu","Öğrenme ekranının en altına kaydırın. Ayrıntılı ekranlar altında Raporlar’a dokunun. Aynı bölümden Sorular ve Sınav Modu’na da geçebilirsiniz."],
    [32,307,760,96,"Raporlar","Öğrenme ekranının en altına kaydırın. Ayrıntılı ekranlar altında Raporlar’a dokunun. Aynı bölümden Sorular ve Sınav Modu’na da geçebilirsiniz."]
  ]);
  A("tvayar","guncel-and-tvpin","Kumandadan ebeveyn PIN’i girme",[
    [403,147,366,44,"1","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [777,147,366,44,"2","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [1151,147,366,44,"3","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [403,200,366,44,"4","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [777,200,366,44,"5","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [1151,200,366,44,"6","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [403,253,366,44,"7","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [777,253,366,44,"8","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [1151,253,366,44,"9","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [403,308,366,40,"Son rakamı sil","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [777,306,366,44,"0","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [1151,308,366,40,"Aç","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."],
    [403,362,1114,40,"Geri dön","TV Ayarları’nda Ebeveyn kurtarma’yı seçin. Kumandayla mevcut TV PIN’inizin rakamlarını sırayla girin. Son rakamı silmek için geri silme tuşunu kullanın. Aç ile doğrulayın."]
  ]);
  A("tvayar","guncel-and-tvilk","TV’de ilk kez kilit ve dönüş saati belirleme",[
    [76,210,582,40,"15 dakika aç","Yalnızca 15 dakikalık geçici erişim verir."],
    [670,210,581,40,"30 dakika aç","Yalnızca 30 dakikalık geçici erişim verir."],
    [1263,210,581,40,"60 dakika aç","Yalnızca 60 dakikalık geçici erişim verir."],
    [76,270,1768,40,"Sonraki kilit saatine kadar aç","TV’yi bir sonraki kilit saatine kadar geçici olarak açın."],
    [76,462,774,40,"Kilit başlangıcı","Saat seçiciyi açın. Kilidin başlayacağı saati belirleyin."],
    [864,462,775,40,"Eve dönüş saati","Saat seçiciyi açın. Çocuğun eve döndüğü saati belirleyin."],
    [1653,418,191,40,"Hafta içi dönüş kilidi","Hafta içi eve dönüş saatine kadar kilit uygulanıp uygulanmayacağını seçin."],
    [1653,476,180,40,"Hafta sonu serbest","Hafta sonunun bu kuraldan muaf olup olmayacağını seçin."],
    [76,538,1768,40,"Kaydet","Ebeveyn kurtarma’da iki boş saat kutusunu ayrı ayrı açın. Kilit ve eve dönüş saatleri farklı olmalı. Hafta içi ve hafta sonu tercihlerini kontrol edip Kaydet’i seçin. Önceden plan varsa saatler doğrudan değişir."],
    [1512,602,332,40,"Otomatik kilidi devre dışı bırak","Bu seçenek otomatik kilidi tamamen kapatır. Kısa süreli izin için üstteki dakika seçeneklerini kullanın."],
    [54,690,594,40,"Yeni telefon eşleştir","Yeni ebeveyn telefonuyla bağlantı kurmak için eşleştirmeyi başlatın."],
    [662,690,595,40,"Gerçek TV kilidini etkinleştir","TV kilidinin kurulum açıklamasını açın ve izin durumunu kontrol edin."],
    [1271,690,595,40,"Kurtarmayı kapat","İşiniz bittiğinde ebeveyn kurtarma ekranından çıkın."]
  ]);
  A("tvayar","guncel-and-tvsaat","TV’yi yalnızca geçici olarak açma",[
    [76,210,582,40,"15 dakika aç","Yalnızca 15 dakikalık geçici erişim verir."],
    [670,210,581,40,"30 dakika aç","Yalnızca 30 dakikalık geçici erişim verir."],
    [1263,210,581,40,"60 dakika aç","Yalnızca 60 dakikalık geçici erişim verir."],
    [76,270,1768,40,"Sonraki kilit saatine kadar aç","TV’yi bir sonraki kilit saatine kadar geçici olarak açın."],
    [76,422,75,40,"Başlangıç −30","Bu saati yarım saat geri alın. Kayıtlı planda değişiklik doğrudan uygulanır. İki saat aynı olamaz."],
    [161,415,123,54,"Kilit başlangıcı","Saat seçiciyi açın. Kilidin başlayacağı saati belirleyin."],
    [294,422,75,40,"Başlangıç +30","Bu saati yarım saat ileri alın. Kayıtlı planda değişiklik doğrudan uygulanır. İki saat aynı olamaz."],
    [864,422,75,40,"Dönüş −30","Bu saati yarım saat geri alın. Kayıtlı planda değişiklik doğrudan uygulanır. İki saat aynı olamaz."],
    [949,415,123,54,"Eve dönüş saati","Saat seçiciyi açın. Çocuğun eve döndüğü saati belirleyin."],
    [1082,422,75,40,"Dönüş +30","Bu saati yarım saat ileri alın. Kayıtlı planda değişiklik doğrudan uygulanır. İki saat aynı olamaz."],
    [1653,378,191,40,"Hafta içi dönüş kilidi","Hafta içi eve dönüş saatine kadar kilit uygulanıp uygulanmayacağını seçin."],
    [1653,436,180,40,"Hafta sonu serbest","Hafta sonunun bu kuraldan muaf olup olmayacağını seçin."],
    [1512,500,332,40,"Otomatik kilidi devre dışı bırak","Bu seçenek otomatik kilidi tamamen kapatır. Kısa süreli izin için üstteki dakika seçeneklerini kullanın."],
    [54,588,594,40,"Yeni telefon eşleştir","Yeni ebeveyn telefonuyla bağlantı kurmak için eşleştirmeyi başlatın."],
    [662,588,595,40,"Gerçek TV kilidini etkinleştir","TV kilidinin kurulum açıklamasını açın ve izin durumunu kontrol edin."],
    [1271,588,595,40,"Kurtarmayı kapat","İşiniz bittiğinde ebeveyn kurtarma ekranından çıkın."]
  ]);
  A("tvayar","guncel-and-tvac","TV’de otomatik kilidi yeniden açma",[
    [1557,35,287,40,"Otomatik kilidi yeniden aç","Ebeveyn kurtarma ekranında Otomatik kilit bölümüne inin. Otomatik kilidi yeniden etkinleştiren düğmeyi seçin. Saatleri kontrol edip Kurtarmayı kapat ile çıkın."],
    [54,123,594,40,"Yeni telefon eşleştir","Yeni ebeveyn telefonuyla bağlantı kurmak için eşleştirmeyi başlatın."],
    [662,123,595,40,"Gerçek TV kilidini etkinleştir","TV kilidinin kurulum açıklamasını açın ve izin durumunu kontrol edin."],
    [1271,123,595,40,"Kurtarmayı kapat","İşiniz bittiğinde ebeveyn kurtarma ekranından çıkın."]
  ]);
  also("and","aktar","banka","guncel-and-ekle");
  also("and","kutuphane","banka","guncel-and-ekle");
  also("and","kutuphane","aktar","guncel-and-araclar");
  source('win-odak-baslat', 'ekranlar/win-odak-baslat.png', 1040,870, [0,0,1040,870], 'Soru ekranında odak oturumunu başlatma');
  W('calisma:7', 'win-odak-baslat', 'Soru ekranında odak oturumunu başlatma', [
    [429,806,150,48,"Odağı Başlat","Soru ekranının altındaki Odağı Başlat düğmesine basın. Düğme görünmüyorsa ebeveyn panelinde Odak Modu’nu etkinleştirin."],
    [774,806,150,48,"Çözüm Kâğıdı","Soruyu çözerken not almak için çözüm kâğıdını açın."],
    [115,806,120,48,"Kapat","Soru ekranını kapatın."]
  ]);
  source('and-odak-baslat', 'ekranlar/and-odak-baslat.png', 1081,2310, [0,0,1081,1550], 'Odak oturumuna hazırlanma');
  A('calisma:7', 'and-odak-baslat', 'Odak oturumuna hazırlanma', [
    [42,1164,996,147,"Hazırım, odağı başlat","Öneriyi ve gerekli en kısa süreyi okuyun. Hazır olduğunuzda bu düğmeye dokunun. Odağı bitir düğmesi oturum başladıktan sonra görünür."],
    [73,978,344,103,"Başka öneri ver","Ekrandan uzakta yapabileceğiniz başka bir etkinlik görün."],
    [42,1341,996,126,"Kapat","Oturumu başlatmadan geri dönün."]
  ]);
  source('and-anlasma-geri', 'ekranlar/and-anlasma-geri.png', 1081,2310, [0,0,1081,1430], 'Aile anlaşması · Kabulden sonra');
  A('cocuktan:4 aile', 'and-anlasma-geri', 'Aile anlaşması · Kabulden sonra', [
    [44,1232,396,113,"Kabulümü geri çek","Daha önce kabul ettiğin anlaşmayı aç. Verdiğin sözün altındaki Kabulümü geri çek düğmesine dokun."],
    [42,54,201,105,"Geri","Anlaşmayı değiştirmeden dön."]
  ]);
  source('and-esle-ad', 'ekranlar/and-esle-ad.png', 1081,2310, [0,0,1081,1050], 'Eşleştirilen cihaza ad verme');
  A('esle:8', 'and-esle-ad', 'Eşleştirilen cihaza ad verme', [
    [312,891,457,105,"Adı kaydet ve bitir","İki ekrandaki kodları karşılaştırın. Aynıysa diğer cihazda onaylayın, ardından seçtiğiniz adı kaydedin. Görseldeki kod örnektir."],
    [63,590,955,163,"Bu cihazın ailedeki adı","Listede göreceğiniz adı girin. Örneğin çocuğun adını ve cihaz türünü yazın."],
    [328,373,425,150,"Doğrulama kodu","Bu sayı iki cihazda aynı olmalı. Eşleşmiyorsa işlemi onaylamayın."]
  ]);
  source('and-tekrar', 'ekranlar/and-tekrar.png', 1081,2310, [0,607,1081,1100], 'Yarım kalan dersi açma');
  A('calisma:2', 'and-tekrar', 'Yarım kalan dersi açma', [
    [63,1470,955,126,"Baştan başla","Yarım bıraktığın dersi açıp en alttaki düğmeyi seç. Ders ilk bölümden başlar."],
    [63,1314,955,135,"Kaldığın yerden devam et","Dersi bıraktığın bölümden sürdür."]
  ]);
  source('and-mesaj-ses', 'ekranlar/and-mesaj-ses.png', 1081,2310, [0,0,442,420], 'Sessize alınmış sohbet · Menü seçenekleri');
  A('mesaj:6', 'and-mesaj-ses', 'Sessize alınmış sohbet · Menü seçenekleri', [
    [0,147,442,126,"Bildirim sesini aç","Sohbetin sağ üstündeki ⋮ menüsünü açın. Sessize alınmış konuşmada ikinci seçeneğe dokunun."],
    [0,21,442,126,"Bu cihazda işlem yap","Konuştuğunuz cihaz için işlem menüsünü açın."],
    [0,273,442,126,"Geçmişi temizle","Geçmişi silmek istiyorsanız bu seçeneği açın ve onay metnini okuyun."]
  ]);
  source('and-esle-yanit', 'ekranlar/and-esle-yanit.png', 1081,2310, [0,0,1081,960], 'Aileye katılma · Elle yanıt kodu');
  A('esle:8', 'and-esle-yanit', 'Aileye katılma · Elle yanıt kodu', [
    [63,345,955,291,"Güvenli yanıt kodu","Yanıt kodunu elle gir seçeneğinden sonra ebeveyn cihazında oluşturulan AKRSP1: ile başlayan kodu bu alana yapıştırın."],
    [413,678,255,105,"Onayla","Kodu doğrulamak için Onayla düğmesine dokunun."],
    [438,804,205,105,"Geri","Yanıtı girmeden önceki ekrana dönün."]
  ]);
  source('and-esle-katil', 'ekranlar/and-esle-katil.png', 1081,2835, [0,0,1081,2225], 'Aileye katılma · Katılım ve yanıt kodları');
  A('esle:8','and-esle-katil','Katılım kodu ve yanıtı alma',[
    [148,327,786,789,"Katılım QR kodu","İlk cihazda görünen QR kodunu ebeveyn cihazıyla tarayın. Buradaki örnek kod geçersizdir."],
    [63,1270,955,506,"Güvenli katılım kodu","QR okunmuyorsa kendi ekranınızdaki katılım kodunu kullanın. Kodu yalnızca eşleştireceğiniz aile cihazına aktarın."],
    [246,1784,300,108,"Kodu kopyala","Katılım kodunu panoya alın."],
    [553,1784,285,108,"Kodu paylaş","Katılım kodunu yalnızca kendi aile cihazınıza gönderin."],
    [384,1953,313,105,"Yanıtı Tara","Diğer cihaz yanıtı gösterdiğinde bu düğmeye dokunun ve yanıt kodunu tarayın."],
    [318,2073,448,118,"Yanıt kodunu elle gir","Kamerayı kullanamıyorsanız bu seçeneğe dokunun. Açılan alana ebeveyn cihazındaki yanıt kodunu yapıştırın."]
  ]);
  // İşlem dizinindeki adlardan doğrudan ilgili denetime geçiş.
  guide("win","bugun:2","windows-panel-bugun","Bugün",[
    [10,79,220,52,"Bugün","Sol menüden Bugün’e geçin."]
  ]);
  source("islem-win-bugun-today","ekranlar/islem-win-today.png",1314,264,[0,0,1314,264],"Kuralları değiştir");
  guide("win","bugun:2","islem-win-bugun-today","Kuralları değiştir",[
    [38,153,236,72,"Kuralları değiştir","Bugünkü kurallar kartında Kuralları değiştir’i seçin. Süreleri değiştirdikten sonra kaydedin."]
  ]);
  guide("win","bugun:10","ayar-win-fazla","Daha fazla seçenek",[
    [1128,95,148,72,"Daha fazla seçenek","“Uygulama ve site sınırları” satırında sağdaki ilk Düzenle düğmesine basın.",[865,56,449,344]],
    [1128,204,148,72,"Yanlış cevap kuralını düzenle","Soru cezasını değiştirmek için “Yanlış cevap kuralı” satırındaki ikinci Düzenle düğmesine basın.",[865,56,449,344]]
  ]);
  guide("win","profil:2","guncel-win-ebeveyn","Ebeveyn PIN değiştir",[
    [1087,95,190,72,"Ebeveyn PIN değiştir","Ebeveynler listesinde doğru adı bulun ve aynı satırdaki PIN değiştirme düğmesini seçin. Örnekte Aslı seçiliyor."]
  ]);
  guide("win","profil:3","guncel-win-tavsiye","Hazır profil önerileri",[
    [38,277,137,72,"Hazır profil önerileri","Ayarlar’da bir yaş grubu seçin. Altta mevcut ve önerilen değerleri karşılaştırın. Uygulamak için fark listesinin altındaki düğmeyi kullanın."]
  ]);
  guide("win","profil:12","ayar-win-arsiv","Arşivden geri al",[
    [978,95,135,72,"Arşivden geri al","Arşivlenen profili etkin listeye döndürün."]
  ]);
  source("islem-win-cocuk-earn","ekranlar/islem-win-earn.png",660,185,[0,0,660,185],"Soru çöz, süre kazan");
  guide("win","cocuk:2","islem-win-cocuk-earn","Soru çöz, süre kazan",[
    [28,66,604,78,"Soru çöz, süre kazan","Çocuğun kilit ekranında Soru çöz — süre kazan’a basın. Üstte bir dakika için gereken doğru sayısını kontrol edin."]
  ]);
  guide("win","cocuk:3","ayar-win-kilit","Havuzdan kullan",[
    [500,526,548,54,"Havuzdan kullan","Bakiyeniz ve günlük harcama hakkınız yeterliyse süreyi kullanın."]
  ]);
  source("islem-win-cocuktan-book","ekranlar/islem-win-book.png",233,86,[0,0,233,86],"Kitap mini quizi");
  guide("win","cocuktan:1","islem-win-cocuktan-book","Kitap mini quizi",[
    [10,26,213,19,"Kitap mini quizi","Kitap için kontrol sorusu girildiyse yanıtı bu kutuya yazın ve OK ile gönderin."],
    [31,55,80,26,"Mini quiz · OK","Yanıtınızı onaylayın. Görev durumunu kontrol edin."],
    [121,55,80,26,"Mini quiz · Cancel","Yanıtı göndermeden kapatın."]
  ]);
  source("islem-win-calisma-school","ekranlar/islem-win-school.png",730,225,[0,0,730,225],"Okulda işlediklerim");
  guide("win","calisma:1","islem-win-calisma-school","Okulda işlediklerim",[
    [14,101,141,52,"Okulda işlediklerim","Okulda işlediklerinizi bildirmek için Konuları seç’i açın. Sınıf, ders ve konuyu kontrol edin."]
  ]);
  guide("win","gunluk:1","windows-kurallar","Günlük ekran süresi",[
    [935,298,210,48,"Günlük ekran süresi","Eksi ile süreyi azaltın, artı ile artırın. Ortadaki değer günlük başlangıç hakkıdır."]
  ]);
  guide("win","gunluk:3","guncel-win-hafta","Haftalık tablo kullan",[
    [1193,340,84,72,"Haftalık tablo kullan","Haftalık tabloyu açın. Pazartesiden pazara her kutuya o gün için dakika yazın. Bir günde en fazla değeri ek süreleri de sınırlar. Kurallar sayfasında Kaydet’e basın."]
  ]);
  guide("win","uyku:3","windows-kurallar","PIN ile açınca kilitsiz süre",[
    [935,750,210,51,"PIN ile açınca kilitsiz süre","Ebeveyn PIN’iyle açıldığında kaç dakika serbest kalacağını belirleyin. Sonra aşağı kaydırıp kaydedin."]
  ]);
  guide("win","takvim:1,2","guncel-win-yil","Dönemlere göre günlük süre",[
    [1205,95,72,72,"Dönemlere göre günlük süre","Seçtiğiniz dönemin satırındaki artı ve eksi düğmeleriyle günlük süreyi ayarlayın. Örnekte okul dönemi seçili."],
    [38,445,238,72,"Takvimde tarih yokken","Her dönem için günlük süreyi ayrı belirleyin. Takvim dışında kullanılacak seçeneği alttan seçin. Normal günlük süre, Kurallar’daki plana döner. Kaydedin."]
  ]);
  guide("win","takvim:3","ayar-win-misafir","Misafir süresi",[
    [1205,222,72,72,"Misafir süresi","Misafir süresini artı ve eksiyle ayarlayıp Misafir modunu başlat’ı seçin."]
  ]);
  guide("win","takvim:8","guncel-win-donem","Çakışan dönemler",[
    [38,305,322,72,"Çakışan dönemler","Dönem listesinden tarih aralığının türünü seçin. Çakışmada öncelik sırası sınav haftası, tatil ve okuldur. Sonucu Şu an geçerli satırında okuyun."]
  ]);
  guide("win","havuz:1","ayar-win-havuz","Süre havuzu ve paylaşma",[
    [1193,38,84,72,"Süre havuzu ve paylaşma","Devretmeyi açın. Bakiye sınırı ve saklama süresini okuyup Kurallar sayfasını kaydedin."]
  ]);
  guide("win","hediye:4","windows-kurallar","Ödüller → Sorular",[
    [18,392,215,51,"Ödüller → Sorular","Soru başına kazanımı değiştirmek için sol menüde Sorular’ı seçin."]
  ]);
  guide("win","oyun:1","guncel-win-sure","Uygulama limitleri",[
    [1096,141,72,72,"Uygulama limitleri","Bu satırda artıyla değeri artırın. Uygulama ve internet bölümünde Uygulama limitleri’ni açın. Oyun satırındaki eksi ve artıyla dakikayı değiştirin. Sil yalnızca bu sınırı kaldırır. Kaydet’e basın."]
  ]);
  guide("win","web:1","guncel-win-filtre","Engelli siteler",[
    [1169,442,108,72,"Engelli siteler","Alan adını kontrol edin ve yanındaki Ekle düğmesine basın."]
  ]);
  guide("win","web:3","ayar-win-site","Site süre limitleri",[
    [1124,249,152,72,"Site süre limitleri","Adresi listeye ekleyin. Ardından dakikayı ayarlayıp değişiklikleri kaydedin."]
  ]);
  guide("win","web:4","ayar-win-tarayici","Tarayıcı beyaz listesi",[
    [1193,38,84,72,"Tarayıcı beyaz listesi","Seçtiğiniz tarayıcılara izin vermek için listeyi etkinleştirip kaydedin."],
    [350,253,301,72,"İzin verilen tarayıcılar","İzin vermek için Firefox’u seçin ve kaydedin. Microsoft Edge her zaman izinlidir, bu seçenek kapatılamaz."]
  ]);
  guide("win","odul:4","ornek-win-matematik","Otomatik matematik soruları üret",[
    [1193,38,84,72,"Otomatik matematik soruları üret","Otomatik matematik sorularını açın."],
    [288,178,238,72,"Matematik zorluğu","Kolay, Orta veya Zor’u seçin. İşaret Orta seçeneğini gösteriyor."]
  ]);
  source("islem-win-banka-correct","ekranlar/islem-win-correct.png",1314,1656,[28,365,905,866],"Doğru şık");
  guide("win","banka:1","islem-win-banka-correct","Doğru şık",[
    [68,795,111,62,"Doğru şık","Doğru cevabın solundaki daireyi seçin. Örnekte 12 ÷ 3 için B şıkkı olan 4 işaretli."],
    [68,711,111,62,"A şıkkını doğru yap","İlk seçeneğin doğru olduğu sorularda bu daireyi işaretleyin."],
    [68,879,111,62,"C şıkkını doğru yap","Üçüncü seçeneği doğru cevap olarak seçer."],
    [68,963,111,62,"D şıkkını doğru yap","Dördüncü seçeneği doğru cevap olarak seçer."],
    [68,1047,111,62,"E şıkkını doğru yap","Beş seçenekli bir soruda E doğruysa bu daireyi seçin."]
  ]);
  source("islem-win-banka-bulk","ekranlar/islem-win-bulk.png",1314,1682,[0,652,1314,1030],"Toplu soru metni");
  guide("win","banka:7","islem-win-banka-bulk","Toplu soru metni",[
    [38,1148,1239,359,"Toplu soru metni","Metni bu alana yapıştırın. Önizle’yi seçin ve şıkları kontrol edin."],
    [38,1570,129,72,"Toplu metni önizle","Soruları kaydetmeden önce ayrıştırılan metni inceleyin."],
    [179,1570,211,72,"Toplu metni ekle ve kaydet","Kontrol ettiğiniz soruları bankaya ekleyin."],
    [38,1058,251,72,"Toplu metni dosyadan yükle","Metni yapıştırmak yerine kayıtlı soru dosyasını seçebilirsiniz."],
    [402,1570,136,72,"Toplu metinden vazgeç","Eklemeyi onaylamadan çıkın."]
  ]);
  guide("win","banka:10","ornek-win-soru","Soruyu düzenle",[
    [1028,366,148,72,"Soruyu düzenle","Soru metni ve doğru şıkkı kontrol etmek için ilgili satırı açın."]
  ]);
  source("islem-win-aktar-ayar-win-ekle","ekranlar/ayar-win-ekle.png",1314,1382,[493,777,821,605],"Hazır klasörü tara");
  guide("win","aktar:3","islem-win-aktar-ayar-win-ekle","Hazır klasörü tara",[
    [1085,1253,192,72,"Hazır klasörü tara","Klasörü Tara’yı seçip hazırladığınız içerik klasörünü gösterin."]
  ]);
  guide("win","kutuphane:1","guncel-win-bankagec","Kütüphane’yi aç",[
    [36,88,232,74,"Kütüphane’yi aç","Kütüphane’yi aç ile soru bankası yönetimine geçin."]
  ]);
  guide("win","kutuphane:2","w-73","Araçlar → Yedekleme",[
    [958,128,89,52,"Araçlar → Yedekleme","Kütüphane’de Araçlar’ı seçin. Yedekleme bölümüne gidin."]
  ]);
  guide("win","kutuphane:2","ayar-win-arsivyedek","Kütüphane yedeği",[
    [38,583,207,72,"Kütüphane yedeği","Kütüphanenin şifreli kopyasını kaydedin."]
  ]);
  source("islem-win-kutuphane-scope","ekranlar/islem-win-scope.png",1314,731,[0,0,1314,731],"Yalnız işlenen konulardan soru sor");
  guide("win","kutuphane:5","islem-win-kutuphane-scope","Yalnız işlenen konulardan soru sor",[
    [1193,38,84,72,"Yalnız işlenen konulardan soru sor","Bu anahtarı açın. İşlenen konuları belirleyin ve soru kapsamını kontrol edin."],
    [38,353,510,72,"Bugünkü programdaki konuları işlendi say","Günün programında konu varsa listeyi kontrol edin ve bu düğmeyle işlendi olarak işaretleyin."]
  ]);
  guide("win","kutuphane:8","ayar-win-sinif","İçeriği ders arşivine yerleştir",[
    [0,740,133,72,"İçeriği ders arşivine yerleştir","İçeriği arşive yerleştirin. Ardından ilgili konuyu kontrol edin."]
  ]);
  source("islem-win-kutuphane-ayar-win-kitap","ekranlar/ayar-win-kitap.png",1314,530,[0,0,510,211],"Kitaplar");
  guide("win","kutuphane:9","islem-win-kutuphane-ayar-win-kitap","Kitaplar",[
    [28,86,188,82,"Kitaplar","Kitaplar altında kitabın adını ve güncel durumunu okuyun. Örnekte Deniz Feneri için Okunuyor yazıyor."]
  ]);
  source("islem-win-kutuphane-problem","ekranlar/islem-win-problem.png",1314,134,[0,0,1314,134],"Sorunlu Dosyalar");
  guide("win","kutuphane:9","islem-win-kutuphane-problem","Sorunlu Dosyalar",[
    [23,32,248,58,"Sorunlu Dosyalar","Kütüphane’de Araçlar altında sorunlu dosyalar burada listelenir. Liste boşsa işlem yapmanız gerekmez."]
  ]);
  source("islem-win-gorev-task","ekranlar/islem-win-task.png",1314,1041,[0,0,1314,1041],"Ödül süresi");
  guide("win","gorev:7","islem-win-gorev-task","Ödül süresi",[
    [1205,706,72,72,"Ödül süresi","Ödül süresini artırmak için dakika değerinin sağındaki artıya basın. ALTIN satırı yalnızca özellik açıksa görünür.",[914,670,400,236]],
    [1205,796,72,72,"ALTIN","ALTIN özelliği açıksa ödülü artırmak için ikinci satırdaki artıya basın. Standart Windows sürümünde bu satır gizlidir.",[914,670,400,236]],
    [965,706,72,72,"Görev ödülünü azalt","Ödül süresini bir kademe azaltmak için dakika değerinin solundaki eksiye basın.",[914,670,400,236]],
    [965,796,72,72,"Görev ALTIN ödülünü azalt","ALTIN özelliği açıksa ödülü azaltmak için ikinci satırdaki eksiye basın.",[914,670,400,236]],
    [38,931,179,72,"Yeni görevi ekle","Görev adı ve ödülü kontrol ettikten sonra kaydedin."]
  ]);
  guide("win","gorev:8","ornek-win-gorev-ayar","Ödev ve görevler tamamlanmadan serbest ekran süresini kullanma",[
    [1193,404,84,72,"Ödev ve görevler tamamlanmadan serbest ekran süresini kullanma","Açıkken ödevler ve görevler bitene kadar yalnız çalışma yolları kullanılabilir."]
  ]);
  source("islem-win-gorev-cancel","ekranlar/islem-win-cancel.png",1314,342,[0,0,1314,342],"İptal et");
  guide("win","gorev:9","islem-win-gorev-cancel","İptal et",[
    [38,270,1239,33,"İptal et","Windows panelinde İptal et düğmesi yok. Sil’e yanlışlıkla bastıysanız işaretli uyarıda bekleyin. 6 saniye içinde onay kendiliğinden kapanır. Evet, devam et’e basarsanız görev silinir."],
    [1058,154,218,72,"Görev silme onayı","Bu düğme silmeyi kesinleştirir. İşlemden vazgeçmek için basmadan bekleyin."]
  ]);
  guide("win","ders:1","guncel-win-hedef","Haftalık hedefler",[
    [1096,141,72,72,"Haftalık hedefler","Bu satırda artıyla değeri artırın. Çalışma planında Ders ekle ile dersi seçin. Satırdaki eksi ve artı soru hedefini beşer değiştirir. Sil o dersin hedefini kaldırır. Kaydet’e basın."]
  ]);
  guide("win","ders:9","ayar-win-yonet","Çocuk notlarını ve planlarını yönet",[
    [747,169,70,28,"Çocuk notlarını ve planlarını yönet","Bu çocuğun notunu açın."],
    [728,63,89,28,"Sınav çalışma planları","Çalışma planının günlük süresini düzenleyin."],
    [747,169,70,28,"Çocukların özel notları","Bu çocuğun notunu açın."]
  ]);
  guide("win","oturum:4","ornek-win-sonuc","Çözümleri gör",[
    [32,296,605,134,"Çözümleri gör","Windows’ta çözümleri sonuç karnesindeki Açıklamalar alanından okuyun."]
  ]);
  guide("win","esle:9","guncel-win-ag","Ekosistem (telefon bağlantısı)",[
    [1193,38,84,72,"Ekosistem (telefon bağlantısı)","Telefon bağlantısı için Ekosistem anahtarını açın. Eşleşmiş cihazlar listesini kontrol edin."]
  ]);
  guide("win","gonder:1","ornek-win-odev","Cihazlara işlem gönder",[
    [38,267,301,91,"Cihazlara işlem gönder","İşlem göndereceğiniz cihazı seçin. Örnekte Ders tableti seçiliyor. Sonra o cihazın desteklediği komutu kullanın."]
  ]);
  guide("win","gonder:1","ag-islem","Ağ işlemleri",[
    [139,226,325,35,"Ağ işlemleri","Ağ işlemleri altında Hedef cihaz listesini açın. Komutu göndermeden önce hedefi kontrol edin."]
  ]);
  source("islem-win-rapor-w-91","ekranlar/w-91.png",1920,1080,[451,527,744,438],"Son olaylar");
  guide("win","rapor:1","islem-win-rapor-w-91","Son olaylar",[
    [760,824,133,55,"Son olaylar","Son olaylar kartında Tümünü gör’e basın. Olayı saatine ve cihazına göre bulun."]
  ]);
  guide("win","rapor:2","ayar-win-gecmis","Tarama geçmişi",[
    [38,153,110,72,"Tarama geçmişi","Kaydedilen tüm başlıkları gösterin."]
  ]);
  guide("win","rapor:9","ayar-win-karne","Kapsül ay sayısı",[
    [1205,445,72,72,"Kapsül ay sayısı","En çok 12 ay seçebilirsiniz."]
  ]);
  source("islem-win-rapor-w-82","ekranlar/w-82.png",1920,1080,[0,305,654,619],"Öğrenme");
  guide("win","rapor:11","islem-win-rapor-w-82","Öğrenme",[
    [10,599,220,52,"Öğrenme","Sol menüde Öğrenme’yi seçin ve rapor dönemini belirleyin."]
  ]);
  source("islem-win-bildirim-w-98","ekranlar/w-98.png",1920,1080,[0,396,654,619],"Bildirimler");
  guide("win","bildirim:1","islem-win-bildirim-w-98","Bildirimler",[
    [10,703,220,52,"Bildirimler","Bildirimler’i seçin. Olayın saatini ve kuralı kontrol edin."]
  ]);
  guide("win","bildirim:2","w-114","Cihaz Sağlığı",[
    [1059,172,84,48,"Cihaz Sağlığı","Cihaz Sağlığı bölümünde Yenile’yi seçin. Son kontrol zamanına ve uyarılara bakın."]
  ]);
  guide("win","bildirim:3","ornek-win-bildirim","Çocuk geri bildirimleri",[
    [988,152,134,72,"Çocuk geri bildirimleri","İletinin altında yanıt kutusunu açın."]
  ]);
  guide("win","pin:1","guncel-win-degistir","PIN Değiştir",[
    [0,450,187,72,"PIN Değiştir","Ebeveynler’de ilgili satırdan PIN Değiştir’i seçin. Yeni PIN’i iki kez yazın. Son kutuya kendi PIN’inizi girip onaylayın."]
  ]);
  guide("win","pin:3","guncel-win-kod","Kodu güvenli bir yere kaydettim",[
    [277,504,392,72,"Kodu güvenli bir yere kaydettim","Güvenlik’te kodu oluşturduktan sonra Dosyaya kaydet’e basın. Dosyanın güvenli bir yerde olduğunu doğruladıktan sonra kaydettiğinizi onaylayın. Kod yalnızca bir kez gösterilir. Resimdeki kod örnektir."]
  ]);
  source("islem-win-pin-pin","ekranlar/islem-win-pin.png",720,650,[0,0,720,650],"PIN’i unuttum");
  guide("win","pin:6","islem-win-pin-pin","PIN’i unuttum",[
    [250,452,220,28,"PIN’i unuttum","Ebeveyn girişinde PIN’i unuttum’u seçin. Kurtarma kodunuzu hazırlayın."]
  ]);
  source("islem-win-koruma-safe","ekranlar/islem-win-safe.png",1314,363,[0,0,1314,363],"Güvenli Modu etkinleştir");
  guide("win","koruma:2","islem-win-koruma-safe","Güvenli Modu etkinleştir",[
    [38,207,321,72,"Güvenli Modu etkinleştir","Güvenli Modu etkinleştir’i seçin. Windows yönetici onayı gerektirir. Kurulum öncesinde kurtarma bilgilerinizi saklayın."]
  ]);
  guide("win","koruma:4","ayar-win-kaldir","Tüm yerel kullanıcı verilerini de sil",[
    [17,56,310,32,"Tüm yerel kullanıcı verilerini de sil","Verileri korumak istiyorsanız boş bırakın. İşaretlerseniz kayıtlarınız da silinir."]
  ]);
  guide("win","gorunum:1","guncel-win-diller","Dil",[
    [38,343,301,72,"Dil","Görünüm ayarlarında kullanacağınız dili seçin. Örnekte Türkçe gösteriliyor."],
    [1193,761,84,72,"Kalan süre sayacını ekranda göster","Ayarlar → Genel’de üstte dili, altında Açık veya Koyu görünümü seçin. Kalan süre sayacını ayrı anahtardan ayarlayın ve kaydedin."]
  ]);
  guide("win","gorunum:3,4","ayar-win-iyi","Kararma eşiği",[
    [1205,348,72,72,"Kararma eşiği","Kararmanın daha erken başlaması için Kararma eşiği satırında dakika değerinin sağındaki artıya basın.",[909,321,405,325]],
    [1205,547,72,72,"Hatırlatma aralığı","Hatırlatma aralığının sağındaki artı (+) düğmesiyle dakikayı artırın.",[909,321,405,325]]
  ]);
  guide("win","gorunum:5","ayar-win-erisim","Renkleri ayırt etme paleti",[
    [1193,501,84,72,"Renkleri ayırt etme paleti","Göstergelerin renklerini daha kolay ayırt etmek için açın.",[898,383,416,387]],
    [1193,591,84,72,"Klavye dolaşımı ve görünür odak","Tab ile seçili denetimin görünmesini sağlayın.",[898,383,416,387]]
  ]);
  guide("win","yedek:3","ayar-win-lisans","Lisans ve sürüm",[
    [188,175,257,72,"Lisans ve sürüm","Lisans ve sürüm bölümünde lisans durumunu okuyun. Satın alma görünmüyorsa Yeniden kontrol et’e dokunun."]
  ]);
  guide("win","destek:4","w-114","Hata raporu gönder",[
    [313,960,142,48,"Hata raporu gönder","Ne oldu? alanının hemen altındaki Raporu hazırla’ya basın. Paylaşmadan önce dosyanın içeriğini kontrol edin."]
  ]);
  source("islem-and-kurulum-role0","ekranlar/islem-and-role0.png",840,3740,[0,0,840,1000],"Bu telefon kimin?");
  guide("and","kurulum:2","islem-and-kurulum-role0","Bu telefon kimin?",[
    [56,342,414,76,"Bu telefon kimin?","Kuralları bu cihazda uygulayacaksanız Çocuğun telefonu’nu seçin. Ortak telefon ve ebeveyn telefonu farklı roller kullanır."],
    [56,454,506,76,"Kurulum · Ortak telefon","Telefonu sırayla kullanıyorsanız ortak telefon seçeneğini işaretleyin."],
    [56,566,478,76,"Kurulum · Ebeveyn telefonu","Yalnız yönetim için kullanacaksanız ebeveyn telefonunu seçin."],
    [563,884,229,82,"Rol seçimini tamamla","Seçimi kontrol edip sonraki adıma geçin."]
  ]);
  source("islem-and-kurulum-lang0","ekranlar/islem-and-lang0.png",840,3740,[0,0,840,980],"Dil seçin");
  guide("and","kurulum:9","islem-and-kurulum-lang0","Dil seçin",[
    [56,184,235,77,"Dil seçin","Kurulumun başında dilin yanındaki daireye dokunun. Örnekte Türkçe seçili. Devam et ile ilerleyin."]
  ]);
  source("islem-and-kurulum-perm0-73","ekranlar/islem-and-perm0.png",840,3740,[0,246,840,980],"İzin sihirbazı");
  guide("and","kurulum:9","islem-and-kurulum-perm0-73","İzin sihirbazı",[
    [80,694,260,80,"İzin sihirbazı","Verilmedi yazan iznin Ayarlara git düğmesine dokunun. Örnekte üstte gösterme izni açılıyor.",[42,496,756,326]]
  ]);
  source("islem-and-kurulum-perm0-74","ekranlar/islem-and-perm0.png",840,3740,[0,962,840,980],"Kamera izni");
  guide("and","kurulum:9","islem-and-kurulum-perm0-74","Kamera izni",[
    [80,1410,260,80,"Kamera izni","QR kodu okutmak için Kamera izni satırındaki Ayarlara git’i seçin.",[42,1170,756,368]]
  ]);
  source("islem-and-kurulum-perm0-75","ekranlar/islem-and-perm0.png",840,3740,[0,2743,840,980],"Üretici ayarını aç");
  guide("and","kurulum:9","islem-and-kurulum-perm0-75","Üretici ayarını aç",[
    [80,3194,328,80,"Üretici ayarını aç","Üreticiye özgü ayar gerekiyorsa bu düğme görünür. İzni verip AliKa’ya dönün."]
  ]);
  source("islem-and-kurulum-child0","ekranlar/islem-and-child0.png",840,3740,[0,0,840,980],"Çocuğunuz");
  guide("and","kurulum:11","islem-and-kurulum-child0","Çocuğunuz",[
    [48,270,744,140,"Çocuğunuz","Çocuğun adını bu alana yazın. Örnekte Deniz yazıyor."],
    [460,502,187,94,"Sınıfı","Çocuğun sınıfına dokunun. Örnekte 7. sınıf gösteriliyor."]
  ]);
  source("islem-and-kurulum-summary0","ekranlar/islem-and-summary0.png",840,3740,[0,115,840,991],"Çocuğun göreceği ekran");
  guide("and","kurulum:12","islem-and-kurulum-summary0","Çocuğun göreceği ekran",[
    [48,387,744,402,"Çocuğun göreceği ekran","Kurulum özetinde çocuğun adını ve kalan sürenin nasıl görüneceğini kontrol edin."],
    [45,815,706,128,"Sonraya bırakılanlar","Sonraya bırakılan adımları okuyun. Listede görünen cihaz bağlantısını daha sonra ana ekrandan tamamlayabilirsiniz."],
    [493,977,299,96,"Özetten kurulumu bitir","Önizlemeyi kontrol ettiğinizde kurulumu tamamlayın."],
    [64,999,83,50,"Özetten geri dön","Önizleme beklediğiniz gibi görünmüyorsa Geri’ye dokunun."]
  ]);
  guide("and","abonelik:1","ayar-and-plan","AliKa aile aboneliği",[
    [88,1098,648,80,"AliKa aile aboneliği","AliKa aile aboneliğinde süreyi seçin. İşaret aylık planı gösterir. Ücret ve yenileme koşullarını onaydan önce okuyun."]
  ]);
  source("islem-and-bugun-hizli","ekranlar/25_dis_dunya_gorevleri.png",1080,2400,[0,1520,1080,818],"Panel · Hızlı işlemler");
  guide("and","bugun:3","islem-and-bugun-hizli","Panel",[
    [116,2114,130,110,"Panel","Alt menüdeki Panel simgesine dokunun."]
  ]);
  guide("and","bugun:3","ayar-and-hiz","Hızlı işlemler",[
    [0,860,824,171,"Hızlı işlemler","Hızlı işlemler kartında istediğiniz kısayolu seçin. Örnekte Zaman Yönetimi açılıyor."]
  ]);
  guide("and","bugun:3","a-19","Yaklaşan program",[
    [110,551,417,60,"Yaklaşan program","Yaklaşan program bölümündeki ilgili satıra dokunun. Örnekte Günlük toplam süre gösteriliyor."]
  ]);
  source("islem-and-bugun-ayar-and-hiz-85","ekranlar/ayar-and-hiz.png",824,4500,[0,2940,824,507],"Panel · Hızlı işlemler");
  guide("and","bugun:3","islem-and-bugun-ayar-and-hiz-85","Cihazlarım",[
    [744,3140,80,43,"Cihazlarım","Cihazlarım satırının sağındaki Tümü’ne dokunun.",[0,3114,824,103]]
  ]);
  source("islem-and-bugun-ayar-and-ozet","ekranlar/ayar-and-ozet.png",824,2540,[0,15,824,980],"Bugünün özeti · Bonus süre");
  guide("and","bugun:9","islem-and-bugun-ayar-and-ozet","Bütçeye sayılan süre",[
    [441,147,300,116,"Bütçeye sayılan süre","Bu değer günlük bütçeden düşülen kullanımı gösterir."],
    [48,776,738,88,"Muaf uygulamalar (sayılmaz)","Bu satırda görünen süre bütçeden düşülmez."]
  ]);
  source("islem-and-bugun-gold0","ekranlar/islem-and-gold0.png",840,3740,[0,2080,840,869],"ALTIN ver");
  guide("and","bugun:9","islem-and-bugun-gold0","ALTIN ver",[
    [52,2808,736,82,"ALTIN ver","ALTIN özelliği açık olan test sürümünde miktarı yazın, notu kontrol edin ve ALTIN ver’e dokunun. Standart sürümde bu düğme gizli."],
    [52,2458,736,167,"Verilecek ALTIN","Bu alan yalnızca ALTIN etkinse görünür. Vermek istediğiniz miktarı yazın."]
  ]);
  guide("and","bugun:11","android-kurallar","Kurulum izni",[
    [32,353,760,123,"Kurulum izni","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."],
    [32,492,760,123,"İnternet filtresi","Kurallar sekmesinde değiştirmek istediğiniz satıra dokunun. Kural ayrıntıları açıldığında ilgili başlığı genişletin."]
  ]);
  guide("and","profil:4","guncel-and-cocuk","Çocuk profili",[
    [56,237,712,136,"Çocuk profili","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."],
    [56,871,712,136,"Ekran tarzı","Profil → Ayarlar → Çocuk profili’nde adı ve yaşı girin. Önerilen modu kullan seçimini kontrol edin. Yaş grubu ve ergen kilidi seçenekleri için alttaki alanları kullanın. Kaydet’e dokunun."]
  ]);
  source("islem-and-profil-rolepick0","ekranlar/islem-and-rolepick0.png",840,592,[0,0,840,592],"Telefonun sahibini değiştir");
  guide("and","profil:6","islem-and-profil-rolepick0","Telefonun sahibini değiştir",[
    [639,465,146,65,"Telefonun sahibini değiştir","Yeni rolü seçtikten sonra açıklamayı okuyun, ebeveyn PIN’ini girin ve Değiştir’e dokunun."],
    [48,284,744,116,"Rol değişikliği için PIN","Telefon rolü değişikliğini yetkilendirmek için mevcut ebeveyn PIN’ini girin."]
  ]);
  source("islem-and-cocuk-ayar-and-kilit","ekranlar/ayar-and-kilit.png",824,2540,[0,1032,824,975],"Mola zamanı");
  guide("and","cocuk:1","islem-and-cocuk-ayar-and-kilit","Mola zamanı",[
    [80,1328,664,171,"Mola zamanı","Kilit açıklamasını ve mola mesajını okuyun. Örnekte bu uygulamanın günlük süresi dolmuş."]
  ]);
  guide("and","cocuk:3","ayar-and-havuz","Havuzdan dakika kullan",[
    [120,1590,584,129,"Havuzdan dakika kullan","Örnekte 45 dakika var. Harcama hakkınız varsa düğmeye dokunarak 15 dakika kullanın."]
  ]);
  guide("and","cocuk:4","ayar-and-kapi","Sıradaki sorumluluğun",[
    [144,1664,227,80,"Sıradaki sorumluluğun","Sıradaki sorumluluğun altında bitirdiğiniz işi bulun ve o satırdaki Tamamladım’a dokunun.",[96,1346,399,422]]
  ]);
  guide("and","cocuk:5","ayar-and-yardim","Yardıma ihtiyacım var",[
    [64,579,696,288,"Yardıma ihtiyacım var","Aileme mesajım alanına yardım istediğiniz konuyu yazın. Yardıma ihtiyacım var bir mesaj örneğidir."],
    [64,891,696,112,"Yardım mesajını gönder","Alıcıyı kontrol edip Gönder’e dokunun. Bu işlem ekran kilidini kaldırmaz."]
  ]);
  guide("and","cocuk:6","ayar-and-izinpin","PIN ile 5 dk izin ver",[
    [80,1450,664,112,"PIN ile 5 dk izin ver","Ebeveyn PIN’ini yazdıktan sonra beş dakikalık izin için Onayla’ya dokunun."]
  ]);
  source("islem-and-cocuktan-ornek-and-kitap","ekranlar/islem-and-book0.png",840,3740,[0,0,840,992],"Kitap bitişini bildir");
  guide("and","cocuktan:1","islem-and-cocuktan-ornek-and-kitap","Kitap bitişini bildir",[
    [40,860,760,80,"Kitap bitişini bildir","Kitap görevinde soru varsa önce yanıtı yazın. Etkinleşen Bitirdim · ebeveyne gönder düğmesine dokunun ve onayı bekleyin."]
  ]);
  guide("and","cocuktan:2","ornek-and-disari","Ekran dışı görevi bildir",[
    [40,644,744,80,"Ekran dışı görevi bildir","Görevi ekran kullanmadan bitirdiysen buraya dokun. İki kat ödülü ebeveynin onaylar."]
  ]);
  source("islem-and-cocuktan-home0-101","ekranlar/islem-and-home0.png",840,3740,[0,1038,840,980],"Eğitim ödevi");
  guide("and","cocuktan:3","islem-and-cocuktan-home0-101","Eğitim ödevi",[
    [88,1485,664,82,"Eğitim ödevi","Eğitim ödevi kartındaki Göreve başla’ya dokunun. Bu örnekte ödev 10 soru içeriyor."]
  ]);
  source("islem-and-cocuktan-home0-102","ekranlar/islem-and-home0.png",840,3740,[0,1038,840,980],"Göreve başla");
  guide("and","cocuktan:3","islem-and-cocuktan-home0-102","Göreve başla",[
    [88,1485,664,82,"Göreve başla","Başlığın Eğitim ödevi olduğunu kontrol edin. Göreve başla ile içeriği açın."]
  ]);
  guide("and","cocuktan:4","ornek-and-soz","Aile anlaşmamız",[
    [32,939,760,96,"Aile anlaşmamız","Maddelere katılıyorsan onayla."]
  ]);
  source("islem-and-cocuktan-room0-104","ekranlar/islem-and-room0.png",840,3740,[0,0,840,980],"Odam");
  guide("and","cocuktan:5","islem-and-cocuktan-room0-104","Odam",[
    [32,152,384,96,"Odam","Odam içinde Avatarım sekmesine dokunun. Görünen seçenekler çocuğun yaş grubuna bağlıdır."]
  ]);
  source("islem-and-cocuktan-room0-105","ekranlar/islem-and-room0.png",840,3740,[0,538,840,980],"Karakter");
  guide("and","cocuktan:7","islem-and-cocuktan-room0-105","Karakter",[
    [116,932,192,192,"Karakter","Karakter altında bir kutucuğa dokunun. Kilitli öğeler doğrudan takılamaz.",[12,849,531,333]]
  ]);
  source("islem-and-cocuktan-room0-106","ekranlar/islem-and-room0.png",840,3740,[0,1868,840,980],"Şapka");
  guide("and","cocuktan:7","islem-and-cocuktan-room0-106","Şapka",[
    [116,2262,192,192,"Şapka","Şapka satırındaki kutucuğu seçin. İlk kutu varsayılan seçimi geri getirir.",[12,2179,531,333]]
  ]);
  source("islem-and-cocuktan-room0-107","ekranlar/islem-and-room0.png",840,3740,[0,2445,840,980],"Aksesuar");
  guide("and","cocuktan:7","islem-and-cocuktan-room0-107","Aksesuar",[
    [116,2839,192,192,"Aksesuar","Aksesuar satırında sahip olduğunuz bir öğeye dokunun. İşaret ilk kutuyu gösterir.",[12,2756,531,333]]
  ]);
  source("islem-and-cocuktan-room0-108","ekranlar/islem-and-room0.png",840,3740,[0,2760,840,980],"Arka plan");
  guide("and","cocuktan:7","islem-and-cocuktan-room0-108","Arka plan",[
    [116,3416,192,192,"Arka plan","Arka plan altındaki kutucuklardan birini seçin. İlk kutu varsayılan görünümü seçer.",[12,3333,531,333]]
  ]);
  source("islem-and-calisma-lesson0","ekranlar/islem-and-lesson0.png",840,3740,[0,0,840,980],"Bu konuyu yeniden öğren");
  guide("and","calisma:2","islem-and-calisma-lesson0","Bu konuyu yeniden öğren",[
    [60,133,720,96,"Bu konuyu yeniden öğren","Bu konuyu yeniden öğren kartında Konu anlatımını aç’a dokunun. İçeriğin bir adı varsa başlık olarak o ad görünür."]
  ]);
  source("islem-and-calisma-solved0","ekranlar/islem-and-solved0.png",840,3740,[0,0,840,980],"Yeni soru iste");
  guide("and","calisma:8","islem-and-calisma-solved0","Yeni soru iste",[
    [28,117,784,96,"Yeni soru iste","Bütün soruları tamamladığınızda Yeni soru iste’ye dokunup istek durumunu kontrol edin."]
  ]);
  source("islem-and-calisma-grade0","ekranlar/islem-and-grade0.png",840,3740,[0,0,840,980],"Sınıfı belirsiz");
  guide("and","calisma:11","islem-and-calisma-grade0","Sınıfı belirsiz",[
    [34,42,235,65,"Sınıfı belirsiz","Birden fazla sınıf varsa sınıf bilgisi bulunmayan konular için bu etiketi seçin."]
  ]);
  source("islem-and-gunluk-limit","ekranlar/10c_gunluk_limit.png",1080,2400,[0,250,1080,1050],"Günlük toplam süre");
  guide("and","gunluk:4","islem-and-gunluk-limit","Günlük toplam süre",[
    [76,747,924,236,"Günlük toplam süre","Günlük toplam süre kartına istediğiniz dakikayı yazın. Bu alana 0 yazarsanız süre sınırı kalkar."]
  ]);
  guide("and","takvim:1","profil-sure","Profil takvimi",[
    [680,338,104,64,"Profil takvimi","Profil takvimi satırında Ayrıntıyı aç’a dokunun. Ardından bu anahtarı açın.",[38,310,765,123]]
  ]);
  source("islem-and-takvim-guest0","ekranlar/islem-and-guest0.png",840,3740,[0,434,840,980],"Misafir modunu bitir");
  guide("and","takvim:3","islem-and-takvim-guest0","Misafir modunu bitir",[
    [52,884,736,82,"Misafir modunu bitir","Etkin misafir oturumunu süre dolmadan sonlandırmak için Misafir modunu bitir’e dokunun."]
  ]);
  guide("and","havuz:1","android-havuz","Süre Havuzu",[
    [689,293,118,78,"Süre Havuzu","Kullanılmayan süreyi biriktirmek için bu anahtarı açın.",[7,269,814,116]]
  ]);
  source("islem-and-oyun-limits0","ekranlar/islem-and-limits0.png",840,3740,[0,2751,840,980],"Süreyi değiştir");
  guide("and","oyun:3","islem-and-oyun-limits0","Süreyi değiştir",[
    [52,3200,736,80,"Süreyi değiştir","Süre sınırı bulunan uygulamanın satırında Süreyi değiştir’i seçin ve yeni dakikayı girin."]
  ]);
  guide("and","oyun:4","android-uygulama","Engelli uygulamalar",[
    [21,1025,782,86,"Engelli uygulamalar","Engellemek istediğiniz uygulamayı listeden seçin."]
  ]);
  source("islem-and-web-android-web","ekranlar/islem-and-engelli-site.png",840,3740,[0,2140,840,980],"Engelli siteler");
  guide("and","web:1","islem-and-web-android-web","Engelli siteler",[
    [52,2988,736,80,"Engelli siteler","Engellemek istediğiniz alan adını girin. Siteyi engelle’ye dokunun. Kuralın uygulanması için web filtresinin açık olduğundan emin olun."]
  ]);
  source("islem-and-web-web0","ekranlar/islem-and-web0.png",840,768,[0,0,840,768],"Web filtresi VPN’i");
  guide("and","web:5","islem-and-web-web0","Web filtresi VPN’i",[
    [532,642,252,64,"Web filtresi VPN’i","Bilgilendirmeyi okuyun. Filtreyi etkinleştirmek istiyorsanız Kabul ediyorum’u seçin ve Android VPN iznini inceleyin."]
  ]);
  source("islem-and-paylasim-a-100","ekranlar/a-100.png?v=20261216k",824,2264,[0,851,824,942],"Soru ödülleri dahil günlük tavan");
  guide("and","paylasim:3","islem-and-paylasim-a-100","Soru ödülleri dahil günlük tavan",[
    [56,1208,712,162,"Soru ödülleri dahil günlük tavan","Soru ödülleri dahil günlük tavan alanına toplam dakika sınırını yazın. Sonra Kaydet’e dokunun."]
  ]);
  source("islem-and-paylasim-home0-123","ekranlar/islem-and-home0.png",840,3740,[0,1726,840,980],"Ebeveyn olarak kullan");
  guide("and","paylasim:5","islem-and-paylasim-home0-123","Ebeveyn olarak kullan",[
    [32,2166,776,96,"Ebeveyn olarak kullan","Ortak telefonda ebeveyn oturumuna geçmek için Ebeveyn olarak kullan’a dokunun ve PIN ile doğrulayın."]
  ]);
  source("islem-and-odul-android-kazanc","ekranlar/android-kazanc.png?v=20261216j",824,1540,[0,0,824,972],"1 dakika için gereken doğru sayısı");
  guide("and","odul:1","islem-and-odul-android-kazanc","1 dakika için gereken doğru sayısı",[
    [56,211,712,166,"1 dakika için gereken doğru sayısı","Bir dakika için gereken doğru sayısını yazın."]
  ]);
  guide("and","odul:7","android-matematik","Otomatik matematik soruları",[
    [664,112,104,64,"Otomatik matematik soruları","Profil → Sorular’da Otomatik üret’i açın. Kolay, Orta ve Zor seçeneklerinden istediğinize dokunun.",[25,28,774,283]],
    [215,232,129,64,"Matematik zorluğu","Örnek Orta seçeneğini gösteriyor. Otomatik üretim açıksa uygun zorluk düzeyine dokunun."]
  ]);
  source("islem-and-odul-recent0","ekranlar/islem-and-recent0.png",840,3740,[0,2784,840,922],"Son sonuçlar");
  guide("and","odul:9","islem-and-odul-recent0","Son sonuçlar",[
    [46,3358,333,92,"Son sonuçlar","Ödev bittiğinde Son sonuçlar altında doğru sayısını ve başarı oranını okuyun. Örnekte 10 sorunun 8’i doğru."]
  ]);
  source("islem-and-banka-question0","ekranlar/islem-and-question0.png",840,1684,[0,471,840,980],"Doğru şık");
  guide("and","banka:6","islem-and-banka-question0","Doğru şık",[
    [611,778,174,64,"Doğru şık","Doğru cevabın hizasındaki Doğru yap’a dokunun. Örnekte ikinci şık seçilebilir. Seçtiğiniz satırda Doğru yazdığını kontrol edin.",[30,574,780,773]],
    [638,621,152,72,"İşaretli doğru cevap","Onay işareti ve Doğru yazısı, geçerli cevabı gösterir. Değiştirmek için başka bir satırda Doğru yap’a dokunun.",[30,574,780,773]],
    [611,930,174,64,"Doğru yap · üçüncü şık","Üçüncü cevabı doğru olarak işaretler.",[30,574,780,773]],
    [611,1082,174,64,"Doğru yap · dördüncü şık","Dördüncü cevabı doğru olarak işaretler.",[30,574,780,773]],
    [611,1234,174,64,"Doğru yap · beşinci şık","Beşinci cevabı doğru olarak işaretler.",[30,574,780,773]]
  ]);
  source("islem-and-banka-preview0","ekranlar/islem-and-preview0.png",840,571,[0,0,840,571],"İçe aktarma önizlemesi");
  guide("and","banka:11","islem-and-banka-preview0","İçe aktarma önizlemesi",[
    [27,29,528,99,"İçe aktarma önizlemesi","İçe aktarma önizlemesinde kaç kaydın ekleneceğini kontrol edin. İçerik yanlışsa Vazgeç’i seçin."],
    [347,445,437,64,"Onayla ve Kütüphane’ye ekle","İçerik doğruysa bu düğmeyle kütüphaneye ekleyin."],
    [185,445,133,64,"Önizlemeden vazgeç","Dosya yanlışsa içe aktarmadan kapatın."]
  ]);
  source("islem-and-aktar-gpt0","ekranlar/islem-and-gpt0.png",840,1513,[0,533,840,980],"Güvenli istemi hazırla");
  guide("and","aktar:5","islem-and-aktar-gpt0","Güvenli istemi hazırla",[
    [36,1164,768,82,"Güvenli istemi hazırla","Ders, sınıf, konu ve soru sayısını seçip güvenli istemi hazırlayın."]
  ]);
  source("islem-and-aktar-gptend0","ekranlar/islem-and-gptend0.png",840,1640,[0,660,840,980],"Kopyala ve ChatGPT’yi aç");
  guide("and","aktar:5","islem-and-aktar-gptend0","Kopyala ve ChatGPT’yi aç",[
    [213,1302,390,64,"Kopyala ve ChatGPT’yi aç","Önizlemeyi okuyup istemi kopyalamak ve ChatGPT’yi açmak için buraya dokunun. İstemi kendiniz yapıştırın."],
    [36,1404,768,80,"ChatGPT soru bankası ZIP’ini yükle","ChatGPT’den indirdiğiniz ZIP dosyasını bu düğmeyle seçin. Önizlemeyi kontrol edin."]
  ]);
  source("islem-and-aktar-aiend0","ekranlar/islem-and-aiend0.png",840,1640,[0,660,840,980],"TXT kaydet");
  guide("and","aktar:6,8","islem-and-aktar-aiend0","TXT kaydet",[
    [211,965,195,64,"TXT kaydet","Hazırlanan istemin altındaki TXT kaydet’i seçin. Dosyanın kaydedileceği klasörü belirleyin."],
    [36,1292,768,80,"Panodaki yanıtı içe aktar","Yanıtın tamamını kopyaladıktan sonra bu düğmeye dokunun ve önizlemeyi inceleyin."],
    [36,1292,768,80,"Gemini yanıtını içe aktar","Gemini yanıtını kopyaladıysanız Panodaki yanıtı içe aktar’a dokunun. Dosya aldıysanız alttaki dosya seçiciyi kullanın."],
    [36,1404,768,80,"Yanıt dosyası seç","Kaydettiğiniz yanıt dosyasını seçin. İşlemden önce önizlemeyi inceleyin."]
  ]);
  source("islem-and-aktar-csvready0","ekranlar/islem-and-csvready0.png",840,1640,[0,660,840,980],"İndirilen CSV’yi seç ve doğrula");
  guide("and","aktar:6","islem-and-aktar-csvready0","İndirilen CSV’yi seç ve doğrula",[
    [36,1125,768,80,"İndirilen CSV’yi seç ve doğrula","Bu oturum için üretilen CSV dosyasını seçip doğrulayın. Yüklemeden önce bulunan soruları kontrol edin."]
  ]);
  source("islem-and-aktar-gemini0","ekranlar/islem-and-gemini0.png",840,1640,[0,59,840,980],"Hedef yapay zekâ");
  guide("and","aktar:8","islem-and-aktar-gemini0","Hedef yapay zekâ",[
    [36,586,768,80,"Hedef yapay zekâ","Hedef yapay zekâ alanına dokunun ve kullanacağınız aracı seçin. Örnekte Gemini seçili."],
    [36,439,768,80,"İçerik dili","İçeriğin hazırlanacağı dili seçin. Bu seçim telefonun arayüz dilini değiştirmez."]
  ]);
  source("islem-and-kutuphane-note0","ekranlar/islem-and-note0.png?v=20261217c",840,1220,[0,0,840,1220],"Kaydet ve kullanıma hazırla");
  guide("and","kutuphane:3","islem-and-kutuphane-note0","Kaydet ve kullanıma hazırla",[
    [311,1084,481,80,"Kaydet ve kullanıma hazırla","Ders, konu, başlık ve anlatım metnini doldurun. Kaydet ve kullanıma hazırla düğmesi etkinleştiğinde içeriği kontrol edip kaydedin."]
  ]);
  source("islem-and-kutuphane-remove0","ekranlar/islem-and-remove0.png",840,948,[0,0,840,948],"Etkileri göster");
  guide("and","kutuphane:4","islem-and-kutuphane-remove0","Etkileri göster",[
    [498,812,294,80,"Etkileri göster","Seçili dersin hangi içeriklerinin kaldırılacağını görmek için önce etkileri inceleyin."]
  ]);
  source("islem-and-kutuphane-impact0","ekranlar/islem-and-impact0.png",840,1060,[0,80,840,980],"Onayla ve kaldır");
  guide("and","kutuphane:4","islem-and-kutuphane-impact0","Onayla ve kaldır",[
    [468,924,324,80,"Onayla ve kaldır","Kaldırılacak içeriklerin sayısını ve kapsamını okuyun. Yalnız silmek istediğinizden eminseniz onaylayın."]
  ]);
  source("islem-and-kutuphane-scope0","ekranlar/islem-and-scope0.png",840,3740,[0,148,840,980],"Bugünkü programdaki konuları işlendi say");
  guide("and","kutuphane:5","islem-and-kutuphane-scope0","Bugünkü programdaki konuları işlendi say",[
    [50,594,740,84,"Bugünkü programdaki konuları işlendi say","Bugünkü ders programında konu varsa bu düğmeyle konuları işlendi olarak işaretleyin."]
  ]);
  source("islem-and-kutuphane-archive0","ekranlar/islem-and-archive0.png?v=20261217c",840,3740,[0,90,840,983],"Sınıflandırmayı düzenle");
  guide("and","kutuphane:10","islem-and-kutuphane-archive0","Sınıflandırmayı düzenle",[
    [71,215,361,64,"Sınıflandırmayı düzenle","Arşivde kaydı bulun ve Sınıflandırmayı düzenle’ye dokunun."],
    [236,884,368,64,"Gelişmiş bilgileri göster","Aynı kaydın ek bilgilerini görmek için Gelişmiş bilgileri göster’e dokunun."]
  ]);
  source("islem-and-kutuphane-tools0","ekranlar/islem-and-tools0.png",840,3740,[0,0,840,980],"Klasörleri yeniden oluştur");
  guide("and","kutuphane:10","islem-and-kutuphane-tools0","Klasörleri yeniden oluştur",[
    [76,344,688,82,"Klasörleri yeniden oluştur","Kayıtların klasör yapısını tekrar oluşturmak için bu düğmeyi kullanın."]
  ]);
  source("islem-and-gorev-tasks0","ekranlar/islem-and-tasks0.png?v=20261217c",840,3740,[0,0,840,1278],"Mini quiz sorusu");
  guide("and","gorev:1,10","islem-and-gorev-tasks0","Mini quiz sorusu",[
    [52,801,736,140,"Mini quiz sorusu","Kitap bitirme görevini seçince açılan alana kontrol sorunuzu yazın."],
    [428,946,360,167,"Altın miktarı","ALTIN etkinse dakika alanının yanına ödül miktarını yazın. Standart Android sürümünde bu alan gizli."],
    [52,1137,736,80,"Kitap görevini çocuğa ata","Görev adını, soruyu ve ödülü kontrol edin. Çocuğa ata’ya dokunun. ALTIN alanı yalnız bu özelliğin etkin olduğu sürümlerde görünür."]
  ]);
  source("islem-and-gorev-gate2","ekranlar/islem-and-gate2.png",840,3740,[0,1490,840,980],"Önce sorumlulukları tamamla");
  guide("and","gorev:4","islem-and-gorev-gate2","Önce sorumlulukları tamamla",[
    [678,1829,116,76,"Önce sorumlulukları tamamla","Ödev ve görev kapısındaki ana anahtarı açın. Alt seçenekler etkinleşir.",[37,1781,776,406]],
    [678,1938,116,76,"Ödevleri beklet","Ödevlerin serbest süreyi bekletmesi için bu anahtarı açın.",[37,1781,776,406]],
    [678,2055,116,76,"Dış dünya görevlerini beklet","Ekran dışı görevler için aynı kuralı ayrı seçebilirsiniz.",[37,1781,776,406]]
  ]);
  guide("and","sinav:3","android-sinav","Programlanmış sınavlar",[
    [21,925,782,142,"Programlanmış sınavlar","Programlanmış sınavlar bölümünde tarih ve saati girin. Süre ve soru sayısını kontrol edip sınavı ekleyin."]
  ]);
  source("islem-and-sinav-ornek-and-lgs","ekranlar/ornek-and-lgs.png",824,2300,[0,218,824,1205],"Bugünkü kapsamla önizleme");
  guide("and","sinav:4","islem-and-sinav-ornek-and-lgs","Kapsam",[
    [24,472,279,64,"Kapsam","İşlenen konulara göre soru dağılımını kontrol edin."],
    [211,705,142,64,"Oturumlar arası ara","İki oturum arasında istediğiniz arayı seçin. Örnekte 15 dakika gösteriliyor."],
    [19,905,493,84,"Bugünkü kapsamla önizleme","Bugünkü kapsamla önizleme alanında işlenen soru sayısını toplamla karşılaştırın. Örnekte 40 sorunun 12’si kapsamda."]
  ]);
  source("islem-and-oturum-startexam0","ekranlar/islem-and-startexam0.png",840,3740,[0,1301,840,980],"Sınava başla");
  guide("and","oturum:2","islem-and-oturum-startexam0","Sınava başla",[
    [88,1748,664,82,"Sınava başla","Hazır sınav kartında Sınava başla’ya dokunun."]
  ]);
  source("islem-and-oturum-confirm0","ekranlar/islem-and-confirm0.png",840,3740,[0,653,840,980],"Sorulara dön");
  guide("and","oturum:3","islem-and-oturum-confirm0","Sorulara dön",[
    [28,1096,276,96,"Sorulara dön","Boş soru uyarısında Sorulara dön ile oturumu kapatmadan gözden geçirin."],
    [654,1096,158,96,"Boş sorularla bitir","Boş kalan soruları gözden geçirdiyseniz oturumu bitirmeyi onaylayın."]
  ]);
  source("islem-and-oturum-last0","ekranlar/islem-and-last0.png",840,3740,[0,588,840,980],"Oturumu bitir");
  guide("and","oturum:3","islem-and-oturum-last0","Oturumu bitir",[
    [524,1031,288,96,"Oturumu bitir","Son soruda Oturumu bitir’e dokunun. Boş soru varsa onay ekranı açılır."]
  ]);
  source("islem-and-oturum-results0","ekranlar/islem-and-results0.png",840,3740,[0,62,840,980],"Çözümleri gör");
  guide("and","oturum:4","islem-and-oturum-results0","Çözümleri gör",[
    [522,502,290,96,"Çözümleri gör","Deneme sonucunda Çözümleri gör ile cevapları ve açıklamaları açın."]
  ]);
  guide("and","oturum:4","sonuc","Sonuç karnesi",[
    [34,136,592,221,"Sonuç karnesi","Sonuç karnesinde doğru, yanlış ve boş sayılarını karşılaştırın."]
  ]);
  source("islem-and-esle-pair0","ekranlar/islem-and-pair0.png",840,3740,[0,0,840,980],"Kamera İzni Ver");
  guide("and","esle:7","islem-and-esle-pair0","Kamera İzni Ver",[
    [28,164,314,80,"Kamera İzni Ver","Kamera İzni Ver’e dokunun ve Android izin penceresinde seçiminizi yapın."]
  ]);
  source("islem-and-gonder-home0-163","ekranlar/islem-and-home0.png",840,3740,[0,1389,840,980],"Aile cihazları ve ağ işlemleri");
  guide("and","gonder:1","islem-and-gonder-home0-163","Aile cihazları ve ağ işlemleri",[
    [32,1830,776,96,"Aile cihazları ve ağ işlemleri","Aile cihazları ve ağ işlemleri’ni açıp doğru cihazı seçin."]
  ]);
  source("islem-and-gonder-ev-118","ekranlar/islem-and-share0.png",840,3740,[0,0,840,1120],"Süre aktar");
  guide("and","gonder:2","islem-and-gonder-ev-118","Süre aktar",[
    [32,872,776,80,"Süre aktar","Çocuk veya ortak cihazda, süre alabilen eşleşmiş bir cihaz seçin. Süre paylaş / aktar’a dokunun. Alıcı çevrim dışıysa aktarımı tamamlamak için bağlantıyı kontrol edin."]
  ]);
  guide("and","gonder:7","ev-158","Ödev ve görev kapısını yönet",[
    [1312,474,175,40,"Ödev ve görev kapısını yönet","Ana seçeneği etkinleştirin."]
  ]);
  source("islem-and-mesaj-inbox0","ekranlar/islem-and-inbox0.png",840,3740,[0,0,840,980],"Aile mesajları");
  guide("and","mesaj:9","islem-and-mesaj-inbox0","Aile mesajları",[
    [29,142,775,147,"Aile mesajları","Aile mesajları’nda muhatabın adına dokunarak konuşmayı açın. Örnekte Ders tableti seçiliyor."]
  ]);
  guide("and","tv:4","tv-pin","TV ebeveyn PIN’i",[
    [32,3053,776,136,"TV ebeveyn PIN’i","TV için 4–8 rakamlı bir ebeveyn PIN’i girin."]
  ]);
  source("islem-and-tv-family0","ekranlar/islem-and-family0.png",840,3740,[0,1330,840,980],"TV ayarlarını yeniden oku");
  guide("and","tv:5","islem-and-tv-family0","TV ayarlarını yeniden oku",[
    [28,1778,784,80,"TV ayarlarını yeniden oku","TV ayarları okunamadığında bağlantıyı kontrol edin ve bu düğmeyle yeniden okuyun."]
  ]);
  guide("and","tvayar:2,3","tv-kur","Süre bitiş ekranı",[
    [1016,1102,362,80,"Süre bitiş ekranı","Süre bitiş ekranı kartında Ayarı aç’ı seçin. İzni verip TV’ye dönün.",[963,870,468,357]],
    [1490,1077,362,113,"Dakik zaman kilidi","Dakik zaman kilidi için TV’nin zamanlama iznini kontrol edin.",[1437,870,466,357]],
    [68,1078,362,112,"Uydu TV dışını engelle","Uydu TV dışını engelle kartında Gerçek TV kilidini etkinleştir’i seçin. Etkinleştirmeden önce kurtarma yöntemini kontrol edin.",[14,870,468,357]]
  ]);
  source("islem-and-tvayar-guncel-and-tvsaat","ekranlar/guncel-and-tvsaat.png",1920,660,[0,69,690,591],"Yeni ebeveyn telefonu eşleştir");
  guide("and","tvayar:4","islem-and-tvayar-guncel-and-tvsaat","Yeni ebeveyn telefonu eşleştir",[
    [54,588,594,40,"Yeni ebeveyn telefonu eşleştir","TV’de ebeveyn kurtarmayı doğruladıktan sonra sol alttaki Yeni ebeveyn telefonu eşleştir’i seçin."]
  ]);
  source("islem-and-kumanda-family0","ekranlar/islem-and-family0.png",840,3740,[0,0,840,980],"Aile yarışmasına katıl");
  guide("and","kumanda:1","islem-and-kumanda-family0","Aile yarışmasına katıl",[
    [52,372,736,80,"Aile yarışmasına katıl","Aynı ağda desteklenen bir oyun bulunduğunda doğru TV’nin altındaki katılma düğmesini kullanın."]
  ]);
  source("islem-and-kumanda-station0","ekranlar/islem-and-station0.png",840,3740,[0,0,840,980],"Uzay İstasyonu");
  guide("and","kumanda:4","islem-and-kumanda-station0","Uzay İstasyonu",[
    [45,360,126,75,"Uzay İstasyonu","Uzay İstasyonu kartında Oyna’yı seçin. Telefonlardan bu oyuna katılın.",[20,215,510,245]]
  ]);
  guide("and","aile:3","android-lig","Senin hedefin",[
    [260,498,132,94,"Senin hedefin","Senin hedefin bölümünden günlük hedef süresini seçin. Örnekte 60 dakika gösteriliyor."]
  ]);
  source("islem-and-aile-invite0","ekranlar/islem-and-invite0.png",840,3740,[0,528,840,980],"Bağlantıyı paylaş");
  guide("and","aile:4","islem-and-aile-invite0","Bağlantıyı paylaş",[
    [32,969,776,96,"Bağlantıyı paylaş","AliKa’nın site bağlantısını paylaşmak için bu düğmeyi seçin. Açılan paylaşım menüsünde alıcıyı kontrol edin."]
  ]);
  guide("and","aile:5","android-anlasma","Birlikte gözden geçirme",[
    [219,708,118,98,"Birlikte gözden geçirme","Anlaşmayı ne zaman birlikte inceleyeceğinizi seçin. Örnekte bir ay gösteriliyor."]
  ]);
  source("islem-and-rapor-ayar-and-hafta","ekranlar/ayar-and-hafta.png",824,2540,[0,0,824,720],"Paylaşım gizliliği");
  guide("and","rapor:3","islem-and-rapor-ayar-and-hafta","Son 7 Gün Ekran Süresi",[
    [32,46,776,150,"Son 7 Gün Ekran Süresi","Son yedi günün ekran süresini bu karttan izleyin. Henüz kullanım kaydedilmediyse örnekteki uyarı görünür."]
  ]);
  guide("and","rapor:4","karne","Web ve Video Geçmişi",[
    [367,399,348,135,"Web ve Video Geçmişi","Geçmişe bakmak için orta sekmeye dokunun."]
  ]);
  source("islem-and-rapor-history0","ekranlar/islem-and-history0.png?v=20261217c",840,3740,[0,0,840,980],"Yalnız video");
  guide("and","rapor:4","islem-and-rapor-history0","Yalnız video",[
    [210,236,144,64,"Yalnız video","Yalnız video kayıtlarını görmek için Video’ya dokunun. Tümü ile bütün kayıtlara dönün."],
    [249,479,204,80,"Geçmişi temizle","Geçmiş kaydı varken Temizle düğmesi etkinleşir. Silmek istediğinizden eminseniz dokunun ve onay penceresini okuyun."]
  ]);
  guide("and","rapor:11","ayar-and-hiz","Öğrenme",[
    [0,1234,824,155,"Öğrenme","Soru çözme durumunu ve çalışma önerilerini açın."]
  ]);
  source("islem-and-rapor-learning0","ekranlar/islem-and-learning0.png",840,3740,[0,1145,840,980],"Çalışma önceliği");
  guide("and","rapor:11","islem-and-rapor-learning0","Çalışma önceliği",[
    [25,1600,790,212,"Çalışma önceliği","Çalışma önceliği bir öneri alanıdır. Yeterli cevap oluştuğunda çalışılacak konuyu burada okuyabilirsiniz."]
  ]);
  source("islem-and-bildirim-events0","ekranlar/islem-and-events0.png",840,3740,[0,0,840,980],"Teknik ayrıntılar");
  guide("and","bildirim:1","islem-and-bildirim-events0","Teknik ayrıntılar",[
    [58,278,223,64,"Teknik ayrıntılar","Olaylar’da ilgili saati bulun. Kaydın altındaki Teknik ayrıntı’ya dokunun."]
  ]);
  source("islem-and-bildirim-feedback0","ekranlar/islem-and-feedback0.png",840,3740,[0,1099,840,980],"Çocuktan geri bildirim");
  guide("and","bildirim:4","islem-and-bildirim-feedback0","Çocuktan geri bildirim",[
    [28,1536,784,132,"Çocuktan geri bildirim","Eski mesajlar bölümünde gelen iletiyi okuyun. Yanıt için Aile cihazları’nda aynı alıcının konuşmasını açın."]
  ]);
  source("islem-and-pin-android-pin","ekranlar/islem-and-pin0.png",840,3740,[0,249,840,630],"Ebeveyn PIN’i");
  guide("and","pin:2","islem-and-pin-android-pin","Ebeveyn PIN’i",[
    [52,350,736,131,"Ebeveyn PIN’i","Yeni ebeveyn PIN’ini ilk alana yazın. İkinci alana aynı PIN’i girin."],
    [52,665,736,80,"PIN güncelle","İki alandaki PIN aynı olduğunda Kaydet etkinleşir. Dokunduktan sonra paneli yeniden açıp yeni PIN’i doğrulayın."]
  ]);
  source("islem-and-pin-recovery0","ekranlar/islem-and-recovery0.png",840,3740,[0,0,840,980],"Kurtarma kodu oluştur");
  guide("and","pin:4","islem-and-pin-recovery0","Kurtarma kodu oluştur",[
    [48,322,412,96,"Kurtarma kodu oluştur","Kurtarma kodu oluştur’a dokunun ve kodu çocuğun erişemeyeceği bir yerde saklayın."]
  ]);
  source("islem-and-pin-recoverysave0","ekranlar/islem-and-recoverysave0.png",840,3740,[0,68,840,980],"Dosyaya kaydet");
  guide("and","pin:4","islem-and-pin-recoverysave0","Dosyaya kaydet",[
    [48,454,316,96,"Dosyaya kaydet","Kendi kodunuzu güvenli bir dosyaya kaydedin. Ekrandaki kod yalnızca test örneğidir."],
    [66,592,56,52,"Kurtarma kodunu kaydettiğini doğrula","Kodu güvenli bir yere kaydettikten sonra kutuyu işaretleyin.",[42,550,648,130]]
  ]);
  source("islem-and-pin-retry0","ekranlar/islem-and-retry0.png?v=20261217c",840,764,[0,0,840,764],"Kurtarma koduyla yeni PIN");
  guide("and","pin:5","islem-and-pin-retry0","Kurtarma koduyla yeni PIN",[
    [515,628,277,80,"Kurtarma koduyla yeni PIN","Kendi kurtarma kodunuzu ve yeni PIN’inizi girin. PIN’i tekrarladıktan sonra PIN’i değiştir’e dokunun. Sıfırlardan oluşan kod yalnızca örnektir."],
    [48,141,744,136,"Kurtarma kodunu gir","Sakladığınız kurtarma kodunu bu alana girin. Görseldeki sıfırlar test verisidir."],
    [48,289,744,136,"Kurtarmada yeni PIN","Kullanacağınız yeni PIN’i yazın."],
    [48,437,744,136,"Kurtarmada PIN tekrarı","Aynı PIN’i tekrar yazın."]
  ]);
  source("islem-and-koruma-perm0-192","ekranlar/islem-and-perm0.png",840,3740,[0,2743,840,980],"Arka planda ekran açma");
  guide("and","koruma:6","islem-and-koruma-perm0-192","Arka planda ekran açma",[
    [78,3192,332,84,"Arka planda ekran açma","Arka planda ekran açma izni gereken modellerde Üretici ayarını aç’a dokunun."]
  ]);
  source("islem-and-koruma-gate4","ekranlar/islem-and-gate4.png",840,3740,[0,1964,840,980],"Koruma sağlığı");
  guide("and","koruma:7","islem-and-koruma-gate4","Koruma sağlığı",[
    [29,2412,782,146,"Koruma sağlığı","Koruma sağlığındaki durumu okuyun. Kesinti varsa aşağıdaki pil ve başlatma ayarlarını inceleyin."]
  ]);
  guide("and","koruma:13","android-koruma","Kaldırma koruması",[
    [21,316,782,86,"Kaldırma koruması","Android’in cihaz yöneticisi açıklamasını inceleyip onaylayın."]
  ]);
  guide("and","koruma:15","ayar-and-kalici","Otomatik başlatmayı aç",[
    [609,564,159,80,"Otomatik başlatmayı aç","Üreticinin başlangıç ayarına gidin ve AliKa’ya izin verin.",[38,417,752,245]],
    [628,237,140,80,"Korumayı kalıcı yap","Korumayı kalıcı yap bölümündeki eksik izinleri tamamlayın. İşaret pil optimizasyonu için Düzelt’i gösteriyor.",[38,196,752,210]],
    [80,1046,48,48,"Son uygulamalarda kilitle","Son uygulamalarda AliKa’yı telefonun menüsünden kilitleyin. Geri dönüp bu satırdaki Yaptım’a dokunun.",[36,890,752,236]]
  ]);
  guide("and","koruma:17","android-izin","USB hata ayıklama",[
    [21,734,782,49,"USB hata ayıklama","Bu satırda cihazın bildirdiği durumu okuyun."]
  ]);
  source("islem-and-gorunum-pref0","ekranlar/islem-and-pref0.png",840,3740,[0,0,840,980],"Dil");
  guide("and","gorunum:2","islem-and-gorunum-pref0","Dil",[
    [62,144,234,72,"Dil","Dil listesinden istediğiniz dile dokunun. İşaret Türkçe’yi gösteriyor."]
  ]);
  guide("and","gorunum:2","android-balon","Yüzen süre baloncuğu",[
    [689,289,118,78,"Yüzen süre baloncuğu","Kalan süreyi ekranda görmek için bu anahtarı açın.",[7,268,814,118]]
  ]);
  source("islem-and-gorunum-a-110","ekranlar/a-110.png?v=20261216k",824,1366,[0,356,824,993],"Yazı boyutu");
  guide("and","gorunum:6,13","islem-and-gorunum-a-110","Yazı boyutu",[
    [66,925,218,68,"Yazı boyutu","Erişilebilirlik ayarlarını açtıktan sonra uygun yazı boyutunu seçin. Örnekte 1,25 kat gösteriliyor."],
    [664,656,104,64,"Renk paleti","Renkleri ayırt etme paleti satırının sağındaki anahtarı açın ve Kaydet’e dokunun.",[34,607,756,149]]
  ]);
  guide("and","destek:7","ayar-and-dar","Ayrıntıyı aç",[
    [594,620,206,80,"Ayrıntıyı aç","Her güne ayrı dakika vermek için Haftalık tavan kartının sağındaki Ayrıntıyı aç’a dokunun.",[5,577,814,487]]
  ]);
  source("islem-and-kurulum-webstep0","ekranlar/islem-and-webstep0.png",840,3740,[0,417,840,980],"İletişim uygulamaları");
  guide("and","kurulum:12","islem-and-kurulum-webstep0","İletişim uygulamaları",[
    [71,880,52,54,"İletişim uygulamaları","İletişim uygulamaları listesinde çocuğun kilitliyken kullanabilmesini istediğiniz uygulamanın kutusunu işaretleyin. Örnekte Mesajlar var.",[37,850,414,117]]
  ]);
  source("islem-and-cocuktan-effect0","ekranlar/islem-and-effect0.png",840,3740,[0,2760,840,980],"Efekt");
  guide("and","cocuktan:7","islem-and-cocuktan-effect0","Efekt",[
    [116,3189,192,192,"Efekt","Efekt bölümünde kullanacağınız kutucuğa dokunun. İşaret ilk seçeneği gösterir.",[12,3106,531,333]]
  ]);
  source("islem-and-paylasim-hand0","ekranlar/islem-and-hand0.png",840,3740,[0,1988,840,980],"Çocuğa ver");
  guide("and","paylasim:1","islem-and-paylasim-hand0","Çocuğa ver",[
    [32,2436,776,82,"Çocuğa ver","Ortak telefonda ebeveyn oturumu açıkken Çocuğa ver’e dokunun. Çocuğa vermeden önce kısıtlı moda geçtiğini kontrol edin."]
  ]);
  source("islem-and-kumanda-rally0","ekranlar/islem-and-rally0.png",840,3740,[0,0,840,980],"Işık Hızı Rallisi");
  guide("and","kumanda:4","islem-and-kumanda-rally0","Işık Hızı Rallisi",[
    [45,360,126,75,"Işık Hızı Rallisi","Işık Hızı Rallisi kartında Oyna’yı seçin. Telefonlardan oyuna katılın.",[20,215,510,245]]
  ]);
  source("islem-and-koruma-protect1","ekranlar/islem-and-protect1.png",840,3740,[0,2546,840,980],"Korumayı durdur");
  guide("and","koruma:12","islem-and-koruma-protect1","Korumayı durdur",[
    [52,2993,736,82,"Korumayı durdur","Koruma çalışıyorken bu düğmeye dokunun. Onaydan sonra süre takibi ve kısıtlamalar durur. Uygulamadan çık bu işlemi yapmaz."]
  ]);
  source("islem-and-sinav-lack0","ekranlar/islem-and-lack0.png",840,3740,[0,808,840,980],"Yetersiz soru");
  guide("and","sinav:9","islem-and-sinav-lack0","Yetersiz soru",[
    [23,1105,790,146,"Yetersiz soru","Soru sayısı yetersizse önizlemede eksik sayı görünür. İşlenen konuları veya ders paketini kontrol edin. Sınav saatinde hâlâ yeterli soru yoksa oturum başlamaz."],
    [24,1426,792,82,"Eksik soruyla takvime ekle","Uyarı varken de planı kaydedebilirsiniz. Bu işlem eksik soruları tamamlamaz."]
  ]);
  return {sources,maps};
})();
