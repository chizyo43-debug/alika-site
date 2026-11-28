/* Tarama modu (&tarama=1): dosyadaki bütün sorular × bütün sahnelerin son durumunu kurup denetler
 * (HAT-KARARLARI §3). Sonuç: sayfada tablo, window.TARAMA_SONUCU ve konsol.
 * Son durum pencerenin o anki boyutunda denetlenir; her boyut için sayfa yeniden açılır.
 */
(function () {
'use strict';

const SA = window.SA;
const $ = s => document.querySelector(s);
const tumu = s => Array.from(document.querySelectorAll(s));

const gorunur = e => SA.gorunurOge(e);
const kesisim = (a, b) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 2 && h > 2 ? `${Math.round(w)}×${Math.round(h)} px` : null;
};
const ad = e => {
  const g = e.closest && e.closest('g.nesne');
  const kim = g ? g.dataset.id : (e.getAttribute('class') || e.id || e.tagName).split(' ')[0];
  const metin = (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 32);
  return metin ? `${kim} «${metin}»` : kim;
};
const secili = s => tumu(s).filter(gorunur);

/* Ekrandaki son durumdaki sorunlar: [{tur, mesaj}] */
function ekranDenetle() {
  const sorun = [];
  const ekle = (tur, mesaj) => { if (!sorun.some(x => x.mesaj === mesaj)) sorun.push({ tur, mesaj }); };

  // 1) üst üste binen yazı ya da etiket
  const gruplar = [
    '.sahne-svg text',
    '#govde .sik, #govde .akilda-ic, .metin-kutu, .kok-bandi, .serit-cip, .serit-ok, .sema-kutu, .karsilastirma span, .rozet, .cip, .sahne-baslik, .soru-karti, .tahta, .tepsi-ad',
    '.tahta .satir',
    '.sahne-svg text, .rozet, .cip, .sahne-baslik, .akilda-ic, .serit-cip',
    '.bag-etiket, .sik, .metin-kutu, .akilda-ic',
    '.ust, .hata-seridi, #govde, .alt',
    '.bilgi-kart, .siklar .sik, .kok-bandi, .akilda-ic, .metin-kutu, .acilir-ic.sema, .cumle-serit, .karsilastirma span, .gorsel-genis, .gorsel-dar, .gorsel-altyazi, .gorsel-kosul',
    '.cs-parca, .ok-yazi',
    '.satir-ic, .gerekce, .satir-carpi',
    '.cip, .rozet, .sahne-baslik, .sahne-svg text'
  ];
  for (const g of gruplar) {
    const l = secili(g);
    for (let i = 0; i < l.length; i++) {
      for (let j = i + 1; j < l.length; j++) {
        if (l[i].contains(l[j]) || l[j].contains(l[i])) continue;
        const k = kesisim(l[i].getBoundingClientRect(), l[j].getBoundingClientRect());
        if (k) ekle('çakışma', `${ad(l[i])} × ${ad(l[j])} (${k})`);
      }
    }
  }
  // 2) kart ya da sahne dışına taşan öğe
  const icinde = (secici, kapSecici, tur) => secili(secici).forEach(e => {
    const kap = e.closest(kapSecici); if (!kap) return;
    const r = e.getBoundingClientRect(), K = kap.getBoundingClientRect();
    if (r.left < K.left - 1 || r.right > K.right + 1 || r.top < K.top - 1 || r.bottom > K.bottom + 1) ekle(tur, `${ad(e)} → ${kapSecici} dışında`);
  });
  icinde('.sik, .akilda-ic, .serit-cip, .sema-kutu, .karsilastirma span, #rozet, .cip, .metin-kutu, .bag-etiket', '#sahneKarti', 'taşma');
  icinde('.satir, .tahta-baslik', '#tahta', 'taşma');
  icinde('.baglam, .kok, .sik', '#soruKarti', 'taşma');
  icinde('.bilgi-kart, .cs-parca, .cs-t, .cs-etiket, .cs-deneme, .ok-yazi', '#sahneKarti', 'taşma');
  icinde('.gerekce', '#tahta', 'taşma');
  icinde('.gorsel-genis, .gorsel-dar, .gorsel-altyazi, .gorsel-kosul', '#sahneKarti', 'taşma');
  secili('.gorsel-genis, .gorsel-dar').forEach(e => { // paket görseli okunamayacak kadar ezilmesin
    const r = e.getBoundingClientRect(), v = e.viewBox.baseVal, k = Math.min(r.width / v.width, r.height / v.height);
    if (k < 0.45) ekle('küçük', `paket görseli çok küçük (ölçek ${k.toFixed(2)}: 13 px yazı ${(13 * k).toFixed(1)} px görünür)`);
  });
  secili('.sahne-ic, .siklar, .sahne-karti, .tahta-satirlar').forEach(e => { if (e.scrollHeight > e.clientHeight + 2) ekle('taşma', `${ad(e).split(' ')[0]} dikeyde sığmıyor (${e.scrollHeight} > ${e.clientHeight})`); });
  const g = $('#govde');
  if (document.documentElement.scrollWidth > innerWidth || g.scrollWidth > g.clientWidth + 1) ekle('taşma', 'sayfa yatay kayıyor');
  // 3) kesilen metin
  secili('body *').forEach(e => {
    if (e.closest('.metin-kutu, .altyazi, .ucus-katmani, .denetim-paneli, .tarama-paneli, .sk-katla-ozet, .sik.dar .sik-yazi, .kok-bandi.katli p, svg') || e.id === 'govde') return;
    const s = getComputedStyle(e);
    if (s.overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 2) ekle('kesik', `${ad(e)} dikeyde kesik`);
    if (s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 2) ekle('kesik', `${ad(e)} yatayda kesik`);
  });
  secili('.sik-yazi, .baglam, .kok, .satir, .yuva, .damga-not, .akilda-ic p, .sahne-baslik, #rozet, .karsilastirma span, .serit-cip, .sema-kutu, .bk-t, .bk-baslik, .cs-t, .gerekce, .cumle-serit, .bilgi-kart').forEach(e => {
    if (e.closest('.sik.dar')) return;
    if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1) ekle('kesik', `${ad(e)} yatayda sığmıyor`);
  });
  // 4) görünür alanın dışında kalan sahne nesnesi
  const svg = $('.sahne-svg');
  if (svg && gorunur(svg)) {
    const K = svg.getBoundingClientRect();
    tumu('.sahne-svg g.nesne').filter(gorunur).forEach(grup => {
      const secici = grup.classList.contains('model') ? 'rect:not([data-parilti]), path, circle, ellipse, text' : '.kenar, .cizgi, .ayrac, text, .nokta-ic';
      const parcalar = Array.from(grup.querySelectorAll(secici)).filter(gorunur);
      for (const p of parcalar) {
        const r = p.getBoundingClientRect();
        if (r.left < K.left - 2 || r.right > K.right + 2 || r.top < K.top - 2 || r.bottom > K.bottom + 2) { ekle('alan dışı', `nesne «${grup.dataset.id}» sahne alanının dışında`); break; }
      }
    });
  }
  // 5) üst çubuk ile altyazı arasındaki görünür alan: tahtanın son satırı, şıklar ve «akılda» kartı burada durmalı
  const alan = g.getBoundingClientRect(), altSinir = Math.min(alan.bottom, $('.alt').getBoundingClientRect().top);
  for (const [adi, l] of [['tahtanın son satırı', secili('#tahtaSatirlar .satir').slice(-1)], ['şık', secili('#soruKarti .sik, #sahneKarti .sik')], ['kart', secili('#akilda .akilda-ic')]]) {
    for (const e of l) {
      const r = e.getBoundingClientRect();
      if (r.top < alan.top - 2 || r.bottom > altSinir + 2) ekle('görünmüyor', `${adi} görünür alanın dışında: ${ad(e)} (${Math.round(r.top - alan.top)}…${Math.round(r.bottom - alan.top)} / ${Math.round(altSinir - alan.top)} px)`);
    }
  }
  // 6) bağ çizgisi bir kartın ya da şıkkın yazısının üstünden geçmesin
  const yazilar = SA.yaziKutulari();
  for (const yol of secili('path.bag-yol')) {
    const boy = yol.getAttribute('d') ? yol.getTotalLength() : 0, m = yol.getScreenCTM();
    if (!boy || !m) continue;
    const noktalar = [];
    for (let u = 0; u < boy + 3; u += 3) { const n = yol.getPointAtLength(Math.min(u, boy)).matrixTransform(m); noktalar.push([n.x, n.y]); }
    for (const k of SA.kesilenYazilar(noktalar, yazilar, 6)) ekle('bağ yazıyı kesiyor', `bağ çizgisi ${ad(k.e)} yazısının üstünden geçiyor`);
  }
  return sorun;
}

