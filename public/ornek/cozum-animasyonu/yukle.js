/* Sahne dosyası (.cozum-sahne.jsonl ya da .cozum-sahne.okunur.json) ve paket yükleme (HAT-KARARLARI §2–§3). */
(function () {
'use strict';

const SA = window.SA;
const SAYFA = new URL('./', location.href);          // yeni-animasyon/
const KOK = new URL('../', SAYFA);                   // pilot-birlesik-hat/
const ORNEK_LISTESI = 'ornekler/ornekler.json';

async function metinAl(url) {
  const y = await fetch(url, { cache: 'no-store' });
  if (!y.ok) throw new Error(`Dosya okunamadı (${y.status}): ${url.pathname}`);
  return (await y.text()).replace(/^﻿/, '');
}
/* Verilen yol: «.» ya da «/» ile başlıyorsa önce sayfaya (yeni-animasyon/), değilse önce pilot köküne göre çözülür;
 * bulunamazsa öteki taban denenir. */
async function bul(yol) {
  const temiz = yol.replace(/\\/g, '/');
  const tabanlar = /^([./]|ornekler(-\d+)?\/|_deneme\/)/.test(temiz) ? [SAYFA, KOK] : [KOK, SAYFA];
  let sonHata = null;
  for (const taban of tabanlar) {
    const url = new URL(temiz, taban);
    try { return { url, metin: await metinAl(url) }; } catch (e) { sonHata = e; }
  }
  throw sonHata;
}
function jsonlCoz(metin, ad) {
  const l = [];
  metin.split('\n').forEach((s, i) => {
    if (!s.trim()) return;
    try { l.push(JSON.parse(s)); } catch (e) { throw new Error(`${ad}: ${i + 1}. satır JSON değil (${e.message})`); }
  });
  return l;
}
function paketKur(satirlar, ad) {
  const baslik = satirlar.find(r => r.type === 'pack') || satirlar[0] || {};
  const sorular = new Map(satirlar.filter(r => r.type === 'question').map(r => [r.id, r]));
  return {
    ad, baslik, sorular,
    etiket(anahtar) {
      const v = (baslik.labels || {})[anahtar];
      if (v == null) throw new Error(`Etiket anahtarı yok: ${anahtar}`);
      return typeof v === 'string' ? v : v[baslik.lang || 'tr'] || Object.values(v)[0];
    }
  };
}

const OKUNUR = /\.okunur\.json$/;
/* Üreticinin girintili çalışma dosyası {"baslik": {…}, "sorular": [ … ]} → JSONL satırlarıyla aynı liste */
function okunurCoz(metin, ad) {
  let v;
  try { v = JSON.parse(metin); } catch (e) { throw new Error(`${ad}: JSON değil (${e.message})`); }
  if (!v || typeof v.baslik !== 'object' || !Array.isArray(v.sorular)) throw new Error(`${ad}: {"baslik": {…}, "sorular": [ … ]} biçiminde olmalı`);
  return [v.baslik, ...v.sorular];
}

/* Çizge (diagram) ve çokgen (shape/polygon) motorun kendi geometrisiyle çizilir; öteki türler aktarıcı çıktısıyla */
SA.cizimGerekli = soru => {
  const f = soru && soru.figure;
  return !!f && f.kind !== 'diagram' && !(f.kind === 'shape' && f.type === 'polygon');
};
async function cizimYukle(paket, paketUrl) {
  const url = new URL(paketUrl.href.replace(/\.jsonl$/, '.sekil-cizim.json'));
  try {
    const veri = JSON.parse(await metinAl(url));
    const y = await fetch(paketUrl, { cache: 'no-store' });
    if (window.crypto && crypto.subtle) {
      const ozet = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await y.arrayBuffer()))).map(b => b.toString(16).padStart(2, '0')).join('');
      if (ozet !== (veri.baslik || {}).paketSha256) throw new Error('aktarıcı çıktısı eski: paket değişmiş (sekil_cizim_aktar.py yeniden çalıştırılmalı)');
    }
    paket.cizim = veri;
  } catch (e) { paket.cizimHatasi = e.message; }
}

/* Bir sahne dosyasını (.jsonl ya da .okunur.json) paketiyle yükler → {dosya, baslik, paket, kayitlar} */
async function dosyaYukle(dosyaYolu, paketYolu) {
  const sahne = await bul(dosyaYolu);
  const dosyaAdi = decodeURIComponent(sahne.url.pathname.split('/').pop());
  const satirlar = OKUNUR.test(dosyaAdi) ? okunurCoz(sahne.metin, dosyaAdi) : jsonlCoz(sahne.metin, dosyaAdi);
  const baslik = satirlar[0] && satirlar[0].type === 'scenePack' ? satirlar[0] : null;
  const kayitlar = satirlar.filter(r => r && r.type === 'scene');
  if (!kayitlar.length) throw new Error(`${dosyaAdi}: «scene» kaydı yok`);
  let paket;
  if (paketYolu) paket = await bul(paketYolu);
  else if (/\/ornekler\/[^/]+$/.test(sahne.url.pathname)) { // onaylı örnekler paketin yanında durmaz
    const liste = JSON.parse(await metinAl(new URL(ORNEK_LISTESI, SAYFA)));
    const o = liste.find(x => x.dosya.split('/').pop() === dosyaAdi.replace(OKUNUR, '.jsonl'));
    if (!o) throw new Error(`${dosyaAdi}: paket yolu bilinmiyor; &paket= verin`);
    paket = await bul(o.paket);
  } else {
    const yan = new URL(sahne.url.href.replace(/\.cozum-sahne(\.okunur\.json|\.jsonl)$/, '.jsonl'));
    if (yan.href === sahne.url.href) throw new Error(`${dosyaAdi}: adı .cozum-sahne.jsonl ya da .cozum-sahne.okunur.json ile bitmiyor; &paket= verin`);
    paket = { url: yan, metin: await metinAl(yan) };
  }
  const paketAdi = decodeURIComponent(paket.url.pathname.split('/').pop());
  const kurulan = paketKur(jsonlCoz(paket.metin, paketAdi), paketAdi);
  // paket görseli (çizge ve çokgen dışındaki türler) aktarıcı çıktısından çizilir: <paket>.sekil-cizim.json
  const cizimIster = k => { const q = kurulan.sorular.get(k.questionId); return !!(k.paketSekli && q && q.figure && (k.tur !== 'sekil' || SA.cizimGerekli(q))); };
  if (kayitlar.some(cizimIster)) await cizimYukle(kurulan, paket.url);
  return { dosya: dosyaAdi, baslik, paket: kurulan, kayitlar };
}

/* dosya verilmezse onaylı örnekler */
SA.yukle = async function ({ dosya, paket }) {
  if (dosya) return [await dosyaYukle(dosya, paket)];
  const liste = JSON.parse(await metinAl(new URL(ORNEK_LISTESI, SAYFA)));
  const sonuc = [];
  for (const o of liste) sonuc.push(await dosyaYukle('./' + o.dosya, o.paket));
  return sonuc;
};
})();
