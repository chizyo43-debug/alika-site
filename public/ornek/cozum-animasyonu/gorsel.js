/* Paket görselleri (TASARIM-2 §7): aktarıcı çıktısını (<paket>.sekil-cizim.json) SVG olarak çizer,
 * anlamsal kimlikleri sahne nesnesi yapar ve görsele özgü eylemleri (kilavuz, suz_satir, sirala, yol, kat,
 * nokta) uygular. Saf hesaplar (hazirla, hedef çözümü, süzme, sıralama, yol) derle.js tarafından çağrılır ve
 * sahne_denetim.py'dekilerle aynıdır.
 */
(function () {
'use strict';

const SA = window.SA;
const G = SA.GORSEL = {};
SA.GORSEL_EYLEMLERI = ['kilavuz', 'suz_satir', 'sirala', 'yol', 'kat'];
const SURE = { kilavuz: 1.1, suz_satir: 1, sirala: 1.4, yol: 1.8, kat: 2.4, nokta: 0.5 };
const duz = v => String(v == null ? '' : v).replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();

/* ═════════════════════════ saf hesaplar (derleme) ═════════════════════════ */
G.sayi = function (s) {
  let t = String(s).trim().replace(/−/g, '-').replace(/[%\s]/g, '');
  if (t.split(',').length === 2 && !t.includes('.')) t = t.replace(',', '.');
  else if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, '').replace(',', '.');
  const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(t);
  return m ? Number(m[1]) / (m[2] ? Number(m[2]) : 1) : null;
};
/* sorunun görselinden tablo hücre yazıları: satır × sütun (başlık hariç) */
G.tabloDegerleri = function (figure, etiket) {
  const hucre = h => (h && typeof h === 'object' ? ('key' in h ? etiket(h.key) : h.v) : h);
  return (figure.rows || []).map(r => r.map(h => duz(hucre(h))));
};
/* "=Var" | "!=Var" | "<5" | ">=3" … → hücre yazısı koşulu sağlıyor mu */
G.kosul = function (metin) {
  const m = /^\s*(<=|>=|!=|≠|≤|≥|=|<|>)\s*(.*?)\s*$/.exec(String(metin || ''));
  if (!m || !m[2]) throw new Error(`suz_satir: koşul anlaşılamadı: «${metin}» (ör. "=Var", "!=Yok", ">=5")`);
  const op = m[1], v = m[2], n = G.sayi(v);
  const kucult = s => duz(s).toLocaleLowerCase('tr');
  if (op === '=' || op === '!=' || op === '≠') {
    return h => { const es = n != null && G.sayi(h) != null ? G.sayi(h) === n : kucult(h) === kucult(v); return op === '=' ? es : !es; };
  }
  if (n == null) throw new Error(`suz_satir: «${op}» koşulu sayı ister: «${metin}»`);
  return h => { const x = G.sayi(h); if (x == null) return false; return op === '<' ? x < n : op === '>' ? x > n : op === '<=' || op === '≤' ? x <= n : x >= n; };
};
/* sıralama: eski dizin → yeni sıra */
G.sirala = function (degerler, yon) {
  const l = degerler.map((v, i) => ({ v, i, n: G.sayi(v) }));
  const sayisal = l.every(x => x.n != null);
  l.sort((a, b) => (sayisal ? a.n - b.n : String(a.v).localeCompare(String(b.v), 'tr')) * (yon === 'azalan' ? -1 : 1) || a.i - b.i);
  const yer = new Array(l.length);
  l.forEach((x, j) => { yer[x.i] = j; });
  return yer;
};
/* yol: düğüm listesi → sırayla yanacak kimlikler (düğüm, kenar, düğüm…). Akışta kenarlar boyunca en kısa yol bulunur. */
G.yol = function (figure, dugumler) {
  const l = SA.dizi(dugumler).map(String);
  if (l.length < 2) throw new Error('yol: "dugumler" en az iki düğüm ister');
  if (figure.kind === 'flow') {
    const idler = new Set(figure.nodes.map(n => n.id)), adlar = [], gorulen = new Set();
    for (const e of figure.edges) { let a = `${e.from}>${e.to}`; while (gorulen.has(a)) a += '+'; gorulen.add(a); adlar.push({ a, from: e.from, to: e.to }); }
    l.forEach(d => { if (!idler.has(d)) throw new Error(`yol: düğüm yok: ${d}`); });
    const adimlar = [l[0]];
    for (let i = 1; i < l.length; i++) {
      const onceki = new Map([[l[i - 1], null]]), kuyruk = [l[i - 1]];
      while (kuyruk.length && !onceki.has(l[i])) { const u = kuyruk.shift(); for (const e of adlar) if (e.from === u && !onceki.has(e.to)) { onceki.set(e.to, e); kuyruk.push(e.to); } }
      if (!onceki.has(l[i]) || l[i] === l[i - 1]) throw new Error(`yol: «${l[i - 1]}» düğümünden «${l[i]}» düğümüne ok yolu yok`);
      const parca = [];
      for (let u = l[i]; u !== l[i - 1]; u = onceki.get(u).from) parca.unshift(onceki.get(u).a, u);
      adimlar.push(...parca);
    }
    return adimlar;
  }
  if (figure.kind === 'timeline') {
    const idler = new Set(figure.events.map(e => String(e.id)));
    l.forEach(d => { if (!idler.has(d)) throw new Error(`yol: olay yok: ${d}`); });
    return l;
  }
  if (figure.kind === 'map') {
    const n = (figure.points || figure.markers || []).length;
    return l.map(d => { const i = Number(String(d).replace(/^p/, '')); if (!(Number.isInteger(i) && i >= 0 && i < n)) throw new Error(`yol: harita noktası yok: ${d}`); return 'p' + i; });
  }
  throw new Error('yol yalnız akış, zaman şeridi ve haritada kullanılır');
};

const kutuBirlesim = l => [Math.min(...l.map(k => k[0])), Math.min(...l.map(k => k[1])), Math.max(...l.map(k => k[2])), Math.max(...l.map(k => k[3]))];
const yaziSirasi = (variant, metin) => variant.ogeler.filter(o => o.tur === 'text' && !(o.etiketler || []).includes('diagram-label-halo') && duz(o.metin) === duz(metin));

/* Kayıt + soru + paket → görsel tanımı: {kayit, ogeler: Map(kimlik → {genis, dar, sanal?}), nesneler, hazirlik eylemleri} */
G.hazirla = function (kayit, soru, paket, hata) {
  if (paket.cizimHatasi) { hata(`paketSekli: görsel yüklenemedi: ${paket.cizimHatasi}`); return null; }
  const c = paket.cizim && paket.cizim.sorular[soru.id];
  if (!c) { hata('paketSekli: aktarıcı çıktısında bu sorunun görseli yok (sekil_cizim_aktar.py)'); return null; }
  const g = { kayit: c, figure: soru.figure, ogeler: new Map(), nesneler: [{ id: 'S', tip: 'gorsel' }] };
  const dar = c.dar || c;
  const ekle = (ad, x) => { g.ogeler.set(ad, x); g.nesneler.push({ id: ad, tip: 'gorsel-oge', ust: 'S' }); };
  for (const [ad, r] of Object.entries(c.kimlikler)) ekle(ad, { genis: r, dar: dar.kimlikler[ad] || r });
  /* görsele özgü eylemlerin ürettiği öğeler: «id» verilen kilavuz, kat ve nokta → S.<id> */
  for (const s of kayit.sahneler || []) {
    for (const a of s.eylemler || []) {
      if (!a.id || !(a.yap === 'kilavuz' || a.yap === 'kat' || (a.yap === 'nokta' && a.hedef && String(a.hedef.nesne).split('.')[0] === 'S'))) continue;
      const ad = 'S.' + a.id;
      if (g.ogeler.has(ad)) { hata(`görsel kimliği iki kez tanımlanıyor: ${ad}`); continue; }
      ekle(ad, { sanal: true, genis: { kutu: [0, 0, 1, 1], oge: [] }, dar: { kutu: [0, 0, 1, 1], oge: [] } });
    }
  }
  g.etiketHedefi = h => {
    const idler = SA.dizi(h.etiket).map(metin => {
      const l = yaziSirasi(c, metin);
      if (!l.length) { hata(`görselde «${metin}» yazısı yok`); return `S.?${metin}`; }
      if (l.length > 1 && !Number.isInteger(h.nth)) hata(`«${metin}» görselde ${l.length} kez geçiyor; "nth" verin`);
      const n = (h.nth || 1) - 1, o = l[n];
      if (!o) { hata(`«${metin}» için nth ${h.nth} yok`); return `S.?${metin}`; }
      const ad = `S.yazi${o.no}`;
      if (!g.ogeler.has(ad)) {
        const kayitOge = x => ({ kutu: x.kutu, oge: [x.no], yazi: x.no });
        const d = yaziSirasi(dar, metin)[n] || yaziSirasi(dar, metin)[0];
        ekle(ad, { genis: kayitOge(o), dar: d ? kayitOge(d) : kayitOge(o) });
      }
      return ad;
    });
    const y = Object.assign({}, h); delete y.etiket; delete y.nth;
    y.nesne = Array.isArray(h.etiket) ? idler : idler[0];
    return y;
  };
  g.bolgeHedefi = h => {
    const k = h.bolge;
    if (!(Array.isArray(k) && k.length === 4 && k.every(v => Number.isFinite(v)) && k[0] < k[2] && k[1] < k[3] && k[0] >= 0 && k[1] >= 0 && k[2] <= c.tuval[0] && k[3] <= c.tuval[1])) {
      hata(`"bolge" [x0, y0, x1, y1] ${c.tuval[0]}×${c.tuval[1]} tuval içinde olmalı`);
      return Object.assign({}, h, { bolge: undefined, nesne: 'S' });
    }
    const ad = `S.bolge_${k.join('_')}`;
    if (!g.ogeler.has(ad)) { // dar çizimde içerik kutusuna oranlanır (yaklaşık)
      const A = c.kutu, B = dar.kutu, x = v => B[0] + (v - A[0]) * (B[2] - B[0]) / (A[2] - A[0]), y = v => B[1] + (v - A[1]) * (B[3] - B[1]) / (A[3] - A[1]);
      ekle(ad, { genis: { kutu: k, oge: [] }, dar: { kutu: [x(k[0]), y(k[1]), x(k[2]), y(k[3])], oge: [] } });
    }
    const yeni = Object.assign({}, h); delete yeni.bolge; yeni.nesne = ad;
    return yeni;
  };
  /* görsel eylemlerine derleme anında hesaplanan bilgiyi ekler */
  g.eylemHazirla = (a, durum) => {
    const f = soru.figure, etiket = k => paket.etiket(k);
    const kok = () => { if (!a.hedef || a.hedef.nesne !== 'S') throw new Error(`${a.yap}: hedef {"nesne":"S"} olmalı`); };
    if (a.yap === 'suz_satir') {
      kok();
      if (f.kind !== 'table') throw new Error('suz_satir yalnız tabloda kullanılır');
      const d = G.tabloDegerleri(f, etiket);
      if (!(Number.isInteger(a.sutun) && a.sutun >= 0 && a.sutun < (f.headerKeys || []).length)) throw new Error(`suz_satir: "sutun" 0–${(f.headerKeys || []).length - 1} olmalı`);
      const kosul = G.kosul(a.kosul), once = durum.elenen || new Set();
      const adaylar = d.map((r, i) => i).filter(i => !once.has(i));
      if (!adaylar.some(i => kosul(d[i][a.sutun]))) throw new Error(`suz_satir: «${a.kosul}» koşulunu sağlayan satır kalmıyor`);
      a._elenen = adaylar.filter(i => !kosul(d[i][a.sutun]));
      durum.elenen = new Set([...once, ...a._elenen]);
    } else if (a.yap === 'sirala') {
      kok();
      if (!['table', 'chart'].includes(f.kind)) throw new Error('sirala yalnız tablo ve grafikte kullanılır');
      if (a.yon && !['artan', 'azalan'].includes(a.yon)) throw new Error('sirala: "yon" "artan" ya da "azalan"');
      let degerler;
      if (f.kind === 'table') {
        if (!(Number.isInteger(a.sutun) && a.sutun >= 0 && a.sutun < (f.headerKeys || []).length)) throw new Error('sirala: tabloda "sutun" gerekli');
        degerler = G.tabloDegerleri(f, etiket).map(r => r[a.sutun]);
      } else {
        if (!['bar', 'line', 'dot'].includes(f.style) || f.seriesKeys) throw new Error('sirala yalnız tek serili sütun, çizgi ya da nokta grafiğinde kullanılır');
        degerler = f.values;
      }
      a._yer = G.sirala(degerler, a.yon || 'artan');
    } else if (a.yap === 'yol') {
      kok();
      a._adimlar = G.yol(f, a.dugumler);
      if (a.ayrac && f.kind !== 'timeline') throw new Error('yol: "ayrac" yalnız zaman şeridinde kullanılır');
    } else if (a.yap === 'kilavuz') {
      const ad = a.hedef && a.hedef.nesne, x = g.ogeler.get(ad);
      if (!['chart', 'coordinate', 'numberline', 'map'].includes(f.kind)) throw new Error('kilavuz yalnız grafik, koordinat, sayı doğrusu ve haritada kullanılır');
      if (!x || x.sanal) throw new Error(`kilavuz: görsel kimliği yok: ${ad}`);
      if (f.kind === 'map') { // haritada eksen yoktur: noktadan geçen yatay (ya da "eksen": "x" ile dikey) kılavuz
        if (!x.genis.nokta) throw new Error('kilavuz: haritada hedef bir yer işareti ({"nesne":"S.p<i>"}) olmalı');
        a._eksen = a.eksen === 'x' ? 'harita-x' : 'harita-y';
        return;
      }
      const eksen = a.eksen || (f.kind === 'numberline' ? 'x' : f.kind === 'chart' && f.orientation === 'horizontal' ? 'x' : 'y');
      if (!(c.olcek && c.olcek[eksen])) throw new Error(`kilavuz: bu görselde «${eksen}» ekseni ölçeği yok`);
      a._eksen = eksen;
      const v = G.kilavuzDegeri(c, x.genis, eksen);
      if (v == null) throw new Error(`kilavuz: «${ad}» öğesinin eksen değeri bulunamıyor`);
      if (a.deger != null && Math.abs(a.deger - v) > Math.max(0.05, Math.abs(v) * 0.005)) throw new Error(`kilavuz: "deger" ${a.deger}, görseldeki değer ${v}`);
      a._deger = a.deger ?? v;
    } else if (a.yap === 'kat') {
      const x = g.ogeler.get(a.hedef && a.hedef.nesne);
      if (!x || !x.genis.cokgen || !x.genis.yukseklik) throw new Error('kat: hedef, cismin taban yüzü ({"nesne":"S.yuz.taban"}) olmalı');
      if (!(Number.isInteger(a.n) && a.n >= 1 && a.n <= 60)) throw new Error('kat: "n" 1–60 arası tam sayı (katman sayısı)');
    } else if (a.yap === 'nokta') {
      if (!['numberline', 'coordinate'].includes(f.kind)) throw new Error('nokta (görselde) yalnız sayı doğrusu ve koordinatta kullanılır');
      if (typeof a.v !== 'number' || !(c.olcek && c.olcek.x)) throw new Error('nokta: sayısal "v" gerekli');
      if (f.kind === 'numberline' && !(a.v >= f.min && a.v <= f.max)) throw new Error(`nokta: ${a.v} sayı doğrusunun dışında (${f.min}…${f.max})`);
      if (f.kind === 'coordinate' && (typeof a.y !== 'number' || !c.olcek.y)) throw new Error('nokta: koordinatta "y" de gerekli');
    }
  };
  return g;
};
/* kılavuzun eksende gösterdiği değer: öğenin bilinen değeri, yoksa ölçekten */
G.kilavuzDegeri = function (cizim, r, eksen) {
  const i = eksen === 'y' ? 1 : 0;
  if (Array.isArray(r.uclar)) { const [a, b] = r.uclar; return (a[0] <= b[0] ? a : b)[i]; } // doğru parçası: sol ucunun değeri
  if (Array.isArray(r.deger)) return r.deger[i];
  const grafik = cizim.kind === 'chart';
  if (typeof r.deger === 'number' && (grafik || cizim.kind === 'numberline')) return r.deger;
  const o = cizim.olcek[eksen], p = G.nokta(cizim, r);
  return o && p ? Math.round((p[i] - o[0]) / o[1] * 10) / 10 : null;
};
/* kılavuzun çıktığı nokta: öğenin noktası; doğru parçasında sol ucu; yoksa kutunun üst ortası */
G.nokta = function (variant, r) {
  if (r.nokta) return r.nokta;
  const cizgi = r.oge.map(no => variant.ogeler.find(o => o.no === no)).find(o => o && o.tur === 'line');
  if (cizgi) { const k = cizgi.k; return k[0] <= k[k.length - 2] ? [k[0], k[1]] : [k[k.length - 2], k[k.length - 1]]; }
  return r.kutu ? [(r.kutu[0] + r.kutu[2]) / 2, r.kutu[1]] : null;
};
G.sayiYaz = v => String(Math.round(v * 100) / 100).replace('-', '−').replace('.', ',');

/* ═════════════════════════ çizim ═════════════════════════ */
let M = null;
G.baglan = m => { M = m; };

function yumusakYol(n, kapali) { // Tk «smooth»: kenar orta noktaları arasında ikinci derece eğriler
  const p = [];
  for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]);
  const orta = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (p.length < 3) return 'M' + p.map(q => q.join(' ')).join('L');
  if (kapali) {
    let d = `M${orta(p[p.length - 1], p[0]).join(' ')}`;
    for (let i = 0; i < p.length; i++) d += `Q${p[i].join(' ')} ${orta(p[i], p[(i + 1) % p.length]).join(' ')}`;
    return d + 'Z';
  }
  let d = `M${p[0].join(' ')}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].join(' ')} ${(i === p.length - 2 ? p[i + 1] : orta(p[i], p[i + 1])).join(' ')}`;
  return d;
}
/* Tk ok ucu (tkCanvLine.c ConfigureArrows): beşgen ve çizginin kısaltılmış ucu */
function okUcu(uc, once, bicim, kalin) {
  const [a, b, c] = [bicim[0] + 0.001, bicim[1] + 0.001, bicim[2] + kalin / 2 + 0.001];
  const oran = (kalin / 2) / c, geri = oran * b + a * (1 - oran) / 2;
  const dx = uc[0] - once[0], dy = uc[1] - once[1], l = Math.hypot(dx, dy) || 1, cs = dx / l, sn = dy / l;
  const vx = uc[0] - a * cs, vy = uc[1] - a * sn;
  const p1 = [uc[0] - b * cs + c * sn, uc[1] - b * sn - c * cs], p4 = [p1[0] - 2 * c * sn, p1[1] + 2 * c * cs];
  const p2 = [p1[0] * oran + vx * (1 - oran), p1[1] * oran + vy * (1 - oran)], p3 = [p4[0] * oran + vx * (1 - oran), p4[1] * oran + vy * (1 - oran)];
  return { cokgen: [uc, p1, p2, p3, p4], yeniUc: [uc[0] - geri * cs, uc[1] - geri * sn] };
}
const f2 = v => Math.round(v * 100) / 100;
/* Windows'ta Tk, verilen kesik desenini uygulamaz: her deseni noktalı çizer (ince çizgide 3-3, kalında kalınlık kadar). Aynı görünsün. */
const kesikDeseni = kalin => { const n = kalin <= 1 ? 3 : Math.round(kalin); return `${n} ${n}`; };