const bekle = ms => new Promise(r => setTimeout(r, ms));

SA.tara = async function () {
  const motor = window.motor, panel = $('#taramaPaneli');
  panel.hidden = false; panel.textContent = 'Taranıyor…';
  $('#denetimPaneli').hidden = true;
  const sorular = motor.sorular(), liste = [];
  let sahneSayisi = 0;
  for (let i = 0; i < sorular.length; i++) {
    const soru = sorular[i].no;
    const ekle = (sahne, tur, mesaj) => liste.push({ soru, sahne, tur, mesaj });
    let denetim = [];
    try { denetim = motor.sec(i, { son: true, denetim: false }); } catch (e) { ekle(0, 'açılamadı', e.message); continue; }
    denetim.filter(x => x.tur === 'hata').forEach(x => ekle(0, 'öz denetim', x.m));
    const n = motor.betik().sahneler.length;
    for (let s = 1; s <= n; s++) {
      sahneSayisi++;
      try {
        motor.git(s, { son: true });
        await bekle(0);
        for (const h of motor.hatalar().filter(h => h.sahne === s || h.sahne === 0)) ekle(s, 'hedef bulunamadı', `${h.yap}: ${h.m}`);
        for (const x of ekranDenetle()) ekle(s, x.tur, x.mesaj);
      } catch (e) { ekle(s, 'hata', e.message); }
    }
  }
  const ozet = `TARAMA: ${sorular.length} soru, ${sahneSayisi} sahne, ${liste.length} sorun`;
  window.TARAMA_SONUCU = { boyut: `${innerWidth}×${innerHeight}`, soru: sorular.length, sahne: sahneSayisi, sorun: liste.length, liste, ozet };
  for (const x of liste) console.info(`TARAMA ${x.soru} sahne ${x.sahne} · ${x.tur}: ${x.mesaj}`);
  console.info(ozet);
  panel.textContent = '';
  const ust = document.createElement('div'); ust.className = 'panel-ust';
  const baslik = document.createElement('strong'); baslik.textContent = `${ozet} · pencere ${innerWidth}×${innerHeight}`;
  const kapat = document.createElement('button'); kapat.type = 'button'; kapat.textContent = '✕'; kapat.setAttribute('aria-label', 'Kapat');
  kapat.onclick = () => { panel.hidden = true; };
  ust.append(baslik, kapat); panel.appendChild(ust);
  const tablo = document.createElement('table');
  const satir = (hucreler, tag = 'td') => { const tr = tablo.insertRow(); for (const h of hucreler) { const td = document.createElement(tag); td.textContent = h; tr.appendChild(td); } };
  satir(['Soru', 'Sahne', 'Tür', 'Sorun'], 'th');
  for (const x of liste) satir([x.soru, x.sahne || '—', x.tur, x.mesaj]);
  if (!liste.length) satir(['—', '—', '—', 'Sorun bulunmadı']);
  panel.appendChild(tablo);
  return window.TARAMA_SONUCU;
};
})();
