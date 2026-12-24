/* Telefonda tam ekran görsel: dokunulan resim bulunduğu yerden büyür. İki parmakla yakınlaşır, çift dokunuşla
   yakınlaşıp uzaklaşır, tek parmakla gezilir, aşağı ya da yukarı çekince kapanır. Kullanım: FTB.tamEkran(img) */

(function () {
  "use strict";

  const FTB = window.FTB;
  const telefon = matchMedia("(max-width: 809px)");
  const EN_COK = 5; // en fazla yakınlaşma
  const SURE = FTB.azHareket ? 1 : 460;
  const EGRI = "cubic-bezier(0.22, 1, 0.36, 1)";
  let acik = false;

  FTB.telefon = telefon;
  FTB.tamEkran = function (kaynak) {
    if (acik || !kaynak.naturalWidth) return;
    acik = true;
    const perde = document.createElement("div");
    perde.className = "tam-ekran";
    perde.setAttribute("role", "dialog");
    perde.setAttribute("aria-modal", "true");
    perde.setAttribute("aria-label", kaynak.alt);
    const zemin = document.createElement("div");
    zemin.className = "tam-ekran__zemin";
    const resim = document.createElement("img");
    resim.src = kaynak.currentSrc || kaynak.src;
    resim.alt = kaynak.alt;
    resim.draggable = false;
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
    // Sayfadaki resmin şu anki yeri ve kırpılmış hali
    const kaynakHali = () => {
      const r = kaynak.getBoundingClientRect();
      const k = Math.max(r.width / kaynak.naturalWidth, r.height / kaynak.naturalHeight);
      const gw = kaynak.naturalWidth * k,
        gh = kaynak.naturalHeight * k;
      const [ox, oy] = getComputedStyle(kaynak).objectPosition.split(" ").map((n) => parseFloat(n) / 100);
      const sol = (gw - r.width) * ox,
        ust = (gh - r.height) * oy;
      const yuzde = (n, t) => Math.max(0, (n / t) * 100) + "%";
      return {
        transform: `translate(${r.left - sol + gw / 2 - W / 2}px, ${r.top - ust + gh / 2 - H / 2}px) scale(${gw / w})`,
        clipPath: `inset(${yuzde(ust, gh)} ${yuzde(gw - r.width - sol, gw)} ${yuzde(gh - r.height - ust, gh)} ${yuzde(sol, gw)})`,
      };
    };

    olc();
    document.body.appendChild(perde);
    const eskiTasma = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    resim.animate([kaynakHali(), { transform: donusum(), clipPath: "inset(0% 0% 0% 0%)" }], { duration: SURE, easing: EGRI });
    zemin.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SURE * 0.7 });
    kapatma.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SURE });
    kaynak.style.visibility = "hidden";
    kapatma.focus({ preventScroll: true });

    let kapaniyor = false;
    const kapat = () => {
      if (kapaniyor) return;
      kapaniyor = true;
      const secenek = { duration: SURE * 0.85, easing: EGRI, fill: "forwards" };
      zemin.animate([{ opacity: getComputedStyle(zemin).opacity }, { opacity: 0 }], secenek);
      kapatma.style.visibility = "hidden";
      resim.animate([{ transform: donusum(), clipPath: "inset(0% 0% 0% 0%)" }, kaynakHali()], secenek).onfinish = () => {
        kaynak.style.visibility = "";
        document.documentElement.style.overflow = eskiTasma;
        removeEventListener("keydown", tus);
        removeEventListener("resize", boyut);
        perde.remove();
        acik = false;
      };
    };
    const tus = (e) => {
      if (e.key === "Escape") kapat();
    };
    const boyut = () => {
      olc();
      sinirla();
      ciz(false);
    };
    addEventListener("keydown", tus);
    addEventListener("resize", boyut);
    kapatma.addEventListener("click", kapat);

    /* Parmaklar */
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
      if (kapaniyor || e.target.closest("button")) return;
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
        x += yeni.orta.x - orta.x;
        y += yeni.orta.y - orta.y;
        yakinlas(Math.max(0.7, Math.min(EN_COK, (s * yeni.ara) / ara)), yeni.orta.x, yeni.orta.y);
        ({ ara, orta } = yeni);
        ciz(false);
      } else if (parmaklar.size === 1) {
        if (!bas.gezdi && Math.hypot(simdi.x - bas.x, simdi.y - bas.y) < 8) return;
        bas.gezdi = true;
        if (s > 1.01) {
          x += simdi.x - once.x;
          y += simdi.y - once.y;
          sinirla();
        } else {
          y += simdi.y - once.y;
          zemin.style.opacity = String(Math.max(0.25, 1 - Math.abs(y) / 420));
        }
        ciz(false);
      }
    });
    const birak = (e) => {
      if (!parmaklar.delete(e.pointerId) || kapaniyor || parmaklar.size) return;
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
  };

  FTB.CARPI =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
})();