function ogeCiz(ana, o) {
  const g = M.sv('g', { class: 'gk-oge' + ((o.etiketler || []).includes('diagram-label-halo') ? ' hale' : '') }, ana);
  g.dataset.no = o.no;
  if (o.gizli && !o.ortenler) g.style.display = 'none'; // örtülen yazı çizilir, örtüsü maskeyle korunur
  const k = o.k, dolgu = o.dolgu || 'none', kenar = o.kenar || 'none', kalin = o.kalin ?? 1;
  const boya = (e, d = dolgu) => {
    e.setAttribute('fill', d); e.setAttribute('stroke', kenar);
    if (kenar !== 'none') e.setAttribute('stroke-width', kalin);
    if (o.tarama) e.setAttribute('fill-opacity', o.tarama.includes('12') ? 0.15 : o.tarama.includes('25') ? 0.28 : o.tarama.includes('75') ? 0.75 : 0.5);
    if (Array.isArray(o.kesik)) e.setAttribute('stroke-dasharray', kesikDeseni(kalin));
    return e;
  };
  if (o.tur === 'rectangle') boya(M.sv('rect', { x: Math.min(k[0], k[2]), y: Math.min(k[1], k[3]), width: Math.abs(k[2] - k[0]), height: Math.abs(k[3] - k[1]) }, g));
  else if (o.tur === 'oval') boya(M.sv('ellipse', { cx: (k[0] + k[2]) / 2, cy: (k[1] + k[3]) / 2, rx: Math.abs(k[2] - k[0]) / 2, ry: Math.abs(k[3] - k[1]) / 2 }, g));
  else if (o.tur === 'polygon') {
    const d = o.yumusak ? yumusakYol(k, true) : 'M' + Array.from({ length: k.length / 2 }, (_, i) => `${k[2 * i]} ${k[2 * i + 1]}`).join('L') + 'Z';
    boya(M.sv('path', { d, 'stroke-linejoin': o.ek || 'round' }, g));
  } else if (o.tur === 'arc') {
    const cx = (k[0] + k[2]) / 2, cy = (k[1] + k[3]) / 2, rx = Math.abs(k[2] - k[0]) / 2, ry = Math.abs(k[3] - k[1]) / 2, aci = o.aci;
    const N = (a) => `${f2(cx + rx * Math.cos(a * Math.PI / 180))} ${f2(cy - ry * Math.sin(a * Math.PI / 180))}`;
    if (Math.abs(aci) >= 359.9) boya(M.sv('ellipse', { cx, cy, rx, ry }, g));
    else {
      const yay = `A${rx} ${ry} 0 ${Math.abs(aci) > 180 ? 1 : 0} ${aci > 0 ? 0 : 1} ${N(o.bas + aci)}`;
      const d = o.bicim === 'arc' ? `M${N(o.bas)}${yay}` : o.bicim === 'chord' ? `M${N(o.bas)}${yay}Z` : `M${cx} ${cy}L${N(o.bas)}${yay}Z`;
      boya(M.sv('path', { d }, g), o.bicim === 'arc' ? 'none' : dolgu);
    }
  } else if (o.tur === 'line') {
    const p = [];
    for (let i = 0; i < k.length; i += 2) p.push([k[i], k[i + 1]]);
    const renk = dolgu, uclar = [];
    if (o.ok) {
      const bicim = o.okBicimi || [8, 10, 3];
      if (o.ok === 'first' || o.ok === 'both') { const u = okUcu(p[0], p[1], bicim, kalin); uclar.push(u.cokgen); p[0] = u.yeniUc; }
      if (o.ok === 'last' || o.ok === 'both') { const u = okUcu(p[p.length - 1], p[p.length - 2], bicim, kalin); uclar.push(u.cokgen); p[p.length - 1] = u.yeniUc; }
    }
    const d = o.yumusak ? yumusakYol(p.flat(), false) : 'M' + p.map(q => `${f2(q[0])} ${f2(q[1])}`).join('L');
    const yol = M.sv('path', { d, fill: 'none', stroke: renk, 'stroke-width': kalin, 'stroke-linecap': o.uc === 'round' ? 'round' : o.uc === 'projecting' ? 'square' : 'butt', 'stroke-linejoin': o.ek || 'round' }, g);
    if (Array.isArray(o.kesik)) yol.setAttribute('stroke-dasharray', kesikDeseni(kalin));
    for (const u of uclar) M.sv('path', { d: 'M' + u.map(q => `${f2(q[0])} ${f2(q[1])}`).join('L') + 'Z', fill: renk }, g);
  } else if (o.tur === 'text') {
    const y = o.yazi, sar = o.donme ? M.sv('g', { transform: `rotate(${-o.donme} ${k[0]} ${k[1]})` }, g) : g;
    o.satirlar.forEach((s, i) => {
      const t = M.sv('text', { x: s.x ?? k[0], y: s.y ?? k[1], fill: dolgu === 'none' ? '#000' : dolgu }, sar);
      t.textContent = s.t + (i < o.satirlar.length - 1 ? ' ' : '');
      t.style.font = `${y.italik ? 'italic ' : ''}${y.kalin ? 700 : 400} ${y.px}px "Segoe UI", system-ui, sans-serif`;
      if (y.altCizgi) t.style.textDecoration = 'underline';
      if (s.en > 0) { t.setAttribute('textLength', s.en); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      t.style.whiteSpace = 'pre';
    });
  }
  return g;
}

/* Uygulamada sonradan çizilen dolgulu öğelerin altında kalan yazı («ortenler»): o öğeler solsa ya da yarı
 * saydam olsa da örtülen kısım görünmesin diye yazıya, örten biçimlerin siyah kopyalarından maske verilir. */
let maskeNo = 0;
function ortuMaskesi(v, o) {
  const id = `gk-ortu-${++maskeNo}`, [x, y, w, h] = v.vb;
  const m = M.sv('mask', { id, maskUnits: 'userSpaceOnUse', x, y, width: w, height: h }, M.sv('defs', {}, v.svg));
  M.sv('rect', { x, y, width: w, height: h, fill: '#fff' }, m);
  for (const no of o.ortenler) {
    for (const e of v.ogeler.get(no)?.children || []) {
      const kopya = m.appendChild(e.cloneNode(true));
      kopya.setAttribute('fill', '#000');
      if (kopya.getAttribute('stroke') && kopya.getAttribute('stroke') !== 'none') kopya.setAttribute('stroke', '#000');
    }
  }
  v.ogeler.get(o.no).setAttribute('mask', `url(#${id})`);
}

/* görselin DOM'u: geniş ve dar çizim yan yana kurulur, ekran genişliğine göre biri görünür */
function svgKur(cizim, ana, sinif) {
  const k = cizim.kutu, pay = 6;
  const vb = [k[0] - pay, k[1] - pay, k[2] - k[0] + 2 * pay, k[3] - k[1] + 2 * pay];
  const s = M.sv('svg', { class: 'gorsel-svg ' + sinif, viewBox: vb.join(' '), preserveAspectRatio: 'xMidYMid meet' }, ana);
  s.style.aspectRatio = `${vb[2]} / ${vb[3]}`;
  const v = { cizim, svg: s, vb, ogeler: new Map(), bolgeler: new Map(), arka: M.sv('g', { class: 'gk-arka' }, s) };
  const og = M.sv('g', { class: 'gk-ogeler' }, s);
  for (const o of cizim.ogeler) v.ogeler.set(o.no, ogeCiz(og, o));
  for (const o of cizim.ogeler) if (o.ortenler) ortuMaskesi(v, o);
  v.vurgu = M.sv('g', { class: 'gk-vurgu' }, s);
  v.ek = M.sv('g', { class: 'gk-ek' }, s);
  v.bolge = M.sv('g', { class: 'gk-bolgeler' }, s);
  return v;
}
const kok = () => M.D().gorsel;
const aktif = k => (k.darMi ? k.dar : k.genis);
/* geniş (640) ya da dar (360) çizim: eldeki genişlik ve yüksekliğe hangisi daha büyük yazıyla sığıyorsa.
 * Yalnız pencere ve kap genişliğine bağlıdır; oynatma sırasında değişmez. */
G.cizimSec = function () {
  const k = M.D() && M.D().gorsel;
  if (!k) return;
  const pano = M.D().pano, kartli = !!pano && pano.querySelector('.bilgi-ic') != null;
  // çok dar ekranda uzun görsel kartlarla yan yana durmaz (yarım genişlikte okunmuyor): tam genişlikte üstte durur
  const uzunDar = innerWidth < 600 && uzun(k.dar), ust = kartli && uzunDar;
  const kap = ust ? pano.clientWidth - bosluk(pano) : k.ic.parentElement.clientWidth || k.ic.parentElement.parentElement.clientWidth;
  const yuk = innerHeight * (M.dar() ? 0.34 : 0.46), olcek = v => Math.min(kap / v.vb[2], (uzunDar ? G.okunurYukseklik(v) : yuk) / v.vb[3]);
  // geniş (uygulamanın 640 tuvali) okunur kaldıkça o kullanılır
  k.darMi = kap > 0 && olcek(k.genis) < 0.8 && olcek(k.dar) > olcek(k.genis) * 1.08;
  k.ic.classList.toggle('dar-cizim', k.darMi);
  // uzun görsel (ör. dikey akış) panoda solda tek sütundur, kartlar yanında durur: yükseklik görsele kalır
  const v = k.darMi ? k.dar : k.genis;
  k.ustte = ust && uzun(v);
  if (pano) {
    pano.classList.toggle('pano-yan', !k.ustte && kartli && uzun(v));
    pano.classList.toggle('pano-ust', k.ustte);
  }
};
const uzun = v => v.vb[3] > v.vb[2] * 1.25;
const bosluk = e => { const s = getComputedStyle(e); return parseFloat(s.paddingLeft) + parseFloat(s.paddingRight); };
/* üstteki uzun görselin yazıları okunur kalsın diye inilmeyen yükseklik: ölçek 0,62 (13 px yazı ≈ 8 px görünür).
 * Çok uzun görsel tek ekrana sığsın diye ekranın %72'sinde tutulur, ama ölçek 0,5'in altına inmez (sayfa kayar). */
G.okunurYukseklik = v => Math.max(Math.min(Math.ceil(v.vb[3] * 0.62), Math.round(innerHeight * 0.72)), Math.ceil(v.vb[3] * 0.5));

/* karşılaştırma sayfası için: aktarılan çizim 1:1; alan, tuval ile çizim kutusunun birleşimidir (taşan çizim kırpılmaz) */
G.statik = function (cizim, ana) {
  const v = svgKur(cizim, ana, 'gorsel-statik'), [tw, th] = cizim.tuval, k = cizim.kutu;
  const x0 = Math.min(0, Math.trunc(k[0])), y0 = Math.min(0, Math.trunc(k[1])), w = Math.max(tw, Math.trunc(k[2])) - x0, h = Math.max(th, Math.trunc(k[3])) - y0;
  v.svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`);
  v.svg.setAttribute('width', w); v.svg.setAttribute('height', h);
  v.svg.style.aspectRatio = '';
  return v.svg;
};

/* motor.kur() → betikte görsel varsa DOM'u ve sahne nesnelerini kurar */
G.kur = function () {
  const betik = M.betik(), g = betik.gorsel, D = M.D();
  D.gorsel = null;
  if (!g) return;
  const sekil = betik.tur === 'sekil';
  const ana = sekil ? M.$('#sahneIc') : D.pano || M.$('#ustSerit');
  const kutu = M.el('div', sekil ? 'gorsel-sahne' : 'acilir gorsel-pano', ana);
  const ic = M.el('div', 'gorsel-ic iz-kabi', kutu);
  const c = g.kayit;
  if (c.baslik) M.el('p', 'gorsel-baslik', ic, c.baslik.replace(/\*\*/g, ''));
  const cerceve = M.el('div', 'gorsel-cerceve', ic);
  cerceve.setAttribute('role', 'img'); cerceve.setAttribute('aria-label', c.erisim || 'Görsel');
  const k = { kutu, ic, genis: svgKur(c, cerceve, 'gorsel-genis'), dar: svgKur(c.dar || c, cerceve, 'gorsel-dar'), ekler: [], kayma: new Map(), ogeler: g.ogeler, kosullar: null };
  k.kosullar = M.el('div', 'gorsel-kosullar', ic);
  if (c.altyazi || c.olcekNotu) M.el('p', 'gorsel-altyazi', ic, [c.altyazi, c.olcekNotu].filter(Boolean).join(' · '));
  D.gorsel = k;
  const S = { n: { id: 'S', tip: 'gorsel' }, tip: 'gorsel', gorsel: true, kok: true, ic, s: { op: 0, ciz: 1, parla: 0, boya: 0 }, parcaEl: new Map() };
  if (sekil) kutu.style.opacity = '0'; else { S.kutu = kutu; kutu.style.display = 'none'; }
  D.nesneler.set('S', S);
  for (const [ad, x] of g.ogeler) {
    for (const [v, r] of [[k.genis, x.genis], [k.dar, x.dar]]) {
      const kt = r.kutu || [0, 0, 1, 1];
      const e = M.sv('rect', { class: 'gk-bolge', x: kt[0], y: kt[1], width: Math.max(1, kt[2] - kt[0]), height: Math.max(1, kt[3] - kt[1]) }, v.bolge);
      e.dataset.id = ad;
      v.bolgeler.set(ad, e);
    }
    const yaziEl = (v, r) => (r.yazi != null && v.ogeler.get(r.yazi)) || null;
    const salt = x.genis.yazi != null && x.genis.oge.every(no => { const o = c.ogeler.find(z => z.no === no); return o && o.tur === 'text'; });
    D.nesneler.set(ad, {
      n: { id: ad, tip: 'gorsel-oge' }, tip: 'gorsel-oge', gorsel: true, ad, sanal: !!x.sanal, s: { op: 1, parla: 0, boya: 0 }, parcaEl: new Map(),
      get ic() { return this.cip ? this.cip[k.darMi ? 'dar' : 'genis'] : aktif(k).bolgeler.get(ad); },
      get yaziEl() { return this.cip ? this.ic : yaziEl(aktif(k), k.darMi ? x.dar : x.genis); },
      get metinEl() { return salt ? this.yaziEl : null; }
    });
  }
};

/* öğenin (sıralama sonrası) kayması: kimliğin öğelerinin ortalaması */
function kimlikKaymasi(k, v, r) {
  let x = 0, y = 0, n = 0;
  for (const no of r.oge) { const d = k.kayma.get(v.cizim === k.genis.cizim ? 'g' + no : 'd' + no); x += d ? d[0] : 0; y += d ? d[1] : 0; n++; }
  return n ? [x / n, y / n] : [0, 0];
}
function bicimCiz(ana, r, dx, dy, nit) {
  const t = (dx || dy) ? `translate(${f2(dx)} ${f2(dy)})` : '';
  if (r.cokgen) {
    const d = 'M' + Array.from({ length: r.cokgen.length / 2 }, (_, i) => `${r.cokgen[2 * i]} ${r.cokgen[2 * i + 1]}`).join('L') + 'Z';
    return M.sv('path', Object.assign({ d, transform: t }, nit), ana);
  }
  const [x0, y0, x1, y1] = r.kutu;
  return M.sv('rect', Object.assign({ x: f2(x0 - 2), y: f2(y0 - 2), width: f2(x1 - x0 + 4), height: f2(y1 - y0 + 4), rx: 5, transform: t }, nit), ana);
}

/* her karede */
G.ciz = function () {
  const D = M.D(), k = D && D.gorsel;
  if (!k) return;
  const S = D.nesneler.get('S');
  if (!S.kutu) k.kutu.style.opacity = String(M.y1(Math.min(1, S.s.op * S.s.ciz) * 100) / 100);
  const v = aktif(k), dar = k.darMi;
  // öğe saydamlığı: içinde bulunduğu kimliklerin en düşüğü
  const op = new Map();
  for (const [ad, x] of k.ogeler) {
    const o = D.nesneler.get(ad), r = dar ? x.dar : x.genis;
    if (o.s.op < 0.999) for (const no of r.oge) op.set(no, Math.min(op.has(no) ? op.get(no) : 1, o.s.op));
  }
  for (const [no, e] of v.ogeler) {
    const d = k.kayma.get((dar ? 'd' : 'g') + no);
    e.style.opacity = op.has(no) ? String(M.y1(op.get(no) * 100) / 100) : '';
    if (d) e.setAttribute('transform', `translate(${f2(d[0])} ${f2(d[1])})`); else e.removeAttribute('transform');
  }
  v.vurgu.textContent = ''; v.arka.textContent = '';
  for (const [ad, x] of k.ogeler) {
    const o = D.nesneler.get(ad), r = dar ? x.dar : x.genis, [dx, dy] = k.kayma.size ? kimlikKaymasi(k, v, r) : [0, 0];
    const e = v.bolgeler.get(ad);
    if (!x.sanal) { if (dx || dy) e.setAttribute('transform', `translate(${f2(dx)} ${f2(dy)})`); else e.removeAttribute('transform'); }
    if (x.sanal) continue;
    const uyari = renk => (renk === 'danger' ? ' uymaz' : ''); // «renk»: "danger" kırmızı vurgu ya da boya
    if (o.s.boya > 0.01) bicimCiz(v.vurgu, r, dx, dy, { class: 'gk-boya' + uyari(o.s.boyaRenk), 'fill-opacity': f2(0.42 * o.s.boya) });
    if (o.s.parla > 0.01) bicimCiz(v.vurgu, r, dx, dy, { class: 'gk-parla' + uyari(o.s.parlaRenk), 'stroke-opacity': f2(0.9 * o.s.parla), 'fill-opacity': f2(0.22 * o.s.parla) });
  }
  if (S.s.parla > 0.01) bicimCiz(v.vurgu, { kutu: v.cizim.kutu }, 0, 0, { class: 'gk-parla', 'stroke-opacity': f2(0.9 * S.s.parla), 'fill-opacity': 0 });
  for (const ek of k.ekler) ek.ciz(dar ? 'dar' : 'genis');
};

/* ───────────────────────── eylemler ───────────────────────── */
const CIP_BOY = { genis: 15, dar: 14 };
/* görsel içinde küçük değer rozeti: {g, metin, yerlestir(x, y, hiza)} */
function rozet(ana, metin, px, sinif) {
  const g = M.sv('g', { class: 'gk-rozet ' + (sinif || '') }, ana);
  const r = M.sv('rect', { rx: 6 }, g), t = M.sv('text', { 'text-anchor': 'middle' }, g);
  t.textContent = metin; t.style.fontSize = px + 'px';
  const en = metin.length * px * 0.6 + 12, boy = px + 8;
  return {
    g, yazi: t, en, boy,
    yerlestir(x, y) { r.setAttribute('x', f2(x - en / 2)); r.setAttribute('y', f2(y - boy / 2)); r.setAttribute('width', f2(en)); r.setAttribute('height', f2(boy)); t.setAttribute('x', f2(x)); t.setAttribute('y', f2(y + px * 0.36)); }
  };
}
const iceri = (v, x, en) => Math.max(v.vb[0] + en / 2 + 1, Math.min(x, v.vb[0] + v.vb[2] - en / 2 - 1));
/* kalıcı ek: iki çizim için ayrı öğeler; ciz(hangi) her karede görünen çizimi günceller */
function ekKur(kur) {
  const k = kok(), durum = { p: 0 }, parcalar = {};
  for (const ad of ['genis', 'dar']) parcalar[ad] = kur(k[ad], ad, M.sv('g', {}, k[ad].ek));
  const ek = { durum, ciz: ad => parcalar[ad].guncelle(durum.p) };
  k.ekler.push(ek);
  ek.ciz('genis'); ek.ciz('dar');
  return { durum, parcalar };
}
function sanalBagla(id, rozetler) {
  if (!id || !rozetler.genis) return;
  const o = M.nesne('S.' + id);
  o.cip = { genis: rozetler.genis.yazi, dar: rozetler.dar.yazi };
}
const eylem = (a, kur) => {
  let is = null;
  return {
    sure: a.sure ?? SURE[a.yap],
    basla() { if (!kok()) throw new Error(`${a.yap}: sahnede paket görseli yok`); is = kur(); },
    guncelle(p) { is(p); }
  };
};

G.eylemler = {
  /* noktadan ya da çubuk tepesinden eksene kesik çizgi; eksendeki değer yanar */
  kilavuz(a) {
    return eylem(a, () => {
      const harita = String(a._eksen).startsWith('harita');
      const k = kok(), metin = a.t || (harita ? '' : G.sayiYaz(a._deger)), rozetler = {};
      const { durum } = ekKur((v, hangi, g) => {
        const x = k.ogeler.get(a.hedef.nesne), r = x[hangi], c = v.cizim, eksen = a._eksen;
        const p0 = G.nokta(c, r), d = kimlikKaymasi(k, v, r), P = [p0[0] + d[0], p0[1] + d[1]];
        if (harita) { // noktadan iki yana uzayan kesik çizgi
          const yatay = eksen === 'harita-y', K = c.kutu;
          const A = yatay ? [K[0] + 4, P[1]] : [P[0], K[1] + 4], B = yatay ? [K[2] - 4, P[1]] : [P[0], K[3] - 4];
          const yol = M.sv('path', { class: 'gk-kilavuz', fill: 'none' }, g), n = M.sv('circle', { class: 'gk-kilavuz-nokta', r: 4.5, cx: f2(P[0]), cy: f2(P[1]) }, g);
          let ro = null;
          if (metin) { ro = rozet(g, metin, CIP_BOY[hangi] - 1, 'deger'); ro.yerlestir(iceri(v, yatay ? B[0] - ro.en / 2 : B[0], ro.en), yatay ? B[1] - ro.boy / 2 - 2 : B[1] - ro.boy / 2); rozetler[hangi] = ro; }
          return {
            guncelle(p) {
              const q = M.kalemHizi(M.sinirla(p / 0.75));
              yol.setAttribute('d', `M${f2(M.ara(P[0], A[0], q))} ${f2(M.ara(P[1], A[1], q))}L${f2(M.ara(P[0], B[0], q))} ${f2(M.ara(P[1], B[1], q))}`);
              yol.style.opacity = n.style.opacity = p > 0.001 ? '1' : '0';
              if (ro) ro.g.style.opacity = String(M.sinirla((p - 0.65) / 0.25));
            }
          };
        }
        const son = eksen === 'y' ? [c.olcek.yEksen ?? c.kutu[0], c.olcek.y[0] + c.olcek.y[1] * a._deger] : [c.olcek.x[0] + c.olcek.x[1] * a._deger, c.olcek.xEksen ?? c.kutu[3]];
        const yol = M.sv('path', { class: 'gk-kilavuz', fill: 'none' }, g), n = M.sv('circle', { class: 'gk-kilavuz-nokta', r: 4.5, cx: f2(P[0]), cy: f2(P[1]) }, g);
        const ro = rozet(g, metin, CIP_BOY[hangi], 'deger');
        rozetler[hangi] = ro;
        ro.yerlestir(iceri(v, eksen === 'y' ? son[0] + ro.en / 2 + 4 : son[0], ro.en), eksen === 'y' ? son[1] - ro.boy / 2 - 2 : son[1] - ro.boy / 2 - 5);
        return {
          guncelle(p) {
            const q = M.kalemHizi(M.sinirla(p / 0.7));
            yol.setAttribute('d', `M${f2(P[0])} ${f2(P[1])}L${f2(M.ara(P[0], son[0], q))} ${f2(M.ara(P[1], son[1], q))}`);
            yol.style.opacity = n.style.opacity = p > 0.001 ? '1' : '0';
            ro.g.style.opacity = String(M.sinirla((p - 0.65) / 0.25));
          }
        };
      });
      sanalBagla(a.id, rozetler);
      return p => { durum.p = p; };
    });
  },
  /* koşula uymayan satırlar solar; koşul rozet olur */
  suz_satir(a) {
    return eylem(a, () => {
      const k = kok(), D = M.D();
      const hucreler = a._elenen.flatMap(i => Array.from(D.nesneler.values()).filter(o => o.ad && new RegExp(`^S\\.r${i}(c\\d+)?$`).test(o.ad)));
      const cip = M.el('span', 'gorsel-kosul', k.kosullar, a.t || a.kosul);
      const ilk = hucreler.map(o => o.s.op);
      return p => {
        const q = M.yumusak(M.sinirla((p - 0.25) / 0.75));
        cip.style.opacity = String(M.sinirla(p * 3));
        hucreler.forEach((o, i) => { o.s.op = M.ara(ilk[i], 0.2, q); });
      };
    });
  },
  /* satırlar ya da çubuklar değere göre kayarak sıralanır */
  sirala(a) {
    return eylem(a, () => {
      const k = kok(), betik = M.betik(), tablo = betik.gorsel.figure.kind === 'table';
      const adlar = a._yer.map((_, i) => (tablo ? `S.r${i}` : `S.k${i}`));
      const hareketler = [];
      for (const hangi of ['genis', 'dar']) {
        const onek = hangi === 'genis' ? 'g' : 'd', kayit = adlar.map(ad => k.ogeler.get(ad)).map(x => x && x[hangi]);
        const yatayEksen = !tablo && betik.gorsel.figure.orientation !== 'horizontal';
        const yer = kayit.map(r => (r ? (yatayEksen ? (r.kutu[0] + r.kutu[2]) / 2 : r.kutu[1]) : 0));
        const yerler = yer.slice().sort((x, z) => x - z);
        kayit.forEach((r, i) => {
          if (!r) return;
          const sira = yer.slice().sort((x, z) => x - z).indexOf(yer[i]);
          const fark = yerler[a._yer[i]] - yerler[sira];
          const nolar = new Set(r.oge);
          for (const ek of ['ad', 'd']) { const x = k.ogeler.get(`${adlar[i]}.${ek}`); if (x) x[hangi].oge.forEach(n => nolar.add(n)); }
          for (const no of nolar) hareketler.push({ anahtar: onek + no, ilk: k.kayma.get(onek + no) || [0, 0], hedef: yatayEksen ? [fark, 0] : [0, fark] });
        });
      }
      return p => {
        const q = M.yumusak(p);
        for (const h of hareketler) k.kayma.set(h.anahtar, [M.ara(h.ilk[0], h.hedef[0], q), M.ara(h.ilk[1], h.hedef[1], q)]);
      };
    });
  },
  /* düğümden düğüme yol sırayla yanar; zaman şeridinde iki olay arası ayraç */
  yol(a) {
    return eylem(a, () => {
      const k = kok(), f = M.betik().gorsel.figure;
      const adimlar = a._adimlar.map(x => 'S.' + x);
      const { durum } = ekKur((v, hangi, g) => {
        const r = ad => { const x = k.ogeler.get(ad); return x && x[hangi]; };
        const cizimler = [];
        if (f.kind === 'flow') {
          adimlar.forEach(ad => {
            const x = r(ad);
            if (!x) return;
            if (x.yol) {
              const d = 'M' + Array.from({ length: x.yol.length / 2 }, (_, i) => `${x.yol[2 * i]} ${x.yol[2 * i + 1]}`).join('L');
              const e = M.sv('path', { class: 'gk-yol', d, fill: 'none' }, g);
              cizimler.push(q => M.cizdir(e, q));
            } else { const e = bicimCiz(g, x, 0, 0, { class: 'gk-yol-dugum' }); cizimler.push(q => { e.style.opacity = String(q); }); }
          });
        } else {
          const noktalar = adimlar.map(r).filter(Boolean);
          noktalar.forEach((x, i) => {
            if (i) {
              const A = noktalar[i - 1].nokta, B = x.nokta;
              const e = M.sv('path', { class: 'gk-yol', d: `M${A[0]} ${A[1]}L${B[0]} ${B[1]}`, fill: 'none' }, g);
              cizimler.push(q => M.cizdir(e, q));
            }
            const e = M.sv('circle', { class: 'gk-yol-nokta', cx: x.nokta[0], cy: x.nokta[1], r: 10 }, g);
            cizimler.push(q => { e.style.opacity = String(q); });
          });
          if (a.ayrac && noktalar.length > 1) {
            const xs = noktalar.map(x => x.nokta), dikey = f.orientation === 'vertical';
            const ust = Math.min(...noktalar.map(x => (dikey ? x.kutu[0] : x.kutu[1]))) - 8;
            const bas = dikey ? Math.min(...xs.map(p => p[1])) : Math.min(...xs.map(p => p[0])), son = dikey ? Math.max(...xs.map(p => p[1])) : Math.max(...xs.map(p => p[0]));
            const d = dikey ? `M${ust + 7} ${bas}L${ust} ${bas}L${ust} ${son}L${ust + 7} ${son}` : `M${bas} ${ust + 7}L${bas} ${ust}L${son} ${ust}L${son} ${ust + 7}`;
            const e = M.sv('path', { class: 'gk-ayrac', d, fill: 'none' }, g);
            cizimler.push(q => M.cizdir(e, q));
            if (a.t) { const ro = rozet(g, a.t, CIP_BOY[hangi], 'ayrac'); ro.yerlestir(iceri(v, dikey ? ust : (bas + son) / 2, ro.en), dikey ? (bas + son) / 2 : ust - ro.boy / 2 - 2); cizimler.push(q => { ro.g.style.opacity = String(q); }); }
          }
        }
        return { guncelle(p) { cizimler.forEach((f2_, i) => f2_(M.sinirla(p * cizimler.length - i))); } };
      });
      if (a.ayrac) { // ayraç ve adı görselin üstüne taşar: görünüm yukarı doğru bir kez genişler
        for (const hangi of ['genis', 'dar']) {
          const v = k[hangi], ro = v.ek.querySelector('.gk-rozet.ayrac rect, .gk-ayrac');
          if (v.ustEk || !ro) continue;
          const ust = ro.getBBox ? Math.min(ro.getBBox().y, ...Array.from(v.ek.querySelectorAll('.gk-rozet.ayrac rect')).map(e => +e.getAttribute('y'))) - 4 : v.vb[1];
          if (ust >= v.vb[1]) continue;
          v.ustEk = true;
          v.vb = [v.vb[0], ust, v.vb[2], v.vb[3] + v.vb[1] - ust];
          v.svg.setAttribute('viewBox', v.vb.join(' ')); v.svg.style.aspectRatio = `${v.vb[2]} / ${v.vb[3]}`;
        }
      }
      return p => { durum.p = p; };
    });
  },
  /* prizmayı tabandan katman katman doldurur */
  kat(a) {
    return eylem(a, () => {
      const k = kok(), rozetler = {};
      const { durum } = ekKur((v, hangi, g) => {
        const r = k.ogeler.get(a.hedef.nesne)[hangi], P = [], [ux, uy] = r.yukseklik;
        for (let i = 0; i < r.cokgen.length; i += 2) P.push([r.cokgen[i], r.cokgen[i + 1]]);
        const katlar = Array.from({ length: a.n }, (_, i) => {
          const t = (i + 1) / a.n;
          const e = M.sv('g', { class: 'gk-kat' }, g);
          const alt = P.map(p => [p[0] + ux * i / a.n, p[1] + uy * i / a.n]), ust = P.map(p => [p[0] + ux * t, p[1] + uy * t]);
          const yaz = (l, sinif) => M.sv('path', { class: sinif, d: 'M' + l.map(p => `${f2(p[0])} ${f2(p[1])}`).join('L') + 'Z' }, e);
          yaz([alt[0], alt[1], ust[1], ust[0]], 'gk-kat-on'); yaz([alt[1], alt[2], ust[2], ust[1]], 'gk-kat-yan'); yaz(ust, 'gk-kat-ust');
          return e;
        });
        const orta = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
        const ro = rozet(g, `${a.n} ${a.t || 'kat'}`, CIP_BOY[hangi] + 2, 'kat');
        rozetler[hangi] = ro;
        ro.yerlestir(orta[0], orta[1] + uy / 2);
        return {
          guncelle(p) {
            const kac = M.sinirla(p / 0.85) * a.n;
            katlar.forEach((e, i) => { e.style.opacity = String(M.sinirla(kac - i)); });
            ro.yazi.textContent = `${Math.max(p > 0.001 ? 1 : 0, Math.min(a.n, Math.ceil(kac - 0.001)))} ${a.t || 'kat'}`;
            ro.g.style.opacity = String(M.sinirla(p * 4));
          }
        };
      });
      sanalBagla(a.id, rozetler);
      return p => { durum.p = p; };
    });
  },
  /* sayı doğrusu ya da koordinatta bir değer konup denenir */
  nokta(a) {
    return eylem(a, () => {
      const k = kok(), rozetler = {};
      const sira = (k.noktalar = k.noktalar || []);
      const { durum } = ekKur((v, hangi, g) => {
        const c = v.cizim, X = c.olcek.x[0] + c.olcek.x[1] * a.v, Y = a.y != null ? c.olcek.y[0] + c.olcek.y[1] * a.y : c.olcek.xEksen;
        const im = a.uyar === true ? ' ✓' : a.uyar === false ? ' ✗' : '';
        const ro = rozet(g, (a.t || G.sayiYaz(a.v)) + im, CIP_BOY[hangi], a.uyar === true ? 'uyar' : a.uyar === false ? 'uymaz' : 'deger');
        rozetler[hangi] = ro;
        // yakın noktaların etiketleri eksenin altına doğru basamaklanır
        const yakin = sira.filter(s => s.hangi === hangi && Math.abs(s.X - X) < ro.en + 4);
        let basamak = 0;
        while (yakin.some(s => s.basamak === basamak)) basamak++;
        sira.push({ hangi, X, basamak });
        const yy = Y + 34 + basamak * (ro.boy + 4);
        const yol = M.sv('path', { class: 'gk-nokta-bag', d: `M${f2(X)} ${f2(Y + 7)}L${f2(X)} ${f2(yy - ro.boy / 2)}`, fill: 'none' }, g);
        const n = M.sv('circle', { class: 'gk-nokta ' + (a.uyar === false ? 'uymaz' : a.uyar === true ? 'uyar' : ''), cx: f2(X), cy: f2(Y), r: 6.5 }, g);
        if (a.dolu === false) n.classList.add('bos');
        ro.yerlestir(iceri(v, X, ro.en), yy);
        if (yy + ro.boy / 2 + 4 > v.vb[1] + v.vb[3]) { v.vb = [v.vb[0], v.vb[1], v.vb[2], yy + ro.boy / 2 + 4 - v.vb[1]]; v.svg.setAttribute('viewBox', v.vb.join(' ')); v.svg.style.aspectRatio = `${v.vb[2]} / ${v.vb[3]}`; }
        return {
          guncelle(p) {
            n.style.opacity = String(M.sinirla(p * 2.5)); yol.style.opacity = ro.g.style.opacity = String(M.sinirla((p - 0.3) / 0.5));
            n.setAttribute('r', f2(6.5 + 4 * M.nabiz(M.sinirla(p))));
          }
        };
      });
      sanalBagla(a.id, rozetler);
      return p => { durum.p = p; };
    });
  }
};
})();
