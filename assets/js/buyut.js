/* Telefonda tam ekran görsel: dokunulan resim bulunduğu yerden büyür. İki parmakla yakınlaşır, çift dokunuşla
   yakınlaşıp uzaklaşır, tek parmakla gezilir, aşağı ya da yukarı çekince kapanır. Kullanım: FTB.tamEkran(img)
   FTB.ikiParmak(kutu, img): sayfadaki resim, üstünde iki parmak açılınca aynı hareketle tam ekrana geçer
   Açılınca ve kapanmaya başlayınca kaynak resimde "onizleme" olayı doğar: detail = { perde, sahne } ya da null */

(function () {
  "use strict";

  const FTB = window.FTB;
  const telefon = matchMedia("(max-width: 809px)");
  const EN_COK = 5; // en fazla yakınlaşma
  const SURE = FTB.azHareket ? 1 : 460;
  const EGRI = "cubic-bezier(0.22, 1, 0.36, 1)";
  const acik = new Set(); // şu an tam ekranda olan resimler
  // Üst üste açılan pencerelerden Escape yalnızca en üsttekini kapatır
  FTB.enUstte = (perde) => [...document.querySelectorAll(".tam-ekran, .yigin")].pop() === perde;

  FTB.telefon = telefon;
  // parmakla: resim olduğu yerde ve boyda başlar, hareketi ikiParmak sürdürür (geri verilen nesneyle)
  FTB.tamEkran = function (kaynak, parmakla) {
    if (acik.has(kaynak) || !kaynak.naturalWidth) return;
    acik.add(kaynak);
    const perde = document.createElement("div");
    perde.className = "tam-ekran";
    perde.dataset.cubuk = "#0b0e10";
    perde.setAttribute("role", "dialog");
    perde.setAttribute("aria-modal", "true");
    perde.setAttribute("aria-label", kaynak.alt);
    const zemin = document.createElement("div");
    zemin.className = "tam-ekran__zemin";
    const resim = document.createElement("div"); // resimle birlikte üstündeki renk vurgusunu da taşır
    resim.className = "tam-ekran__sahne";
    const img = document.createElement("img");
    img.src = kaynak.currentSrc || kaynak.src;
    img.alt = kaynak.alt;
    img.draggable = false;
    resim.appendChild(img);
    const kapatma = document.createElement("button");
    kapatma.type = "button";
    kapatma.className = "kapat-dugmesi";
    kapatma.setAttribute("aria-label", "Kapat");
    kapatma.innerHTML = FTB.CARPI;
    perde.append(zemin, resim, kapatma);

    let W, H, w, h; // ekran ve resmin sığdırılmış boyutu
    let x = 0,
      y = 0,
      s = 1;
    const donusum = () => `translate(${x}px, ${y}px) scale(${s})`;
    const ciz = (gecis) => {
      resim.style.transition = gecis ? `transform 0.32s ${EGRI}` : "none";
      resim.style.transform = donusum();
    };
    const olc = () => {
      W = innerWidth;
      H = innerHeight;
      const k = Math.min(W / kaynak.naturalWidth, H / kaynak.naturalHeight);
      w = kaynak.naturalWidth * k;
      h = kaynak.naturalHeight * k;
      Object.assign(resim.style, { left: (W - w) / 2 + "px", top: (H - h) / 2 + "px", width: w + "px", height: h + "px" });
    };
    // Resim ekranın dışına kaçmasın
    const sinirla = () => {
      const ex = Math.max(0, (w * s - W) / 2),
        ey = Math.max(0, (h * s - H) / 2);
      x = Math.max(-ex, Math.min(ex, x));
      y = Math.max(-ey, Math.min(ey, y));
    };
    // (px, py) ekran ortasına göre; o nokta parmağın altında kalır
    const yakinlas = (yeni, px, py) => {
      x = px - ((px - x) * yeni) / s;
      y = py - ((py - y) * yeni) / s;
      s = yeni;
    };
    // Sayfadaki resmin şu anki yeri ve boyu, ekran ortasına göre
    const kaynakYeri = () => {
      const r = kaynak.getBoundingClientRect();
      const k = Math.max(r.width / kaynak.naturalWidth, r.height / kaynak.naturalHeight);
      const gw = kaynak.naturalWidth * k,
        gh = kaynak.naturalHeight * k;
      const [ox, oy] = getComputedStyle(kaynak).objectPosition.split(" ").map((n) => parseFloat(n) / 100);
      const sol = (gw - r.width) * ox,
        ust = (gh - r.height) * oy;
      return { r, gw, gh, sol, ust, x: r.left - sol + gw / 2 - W / 2, y: r.top - ust + gh / 2 - H / 2, s: gw / w };
    };
    // Aynısı, kırpılmış haliyle (açılış ve kapanış hareketi için)
    const kaynakHali = () => {
      const { r, gw, gh, sol, ust, ...yeri } = kaynakYeri();
      const yuzde = (n, t) => Math.max(0, (n / t) * 100) + "%";
      return {
        transform: `translate(${yeri.x}px, ${yeri.y}px) scale(${yeri.s})`,
        clipPath: `inset(${yuzde(ust, gh)} ${yuzde(gw - r.width - sol, gw)} ${yuzde(gh - r.height - ust, gh)} ${yuzde(sol, gw)})`,
      };
    };

    olc();
    document.body.appendChild(perde);
    FTB.cubuk();
    const eskiTasma = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    if (parmakla) {
      const kirpik = kaynakHali().clipPath;
      ({ x, y, s } = kaynakYeri());
      ciz(false);
      resim.animate([{ clipPath: kirpik }, { clipPath: "inset(0% 0% 0% 0%)" }], { duration: SURE * 0.6, easing: EGRI });
    } else resim.animate([kaynakHali(), { transform: donusum(), clipPath: "inset(0% 0% 0% 0%)" }], { duration: SURE, easing: EGRI });
    zemin.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SURE * 0.7 });
    kapatma.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SURE });
    kaynak.style.visibility = "hidden";
    perde.tabIndex = -1;
    perde.focus({ preventScroll: true });
    kaynak.dispatchEvent(new CustomEvent("onizleme", { detail: { perde, sahne: resim } }));

    let kapaniyor = false;
    let cizRaf = 0;
    let boyutRaf = 0;
    let zeminOpak = null;
    const cizErtele = () => {
      if (cizRaf) return;
      cizRaf = requestAnimationFrame(() => {
        cizRaf = 0;
        if (kapaniyor) return;
        ciz(false);
        if (zeminOpak !== null) {
          zemin.style.opacity = zeminOpak;
          zeminOpak = null;
        }
      });
    };
    const kapat = () => {
      if (kapaniyor) return;
      kapaniyor = true;
      cancelAnimationFrame(cizRaf);
      cancelAnimationFrame(boyutRaf);
      cizRaf = 0;
      boyutRaf = 0;
      geriBirak();
      kaynak.dispatchEvent(new CustomEvent("onizleme", { detail: null }));
      const secenek = { duration: SURE * 0.85, easing: EGRI, fill: "forwards" };
      zemin.animate([{ opacity: getComputedStyle(zemin).opacity }, { opacity: 0 }], secenek);
      kapatma.style.visibility = "hidden";
      resim.animate([{ transform: donusum(), clipPath: "inset(0% 0% 0% 0%)" }, kaynakHali()], secenek).onfinish = () => {
        kaynak.style.visibility = "";
        document.documentElement.style.overflow = eskiTasma;
        removeEventListener("keydown", tus);
        removeEventListener("resize", boyut);
        perde.remove();
        FTB.cubuk();
        acik.delete(kaynak);
      };
    };
    const geriBirak = FTB.geriKapat(kapat);
    const tus = (e) => {
      if (e.key === "Escape" && FTB.enUstte(perde)) kapat();
    };
    const boyut = () => {
      if (kapaniyor || boyutRaf) return;
      boyutRaf = requestAnimationFrame(() => {
        boyutRaf = 0;
        if (kapaniyor) return;
        olc();
        sinirla();
        ciz(false);
      });
    };
    addEventListener("keydown", tus);
    addEventListener("resize", boyut, { passive: true });
    kapatma.addEventListener("click", kapat);

    /* Parmaklar */
    // İki parmağın ortası ve arası değişince resim onlarla birlikte kayar ve büyür
    const kistir = (once, yeni) => {
      x += yeni.orta.x - once.orta.x;
      y += yeni.orta.y - once.orta.y;
      yakinlas(Math.max(0.7, Math.min(EN_COK, (s * yeni.ara) / once.ara)), yeni.orta.x, yeni.orta.y);
      cizErtele();
    };
    const yerlesSon = () => {
      cancelAnimationFrame(cizRaf);
      cizRaf = 0;
      zeminOpak = null;
      if (s < 1.01) s = 1;
      sinirla();
      ciz(true);
    };
    const parmaklar = new Map();
    const yer = (e) => ({ x: e.clientX - W / 2, y: e.clientY - H / 2 });
    let bas = null, // tek parmak: { x, y, zaman, gezdi }
      ara = 0, // iki parmak arası
      orta = null,
      sonDokunus = null;
    const ikili = () => {
      const [a, b] = [...parmaklar.values()];
      return { ara: Math.hypot(a.x - b.x, a.y - b.y) || 1, orta: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    };
    perde.addEventListener("pointerdown", (e) => {
      if (kapaniyor || e.target.closest("button, .palet")) return;
      perde.setPointerCapture(e.pointerId);
      parmaklar.set(e.pointerId, yer(e));
      if (parmaklar.size === 1) bas = { ...yer(e), zaman: performance.now(), gezdi: false };
      else if (parmaklar.size === 2) {
        ({ ara, orta } = ikili());
        if (bas) bas.gezdi = true;
      }
    });
    perde.addEventListener("pointermove", (e) => {
      const once = parmaklar.get(e.pointerId);
      if (!once || kapaniyor) return;
      const simdi = yer(e);
      parmaklar.set(e.pointerId, simdi);
      if (parmaklar.size === 2) {
        const yeni = ikili();
        kistir({ ara, orta }, yeni);
        ({ ara, orta } = yeni);
      } else if (parmaklar.size === 1) {
        if (!bas.gezdi && Math.hypot(simdi.x - bas.x, simdi.y - bas.y) < 8) return;
        bas.gezdi = true;
        if (s > 1.01) {
          x += simdi.x - once.x;
          y += simdi.y - once.y;
          sinirla();
        } else {
          y += simdi.y - once.y;
          zeminOpak = String(Math.max(0.25, 1 - Math.abs(y) / 420));
        }
        cizErtele();
      }
    });
    const birak = (e) => {
      if (!parmaklar.delete(e.pointerId) || kapaniyor || parmaklar.size) return;
      cancelAnimationFrame(cizRaf);
      cizRaf = 0;
      zeminOpak = null;
      if (s <= 1.01 && Math.abs(y) > 110 && e.type === "pointerup") return kapat();
      zemin.style.opacity = "";
      if (s < 1.01) s = 1;
      const p = yer(e);
      if (bas && !bas.gezdi && e.type === "pointerup" && performance.now() - bas.zaman < 350) {
        const cift = sonDokunus && performance.now() - sonDokunus.zaman < 320 && Math.hypot(p.x - sonDokunus.x, p.y - sonDokunus.y) < 40;
        sonDokunus = cift ? null : { ...p, zaman: performance.now() };
        if (cift) yakinlas(s > 1 ? 1 : Math.min(EN_COK, Math.max(2.2, H / h)), p.x, p.y);
        else if (s === 1 && (Math.abs(p.y) > h / 2 || Math.abs(p.x) > w / 2)) return kapat(); // resmin dışına dokunuldu
      }
      sinirla();
      ciz(true);
    };
    perde.addEventListener("pointerup", birak);
    perde.addEventListener("pointercancel", birak);
    return { kistir, bitir: yerlesSon };
  };

  // olur: verilirse, yalnızca o doğruyken çalışır
  FTB.ikiParmak = function (kutu, img, olur) {
    let pencere = null,
      son = null;
    const olcu = (t) => ({
      ara: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1,
      orta: { x: (t[0].clientX + t[1].clientX - innerWidth) / 2, y: (t[0].clientY + t[1].clientY - innerHeight) / 2 },
    });
    // Parmaklar kalkana kadar olaylar, üstü pencereyle örtülse de basıldıkları kutuya gelir
    kutu.addEventListener(
      "touchstart",
      (e) => {
        if (!telefon.matches || e.touches.length !== 2 || (olur ? !olur() : e.target.closest("button"))) return;
        if (e.cancelable) e.preventDefault();
        son = olcu(e.touches);
        pencere = pencere || FTB.tamEkran(img, true);
      },
      { passive: false }
    );
    kutu.addEventListener(
      "touchmove",
      (e) => {
        if (!pencere) return;
        if (e.cancelable) e.preventDefault();
        if (e.touches.length < 2) return;
        const yeni = olcu(e.touches);
        pencere.kistir(son, yeni);
        son = yeni;
      },
      { passive: false }
    );
    const birak = (e) => {
      if (!pencere || e.touches.length) return;
      pencere.bitir();
      pencere = null;
    };
    kutu.addEventListener("touchend", birak, { passive: true });
    kutu.addEventListener("touchcancel", birak, { passive: true });
    kutu.addEventListener("gesturestart", (e) => telefon.matches && e.preventDefault()); // Safari sayfayı büyütmesin
  };

  FTB.CARPI =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
})();
