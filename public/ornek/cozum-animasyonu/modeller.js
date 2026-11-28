/* Matematik modelleri (TASARIM-2 §6): kesir_seridi, serit_model, sayi_dogrusu, terazi, kartlar.
 *
 * Her model için: baslangic(n) → mantıksal durum; uygula(durum, eylem, n) → yeni durum (saf);
 * noktalar(n, durum, dar) → kameranın sığdıracağı birim noktalar; pay(n, durum, dar) → [üst, sağ, alt, sol] px;
 * ciz(o, H2, M) → o.s.model (ve süren geçiş o.s.gecis) durumunu SVG'ye çizer.
 * esneme(n) → telefonda dikey ölçek sınırı: {tavan: dikey/yatay en çok, enAz: birim başına en az px}.
 * Telefonda (dar) model sahne genişliğini doldurur; kalan yükseklik için dikey ölçek ayrıca büyür.
 * Hesap kuralları sahne_denetim.py'dekilerle aynıdır. Koordinat: şekil birimi, y yukarı.
 */
(function () {
'use strict';

const SA = window.SA;
const kopya = SA.kopya;

/* ───────────────────────── kesirli sayılar ───────────────────────── */
const ebob = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const kesir = (p, q = 1) => { if (!q) throw new Error('payda sıfır'); if (q < 0) { p = -p; q = -q; } const g = ebob(p, q); return { p: p / g, q: q / g }; };
const topla = (a, b) => kesir(a.p * b.q + b.p * a.q, a.q * b.q);
const carp = (a, b) => kesir(a.p * b.p, a.q * b.q);
const kesirYazi = k => (k.p < 0 ? '−' : '') + Math.abs(k.p) + (k.q === 1 ? '' : '/' + k.q);
function sayiCoz(t) {
  const m = /^([+\-−]?)\s*(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?$/.exec(String(t).trim());
  if (!m) throw new Error(`sayı okunamadı: «${t}»`);
  const isaret = m[1] === '-' || m[1] === '−' ? -1 : 1;
  const ondalik = (m[2].split(/[.,]/)[1] || '').length, payi = Number(m[2].replace(/[.,]/, ''));
  return kesir(isaret * payi, Math.pow(10, ondalik) * (m[3] ? Number(m[3]) : 1));
}
/* terim: "6x", "−6x", "+2", "x", "-x", "1/2x", "3" → {kat, x} */
function terimCoz(t) {
  const s = String(t).replace(/\s+/g, '').replace(/−/g, '-');
  const x = s.endsWith('x'), govde = x ? s.slice(0, -1) : s;
  if (x && (govde === '' || govde === '+' || govde === '-')) return { kat: kesir(govde === '-' ? -1 : 1), x: true };
  return { kat: sayiCoz(govde), x };
}
const terimDegeri = (t, x) => { const c = terimCoz(t); if (!c.x) return c.kat; if (x == null) throw new Error(`«${t}» için x değeri gerekli`); return carp(c.kat, x); };
const toplam = (terimler, x) => terimler.reduce((a, y) => topla(a, terimDegeri(y.t, x)), kesir(0));
/* "30 + 2 − 30" */
function acilim(terimler, x) {
  if (!terimler.length) return '0';
  return terimler.map((y, i) => {
    const v = terimDegeri(y.t, x), a = kesirYazi({ p: Math.abs(v.p), q: v.q }), eksi = v.p < 0 || (v.p === 0 && terimCoz(y.t).kat.p < 0);
    return i === 0 ? (v.p < 0 ? '−' + a : a) : (eksi ? ' − ' + a : ' + ' + a);
  }).join('');
}

/* ───────────────────────── süzme koşulu ───────────────────────── */
const asalMi = n => { if (!Number.isInteger(n) || n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
function kosulCoz(metin) {
  let s = String(metin).trim().toLocaleLowerCase('tr'), tersi = false;
  if (s.startsWith('!')) { tersi = true; s = s.slice(1).trim(); }
  let f = null, m;
  if (s === 'asal') f = asalMi;
  else if (s === 'çift') f = n => Number.isInteger(n) && n % 2 === 0;
  else if (s === 'tek') f = n => Number.isInteger(n) && Math.abs(n % 2) === 1;
  else if ((m = /^(<=|>=|≤|≥|<|>|=)\s*(-?\d+)$/.exec(s))) { const v = Number(m[2]); f = { '<': n => n < v, '>': n => n > v, '=': n => n === v, '<=': n => n <= v, '≤': n => n <= v, '>=': n => n >= v, '≥': n => n >= v }[m[1]]; }
  else if ((m = /^kat\s*(\d+)$/.exec(s))) { const v = Number(m[1]); f = n => Number.isInteger(n) && n % v === 0; }
  else if ((m = /^böler\s*(\d+)$/.exec(s))) { const v = Number(m[1]); f = n => Number.isInteger(n) && n > 0 && v % n === 0; }
  if (!f) throw new Error(`koşul anlaşılamadı: «${metin}»`);
  return tersi ? n => !f(n) : f;
}
SA.hesap = { kesir, topla, carp, kesirYazi, sayiCoz, terimCoz, toplam, acilim, kosulCoz };

/* ───────────────────────── ortak çizim yardımcıları ───────────────────────── */
const RENK_YUMUSAK = { gold: 'goldSoft', accent: 'accentSoft', success: 'successSoft', danger: 'dangerSoft', muted: 'mutedSoft' };
const yumusakRenk = r => RENK_YUMUSAK[r] || r;
function yazi(M, ana, x, y, metin, o = {}) {
  const t = M.sv('text', { x: M.y1(x), y: M.y1(y), 'text-anchor': o.hiza || 'middle', fill: M.renk(o.renk || 'ink') }, ana);
  t.textContent = metin;
  if (o.boy) t.style.fontSize = o.boy + 'px';
  if (o.parca) t.dataset.parca = o.parca;
  return t;
}
function kutu(M, ana, x, y, w, h, o = {}) {
  const r = M.sv('rect', { x: M.y1(x), y: M.y1(y), width: M.y1(Math.max(0, w)), height: M.y1(Math.max(0, h)), rx: o.rx ?? 4,
    fill: o.dolgu ? M.renk(o.dolgu) : 'none', stroke: o.kenar ? M.renk(o.kenar) : 'none', 'stroke-width': o.kalin || 1.6 }, ana);
  if (o.kesik) r.setAttribute('stroke-dasharray', '5 4');
  if (o.op != null) r.style.opacity = o.op;
  if (o.parca) r.dataset.parca = o.parca;
  return r;
}
function cizgi(M, ana, a, b, o = {}) {
  const l = M.sv('path', { d: `M${M.y1(a[0])} ${M.y1(a[1])}L${M.y1(b[0])} ${M.y1(b[1])}`, stroke: M.renk(o.renk || 'ink'), 'stroke-width': o.kalin || 1.8, fill: 'none' }, ana);
  if (o.kesik) l.setAttribute('stroke-dasharray', '6 5');
  if (o.op != null) l.style.opacity = o.op;
  return l;
}
/* vurgula: parça adıyla işaretli öğenin çevresine parıltı */
function parilti(M, o) {
  for (const [ad, v] of Object.entries(o.s.parlaParca || {})) {
    if (v <= 0.01) continue;
    const e = o.g.querySelector(`[data-parca="${ad}"]`);
    if (!e) continue;
    const b = e.getBBox(), r = M.sv('rect', { x: M.y1(b.x - 5), y: M.y1(b.y - 5), width: M.y1(b.width + 10), height: M.y1(b.height + 10), rx: 8, fill: 'none', stroke: '#F3C655', 'stroke-width': 7 }, o.g);
    r.style.opacity = v * 0.75; r.dataset.parilti = '1';
  }
  if (o.s.parla > 0.01) {
    const b = o.g.getBBox(), r = M.sv('rect', { x: M.y1(b.x - 8), y: M.y1(b.y - 8), width: M.y1(b.width + 16), height: M.y1(b.height + 16), rx: 12, fill: 'none', stroke: '#F3C655', 'stroke-width': 6 }, o.g);
    r.style.opacity = o.s.parla * 0.7;
  }
}

const MODEL = SA.MODEL = {};

/* ───────────────────────── kesir şeridi ───────────────────────── */
MODEL.kesir_seridi = {
  zorunlu: ['payda', 'pay', 'yer', 'boy'],
  baslangic: n => ({ payda: n.payda, dolu: Array.from({ length: n.pay }, () => n.renk || 'gold') }),
  uygula(d, a, n, rol) {
    const y = kopya(d);
    if (a.yap === 'incelt') {
      if (!Number.isInteger(a.k) || a.k < 2) throw new Error('incelt: k, 2 ya da daha büyük tam sayı olmalı');
      y.payda *= a.k; y.dolu = y.dolu.flatMap(r => Array(a.k).fill(r));
    } else if (a.yap === 'cikar') {
      if (!(a.n >= 1 && a.n <= y.dolu.length)) throw new Error(`cikar: ${a.n} parça yok (dolu ${y.dolu.length})`);
      y.dolu.length -= a.n;
    } else if (a.yap === 'ekle') {
      if (!(Number.isInteger(a.n) && a.n >= 1)) throw new Error('ekle: n pozitif tam sayı olmalı');
      y.dolu = y.dolu.concat(Array(a.n).fill(a.renk || n.renk || 'gold'));
    } else if (a.yap === 'birlestir') {
      if (rol === 'kaynak') { y.dolu = []; y.bosaldi = true; }
      else y.dolu = y.dolu.concat(a._gelen);
    } else throw new Error(`«${a.yap}» kesir şeridine uygulanamaz`);
    return y;
  },
  yuk: n => n.yuk || 1.2,
  noktalar(n, d) { const uzun = Math.max(1, d.dolu.length / d.payda) * n.boy; return [[n.yer[0], n.yer[1]], [n.yer[0] + uzun, n.yer[1] + this.yuk(n)]]; },
  /* telefonda kesir yazısı şeridin üstüne alınır: sol boşluk kalmaz, şerit genişliği doldurur */
  pay: (n, d, dar) => (n.etiket === false ? [10, 12, 10, 12] : dar ? [50, 12, 12, 12] : [14, 12, 14, 58]),
  esneme: () => ({ tavan: 2.5, enAz: 40 }),
  ciz(o, H2, M) {
    const n = o.n, g = o.s.gecis, a = g && g.a, p = g ? g.p : 0;
    const d = g ? g.once : o.s.model, [x0, y0] = n.yer, h = this.yuk(n);
    const hucre = (i, payda, renk, dx = 0, dy = 0, op = 1, disari = false) => {
      const w = n.boy / payda, A = H2([x0 + i * w, y0 + h]), B = H2([x0 + (i + 1) * w, y0]);
      kutu(M, o.g, A[0] + dx, A[1] + dy, B[0] - A[0], B[1] - A[1], { dolgu: renk ? yumusakRenk(renk) : null, kenar: renk || 'muted', rx: 2, kalin: renk ? 1.6 : 1.1, op, kesik: disari, parca: renk ? `h${i + 1}` : null });
    };
    const birBütün = payda => { for (let i = 0; i < payda; i++) hucre(i, payda, null); };
    birBütün(d.payda);
    let dolu = d.dolu, etiketPay = d.dolu.length, etiketPayda = d.payda, sabit = dolu.length;
    if (a && a.yap === 'cikar') sabit = dolu.length - a.n;
    if (a && a.yap === 'birlestir' && g.rol === 'kaynak') sabit = 0;
    for (let i = 0; i < sabit; i++) hucre(i, d.payda, dolu[i], 0, 0, 1, i >= d.payda);
    if (a && a.yap === 'incelt') {
      const k = a.k, q = M.kalemHizi(M.sinirla(p / 0.8));
      for (let i = 0; i < d.payda * k; i++) {
        if (i % k === 0) continue;
        const w = n.boy / (d.payda * k), U = H2([x0 + i * w, y0 + h]), D = H2([x0 + i * w, y0]);
        cizgi(M, o.g, U, [U[0], U[1] + (D[1] - U[1]) * q], { renk: 'ink', kalin: 1.5 });
      }
      if (p > 0.65) { etiketPay *= k; etiketPayda *= k; }
    } else if (a && a.yap === 'cikar') {
      for (let i = sabit; i < dolu.length; i++) {
        const q = M.sinirla((p - 0.35) / 0.65);
        hucre(i, d.payda, p < 0.08 ? dolu[i] : 'danger', 0, 34 * M.yumusak(q), 1 - q, i >= d.payda);
      }
      if (p > 0.75) etiketPay -= a.n;
    } else if (a && a.yap === 'ekle') {
      const renk = a.renk || n.renk || 'gold';
      for (let j = 0; j < a.n; j++) {
        const q = M.sinirla(p * 1.6 - (j / a.n) * 0.6);
        if (q > 0) hucre(dolu.length + j, d.payda, renk, 0, -30 * (1 - M.yumusak(q)), q, dolu.length + j >= d.payda);
      }
      if (p > 0.75) etiketPay += a.n;
    } else if (a && a.yap === 'birlestir' && g.rol === 'kaynak') {
      const hedef = g.es, hd = hedef.s.gecis ? hedef.s.gecis.once : hedef.s.model, w = n.boy / d.payda;
      for (let i = 0; i < dolu.length; i++) {
        const q = M.yumusak(M.sinirla(p * 1.5 - (i / dolu.length) * 0.5));
        const bas = H2([x0 + i * w, y0 + h]), son = H2([hedef.n.yer[0] + (hd.dolu.length + i) * (hedef.n.boy / hd.payda), hedef.n.yer[1] + this.yuk(hedef.n)]);
        const dx = (son[0] - bas[0]) * q, dy = (son[1] - bas[1]) * q - 22 * Math.sin(Math.PI * q);
        hucre(i, d.payda, dolu[i], dx, dy, 1, q > 0.98 && hd.dolu.length + i >= hd.payda);
      }
      if (p > 0.85) etiketPay = 0;
    } else if (a && a.yap === 'birlestir') { if (p > 0.9) etiketPay += a._gelen.length; }
    /* bir bütünün bittiği yer: şerit taşıyorsa belirgin çizgi */
    const tasma = o.s.model.dolu.length > o.s.model.payda || (a && ((a.yap === 'ekle' && dolu.length + a.n > d.payda) || (a.yap === 'birlestir' && g.rol !== 'kaynak' && dolu.length + a._gelen.length > d.payda)));
    if (tasma) { const U = H2([x0 + n.boy, y0 + h]), D = H2([x0 + n.boy, y0]); cizgi(M, o.g, [U[0], U[1] - 8], [D[0], D[1] + 8], { renk: 'accent', kalin: 3.4 }); }
    /* parçaları taşınmış (boşalan) şerit geride soluk iz olarak kalır, kesri yazılmaz */
    const bosaliyor = a && a.yap === 'birlestir' && g.rol === 'kaynak';
    if (d.bosaldi && !d.dolu.length) o.g.style.opacity = String(0.35 * +o.g.style.opacity);
    if (bosaliyor) Array.from(o.g.querySelectorAll('rect')).slice(0, d.payda).forEach(r => { r.style.opacity = String(1 - 0.65 * M.sinirla((p - 0.6) / 0.4)); });
    if (n.etiket !== false && !(d.bosaldi && !d.dolu.length) && !(bosaliyor && p > 0.6)) {
      const dar = M.dar(), U = H2([x0, y0 + h]);
      const O = dar ? [U[0], U[1] - 23] : H2([x0, y0 + h / 2]), x = dar ? U[0] + 15 : O[0] - 28;
      // kesrin tamamı da bir parçadır («kesir»): tahtaya tek uçuşla gider
      const kg = M.sv('g', { 'data-parca': 'kesir' }, o.g);
      yazi(M, kg, x, O[1] - 7, String(etiketPay), { parca: 'pay', boy: 17 });
      cizgi(M, kg, [x - 13, O[1] - 0.5], [x + 13, O[1] - 0.5], { kalin: 2 });
      yazi(M, kg, x, O[1] + 17, String(etiketPayda), { parca: 'payda', boy: 17 });
    }
    parilti(M, o);
  }
};

/* ───────────────────────── terazi ───────────────────────── */
const terimListesi = l => (l || []).map(t => ({ id: t.id, t: t.t }));
MODEL.terazi = {
  zorunlu: ['sol', 'sag', 'yer'],
  baslangic: n => ({ sol: terimListesi(n.sol), sag: terimListesi(n.sag), denemeler: [], egim: 0 }),
  uygula(d, a, n) {
    const y = kopya(d);
    if (a.yap === 'sadelestir') {
      const taraf = ['sol', 'sag'].find(k => y[k].some(t => t.id === a.a) && y[k].some(t => t.id === a.b));
      if (!taraf || a.a === a.b) throw new Error(`sadelestir: «${a.a}» ve «${a.b}» aynı kefede iki ayrı terim olmalı`);
      const ta = y[taraf].find(t => t.id === a.a), tb = y[taraf].find(t => t.id === a.b);
      const ca = terimCoz(ta.t), cb = terimCoz(tb.t);
      if (ca.x !== cb.x) throw new Error('sadelestir: x terimi ile sayı birleşmez');
      const s = topla(ca.kat, cb.kat);
      if (a.sonuc) { const c = terimCoz(a.sonuc.t); if ((c.x !== ca.x && s.p !== 0) || c.kat.p !== s.p || c.kat.q !== s.q) throw new Error(`sadelestir: sonuç «${a.sonuc.t}» hesapla tutmuyor`); }
      else if (s.p !== 0) throw new Error('sadelestir: terimler sıfırlanmıyor; «sonuc» verin');
      const i = y[taraf].indexOf(ta);
      y[taraf] = y[taraf].filter(t => t.id !== a.a && t.id !== a.b);
      if (a.sonuc) y[taraf].splice(Math.min(i, y[taraf].length), 0, { id: a.sonuc.id, t: a.sonuc.t });
    } else if (a.yap === 'iki_taraf') {
      if (!a.ekle === !a.cikar) throw new Error('iki_taraf: «ekle» ya da «cikar» (yalnız biri)');
      for (const k of ['sol', 'sag']) {
        if (a.ekle) { terimCoz(a.ekle); y[k].push({ id: `${a.id || 'iki'}_${k}`, t: a.ekle }); }
        else { const i = y[k].findIndex(t => t.t === a.cikar); if (i < 0) throw new Error(`iki_taraf: «${a.cikar}» iki kefede de yok`); y[k].splice(i, 1); }
      }
    } else if (a.yap === 'yerine_koy') {
      const x = a.x == null ? null : sayiCoz(a.x);
      const ifade = a.asil ? { sol: terimListesi(n.sol), sag: terimListesi(n.sag) } : y; // asil: sadeleştirmeden önceki denklem
      const s = toplam(ifade.sol, x), t = toplam(ifade.sag, x), fark = s.p * t.q - t.p * s.q;
      if (a.denge != null && !!a.denge !== (fark === 0)) throw new Error(`yerine_koy: "denge": ${a.denge} hesapla tutmuyor`);
      if (a.denge == null && fark !== 0) throw new Error('yerine_koy: iki kefe eşit değil (eğik terazi isteniyorsa "denge": false)');
      const sagYazi = ifade.sag.length === 1 ? kesirYazi(t) : acilim(ifade.sag, x);
      const metin = `${x ? `x = ${kesirYazi(x)}:  ` : ''}${acilim(ifade.sol, x)} ${fark === 0 ? '=' : '≠'} ${sagYazi}`;
      if (a.kart !== false) y.denemeler.push({ id: a.id || `d${y.denemeler.length + 1}`, metin, esit: fark === 0 });
      y.egim = Math.sign(fark);
    } else throw new Error(`«${a.yap}» teraziye uygulanamaz`);
    return y;
  },
  boy: n => n.boy || 10,
  /* telefonda kirişin üstündeki boşluk birim yerine px payıyla ayrılır: terazi büyür */
  noktalar(n, d, dar) { const [x, y] = n.yer, b = this.boy(n) / 2; return [[x - b, y + (dar ? 0.1 : 1.3)], [x + b, y - 2.6]]; },
  pay(n, d, dar) {
    const adet = Math.max(d.sol.length, d.sag.length, 2), en = dar ? adet * 21.5 - 6 : adet * 27 + 8; // kefe tablası kiriş ucunun iki yanına taşar
    return [dar ? 42 : 14, en, 16 + d.denemeler.length * 27, en];
  },
  esneme: () => ({ tavan: 3.6 }),
  ciz(o, H2, M) {
    const n = o.n, g = o.s.gecis, a = g && g.a, p = g ? g.p : 0;
    const once = g ? g.once : o.s.model, sonra = g ? g.sonra : o.s.model;
    const [x, y] = n.yer, b = this.boy(n) / 2, dar = M.dar();
    let egim = once.egim;
    if (a && a.yap === 'yerine_koy') {
      const q = M.yumusak(M.sinirla(p / 0.6));
      egim = M.ara(once.egim, sonra.egim, q) + (sonra.egim === 0 ? 0.55 * Math.sin(q * Math.PI * 3) * (1 - q) : 0);
    }
    const aci = egim * 7 * Math.PI / 180, O = H2([x, y]), taban = H2([x, y - 2.5]);
    const kol = Math.abs(H2([x + b, y])[0] - O[0]) * 0.86;
    M.sv('path', { d: `M${M.y1(O[0])} ${M.y1(O[1])}L${M.y1(O[0] - 22)} ${M.y1(taban[1])}L${M.y1(O[0] + 22)} ${M.y1(taban[1])}Z`, fill: M.renk('mutedSoft'), stroke: M.renk('muted'), 'stroke-width': 1.6 }, o.g);
    const uc = isaret => [O[0] + isaret * kol * Math.cos(aci), O[1] - isaret * kol * Math.sin(aci)];
    /* egim > 0: sol ağır → sol kefe aşağıda */
    const S = [O[0] - kol * Math.cos(aci), O[1] + kol * Math.sin(aci)], T = [uc(1)[0], O[1] - kol * Math.sin(aci)];
    cizgi(M, o.g, S, T, { renk: 'ink', kalin: 5 });
    M.sv('circle', { cx: M.y1(O[0]), cy: M.y1(O[1]), r: 6, fill: M.renk('accent') }, o.g);
    const ip = Math.min(dar ? 96 : 58, Math.abs(H2([x, y - 1.35])[1] - O[1]));
    const kefe = (P, ad) => {
      const eski = once[ad], yeni = sonra[ad], w = dar ? 38 : 46, ar = 5, h = dar ? 34 : 30;
      const liste = [];
      const ekle = (t, i, say) => liste.push({ t, dx: (i - (say - 1) / 2) * (w + ar), op: 1, dy: 0, renk: null });
      if (!a || (a.yap === 'yerine_koy')) eski.forEach((t, i) => ekle(t, i, eski.length));
      else {
        const q1 = M.yumusak(M.sinirla(p / 0.45)), q2 = M.yumusak(M.sinirla((p - 0.55) / 0.45));
        const yerEski = id => { const i = eski.findIndex(t => t.id === id); return (i - (eski.length - 1) / 2) * (w + ar); };
        const yerYeni = id => { const i = yeni.findIndex(t => t.id === id); return (i - (yeni.length - 1) / 2) * (w + ar); };
        for (const t of eski) {
          const kalir = yeni.some(z => z.id === t.id);
          if (kalir) liste.push({ t, dx: M.ara(yerEski(t.id), yerYeni(t.id), q2), op: 1, dy: 0 });
          else if (a.yap === 'sadelestir') {
            const orta = (yerEski(a.a) + yerEski(a.b)) / 2;
            liste.push({ t, dx: M.ara(yerEski(t.id), orta, q1), op: 1 - M.sinirla((p - 0.45) / 0.2), dy: -16 * Math.sin(Math.PI * q1), renk: p > 0.3 ? 'danger' : null });
          } else liste.push({ t, dx: yerEski(t.id), op: 1 - q1, dy: -40 * q1, renk: 'danger' });
        }
        for (const t of yeni) if (!eski.some(z => z.id === t.id)) liste.push({ t, dx: yerYeni(t.id), op: q2, dy: -40 * (1 - q2), renk: 'success' });
      }
      const tabla = [P[0], P[1] + ip], en = Math.max(eski.length, yeni.length, 2) * (w + ar) + 8;
      cizgi(M, o.g, P, [tabla[0] - en / 2 + 6, tabla[1]], { renk: 'muted', kalin: 1.4 });
      cizgi(M, o.g, P, [tabla[0] + en / 2 - 6, tabla[1]], { renk: 'muted', kalin: 1.4 });
      cizgi(M, o.g, [tabla[0] - en / 2, tabla[1]], [tabla[0] + en / 2, tabla[1]], { renk: 'ink', kalin: 4 });
      for (const e of liste) {
        const grup = M.sv('g', {}, o.g); grup.style.opacity = e.op;
        const bx = tabla[0] + e.dx - w / 2, by = tabla[1] - h - 4 + e.dy;
        kutu(M, grup, bx, by, w, h, { dolgu: e.renk ? yumusakRenk(e.renk) : 'goldSoft', kenar: e.renk || 'gold', rx: 6, parca: e.t.id });
        yazi(M, grup, bx + w / 2, by + h / 2 + 5.5, e.t.t.replace(/-/g, '−'), { boy: 15 });
      }
    };
    kefe(S, 'sol'); kefe(T, 'sag');
    if (sonra.denemeler.length || sonra.egim) {
      const durum = p > 0.6 || !g ? sonra : once;
      if (durum.denemeler.length || durum.egim) yazi(M, o.g, O[0], O[1] - 16, durum.egim === 0 ? '=' : '≠', { boy: 24, renk: durum.egim === 0 ? 'success' : 'danger' });
    }
    sonra.denemeler.forEach((d, i) => {
      const yeni = i >= once.denemeler.length, q = yeni ? M.sinirla((p - 0.45) / 0.4) : 1;
      if (q <= 0) return;
      const yy = taban[1] + 14 + i * 27, grup = M.sv('g', {}, o.g); grup.style.opacity = q;
      const t = yazi(M, grup, O[0], yy + 15, `${d.metin}  ${d.esit ? '✓' : '✗'}`, { boy: dar ? 13 : 15, renk: d.esit ? 'success' : 'danger' });
      const w = t.getComputedTextLength() + 20;
      grup.insertBefore(kutu(M, grup, O[0] - w / 2, yy, w, 22, { dolgu: 'beyaz', kenar: d.esit ? 'success' : 'danger', rx: 8, parca: d.id }), t);
    });
    parilti(M, o);
  }
};

/* ───────────────────────── kartlar ───────────────────────── */
const KART_EN = 1.1, KART_BOY = 1.5, KART_SECIM = 0.7;
MODEL.kartlar = {
  zorunlu: ['ogeler', 'yer'],
  baslangic: n => ({ ogeler: n.ogeler.map(v => ({ v, renkler: [], kume: null })), kosullar: [] }),
  uygula(d, a, n) {
    const y = kopya(d);
    if (a.yap === 'suz') {
      const f = kosulCoz(a.kosul), renk = a.renk || (y.kosullar.length ? 'accent' : 'gold');
      let tutan = 0;
      for (const o of y.ogeler) if (typeof o.v === 'number' && f(o.v)) { o.renkler.push(renk); tutan++; }
      if (!y.ogeler.some(o => typeof o.v === 'number')) throw new Error('suz: kartlarda sayı yok');
      y.kosullar.push({ t: a.t || a.kosul, renk, adet: tutan });
    } else if (a.yap === 'kume_ici') {
      if (!(n.kumeler || []).some(k => k.id === a.kume)) throw new Error(`kume_ici: küme yok: ${a.kume}`);
      for (const v of SA.dizi(a.kartlar)) { const o = y.ogeler.find(z => z.v === v); if (!o) throw new Error(`kume_ici: kart yok: ${v}`); o.kume = a.kume; }
    } else if (a.yap === 'sec_kart') {
      const l = SA.dizi(a.kartlar);
      if (!l.length) throw new Error('sec_kart: "kartlar" boş');
      y.ogeler.forEach(o => { o.secili = false; });
      for (const v of l) { const o = y.ogeler.find(z => z.v === v); if (!o) throw new Error(`sec_kart: kart yok: ${v}`); o.secili = true; }
      y.secim = true;
    } else throw new Error(`«${a.yap}» kartlara uygulanamaz`);
    return y;
  },
  aralik: n => n.aralik || 1.4,
  /* telefonda sıra kırılır (kümeli kartlarda yerleşim aynen kalır): kartlar büyür */
  satirda(n, dar) { const s = n.satirda || 10; return dar && !(n.kumeler || []).length ? Math.min(s, n.ogeler.length <= 12 ? 4 : 6) : s; },
  yerler(n, d, dar) {
    const s = this.satirda(n, dar), ar = this.aralik(n), [x, y] = n.yer, sayac = {};
    return d.ogeler.map((o, i) => {
      if (o.kume) {
        const k = (n.kumeler || []).find(z => z.id === o.kume), j = (sayac[o.kume] = (sayac[o.kume] || 0) + 1) - 1;
        const adet = d.ogeler.filter(z => z.kume === o.kume).length;
        return [k.yer[0] + (j - (adet - 1) / 2) * ar, k.yer[1]];
      }
      const satir = Math.floor(i / s), sut = i % s, bu = Math.min(s, d.ogeler.length - satir * s);
      return [x + (sut - (bu - 1) / 2) * ar, y - satir * (KART_BOY + 0.8)];
    });
  },
  noktalar(n, d, dar) {
    const ust = d.secim ? KART_SECIM + 0.15 : 0.5; // seçilen kart daha yükseğe kalkar
    const l = this.yerler(n, d, dar).flatMap(([x, y]) => [[x - KART_EN / 2, y - KART_BOY / 2], [x + KART_EN / 2, y + KART_BOY / 2 + ust]]);
    for (const k of n.kumeler || []) l.push([k.yer[0] - k.r, k.yer[1] - k.r * 0.6], [k.yer[0] + k.r, k.yer[1] + k.r * 0.6]);
    return l;
  },
  pay: (n, d) => [12, 14, 16 + (d.kosullar.length ? 34 : 0), 14],
  esneme: n => ({ tavan: (n.kumeler || []).length ? 1 : 1.25 }),
  ciz(o, H2, M) {
    const n = o.n, g = o.s.gecis, a = g && g.a, p = g ? g.p : 0, dar = M.dar();
    const once = g ? g.once : o.s.model, sonra = g ? g.sonra : o.s.model;
    const y0 = this.yerler(n, once, dar), y1 = this.yerler(n, sonra, dar), q = M.yumusak(M.sinirla(p / 0.8));
    for (const k of n.kumeler || []) {
      const C = H2(k.yer), rx = Math.abs(H2([k.yer[0] + k.r, k.yer[1]])[0] - C[0]), ry = rx * 0.6;
      M.sv('ellipse', { cx: M.y1(C[0]), cy: M.y1(C[1]), rx: M.y1(rx), ry: M.y1(ry), fill: 'none', stroke: M.renk(k.renk || 'accent'), 'stroke-width': 2 }, o.g);
      yazi(M, o.g, C[0], C[1] - ry - 8, k.t || '', { renk: k.renk || 'accent' });
    }
    sonra.ogeler.forEach((s, i) => {
      const e = once.ogeler[i];
      const x = M.ara(y0[i][0], y1[i][0], q), yy = M.ara(y0[i][1], y1[i][1], q);
      /* seçim yapıldıysa yalnız seçilenler havada ve tam görünür; ötekiler (tek koşullular dahil) iner ve solar */
      const kalk = d => (d.secim ? (d.ogeler[i].secili ? KART_SECIM : 0) : d.ogeler[i].renkler.length ? 0.4 : 0), kaldir = M.ara(kalk(once), kalk(sonra), q);
      const A = H2([x - KART_EN / 2, yy + KART_BOY / 2 + kaldir]), B = H2([x + KART_EN / 2, yy - KART_BOY / 2 + kaldir]);
      const w = B[0] - A[0], h = B[1] - A[1];
      const solukluk = d => (d.secim ? (d.ogeler[i].secili ? 1 : 0.28) : d.kosullar.length && !d.ogeler[i].renkler.length ? 0.34 : 1);
      const grup = M.sv('g', {}, o.g); grup.style.opacity = M.ara(solukluk(once), solukluk(sonra), q);
      kutu(M, grup, A[0], A[1], w, h, { dolgu: 'beyaz', kenar: 'muted', rx: 7, parca: `o${i + 1}` });
      s.renkler.forEach((r, j) => {
        const yeni = j >= e.renkler.length, op = yeni ? q : 1, dilim = h / s.renkler.length;
        kutu(M, grup, A[0] + 1, A[1] + 1 + j * dilim, w - 2, dilim - 2, { dolgu: yumusakRenk(r), rx: 6, op });
      });
      if (s.renkler.length) kutu(M, grup, A[0], A[1], w, h, { kenar: s.renkler[s.renkler.length - 1], rx: 7, kalin: 2.4 });
      if (s.secili) kutu(M, grup, A[0] - 3, A[1] - 3, w + 6, h + 6, { kenar: 'success', rx: 10, kalin: 6, op: e.secili ? 1 : q });
      yazi(M, grup, A[0] + w / 2, A[1] + h / 2 + 7, String(s.v), { boy: Math.max(13, Math.min(dar ? 30 : 22, w * 0.55)) });
    });
    if (sonra.kosullar.length) {
      const alt = Math.min(...y1.map(z => z[1])) - KART_BOY / 2, A = H2([n.yer[0], alt]);
      const grup = M.sv('g', {}, o.g), parcalar = sonra.kosullar.map((k, i) => {
        const t = yazi(M, grup, 0, 0, k.t, { boy: 14, hiza: 'start' });
        t.style.opacity = i >= once.kosullar.length ? q : 1;
        return { t, k, en: t.getComputedTextLength() + 24 };
      });
      let x = A[0] - parcalar.reduce((s, z) => s + z.en + 10, -10) / 2;
      for (const z of parcalar) {
        const r = kutu(M, grup, x, A[1] + 12, z.en, 26, { dolgu: yumusakRenk(z.k.renk), kenar: z.k.renk, rx: 13 });
        r.style.opacity = z.t.style.opacity; grup.insertBefore(r, grup.firstChild);
        z.t.setAttribute('x', M.y1(x + 12)); z.t.setAttribute('y', M.y1(A[1] + 30));
        x += z.en + 10;
      }
    }
    parilti(M, o);
  }
};

/* ───────────────────────── sayı doğrusu ───────────────────────── */
MODEL.sayi_dogrusu = {
  zorunlu: ['min', 'max', 'adim', 'yer'],
  baslangic: () => ({ atlamalar: [], noktalar: [], araliklar: [] }),
  uygula(d, a, n) {
    const y = kopya(d), icinde = v => { if (!(typeof v === 'number' && v >= n.min && v <= n.max)) throw new Error(`${a.yap}: ${v} sayı doğrusunun dışında`); };
    if (a.yap === 'atla') { icinde(a.a); icinde(a.b); y.atlamalar.push({ a: a.a, b: a.b, t: a.t || '', renk: a.renk || 'accent' }); }
    else if (a.yap === 'nokta') { icinde(a.v); y.noktalar.push({ v: a.v, dolu: a.dolu !== false, renk: a.renk || 'accent', id: a.id }); }
    else if (a.yap === 'aralik') {
      icinde(a.a); if (a.b != null) icinde(a.b); else if (!['sag', 'sol'].includes(a.yon)) throw new Error('aralik: b ya da yon ("sag" | "sol") gerekli');
      y.araliklar.push({ a: a.a, b: a.b ?? null, yon: a.yon, aDolu: a.a_dolu !== false, bDolu: a.b_dolu !== false, renk: a.renk || 'gold' });
    } else throw new Error(`«${a.yap}» sayı doğrusuna uygulanamaz`);
    return y;
  },
  boy: n => n.boy || 12,
  konum(n, v) { return n.yer[0] + (v - n.min) / (n.max - n.min) * this.boy(n); },
  noktalar(n) { return [[n.yer[0], n.yer[1] - 0.6], [n.yer[0] + this.boy(n), n.yer[1] + 1.4]]; },
  pay: () => [26, 22, 30, 22],
  esneme: () => ({ tavan: 2.5 }),
  ciz(o, H2, M) {
    const n = o.n, g = o.s.gecis, p = g ? g.p : 1, once = g ? g.once : o.s.model, d = g ? g.sonra : o.s.model, [, y] = n.yer;
    const X = v => H2([this.konum(n, v), y]);
    const A = X(n.min), B = X(n.max);
    cizgi(M, o.g, [A[0] - 14, A[1]], [B[0] + 14, B[1]], { kalin: 2.2 });
    const sayi = Math.round((n.max - n.min) / n.adim);
    const seyrek = Math.max(1, Math.ceil(30 / Math.max(1, (B[0] - A[0]) / sayi)));
    for (let i = 0; i <= sayi; i++) {
      const v = Math.round((n.min + i * n.adim) * 1000) / 1000, P = X(v);
      cizgi(M, o.g, [P[0], P[1] - 6], [P[0], P[1] + 6], { kalin: 1.6 });
      if (i % seyrek === 0) yazi(M, o.g, P[0], P[1] + 24, String(v).replace('-', '−').replace('.', ','), { boy: 13.5, parca: `t${v}` });
    }
    d.araliklar.forEach((r, i) => {
      const q = i >= once.araliklar.length ? M.yumusak(p) : 1;
      const bas = X(r.a), son = r.b != null ? X(r.b) : [r.yon === 'sag' ? B[0] + 14 : A[0] - 14, bas[1]];
      const uc = [M.ara(bas[0], son[0], q), bas[1]];
      cizgi(M, o.g, bas, uc, { renk: r.renk, kalin: 7 });
      if (r.b == null && q > 0.98) { const yon = r.yon === 'sag' ? 1 : -1; M.sv('path', { d: `M${M.y1(son[0] + 8 * yon)} ${M.y1(son[1])}l${-12 * yon} -8v16z`, fill: M.renk(r.renk) }, o.g); }
      for (const [P, dolu, goster] of [[bas, r.aDolu, true], [son, r.bDolu, r.b != null && q > 0.98]]) if (goster) M.sv('circle', { cx: M.y1(P[0]), cy: M.y1(P[1]), r: 6.5, fill: dolu ? M.renk(r.renk) : '#fff', stroke: M.renk(r.renk), 'stroke-width': 2.4 }, o.g);
    });
    d.atlamalar.forEach((s, i) => {
      const q = i >= once.atlamalar.length ? M.yumusak(p) : 1, P = X(s.a), Q = X(s.b), tepe = Math.min(70, 22 + Math.abs(Q[0] - P[0]) * 0.28);
      const yol = M.sv('path', { d: `M${M.y1(P[0])} ${M.y1(P[1] - 8)}Q${M.y1((P[0] + Q[0]) / 2)} ${M.y1(P[1] - tepe * 1.6)} ${M.y1(Q[0])} ${M.y1(Q[1] - 8)}`, fill: 'none', stroke: M.renk(s.renk), 'stroke-width': 2.6 }, o.g);
      M.cizdir(yol, q);
      if (q > 0.9) { const yon = Q[0] >= P[0] ? 1 : -1; M.sv('path', { d: `M${M.y1(Q[0])} ${M.y1(Q[1] - 6)}l${-9 * yon} -5l${2 * yon} -9`, fill: 'none', stroke: M.renk(s.renk), 'stroke-width': 2.4 }, o.g); }
      yazi(M, o.g, (P[0] + Q[0]) / 2, P[1] - tepe * 0.8 - 14, s.t, { renk: s.renk }).style.opacity = q;
    });
    d.noktalar.forEach((s, i) => {
      const q = i >= once.noktalar.length ? M.yumusak(p) : 1, P = X(s.v);
      const c = M.sv('circle', { cx: M.y1(P[0]), cy: M.y1(P[1]), r: M.y1(7 * q), fill: s.dolu ? M.renk(s.renk) : '#fff', stroke: M.renk(s.renk), 'stroke-width': 2.6 }, o.g);
      if (s.id) c.dataset.parca = s.id;
    });
    parilti(M, o);
  }
};

/* ───────────────────────── şerit modeli ───────────────────────── */
MODEL.serit_model = {
  zorunlu: ['seritler', 'yer'],
  baslangic: () => ({ bolunmus: {} }),
  uygula(d, a, n) {
    if (a.yap !== 'bol') throw new Error(`«${a.yap}» şerit modeline uygulanamaz`);
    const id = a.hedef.parca;
    if (!n.seritler.some(s => s.parcalar.some(p => p.id === id))) throw new Error(`bol: parça yok: ${id}`);
    if (!(Number.isInteger(a.n) && a.n >= 2)) throw new Error('bol: n, 2 ya da daha büyük tam sayı olmalı');
    const y = kopya(d); y.bolunmus[id] = a.n; return y;
  },
  boy: n => n.boy || 12,
  olcek(n) { return this.boy(n) / Math.max(...n.seritler.map(s => s.parcalar.reduce((t, p) => t + p.deger, 0))); },
  noktalar(n) { const [x, y] = n.yer; return [[x, y + 1.2], [x + this.boy(n), y - (n.seritler.length - 1) * 2]]; },
  /* telefonda şerit adı şeridin üstüne alınır */
  pay: (n, d, dar) => { const ad = n.seritler.some(s => s.t); return dar ? [ad ? 28 : 14, 12, 14, 12] : [14, 14, 14, ad ? 96 : 14]; },
  esneme: () => ({ tavan: 2.5, enAz: 36 }),
  ciz(o, H2, M) {
    const n = o.n, g = o.s.gecis, p = g ? g.p : 1, once = g ? g.once : o.s.model, d = g ? g.sonra : o.s.model, [x0, y0] = n.yer, k = this.olcek(n), dar = M.dar();
    n.seritler.forEach((s, j) => {
      let x = x0; const y = y0 - j * 2;
      if (s.t) {
        if (dar) { const P = H2([x0, y + 1.2]); yazi(M, o.g, P[0], P[1] - (s.parcalar.some(z => d.bolunmus[z.id]) ? 24 : 7), s.t, { hiza: 'start' }); }
        else { const P = H2([x0, y + 0.6]); yazi(M, o.g, P[0] - 10, P[1] + 5, s.t, { hiza: 'end' }); }
      }
      for (const parca of s.parcalar) {
        const A = H2([x, y + 1.2]), B = H2([x + parca.deger * k, y]);
        kutu(M, o.g, A[0], A[1], B[0] - A[0], B[1] - A[1], { dolgu: yumusakRenk(parca.renk || 'accent'), kenar: parca.renk || 'accent', rx: 3, parca: parca.id });
        const bol = d.bolunmus[parca.id];
        if (bol) {
          const q = once.bolunmus[parca.id] === bol ? 1 : M.kalemHizi(p);
          for (let i = 1; i < bol; i++) { const xx = A[0] + (B[0] - A[0]) * i / bol; cizgi(M, o.g, [xx, A[1]], [xx, A[1] + (B[1] - A[1]) * q], { kalin: 1.4 }); }
        }
        if (parca.t) yazi(M, o.g, (A[0] + B[0]) / 2, bol ? A[1] - 7 : (A[1] + B[1]) / 2 + 5, parca.t); // bölünen parçanın yazısı üste alınır
        x += parca.deger * k;
      }
    });
    parilti(M, o);
  }
};

SA.MODEL_TIPLERI = Object.keys(MODEL);
SA.MODEL_EYLEMLERI = ['incelt', 'birlestir', 'cikar', 'ekle', 'bol', 'atla', 'nokta', 'aralik', 'iki_taraf', 'sadelestir', 'yerine_koy', 'suz', 'kume_ici', 'sec_kart'];
SA.MODEL_SURESI = { incelt: 1.5, birlestir: 1.8, cikar: 1.4, ekle: 1.2, bol: 0.9, atla: 0.9, nokta: 0.4, aralik: 1, iki_taraf: 1.3, sadelestir: 1.5, yerine_koy: 1.5, suz: 1.1, kume_ici: 1.2, sec_kart: 0.9 };

/* Bir model eylemini mantıksal duruma uygular (derleme ve oynatıcı ortak).
 * al(id) → {n, durum}; donen: [{id, once, sonra, rol, es}] ; eylem nesnesine geçici alan yazmaz. */
SA.modelUygula = function (a, al) {
  const id = a.hedef && a.hedef.nesne;
  const x = id && al(id);
  if (!x) throw new Error(`${a.yap}: hedef.nesne bir model olmalı`);
  const tur = MODEL[x.n.tip];
  if (a.yap === 'birlestir') {
    const ucId = a.uc && a.uc.nesne, z = ucId && al(ucId);
    if (!z || x.n.tip !== 'kesir_seridi' || z.n.tip !== 'kesir_seridi' || ucId === id) throw new Error('birlestir: hedef ve uc iki ayrı kesir şeridi olmalı');
    if (x.durum.payda !== z.durum.payda || x.n.boy !== z.n.boy) throw new Error(`birlestir: parçalar eş değil (payda ${x.durum.payda} ve ${z.durum.payda}); önce incelt`);
    const ek = Object.assign({}, a, { _gelen: x.durum.dolu.slice() });
    return [{ id, once: x.durum, sonra: tur.uygula(x.durum, ek, x.n, 'kaynak'), rol: 'kaynak', es: ucId, a: ek },
      { id: ucId, once: z.durum, sonra: tur.uygula(z.durum, ek, z.n, 'uc'), rol: 'uc', es: id, a: ek }];
  }
  return [{ id, once: x.durum, sonra: tur.uygula(x.durum, a, x.n), a }];
};
})();
