/* TASARIM-2 birinci dalga: bilgi kartı (§3), cümle şeridi (§5), model eylemleri ve tahta ekleri (§6).
 * Motorun iç yardımcıları M bağlamıyla gelir (motor.js); durum M.D() içindedir.
 * Her eylem motorun üçlüsüdür: {sure, basla(aninda), guncelle(p), bitir(aninda)}.
 */
(function () {
'use strict';

const SA = window.SA;
const EK = SA.EK = {};
let M = null;
EK.baglan = baglam => { M = baglam; };

const EK_RENK = ['accent', 'gold', 'success', 'danger', 'muted'];

/* ───────────────────────── nesneleri kurma ───────────────────────── */
/* bilgi kartı: o.ic = kart, o.metin yoktur (ogeEl kartı döndürür) */
EK.bilgiKur = function (n, o, alanCiz) {
  const ic = M.el('div', 'acilir-ic bilgi-ic', o.kutu);
  const kart = M.el('div', 'bilgi-kart ' + (n.cesit || 'ilke'), ic);
  if (n.sira != null) o.kutu.style.order = n.sira;
  const ust = M.el('div', 'bk-ust', kart);
  if (n.no != null) M.el('span', 'bk-no', ust, String(n.no));
  if (n.baslik) M.el('span', 'bk-baslik', ust, n.baslik);
  if (!ust.childElementCount) ust.remove();
  const p = M.el('p', 'bk-t', kart), metin = M.el('span', 'bk-metin', p);
  alanCiz(metin, n.t || '', 'bilgi', n.id);
  o.notlar = M.el('div', 'bk-notlar', kart);
  o.ic = kart; o.metinEl = metin;
  o.parcaEl.set('metin', metin); o.parcaEl.set('kart', kart);
};

EK.cumleKur = function (n, o, oklu) {
  const ic = M.el('div', 'acilir-ic cumle-serit', o.kutu);
  const sar = M.el('div', 'cs-sar' + (oklu ? ' oklu' : ''), ic);
  const satir = M.el('div', 'cs-parcalar', sar);
  o.yuvalar = new Map();
  for (const p of n.parcalar || []) {
    const kap = M.el('span', 'cs-parca', satir); kap.dataset.id = p.id;
    const t = M.el('span', 'cs-t' + (p.bosluk ? ' bosluk' : ''), kap);
    const yazi = M.el('span', 'cs-yazi', t, p.bosluk ? '' : p.t);
    const alt = M.el('span', 'cs-alt', kap);
    o.parcaEl.set(p.id, t);
    o.yuvalar.set(p.id, { kap, t, yazi, alt, tanim: p });
  }
  o.sar = sar; o.satirEl = satir;
};

/* kart ve şerit için ek görsel durum */
EK.htmlCiz = function (o) {
  if (o.tip !== 'bilgi') return;
  const v = o.s.parla || 0;
  o.ic.style.boxShadow = v > 0.01 ? `0 0 0 ${M.y1(6 * v)}px ${M.rgba('cekirdek', 0.75 * v)}` : '';
};

/* ───────────────────────── veri kartı uçuşu ───────────────────────── */
/* goster / ciz: kaynaklı veri kartı ilk kez gelirken kaynağından uçar */
EK.veriGelisi = function (a, diger) {
  let kartlar = [], ucuslar = [], altEylem = null;
  const sure = a.sure ?? 1.1;
  return {
    sure,
    basla(aninda) {
      kartlar = a.ucuslar.map(u => ({ o: M.nesne(u.bilgi), kaynak: u.kaynak }));
      const ilkKez = kartlar.filter(k => !k.o.cizildi);
      if (!aninda) {
        ucuslar = ilkKez.map(k => { const e = M.ogeEl(k.kaynak)[0], hedef = k.o.metinEl || k.o.satirEl; return { k, hedef, ucus: M.ucusKur(e, hedef, e.textContent) }; });
        ucuslar.forEach(u => u.hedef.classList.add('bekliyor'));
      }
      for (const k of kartlar) { k.ilk = k.o.s.op; k.o.cizildi = true; }
      if (diger) { altEylem = diger; altEylem.basla(aninda); }
    },
    guncelle(p) {
      for (const k of kartlar) { k.o.s.op = M.ara(k.ilk, 1, M.yumusak(M.sinirla(p * 2.6))); M.htmlNesneCiz(k.o); }
      for (const u of ucuslar) {
        const q = M.sinirla((p - 0.25) / 0.6);
        u.ucus.guncelle(M.yumusak(q));
        if (p >= 0.85) { u.ucus.gizle(); u.hedef.classList.remove('bekliyor'); M.parlatHtml(u.hedef, M.nabiz((p - 0.85) / 0.15), 'gold'); }
      }
      if (altEylem) altEylem.guncelle(p);
    },
    bitir(aninda) {
      for (const u of ucuslar) { u.ucus.kaldir(); u.hedef.classList.remove('bekliyor'); M.parlatHtml(u.hedef, 0, 'gold'); }
      if (altEylem && altEylem.bitir) altEylem.bitir(aninda);
    }
  };
};

/* ───────────────────────── eylemler ───────────────────────── */
const yuvaAl = h => {
  const o = M.nesne(h && h.nesne), y = o.yuvalar && o.yuvalar.get(h.parca);
  if (!y) throw new Error(`cümle şeridinde parça yok: ${h && h.nesne}.${h && h.parca}`);
  return { o, y };
};

const EYLEMLER = EK.eylemler = {
  /* sözcüğü kök ve eklerine böler */
  ayir(a) {
    let parcalar = [];
    return {
      sure: a.sure ?? 1.1,
      basla() {
        const { y } = yuvaAl(a.hedef), metin = y.tanim.t || '';
        const birlesik = (a.bolum || []).join('');
        if (!birlesik || !metin.startsWith(birlesik) || /[\p{L}\p{N}]/u.test(metin.slice(birlesik.length))) throw new Error(`ayir: parçalar «${metin}» sözcüğünü vermiyor`);
        y.yazi.textContent = ''; y.t.classList.add('ayrik');
        parcalar = a.bolum.map((b, i) => {
          const e = M.el('span', 'cs-ek', y.yazi);
          M.el('span', 'cs-ek-t', e, b);
          const cizgi = M.el('span', 'cs-ek-cizgi', e); cizgi.style.background = M.renk(EK_RENK[i % EK_RENK.length]);
          const ad = M.el('span', 'cs-ek-ad', e, (a.adlar || [])[i] || ''); ad.style.color = M.renk(EK_RENK[i % EK_RENK.length]);
          return { e, cizgi, ad };
        });
        const kalan = metin.slice(birlesik.length);
        if (kalan) M.el('span', 'cs-ek-kalan', y.yazi, kalan);
      },
      guncelle(p) {
        parcalar.forEach((x, i) => {
          const q = M.yumusak(M.sinirla(p * 1.5 - (i / parcalar.length) * 0.5));
          x.e.style.margin = `0 ${M.y1(4 * q)}px`;
          x.cizgi.style.transform = `scaleX(${M.y1(q * 100) / 100})`;
          x.ad.style.opacity = String(q);
        });
      }
    };
  },
  /* parçanın altına görev ya da tür adı */
  etiketle(a) {
    let e;
    return {
      sure: a.sure ?? 0.5,
      basla() {
        const { y } = yuvaAl(a.hedef);
        y.alt.querySelectorAll('.cs-etiket').forEach(x => x.remove());
        e = M.el('span', 'cs-etiket' + (a.renk ? ' ' + a.renk : ''), y.alt, a.t);
      },
      guncelle(p) { const q = M.yumusak(p); e.style.opacity = String(q); e.style.transform = p >= 1 ? '' : `translateY(${M.y1(-8 * (1 - q))}px)`; }
    };
  },
  /* şıkkın metnini yuvaya taşıyıp uyup uymadığını gösterir */
  dene(a) {
    let hedef, im, kap, ucus = null, bosluk = false, y;
    return {
      sure: a.sure ?? (a.geri ? 1.9 : 1.3),
      basla(aninda) {
        ({ y } = yuvaAl(a.yuva));
        bosluk = !!y.tanim.bosluk;
        y.alt.querySelectorAll(bosluk ? '.cs-deneme, .cs-etiket.danger' : '.cs-deneme').forEach(x => x.remove());
        if (bosluk) { y.t.classList.remove('uyar', 'uymaz'); y.yazi.textContent = a.metin; kap = y.t; hedef = y.yazi; im = M.el('span', 'cs-im', y.t, a.uyar ? '✓' : '✗'); y.t.querySelectorAll('.cs-im').forEach(x => { if (x !== im) x.remove(); }); }
        else { kap = M.el('span', 'cs-deneme', y.alt); hedef = M.el('span', 'cs-deneme-t', kap, a.metin); im = M.el('span', 'cs-im', kap, a.uyar ? '✓' : '✗'); }
        hedef.classList.add('bekliyor'); im.style.opacity = '0';
        if (!aninda) { const k = M.ogeEl(a.kaynak)[0]; ucus = M.ucusKur(k, hedef, a.metin); }
      },
      guncelle(p) {
        const uc = a.geri ? 0.4 : 0.6;
        if (ucus) ucus.guncelle(M.yumusak(M.sinirla(p / uc)));
        if (p >= uc) {
          if (ucus) ucus.gizle();
          hedef.classList.remove('bekliyor');
          kap.classList.add(a.uyar ? 'uyar' : 'uymaz');
          const q = M.sinirla((p - uc) / 0.15);
          im.style.opacity = String(q); im.style.transform = q >= 1 ? '' : `scale(${M.y1((1 + 0.6 * M.nabiz(q)) * 100) / 100})`;
        }
        if (a.geri) { // sonda parça eski yerine döner
          const q = M.sinirla((p - 0.86) / 0.14);
          if (bosluk) { hedef.style.opacity = String(1 - q); im.style.opacity = String(Math.min(+im.style.opacity || 0, 1 - q)); }
          else kap.style.opacity = String(1 - q);
        }
      },
      bitir() {
        if (ucus) ucus.kaldir();
        if (!a.geri) return;
        if (bosluk) { y.yazi.textContent = ''; y.yazi.style.opacity = ''; im.remove(); kap.classList.remove('uyar', 'uymaz'); }
        else kap.remove();
      }
    };
  },
  /* iki parça (ya da kart) arasına eğri ok */
  ok(a) {
    let ok;
    return {
      sure: a.sure ?? 0.7,
      basla() {
        const D = M.D(), id = a.id || 'ok' + (++D.otoOk);
        const uc = h => { const e = M.ogeEl(h)[0]; if (!e) throw new Error('ok: uç bulunamadı'); return e; };
        const A = uc(a.a), B = uc(a.b);
        const strip = A.closest('.cs-sar');
        const tur = strip && strip === B.closest('.cs-sar') ? 'serit' : A.closest('.pano') && A.closest('.bilgi-kart') && B.closest('.bilgi-kart') ? 'pano' : 'serbest';
        const eski = D.oklar.get(id); if (eski && eski.g) { eski.g.remove(); if (eski.yazi) eski.yazi.remove(); }
        // model parçaları her karede yeniden çizilir: uç öğeleri her karede yeniden bulunur
        const taze = (h, e) => () => { if (e.isConnected) return e; try { e = M.ogeEl(h)[0]; } catch (x) { /* parça şu an çizili değil */ } return e; };
        ok = { id, tur, al: [taze(a.a, A), taze(a.b, B)], t: a.t || '', renk: a.renk || 'accent', p: 0, op: 1, g: null, yazi: null };
        D.oklar.set(id, ok);
      },
      guncelle(p) { ok.p = p; }
    };
  },
  yer_degistir(a) {
    let A, B, d = null;
    return {
      sure: a.sure ?? 1.1,
      basla() {
        A = yuvaAl(a.a); B = yuvaAl(a.b);
        if (A.o !== B.o || A.y === B.y) throw new Error('yer_degistir: aynı şeritte iki ayrı parça gerekli');
        const r = A.y.kap.getBoundingClientRect(), s = B.y.kap.getBoundingClientRect();
        d = { a: [s.right - r.width - r.left, s.top - r.top], b: [r.left - s.left, r.top - s.top] };
        if (s.left < r.left) d = { a: [s.left - r.left, s.top - r.top], b: [r.right - s.width - s.left, r.top - s.top] };
      },
      guncelle(p) {
        const q = M.yumusak(p), yay = 20 * Math.sin(Math.PI * q);
        A.y.kap.style.transform = `translate(${M.y1(d.a[0] * q)}px, ${M.y1(d.a[1] * q - yay)}px)`;
        B.y.kap.style.transform = `translate(${M.y1(d.b[0] * q)}px, ${M.y1(d.b[1] * q + yay)}px)`;
      },
      bitir() {
        const x = A.y.kap, y = B.y.kap, ana = x.parentNode, isaret = document.createComment('');
        x.style.transform = ''; y.style.transform = '';
        ana.insertBefore(isaret, x); ana.insertBefore(x, y); ana.insertBefore(y, isaret); isaret.remove();
      }
    };
  },
  /* tahtada çarpanın ayraç içindeki terimlere dağılması */
  dagit(a) {
    let ok;
    return {
      sure: a.sure ?? 1.1,
      basla() {
        const D = M.D(), s = M.satir(a.satir);
        const al = k => { const e = s.harita.get(k); if (!e) throw new Error(`dagit: satır parçası yok: ${a.satir}.${k}`); return e; };
        s.el.classList.add('dagitli');
        ok = { id: a.id || `dagit-${a.satir}`, tur: 'dagit', satir: s.el, A: al(a.carpan), uclar: SA.dizi(a.terimler).map(al), p: 0, op: 1, g: null };
        D.oklar.set(ok.id, ok);
      },
      guncelle(p) { ok.p = p; }
    };
  }
};

/* kesir şeridi, terazi, kartlar… : mantıksal durum modeller.js'de, geçiş çizimi MODEL.ciz'de */
for (const yap of SA.MODEL_EYLEMLERI) {
  EYLEMLER[yap] = function (a) {
    if (a._gorsel) return SA.GORSEL.eylemler.nokta(a); // paket görselinde sayı doğrusu / koordinat noktası
    let isler = [];
    return {
      sure: a.sure ?? SA.MODEL_SURESI[yap],
      basla() {
        const al = id => { const o = M.D().nesneler.get(id); return o && o.model ? { n: o.n, durum: o.s.model } : null; };
        isler = SA.modelUygula(a, al).map(x => ({ o: M.nesne(x.id), x }));
        for (const { o, x } of isler) o.s.gecis = { a: x.a, once: x.once, sonra: x.sonra, rol: x.rol, es: x.es ? M.nesne(x.es) : null, p: 0 };
      },
      guncelle(p) { for (const { o } of isler) if (o.s.gecis) o.s.gecis.p = p; },
      bitir() { for (const { o, x } of isler) { o.s.model = x.sonra; o.s.gecis = null; } }
    };
  };
}

/* ───────────────────────── her karede: oklar ───────────────────────── */
const yolYaz = (g, d, p, uc) => {
  M.cizdir(g.firstChild, M.kalemHizi(p));
  g.firstChild.setAttribute('d', d);
  g.lastChild.setAttribute('d', uc);
  g.lastChild.style.visibility = p > 0.92 ? '' : 'hidden';
};
const okUcu = (x, y, dx, dy, b = 8) => {
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  return `M${M.y1(x - ux * b - uy * b * 0.7)} ${M.y1(y - uy * b + ux * b * 0.7)}L${M.y1(x)} ${M.y1(y)}L${M.y1(x - ux * b + uy * b * 0.7)} ${M.y1(y - uy * b - ux * b * 0.7)}`;
};
function okGrubu(ok, kap, sinif) {
  if (ok.g && ok.g.isConnected) return ok.g;
  let svg = kap.querySelector(':scope > svg.ok-katmani');
  if (!svg) svg = M.sv('svg', { class: 'ok-katmani' }, kap);
  ok.g = M.sv('g', { class: 'ok ' + sinif }, svg);
  M.sv('path', { stroke: M.renk(ok.renk || 'accent') }, ok.g);
  M.sv('path', { stroke: M.renk(ok.renk || 'accent') }, ok.g);
  return ok.g;
}
EK.okCiz = function () {
  const D = M.D();
  if (!D || !D.oklar) return;
  for (const ok of D.oklar.values()) {
    if (ok.tur === 'dagit') {
      const satir = ok.satir; if (!satir.isConnected) continue;
      const K = satir.getBoundingClientRect();
      if (!ok.g || !ok.g.isConnected) {
        let svg = satir.querySelector(':scope > svg.ok-katmani'); if (!svg) svg = M.sv('svg', { class: 'ok-katmani' }, satir);
        ok.g = M.sv('g', { class: 'ok dagit' }, svg);
        ok.yollar = ok.uclar.map(() => ({ y: M.sv('path', {}, ok.g), u: M.sv('path', {}, ok.g) }));
      }
      const a = ok.A.getBoundingClientRect(), x0 = a.left + a.width / 2 - K.left, y0 = a.top - K.top + 2;
      ok.uclar.forEach((e, i) => {
        const b = e.getBoundingClientRect(), x1 = b.left + b.width / 2 - K.left, y1 = b.top - K.top + 1, tepe = Math.min(y0, y1) - 14 - i * 6;
        const q = M.sinirla(ok.p * ok.uclar.length - i);
        const { y, u } = ok.yollar[i];
        y.setAttribute('d', `M${M.y1(x0)} ${M.y1(y0)}Q${M.y1((x0 + x1) / 2)} ${M.y1(tepe - 8)} ${M.y1(x1)} ${M.y1(y1)}`);
        M.cizdir(y, M.kalemHizi(q)); u.setAttribute('d', okUcu(x1, y1, (x1 - x0) / 2, y1 - tepe + 8, 6)); u.style.visibility = q > 0.92 ? '' : 'hidden';
      });
      ok.g.style.opacity = ok.op;
      continue;
    }
    const A = ok.al[0](), B = ok.al[1]();
    const kap = ok.tur === 'serit' ? A.closest('.cs-sar') : ok.tur === 'pano' ? D.pano : M.$('#ucusKatmani');
    if (!kap || !A.isConnected) continue;
    const g = okGrubu(ok, kap, ok.tur);
    const K = kap.getBoundingClientRect(), a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
    const kaydir = ok.tur === 'pano' ? kap.scrollTop : 0;
    let d, uc, orta;
    const gorunur = a.width > 1 && b.width > 1;
    if (ok.tur === 'serit') {
      const x0 = a.left + a.width / 2 - K.left, y0 = a.top - K.top - 2, x1 = b.left + b.width / 2 - K.left, y1 = b.top - K.top - 4;
      const tepe = Math.min(y0, y1) - 24;
      d = `M${M.y1(x0)} ${M.y1(y0)}C${M.y1(x0)} ${M.y1(tepe)} ${M.y1(x1)} ${M.y1(tepe)} ${M.y1(x1)} ${M.y1(y1)}`;
      uc = okUcu(x1, y1, 0, 1, 6); orta = [(x0 + x1) / 2, tepe - 2];
    } else if (ok.tur === 'pano') { // kartların solundaki boşlukta
      const x0 = a.left - K.left - 1, y0 = a.top + a.height / 2 - K.top + kaydir, x1 = b.left - K.left - 2, y1 = b.top + b.height / 2 - K.top + kaydir;
      const c = Math.min(x0, x1) - Math.min(30, 12 + Math.abs(y1 - y0) * 0.18);
      d = `M${M.y1(x0)} ${M.y1(y0)}C${M.y1(c)} ${M.y1(y0)} ${M.y1(c)} ${M.y1(y1)} ${M.y1(x1)} ${M.y1(y1)}`;
      uc = okUcu(x1, y1, x1 - c, 0, 7); orta = [c + 6, (y0 + y1) / 2];
    } else {
      const sagda = b.left + b.width / 2 >= a.left + a.width / 2;
      const x0 = (sagda ? a.right : a.left), y0 = a.top + a.height / 2, x1 = (sagda ? b.left - 3 : b.right + 3), y1 = b.top + b.height / 2;
      const dx = Math.max(30, Math.abs(x1 - x0) * 0.45) * (sagda ? 1 : -1);
      d = `M${M.y1(x0 - K.left)} ${M.y1(y0 - K.top)}C${M.y1(x0 + dx - K.left)} ${M.y1(y0 - K.top)} ${M.y1(x1 - dx - K.left)} ${M.y1(y1 - K.top)} ${M.y1(x1 - K.left)} ${M.y1(y1 - K.top)}`;
      uc = okUcu(x1 - K.left, y1 - K.top, dx, 0, 8); orta = [(x0 + x1) / 2 - K.left, (y0 + y1) / 2 - K.top];
    }
    yolYaz(g, d, ok.p, uc);
    g.style.opacity = gorunur ? ok.op : 0;
    if (ok.t) {
      if (!ok.yazi || !ok.yazi.isConnected) ok.yazi = M.el('span', 'ok-yazi', kap, ok.t);
      ok.yazi.style.transform = `translate(${M.y1(orta[0])}px, ${M.y1(orta[1])}px) translate(-50%, -50%)`;
      ok.yazi.style.opacity = String(gorunur ? ok.op * M.sinirla((ok.p - 0.6) / 0.4) : 0);
    }
  }
};
})();
