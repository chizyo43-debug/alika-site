/* Derleme: sahne kaydı + soru → motorun oynattığı yapı (HAT-KARARLARI §4).
 * Burada yalnız saf hesap vardır: şekli içe alma, kısaltmaları açma, etiketi metniyle bulma,
 * sahne sonu görünürlüğü, kendiliğinden kamera ve yerleşim geometrisi.
 */
(function () {
'use strict';

const SA = window.SA;
const GEOMETRI = ['cokgen', 'cizgi', 'nokta', 'cember', 'ayrac'];
SA.GEOMETRI_TIPLERI = GEOMETRI;
SA.SEKIL_TIPLERI = GEOMETRI.concat('etiket');
SA.HTML_TIPLERI = ['serit', 'sema', 'karsilastirma', 'bilgi', 'cumle'];

/* paket renk adları → motor renk adları */
const renkAdi = (ad, yoksa = null) => {
  if (ad == null) return yoksa;
  if (ad === 'none') return null;
  if (ad === 'surface') return 'beyaz';
  return String(ad).replace(/-([a-z])/g, (_, h) => h.toUpperCase());
};

/* ───────────────────────── paket şeklini içe alma (§4.4) ───────────────────────── */
function dikAyak(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1);
  const yuvarla = v => Math.round(v * 1e6) / 1e6;
  return [yuvarla(a[0] + t * dx), yuvarla(a[1] + t * dy)];
}
function sekilIceAl(soru, hata) {
  const f = soru.figure, l = [];
  if (!f) { hata('paketSekli: sorunun şekli (figure) yok'); return { nesneler: l, yAsagi: false }; }
  const taninmayan = (nesne, izinli, ad) => Object.keys(nesne || {}).filter(k => !izinli.includes(k))
    .forEach(k => hata(`paketSekli: desteklenmeyen ${ad} alanı «${k}»`));
  if (f.kind === 'shape' && f.type === 'polygon' && Array.isArray(f.points)) {
    taninmayan(f, ['kind', 'type', 'points', 'sideLabels', 'marks', 'altTextKey'], 'şekil');
    const m = f.marks || {};
    taninmayan(m, ['parallel', 'equal', 'right', 'height'], 'işaret');
    const gruplu = g => (g || []).flatMap((kenarlar, i) => SA.dizi(kenarlar).map(k => ({ i: k, n: i + 1 })));
    l.push({ id: 'S', tip: 'cokgen', noktalar: f.points, kenar: 'ink', dolgu: 'accentSoft', paralel: gruplu(m.parallel), esit: gruplu(m.equal), dik: m.right || [] });
    let yukseklikEtiketi = null;
    if (m.height) {
      const h = m.height, N = f.points.length, p = f.points[h.from];
      const ayak = dikAyak(p, f.points[h.to], f.points[(h.to + 1) % N]);
      l.push({ id: 'S.yuk', tip: 'cizgi', a: p, b: ayak, kesik: true, dikAci: true });
      if (h.labelKey) yukseklikEtiketi = { id: 'S.yuk.et', tip: 'etiket', anahtar: h.labelKey, cizgi: 'S.yuk' };
    }
    for (const [i, anahtar] of Object.entries(f.sideLabels || {})) l.push({ id: `S.k${i}`, tip: 'etiket', anahtar, kenar: { nesne: 'S', i: +i } });
    if (yukseklikEtiketi) l.push(yukseklikEtiketi);
    return { nesneler: l, yAsagi: false };
  }
  if (f.kind === 'diagram' && Array.isArray(f.elements)) {
    taninmayan(f, ['kind', 'viewBox', 'elements', 'altTextKey'], 'diagram');
    const etiketler = [];
    f.elements.forEach((e, i) => {
      const id = `S.e${i}`;
      const ortak = {
        id, kalin: e.width || 1.5, kesik: e.style === 'dashed', birim: true,
        kenar: renkAdi(e.stroke, 'ink'), dolgu: renkAdi(e.fill),
        tarama: e.pattern ? renkAdi(e.patternColor, 'muted') : null
      };
      if (e.type === 'polygon') l.push(Object.assign({ tip: 'cokgen', noktalar: e.points }, ortak));
      else if (e.type === 'rect') l.push(Object.assign({ tip: 'cokgen', noktalar: [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]] }, ortak));
      else if (e.type === 'line') l.push({ id, tip: 'cizgi', a: [e.x1, e.y1], b: [e.x2, e.y2], renk: ortak.kenar || 'ink', kalin: ortak.kalin, kesik: ortak.kesik, birim: true });
      else if (e.type === 'circle') l.push(Object.assign({ tip: 'cember', merkez: [e.x, e.y], r: e.r }, ortak));
      else if (e.type === 'ellipse') l.push(Object.assign({ tip: 'cember', merkez: [e.x, e.y], r: e.rx, ry: e.ry }, ortak));
      else if (e.type === 'text') { // yazı öğesi: S.e<i> etiketin kendisidir
        if (e.labelKey) etiketler.push({ id, tip: 'etiket', anahtar: e.labelKey, nokta: [e.x ?? e.labelX, e.y ?? e.labelY], kay: [0, 0] });
        else hata(`paketSekli: yazı öğesinde labelKey yok (S.e${i})`);
        return;
      } else hata(`paketSekli: desteklenmeyen diagram öğesi «${e.type}» (S.e${i})`);
      if (e.labelKey) etiketler.push({ id: `${id}.et`, tip: 'etiket', anahtar: e.labelKey, nokta: [e.labelX, e.labelY], kay: [0, 0] });
    });
    return { nesneler: l.concat(etiketler), yAsagi: true };
  }
  hata(`paketSekli: desteklenmeyen şekil türü «${f.kind}${f.type ? '/' + f.type : ''}»`);
  return { nesneler: l, yAsagi: false };
}

