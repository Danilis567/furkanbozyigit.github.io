/* Küçük arayüz yardımcısı
   Caravania sahneleri ve Ragamaya ekranı gibi durumu değişen parçalar bununla çizilir.
   oge("div", { style, onClick }, çocuklar) bir öğe tarif eder; bir bileşen (fonksiyon) durumu
   değişince yalnızca değişen yerleri sayfaya işler. Dışarıdan bir kütüphane kullanılmaz. */

(function () {
  "use strict";

  const SVG = "http://www.w3.org/2000/svg";
  const BIRIMSIZ = new Set(["opacity", "zIndex", "flex", "flexGrow", "flexShrink", "fontWeight", "lineHeight", "order", "zoom", "scale", "aspectRatio", "gridArea"]);
  const OZELLIK = {
    className: "class",
    tabIndex: "tabindex",
    strokeWidth: "stroke-width",
    strokeLinecap: "stroke-linecap",
    strokeLinejoin: "stroke-linejoin",
    shapeRendering: "shape-rendering",
    playsInline: "playsinline",
  };

  // Birden çok öğeyi sarmalayıcı olmadan yan yana koyar
  const Parca = () => null;
  // Çocuklarını sayfanın başka bir yerine (ör. body) çizer
  const Tasiyici = () => null;

  const duzle = (liste, sonuc = []) => {
    for (const c of liste) {
      if (Array.isArray(c)) duzle(c, sonuc);
      else if (c === null || c === undefined || c === false || c === true) continue;
      else sonuc.push(typeof c === "object" ? c : { tur: "#yazi", yazi: String(c), oz: {}, cocuklar: [] });
    }
    return sonuc;
  };

  function oge(tur, oz, ...cocuklar) {
    return { tur, oz: oz || {}, anahtar: oz ? oz.key : undefined, cocuklar: duzle(cocuklar) };
  }
  const createPortal = (cocuk, yer) => oge(Tasiyici, { yer }, cocuk);

  /* ---------- Özellikler ve stiller ---------- */

  function stilYaz(el, ad, deger) {
    if (deger === undefined || deger === null || deger === false) deger = "";
    else if (typeof deger === "number" && deger !== 0 && !ad.startsWith("--") && !BIRIMSIZ.has(ad)) deger += "px";
    if (ad.startsWith("--")) el.style.setProperty(ad, deger);
    else el.style[ad] = deger;
  }

  function ozellikYaz(el, ad, yeni, eski) {
    if (ad === "key" || ad === "ref" || ad === "children" || yeni === eski) return;
    if (ad === "style") {
      const y = yeni || {};
      const e = eski || {};
      for (const k in e) if (!(k in y)) stilYaz(el, k, "");
      for (const k in y) if (y[k] !== e[k]) stilYaz(el, k, y[k]);
      return;
    }
    if (/^on[A-Z]/.test(ad)) {
      const olay = ad.slice(2).toLowerCase();
      const d = (el.__olaylar = el.__olaylar || {});
      if (!d[olay]) {
        el.addEventListener(olay, (e) => d[olay].islev && d[olay].islev(e));
        d[olay] = {};
      }
      d[olay].islev = yeni;
      return;
    }
    const isim = OZELLIK[ad] || ad;
    if (/^(aria|data)-/.test(ad)) {
      if (yeni === undefined || yeni === null) el.removeAttribute(isim);
      else el.setAttribute(isim, String(yeni));
    } else if (yeni === undefined || yeni === null || yeni === false) el.removeAttribute(isim);
    else el.setAttribute(isim, yeni === true ? "" : yeni);
  }

  const refYaz = (ref, deger) => {
    if (typeof ref === "function") ref(deger);
    else if (ref) ref.current = deger;
  };

  /* ---------- Çizim ---------- */

  const dugumler = (o) => (o.el ? [o.el] : o.v.tur === Tasiyici ? [] : o.cocuklar.flatMap(dugumler));

  function kur(v, svg) {
    const o = { v, el: null, cocuklar: [], svg };
    if (v.tur === "#yazi") {
      o.el = document.createTextNode(v.yazi);
    } else if (v.tur === Parca) {
      o.cocuklar = v.cocuklar.map((c) => kur(c, svg));
    } else if (v.tur === Tasiyici) {
      o.cocuklar = v.cocuklar.map((c) => kur(c, false));
      o.cocuklar.flatMap(dugumler).forEach((n) => v.oz.yer.appendChild(n));
    } else if (typeof v.tur === "function") {
      o.kancalar = [];
      o.cocuklar = bilesenCiz(o).map((c) => kur(c, svg));
      etkileriPlanla(o);
    } else {
      o.svg = svg || v.tur === "svg";
      o.el = o.svg ? document.createElementNS(SVG, v.tur) : document.createElement(v.tur);
      for (const ad in v.oz) ozellikYaz(o.el, ad, v.oz[ad]);
      o.cocuklar = v.cocuklar.map((c) => kur(c, o.svg));
      o.cocuklar.flatMap(dugumler).forEach((n) => o.el.appendChild(n));
      refYaz(v.oz.ref, o.el);
    }
    return o;
  }

  function sok(o) {
    if (o.kancalar) {
      o.sokuldu = true;
      for (const k of o.kancalar) if (k && k.temizle) k.temizle();
    }
    o.cocuklar.forEach(sok);
    if (o.v.tur === Tasiyici) o.cocuklar.flatMap(dugumler).forEach((n) => n.remove());
    if (o.v.oz.ref) refYaz(o.v.oz.ref, null);
  }

  const ayni = (a, b) => a.tur === b.tur && a.anahtar === b.anahtar;

  // Çocukları eskileriyle eşler: aynı tür ve anahtardakiler yerinde güncellenir
  // serbest: başka bir yere (ör. body) taşınan çocuklar; yerleri zaten doğruysa öğeye dokunulmaz (taşınan öğenin animasyonu baştan oynardı)
  function cocuklariGuncelle(o, yeniler, ebeveyn, sonraki, serbest) {
    const eskiler = o.cocuklar.slice();
    const silinecek = new Set(eskiler);
    o.cocuklar = yeniler.map((v, i) => {
      let e = v.anahtar === undefined ? eskiler[i] : eskiler.find((x) => silinecek.has(x) && ayni(x.v, v));
      if (!e || !silinecek.has(e) || !ayni(e.v, v)) return kur(v, o.svg);
      silinecek.delete(e);
      guncelle(e, v, ebeveyn);
      return e;
    });
    for (const e of silinecek) {
      const d = dugumler(e);
      sok(e);
      d.forEach((n) => n.remove());
    }
    // Sıraya koy
    let imlec = sonraki;
    const hepsi = o.cocuklar.flatMap(dugumler);
    for (let i = hepsi.length - 1; i >= 0; i--) {
      if (hepsi[i].parentNode !== ebeveyn || (!serbest && hepsi[i].nextSibling !== imlec)) ebeveyn.insertBefore(hepsi[i], imlec);
      imlec = hepsi[i];
    }
  }

  function guncelle(o, v, ebeveyn) {
    const eski = o.v;
    o.v = v;
    if (v.tur === "#yazi") {
      if (v.yazi !== eski.yazi) o.el.nodeValue = v.yazi;
    } else if (v.tur === Tasiyici) {
      cocuklariGuncelle(o, v.cocuklar, v.oz.yer, null, true);
    } else if (o.el) {
      for (const ad in eski.oz) if (!(ad in v.oz)) ozellikYaz(o.el, ad, undefined, eski.oz[ad]);
      for (const ad in v.oz) ozellikYaz(o.el, ad, v.oz[ad], eski.oz[ad]);
      cocuklariGuncelle(o, v.cocuklar, o.el, null);
      if (v.oz.ref !== eski.oz.ref) refYaz(v.oz.ref, o.el);
    } else {
      const d = dugumler(o);
      const sonraki = d.length ? d[d.length - 1].nextSibling : null;
      if (v.tur === Parca) cocuklariGuncelle(o, v.cocuklar, ebeveyn, sonraki);
      else {
        cocuklariGuncelle(o, bilesenCiz(o), ebeveyn, sonraki);
        etkileriPlanla(o);
      }
    }
  }

  /* ---------- Durum ve etkiler ---------- */

  let su = null; // şu an çizilen bileşen
  let sira = 0;
  let etkiler = [];
  const bekleyen = new Set();

  function bilesenCiz(o) {
    const onceki = [su, sira];
    su = o;
    sira = 0;
    const sonuc = duzle([o.v.tur({ ...o.v.oz, children: o.v.cocuklar })]);
    [su, sira] = onceki;
    return sonuc;
  }

  function etkileriPlanla(o) {
    for (const k of o.kancalar) if (k && k.calisacak) etkiler.push([o, k]);
  }

  function etkileriCalistir() {
    const l = etkiler;
    etkiler = [];
    for (const [o, k] of l) {
      if (o.sokuldu || !k.calisacak) continue;
      k.calisacak = false;
      if (k.temizle) k.temizle();
      k.temizle = k.islev() || null;
    }
  }

  function yenidenCiz(o) {
    if (!bekleyen.size)
      queueMicrotask(() => {
        const l = [...bekleyen];
        bekleyen.clear();
        for (const b of l) {
          if (b.sokuldu) continue;
          const d = dugumler(b);
          if (d.length) guncelle(b, b.v, d[0].parentNode);
        }
        etkileriCalistir();
      });
    bekleyen.add(o);
  }

  function useState(ilk) {
    const o = su;
    const i = sira++;
    if (!o.kancalar[i]) {
      const k = { deger: typeof ilk === "function" ? ilk() : ilk };
      k.ayarla = (y) => {
        const yeni = typeof y === "function" ? y(k.deger) : y;
        if (Object.is(yeni, k.deger)) return;
        k.deger = yeni;
        if (!o.sokuldu) yenidenCiz(o);
      };
      o.kancalar[i] = k;
    }
    return [o.kancalar[i].deger, o.kancalar[i].ayarla];
  }

  function useRef(ilk) {
    const i = sira++;
    return su.kancalar[i] || (su.kancalar[i] = { current: ilk });
  }

  function useEffect(islev, bagli) {
    const i = sira++;
    const k = su.kancalar[i] || (su.kancalar[i] = {});
    if (!k.bagli || !bagli || bagli.some((b, n) => !Object.is(b, k.bagli[n]))) {
      k.islev = islev;
      k.calisacak = true;
    }
    k.bagli = bagli;
  }

  // Bir bileşeni sayfadaki kutunun içine yerleştirir
  function yerlestir(v, kutu) {
    const o = kur(v, false);
    dugumler(o).forEach((n) => kutu.appendChild(n));
    etkileriCalistir();
    return o;
  }

  window.Arayuz = { oge, Parca, createPortal, useState, useRef, useEffect, yerlestir };
})();
