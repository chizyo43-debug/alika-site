/* Ortak sabitler ve saf yardımcılar (yükleme, derleme, motor ve tarama kullanır).
 * Buradaki cümle bölme ve AMI çözme kuralları sahne_denetim.py ile aynıdır.
 */
(function () {
'use strict';

const SA = window.SA = window.SA || {};

SA.HARF_HIZI = 14;                              // anlatım: harf / sn (1×)
SA.DUSUN_SURESI = 2.5;                          // «Dur ve düşün» sayacı (sn)
SA.NEFES = 1;                                   // sahne sonu (sn)
SA.SIRA_ARASI = 0.35;                           // aynı «at» ifadesindeki gecikmesiz eylemlerin arası (sn)
SA.UCUS_BAS = 0.15;                             // satır yazılmaya başladıktan sonra ilk kaynaklı uçuş (sn)
SA.UCUS_ARASI = 0.4;                            // aynı satırdaki kaynaklı uçuşların arası (sn)
SA.SOLUK = 0.32;                                // soluk izin opaklığı
SA.ANLATIM_SINIRI = { sekil: 1100, metin: 1400, bilgi: 1200 };
SA.SAHNE_SURUMU = '0.3-taslak';

SA.dizi = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
SA.kopya = v => (v == null ? v : JSON.parse(JSON.stringify(v)));

/* ───────── okuma metni, kök ve okuma birimleri (TASARIM-2 §4) — sahne_denetim.py ile aynı ───────── */

/* «metin» türünde okuma metni bağlamdır; bağlam yoksa ve soru boş satırla bölünmüşse son paragraf kök, öncesi metindir. */
SA.metinKok = function (soru, tur) {
  const soruMetni = soru.question || '';
  if (soru.context) return { metin: soru.context, kok: soruMetni };
  if (tur === 'metin') {
    const i = soruMetni.lastIndexOf('\n\n');
    if (i > 0) return { metin: soruMetni.slice(0, i).trim(), kok: soruMetni.slice(i + 2).trim() };
  }
  return { metin: '', kok: soruMetni };
};

const KONUSAN = /^(\p{Lu}[\p{L}.'’]*(?: \p{Lu}[\p{L}.'’]*){0,2}):\s+\S/u;
const ONCUL = /^\(?([IVX]{1,4}|\d{1,2})[.)]\s+\S/;
const SON_IM = /[.!?…:]["”»’)\]]*$/;

/* düz metin → {baslik: {bas, son} | null, tur, birimler: [{bas, son, ad?, no?}]} */
SA.birimBol = function (duz, secim) {
  const satirlar = [];
  let konum = 0;
  for (const ham of duz.split('\n')) {
    const t = ham.trim();
    if (t) { const bas = konum + (ham.length - ham.trimStart().length); satirlar.push({ bas, son: bas + t.length, t, bosluktanSonra: false }); }
    else if (satirlar.length) satirlar[satirlar.length - 1].sonrasiBos = true;
    konum += ham.length + 1;
  }
  const say = (l, re) => l.filter(x => re.test(x.t)).length;
  let baslik = null, govde = satirlar;
  const ilk = satirlar[0];
  if (satirlar.length >= 2 && ilk.t.length <= 40 && !SON_IM.test(ilk.t) && !KONUSAN.test(ilk.t) && !ONCUL.test(ilk.t)) {
    const kalan = satirlar.slice(1);
    const duzyazi = kalan.some(x => SON_IM.test(x.t) && x.t.length > 40);
    if (ilk.sonrasiBos || say(kalan, KONUSAN) >= 2 || say(kalan, ONCUL) >= 2 || duzyazi) { baslik = { bas: ilk.bas, son: ilk.son }; govde = kalan; }
  }
  let tur = secim;
  if (!tur) {
    if (say(govde, KONUSAN) >= 2 && say(govde, KONUSAN) >= govde.length * 0.6) tur = 'satir';
    else if (say(govde, ONCUL) >= 2) tur = 'oncul';
    else if (govde.length >= 3 && govde.every(x => x.t.length <= 70) && govde.filter(x => /[.!?…]["”»’)\]]*$/.test(x.t)).length < govde.length * 0.5) tur = 'dize';
    else tur = 'cumle';
  }
  let birimler = [];
  if (tur === 'satir' || tur === 'dize') {
    birimler = govde.map(x => {
      const b = { bas: x.bas, son: x.son };
      const m = tur === 'satir' && KONUSAN.exec(x.t);
      if (m) b.ad = { bas: x.bas, son: x.bas + m[1].length + 1 };
      return b;
    });
  } else if (tur === 'oncul') {
    let acik = null;
    for (const x of govde) {
      const m = ONCUL.exec(x.t);
      if (m) { acik = { bas: x.bas, son: x.son, no: m[1] }; birimler.push(acik); }
      else if (acik) acik.son = x.son;
      if (acik && x.sonrasiBos) acik = null;
    }
  } else {
    const bas = govde.length ? govde[0].bas : 0;
    birimler = SA.cumleBol(duz.slice(bas)).map(c => ({ bas: c.bas + bas, son: c.son + bas }));
  }
  return { baslik, tur, birimler };
};

/* hedef ya da bag/iddia alanından birim numaraları (1'den); uyuşmayan tür ya da olmayan birim hata verir */
SA.BIRIM_ALANI = { cumle: 'cumle', satir_no: 'satir', oncul: 'oncul', dize: 'dize' };
SA.birimNo = function (alan, deger, birim) {
  const tur = SA.BIRIM_ALANI[alan];
  if (tur !== birim.tur) throw new Error(`«${alan}» hedefi bu metne uymuyor (birim türü «${birim.tur}»)`);
  const i = alan === 'oncul' ? birim.birimler.findIndex(b => b.no === String(deger)) + 1 : deger;
  if (!Number.isInteger(i) || i < 1 || i > birim.birimler.length) throw new Error(`«${alan}»: ${deger} numaralı birim yok`);
  return i;
};

/* ───────── şık harfi (TASARIM-2 §8) — sahne_denetim.py ile aynı ───────── */
/* Tek başına duran A–D. Harfe, rakama ya da tireye bitişikse şık harfi sayılmaz («7-B», «A4»). */
SA.SIK_HARFI = /(?<![|\p{L}\p{N}_\-‐‑°])[ABCD](?![|\p{L}\p{N}_\-‐‑])/u;
const imsiz = v => String(v || '').replace(/\*\*|__|\{\{|\}\}/g, '').split('Eşkenar D.').join('');
/* soruda ya da görsel etiketinde bağımsız geçen harfler («A ile gösterilen bölüm») anlatımda serbesttir */
SA.serbestHarfler = function (soru, etiketler) {
  const s = new Set();
  const metinler = [soru.context, soru.question, ...(soru.choices || []), ...(etiketler || [])];
  for (const v of metinler) for (const m of imsiz(v).matchAll(new RegExp(SA.SIK_HARFI, 'gu'))) s.add(m[0]);
  return s;
};
SA.sikHarfiVar = function (metin, serbest) {
  const t = imsiz(metin);
  for (const m of t.matchAll(new RegExp(SA.SIK_HARFI, 'gu'))) {
    if (!serbest || !serbest.has(m[0])) return true;
    const once = t.slice(0, m.index), sonra = t.slice(m.index + 1);
    if (/(cevap|yanıt|seçene[kğ]|şık)[\p{L}]*\s*[:\-]?\s*$/iu.test(once) || /^\s*(şık|seçene)/iu.test(sonra) || /^\)/.test(sonra)) return true;
  }
  return false;
};

/* AMI imleri: __altı çizili__, **kalın**, {{frac|pay|payda}}, {{sup|üs}} */
SA.amiCoz = function (ham) {
  const re = /\{\{frac\|([^|{}]*)\|([^{}]*)\}\}|\{\{sup\|([^{}]*)\}\}|__|\*\*/g;
  const parcalar = []; let duz = '', u = false, b = false, son = 0, m;
  const ekle = (t, ek) => { if (!t) return; parcalar.push(Object.assign({ bas: duz.length, son: duz.length + t.length, t, u, b }, ek)); duz += t; };
  while ((m = re.exec(ham || ''))) {
    ekle(ham.slice(son, m.index)); son = re.lastIndex;
    if (m[0] === '__') u = !u;
    else if (m[0] === '**') b = !b;
    else if (m[1] !== undefined) ekle(m[1] + '/' + m[2], { kesir: [m[1], m[2]] });
    else ekle(m[3], { ust: true });
  }
  ekle((ham || '').slice(son));
  return { duz, parcalar };
};

/* Cümle: . ! ? … ile biten parça (kapanış tırnağı ve parantez cümleye aittir). 1'den numaralanır. */
SA.cumleBol = function (duz) {
  const cikti = [], re = /[^.!?…]+(?:[.!?…]+["”»’)\]]*|$)/g; let m;
  while ((m = re.exec(duz))) {
    const bas = m.index + (m[0].length - m[0].trimStart().length), son = m.index + m[0].trimEnd().length;
    if (son > bas) cikti.push({ bas, son });
  }
  return cikti;
};

/* Parça listesi: "yazı" | {t, id, altin, kaynak, gecikme, sure} | {kesir:[pay, payda]} | {grup, parcalar} */
SA.duzParca = function (parcalar) {
  return SA.dizi(parcalar).map(p => typeof p === 'string' ? p
    : p.kesir ? SA.duzParca(p.kesir[0]) + '/' + SA.duzParca(p.kesir[1])
      : p.parcalar ? SA.duzParca(p.parcalar) : p.t).join('');
};
/* her yaprak parçayı belge sırasıyla gezer; grup = içinde bulunduğu grup adı.
   Kimliği ya da kaynağı olan kesir, bütün olarak da bir parçadır (tek uçuşla gelir). */
SA.parcaGez = function (parcalar, f, grup = null) {
  for (const p of SA.dizi(parcalar)) {
    if (typeof p === 'string') continue;
    if (p.kesir) { if (p.id || p.kaynak) f(p, grup); SA.parcaGez(p.kesir[0], f, grup); SA.parcaGez(p.kesir[1], f, grup); }
    else if (p.grup) SA.parcaGez(p.parcalar, f, p.grup);
    else f(p, grup);
  }
};

/* Betikteki bütün eylemler (derlenmiş ya da ham kayıt) */
SA.tumEylemler = function (b) {
  const l = [];
  b.sahneler.forEach((s, si) => (s.eylemler || []).forEach((a, ai) => l.push({ a, si, ai, s })));
  return l;
};
/* Bir eylemin dokunduğu bütün hedef/kaynak nesneleri (tahta parçalarının kaynakları dahil) */
SA.eylemHedefleri = function (a) {
  const l = [a.hedef, a.kaynak, a.a, a.b].concat(a.hedefler || [], (a.ucuslar || []).map(u => u.kaynak));
  if (a.satir && typeof a.satir === 'object') SA.parcaGez(a.satir.parcalar, p => { if (p.kaynak) l.push(p.kaynak); });
  return l.filter(h => h && typeof h === 'object');
};

/* Boşluksuz uzun sözcükler (dosya adı, adres) «_» ve «.» sonrasında bölünebilsin: araya <wbr> konur, yazının kendisi
 * değişmez (textContent aynı kalır). Böyle bir yeri olmayan sözcüğü stil.css'teki overflow-wrap böler. */
const UZUN_SOZCUK = 16;
SA.kirilabilir = function (kap) {
  const gez = document.createTreeWalker(kap, NodeFilter.SHOW_TEXT), dugumler = [];
  for (let t = gez.nextNode(); t; t = gez.nextNode()) dugumler.push(t);
  for (const t of dugumler) {
    const yerler = [];
    for (const m of t.data.matchAll(/\S+/g)) {
      if (m[0].length < UZUN_SOZCUK) continue;
      for (const k of m[0].matchAll(/[_.](?=[\p{L}\p{N}])/gu)) yerler.push(m.index + k.index + 1);
    }
    for (const yer of yerler.reverse()) t.parentNode.insertBefore(document.createElement('wbr'), t.splitText(yer));
  }
  return kap;
};

/* ───────── bağ çizgisi ↔ kart ve şık yazısı (motor ve tarama aynı ölçüyü kullanır) ───────── */
SA.gorunurOge = function (e) {
  if (!e.getClientRects().length) return false;
  for (let x = e; x && x !== document.body; x = x.parentElement) {
    const s = getComputedStyle(x);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.15) return false;
  }
  return true;
};
/* ekranda görünen kart, şık ve «akılda» yazılarının kutuları: [{e, r}] */
SA.yaziKutulari = function () {
  const l = [];
  for (const e of document.querySelectorAll('.bilgi-kart, #soruKarti .sik, #sahneKarti .sik, #akilda .akilda-ic')) {
    if (!SA.gorunurOge(e)) continue;
    const gez = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t = gez.nextNode(); t; t = gez.nextNode()) {
      if (!t.textContent.trim() || !SA.gorunurOge(t.parentElement)) continue;
      const alan = document.createRange(); alan.selectNodeContents(t);
      for (const ham of alan.getClientRects()) { // «…» ile kesilen yazının görünmeyen kısmı sayılmaz
        const r = { left: ham.left, right: ham.right, top: ham.top, bottom: ham.bottom };
        for (let x = t.parentElement; x && e.contains(x); x = x.parentElement) {
          if (x !== e && getComputedStyle(x).overflowX === 'visible') continue;
          const K = x.getBoundingClientRect();
          r.left = Math.max(r.left, K.left); r.right = Math.min(r.right, K.right); r.top = Math.max(r.top, K.top); r.bottom = Math.min(r.bottom, K.bottom);
        }
        if (r.right > r.left && r.bottom > r.top) l.push({ e, r });
      }
    }
  }
  return l;
};
/* ekran noktaları dizisi (yaklaşık «adim» aralıklı) hangi yazıların üstünde en az «enAz» px kalıyor */
SA.kesilenYazilar = function (noktalar, yazilar, enAz) {
  const uzunluk = new Map();
  for (let i = 1; i < noktalar.length; i++) {
    const [ax, ay] = noktalar[i - 1], [bx, by] = noktalar[i], boy = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(boy / 2));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      for (const k of yazilar) if (x > k.r.left + 1 && x < k.r.right - 1 && y > k.r.top + 2 && y < k.r.bottom - 2) uzunluk.set(k, (uzunluk.get(k) || 0) + boy / n);
    }
  }
  return Array.from(uzunluk).filter(([, u]) => u >= enAz).map(([k]) => k);
};
/* f(t) → alan «K» içindeki nokta; eğri bir yazının üstünden geçiyor mu (taramadan biraz daha titiz) */
SA.egriKesiyor = function (f, K, yazilar) {
  const l = [];
  for (let i = 0; i <= 48; i++) { const [x, y] = f(i / 48); l.push([x + K.left, y + K.top]); }
  return SA.kesilenYazilar(l, yazilar, 4).length > 0;
};
})();