/* çizge geometrisinde bölge: 640×400 tuval koordinatı çizicinin dönüşümüyle viewBox'a çevrilir */
function cizgeBolgesi(f, k, liste, hata) {
  if (!f || f.kind !== 'diagram') { hata('"bolge" hedefi paket görselinde ya da çizgede kullanılır'); return 'S'; }
  if (!(Array.isArray(k) && k.length === 4 && k.every(Number.isFinite) && k[0] < k[2] && k[1] < k[3] && k[0] >= 0 && k[1] >= 0 && k[2] <= 640 && k[3] <= 400)) { hata('"bolge" [x0, y0, x1, y1] 640×400 tuval içinde olmalı'); return 'S'; }
  const [vx, vy, vw, vh] = f.viewBox || [0, 0, 100, 60], s = Math.min(608 / vw, 368 / vh), ox = (640 - vw * s) / 2 - vx * s, oy = (400 - vh * s) / 2 - vy * s;
  const x = v => Math.round((v - ox) / s * 1000) / 1000, y = v => Math.round((v - oy) / s * 1000) / 1000;
  const id = `S.bolge_${k.join('_')}`;
  if (!liste.some(n => n.id === id)) liste.push({ id, tip: 'cokgen', noktalar: [[x(k[0]), y(k[1])], [x(k[2]), y(k[1])], [x(k[2]), y(k[3])], [x(k[0]), y(k[3])]], kenar: null, dolgu: null, birim: true });
  return id;
}

