/* «Sahne anlatımı» motoru — TASARIM.md §5, HAT-KARARLARI.md.
 * Motor soruya özel kod içermez. Soruya özel olan her şey .cozum-sahne.jsonl dosyasındadır
 * (yükleme: yukle.js, derleme: derle.js, toplu tarama: tarama.js).
 *
 * Çalışma ilkesi: ekran durumu = f(sahne, t).
 *  - Her eylem {sure, basla(aninda), guncelle(p), bitir(aninda)} üçlüsüdür.
 *  - «Anında uygula» = basla(true) → guncelle(1) → bitir(true).
 *  - Sahneye atlamak = ekranı sıfırdan kur → önceki sahneleri anında uygula.
 *  - Hareketler CSS geçişi değil, motorun saatiyle sürülür; duraklatınca her şey donar.
 */
(function () {
'use strict';

const SA = window.SA;
const { HARF_HIZI, DUSUN_SURESI, NEFES, dizi, amiCoz, cumleBol, duzParca, tumEylemler } = SA;
const TAHTA_SINIRI = 4;    // tahtada en çok satır
const NS = 'http://www.w3.org/2000/svg';
const RENK = {
  ink: '#1F2328', accent: '#0E7C8A', accentSoft: '#C7F1F6', gold: '#A86B00', goldSoft: '#FBE3A6',
  success: '#2F9E57', successSoft: '#CDEBD7', danger: '#C4362F', dangerSoft: '#F6D0CE',
  muted: '#6B7280', mutedSoft: '#C9D1DE', beyaz: '#FFFFFF', cizgi: '#E4E0D5', elendi: '#F1EFE8', cekirdek: '#F3C655',
  taramaCizgi: '#9AA3B0'
};
const renk = ad => RENK[ad] || ad;

/* ───────────────────────── küçük yardımcılar ───────────────────────── */
const $ = s => document.querySelector(s);
function el(etiket, sinif, ana, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin != null) e.textContent = metin;
  if (ana) ana.appendChild(e);
  return e;
}
function sv(etiket, nit, ana) {
  const e = document.createElementNS(NS, etiket);
  for (const k in nit || {}) e.setAttribute(k, nit[k]);
  if (ana) ana.appendChild(e);
  return e;
}
const sinirla = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ara = (a, b, t) => a + (b - a) * t;
const yumusak = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const kalemHizi = p => -(Math.cos(Math.PI * p) - 1) / 2;
const nabiz = p => (p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p));
const y1 = n => Math.round(n * 10) / 10;
const darEkran = () => window.matchMedia('(max-width: 699px)').matches;

