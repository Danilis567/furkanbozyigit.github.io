/* Galeri sayfasının altındaki eskizler: tıklanan resim bulunduğu yerden büyüyerek pencerede açılır. */

(function () {
  "use strict";

  const SURE = window.FTB.azHareket ? 1 : 520;
  const EGRI = "cubic-bezier(0.22, 1, 0.36, 1)";

  function ac(kart) {
    const kaynak = kart.querySelector("img");
    if (window.FTB.telefon.matches) return window.FTB.tamEkran(kaynak); // iki parmakla büyür (buyut.js)
    const oran = kaynak.naturalWidth ? kaynak.naturalWidth / kaynak.naturalHeight : 1.5;
    const perde = document.createElement("div");
    perde.className = "pencere";
    perde.setAttribute("role", "dialog");
    perde.setAttribute("aria-modal", "true");
    perde.setAttribute("aria-label", kart.dataset.baslik);
    const resim = document.createElement("img");
    resim.src = kaynak.src;
    resim.alt = kaynak.alt;
    resim.draggable = false;
    const kapatma = document.createElement("button");
    kapatma.type = "button";
    kapatma.setAttribute("aria-label", "Kapat");
    kapatma.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
    perde.append(resim, kapatma);
    document.body.appendChild(perde);

    const hedef = () => {
      const w = Math.min(innerWidth * 0.9, innerHeight * 0.85 * oran);
      const h = w / oran;
      return { sol: (innerWidth - w) / 2, ust: (innerHeight - h) / 2, en: w, boy: h };
    };
    const konumla = (h) => {
      Object.assign(resim.style, {
        left: h.sol + "px",
        top: h.ust + "px",
        width: h.en + "px",
        height: h.boy + "px",
        transformOrigin: "0 0",
      });
    };
    const kartDonusumu = (h) => {
      const r = kart.getBoundingClientRect();
      return `translate3d(${r.left - h.sol}px, ${r.top - h.ust}px, 0) scale(${r.width / h.en}, ${r.height / h.boy})`;
    };

    kart.style.visibility = "hidden";
    const eskiTasma = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    let h = hedef();
    konumla(h);
    resim.animate([{ transform: kartDonusumu(h) }, { transform: "translate3d(0, 0, 0) scale(1, 1)" }], { duration: SURE, easing: EGRI });
    requestAnimationFrame(() => (perde.style.backgroundColor = "rgba(8, 10, 14, 0.86)"));
    kapatma.focus();

    let kapaniyor = false;
    let boyutRaf = 0;
    const kapat = () => {
      if (kapaniyor) return;
      kapaniyor = true;
      cancelAnimationFrame(boyutRaf);
      perde.style.backgroundColor = "rgba(8, 10, 14, 0)";
      resim.animate([{ transform: "translate3d(0, 0, 0) scale(1, 1)" }, { transform: kartDonusumu(h) }], { duration: SURE, easing: EGRI, fill: "forwards" }).onfinish = () => {
        kart.style.visibility = "";
        document.documentElement.style.overflow = eskiTasma;
        removeEventListener("keydown", tus);
        removeEventListener("resize", boyut);
        perde.remove();
        kart.focus({ preventScroll: true });
      };
    };
    const tus = (e) => {
      if (e.key === "Escape") kapat();
    };
    const boyut = () => {
      if (kapaniyor || boyutRaf) return;
      boyutRaf = requestAnimationFrame(() => {
        boyutRaf = 0;
        if (kapaniyor) return;
        h = hedef();
        konumla(h);
      });
    };
    addEventListener("keydown", tus);
    addEventListener("resize", boyut, { passive: true });
    perde.addEventListener("click", kapat);
  }

  // Telefonda ikili ızgara / tekli düzen seçici (seçim sayfalar arasında hatırlanır)
  const izgara = document.querySelector(".kart-izgara[data-duzen]");
  const dugmeler = document.querySelectorAll(".duzen__dugme");
  if (izgara && dugmeler.length) {
    const depo = window.__ftbDepo;
    const sec = (ad) => {
      izgara.dataset.duzen = ad;
      // tekli düzende resimler ekran genişliğinde: tarayıcı uygun boydaki kopyayı seçsin
      izgara.querySelectorAll("img[sizes]").forEach((im) => (im.sizes = `(max-width: 809px) ${ad === "tekli" ? 100 : 50}vw, 560px`));
      dugmeler.forEach((d) => d.setAttribute("aria-pressed", String(d.dataset.duzen === ad)));
    };
    const kayitli = depo && depo.oku("ftb-duzen", true);
    if (kayitli === "tekli" || kayitli === "ikili") sec(kayitli);
    // Alt bilgi görününce seçici çekilir
    const duzen = document.querySelector(".duzen");
    const alt = document.querySelector(".alt-bilgi");
    if (duzen && alt && "IntersectionObserver" in window) {
      new IntersectionObserver((k) => duzen.classList.toggle("gizli", k[0].isIntersecting), { threshold: 0.05 }).observe(alt);
    }
    dugmeler.forEach((d) =>
      d.addEventListener("click", () => {
        sec(d.dataset.duzen);
        if (depo) depo.yaz("ftb-duzen", d.dataset.duzen, true);
      })
    );
  }

  document.querySelectorAll(".eskiz__kutu").forEach((kart) => kart.addEventListener("click", () => ac(kart)));
})();