/* ───────────────────────── geometri (dünya koordinatı) ───────────────────────── */
/* dönme (derece; pozitif = ekranda saat yönünün tersi) ve öteleme uygulanmış nokta */
SA.donustur = function ([x, y], d, yAsagi) {
  let X = x, Y = y;
  if (d && d.aci && d.merkez) {
    const [mx, my] = d.merkez, r = (yAsagi ? -d.aci : d.aci) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    X = mx + (x - mx) * c - (y - my) * s; Y = my + (x - mx) * s + (y - my) * c;
  }
  return [X + ((d && d.dx) || 0), Y + ((d && d.dy) || 0)];
};
const orta = l => [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length];
const ekranVektor = ([x, y], yAsagi) => [x, yAsagi ? y : -y];
/* A–B kenarına dik birim vektör (ekran yönünde), «disari» noktasından uzağa */
function disNormal(A, B, iceNokta, yAsagi) {
  const a = ekranVektor(A, yAsagi), b = ekranVektor(B, yAsagi), c = ekranVektor(iceNokta, yAsagi);
  let nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
  if (((a[0] + b[0]) / 2 - c[0]) * nx + ((a[1] + b[1]) / 2 - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
  return [Math.abs(nx) < 1e-9 ? 0 : nx, Math.abs(ny) < 1e-9 ? 0 : ny];
}
function parcaUzakligi(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function icindeMi([x, y], P) {
  let ic = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ic = !ic;
  }
  return ic;
}
const olcek = P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1; };

/* Etiketin dayandığı nokta ve kendiliğinden yerleşimi.
 * defs: bütün nesne tanımları; durum(id) → {dx, dy, aci, merkez} ; döner: {nokta, kay, hiza, yon, oto} */
SA.etiketYeri = function (n, defs, durum, yAsagi) {
  const noktalar = d => d.noktalar.map(p => SA.donustur(p, durum(d.id), yAsagi));
  const bul = id => defs.find(d => d.id === id);
  let nokta = null, tur = 'serbest', yon = [0, 1];
  if (n.kenar && typeof n.kenar === 'object') {
    const d = bul(n.kenar.nesne), P = noktalar(d), i = n.kenar.i, A = P[i], B = P[(i + 1) % P.length];
    nokta = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; yon = disNormal(A, B, orta(P), yAsagi); tur = 'kenar';
  } else if (n.ic) {
    nokta = orta(noktalar(bul(n.ic))); tur = 'ic';
  } else if (n.cizgi) {
    const d = bul(n.cizgi), A = SA.donustur(d.a, durum(d.id), yAsagi), B = SA.donustur(d.b, durum(d.id), yAsagi);
    nokta = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; tur = 'cizgi';
  } else {
    nokta = n.nokta || [0, 0];
    if (!n.kay) {
      for (const d of defs.filter(x => x.tip === 'cokgen')) {
        const P = noktalar(d);
        const i = P.findIndex((A, k) => parcaUzakligi(nokta, A, P[(k + 1) % P.length]) < olcek(P) * 0.012);
        if (i >= 0) { yon = disNormal(P[i], P[(i + 1) % P.length], orta(P), yAsagi); tur = 'kenar'; break; }
        if (icindeMi(nokta, P)) tur = 'ic';
      }
    }
  }
  let kay = [0, 5], hiza = 'middle';
  if (tur === 'kenar') {
    const [nx, ny] = yon;
    kay = [Math.round(nx * 10), Math.round((ny > 0 ? 24 * ny : 12 * ny) + (1 - Math.abs(ny)) * 5)];
    hiza = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
  } else if (tur === 'cizgi') { kay = [9, 0]; hiza = 'start'; }
  return { nokta, kay: n.kay || kay, hiza: n.hiza || hiza, yon: tur === 'kenar' ? yon : [0, 1], oto: !n.kay };
};

/* Ayracın dayandığı uçlar ve dışa bakan yönü (ekran yönünde birim vektör) */
SA.ayracYeri = function (n, defs, durum, yAsagi) {
  const A = SA.donustur(n.a, durum(n.id), yAsagi), B = SA.donustur(n.b, durum(n.id), yAsagi);
  const YON = { alt: [0, 1], ust: [0, -1], sol: [-1, 0], sag: [1, 0] };
  if (n.yon && YON[n.yon]) return { A, B, yon: YON[n.yon] };
  const cokgenler = defs.filter(d => d.tip === 'cokgen').map(d => d.noktalar.map(p => SA.donustur(p, durum(d.id), yAsagi)));
  const tasiyan = cokgenler.filter(P => [A, B].every(p => P.some((q, i) => parcaUzakligi(p, q, P[(i + 1) % P.length]) < olcek(P) * 0.012)));
  const secilen = tasiyan.length ? tasiyan : cokgenler;
  if (!secilen.length) return { A, B, yon: [0, 1] };
  return { A, B, yon: disNormal(A, B, orta(secilen.map(orta)), yAsagi) };
};

/* Ayracın sardığı kenarda, aynı tarafta görünen bir kenar etiketi varsa ayraç onun dışına alınır (px).
 * gorunenler: sahne sonunda görünen etiket tanımları; genislik(n) → etiketin piksel genişliği */
SA.ayracEkPay = function (ayrac, defs, durum, yAsagi, gorunenler, genislik) {
  if (ayrac.kay) return 0;
  const { A, B, yon } = SA.ayracYeri(ayrac, defs, durum, yAsagi), boy = olcek([A, B]);
  let ek = 0;
  for (const n of gorunenler) {
    const y = SA.etiketYeri(n, defs, durum, yAsagi);
    if (!y.oto || parcaUzakligi(y.nokta, A, B) > boy * 0.012) continue;
    if (y.yon[0] * yon[0] + y.yon[1] * yon[1] < 0.9) continue;
    ek = Math.max(ek, Math.abs(yon[1]) > 0.7 ? 20 : genislik(n) + 12);
  }
  return Math.round(ek);
};

/* ───────────────────────── etiket metni ve hedef çözümü (§4.5) ───────────────────────── */
function etiketBul(h, etiketler, hata) {
  const bul = metin => {
    const uyan = etiketler.filter(e => e.metin === metin);
    if (!uyan.length) { hata(`şekilde «${metin}» etiketi yok`); return null; }
    if (uyan.length > 1 && !Number.isInteger(h.nth)) { hata(`«${metin}» şekilde ${uyan.length} kez geçiyor; "nth" verin`); return uyan[0].id; }
    const e = uyan[(h.nth || 1) - 1];
    if (!e) { hata(`«${metin}» için nth ${h.nth} yok`); return null; }
    return e.id;
  };
  const idler = SA.dizi(h.etiket).map(bul).filter(Boolean);
  const yeni = Object.assign({}, h);
  delete yeni.etiket; delete yeni.nth;
  yeni.nesne = Array.isArray(h.etiket) ? idler : idler[0] || `?${h.etiket}`;
  return yeni;
}

/* ───────────────────────── okuma birimi alanları (TASARIM-2 §4) ───────────────────────── */
/* bag / iddia: cumle, cumleler, satir_no, oncul, dize → cumleler (birim numaraları) */
function birimAlanlari(a, birim, hata) {
  const alanlar = Object.keys(SA.BIRIM_ALANI).filter(k => a[k] != null);
  if (!alanlar.length && a.cumleler == null) return a;
  const l = [];
  const ekle = (alan, v) => {
    try { if (!birim) throw new Error(`«${alan}» yalnız «metin» türünde kullanılır`); l.push(SA.birimNo(alan, v, birim)); } catch (e) { hata(e.message); }
  };
  SA.dizi(a.cumleler).forEach(v => ekle('cumle', v));
  for (const k of alanlar) SA.dizi(a[k]).forEach(v => ekle(k, v));
  const y = Object.assign({}, a);
  for (const k of alanlar) delete y[k];
  y.cumleler = l;
  return y;
}

/* ───────────────────────── iddia kısaltması (§4.9; TASARIM-2 §3.3) ───────────────────────── */
function iddiaAc(a, hata) {
  const at = a.at || {};
  if (!Number.isInteger(a.sik)) { hata('iddia: "sik" zorunlu'); return []; }
  if (typeof at !== 'object' || !at.odak || !at.damga || !a.damga) { hata('iddia: "at.odak", "at.damga" ve "damga" zorunlu'); return []; }
  if (a.bilgi != null) { // bilgi türü: şık karta bağlanır
    const l = [{ at: at.odak, gecikme: 0, yap: 'vurgula', odak: a.sik }];
    if (a.sikAlinti) l.push({ at: at.odak, gecikme: 0.4, yap: 'isaretle', tur: 'altcizgi', renk: 'accent', id: `iddia${a.sik}`, sure: 0.6, hedef: { alan: 'sik', sik: a.sik, alinti: a.sikAlinti } });
    l.push({ at: at.bag || at.odak, gecikme: at.bag ? 0 : 0.75, yap: 'bag', id: `bag${a.sik}`, sik: a.sik, bilgi: SA.dizi(a.bilgi) });
    l.push({ at: at.damga, gecikme: 0, yap: 'damga', sik: a.sik, yuvaya: true, ele: !!a.ele, metin: a.neden ? `${a.damga} · ${a.neden}` : a.damga, kisa: a.kisa || a.damga });
    return l;
  }
  const cumleler = a.cumleler || (a.cumle != null ? [a.cumle] : []);
  const kanitli = cumleler.length || a.kapsam === 'tum';
  const kanitAt = at.kanit || at.odak, bagAt = at.bag || kanitAt;
  const l = [{ at: at.odak, gecikme: 0, yap: 'vurgula', odak: a.sik }];
  if (a.sikAlinti) l.push({ at: at.odak, gecikme: 0.4, yap: 'isaretle', tur: 'altcizgi', renk: 'accent', id: `iddia${a.sik}`, sure: 0.6, hedef: { alan: 'sik', sik: a.sik, alinti: a.sikAlinti } });
  cumleler.forEach((c, i) => l.push({ at: kanitAt, gecikme: i * SA.SIRA_ARASI, yap: 'isaretle', tur: 'boya', id: `boya${c}`, sahibi: a.sik, hedef: { cumle: c, _birim: true } }));
  if (a.cekirdek) {
    l.push({
      at: kanitAt, gecikme: 0.7 + Math.max(0, cumleler.length - 1) * SA.SIRA_ARASI, yap: 'isaretle', tur: 'cekirdek',
      id: `cek${cumleler[0] || 0}`, sahibi: a.sik, hedef: { alan: 'baglam', alinti: a.cekirdek }
    });
  }
  if (kanitli) {
    const bag = { at: bagAt, gecikme: 0, yap: 'bag', id: `bag${a.sik}`, sik: a.sik };
    if (a.kapsam === 'tum') bag.kapsam = 'tum'; else bag.cumleler = cumleler;
    l.push(bag);
  }
  const damga = { at: at.damga, gecikme: 0, yap: 'damga', sik: a.sik, yuvaya: true, ele: !!a.ele, metin: a.damga };
  if (a.kisa) damga.kisa = a.kisa;
  l.push(damga);
  return l;
}

/* ───────────────────────── sahne sonu durumu ───────────────────────── */
function sahneSonlari(sahneler, nesneler, iceAlinan, hata) {
  const tanim = new Map(nesneler.map(n => [n.id, n]));
  const durum = new Map(nesneler.map(n => {
    const d = { g: false, dx: 0, dy: 0, aci: 0, merkez: null, metin: null, model: null };
    if (SA.MODEL[n.tip]) {
      const eksik = SA.MODEL[n.tip].zorunlu.filter(k => n[k] == null);
      if (eksik.length) hata(`nesne «${n.id}» (${n.tip}): zorunlu alan yok: ${eksik.join(', ')}`);
      else d.model = SA.MODEL[n.tip].baslangic(n);
    }
    return [n.id, d];
  }));
  const kopya = () => new Map(Array.from(durum, ([k, v]) => [k, Object.assign({}, v)]));
  return sahneler.map((s, si) => {
    const bas = kopya();
    for (const a of s.eylemler) {
      const h = a.hedef || {};
      if (SA.MODEL_EYLEMLERI.includes(a.yap) && !a._gorsel) {
        try {
          for (const x of SA.modelUygula(a, id => { const d = durum.get(id); return d && d.model ? { n: tanim.get(id), durum: d.model } : null; })) durum.get(x.id).model = x.sonra;
        } catch (e) { hata(`Sahne ${si + 1}: ${e.message}`); }
        continue;
      }
      let idler = SA.dizi(h.nesne).concat(SA.dizi(h.bilgi));
      if (h.sekil) idler = iceAlinan;
      for (const id of idler) {
        const d = durum.get(id);
        if (!d) continue;
        if (a.yap === 'ciz') d.g = true;
        else if (a.yap === 'goster' && !h.ozellik && (a.opaklik ?? 1) > 0.05) d.g = true;
        else if (a.yap === 'gizle' && !h.ozellik) d.g = (a.opaklik ?? 0) > 0.05;
        else if (a.yap === 'tasi' && a.kay) { d.dx += a.kay[0]; d.dy += a.kay[1]; }
        else if (a.yap === 'dondur') { d.aci += a.aci; d.merkez = a.merkez; }
        else if (a.yap === 'donustur') d.metin = a.metin;
      }
    }
    return { bas, son: kopya() };
  });
}

/* ───────────────────────── kendiliğinden kamera (§4.3) ───────────────────────── */
function kameraHesapla(nesneler, an, yAsagi, etiketMetni, dar) {
  const durumSon = id => an.son.get(id) || {};
  const gorunen = nesneler.filter(n => (SA.SEKIL_TIPLERI.includes(n.tip) || SA.MODEL[n.tip]) && an.son.get(n.id) && an.son.get(n.id).g);
  if (!gorunen.length) return null;
  const yalnizModel = gorunen.every(n => SA.MODEL[n.tip]);
  if (dar && !yalnizModel) return null; // dar ekran görünümü yalnız modellerden oluşan sahne içindir
  const noktalar = [], modelPayi = [0, 0, 0, 0];
  for (const n of gorunen) {
    for (const durum of [an.bas.get(n.id), an.son.get(n.id)]) {
      if (durum !== an.son.get(n.id) && !durum.g) continue;
      const T = p => SA.donustur(p, durum, yAsagi);
      if (SA.MODEL[n.tip] && durum.model) {
        noktalar.push(...SA.MODEL[n.tip].noktalar(n, durum.model, dar));
        SA.MODEL[n.tip].pay(n, durum.model, dar).forEach((v, i) => { modelPayi[i] = Math.max(modelPayi[i], v); });
        continue;
      }
      if (n.tip === 'cokgen') n.noktalar.forEach(p => noktalar.push(T(p)));
      else if (n.tip === 'cizgi' || n.tip === 'ayrac') noktalar.push(T(n.a), T(n.b));
      else if (n.tip === 'nokta') noktalar.push(T(n.nokta));
      else if (n.tip === 'cember') [[-1, -1], [1, 1]].forEach(([i, j]) => noktalar.push(T([n.merkez[0] + i * n.r, n.merkez[1] + j * (n.ry || n.r)])));
    }
    if (n.tip === 'etiket') noktalar.push(SA.etiketYeri(n, nesneler, durumSon, yAsagi).nokta);
  }
  if (!noktalar.length) return null;
  const xs = noktalar.map(p => p[0]), ys = noktalar.map(p => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y2 = Math.max(...ys);
  const buyukluk = Math.max(x1 - x0, y2 - y0) || 1;
  if (x1 - x0 < buyukluk * 0.05) { x0 -= buyukluk * 0.25; x1 += buyukluk * 0.25; }
  if (y2 - y0 < buyukluk * 0.05) { y0 -= buyukluk * 0.25; y2 += buyukluk * 0.25; }
  const pay = [18, 18, 18, 18].map((v, i) => Math.max(dar ? 10 : v, modelPayi[i])); // üst, sağ, alt, sol (px)
  const ustY = yAsagi ? y0 : y2, altY = yAsagi ? y2 : y0, es = buyukluk * 0.02;
  const buyut = (i, v) => { pay[i] = Math.max(pay[i], Math.round(v)); };
  for (const n of gorunen) {
    if (n.tip === 'etiket') {
      const y = SA.etiketYeri(n, nesneler, durumSon, yAsagi);
      const gen = etiketMetni(n, durumSon(n.id)).length * 8.4, [kx, ky] = y.kay;
      if (Math.abs(y.nokta[1] - ustY) < es) buyut(0, -ky + 18);
      if (Math.abs(y.nokta[1] - altY) < es) buyut(2, ky + 12);
      if (Math.abs(y.nokta[0] - x0) < es) buyut(3, (y.hiza === 'end' ? gen : y.hiza === 'start' ? 0 : gen / 2) - kx + 10);
      if (Math.abs(y.nokta[0] - x1) < es) buyut(1, (y.hiza === 'start' ? gen : y.hiza === 'end' ? 0 : gen / 2) + kx + 10);
    } else if (n.tip === 'ayrac') {
      const ek = SA.ayracEkPay(n, nesneler, durumSon, yAsagi, gorunen.filter(x => x.tip === 'etiket'), x => etiketMetni(x, durumSon(x.id)).length * 8.4);
      const y = SA.ayracYeri(n, nesneler, durumSon, yAsagi), kayma = 8 + ((n.seviye || 1) - 1) * 33 + 34 + ek;
      const gen = SA.duzParca(n.parcalar || []).length * 8.4, [nx, ny] = y.yon;
      if (ny < -0.7) buyut(0, kayma); else if (ny > 0.7) buyut(2, kayma);
      else if (nx > 0) buyut(1, kayma + gen); else buyut(3, kayma + gen);
    }
  }
  const yv = v => Math.round(v * 1000) / 1000;
  const kamera = { kutu: [yv(x0), yv(y0), yv(x1), yv(y2)], bosluk: pay };
  if (dar) { // sahnedeki modellerin en sıkı dikey sınırı
    const l = gorunen.map(n => SA.MODEL[n.tip].esneme(n));
    kamera.model = { tavan: Math.min(...l.map(e => e.tavan)), enAz: Math.max(...l.map(e => e.enAz || 0)) };
  }
  return kamera;
}
/* geniş görünüm + (yalnız model içeren sahnede) telefon görünümü */
function kameraIkili(nesneler, an, yAsagi, etiketMetni) {
  const k = kameraHesapla(nesneler, an, yAsagi, etiketMetni);
  if (k) { const d = kameraHesapla(nesneler, an, yAsagi, etiketMetni, true); if (d) k.dar = d; }
  return k;
}

/* ───────────────────────── derleme ───────────────────────── */
SA.derle = function (kayit, paket) {
  const soru = paket.sorular.get(kayit.questionId);
  if (!soru) throw new Error(`Pakette soru yok: ${kayit.questionId}`);
  const hatalar = [];
  const b = {
    kimlik: kayit.questionId, no: kayit.questionId.split('.').pop(), tur: kayit.tur, soru, kayit,
    dogru: soru.correct, anlatimSiniri: SA.ANLATIM_SINIRI[kayit.tur], nesneler: [], sahneler: [],
    kamera: kayit.kamera || null, yAsagi: false, iceAlinan: [], hatalar
  };
  if (!SA.ANLATIM_SINIRI[kayit.tur]) hatalar.push(`tur «${kayit.tur}»: sekil, metin ya da bilgi olmalı`);
  const mk = SA.metinKok(soru, kayit.tur);
  b.metin = mk.metin; b.kokMetni = mk.kok;
  b.birim = null;
  if (kayit.tur === 'metin') { try { b.birim = SA.birimBol(SA.amiCoz(b.metin).duz, kayit.birim); } catch (e) { hatalar.push(e.message); b.birim = { baslik: null, tur: 'cumle', birimler: [] }; } }
  const figurEtiketleri = [];
  (function gez(v) { if (typeof v === 'string') { try { figurEtiketleri.push(paket.etiket(v)); } catch (e) { /* etiket anahtarı değil */ } } else if (v && typeof v === 'object') Object.values(v).forEach(gez); })(soru.figure);
  b.serbest = SA.serbestHarfler(soru, figurEtiketleri);

  b.gorsel = null;
  if (kayit.paketSekli) {
    // çizge ve çokgen «sekil» türünde motorun geometrisiyle; öteki her görsel (ve öteki türler) aktarıcı çıktısıyla
    if (soru.figure && (kayit.tur !== 'sekil' || SA.cizimGerekli(soru))) {
      b.gorsel = SA.GORSEL.hazirla(kayit, soru, paket, m => hatalar.push(m));
      if (b.gorsel) { b.nesneler = SA.kopya(b.gorsel.nesneler); b.iceAlinan = ['S']; }
    } else {
      const ic = sekilIceAl(soru, m => hatalar.push(m));
      b.nesneler = SA.kopya(ic.nesneler); b.yAsagi = ic.yAsagi; b.iceAlinan = ic.nesneler.map(n => n.id);
    }
  }
  const bolgeler = []; // çizge geometrisinde {"bolge"} hedefleri: görünmez çokgen
  const gorselDurum = {};
  for (const n of kayit.nesneler || []) { // aynı kimlik: içe alınan nesnenin alanlarını değiştirir
    const eski = b.nesneler.find(x => x.id === n.id);
    if (eski) Object.assign(eski, SA.kopya(n));
    else if (!n.tip) hatalar.push(`nesne «${n.id}»: tip yok (içe alınan böyle bir nesne de yok)`);
    else b.nesneler.push(SA.kopya(n));
  }
  for (const n of b.nesneler) { // kaynaktan kurulan cümle şeridi: parçalar «bol» öbekleri ya da sözcükler
    if (n.tip !== 'cumle' || n.parcalar) continue;
    const al = n.kaynak && n.kaynak.alinti;
    if (!al) { hatalar.push(`nesne «${n.id}»: cümle şeridi için «parcalar» ya da «kaynak» gerekli`); n.parcalar = []; continue; }
    const obekler = n.bol || al.trim().split(/\s+/);
    if (obekler.join(' ').replace(/\s+/g, ' ') !== al.trim().replace(/\s+/g, ' ')) hatalar.push(`nesne «${n.id}»: «bol» öbekleri birleşince alıntıyı vermiyor`);
    n.parcalar = obekler.map((t, i) => ({ id: `w${i + 1}`, t }));
  }
  /* şekil etiketleri (paket metniyle) */
  const etiketler = [];
  for (const n of b.nesneler) {
    if (n.tip !== 'etiket' || !b.iceAlinan.includes(n.id) || !n.anahtar) continue;
    try { etiketler.push({ id: n.id, metin: paket.etiket(n.anahtar) }); } catch (e) { hatalar.push(e.message); }
  }

  let otoParca = 0;
  b.sahneler = (kayit.sahneler || []).map((s, si) => {
    const hata = m => hatalar.push(`Sahne ${si + 1}: ${m}`);
    const coz = h => {
      if (!h || typeof h !== 'object') return h;
      if (h.etiket != null) return b.gorsel ? b.gorsel.etiketHedefi(h) : etiketBul(h, etiketler, hata);
      if (h.bolge != null) {
        if (b.gorsel) return b.gorsel.bolgeHedefi(h);
        const ad = cizgeBolgesi(soru.figure, h.bolge, bolgeler, hata);
        const y = Object.assign({}, h); delete y.bolge; y.nesne = ad; return y;
      }
      if (h._birim) return h; // iddia açılımından: numara zaten çözülmüş
      const alan = Object.keys(SA.BIRIM_ALANI).find(k => h[k] != null);
      if (alan) { // {satir_no} / {oncul} / {dize} / {cumle} → birim numarası
        const y = Object.assign({}, h); delete y[alan];
        try { if (!b.birim) throw new Error(`«${alan}» hedefi yalnız «metin» türünde kullanılır`); y.cumle = SA.birimNo(alan, h[alan], b.birim); } catch (e) { hata(e.message); y.cumle = -1; }
        return y;
      }
      if (h.bilgi != null && h.alinti && !h.alan) return Object.assign({ alan: 'bilgi' }, h);
      return h;
    };
    const eylemler = [];
    for (const ham0 of s.eylemler || []) {
      let ham = ham0.yap === 'bag' || ham0.yap === 'iddia' ? birimAlanlari(ham0, b.birim, hata) : ham0;
      // bilgi türünde şık görselin bir parçasına da bağlanır: "nesne" = "bilgi"
      if ((ham.yap === 'bag' || ham.yap === 'iddia') && ham.nesne != null && b.gorsel) { ham = Object.assign({}, ham, { bilgi: SA.dizi(ham.bilgi).concat(SA.dizi(ham.nesne)) }); delete ham.nesne; }
      const l = ham.yap === 'iddia' ? iddiaAc(ham, hata) : [SA.kopya(ham)];
      for (const a of l) {
        if (a.hedef && typeof a.hedef === 'object') {
          a.hedef = coz(a.hedef);
          if (a.hedef.sekil && (a.yap !== 'ciz' || b.gorsel)) { a.hedef = Object.assign({}, a.hedef, { nesne: b.iceAlinan }); delete a.hedef.sekil; }
        }
        if (a.kaynak) a.kaynak = coz(a.kaynak);
        if (a.hedefler) a.hedefler = a.hedefler.map(coz);
        if (a.yap === 'dene') a.kaynak = { alan: 'sik', sik: a.sik, alinti: a.metin };
        if (a.yap === 'ok') { a.a = coz(a.a); a.b = coz(a.b); }
        if ((a.yap === 'goster' || a.yap === 'ciz') && a.hedef && typeof a.hedef === 'object') { // kaynaklı veri kartı / şerit uçarak gelir
          const u = SA.dizi(a.hedef.nesne).concat(SA.dizi(a.hedef.bilgi)).map(id => b.nesneler.find(n => n.id === id))
            .filter(n => n && n.kaynak && (n.tip === 'cumle' || (n.tip === 'bilgi' && n.cesit === 'veri'))).map(n => ({ bilgi: n.id, kaynak: n.kaynak }));
          if (u.length) a.ucuslar = u;
        }
        if (a.satir && typeof a.satir === 'object') {
          SA.parcaGez(a.satir.parcalar, p => { if (p.kaynak) { p.kaynak = coz(p.kaynak); if (!p.id) p.id = `_k${++otoParca}`; } });
        }
        if (b.gorsel) {
          if (a.yap === 'nokta' && a.hedef && a.hedef.nesne === 'S') a._gorsel = true;
          if (a._gorsel || SA.GORSEL_EYLEMLERI.includes(a.yap)) { try { b.gorsel.eylemHazirla(a, gorselDurum); } catch (e) { hata(e.message); } }
        } else if (SA.GORSEL_EYLEMLERI.includes(a.yap)) hata(`${a.yap}: yalnız paket görselinde ("paketSekli": true) kullanılır`);
        eylemler.push(a);
      }
    }
    return Object.assign({}, s, { eylemler });
  });

  b.nesneler.push(...bolgeler);
  /* kamera */
  const sonlar = sahneSonlari(b.sahneler, b.nesneler, b.iceAlinan, m => hatalar.push(m));
  const metni = (n, d) => (d && d.metin) || (n.anahtar ? etiketler.find(e => e.id === n.id)?.metin || '' : SA.duzParca(n.parcalar || []));
  b.sonlar = sonlar;
  b.kameraSahne = b.sahneler.map((s, i) => {
    if (b.tur !== 'sekil') return null;
    if (s.kamera) return s.kamera;
    if (b.kamera || s.eylemler.some(a => a.yap === 'kamera')) return null;
    try { return kameraIkili(b.nesneler, sonlar[i], b.yAsagi, metni); } catch (e) { hatalar.push(`Sahne ${i + 1}: kamera hesaplanamadı (${e.message})`); return null; }
  });
  if (b.tur === 'sekil') {
    let ilk = b.kamera || b.kameraSahne[0];
    if (!ilk) { // ilk sahne görünür nesnesizse sonraki ilk görünür sahneye bakılır
      for (let i = 0; i < sonlar.length && !ilk; i++) { try { ilk = kameraIkili(b.nesneler, sonlar[i], b.yAsagi, metni); } catch (e) { /* üstte bildirildi */ } }
    }
    b.ilkKamera = ilk || { kutu: [0, 0, 10, 6], bosluk: [24, 24, 24, 24] };
  }
  return b;
};
})();