function onalti(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function rgba(ad, a) { const [r, g, b] = onalti(RENK[ad] || ad); return `rgba(${r},${g},${b},${y1(a * 100) / 100})`; }
function karis(a, b, t) {
  const x = onalti(RENK[a] || a), z = onalti(RENK[b] || b);
  return `rgb(${x.map((v, i) => Math.round(ara(v, z[i], sinirla(t)))).join(',')})`;
}
function tohum(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rastgele(t) {
  let a = t >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

/* ───────────────────────── el çizimi yollar ───────────────────────── */
function duzgunYol(n) { // Catmull-Rom → Bézier
  let d = `M${y1(n[0][0])} ${y1(n[0][1])}`;
  for (let i = 0; i < n.length - 1; i++) {
    const p0 = n[i - 1] || n[i], p1 = n[i], p2 = n[i + 1], p3 = n[i + 2] || p2;
    d += `C${y1(p1[0] + (p2[0] - p0[0]) / 6)} ${y1(p1[1] + (p2[1] - p0[1]) / 6)} ${y1(p2[0] - (p3[0] - p1[0]) / 6)} ${y1(p2[1] - (p3[1] - p1[1]) / 6)} ${y1(p2[0])} ${y1(p2[1])}`;
  }
  return d;
}
function elDaire(x, y, w, h, t) {
  const r = rastgele(t), cx = x + w / 2, cy = y + h / 2;
  const rx = w / 2 + Math.min(7, Math.max(4, h * 0.24)), ry = h / 2 + 3.5;
  const n = 2.7, N = 28, bas = -2.55 + (r() - 0.5) * 0.3, tur = Math.PI * 2 + 0.5, noktalar = [];
  for (let i = 0; i <= N; i++) {
    const a = bas + tur * i / N, c = Math.cos(a), s = Math.sin(a);
    const k = 1 + (r() - 0.5) * 0.035 + (i / N - 0.5) * 0.07;
    noktalar.push([cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * k,
      cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * k + (i / N - 0.5) * 1.6]);
  }
  return duzgunYol(noktalar);
}
function elCizgi(x1, yy1, x2, y2, t, dalga = 1.1) {
  const r = rastgele(t), L = Math.hypot(x2 - x1, y2 - yy1) || 1, N = Math.max(3, Math.round(L / 34));
  const nx = -(y2 - yy1) / L, ny = (x2 - x1) / L, noktalar = [];
  for (let i = 0; i <= N; i++) {
    const q = i / N, s = (r() - 0.5) * 2 * dalga + Math.sin(q * Math.PI) * dalga * 0.8;
    noktalar.push([ara(x1, x2, q) + nx * s, ara(yy1, y2, q) + ny * s]);
  }
  return duzgunYol(noktalar);
}
function elAyrac(x1, x2, y, d, t) {
  const r = rastgele(t), j = () => (r() - 0.5) * 0.9, m = (x1 + x2) / 2, k = Math.min(d + 2, (x2 - x1) / 4), o = y + d * 0.5;
  return `M${y1(x1)} ${y1(y + j())}Q${y1(x1 + j())} ${y1(o)} ${y1(x1 + k)} ${y1(o + j())}` +
    `L${y1(m - k)} ${y1(o + j())}Q${y1(m - 0.5)} ${y1(o)} ${y1(m)} ${y1(y + d + 1)}Q${y1(m + 0.5)} ${y1(o)} ${y1(m + k)} ${y1(o + j())}` +
    `L${y1(x2 - k)} ${y1(o + j())}Q${y1(x2 + j())} ${y1(o)} ${y1(x2)} ${y1(y + j())}`;
}
/* Kalemle çizilme: pathLength=1 + dashoffset */
function cizdir(yol, p) {
  yol.setAttribute('pathLength', '1');
  if (p >= 0.999) { yol.style.strokeDasharray = ''; yol.style.strokeDashoffset = ''; yol.style.visibility = ''; return; }
  yol.style.strokeDasharray = '1 2';
  yol.style.strokeDashoffset = String(1 - Math.max(0, p));
  yol.style.visibility = p <= 0.001 ? 'hidden' : '';
}

/* ───────────────────────── metin kurma ───────────────────────── */
/* aralıklar iç içe ya da ayrık olmalı: [{bas, son, el}] */
function metinCiz(kap, ami, araliklar) {
  const sirali = araliklar.slice().sort((a, b) => a.bas - b.bas || b.son - a.son);
  const ham = (ana, a, b) => {
    for (const p of ami.parcalar) {
      if (p.son <= a || p.bas >= b) continue;
      let hedef = ana;
      if (p.u) hedef = el('span', 'ami-alt', hedef);
      if (p.b) hedef = el('strong', '', hedef);
      if (p.kesir) {
        if (p.bas >= a) { const k = el('span', 'kesir', hedef); el('span', 'pay', k, p.kesir[0]); el('span', 'payda', k, p.kesir[1]); }
        continue;
      }
      const t = p.t.slice(Math.max(0, a - p.bas), Math.min(p.t.length, b - p.bas));
      if (p.ust) el('sup', '', hedef, t); else hedef.appendChild(document.createTextNode(t));
    }
  };
  let i = 0;
  const doldur = (ana, a, b) => {
    let k = a;
    while (i < sirali.length && sirali[i].bas < b) {
      const r = sirali[i];
      if (r.son > b || r.bas < k) throw new Error('Metin alıntıları kısmen örtüşüyor');
      i++;
      ham(ana, k, r.bas); ana.appendChild(r.el); doldur(r.el, r.bas, r.son); k = r.son;
    }
    ham(ana, k, b);
  };
  doldur(kap, 0, ami.duz.length);
}
/* ───────────────────────── parça listeleri (tahta, çip, etiket) ───────────────────────── */
function htmlParcalar(ana, parcalar, harita) {
  for (const p of dizi(parcalar)) {
    if (typeof p === 'string') { el('span', 'duz', ana, p); continue; }
    if (p.kesir) {
      const k = el('span', 'kesir', ana);
      htmlParcalar(el('span', 'pay', k), p.kesir[0], harita);
      htmlParcalar(el('span', 'payda', k), p.kesir[1], harita);
      if (p.id) harita.set(p.id, k);
      continue;
    }
    if (p.grup) { const g = el('span', 'grup grup-gizli', ana); harita.set('@' + p.grup, g); htmlParcalar(g, p.parcalar, harita); continue; }
    const e = el('span', 'parca' + (p.altin ? ' altin' : ''), ana, p.t);
    if (p.id) harita.set(p.id, e);
  }
}

/* ───────────────────────── genel durum ───────────────────────── */
let betik = null, paket = null, D = null;
let sorular = [], soruNo = 0;     // yüklü dosyalardaki bütün sahne kayıtları
let sahneNo = 0, t = 0, plan = null, oynuyor = false, bitti = false, hiz = 1;

const alintiAnahtari = h => `${h.alan}|${h.alan === 'sik' ? h.sik : h.alan === 'bilgi' ? h.bilgi : ''}|${h.alinti}`;
function alinan(b) { // metin alıntıları (hedef ve kaynaklar)
  const m = new Map();
  for (const { a } of tumEylemler(b)) {
    for (const h of SA.eylemHedefleri(a)) {
      if (!h.alinti) continue;
      const k = alintiAnahtari(h);
      if (!m.has(k)) m.set(k, Object.assign({ turler: new Set() }, h));
      if (a.tur) m.get(k).turler.add(a.tur);
    }
  }
  return m;
}
const HUKUM = ['tik', 'carpi'];

/* ───────────────────────── ekranı kurma ───────────────────────── */
function kur() {
  D = {
    izler: new Map(), baglar: new Map(), nesneler: new Map(), siklar: [], satirlar: new Map(),
    cipler: new Map(), alintilar: new Map(), cumleler: [], notlar: new Map(),
    kamera: null, takip: null, svg: null, izGrubu: null, metinKutu: null, bagSvg: null, bagAlani: null,
    izlenen: null, kutuOlcu: '', ucusHedefleri: new Set(), otoIz: 0, altN: -1, soruElle: false,
    odak: null, hatalar: [], oklar: new Map(), otoOk: 0, pano: null
  };
  const govde = document.body;
  govde.classList.toggle('tur-sekil', betik.tur === 'sekil');
  govde.classList.toggle('tur-metin', betik.tur !== 'sekil'); // bilgi türü metin yerleşimini kullanır
  govde.classList.toggle('tur-bilgi', betik.tur === 'bilgi');
  for (const id of ['soruKarti', 'tepsi', 'kokBandi', 'ustSerit', 'sahneIc', 'altBolme', 'akilda', 'tahtaSatirlar', 'tahtaBaslik', 'ucusKatmani', 'dusunKutu']) $('#' + id).textContent = '';
  const rozet = $('#rozet'); rozet.className = 'rozet'; rozet.textContent = ''; rozet.style.cssText = 'opacity:0';
  $('#tahtaBaslik').style.opacity = '';
  $('#dusunKutu').hidden = true;
  $('#akilda').className = 'acilir akilda'; $('#akilda').style.display = 'none';

  for (const { a } of tumEylemler(betik)) {
    if (a.yap === 'uc' && a.hedef) D.ucusHedefleri.add(a.hedef.satir + '.' + a.hedef.parca);
    if (a.satir && typeof a.satir === 'object') SA.parcaGez(a.satir.parcalar, p => { if (p.kaynak) D.ucusHedefleri.add(a.satir.id + '.' + p.id); });
  }

  const soru = betik.soru, alintilar = alinan(betik);
  /* ek: şık dizini (alan «sik») ya da kart kimliği (alan «bilgi»); cumleli: okuma birimleri (SA.birimBol) */
  const alanCiz = (kap, ham, alan, ek, cumleli) => {
    const ami = amiCoz(ham), araliklar = [], hukumlu = [];
    if (cumleli) {
      const birim = betik.birim;
      if (birim.baslik) araliklar.push({ bas: birim.baslik.bas, son: birim.baslik.son, el: el('span', 'metin-baslik') });
      D.cumleler = birim.birimler.map((c, i) => {
        const e = el('span', birim.tur === 'cumle' ? 'cumle' : 'cumle birim-' + birim.tur); e.dataset.cumle = i + 1;
        araliklar.push({ bas: c.bas, son: c.son, el: e });
        if (c.ad) araliklar.push({ bas: c.ad.bas, son: c.ad.son, el: el('span', 'konusan') });
        return e;
      });
    }
    for (const [k, h] of alintilar) {
      if (h.alan !== alan || (alan === 'sik' && h.sik !== ek) || (alan === 'bilgi' && h.bilgi !== ek)) continue;
      const i = ami.duz.indexOf(h.alinti);
      if (i < 0) continue; // öz denetim bildirir
      const e = el('span', 'alinti' + (h.turler.has('daire') ? ' tek-satir' : ''));
      if (araliklar.some(r => (i < r.son && i + h.alinti.length > r.son && i > r.bas) || (i < r.bas && i + h.alinti.length > r.bas && i + h.alinti.length < r.son))) {
        D.hatalar.push({ sahne: 0, yap: 'alinti', m: `«${h.alinti}» başka bir alıntıyla ya da cümleyle kısmen örtüşüyor` });
        continue;
      }
      araliklar.push({ bas: i, son: i + h.alinti.length, el: e });
      D.alintilar.set(k, e);
      if ((alan === 'baglam' || alan === 'kok') && HUKUM.some(x => h.turler.has(x))) hukumlu.push(e);
    }
    metinCiz(kap, ami, araliklar);
    SA.kirilabilir(kap);
    // ✓ / ✗ hükmü yazının üstüne binmesin diye paragrafın sağ kenarında yer ayrılır
    if (hukumlu.length) { kap.classList.add('hukumlu'); for (const e of hukumlu) e.hukumKabi = kap; }
  };

  const sikKur = (liste, i, yuvali) => {
    const kutu = el('div', 'sik', liste);
    const govdeSik = el('div', 'sik-yazi', kutu);
    const yazi = el('span', 'sik-metin', govdeSik);
    alanCiz(yazi, soru.choices[i], 'sik', i);
    const s = { el: kutu, yazi, odak: 0, solgun: 0, elendi: 0, dogru: 0, hata: 0, parla: 0, parlaRenk: 'accent', yuva: null, notlar: null };
    if (yuvali) {
      const alt = el('div', 'sik-alt', kutu);
      const y = el('div', 'yuva', alt);
      const uzun = el('span', 'uzun', y, 'dayanak: —'), kisa = el('span', 'kisa', y, '');
      s.yuva = { el: y, uzun, kisa, op: 0, parla: 0, sabit: 0 };
      s.notlar = el('div', 'notlar', alt);
    }
    D.siklar[i] = s;
  };

  const uzunSinifi = metin => ((metin || '').length > 330 ? ' uzun' : '');
  if (betik.tur === 'sekil') {
    const karti = $('#soruKarti');
    const bas = el('button', 'sk-katla', karti); bas.type = 'button';
    el('span', 'sk-katla-ad', bas, 'Soru');
    const ozet = el('span', 'sk-katla-ozet', bas, amiCoz(soru.question).duz);
    ozet.setAttribute('aria-hidden', 'true');
    el('span', 'sk-katla-ok', bas, '▾');
    bas.onclick = () => { D.soruElle = true; karti.dataset.mod = karti.dataset.mod === 'acik' ? 'dar' : 'acik'; ciz(); };
    const g = el('div', 'soru-govde iz-kabi' + uzunSinifi(soru.context), karti);
    if (betik.metin) alanCiz(el('p', 'baglam', g), betik.metin, 'baglam');
    alanCiz(el('p', 'kok', g), betik.kokMetni, 'kok');
    const kisaSiklar = soru.choices.every(c => amiCoz(c).duz.length <= 8);
    const liste = el('div', 'siklar-izgara' + (kisaSiklar ? ' kisa-siklar' : ''), g);
    soru.choices.forEach((_, i) => sikKur(liste, i, false));
    $('#tepsi').appendChild(el('span', 'tepsi-ad', null, 'Bildiklerimiz'));
    sekilKur();
  } else {
    const kok = $('#kokBandi');
    el('span', 'kok-ad', kok, 'Soru');
    alanCiz(el('p', 'kok', kok), betik.kokMetni, 'kok');
    const alan = el('div', 'metin-alani', $('#sahneIc'));
    let kutu = null;
    if (betik.tur === 'metin') {
      kutu = el('div', 'metin-kutu', alan);
      const icerik = el('div', 'metin-icerik iz-kabi', kutu);
      alanCiz(el('p', 'okuma', icerik), betik.metin, 'baglam', null, true);
      D.tarama = el('div', 'tarama', icerik); D.tarama.style.display = 'none';
    } else { // kanıt panosu; bağlam yalnız betik ondan alıntı yapıyorsa görünür
      D.pano = el('div', 'pano iz-kabi', alan);
      if (betik.metin && Array.from(alintilar.values()).some(h => h.alan === 'baglam')) alanCiz(el('p', 'pano-baglam', D.pano), betik.metin, 'baglam');
      D.tarama = null;
    }
    const liste = el('div', 'siklar iz-kabi', alan);
    soru.choices.forEach((_, i) => sikKur(liste, i, true));
    D.bagSvg = sv('svg', { class: 'bag-katmani' }, alan);
    D.bagAlani = alan; D.metinKutu = kutu; D.sikListesi = liste;
    if (kutu) kutu.addEventListener('scroll', () => { bagCiz(); });
  }
  htmlNesneKur(alanCiz);
  SA.GORSEL.kur();
}

function htmlNesneKur(alanCiz) {
  for (const n of betik.nesneler || []) {
    if (!SA.HTML_TIPLERI.includes(n.tip)) continue;
    const kap = D.pano || (n.tip === 'serit' || (n.tip === 'cumle' && betik.tur === 'sekil') ? $('#altBolme') : $('#ustSerit'));
    const kutu = el('div', 'acilir', kap);
    const ozel = n.tip === 'bilgi' || n.tip === 'cumle';
    const ic = ozel ? null : el('div', 'acilir-ic ' + n.tip, kutu);
    const o = { n, tip: n.tip, kutu, ic, s: { op: 0, parcalar: {}, parla: 0 }, parcaEl: new Map(), oklar: [] };
    if (n.tip === 'bilgi') SA.EK.bilgiKur(n, o, alanCiz);
    else if (n.tip === 'cumle') {
      const oklu = tumEylemler(betik).some(({ a }) => a.yap === 'ok' && a.a && a.a.nesne === n.id);
      SA.EK.cumleKur(n, o, oklu); o.ic = kutu.firstElementChild;
    } else if (n.tip === 'serit') {
      for (const oge of n.ogeler) {
        if (oge.ok) {
          const s = sv('svg', { class: 'serit-ok', viewBox: '0 0 96 28', width: 96, height: 28 }, ic);
          const ileri = sv('g', { class: 'ileri' }, s), ters = sv('g', { class: 'ters' }, s);
          const ok = { // her ok kendi çizim durumunu taşır
            tip: 'ok', sahip: o, cizim: { ileri: 0, ters: 0 }, ileriG: ileri,
            ileriYol: [sv('path', { d: elCizgi(6, 14, 88, 14, 11, 1) }, ileri), sv('path', { d: 'M77 6.5Q84 11 89 14Q83 17.5 78 22' }, ileri)],
            tersYol: [sv('path', { d: elCizgi(90, 15, 8, 13.5, 23, 1) }, ters), sv('path', { d: 'M19 6Q12 10.5 7 13.5Q13 17.5 18 21.5' }, ters)]
          };
          o.oklar.push(ok);
          D.nesneler.set(oge.ok, ok);
        } else {
          const e = el('span', oge.isaret ? 'serit-isaret' : 'serit-cip', ic, oge.isaret || oge.t);
          if (oge.id) o.parcaEl.set(oge.id, e);
        }
      }
    } else if (n.tip === 'sema') {
      n.kutular.forEach((k, i) => {
        if (i) { const ok = el('span', 'sema-ok', ic, '→'); o.parcaEl.set('ok' + i, ok); }
        if (i === n.kutular.length - 1) {
          const sar = el('span', 'sema-son', ic);
          o.parcaEl.set('son', el('span', 'sema-kutu', sar, k.t));
          const kollar = el('span', 'sema-kollar', sar);
          n.kollar.forEach(c => el('span', 'sema-kutu kol ' + c.renk, kollar, c.t));
          o.parcaEl.set('kollar', kollar);
        } else o.parcaEl.set(k.id, el('span', 'sema-kutu', ic, k.t));
      });
    } else {
      o.parcaEl.set('sol', el('span', 'k-sol', ic, n.sol));
      o.parcaEl.set('orta', el('span', 'k-orta', ic, n.orta || '≠'));
      o.parcaEl.set('sag', el('span', 'k-sag', ic, n.sag));
    }
    D.nesneler.set(n.id, o);
    htmlNesneCiz(o);
  }
}
function acilirAyarla(kutu, p) {
  if (p <= 0.001) { kutu.style.display = 'none'; return; }
  kutu.style.display = '';
  const ic = kutu.firstElementChild;
  kutu.style.height = p >= 0.999 ? '' : y1(ic.offsetHeight * sinirla(p * 1.5)) + 'px';
  kutu.style.opacity = p >= 0.999 ? '' : String(p);
}
function htmlNesneCiz(o) {
  acilirAyarla(o.kutu, o.s.op);
  SA.EK.htmlCiz(o);
  if (o.tip === 'sema') {
    const sira = Array.from(o.ic.children);
    sira.forEach((c, i) => { c.style.opacity = String(sinirla(o.s.op * (sira.length + 1.5) - i - 0.5)); });
    const k = o.s.parcalar.kollar || 0;
    const son = o.parcaEl.get('son'), kollar = o.parcaEl.get('kollar');
    son.style.opacity = String(1 - sinirla(k * 2));
    kollar.style.opacity = String(sinirla(k * 2 - 0.6));
    kollar.style.transform = `translateX(${y1((1 - sinirla(k * 1.4)) * -14)}px)`;
  } else if (o.tip === 'karsilastirma') {
    ['sol', 'orta', 'sag'].forEach((a, i) => { o.parcaEl.get(a).style.opacity = String(sinirla(o.s.op * 3.6 - i * 1.2)); });
  } else if (o.tip === 'serit') {
    for (const { cizim, ileriYol, tersYol, ileriG } of o.oklar) {
      cizdir(ileriYol[0], sinirla(cizim.ileri / 0.8)); cizdir(ileriYol[1], sinirla((cizim.ileri - 0.8) / 0.2));
      cizdir(tersYol[0], sinirla(cizim.ters / 0.8)); cizdir(tersYol[1], sinirla((cizim.ters - 0.8) / 0.2));
      ileriG.style.opacity = String(1 - 0.75 * sinirla(cizim.ters * 1.5));
    }
  }
}

/* ───────────────────────── şekil sahnesi (SVG, 1 birim = 1 px) ───────────────────────── */
let desenSayaci = 0;
function sekilKur() {
  D.kamera = SA.kopya(betik.ilkKamera);
  const alt = betik.soru.figure && betik.soru.figure.altTextKey;
  D.svg = sv('svg', { class: 'sahne-svg', role: 'img', 'aria-label': alt ? paket.etiket(alt) : 'Çözüm şekli' }, $('#sahneIc'));
  const tanimlar = sv('defs', {}, D.svg);
  D.geometri = sv('g', { class: 'katman-geometri' }, D.svg);
  const etiketKatmani = sv('g', { class: 'katman-etiket' }, D.svg);   // etiketler her zaman üstte
  for (const n of betik.nesneler) {
    if (SA.MODEL[n.tip]) {
      const durum = betik.sonlar[0] && betik.sonlar[0].bas.get(n.id);
      if (!durum || !durum.model) continue;
      const g = sv('g', { class: 'nesne model nesne-' + n.tip, 'data-id': n.id }, D.geometri);
      D.nesneler.set(n.id, { n, tip: n.tip, g, model: true, parcaEl: new Map(), s: { op: 0, ciz: 0, dol: 0, parla: 0, gecici: 0, dx: 0, dy: 0, aci: 0, kaldir: 0, model: SA.kopya(durum.model), gecis: null, parlaParca: {} } });
      continue;
    }
    if (!SA.SEKIL_TIPLERI.includes(n.tip)) continue;
    const g = sv('g', { class: 'nesne nesne-' + n.tip, 'data-id': n.id }, n.tip === 'etiket' ? etiketKatmani : D.geometri);
    const o = { n, tip: n.tip, g, s: { op: 0, ciz: 0, dol: 0, aci: 0, merkez: null, kaldir: 0, dx: 0, dy: 0, hayalet: 0, parla: 0, kenarParla: 0, kenarNo: 0, gecici: 0, gecisOp: 1, metin: null }, parcaEl: new Map() };
    const desen = () => { // taralı dolgu
      const id = 'desen' + (++desenSayaci);
      o.desen = sv('pattern', { id, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, tanimlar);
      o.desenZemin = sv('rect', { width: 8, height: 8, fill: n.dolgu ? renk(n.dolgu) : 'none' }, o.desen);
      o.desenCizgi = sv('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: renk(n.tarama === 'muted' ? 'taramaCizgi' : n.tarama), 'stroke-width': 2 }, o.desen);
      return `url(#${id})`;
    };
    if (n.tip === 'cokgen') {
      o.golge = sv('path', { class: 'golge' }, g);
      o.dolgu = sv('path', { class: 'dolgu' }, g);
      o.dolguRengi = n.tarama ? desen() : n.dolgu ? renk(n.dolgu) : 'none';
      o.hale = sv('path', { class: 'hale' }, g);
      const kenarRengi = n.kenar === null || n.kenar === 'none' ? null : renk(n.kenar || 'ink');
      o.kenar = sv('path', { class: 'kenar', stroke: kenarRengi || 'none', 'stroke-width': n.kalin || 2.2 }, g);
      o.paralel = dizi(n.paralel).map(x => { const k = typeof x === 'number' ? { i: x, n: 1 } : x; return Object.assign({ yol: sv('path', { class: 'paralel' }, g) }, k); });
      o.esit = dizi(n.esit).map(x => Object.assign({ yol: sv('path', { class: 'esit' }, g) }, typeof x === 'number' ? { i: x, n: 1 } : x));
      o.dikler = dizi(n.dik).map(v => ({ v, yol: sv('path', { class: 'dik' }, g) }));
      o.kenarHale = sv('line', { class: 'kenar-hale' }, g);
      o.ucu = sv('circle', { class: 'kalem-ucu', r: 3.6, fill: kenarRengi || RENK.ink }, g);
    } else if (n.tip === 'cizgi') {
      o.hale = sv('line', { class: 'hale' }, g);
      // diagramdaki kesik çizgi, altındaki düz kenarları örtsün ki kesikliği okunsun
      if (n.kesik && n.birim) o.alt = sv('line', { class: 'cizgi-alti' }, g);
      o.cizgi = sv('line', { class: 'cizgi', stroke: renk(n.renk || 'ink'), 'stroke-width': n.kalin || 1.8 }, g);
      if (n.kesik) o.cizgi.setAttribute('stroke-dasharray', '6 5');
      if (n.dikAci) o.dik = sv('path', { class: 'dik' }, g);
    } else if (n.tip === 'etiket') {
      o.zemin = sv('rect', { class: 'etiket-zemin', rx: 6 }, g);
      o.metin = sv('text', { 'text-anchor': 'middle' }, g);
      o.parcalar = n.anahtar ? [paket.etiket(n.anahtar)] : n.parcalar || [];
      o.renk = n.renk || 'ink';
      etiketMetni(o);
    } else if (n.tip === 'ayrac') {
      o.yol = sv('path', { class: 'ayrac' }, g);
      o.metin = sv('text', { 'text-anchor': 'middle', class: 'ayrac-yazi' }, g);
      o.parcalar = n.parcalar || []; o.renk = n.renk || 'ink';
      etiketMetni(o);
    } else if (n.tip === 'cember') {
      const bicim = n.ry ? 'ellipse' : 'circle';
      o.dolgu = sv(bicim, { class: 'dolgu' }, g);
      o.dolguRengi = n.tarama ? desen() : n.dolgu ? renk(n.dolgu) : 'none';
      o.hale = sv(bicim, { class: 'hale' }, g);
      o.kenar = sv(bicim, { class: 'kenar', stroke: n.kenar === null ? 'none' : renk(n.kenar || 'ink'), 'stroke-width': n.kalin || 2.2 }, g);
    } else {
      o.halka = sv('circle', { class: 'nokta-halka', r: 9 }, g);
      o.nokta = sv('circle', { class: 'nokta-ic', r: 4 }, g);
    }
    D.nesneler.set(n.id, o);
  }
  D.izGrubu = sv('g', { class: 'sahne-izleri' }, D.svg);
  for (const o of D.nesneler.values()) if (o.g) o.sonraki = o.g.nextSibling;
}
function etiketMetni(o) {
  o.metin.textContent = ''; o.parcaEl.clear();
  for (const p of o.parcalar) {
    const s = sv('tspan', {}, o.metin);
    s.textContent = typeof p === 'string' ? p : p.t;
    if (p.id) o.parcaEl.set(p.id, s);
  }
}
/* nesnenin dönme ve öteleme sonrası dünya koordinatı */
function dunyaNoktasi(o, p, aci = o.s.aci) {
  return SA.donustur(p, { aci, merkez: o.s.merkez, dx: o.s.dx, dy: o.s.dy }, betik.yAsagi);
}
const nesneDurumu = id => { const o = D.nesneler.get(id); return o ? o.s : {}; };
function kameraDonusumu(W, H) {
  const kam = D.kamera.dar && darEkran() ? D.kamera.dar : D.kamera; // yalnız model içeren sahnenin telefon görünümü
  let [x0, y0, x1, y2] = kam.kutu;
  if (D.takip) { // dönen parçayı görüş içinde tut
    const { o, aci0, aci1, p } = D.takip;
    for (let i = -4; i <= 4; i++) {
      const aci = ara(aci0, aci1, yumusak(sinirla(p + i * 0.045)));
      for (const n of o.n.noktalar) {
        const [x, y] = dunyaNoktasi(o, n, aci);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y2 = Math.max(y2, y);
      }
    }
  }
  let [u, sag, alt, sol] = kam.bosluk;
  if (H < 230) { // alçak sahnede boşluklar küçülür; modellerin px payı (terazi kartları, süzgeç adları) küçültülmez
    const k = sinirla(H / 230, 0.7, 1), modelVar = Array.from(D.nesneler.values()).some(o => o.model && o.s.op > 0.001);
    u = Math.max(u * k, Math.min(u, 52)); if (!modelVar) alt = Math.max(alt * k, Math.min(alt, 70));
  }
  const gw = Math.max(40, W - sag - sol), gh = Math.max(30, H - u - alt), bw = x1 - x0, bh = y2 - y0;
  let k = Math.min(gw / bw, gh / bh), ky = k;
  if (kam.model) { // model genişliği doldurur; dikey ölçek kalan yüksekliğe göre ayrıca belirlenir
    k = Math.min(gw / bw, gh / bh / 0.55);
    ky = Math.min(gh / bh, Math.max(kam.model.tavan * k, kam.model.enAz));
  }
  const ox = sol + (gw - bw * k) / 2, oy = u + (gh - bh * ky) / 2;
  const H2 = betik.yAsagi ? ([x, y]) => [ox + (x - x0) * k, oy + (y - y0) * ky] : ([x, y]) => [ox + (x - x0) * k, oy + (y2 - y) * ky];
  H2.k = Math.min(k, ky);
  return H2;
}
const yolD = n => 'M' + n.map(p => `${y1(p[0])} ${y1(p[1])}`).join('L') + 'Z';
const kesisir = (a, b) => a.x < b.x + b.width - 1 && a.x + a.width > b.x + 1 && a.y < b.y + b.height - 1 && a.y + a.height > b.y + 1;
function etiketKonumla(o, H2) {
  const { n } = o, y = SA.etiketYeri(n, betik.nesneler, nesneDurumu, betik.yAsagi);
  const [x, yy] = H2(y.nokta), kay = (darEkran() && n.kayDar) || y.kay;
  o.metin.setAttribute('text-anchor', y.hiza);
  o.metin.setAttribute('x', y1(x + kay[0])); o.metin.setAttribute('y', y1(yy + kay[1]));
  o.yer = y;
}
/* kay yazılmamış etiket, sahne sonunda görünecek başka bir etikete biniyorsa dışa doğru kaydırılır */
function etiketCakismasi() {
  const an = betik.sonlar[sahneNo];
  const dolu = [];
  const l = Array.from(D.nesneler.values()).filter(o => o.g && (o.tip === 'etiket' || o.tip === 'ayrac') && an.son.get(o.n.id) && an.son.get(o.n.id).g && o.g.style.display !== 'none');
  const sabit = o => o.tip === 'ayrac' || !o.yer || !o.yer.oto;
  for (const o of l.filter(sabit).concat(l.filter(x => !sabit(x)))) {
    let b = o.metin.getBBox();
    if (!sabit(o)) {
      const [nx, ny] = o.yer.yon, x = +o.metin.getAttribute('x'), y = +o.metin.getAttribute('y');
      for (let i = 1; i <= 14 && dolu.some(d => kesisir(b, d)); i++) {
        o.metin.setAttribute('x', y1(x + nx * 4 * i)); o.metin.setAttribute('y', y1(y + ny * 4 * i));
        b = o.metin.getBBox();
      }
    }
    dolu.push(b);
  }
}
function sekilCiz() {
  if (!D.svg) return;
  const W = D.svg.clientWidth, H = D.svg.clientHeight;
  if (!W || !H) return;
  const H2 = kameraDonusumu(W, H);
  const etiketler = [];
  for (const o of D.nesneler.values()) {
    if (!o.g) continue;
    const { n, s } = o;
    const gorunur = Math.max(s.op, s.gecici, o.tip === 'cizgi' && s.parla > 0 ? 1 : 0, o.tip === 'cokgen' && s.kenarParla > 0 ? 1 : 0);
    o.g.style.display = gorunur > 0.001 ? '' : 'none';
    if (gorunur <= 0.001) continue;
    if (o.model) {
      o.g.textContent = '';
      o.g.style.opacity = String(Math.max(s.gecici, s.op * s.ciz));
      SA.MODEL[o.tip].ciz(o, H2, MC);
      continue;
    }
    const kalinlik = n.birim ? sinirla(H2.k * 0.75, 1, 1.7) : 1;   // içe alınan diagram çizgileri ölçekle kalınlaşır
    if (o.desen) { const dk = sinirla(H2.k, 0.8, 2.2); o.desen.setAttribute('patternTransform', `scale(${y1(dk * 100) / 100}) rotate(45)`); }
    if (o.tip === 'cokgen') {
      // hayalet parça öteki şekillerin altında kalır (ortak kenar dolgun parçanın olur)
      const altta = s.hayalet > 0.5;
      if (altta !== !!o.altta) { o.altta = altta; D.geometri.insertBefore(o.g, altta ? D.geometri.firstChild : o.sonraki); }
      const taban = n.noktalar.map(p => H2(dunyaNoktasi(o, p)));
      const ekran = taban.map(([x, y]) => [x, y - s.kaldir]);
      const d = yolD(ekran);
      o.g.style.opacity = Math.max(s.op, s.kenarParla > 0 ? 1 : 0);
      const kalk = sinirla(s.kaldir / 4);
      o.golge.setAttribute('d', yolD(taban.map(([x, y]) => [x + 1.5, y + 3])));
      o.golge.style.opacity = 0.2 * kalk;
      o.dolgu.setAttribute('d', d);
      o.dolgu.setAttribute('fill', o.dolguRengi);
      o.dolgu.style.opacity = s.op > 0.001 ? s.dol * (n.dolguOpaklik || 1) * (1 - 0.85 * s.hayalet) : 0;
      o.hale.setAttribute('d', d); o.hale.style.opacity = s.parla * 0.6;
      o.kenar.setAttribute('d', d);
      o.kenar.setAttribute('stroke-width', y1((n.kalin || 2.2) * kalinlik));
      if (s.ciz < 0.999) cizdir(o.kenar, s.ciz);
      else {
        o.kenar.style.visibility = ''; o.kenar.style.strokeDashoffset = '';
        o.kenar.removeAttribute('pathLength');
        o.kenar.style.strokeDasharray = s.hayalet > 0.5 || n.kesik ? '7 6' : '';
      }
      o.kenar.style.opacity = s.op > 0.001 ? 1 - 0.35 * s.hayalet : 0;
      if (s.ciz > 0.001 && s.ciz < 0.999) {
        const L = o.kenar.getTotalLength(), P = o.kenar.getPointAtLength(L * s.ciz);
        o.ucu.setAttribute('cx', P.x); o.ucu.setAttribute('cy', P.y); o.ucu.style.display = '';
      } else o.ucu.style.display = 'none';
      const kenarBilgi = i => {
        const a = ekran[i % ekran.length], b = ekran[(i + 1) % ekran.length];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return { a, b, L };
      };
      const isaretOp = sinirla((s.ciz - 0.9) * 10) * (s.op > 0.001 ? 1 : 0);
      for (const p of o.paralel) {
        let { a, b, L } = kenarBilgi(p.i);
        if (b[0] < a[0] - 0.5 || (Math.abs(b[0] - a[0]) <= 0.5 && b[1] > a[1])) [a, b] = [b, a];
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let yol = '';
        for (let j = 0; j < (p.n || 1); j++) {
          const kayma = (j - ((p.n || 1) - 1) / 2) * 7;
          const mx = ara(a[0], b[0], 0.5) + ux * kayma, my = ara(a[1], b[1], 0.5) + uy * kayma;
          yol += `M${y1(mx - ux * 4 + uy * 5)} ${y1(my - uy * 4 - ux * 5)}L${y1(mx + ux * 3)} ${y1(my + uy * 3)}L${y1(mx - ux * 4 - uy * 5)} ${y1(my - uy * 4 + ux * 5)}`;
        }
        p.yol.setAttribute('d', yol); p.yol.style.opacity = isaretOp;
      }
      for (const p of o.esit) {
        const { a, b, L } = kenarBilgi(p.i), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let yol = '';
        for (let j = 0; j < (p.n || 1); j++) {
          const kayma = (j - ((p.n || 1) - 1) / 2) * 5;
          const mx = ara(a[0], b[0], 0.5) + ux * kayma, my = ara(a[1], b[1], 0.5) + uy * kayma;
          yol += `M${y1(mx - uy * 6)} ${y1(my + ux * 6)}L${y1(mx + uy * 6)} ${y1(my - ux * 6)}`;
        }
        p.yol.setAttribute('d', yol); p.yol.style.opacity = isaretOp;
      }
      for (const dk of o.dikler) {
        const N = ekran.length, v = ekran[dk.v % N], once = ekran[(dk.v + N - 1) % N], son = ekran[(dk.v + 1) % N];
        const birim = p => { const L = Math.hypot(p[0] - v[0], p[1] - v[1]) || 1, b = Math.min(9, L / 5); return [(p[0] - v[0]) / L * b, (p[1] - v[1]) / L * b]; };
        const [ax, ay] = birim(once), [bx, by] = birim(son);
        dk.yol.setAttribute('d', `M${y1(v[0] + ax)} ${y1(v[1] + ay)}l${y1(bx)} ${y1(by)}l${y1(-ax)} ${y1(-ay)}`);
        dk.yol.style.opacity = isaretOp;
      }
      if (s.kenarParla > 0.001) {
        const { a, b } = kenarBilgi(s.kenarNo);
        o.kenarHale.setAttribute('x1', a[0]); o.kenarHale.setAttribute('y1', a[1]); o.kenarHale.setAttribute('x2', b[0]); o.kenarHale.setAttribute('y2', b[1]);
      }
      o.kenarHale.style.opacity = s.kenarParla * 0.85;
    } else if (o.tip === 'cizgi') {
      const A = H2(dunyaNoktasi(o, n.a)), B = H2(dunyaNoktasi(o, n.b));
      const op = Math.max(s.op, s.gecici);
      const q = s.op > 0.001 ? s.ciz : 1;
      const uc = [ara(A[0], B[0], q), ara(A[1], B[1], q)];
      o.g.style.opacity = 1;
      for (const c of [o.cizgi, o.hale, o.alt].filter(Boolean)) { c.setAttribute('x1', A[0]); c.setAttribute('y1', A[1]); c.setAttribute('x2', uc[0]); c.setAttribute('y2', uc[1]); }
      o.cizgi.style.opacity = op * (q > 0.001 ? 1 : 0);
      if (o.alt) { o.alt.style.opacity = op * (q > 0.001 ? 1 : 0); o.alt.setAttribute('stroke-width', y1((n.kalin || 1.8) * kalinlik + 2.4)); }
      o.cizgi.setAttribute('stroke', s.parla > 0.02 ? karis(n.renk || 'ink', 'gold', s.parla) : renk(n.renk || 'ink'));
      o.cizgi.setAttribute('stroke-width', (n.kalin || 1.8) * kalinlik + 1.4 * s.parla);
      o.hale.style.opacity = s.parla * 0.7;
      if (o.dik) {
        const L = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1, ux = (A[0] - B[0]) / L, uy = (A[1] - B[1]) / L, b = Math.min(9, L / 5);
        o.dik.setAttribute('d', `M${y1(B[0] + ux * b)} ${y1(B[1] + uy * b)}l${y1(-uy * b)} ${y1(ux * b)}l${y1(-ux * b)} ${y1(-uy * b)}`);
        o.dik.style.opacity = op * sinirla((q - 0.9) * 10);
      }
    } else if (o.tip === 'etiket') {
      etiketKonumla(o, H2);
      etiketler.push(o);
    } else if (o.tip === 'ayrac') {
      const yer = SA.ayracYeri(n, betik.nesneler, nesneDurumu, betik.yAsagi);
      const son = betik.sonlar[sahneNo].son;
      const komsular = betik.nesneler.filter(x => x.tip === 'etiket' && son.get(x.id) && son.get(x.id).g);
      const ekPay = SA.ayracEkPay(n, betik.nesneler, nesneDurumu, betik.yAsagi, komsular, x => { const e = D.nesneler.get(x.id); return e.metin.getComputedTextLength(); });
      const A = H2(yer.A), B = H2(yer.B), kayma = 8 + ((n.seviye || 1) - 1) * 33 + ekPay, [nx, ny] = yer.yon;
      const duz = Math.abs(A[1] - B[1]) < 0.5 && ny > 0.99 && A[0] < B[0];
      const ek = n.kay || [0, 0];
      if (duz) { // yatay kenarın altı
        const yy = A[1] + kayma + ek[1];
        o.yol.removeAttribute('transform');
        o.yol.setAttribute('d', elAyrac(A[0] + 2 + ek[0], B[0] - 2 + ek[0], yy, 9, tohum(n.id)));
        o.metin.setAttribute('x', y1((A[0] + B[0]) / 2 + ek[0])); o.metin.setAttribute('y', y1(yy + 25));
        o.metin.setAttribute('text-anchor', 'middle');
      } else { // yerel koordinat: x = kenar boyunca, y = dışa
        let P = A, Q = B;
        if ((Q[0] - P[0]) * ny - (Q[1] - P[1]) * nx < 0) [P, Q] = [Q, P];
        const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L;
        const ox = P[0] + ek[0], oy = P[1] + ek[1];
        o.yol.setAttribute('transform', `matrix(${ux} ${uy} ${nx} ${ny} ${y1(ox)} ${y1(oy)})`);
        o.yol.setAttribute('d', elAyrac(2, L - 2, kayma, 9, tohum(n.id)));
        const mx = ox + ux * L / 2 + nx * (kayma + 15), my = oy + uy * L / 2 + ny * (kayma + 15);
        o.metin.setAttribute('x', y1(mx)); o.metin.setAttribute('y', y1(my + 5 + (ny > 0.7 ? 5 : ny < -0.7 ? -3 : 0)));
        o.metin.setAttribute('text-anchor', nx > 0.7 ? 'start' : nx < -0.7 ? 'end' : 'middle');
      }
      cizdir(o.yol, s.ciz);
      o.yol.setAttribute('stroke', s.parla > 0.02 ? karis(o.renk, 'gold', s.parla) : renk(o.renk));
      o.metin.setAttribute('fill', s.parla > 0.02 ? karis(o.renk, 'gold', s.parla) : renk(o.renk));
      o.metin.style.opacity = sinirla((s.ciz - 0.5) * 2);
      o.g.style.opacity = s.op;
    } else if (o.tip === 'cember') {
      const M = H2(dunyaNoktasi(o, n.merkez)), r = n.r * H2.k;
      for (const c of [o.dolgu, o.hale, o.kenar]) {
        c.setAttribute('cx', y1(M[0])); c.setAttribute('cy', y1(M[1] - s.kaldir));
        if (n.ry) { c.setAttribute('rx', y1(r)); c.setAttribute('ry', y1(Math.abs(H2([n.merkez[0], n.merkez[1] + n.ry])[1] - H2(n.merkez)[1]))); } else c.setAttribute('r', y1(r));
      }
      o.dolgu.setAttribute('fill', o.dolguRengi);
      o.dolgu.style.opacity = s.dol * (n.dolguOpaklik || 1);
      o.hale.style.opacity = s.parla * 0.6;
      o.kenar.setAttribute('stroke-width', y1((n.kalin || 2.2) * kalinlik));
      if (s.ciz < 0.999) cizdir(o.kenar, s.ciz);
      else { o.kenar.style.visibility = ''; o.kenar.style.strokeDashoffset = ''; o.kenar.removeAttribute('pathLength'); o.kenar.style.strokeDasharray = n.kesik ? '7 6' : ''; }
      o.g.style.opacity = s.op;
    } else {
      const [x, y] = H2(dunyaNoktasi(o, n.nokta));
      for (const c of [o.halka, o.nokta]) { c.setAttribute('cx', y1(x)); c.setAttribute('cy', y1(y)); }
      o.g.style.opacity = s.op;
    }
  }
  etiketCakismasi();
  for (const o of etiketler) {
    const { n, s } = o;
    o.metin.setAttribute('fill', s.parla > 0.02 ? karis(o.renk, 'gold', s.parla) : renk(o.renk));
    const b = o.metin.getBBox();
    o.zemin.setAttribute('x', y1(b.x - 4)); o.zemin.setAttribute('y', y1(b.y)); o.zemin.setAttribute('width', y1(b.width + 8)); o.zemin.setAttribute('height', y1(b.height));
    o.zemin.style.opacity = n.zeminsiz ? 0 : 0.82;
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2, buyume = 1 + 0.2 * s.parla;
    o.g.setAttribute('transform', `translate(${y1(cx)} ${y1(cy)}) scale(${buyume}) translate(${y1(-cx)} ${y1(-cy)})`);
    o.g.style.opacity = Math.max(s.op, s.gecici) * s.gecisOp;   // gecici: gizli etiketin kısa süre görünmesi
  }
  sekilIzleri(H2);
}
/* şekil etiketleri ve kenarları üzerindeki kalem izleri */
function sekilIzleri(H2) {
  for (const iz of D.izler.values()) {
    if (!iz.nesne) continue;
    const o = D.nesneler.get(iz.nesne);
    if (!iz.yollar) iz.yollar = [];
    const op = iz.op * (o.s ? o.s.op : 1);
    const yollar = [];
    const hedefMetin = o.model ? (iz.parca ? o.g.querySelector(`[data-parca="${iz.parca}"]`) : o.g) : o.metin;
    if (op > 0.001 && iz.kenar != null && o.tip === 'cokgen') {
      const N = o.n.noktalar.length, A = H2(dunyaNoktasi(o, o.n.noktalar[iz.kenar % N])), B = H2(dunyaNoktasi(o, o.n.noktalar[(iz.kenar + 1) % N]));
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      if (iz.tur === 'ustciz' || iz.tur === 'carpi') yollar.push(elCizgi(mx - 11, my - 11, mx + 11, my + 11, tohum(iz.id), 1), elCizgi(mx + 11, my - 11, mx - 11, my + 11, tohum(iz.id + 'b'), 1));
      else if (iz.tur === 'tik') yollar.push(duzgunYol([[mx - 10, my], [mx - 6, my + 3], [mx - 3, my + 8], [mx + 3, my - 1], [mx + 11, my - 10]]));
      else if (iz.tur === 'daire') yollar.push(elDaire(mx - 12, my - 10, 24, 20, tohum(iz.id)));
      else yollar.push(elCizgi(A[0], A[1], B[0], B[1], tohum(iz.id), 1.4));
    } else if (op > 0.001 && hedefMetin) {
      const b = hedefMetin.getBBox();
      if (iz.tur === 'daire') yollar.push(elDaire(b.x, b.y + 1, b.width, b.height - 2, tohum(iz.id)));
      else if (iz.tur === 'ustciz') yollar.push(elCizgi(b.x - 4, b.y + b.height * 0.62, b.x + b.width + 5, b.y + b.height * 0.42, tohum(iz.id), 1.2));
      else if (iz.tur === 'carpi') yollar.push(elCizgi(b.x + b.width + 6, b.y + 3, b.x + b.width + 20, b.y + 17, tohum(iz.id), 1), elCizgi(b.x + b.width + 20, b.y + 3, b.x + b.width + 6, b.y + 17, tohum(iz.id + 'b'), 1));
      else if (iz.tur === 'tik') { const x = b.x + b.width + 14, y = b.y + b.height / 2; yollar.push(duzgunYol([[x - 8, y], [x - 5, y + 3], [x - 2, y + 7], [x + 3, y - 1], [x + 9, y - 9]])); }
      else yollar.push(elCizgi(b.x - 1, b.y + b.height, b.x + b.width + 1, b.y + b.height + 1, tohum(iz.id), 1.1));
    }
    while (iz.yollar.length < yollar.length) iz.yollar.push(sv('path', { class: 'kalem', stroke: renk(iz.renk) }, D.izGrubu));
    iz.yollar.forEach((yol, i) => {
      yol.style.display = i < yollar.length ? '' : 'none';
      if (i >= yollar.length) return;
      yol.setAttribute('d', yollar[i]);
      cizdir(yol, sinirla(kalemHizi(iz.p) * yollar.length - i));
      yol.style.opacity = op;
    });
  }
}

/* ───────────────────────── şıklar ───────────────────────── */
function sikCiz() {
  for (const s of D.siklar) {
    if (!s) continue;
    const st = s.el.style;
    let zemin = karis('beyaz', 'elendi', s.elendi), cerceve = karis('cizgi', 'accent', s.odak);
    zemin = s.dogru > 0 ? karis(s.elendi > 0.5 ? 'elendi' : 'beyaz', 'successSoft', s.dogru) : zemin;
    if (s.dogru > 0) cerceve = karis(s.odak > 0.5 ? 'accent' : 'cizgi', 'success', s.dogru);
    if (s.hata > 0) { zemin = karis(s.elendi > 0.5 ? 'elendi' : 'beyaz', 'dangerSoft', s.hata); cerceve = karis(s.odak > 0.5 ? 'accent' : 'cizgi', 'danger', s.hata); }
    st.backgroundColor = zemin; st.borderColor = cerceve;
    const solukluk = Math.max(s.solgun * (s.dogru > 0.5 || s.hata > 0.5 ? 0.15 : 0.42), s.elendi * (1 - s.odak) * 0.22);
    st.opacity = String(y1((1 - solukluk) * 100) / 100);
    const golge = [];
    if (s.parla > 0.01) golge.push(`0 0 0 ${y1(6 * s.parla)}px ${rgba(s.parlaRenk, 0.38)}`);
    if (s.odak > 0.01) golge.push(`0 6px 18px ${rgba('accent', 0.2 * s.odak)}`, `0 0 0 ${y1(1.2 * s.odak)}px ${cerceve}`);
    st.boxShadow = golge.join(',');
    if (s.yuva) {
      const y = s.yuva, gucu = Math.max(y.parla, y.sabit);
      y.el.style.opacity = String(y.op);
      y.el.style.visibility = y.op > 0.001 ? '' : 'hidden';
      y.el.style.boxShadow = gucu > 0.01 ? `0 0 0 ${y1(2 * gucu + 4 * y.parla)}px ${rgba('cekirdek', 0.75 * gucu)}` : '';
      if (y.sabit > 0.5) y.el.classList.add('bos-kaldi');
    }
  }
}

/* ───────────────────────── metin üstü kalem izleri ───────────────────────── */
function izKatmani(kap) {
  let k = kap.querySelector(':scope > svg.iz-katmani');
  if (!k) k = sv('svg', { class: 'iz-katmani' }, kap);
  return k;
}
function izCiz() {
  for (const iz of D.izler.values()) {
    if (!iz.el) continue;
    if (!iz.el.isConnected) { (iz.yollar || []).forEach(p => p.remove()); D.izler.delete(iz.id); continue; }
    if (iz.tur === 'boya' || iz.tur === 'cekirdek') {
      const koyu = iz.tur === 'cekirdek';
      const renk = rgba(koyu ? 'cekirdek' : 'goldSoft', (koyu ? 0.85 : 0.9) * iz.op);
      iz.el.style.backgroundImage = `linear-gradient(${renk},${renk})`;
      iz.el.style.backgroundSize = `${y1(100 * kalemHizi(sinirla(koyu ? iz.p * 1.4 : iz.p)))}% ${koyu ? '86%' : '90%'}`;
      if (!koyu) continue;
    }
    const kap = iz.el.closest('.iz-kabi');
    const katman = izKatmani(kap);
    const dar = iz.el.closest('.sik.dar');
    const K = kap.getBoundingClientRect();
    const hukum = HUKUM.includes(iz.tur) && iz.el.hukumKabi;
    let rler = dar && !HUKUM.includes(iz.tur) ? [] : Array.from(iz.el.getClientRects()).filter(r => r.width > 1)
      .map(r => ({ x: r.left - K.left, y: r.top - K.top, w: r.width, h: r.height }));
    const katli = iz.el.closest('.kok-bandi.katli p');
    if (katli) { // katlanmış kök bandında görünmeyen satırlara iz çizilmez
      const g = katli.getBoundingClientRect();
      rler = rler.filter(r => r.y + K.top < g.bottom - 4);
    }
    if (hukum && rler.length) { // alıntının son satırının hizasında, sağ kenar boşluğunda
      const son = rler[rler.length - 1], P = hukum.getBoundingClientRect();
      rler = [{ x: P.right - K.left - 24, y: son.y, w: 24, h: son.h }];
    }
    // aynı satırdaki parçaları birleştir
    const satirlar = [];
    for (const r of rler) {
      const s = satirlar.find(q => Math.abs(q.y + q.h / 2 - (r.y + r.h / 2)) < r.h * 0.5);
      if (s) { const x2 = Math.max(s.x + s.w, r.x + r.w), y2 = Math.max(s.y + s.h, r.y + r.h); s.x = Math.min(s.x, r.x); s.y = Math.min(s.y, r.y); s.w = x2 - s.x; s.h = y2 - s.y; } else satirlar.push({ ...r });
    }
    const yollar = [];
    const ust = satirlar[0];
    if (ust) {
      if (iz.tur === 'daire') yollar.push({ d: elDaire(ust.x, ust.y + 1, ust.w, ust.h - 2, tohum(iz.id)), agirlik: 1 });
      else if (iz.tur === 'altcizgi' || iz.tur === 'cekirdek') {
        satirlar.forEach((r, i) => yollar.push({ d: elCizgi(r.x - 1, r.y + r.h - 0.5, r.x + r.w + 1, r.y + r.h + 0.5, tohum(iz.id + i), 1.1), agirlik: r.w }));
      } else if (iz.tur === 'ustciz') {
        satirlar.forEach((r, i) => yollar.push({ d: elCizgi(r.x - 3, r.y + r.h * 0.6, r.x + r.w + 4, r.y + r.h * 0.46, tohum(iz.id + i), 1.2), agirlik: r.w }));
      } else if (iz.tur === 'carpi') {
        const cx = hukum ? ust.x + ust.w / 2 : ust.x + ust.w - 17, cy = ust.y + Math.min(ust.h / 2, 20);
        const r = hukum ? 7 : 8;
        yollar.push({ d: elCizgi(cx - r, cy - r, cx + r, cy + r, tohum(iz.id), 1), agirlik: 1 }, { d: elCizgi(cx + r, cy - r, cx - r, cy + r, tohum(iz.id + 'b'), 1), agirlik: 1 });
      } else if (iz.tur === 'tik') {
        const cx = hukum ? ust.x + ust.w / 2 : ust.x + ust.w - 18, cy = ust.y + Math.min(ust.h / 2, 20);
        yollar.push({ d: duzgunYol([[cx - 9, cy], [cx - 5.5, cy + 3], [cx - 2.5, cy + 7], [cx + 2, cy - 1], [cx + 10, cy - 9]]), agirlik: 1 });
      }
    }
    iz.yollar = iz.yollar || [];
    while (iz.yollar.length < yollar.length) iz.yollar.push(sv('path', { class: `kalem kalem-${iz.tur}`, stroke: renk(iz.renk) }, katman));
    while (iz.yollar.length > yollar.length) iz.yollar.pop().remove();
    const toplam = yollar.reduce((a, b) => a + b.agirlik, 0) || 1;
    let gecen = 0;
    const ilerleme = iz.tur === 'cekirdek' ? sinirla((iz.p - 0.35) / 0.65) : iz.p;
    yollar.forEach((y, i) => {
      const yol = iz.yollar[i];
      yol.setAttribute('d', y.d);
      cizdir(yol, sinirla((kalemHizi(ilerleme) * toplam - gecen) / y.agirlik));
      yol.style.opacity = iz.op;
      gecen += y.agirlik;
    });
  }
}

/* ───────────────────────── şık → cümle bağları ───────────────────────── */
function bezNokta(P, s) {
  const u = 1 - s;
  return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * s * P[1][i] + 3 * u * s * s * P[2][i] + s * s * s * P[3][i]);
}
function bezDilim(P, a, b) {
  const ayir = (Q, s) => {
    const l = (x, z) => [ara(x[0], z[0], s), ara(x[1], z[1], s)];
    const q0 = l(Q[0], Q[1]), q1 = l(Q[1], Q[2]), q2 = l(Q[2], Q[3]), r0 = l(q0, q1), r1 = l(q1, q2), m = l(r0, r1);
    return [[Q[0], q0, r0, m], [m, r1, q2, Q[3]]];
  };
  if (b <= a + 0.0005) return '';
  const sol = ayir(P, b)[0];
  const Q = a > 0 ? ayir(sol, a / b)[1] : sol;
  return `M${y1(Q[0][0])} ${y1(Q[0][1])}C${y1(Q[1][0])} ${y1(Q[1][1])} ${y1(Q[2][0])} ${y1(Q[2][1])} ${y1(Q[3][0])} ${y1(Q[3][1])}`;
}
function bagCiz() {
  if (!D || !D.bagSvg) return;
  const K = D.bagAlani.getBoundingClientRect(), M = D.metinKutu && D.metinKutu.getBoundingClientRect(); // bilgi türünde metin kutusu yok
  const L = D.sikListesi.getBoundingClientRect();
  for (const b of D.baglar.values()) {
    if (b.kartlar) { kartBagCiz(b, K); continue; }
    const hedefler = b.kapsam === 'tum' ? [D.cumleler] : b.cumleler.map(c => [D.cumleler[c - 1]]);
    if (!b.g) {
      b.g = sv('g', { class: 'bag' }, D.bagSvg);
      b.kollar = hedefler.map(() => ({
        ayrac: sv('path', { class: 'bag-ayrac' }, b.g),
        yol1: sv('path', { class: 'bag-yol', stroke: renk(b.renk) }, b.g),
        yol2: sv('path', { class: 'bag-yol', stroke: renk(b.renk) }, b.g),
        uclar: sv('path', { class: 'bag-uc', stroke: renk(b.renk) }, b.g)
      }));
      b.nokta = sv('circle', { class: 'bag-nokta', r: 3.5, fill: renk(b.renk) }, b.g);
      if (b.kesik) for (const k of b.kollar) { k.yol1.setAttribute('stroke-dasharray', '8 6'); k.yol2.setAttribute('stroke-dasharray', '8 6'); }
      if (b.etiket) b.yazi = el('div', 'bag-etiket', D.bagAlani, b.etiket);
    }
    const kart = D.siklar[b.sik].el.getBoundingClientRect();
    const p = kalemHizi(b.p);
    let enAz = null, gorunurVar = false;
    b.kollar.forEach((kol, no) => {
      const rler = hedefler[no].flatMap(e => Array.from(e.getClientRects())).filter(r => r.width > 1);
      if (!rler.length) return;
      const ust = Math.min(...rler.map(r => r.top)), alt = Math.max(...rler.map(r => r.bottom));
      const gorunur = alt > M.top + 12 && ust < M.bottom - 12;
      gorunurVar = gorunurVar || gorunur;
      const cu = sinirla(ust, M.top + 7, M.bottom - 7), ca = sinirla(alt, M.top + 7, M.bottom - 7);
      const ex = M.right - 10 - K.left, ey = (cu + ca) / 2 - K.top;
      const yan = kart.left >= M.right - 4;
      let P;
      if (yan) {
        const S = [kart.left - K.left - 1, kart.top + kart.height / 2 - K.top], E = [ex + 5, ey];
        const dx = Math.max(36, (S[0] - E[0]) * 0.55);
        P = [S, [S[0] - dx, S[1]], [E[0] + dx, E[1]], E];
      } else {
        const S = [kart.right - K.left, kart.top + kart.height / 2 - K.top], E = [ex + 4, ey];
        const sag = Math.max(S[0], E[0]) + 21;
        P = [S, [sag, S[1]], [sag, E[1]], E];
      }
      enAz = P[0];
      if (b.etiket && no === 0) {
        let s0 = 0.5, gy = 0;
        if (!yan) { // telefonda kopma, metin kutusu ile şıklar arasındaki boşlukta
          gy = (M.bottom + L.top) / 2 - K.top;
          let a = 0, z = 1;
          for (let i = 0; i < 24; i++) { const m = (a + z) / 2; if (bezNokta(P, m)[1] > gy) a = m; else z = m; }
          s0 = (a + z) / 2;
        }
        let boy = 0; for (let i = 1; i <= 20; i++) { const a = bezNokta(P, (i - 1) / 20), z = bezNokta(P, i / 20); boy += Math.hypot(z[0] - a[0], z[1] - a[1]); }
        const g = ((yan ? 34 : 11) * yumusak(b.kopma)) / Math.max(60, boy);
        kol.yol1.setAttribute('d', bezDilim(P, 0, Math.min(p, s0 - g)));
        kol.yol2.setAttribute('d', p > s0 + g ? bezDilim(P, s0 + g, p) : '');
        const uc = [];
        if (b.kopma > 0.02) {
          for (const s of [s0 - g, s0 + g]) {
            const a = bezNokta(P, s), z = bezNokta(P, s + 0.012), l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1;
            const nx = -(z[1] - a[1]) / l * 7, ny = (z[0] - a[0]) / l * 7;
            uc.push(`M${y1(a[0] - nx)} ${y1(a[1] - ny)}L${y1(a[0] + nx)} ${y1(a[1] + ny)}`);
          }
        }
        kol.uclar.setAttribute('d', uc.join(''));
        const m = bezNokta(P, s0);
        b.yazi.style.opacity = String(b.op * sinirla((b.kopma - 0.2) / 0.8));
        const w = b.yazi.offsetWidth, h = b.yazi.offsetHeight;
        const x = yan ? m[0] - w / 2 : m[0] - w - 14, yy = yan ? m[1] - h / 2 : gy - h / 2;
        b.yazi.style.transform = `translate(${y1(x)}px, ${y1(yy)}px) scale(${y1((0.8 + 0.2 * yumusak(b.kopma)) * 100) / 100})`;
      } else {
        kol.yol1.setAttribute('d', bezDilim(P, 0, p));
        kol.yol2.setAttribute('d', '');
        kol.uclar.setAttribute('d', '');
      }
      const x = ex + 1;
      kol.ayrac.setAttribute('d', `M${y1(x - 4)} ${y1(cu - K.top + 3)}Q${y1(x + 4)} ${y1(cu - K.top + 3)} ${y1(x + 4)} ${y1(cu - K.top + 10)}L${y1(x + 4)} ${y1(ca - K.top - 10)}Q${y1(x + 4)} ${y1(ca - K.top - 3)} ${y1(x - 4)} ${y1(ca - K.top - 3)}`);
      kol.ayrac.style.opacity = String(gorunur ? sinirla((b.p - 0.75) * 4) : 0);
    });
    if (enAz) { b.nokta.setAttribute('cx', y1(enAz[0])); b.nokta.setAttribute('cy', y1(enAz[1])); }
    b.nokta.style.display = p > 0.001 && enAz ? '' : 'none';
    // kanıtı görüş dışında kalan soluk iz gizlenir; etkin bağ yarı görünür kalır
    b.g.style.opacity = String(b.op * (gorunurVar ? 1 : b.op < 0.5 ? 0 : 0.45));
  }
}

/* şıktan kanıt panosundaki kartlara: oklar sırayla çizilir */
function kartBagCiz(b, K) {
  if (!b.g) {
    b.g = sv('g', { class: 'bag' }, D.bagSvg);
    b.kollar = b.kartlar.map(() => ({ yol: sv('path', { class: 'bag-yol', stroke: renk(b.renk) }, b.g), uc: sv('path', { class: 'bag-uc', stroke: renk(b.renk) }, b.g) }));
    b.nokta = sv('circle', { class: 'bag-nokta', r: 3.5, fill: renk(b.renk) }, b.g);
  }
  const sik = D.siklar[b.sik].el.getBoundingClientRect(), P0 = D.pano.getBoundingClientRect();
  const yan = sik.left >= P0.right - 4, n = b.kartlar.length;
  let bas = null, gorunurVar = false, yazilar = null;
  b.kartlar.forEach((id, i) => {
    const o = nesne(id), r = o.ic.getBoundingClientRect(), kol = b.kollar[i];
    const gorunur = r.width > 1 && o.s.op > 0.05 && (!o.gorsel || nesne('S').s.op > 0.05);
    gorunurVar = gorunurVar || gorunur;
    const p = kalemHizi(sinirla(b.p * n - i));
    let S, E, d, yon;
    const sira = (i - (n - 1) / 2) * 7; // aynı karttan çıkan uçlar üst üste binmesin
    if (yan) {
      S = [sik.left - K.left - 1, sik.top + sik.height / 2 - K.top + sira]; E = [r.right - K.left + 3, r.top + r.height / 2 - K.top];
      const dx = Math.max(30, (S[0] - E[0]) * 0.55);
      d = [S, [S[0] - dx, S[1]], [E[0] + dx, E[1]], E]; yon = -dx;
    } else {
      S = [sik.right - K.left, sik.top + sik.height / 2 - K.top + sira]; E = [r.right - K.left + 3, r.top + r.height / 2 - K.top];
      const sag = Math.max(S[0], E[0]) + 16 + i * 4;
      d = [S, [sag, S[1]], [sag, E[1]], E]; yon = E[0] - sag;
    }
    bas = bas || S;
    let u = yon < 0 ? 1 : -1;
    /* uzun çizgi bir kartın ya da şıkkın yazısının üstünden geçecekse yerine kısa bağ: hedefin yanında kısa bir ok */
    if (gorunur) {
      yazilar = yazilar || SA.yaziKutulari();
      const kesiyor = () => SA.egriKesiyor(t => bezNokta(d, t), K, yazilar);
      if (kesiyor()) {
        for (u of [1, -1]) { // önce hedefin sağına, orada da yazı varsa soluna
          const uc = u > 0 ? r.right - K.left + 3 : r.left - K.left - 3, y = E[1];
          d = [[uc + 24 * u, y], [uc + 16 * u, y], [uc + 8 * u, y], [uc, y]];
          if (!kesiyor()) break;
        }
        E = d[3];
      }
    }
    kol.yol.setAttribute('d', gorunur ? bezDilim(d, 0, p) : '');
    kol.uc.setAttribute('d', gorunur && p > 0.95 ? `M${y1(E[0] + 8 * u)} ${y1(E[1] - 5)}L${y1(E[0])} ${y1(E[1])}L${y1(E[0] + 8 * u)} ${y1(E[1] + 5)}` : '');
  });
  if (bas) { b.nokta.setAttribute('cx', y1(bas[0])); b.nokta.setAttribute('cy', y1(bas[1])); }
  b.nokta.style.display = b.p > 0.001 && bas && gorunurVar ? '' : 'none';
  b.g.style.opacity = String(b.op);
}

/* ───────────────────────── kaydırma ───────────────────────── */
function gorunurKonum(kutu, hedef) {
  const K = kutu.getBoundingClientRect(), r = hedef.getBoundingClientRect(), pay = 12;
  const ust = r.top - K.top + kutu.scrollTop, alt = r.bottom - K.top + kutu.scrollTop, h = kutu.clientHeight;
  let s = kutu.scrollTop;
  if (ust - pay < s) s = ust - pay;
  else if (alt + pay > s + h) s = Math.min(ust - pay, alt + pay - h);
  return sinirla(s, 0, Math.max(0, kutu.scrollHeight - h));
}
function kaydirici(hedef) { // metin kutusunda hedefi görünür kılan ara değer
  if (!D.metinKutu || !hedef || !D.metinKutu.contains(hedef)) return () => {};
  let ilk = null, son = 0;
  return p => {
    if (ilk === null) { ilk = D.metinKutu.scrollTop; son = gorunurKonum(D.metinKutu, hedef); D.izlenen = hedef; }
    D.metinKutu.scrollTop = ara(ilk, son, yumusak(sinirla(p * 1.6)));
  };
}

/* ───────────────────────── uçuş ───────────────────────── */
function ucusKur(kaynak, hedef, metin) {
  const r0 = kaynak.getBoundingClientRect();
  const f0 = parseFloat(getComputedStyle(kaynak).fontSize) || 16;
  const d = el('div', 'ucan', $('#ucusKatmani'), metin);
  if (hedef.classList && hedef.classList.contains('kesir')) { // kesir üst üste yazımıyla uçar, «34» diye düzleşmez
    const kopya = hedef.cloneNode(true);
    kopya.classList.remove('bekliyor'); kopya.removeAttribute('style');
    d.textContent = ''; d.appendChild(kopya);
  }
  return {
    guncelle(q) {
      const r1 = hedef.getBoundingClientRect(), f1 = parseFloat(getComputedStyle(hedef).fontSize) || 16;
      const a = [r0.left + r0.width / 2, r0.top + r0.height / 2], b = [r1.left + r1.width / 2, r1.top + r1.height / 2];
      const uzak = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const c = [(a[0] + b[0]) / 2, Math.max(24, Math.min(a[1], b[1]) - Math.min(70, uzak * 0.22))];
      const u = 1 - q, x = u * u * a[0] + 2 * u * q * c[0] + q * q * b[0], y = u * u * a[1] + 2 * u * q * c[1] + q * q * b[1];
      const olcek = ara(f0, f1, q) / f1 * (1 + 0.35 * Math.sin(Math.PI * q));
      d.style.fontSize = f1 + 'px';
      d.style.transform = `translate(${y1(x)}px, ${y1(y)}px) translate(-50%, -50%) scale(${y1(olcek * 100) / 100})`;
    },
    gizle() { d.style.display = 'none'; },
    kaldir() { d.remove(); }
  };
}

/* ───────────────────────── hedef çözümü ───────────────────────── */
function nesne(id) { const o = D.nesneler.get(id); if (!o) throw new Error(`Sahne nesnesi yok: ${id}`); return o; }
function alintiEl(h) { const e = D.alintilar.get(alintiAnahtari(h)); if (!e) throw new Error(`Alıntı yok: ${h.alan} «${h.alinti}»`); return e; }
function cumleEl(n) { const e = D.cumleler[n - 1]; if (!e) throw new Error(`Cümle yok: ${n}`); return e; }
function satir(id) { const s = D.satirlar.get(id); if (!s) throw new Error(`Tahta satırı yok: ${id}`); return s; }
function sikAl(i) { const s = D.siklar[i]; if (!s) throw new Error(`Şık yok: ${i}`); return s; }
function ogeEl(h) { // uçuş kaynağı / hedefi, parıltı hedefi
  if (h.satir) {
    const s = satir(h.satir);
    if (!h.parca) return [s.el];
    return dizi(h.parca).map(p => { const e = s.harita.get(p); if (!e) throw new Error(`Satır parçası yok: ${h.satir}.${p}`); return e; });
  }
  if (h.cip) { const c = D.cipler.get(h.cip); if (!c) throw new Error(`Çip yok: ${h.cip}`); return [h.parca ? c.harita.get(h.parca) : c.el]; }
  if (h.alinti) return [alintiEl(h)];
  if (h.cumle) return [cumleEl(h.cumle)];
  if (h.bilgi) {
    return dizi(h.bilgi).map(id => {
      const o = nesne(id);
      if (!h.not) return o.ic;
      const n = D.notlar.get(h.not); if (!n) throw new Error(`Kart notu yok: ${h.not}`); return n.notEl;
    });
  }
  if (h.sik != null && !h.nesne) return [sikAl(h.sik).el];
  if (h.nesne) {
    const o = nesne(h.nesne);
    if (o.gorsel) return [o.yaziEl || o.ic]; // görsel parçası: yazısı varsa yazı (uçuş kaynağı), yoksa bölgesi
    if (o.model) { if (!h.parca) return [o.g]; const e = o.g.querySelector(`[data-parca="${h.parca}"]`); if (!e) throw new Error(`Model parçası görünmüyor: ${h.nesne}.${h.parca}`); return [e]; }
    if (h.parca) { const e = o.parcaEl.get(h.parca); if (!e) throw new Error(`Nesne parçası yok: ${h.nesne}.${h.parca}`); return [e]; }
    return [o.metin || o.ic];
  }
  throw new Error('Çözülemeyen hedef: ' + JSON.stringify(h));
}
/* Uçuşun kaynak öğesi. Anında kurulumda (atlama) uçuş çizilmez; modelin parçaları o sırada henüz
   boyanmadığı için model kaynağı aranmaz. */
function kaynakEl(h, aninda) {
  if (aninda && h.nesne && nesne(h.nesne).model) return null;
  return ogeEl(h)[0];
}
/* goster / gizle için ayarlanabilir değerler */
function ayarlar(h, hedefDeger) {
  const l = [];
  if (h === 'tahta') throw new Error('tahta hedefi ayrıca işlenir');
  if (h.yuvalar) D.siklar.forEach(s => l.push({ al: () => s.yuva.op, ata: v => { s.yuva.op = v; } }));
  for (const id of dizi(h.nesne).concat(dizi(h.bilgi))) {
    const o = nesne(id);
    if (o.kutu) {
      if (h.parca) l.push({ al: () => o.s.parcalar[h.parca] || 0, ata: v => { o.s.parcalar[h.parca] = v; htmlNesneCiz(o); } });
      else l.push({ al: () => o.s.op, ata: v => { o.s.op = v; htmlNesneCiz(o); } });
    } else {
      const oz = h.ozellik === 'dolgu' ? 'dol' : h.ozellik === 'hayalet' ? 'hayalet' : 'op';
      // hiç çizilmemiş bir şekil nesnesi «goster» ile bütün olarak (çevre ve dolgu) belirir
      const butun = oz === 'op' && hedefDeger > 0 && !o.cizildi;
      l.push({
        al: () => o.s[oz],
        ata: v => {
          o.s[oz] = v;
          if (butun && v > 0) { o.s.ciz = 1; if (o.tip === 'cokgen' || o.tip === 'cember') o.s.dol = Math.max(o.s.dol, v); }
        }
      });
      if (oz === 'op' && hedefDeger > 0) o.cizildi = true;
    }
  }
  for (const id of dizi(h.iz)) {
    const x = D.izler.get(id) || D.baglar.get(id) || D.notlar.get(id) || D.oklar.get(id);
    if (!x) throw new Error(`İz yok: ${id}`);
    l.push({
      al: () => x.op,
      ata: v => { x.op = v; if (x.notEl) { x.notEl.style.opacity = String(v); x.notEl.style.display = v <= 0.001 ? 'none' : ''; } }
    });
  }
  if (h.alinti) { const e = alintiEl(h); l.push({ al: () => (e.style.opacity === '' ? 1 : +e.style.opacity), ata: v => { e.style.opacity = String(v); } }); }
  if (!l.length) throw new Error('Boş hedef: ' + JSON.stringify(h));
  return l;
}

/* ───────────────────────── tahta ───────────────────────── */
function satirOlustur(tanim, eskiyi) {
  const kap = $('#tahtaSatirlar');
  if (eskiyi) kap.querySelectorAll('.satir').forEach(s => s.classList.add('eski'));
  const kutu = el('div', 'satir ' + (tanim.renk || ''), kap);
  const ic = el('span', 'satir-ic', kutu);
  const harita = new Map();
  htmlParcalar(ic, tanim.parcalar, harita);
  for (const [k, e] of harita) if (D.ucusHedefleri.has(tanim.id + '.' + k)) e.classList.add('bekliyor');
  const kayit = { el: kutu, ic, harita };
  D.satirlar.set(tanim.id, kayit);
  const hepsi = kap.querySelectorAll('.satir');
  for (let i = 0; i < hepsi.length - TAHTA_SINIRI; i++) hepsi[i].remove();
  return kayit;
}
const yazilma = (e, p) => { e.style.clipPath = p >= 0.999 ? '' : `inset(-30% ${y1(100 * (1 - p))}% -30% -4%)`; };

/* ───────────────────────── eylem sözlüğü (TASARIM §5.2) ───────────────────────── */
/* goster / ciz hedefinden veri kartlarını ayırır */
function veriAyir(a, hedefDeger) {
  const ucanlar = new Set(a.ucuslar.map(u => u.bilgi));
  const kalan = Object.assign({}, a.hedef);
  for (const k of ['nesne', 'bilgi']) { if (kalan[k] != null) { kalan[k] = dizi(kalan[k]).filter(id => !ucanlar.has(id)); if (!kalan[k].length) delete kalan[k]; } }
  return SA.EK.veriGelisi(a, Object.keys(kalan).length ? gecis({ hedef: kalan }, hedefDeger, a.sure ?? 1.1) : null);
}
/* kalem izi için: karttaki yazı ya da kart notu; HTML nesnesinin parçası */
const kartHedefi = h => { if (h.not) return ogeEl(h)[0]; const o = nesne(dizi(h.bilgi)[0]); return o.metinEl || o.ic; };
function htmlHedefi(h) {
  const o = nesne(h.nesne);
  if (h.parca) { const e = o.parcaEl.get(h.parca); if (!e) throw new Error(`Nesne parçası yok: ${h.nesne}.${h.parca}`); return e.querySelector('.cs-yazi') || e; }
  return o.metinEl || o.ic;
}
const EYLEMLER = {
  goster(a) { return a.ucuslar ? veriAyir(a, a.opaklik ?? 1) : gecis(a, a.opaklik ?? 1, a.sure ?? 0.3); },
  gizle(a) {
    if (a.hedef === 'tahta') {
      let eski = [];
      return {
        sure: a.sure ?? 0.3,
        basla() { eski = Array.from($('#tahtaSatirlar').querySelectorAll('.satir')); if ($('#tahtaBaslik').textContent) eski.push($('#tahtaBaslik')); },
        guncelle(p) { eski.forEach(e => { e.style.opacity = String(1 - yumusak(p)); }); },
        bitir() { eski.forEach(e => { if (e.id === 'tahtaBaslik') { e.textContent = ''; e.style.opacity = ''; } else e.remove(); }); }
      };
    }
    return gecis(a, a.opaklik ?? 0, a.sure ?? 0.3);
  },
  ciz(a) {
    let hedefler = [];
    if (a.hedef && a.hedef.sekil && !betik.gorsel) { // paketten gelen şeklin tamamı: çevreler, sonra dolgu, sonra etiketler
      return {
        sure: a.sure ?? 1.6,
        basla() {
          hedefler = betik.iceAlinan.map(nesne);
          for (const o of hedefler) { o.s.op = o.tip === 'etiket' ? 0 : 1; o.s.ciz = o.tip === 'etiket' ? 1 : 0; o.cizildi = true; }
        },
        guncelle(p) {
          for (const o of hedefler) {
            if (o.tip === 'etiket') o.s.op = sinirla((p - 0.75) / 0.25);
            else { o.s.ciz = kalemHizi(sinirla(p / 0.7)); o.s.dol = sinirla((p - 0.6) / 0.25); }
          }
        }
      };
    }
    if (a.ucuslar) return veriAyir(a, 1);
    const idler = a.hedef ? dizi(a.hedef.nesne).concat(dizi(a.hedef.bilgi)) : [];
    if (a.hedef && (a.hedef.bilgi || (betik.nesneler || []).some(n => idler.includes(n.id) && (SA.HTML_TIPLERI.includes(n.tip) || n.tip === 'gorsel' || n.tip === 'gorsel-oge')))) return gecis(a, 1, a.sure ?? (betik.gorsel ? 0.9 : 0.5));
    return {
      sure: a.sure ?? 0.7,
      basla() {
        hedefler = dizi(a.hedef.nesne).map(nesne);
        for (const o of hedefler) if (o.tip !== 'ok') { o.s.op = 1; o.s.ciz = 0; o.cizildi = true; }
      },
      guncelle(p) {
        for (const o of hedefler) {
          if (o.tip === 'ok') { o.cizim[a.yon === 'ters' ? 'ters' : 'ileri'] = kalemHizi(p); htmlNesneCiz(o.sahip); } else o.s.ciz = kalemHizi(p);
        }
      }
    };
  },
  tasi(a) {
    let o, ilk;
    return {
      sure: a.sure ?? 0.7,
      basla() { o = nesne(a.hedef.nesne); ilk = { kaldir: o.s.kaldir, dx: o.s.dx, dy: o.s.dy }; },
      guncelle(p) {
        const e = yumusak(p);
        if (a.kaldir != null) o.s.kaldir = ara(ilk.kaldir, a.kaldir, e);
        if (a.kay) { o.s.dx = ara(ilk.dx, ilk.dx + a.kay[0], e); o.s.dy = ara(ilk.dy, ilk.dy + a.kay[1], e); }
      }
    };
  },
  dondur(a) {
    let o, aci0, kaldir0;
    return {
      sure: a.sure ?? 1.6,
      basla() { o = nesne(a.hedef.nesne); o.s.merkez = a.merkez; aci0 = o.s.aci; kaldir0 = o.s.kaldir; },
      guncelle(p) {
        const aci1 = aci0 + a.aci;
        o.s.aci = ara(aci0, aci1, yumusak(p));
        if (a.otur !== false) o.s.kaldir = kaldir0 * (1 - sinirla((p - 0.82) / 0.18));
        if (a.sigdir !== false && o.n.noktalar) D.takip = p < 1 ? { o, aci0, aci1, p } : null;
      },
      bitir() { D.takip = null; }
    };
  },
  kamera(a) {
    let ilk;
    return {
      sure: a.sure ?? 0.9,
      basla() { ilk = JSON.parse(JSON.stringify(D.kamera)); },
      guncelle(p) {
        const e = yumusak(p), son = a.kamera, gecir = (x, z) => { const y = {}; for (const k of ['kutu', 'bosluk']) y[k] = x[k].map((v, i) => ara(v, z[k][i], e)); return y; };
        Object.assign(D.kamera, gecir(ilk, son));
        if (son.dar) D.kamera.dar = Object.assign(gecir(ilk.dar || son.dar, son.dar), { model: son.dar.model }); else delete D.kamera.dar;
      }
    };
  },
  vurgula(a) {
    if (Object.prototype.hasOwnProperty.call(a, 'odak')) { // bir şıkkı öne çıkar
      let ilk, sonenler = [], kaydirKanit = () => {};
      return {
        sure: a.sure ?? 0.4,
        basla() {
          if (a.odak !== null) sikAl(a.odak);
          D.odak = a.odak;
          ilk = D.siklar.map(s => ({ odak: s.odak, solgun: s.solgun }));
          D.siklar.forEach((s, i) => { s.el.classList.toggle('dar', a.odak !== null && i !== a.odak); s.el.classList.toggle('odakli', i === a.odak); });
          // odak başka bir şıkka geçince önceki şıkkın boyası, çekirdeği, bağı ve alt çizgisi soluk ize döner
          if (a.odak !== null) {
            sonenler = Array.from(D.izler.values()).filter(x => ['boya', 'cekirdek', 'altcizgi'].includes(x.tur) && x.sahibi != null && x.sahibi !== a.odak)
              .concat(Array.from(D.baglar.values()).filter(b => b.sahibi !== a.odak))
              .filter(x => x.op > SA.SOLUK).map(x => ({ x, op: x.op }));
          }
          // öne çıkan şıkkın daha önce bağlandığı kanıt cümlesi görünür olsun
          const bag = Array.from(D.baglar.values()).find(b => b.sik === a.odak && !b.etiket && !b.kartlar);
          if (bag) kaydirKanit = kaydirici(cumleEl(bag.kapsam === 'tum' ? 1 : bag.cumleler[0]));
        },
        guncelle(p) {
          kaydirKanit(p);
          const e = yumusak(p);
          D.siklar.forEach((s, i) => { s.odak = ara(ilk[i].odak, i === a.odak ? 1 : 0, e); s.solgun = ara(ilk[i].solgun, a.odak !== null && i !== a.odak ? 1 : 0, e); });
          for (const k of sonenler) k.x.op = ara(k.op, SA.SOLUK, e);
        }
      };
    }
    if (a.kalici) { // kalıcı renk durumu
      let ata, ilk;
      return {
        sure: a.sure ?? 0.4,
        basla() {
          if (a.hedef.sik != null) { const s = sikAl(a.hedef.sik); ilk = s.hata; ata = v => { s.hata = v; }; }
          else { const y = sikAl(a.hedef.yuva).yuva; ilk = y.sabit; ata = v => { y.sabit = v; y.parla = nabiz(v); }; }
        },
        guncelle(p) { ata(ara(ilk, a.kapat ? 0 : 1, yumusak(p))); }
      };
    }
    let uygula, kaydir = () => {};
    return {
      sure: a.sure ?? 1.1,
      basla() {
        const hedefler = dizi(a.hedefler || a.hedef);
        const isler = [];
        const metinde = hedefler.find(h => h.alinti && h.alan === 'baglam');
        if (metinde) kaydir = kaydirici(alintiEl(metinde));
        for (const h of hedefler) {
          if (h.sik != null && !h.alinti) { const s = sikAl(h.sik); s.parlaRenk = a.renk || 'accent'; isler.push(v => { s.parla = v; }); continue; }
          if (h.nesne && h.kenar != null) { // çokgenin bir kenarı
            const o = nesne(h.nesne);
            isler.push(v => { o.s.kenarNo = h.kenar; o.s.kenarParla = v; });
            continue;
          }
          if (h.bilgi && !h.alinti && !h.not) { for (const id of dizi(h.bilgi)) { const o = nesne(id); isler.push(v => { o.s.parla = v; if (!o.gorsel) htmlNesneCiz(o); }); } continue; }
          if (h.nesne) {
            for (const id of dizi(h.nesne)) {
              const o = nesne(id);
              if (o.gorsel) isler.push(v => { o.s.parla = v; o.s.parlaRenk = a.renk; });
              else if (o.model && h.parca != null) for (const p of dizi(h.parca)) isler.push(v => { o.s.parlaParca[p] = v; });
              else if (o.g) isler.push(v => { o.s.parla = v; if (a.gecici) o.s.gecici = Math.min(1, v * 1.6); });
              else if (o.tip === 'bilgi' && !h.parca) isler.push(v => { o.s.parla = v; htmlNesneCiz(o); });
              else for (const e of ogeEl({ nesne: id, parca: h.parca })) isler.push(v => parlatHtml(e, v, a.renk || 'gold'));
            }
            continue;
          }
          for (const e of ogeEl(h)) isler.push(v => parlatHtml(e, v, a.renk || 'gold'));
        }
        uygula = v => isler.forEach(f => f(v));
      },
      guncelle(p) { const tekrar = a.tekrar || 1; kaydir(p); uygula(p >= 1 ? 0 : Math.pow(Math.abs(Math.sin(Math.PI * p * tekrar)), 0.7)); }
    };
  },
  isaretle(a) {
    let iz, kaydir;
    const h0 = a.hedef || {}, gorselKimligi = [].concat(h0.nesne || [], h0.bilgi || []);
    if ((a.tur === 'boya' || a.tur === 'cekirdek') && !h0.alinti && betik.gorsel && gorselKimligi.length && gorselKimligi.every(id => /^S(\.|$)/.test(id))) {
      let l = []; // paket görselinde boyama: bölge kalıcı olarak boyanır
      return { sure: a.sure ?? 0.9, basla() { l = gorselKimligi.map(nesne); }, guncelle(p) { const q = yumusak(p); l.forEach(o => { o.s.boya = q; o.s.boyaRenk = a.renk; }); } };
    }
    return {
      sure: a.sure ?? (a.tur === 'boya' ? 1.1 : a.tur === 'cekirdek' ? 0.8 : 0.55),
      basla() {
        const h = a.hedef, id = a.id || 'oto' + (++D.otoIz);
        iz = { id, tur: a.tur, renk: a.renk || (a.tur === 'tik' ? 'success' : a.tur === 'carpi' ? 'danger' : 'gold'), p: 0, op: 1 };
        iz.sahibi = a.sahibi ?? (h.sik != null ? h.sik : D.odak);
        if (h.nesne && nesne(h.nesne).g) { iz.nesne = h.nesne; if (h.kenar != null) iz.kenar = h.kenar; if (h.parca) iz.parca = h.parca; }
        else if (h.alinti) iz.el = alintiEl(h);
        else if (h.nesne) iz.el = htmlHedefi(h);
        else if (h.bilgi && betik.gorsel && /^S(\.|$)/.test(dizi(h.bilgi)[0])) iz.el = htmlHedefi({ nesne: dizi(h.bilgi)[0] });
        else if (h.bilgi) iz.el = kartHedefi(h);
        else if (h.cumle) iz.el = cumleEl(h.cumle);
        else if (h.sik != null) iz.el = sikAl(h.sik).el;
        else throw new Error('isaretle hedefi çözülemedi');
        D.izler.set(id, iz);
        kaydir = kaydirici(iz.el && (iz.el.closest('.cumle') && a.tur === 'cekirdek' ? iz.el.closest('.cumle') : iz.el));
      },
      guncelle(p) { iz.p = p; kaydir(p); }
    };
  },
  uc(a) {
    let ucus = null, hedef;
    return {
      sure: a.sure ?? 0.85,
      basla(aninda) {
        hedef = ogeEl(a.hedef)[0];
        const kaynak = kaynakEl(a.kaynak, aninda);
        if (!hedef || (!aninda && !kaynak)) throw new Error('uçuşun kaynağı ya da hedefi yok: ' + JSON.stringify(a.kaynak));
        if (!aninda) ucus = ucusKur(kaynak, hedef, hedef.textContent);
      },
      guncelle(p) {
        const q = sinirla(p / 0.84);
        if (ucus) ucus.guncelle(yumusak(q));
        if (p >= 0.84) { hedef.classList.remove('bekliyor'); if (ucus) ucus.gizle(); parlatHtml(hedef, nabiz((p - 0.84) / 0.16), 'gold'); }
      },
      bitir() { if (ucus) ucus.kaldir(); hedef.classList.remove('bekliyor'); parlatHtml(hedef, 0, 'gold'); }
    };
  },
  yaz(a) {
    let e;
    return {
      sure: a.sure ?? (a.baslik ? 0.3 : sinirla((a.grup ? 6 : duzParca(a.satir.parcalar).length) / 24, 0.35, 0.8)),
      basla() {
        if (a.baslik) { e = $('#tahtaBaslik'); e.textContent = a.baslik; e.style.opacity = '0'; return; }
        if (a.grup) { e = satir(a.satir).harita.get('@' + a.grup); e.classList.remove('grup-gizli'); } else e = satirOlustur(a.satir, false).el;
        if (a.gerekce) el('span', 'gerekce', e.closest('.satir') || e, a.gerekce);
        yazilma(e, 0);
      },
      guncelle(p) { if (a.baslik) e.style.opacity = String(p); else yazilma(e, p); }
    };
  },
  donustur(a) {
    if (a.hedef && a.hedef.nesne) { // sahne etiketinin yeni biçimi
      let o, degisti = false;
      return {
        sure: a.sure ?? 0.7,
        basla() { o = nesne(a.hedef.nesne); },
        guncelle(p) {
          if (p >= 0.45 && !degisti) { degisti = true; o.parcalar = [a.metin]; o.renk = a.renk || o.renk; etiketMetni(o); }
          o.s.gecisOp = p < 0.45 ? 1 - p / 0.45 : sinirla((p - 0.45) / 0.3);
          o.s.parla = p > 0.45 ? nabiz((p - 0.45) / 0.55) * 0.9 : 0;
        }
      };
    }
    let kayit;
    return {
      sure: a.sure ?? 0.7,
      basla() { kayit = satirOlustur(a.satir, true); if (a.gerekce) el('span', 'gerekce', kayit.el, a.gerekce); yazilma(kayit.el, 0); },
      guncelle(p) {
        yazilma(kayit.el, sinirla(p / 0.75));
        kayit.el.querySelectorAll('.altin').forEach(e => parlatHtml(e, nabiz(sinirla((p - 0.4) / 0.6)), 'gold'));
      }
    };
  },
  rozet(a) {
    const r = $('#rozet');
    return {
      sure: a.sure ?? 0.45,
      basla() { r.textContent = a.metin; r.className = 'rozet ' + (a.tur || 'hedef'); },
      guncelle(p) { r.style.opacity = String(sinirla(p * 2.2)); r.style.transform = p >= 1 ? '' : `scale(${y1((1 + 0.22 * nabiz(p)) * 100) / 100})`; }
    };
  },
  cip(a) {
    let c, ucus = null;
    return {
      sure: a.sure ?? (a.kaynak ? 1 : 0.35),
      basla(aninda) {
        c = el('span', 'cip', $('#tepsi'));
        const harita = new Map(), ic = el('span', 'cip-ic', c);
        htmlParcalar(ic, a.parcalar, harita);
        D.cipler.set(a.id, { el: c, ic, harita });
        c.style.opacity = '0';
        if (a.kaynak) { const k = kaynakEl(a.kaynak, aninda); if (!aninda) ucus = ucusKur(k, c, k.textContent); }
      },
      guncelle(p) {
        if (!a.kaynak) { c.style.opacity = String(p); return; }
        if (ucus) ucus.guncelle(yumusak(sinirla(p / 0.8)));
        const g = sinirla((p - 0.76) / 0.24);
        c.style.opacity = String(g);
        c.style.transform = p >= 1 ? '' : `scale(${y1((1 + 0.15 * nabiz(g)) * 100) / 100})`;
        if (ucus && g > 0.3) ucus.gizle();
      },
      bitir() { if (ucus) ucus.kaldir(); c.style.opacity = ''; c.style.transform = ''; }
    };
  },
  bag(a) {
    if (betik.tur === 'sekil') { // modeldeki karşı örnek şıkka iliştirilir: kaynaktan uçan küçük rozet (çizgi yazıların üstünden geçmesin)
      let e, ucus = null;
      return {
        sure: a.sure ?? 0.9,
        basla(aninda) {
          const s = sikAl(a.sik), kimlik = a.id || 'bag' + a.sik;
          if (!a.kaynak || !a.metin) throw new Error('bag («sekil» türünde): "kaynak" ve "metin" gerekli');
          const eski = D.notlar.get(kimlik); if (eski) eski.notEl.remove();
          e = el('span', 'sik-rozet ' + (a.renk || ''), s.el, a.metin);
          D.notlar.set(kimlik, { id: kimlik, op: 1, notEl: e });
          if (!aninda) ucus = ucusKur(ogeEl(a.kaynak)[0], e, a.metin);
          e.style.opacity = '0';
        },
        guncelle(p) {
          if (ucus) ucus.guncelle(yumusak(sinirla(p / 0.75)));
          const q = sinirla((p - 0.7) / 0.3);
          e.style.opacity = String(q);
          if (ucus && q > 0.4) ucus.gizle();
        },
        bitir() { if (ucus) ucus.kaldir(); }
      };
    }
    let b, kaydir;
    return {
      sure: a.sure ?? (a.kopar ? 1.8 : a.bilgi != null ? 0.75 * dizi(a.bilgi).length : 0.75),
      basla() {
        const cumleler = a.cumleler || (a.cumle != null ? [a.cumle] : []);
        b = { id: a.id || 'bag' + a.sik, sik: a.sik, cumleler, kapsam: a.kapsam, sahibi: a.sik, renk: a.renk || 'accent', kesik: !!a.kopar, etiket: a.kopar ? a.kopar.metin : null, p: 0, kopma: 0, op: 1 };
        sikAl(a.sik);
        if (!D.bagSvg) throw new Error('bag yalnız «metin» ve «bilgi» türlerinde kullanılır');
        if (a.bilgi != null) {
          if (!D.pano) throw new Error('bag: kart hedefi yalnız «bilgi» türünde kullanılır');
          b.kartlar = dizi(a.bilgi); b.kartlar.forEach(id => { const o = nesne(id); if (o.tip !== 'bilgi' && !o.gorsel) throw new Error(`bag: «${id}» bilgi kartı ya da görsel parçası değil`); });
          const eskiBag = D.baglar.get(b.id); if (eskiBag && eskiBag.g) eskiBag.g.remove();
          D.baglar.set(b.id, b);
          return;
        }
        if (a.kapsam !== 'tum' && !cumleler.length) throw new Error('bag: cumle, cumleler ya da kapsam gerekli');
        cumleler.forEach(cumleEl);
        if (a.kopar) D.bagAlani.classList.add('kopuk-var');
        const eski = D.baglar.get(b.id); if (eski && eski.g) eski.g.remove();
        D.baglar.set(b.id, b);
        kaydir = kaydirici(cumleEl(a.kapsam === 'tum' ? 1 : cumleler[0]));
      },
      guncelle(p) {
        if (kaydir) kaydir(p);
        if (a.kopar) { b.p = sinirla(p / 0.52); b.kopma = sinirla((p - 0.62) / 0.38); } else b.p = p;
      }
    };
  },
  damga(a) {
    let s, hedef;
    return {
      sure: a.sure ?? 0.55,
      basla() {
        if (a.bilgi != null) { // kartın altına not
          hedef = SA.kirilabilir(el('div', 'damga-not bk-not ' + (a.tur || ''), nesne(a.bilgi).notlar, a.metin));
          if (a.id) D.notlar.set(a.id, { id: a.id, op: 1, notEl: hedef });
          return;
        }
        s = sikAl(a.sik);
        if (a.yuvaya) {
          hedef = s.yuva.el; s.yuva.uzun.textContent = a.metin; s.yuva.kisa.textContent = a.kisa || a.metin;
          SA.kirilabilir(hedef);
          hedef.classList.add('dolu'); s.yuva.op = 1;
        } else {
          hedef = SA.kirilabilir(el('div', 'damga-not ' + (a.tur || ''), s.notlar, a.metin));
          if (a.id) D.notlar.set(a.id, { id: a.id, op: 1, notEl: hedef });
        }
      },
      guncelle(p) {
        const e = yumusak(p);
        hedef.style.transform = p >= 1 ? '' : `scale(${y1(ara(1.2, 1, e) * 100) / 100}) rotate(${y1(ara(-3, 0, e))}deg)`;
        if (!a.yuvaya) hedef.style.opacity = String(sinirla(p * 2));
        if (a.yuvaya) hedef.style.setProperty('--damga', String(sinirla(p * 2)));
        if (a.ele) s.elendi = yumusak(sinirla((p - 0.3) / 0.7));
      }
    };
  },
  tik(a) {
    let s = null, iz = null, c = null, im = null;
    return {
      sure: a.sure ?? 0.6,
      basla() {
        if (a.hedef.cip) { c = D.cipler.get(a.hedef.cip); if (!c) throw new Error(`Çip yok: ${a.hedef.cip}`); im = el('span', 'cip-tik', c.el, '✓'); c.el.classList.add('onayli'); return; }
        s = sikAl(a.hedef.sik);
        iz = { id: 'tik' + a.hedef.sik, tur: 'tik', renk: 'success', p: 0, op: 1, el: s.el };
        D.izler.set(iz.id, iz); s.el.classList.add('dogru');
      },
      guncelle(p) {
        if (c) { im.style.opacity = String(p); im.style.transform = p >= 1 ? '' : `scale(${y1((1 + 0.6 * nabiz(p)) * 100) / 100})`; return; }
        s.dogru = yumusak(sinirla(p * 1.4)); iz.p = sinirla((p - 0.2) / 0.8);
      }
    };
  },
  ciz_ustunu(a) {
    let iz, ek = null, s = null;
    return {
      sure: a.sure ?? 0.55,
      basla() {
        if (a.hedef.bilgi || (a.hedef.nesne && !nesne(a.hedef.nesne).g)) { // kart yazısı, kart notu, şerit parçası
          const e = a.hedef.bilgi ? kartHedefi(a.hedef) : htmlHedefi(a.hedef);
          iz = { id: `ust-${a.hedef.not || a.hedef.bilgi || a.hedef.nesne + '.' + a.hedef.parca}`, tur: 'ustciz', renk: 'danger', p: 0, op: 1, el: e };
        } else if (a.hedef.nesne) { // şekil etiketi ya da kenarı
          nesne(a.hedef.nesne);
          iz = { id: `ust-${a.hedef.nesne}-${a.hedef.kenar ?? ''}`, tur: 'ustciz', renk: 'danger', p: 0, op: 1, nesne: a.hedef.nesne };
          if (a.hedef.kenar != null) iz.kenar = a.hedef.kenar;
        } else if (a.hedef.satir) {
          const k = satir(a.hedef.satir);
          iz = { id: 'ust-' + a.hedef.satir, tur: 'ustciz', renk: 'beyaz', p: 0, op: 1, el: k.ic };
          if (a.carpi) ek = el('span', 'satir-carpi', k.el, '✗');
        } else {
          s = sikAl(a.hedef.sik);
          iz = { id: 'ust-sik' + a.hedef.sik, tur: 'ustciz', renk: 'danger', p: 0, op: 1, el: s.yazi };
          s.el.classList.add('cizili');
        }
        D.izler.set(iz.id, iz);
      },
      guncelle(p) { iz.p = p; if (ek) ek.style.opacity = String(sinirla((p - 0.5) * 2)); }
    };
  },
  dusun(a) {
    const kutu = $('#dusunKutu');
    let halka, sayi, gosterildi = false;
    const sure = a.sure ?? DUSUN_SURESI;
    return {
      sure,
      basla(aninda) {
        if (aninda) return;
        gosterildi = true;
        kutu.textContent = ''; kutu.hidden = false; kutu.dataset.yer = a.yer || 'sahne';
        const ust = el('div', 'dusun-ust', kutu);
        const sayac = sv('svg', { class: 'sayac', viewBox: '0 0 56 56', width: 56, height: 56 }, ust);
        sv('circle', { class: 'sayac-zemin', cx: 28, cy: 28, r: 23 }, sayac);
        halka = sv('circle', { class: 'sayac-halka', cx: 28, cy: 28, r: 23, transform: 'rotate(-90 28 28)' }, sayac);
        sayi = sv('text', { x: 28, y: 34, 'text-anchor': 'middle' }, sayac);
        const yazi = el('div', 'dusun-yazi', ust);
        el('strong', '', yazi, 'Dur ve düşün');
        el('p', '', yazi, a.soru);
        const gec = el('button', 'gec', kutu, 'Geç ▶'); gec.type = 'button';
        gec.onclick = () => { gec.blur(); dusunGec(); };
        if (a.tara && D.tarama) D.tarama.style.display = '';
      },
      guncelle(p) {
        if (!gosterildi) return;
        cizdir(halka, Math.max(0.0015, 1 - p));
        sayi.textContent = String(Math.max(1, Math.ceil((1 - p) * sure - 0.001)));
        kutu.style.opacity = String(Math.min(sinirla(p * sure / 0.25), sinirla((1 - p) * sure / 0.2)));
        dusunYerlestir();
        if (a.tara && D.tarama) {
          const icerik = D.tarama.parentElement, q = sinirla((p - 0.04) / 0.9);
          const yy = q * (icerik.offsetHeight - 3);
          D.tarama.style.top = y1(yy) + 'px';
          D.metinKutu.scrollTop = sinirla(yy - D.metinKutu.clientHeight * 0.55, 0, D.metinKutu.scrollHeight - D.metinKutu.clientHeight);
          D.izlenen = null;
        }
      },
      bitir() { if (gosterildi) { kutu.hidden = true; if (D.tarama) D.tarama.style.display = 'none'; } }
    };
  },
  kart(a) {
    const k = $('#akilda');
    return {
      sure: a.sure ?? 0.7,
      basla() {
        k.textContent = '';
        const ic = el('div', 'akilda-ic', k);
        el('strong', '', ic, a.baslik || 'Akılda kalsın');
        SA.kirilabilir(el('p', '', ic, a.metin));
      },
      guncelle(p) { acilirAyarla(k, yumusak(p)); }
    };
  }
};
Object.assign(EYLEMLER, SA.EK.eylemler);
for (const yap of SA.GORSEL_EYLEMLERI) EYLEMLER[yap] = SA.GORSEL.eylemler[yap];
function gecis(a, hedefDeger, sure) {
  let l = [], ilk = [];
  return {
    sure,
    basla() { l = ayarlar(a.hedef, hedefDeger); ilk = l.map(x => x.al()); },
    guncelle(p) { const e = yumusak(p); l.forEach((x, i) => x.ata(ara(ilk[i], hedefDeger, e))); }
  };
}
function parlatHtml(e, v, renk) {
  if (v <= 0.01) { e.style.boxShadow = ''; e.style.backgroundColor = ''; e.style.transform = ''; return; }
  const koyuZemin = !!e.closest('.tahta');
  e.style.boxShadow = `0 0 0 ${y1(5 * v)}px ${rgba(renk === 'gold' ? 'cekirdek' : renk, 0.4 * v)}`;
  e.style.backgroundColor = rgba(renk === 'gold' ? 'cekirdek' : renk, (koyuZemin ? 0.42 : 0.55) * v);
}
function dusunYerlestir() {
  const kutu = $('#dusunKutu');
  if (kutu.hidden) return;
  const kart = $('#sahneKarti').getBoundingClientRect();
  const siklarda = kutu.dataset.yer === 'siklar' && D.sikListesi;
  const h = (siklarda ? D.sikListesi : $('#sahneIc')).getBoundingClientRect();
  const w = Math.min(siklarda ? h.width : h.width - 12, 420);
  kutu.style.width = y1(w) + 'px';
  const x = h.left - kart.left + (h.width - w) / 2;
  const yuk = kutu.offsetHeight;
  let yy = kart.height - yuk - 6; // şekil sahnesinde şeklin altına yaslanır
  if (siklarda) { // öne çıkan şıkkın üstünde durur, onu örtmez
    const odakli = D.sikListesi.querySelector('.sik.odakli');
    yy = odakli ? odakli.getBoundingClientRect().top - kart.top - yuk - 10 : h.top - kart.top + (h.height - yuk) / 2;
  }
  kutu.style.left = y1(x) + 'px';
  kutu.style.top = y1(Math.max(6, Math.min(yy, kart.height - yuk - 6))) + 'px';
}

/* ───────────────────────── zaman çizelgesi ───────────────────────── */
function anIndeksi(anlatim, a) {
  const i = anlatim.indexOf(a.at);
  if (i < 0) return 0; // oynatma durmaz; öz denetim bunu hata olarak bildirir
  return a.sonunda ? i + a.at.length : i;
}
function satirTanimi(id) {
  for (const { a } of tumEylemler(betik)) if (a.satir && typeof a.satir === 'object' && a.satir.id === id) return a.satir;
  throw new Error(`Tahta satırı tanımlı değil: ${id}`);
}
function eylemKur(a) {
  const yap = EYLEMLER[a.yap];
  if (!yap) return { sure: 0, basla() { throw new Error(`Bilinmeyen eylem: ${a.yap}`); }, guncelle() {} };
  try { return yap(a); } catch (e) { return { sure: 0, basla() { throw e; }, guncelle() {} }; }
}
const kameraAyni = (x, z) => x.kutu.every((v, i) => Math.abs(v - z.kutu[i]) < 0.02) && x.bosluk.every((v, i) => Math.abs(v - z.bosluk[i]) < 1)
  && !x.dar === !z.dar && (!x.dar || kameraAyni(x.dar, z.dar));
function planla(i) {
  const s = betik.sahneler[i], anl = s.anlatim || '';
  const duraklar = s.eylemler.filter(a => a.yap === 'dusun' && a.at)
    .map(a => ({ a, konum: anIndeksi(anl, a), sure: a.sure ?? DUSUN_SURESI })).sort((x, z) => x.konum - z.konum);
  let birikim = 0;
  for (const d of duraklar) { d.bas = d.konum / HARF_HIZI + birikim; birikim += d.sure; }
  const zaman = k => k / HARF_HIZI + duraklar.filter(d => d.konum <= k).reduce((x, d) => x + d.sure, 0);
  const anlatimSonu = zaman(anl.length);
  let onceki = 0;
  const sayac = new Map(), kayitlar = [];
  const ekle = (a, bas, sira) => { const k = { a, ey: eylemKur(a), bas, sira, basladi: false, bitti: false }; kayitlar.push(k); return k; };
  const kamera = betik.kameraSahne[i];
  if (kamera && D.kamera && !kameraAyni(D.kamera, kamera)) ekle({ yap: 'kamera', kamera, oto: true }, 0, -1);
  s.eylemler.forEach((a, sira) => {
    let bas;
    const durak = duraklar.find(d => d.a === a);
    if (durak) bas = durak.bas;
    else if (a.at) {
      let gecikme = a.gecikme;
      if (gecikme == null) { // aynı ifadeyi paylaşan gecikmesiz eylemler yazıldıkları sırayla başlar
        const anahtar = `${a.at}|${!!a.sonunda}`, n = sayac.get(anahtar) || 0;
        gecikme = n * SA.SIRA_ARASI; sayac.set(anahtar, n + 1);
      }
      bas = zaman(anIndeksi(anl, a)) + gecikme;
    } else if (a.bas === 'anlatim-sonu') bas = anlatimSonu + (a.gecikme || 0);
    else if (a.after != null) bas = onceki + a.after;
    else bas = a.gecikme || 0;
    const k = ekle(a, bas, sira);
    onceki = bas + k.ey.sure;
    // kaynaklı tahta parçaları: satır (ya da grup) yazılırken uçuş kendiliğinden
    if ((a.yap === 'yaz' || a.yap === 'donustur') && a.satir) {
      const tanim = typeof a.satir === 'object' ? a.satir : satirTanimi(a.satir);
      const grup = typeof a.satir === 'object' ? null : a.grup;
      let n = 0;
      SA.parcaGez(tanim.parcalar, (p, g) => {
        if (!p.kaynak || g !== grup) return;
        ekle({ yap: 'uc', kaynak: p.kaynak, hedef: { satir: tanim.id, parca: p.id }, sure: p.sure, oto: true },
          bas + (p.gecikme ?? SA.UCUS_BAS + n * SA.UCUS_ARASI), sira + (n + 1) / 100);
        n++;
      });
    }
  });
  const sonEylem = kayitlar.reduce((m, k) => Math.max(m, k.bas + k.ey.sure), 0);
  kayitlar.sort((x, z) => x.bas - z.bas || x.sira - z.sira);
  return { kayitlar, duraklar, anlatimSonu, toplam: Math.max(anlatimSonu, sonEylem) + NEFES };
}
function harfSayisi(tt) {
  let birikim = 0;
  for (const d of plan.duraklar) {
    if (tt <= d.bas) break;
    if (tt < d.bas + d.sure) return d.konum;
    birikim += d.sure;
  }
  return Math.min(betik.sahneler[sahneNo].anlatim.length, Math.floor((tt - birikim) * HARF_HIZI + 0.0001));
}
/* bir eylemdeki hata oynatmayı durdurmaz: kaydedilir, eylem atlanır */
function hataKaydet(k, e) {
  const m = e.message || String(e);
  D.hatalar.push({ sahne: sahneNo + 1, yap: k.a.yap, m });
  console.warn(`Sahne ${sahneNo + 1} · ${k.a.yap}: ${m}`);
  k.bitti = true;
}
function ilerlet() {
  for (const k of plan.kayitlar) {
    if (k.bitti || t + 1e-6 < k.bas) continue;
    try {
      if (!k.basladi) { k.basladi = true; k.ey.basla(false); }
      const p = k.ey.sure > 0 ? sinirla((t - k.bas) / k.ey.sure) : 1;
      k.ey.guncelle(p);
      if (p >= 1) { k.bitti = true; if (k.ey.bitir) k.ey.bitir(false); }
    } catch (e) { hataKaydet(k, e); }
  }
}
function aninda(kayit) {
  if (kayit.bitti) return;
  try {
    if (!kayit.basladi) { kayit.basladi = true; kayit.ey.basla(true); }
    kayit.ey.guncelle(1);
    if (kayit.ey.bitir) kayit.ey.bitir(true);
    kayit.bitti = true;
  } catch (e) { hataKaydet(kayit, e); }
}

/* sahneye özgü yerleşim: başlık, altyazı, noktalar, telefonda soru kartı ve tahta */
function sahneKur(i) {
  const s = betik.sahneler[i];
  D.kaydirma = 0; $('#govde').scrollTop = 0; // yeni sahne baştan görünür; gerekiyorsa sigdir() yeniden kaydırır
  $('#sahneBaslik').textContent = s.baslik;
  $('#sahneKarti').dataset.sahne = i + 1;
  const dokunur = f => s.eylemler.some(a => SA.eylemHedefleri(a).some(f));
  const mod = i === 0 ? 'acik' : dokunur(h => h.alan === 'baglam' || h.alan === 'kok') ? 'acik' : dokunur(h => h.sik != null) ? 'sik' : 'dar';
  $('#soruKarti').dataset.mod = mod;
  // «bilgi» türü, telefon: kök bandı ilk sahneden sonra iki satıra katlanır (sahne köke dokunuyorsa açık kalır)
  $('#kokBandi').classList.toggle('katli', betik.tur === 'bilgi' && i > 0 && !dokunur(h => h.alan === 'kok'));
  D.soruElle = false;
  const tahtali = betik.sahneler.slice(0, i + 1).some(x => x.eylemler.some(a => (a.yap === 'yaz' || a.yap === 'donustur') && (a.satir || a.baslik)));
  $('#tahta').classList.toggle('bos', !tahtali);
  document.body.dataset.sahne = i + 1;
  $('#akilda').style.display = 'none';
  const alt = $('#altyazi'); alt.textContent = '';
  D.altSoylenen = el('span', 'soylenen', alt);
  D.altImlec = el('span', 'imlec', alt);
  D.altKalan = el('span', 'kalan', alt, s.anlatim);
  D.altN = -1; alt.scrollTop = 0;
  Array.from($('#noktalar').children).forEach((n, k) => {
    n.classList.toggle('secili', k === i); n.classList.toggle('gecildi', k < i);
    n.setAttribute('aria-selected', k === i ? 'true' : 'false');
  });
  $('#onceki').disabled = i === 0; $('#sonraki').disabled = i === betik.sahneler.length - 1;
}
function altyaziCiz() {
  const anl = betik.sahneler[sahneNo].anlatim, n = harfSayisi(t);
  const kutu = $('#altyazi');
  if (n !== D.altN) {
    D.altN = n;
    D.altSoylenen.textContent = anl.slice(0, n);
    D.altKalan.textContent = anl.slice(n);
  }
  const satirBoyu = parseFloat(getComputedStyle(kutu).lineHeight) || 24;
  if (kutu.scrollHeight > kutu.clientHeight + 2) {
    const hedef = Math.max(0, Math.floor((D.altImlec.offsetTop - satirBoyu) / satirBoyu) * satirBoyu);
    if (Math.abs(kutu.scrollTop - hedef) > 1) kutu.scrollTop = hedef;
  } else kutu.scrollTop = 0;
}
/* Sığdırma: sahne görünür alandan (üst çubuk – altyazı arası) uzunsa önce görünüm sıkışır
 * (sig-1, sig-2; sig-3'te eski tahta satırları kalkar), yine sığmıyorsa sayfa son tahta satırına
 * ya da karta kendiliğinden kayar. Sığan sahnelerde hiçbir şey değişmez. */
const gorunurEl = e => !!e && e.getClientRects().length > 0;
function sigdir() {
  const g = $('#govde'), sinif = document.body.classList;
  const tasiyor = () => g.scrollHeight > g.clientHeight + 1;
  const satirlar = Array.from(document.querySelectorAll('#tahtaSatirlar .satir'));
  sinif.remove('sig-1', 'sig-2', 'sig-3', 'sig-soru');
  satirlar.forEach(s => s.classList.remove('sig-gizli'));
  const sahne = $('#sahneIc');
  sahne.style.minHeight = '';
  SA.GORSEL.cizimSec();
  const gorsel = D.gorsel ? (D.gorsel.darMi ? D.gorsel.dar : D.gorsel.genis) : null;
  const gorselSvg = gorsel && betik.tur !== 'sekil' ? gorsel.svg : null;
  // dar ekranda üstte duran uzun görsel sıkışma adımlarında küçülmez; sığmazsa sayfa kayar
  const ustTaban = gorselSvg && D.gorsel.ustte ? SA.GORSEL.okunurYukseklik(gorsel) + 'px' : '';
  if (gorselSvg) gorselSvg.style.maxHeight = ustTaban;
  // «sekil» sahnesindeki paket görseli ezilmesin (yazılar okunur kalsın): sahne en az bu kadar yüksek olur
  const uzunDar = !!gorsel && innerWidth < 600 && gorsel.vb[3] > gorsel.vb[2] * 1.25; // uzun görsel çok dar ekranda: taban kısılmaz
  const okunur = uzunDar ? SA.GORSEL.okunurYukseklik(gorsel) + 24 : 0;
  const gorselTaban = gorsel && betik.tur === 'sekil' ? (okunur || Math.min(250, Math.round(gorsel.vb[3] * 0.62) + 24)) + 'px' : '';
  sahne.style.minHeight = gorselTaban;
  for (let k = 1; k <= 2 && tasiyor(); k++) {
    sinif.add('sig-' + k);
    if (betik.tur === 'sekil' && D.kamera && !gorsel) { // şekil, px paylarıyla birlikte sığabileceği yükseklikten aşağı ezilmez
      sahne.style.minHeight = '';
      const kam = betik.kameraSahne[sahneNo] || D.kamera, b = (darEkran() && kam.dar ? kam.dar : kam).bosluk;
      const gerekli = Math.min(215, b[0] + b[2] + (darEkran() && kam.dar ? 62 : 84));
      if (gerekli > parseFloat(getComputedStyle(sahne).minHeight || 0)) sahne.style.minHeight = gerekli + 'px';
    }
  }
  // kısa masaüstünde «sekil» soru kartının şıkları sıkışmış hâlde de ekrana sığmıyorsa kartın yazısı bir adım daha küçülür
  const izgara = betik.tur === 'sekil' && !darEkran() ? $('#soruKarti .siklar-izgara') : null;
  if (gorunurEl(izgara) && izgara.getBoundingClientRect().bottom - g.getBoundingClientRect().top + g.scrollTop > g.clientHeight + 1) sinif.add('sig-soru');
  if (tasiyor() && satirlar.length > 2) {
    sinif.add('sig-3');
    // bu sahnedeki uçuşların çıktığı satırlar yerinde kalır
    const kaynak = new Set(plan.kayitlar.map(k => k.a.kaynak && k.a.kaynak.satir && satirBul(k.a.kaynak.satir)).filter(Boolean));
    for (let i = 0; i < satirlar.length - 2 && tasiyor(); i++) if (!kaynak.has(satirlar[i])) satirlar[i].classList.add('sig-gizli');
  }
  // hâlâ taşıyorsa «sekil» sahnesindeki görselin tabanı, taşan kadar (okunur alt sınıra kadar) indirilir: şıklar ve tahta birlikte görünsün
  if (gorselTaban && tasiyor()) {
    const alt = Math.max(180, Math.round(gorsel.vb[3] * 0.48) + 24);
    sahne.style.minHeight = Math.max(alt, parseFloat(gorselTaban) - (g.scrollHeight - g.clientHeight)) + 'px';
  }
  if (gorselSvg && !tasiyor()) { // yer varsa (ör. yüksekliği şıklar belirliyorsa) pano görseli taşmadan büyüyebildiği kadar büyür
    let a = gorselSvg.getBoundingClientRect().height, z = innerHeight * (darEkran() ? 0.46 : 0.64);
    if (a > 0 && z > a + 4) {
      for (let i = 0; i < 6; i++) { const m = (a + z) / 2; gorselSvg.style.maxHeight = m + 'px'; if (tasiyor()) z = m; else a = m; }
      gorselSvg.style.maxHeight = Math.floor(a) + 'px';
    }
  }
  let hedef = 0;
  if (tasiyor()) {
    const ust = g.getBoundingClientRect().top - g.scrollTop;
    const siklar = document.querySelectorAll('#sahneKarti .sik');
    for (const e of [satirlar[satirlar.length - 1], $('#akilda .akilda-ic'), siklar[siklar.length - 1]]) if (gorunurEl(e)) hedef = Math.max(hedef, e.getBoundingClientRect().bottom - ust + 8 - g.clientHeight);
    hedef = Math.round(Math.min(hedef, g.scrollHeight - g.clientHeight));
  }
  // yalnız hedef değişince kaydırılır: kullanıcı elle kaydırabilir
  if (hedef === D.kaydirma) return null;
  D.kaydirma = hedef;
  return hedef;
}
const satirBul = id => { const s = D.satirlar.get(id); return s ? s.el : null; };
function ciz() {
  if (!D || !plan) return;
  // sığdırma ölçerken içerik bir an kısalır, tarayıcı kaydırmayı geri çeker: yer çizimden sonra geri verilir
  const govde = $('#govde'), once = govde.scrollTop, yeni = sigdir(), yer = yeni == null ? once : yeni;
  if (govde.scrollTop !== yer) govde.scrollTop = yer;
  sikCiz();
  sekilCiz();
  SA.GORSEL.ciz();
  if (D.metinKutu) { // yerleşim değişince kanıt görünür kalsın
    const olcu = D.metinKutu.clientWidth + 'x' + D.metinKutu.clientHeight;
    if (olcu !== D.kutuOlcu) { D.kutuOlcu = olcu; if (D.izlenen) D.metinKutu.scrollTop = gorunurKonum(D.metinKutu, D.izlenen); }
  }
  izCiz();
  bagCiz();
  SA.EK.okCiz();
  altyaziCiz();
  dusunYerlestir();
  if (govde.scrollTop !== yer) govde.scrollTop = yer;
}

/* ───────────────────────── oynatma ───────────────────────── */
function git(i, secenek = {}) {
  i = sinirla(Math.round(i), 0, betik.sahneler.length - 1);
  kur();
  for (let k = 0; k < i; k++) {
    sahneNo = k; sahneKur(k); plan = planla(k);
    plan.kayitlar.forEach(aninda);
    t = plan.toplam; ciz();
  }
  sahneNo = i; sahneKur(i); plan = planla(i); t = 0; bitti = false;
  if (secenek.son) {
    plan.kayitlar.forEach(aninda);
    t = plan.toplam; oynuyor = false;
    bitti = i === betik.sahneler.length - 1;
    ciz(); ciz();
  } else if (secenek.t != null) { // belirli bir ana kare kare ilerle (ekran görüntüsü için)
    const hedef = sinirla(secenek.t, 0, plan.toplam);
    for (let x = 0; x < hedef; x += 1 / 30) { t = x; ilerlet(); ciz(); }
    t = hedef; ilerlet(); ciz(); oynuyor = false;
  } else { ilerlet(); ciz(); }
  oynatDugmesi();
}
function sonrakiSahne() {
  plan.kayitlar.forEach(k => { if (!k.bitti) aninda(k); });
  ciz();
  sahneNo++; sahneKur(sahneNo); plan = planla(sahneNo); t = 0;
}
function adim(dt) {
  if (!oynuyor || !plan) return;
  const durakta = plan.duraklar.some(d => t >= d.bas && t < d.bas + d.sure);
  t += dt * (durakta ? 1 : hiz);
  ilerlet();
  if (t >= plan.toplam) {
    if (sahneNo < betik.sahneler.length - 1) { sonrakiSahne(); ilerlet(); }
    else { t = plan.toplam; oynuyor = false; bitti = true; oynatDugmesi(); }
  }
}
function dusunGec() {
  const d = plan.duraklar.find(x => t >= x.bas && t < x.bas + x.sure);
  if (!d) return;
  t = d.bas + d.sure; ilerlet(); ciz();
}
let oncekiAn = null;
function kare(simdi) {
  const dt = oncekiAn == null ? 0 : Math.min((simdi - oncekiAn) / 1000, 0.25);
  oncekiAn = simdi;
  try { adim(dt); ciz(); } catch (e) { oynuyor = false; hataGoster(e); }
  requestAnimationFrame(kare);
}
function oynatDugmesi() {
  const d = $('#oynat');
  d.textContent = oynuyor ? '⏸ Duraklat' : bitti ? '↺ Yeniden' : '▶ Oynat';
  d.setAttribute('aria-pressed', oynuyor ? 'true' : 'false');
}
function oynatDurdur() {
  if (bitti) { git(0); oynuyor = true; } else oynuyor = !oynuyor;
  oynatDugmesi();
}
function atla(i) {
  const surdur = oynuyor || bitti;
  oynuyor = false; git(i); oynuyor = surdur; oynatDugmesi();
  adresiYaz();
}

/* ───────────────────────── öz denetim (TASARIM §5.3) ─────────────────────────
 * Tarayıcıdaki hızlı denetim. Bağlayıcı makine denetimi sahne_denetim.py'dir. */
/* Şık harfi kuralı ortak.js'de (SA.sikHarfiVar); sikHarfiBulgulari, sahne_denetim.py'deki harf_denetle çağrılarıyla aynı olmalı. */
function sikHarfiBulgulari(kayit, serbest) { // ham kaydın ekrana yazılan alanları → [{tur: 'hata' | 'uyari', m}]
  const l = [];
  const bak = (v, yer, tur = 'hata') => {
    if (!SA.sikHarfiVar(v, serbest)) return;
    const m = String(v).replace(/\*\*|__|\{\{|\}\}/g, '').split('Eşkenar D.').join('');
    l.push({ tur, m: `Şık harfi: ${yer} → «${m.slice(0, 60)}»` });
  };
  for (const n of kayit.nesneler || []) {
    if (n.tip === 'bilgi') { bak(n.baslik, `nesne «${n.id}»`); bak(n.t, `nesne «${n.id}»`); continue; } // kart yazısı anlatım gibidir
    const ogeler = [].concat(n.ogeler || [], n.kutular || [], n.kollar || []).map(o => o && o.t);
    // öteki nesne yazıları uyarıdır (şekilde köşe adı olabilir)
    for (const v of [n.parcalar && n.tip !== 'cumle' ? duzParca(n.parcalar) : '', typeof n.sol === 'string' ? n.sol : '', n.orta, typeof n.sag === 'string' ? n.sag : '', ...ogeler]) bak(v, `nesne «${n.id}»`, 'uyari');
  }
  (kayit.sahneler || []).forEach((s, i) => {
    const yer = `sahne ${i + 1}`;
    bak(s.baslik, `${yer} başlık`);
    bak(s.anlatim, `${yer} anlatım`);
    for (const a of s.eylemler || []) {
      const y = a.yap;
      if (y === 'yaz' || y === 'donustur') {
        if (a.satir && typeof a.satir === 'object') bak(duzParca(a.satir.parcalar), `${yer} tahta`);
        bak(a.baslik, `${yer} tahta başlığı`);
        if (y === 'donustur') bak(a.metin, `${yer} etiket`, 'uyari');
      }
      if (y === 'iddia') { bak(a.damga, `${yer} damga`); bak(a.kisa, `${yer} kisa`); bak(a.neden, `${yer} neden`); }
      bak(a.gerekce, `${yer} gerekçe`);
      if (y === 'etiketle' || y === 'ok' || y === 'suz') bak(a.t, `${yer} ${y}`);
      if (y === 'damga') { bak(a.metin, `${yer} damga`); bak(a.kisa, `${yer} damga`); }
      if (y === 'rozet') bak(a.metin, `${yer} rozet`);
      if (y === 'dusun') bak(a.soru, `${yer} düşünme sorusu`);
      if (y === 'cip') bak(duzParca(a.parcalar), `${yer} çip`, 'uyari');
      if (y === 'kart') { bak(a.metin, `${yer} kart`); bak(a.baslik, `${yer} kart`); }
    }
  });
  return l;
}
function denetle() {
  const sonuc = [];
  const hata = m => sonuc.push({ tur: 'hata', m });
  const uyari = m => { if (!sonuc.some(x => x.m === m)) sonuc.push({ tur: 'uyari', m }); };
  const tamam = m => sonuc.push({ tur: 'tamam', m });
  const kontrol = (ad, f) => {
    const once = sonuc.filter(x => x.tur === 'hata').length;
    let ozet = '';
    try { ozet = f() || ''; } catch (e) { hata(`${ad}: ${e.message}`); }
    if (sonuc.filter(x => x.tur === 'hata').length === once) tamam(`${ad}${ozet ? ' — ' + ozet : ''}`);
  };
  const soru = betik.soru;
  const alanMetni = h => amiCoz(h.alan === 'sik' ? soru.choices[h.sik] : h.alan === 'kok' ? betik.kokMetni
    : h.alan === 'bilgi' ? ((betik.nesneler.find(n => n.id === h.bilgi) || {}).t || '') : betik.metin).duz;

  kontrol('Sahne dosyası çözümlendi', () => { betik.hatalar.forEach(hata); return `${betik.nesneler.length} nesne, ${betik.sahneler.length} sahne`; });
  kontrol('Her «at» ifadesi sahnesinin anlatımında geçiyor', () => {
    let n = 0;
    for (const { a, si, s } of tumEylemler(betik)) {
      if (!a.at) continue;
      n++;
      const adet = (s.anlatim || '').split(a.at).length - 1;
      if (!adet) hata(`Sahne ${si + 1}: «${a.at}» anlatımda geçmiyor`);
      else if (adet > 1) uyari(`Sahne ${si + 1}: «${a.at}» ${adet} kez geçiyor; ilk geçtiği yer kullanılıyor`);
    }
    return `${n} eylem`;
  });
  kontrol('Her metin alıntısı hedef alanda tam bir kez geçiyor', () => {
    const m = alinan(betik);
    for (const h of m.values()) {
      if (h.alan === 'sik' && !soru.choices[h.sik]) { hata(`Geçersiz şık dizini: ${h.sik}`); continue; }
      const adet = alanMetni(h).split(h.alinti).length - 1;
      if (adet !== 1) hata(`${h.alan}${h.alan === 'sik' ? ' ' + h.sik : ''}: «${h.alinti}» ${adet} kez geçiyor`);
    }
    return `${m.size} alıntı`;
  });
  if (betik.tur === 'metin') kontrol('Cümle numaraları ve çekirdek ifadeler uyumlu', () => {
    const duz = amiCoz(betik.metin).duz, c = betik.birim.birimler;
    for (const { a, si, s } of tumEylemler(betik)) {
      for (const n of [a.cumle, a.hedef && a.hedef.cumle].concat(a.cumleler || [])) if (n != null && !c[n - 1]) hata(`Sahne ${si + 1}: cümle ${n} yok`);
      if (a.tur === 'cekirdek' && a.hedef.alinti) {
        const i = duz.indexOf(a.hedef.alinti);
        const boyalar = s.eylemler.filter(x => x.tur === 'boya' && x.hedef && x.hedef.cumle && (a.sahibi == null || x.sahibi == null || x.sahibi === a.sahibi));
        const aday = boyalar.length ? boyalar.map(x => x.hedef.cumle) : c.map((_, k) => k + 1);
        if (!aday.some(n => c[n - 1] && i >= c[n - 1].bas && i + a.hedef.alinti.length <= c[n - 1].son)) hata(`Sahne ${si + 1}: çekirdek ifade boyanan cümlede değil`);
      }
    }
    return `${c.length} birim (${betik.birim.tur})`;
  });
  kontrol('Cevap sahnesi, doğru şık ve akış', () => {
    let tikSayisi = 0;
    for (const { a, si } of tumEylemler(betik)) {
      const dizinler = [a.sik, a.odak, a.hedef && a.hedef.sik, a.kaynak && a.kaynak.sik, a.hedef && a.hedef.yuva].concat((a.hedefler || []).map(h => h.sik));
      for (const i of dizinler) if (i != null && !(Number.isInteger(i) && i >= 0 && i < soru.choices.length)) hata(`Sahne ${si + 1}: geçersiz şık dizini ${i}`);
      if (a.yap === 'tik' && a.hedef && a.hedef.sik != null) { tikSayisi++; if (a.hedef.sik !== soru.correct) hata(`Sahne ${si + 1}: tik ${a.hedef.sik} dizinine, paket ${soru.correct}`); }
      if (a.yap === 'ciz_ustunu' && a.hedef && a.hedef.sik === soru.correct) hata(`Sahne ${si + 1}: doğru şıkkın üstü çiziliyor`);
    }
    if (!tikSayisi) hata('Hiçbir sahnede doğru şık işaretlenmiyor');
    const cevap = betik.sahneler.filter(s => s.cevap === true);
    if (cevap.length !== 1) hata(`"cevap": true taşıyan sahne sayısı ${cevap.length} (tam 1 olmalı)`);
    if (!tumEylemler(betik).some(x => x.a.yap === 'dusun')) hata('Hiç «dusun» eylemi yok');
    const son = betik.sahneler[betik.sahneler.length - 1];
    if (!son || son.rol !== 'hata' || !son.eylemler.some(a => a.yap === 'kart')) hata('Son sahne «hata» rolünde olmalı ve «kart» içermeli');
    return `doğru dizin ${soru.correct}`;
  });
  kontrol('Anlatımda, ekran metninde ve tahtada şık harfi yok', () => {
    sonuc.push(...sikHarfiBulgulari(betik.kayit, betik.serbest));
  });
  kontrol('Anlatım toplamı sınırın altında', () => {
    const n = betik.sahneler.reduce((a, s) => a + (s.anlatim || '').length, 0);
    if (n > betik.anlatimSiniri) hata(`Anlatım ${n} harf; sınır ${betik.anlatimSiniri}`);
    return `${n} / ${betik.anlatimSiniri} harf`;
  });
  kontrol('Bütün sahneler baştan sona anında uygulanabiliyor', () => {
    kur();
    let n = 0;
    betik.sahneler.forEach((s, i) => {
      try {
        sahneNo = i; sahneKur(i); plan = planla(i); plan.kayitlar.forEach(aninda); t = plan.toplam; ciz(); n += plan.kayitlar.length;
      } catch (e) { hata(`Sahne ${i + 1}: ${e.message}`); }
    });
    for (const h of D.hatalar) hata(`Sahne ${h.sahne} · ${h.yap}: ${h.m}`);
    const kalan = $('#tahtaSatirlar').querySelectorAll('.bekliyor').length;
    if (kalan) hata(`${kalan} tahta parçası görünmez kaldı`);
    return `${n} eylem`;
  });
  return sonuc;
}
function denetimGoster(sonuc, panelAcik) {
  const h = sonuc.filter(x => x.tur === 'hata'), u = sonuc.filter(x => x.tur === 'uyari');
  const baslik = `Öz denetim (${betik.no}): ${h.length} hata, ${u.length} uyarı`;
  console.info(baslik);
  for (const x of sonuc) (x.tur === 'hata' ? console.warn : console.info)(`${x.tur === 'tamam' ? '✓' : x.tur === 'uyari' ? '!' : '✗'} ${x.m}`);
  const serit = $('#hataSeridi');
  serit.hidden = !h.length;
  serit.textContent = h.length ? `Öz denetimde ${h.length} hata: ${h[0].m}` : '';
  const d = $('#denetimDurumu');
  d.textContent = h.length ? `✗ ${h.length} hata` : '✓ 0 hata';
  d.classList.toggle('hatali', !!h.length);
  const p = $('#denetimPaneli');
  p.textContent = '';
  const ust = el('div', 'panel-ust', p);
  el('strong', '', ust, baslik);
  const kapat = el('button', '', ust, '✕'); kapat.type = 'button'; kapat.setAttribute('aria-label', 'Kapat');
  kapat.onclick = () => { p.hidden = true; };
  const liste = el('ul', '', p);
  for (const x of sonuc) el('li', x.tur, liste, `${x.tur === 'tamam' ? '✓' : x.tur === 'uyari' ? '!' : '✗'} ${x.m}`);
  p.hidden = !panelAcik;
  d.onclick = () => { p.hidden = !p.hidden; d.blur(); };
}
function hataGoster(e) {
  console.error(e);
  const s = $('#hataSeridi'); s.hidden = false; s.textContent = 'Hata: ' + e.message;
}

/* ek modüllerin (modeller.js, ekler.js) kullandığı motor yardımcıları */
const MC = {
  D: () => D, betik: () => betik, $, el, sv, renk, rgba, sinirla, ara, yumusak, kalemHizi, nabiz, y1, cizdir, dar: darEkran,
  nesne, ogeEl, ucusKur, satir, parlatHtml, htmlNesneCiz: o => htmlNesneCiz(o)
};
SA.EK.baglan(MC);
SA.GORSEL.baglan(MC);

/* ───────────────────────── açılış ve denetimler ───────────────────────── */
function adresiYaz() {
  const u = new URL(location.href);
  const tek = sorular.filter(x => x.no === betik.no).length === 1;
  u.searchParams.set('soru', tek ? betik.no : betik.kimlik);
  u.searchParams.set('sahne', String(sahneNo + 1));
  u.searchParams.delete('an'); u.searchParams.delete('t'); u.searchParams.delete('tarama');
  history.replaceState(null, '', u);
}
/* yüklü listeden bir soruyu açar */
function sec(i, secenek = {}) {
  oynuyor = false; plan = null; D = null; betik = null;
  soruNo = sinirla(Math.round(i), 0, sorular.length - 1);
  const x = sorular[soruNo];
  $('#soruSec').value = String(soruNo);
  const noktalar = $('#noktalar'); noktalar.textContent = '';
  paket = x.paket;
  betik = SA.derle(x.kayit, x.paket);
  betik.sahneler.forEach((s, k) => {
    const d = el('button', 'nokta', noktalar); d.type = 'button'; d.title = `${k + 1}. ${s.baslik}`;
    d.setAttribute('role', 'tab'); d.setAttribute('aria-label', `Sahne ${k + 1}: ${s.baslik}`);
    d.onclick = () => { d.blur(); atla(k); };
  });
  $('#hataSeridi').hidden = true;
  const sonuc = denetle();
  denetimGoster(sonuc, secenek.denetim);
  window.motor.denetim = sonuc;
  git(secenek.sahne || 0, { son: secenek.son, t: secenek.t });
  oynuyor = !!secenek.oynat; oynatDugmesi();
  document.body.dataset.hazir = betik.kimlik;
  return sonuc;
}
/* adresteki «soru=»: tam kimlik, kimliğin sonu («m6-t06.q032») ya da kısa numara («q032») */
function soruEslesenler(ad) {
  const bul = f => sorular.map((x, i) => i).filter(i => f(sorular[i]));
  let l = bul(x => x.kimlik === ad);
  if (l.length) return l.slice(0, 1);
  l = bul(x => x.kimlik.endsWith('.' + ad) || x.no === ad);
  if (!l.length && ad.includes('-')) l = bul(x => x.no === ad.split('-').pop()); // eski biçim: «mat-q005»
  return l;
}
function soruBul(ad) {
  const l = ad ? soruEslesenler(ad) : [];
  const farkli = new Set(l.map(i => sorular[i].kimlik)).size; // aynı kayıt iki dosyadan yüklendiyse belirsizlik sayılmaz
  const u = $('#kimlikUyari');
  if (!u) return l.length ? l[0] : 0; // önbellekten gelen eski index.html'de öğe yok
  u.hidden = farkli < 2;
  u.textContent = farkli < 2 ? '' : `«${ad}» ${farkli} soruya uyuyor; ilk eşleşen açıldı: ${sorular[l[0]].kimlik}. Ötekini listeden seçin ya da adrese tam kimliği yazın.`;
  return l.length ? l[0] : 0;
}
async function ac(q) {
  const dosyalar = await SA.yukle({ dosya: q.get('dosya'), paket: q.get('paket') });
  const secim = $('#soruSec'); secim.textContent = '';
  sorular = [];
  for (const f of dosyalar) {
    const grup = el('optgroup', '', secim);
    grup.label = `${f.paket.baslik.grade ? f.paket.baslik.grade + '. sınıf ' : ''}${f.paket.baslik.subject || ''} · ${f.dosya}`.trim();
    for (const kayit of f.kayitlar) {
      const soru = f.paket.sorular.get(kayit.questionId), no = String(kayit.questionId).split('.').pop();
      const ad = `${no} · seviye ${soru ? soru.level : '?'} · ${(kayit.sahneler || []).length} sahne`;
      const o = el('option', '', grup, ad); o.value = String(sorular.length);
      sorular.push({ kayit, paket: f.paket, dosya: f.dosya, kimlik: kayit.questionId, no, ad });
    }
  }
}
function baslat() {
  const q = new URLSearchParams(location.search);
  const son = q.get('an') === 'son', an = q.has('t') ? parseFloat(q.get('t')) : null;
  const secim = $('#soruSec');
  secim.onchange = () => {
    secim.blur();
    $('#kimlikUyari').hidden = true;
    const u = new URL(location.href);
    for (const k of ['sahne', 'an', 't', 'denetim', 'tarama']) u.searchParams.delete(k);
    const x = sorular[+secim.value];
    u.searchParams.set('soru', sorular.filter(z => z.no === x.no).length === 1 ? x.no : x.kimlik);
    history.replaceState(null, '', u);
    try { sec(+secim.value, { oynat: true }); } catch (e) { hataGoster(e); }
  };
  $('#oynat').onclick = () => { $('#oynat').blur(); if (plan) oynatDurdur(); };
  $('#onceki').onclick = () => { $('#onceki').blur(); if (plan) atla(sahneNo - 1); };
  $('#sonraki').onclick = () => { $('#sonraki').blur(); if (plan) atla(sahneNo + 1); };
  $('#bastan').onclick = () => { $('#bastan').blur(); if (!plan) return; oynuyor = false; git(0); oynuyor = true; oynatDugmesi(); adresiYaz(); };
  $('#hizlar').querySelectorAll('button').forEach(d => {
    d.onclick = () => { d.blur(); hiz = +d.dataset.hiz; $('#hizlar').querySelectorAll('button').forEach(x => x.classList.toggle('secili', x === d)); };
  });
  document.addEventListener('keydown', e => {
    if (!plan || e.altKey || e.ctrlKey || e.metaKey) return;
    const hedef = e.target;
    if (hedef && hedef.tagName === 'SELECT') return;
    if (e.code === 'Space') { if (hedef && hedef.tagName === 'BUTTON') return; e.preventDefault(); oynatDurdur(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); atla(sahneNo + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); atla(sahneNo - 1); }
  });
  new ResizeObserver(() => { try { ciz(); } catch (e) { hataGoster(e); } }).observe($('#govde'));
  window.motor = {
    sorular: () => sorular.map(x => ({ kimlik: x.kimlik, no: x.no, dosya: x.dosya, ad: x.ad })),
    sec: (i, secenek) => sec(i, secenek || {}),
    git: (sahne, secenek) => { git(sahne - 1, secenek || {}); },
    durum: () => ({ soru: betik && betik.no, kimlik: betik && betik.kimlik, sahne: sahneNo + 1, t, toplam: plan && plan.toplam, oynuyor, bitti, hiz }),
    plan: () => plan && plan.kayitlar.map(k => ({ yap: k.a.yap, at: k.a.at || null, bas: y1(k.bas * 10) / 10, sure: k.ey.sure, oto: !!k.a.oto })),
    ilerle: sn => { const adimBoyu = 1 / 30; const once = oynuyor; oynuyor = true; for (let x = 0; x < sn && oynuyor; x += adimBoyu) { adim(adimBoyu); ciz(); } oynuyor = once && !bitti; oynatDugmesi(); },
    hatalar: () => (D ? D.hatalar.slice() : []),
    betik: () => betik,
    denetim: []
  };
  if (location.protocol === 'file:') {
    hataGoster(new Error('Sayfa dosyadan açılınca sahne dosyası ve paket okunamaz. Yerel sunucuyla açın (URETIM-NOTU.md, «Açmak»).'));
    return;
  }
  const tarama = q.get('tarama') === '1';
  ac(q).then(() => {
    requestAnimationFrame(kare);
    if (tarama) return SA.tara();
    sec(soruBul(q.get('soru')), {
      sahne: Math.max(0, (parseInt(q.get('sahne'), 10) || 1) - 1), son, t: an,
      denetim: q.get('denetim') === '1', oynat: !son && an == null && q.get('denetim') !== '1'
    });
    return null;
  }).catch(hataGoster);
}
baslat();
})();
