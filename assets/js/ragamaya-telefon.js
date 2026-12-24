/* Ragamaya karakter ekranının telefon hali: karakteri yana kaydırınca zırh, alttaki kutuda silahı yana kaydırınca
   silah değişir; ikisi de sonsuz döner. Kutunun altındaki dört yuvarlak silah türünü değiştirir. */

(function () {
  "use strict";

  const U = document.body.dataset.kok + "assets/img/eserler/ragamaya-concept-art-workflow/";
  // Ad, dosya, yuvarlak düğmedeki çizgi simge
  const TURLER = [
    ["Asa", "asa", '<path d="M4 20 14.2 9.8"/><circle cx="17" cy="7" r="3.6"/>'],
    ["Balta", "balta", '<path d="M5 20 17 5"/><path d="M12.6 10.5 8.4 7.2C9.8 4.2 12.6 2.8 15.4 3.2L17 5"/><path d="m12.6 10.5 3.8 3.1c2.6-1.7 3.6-4.6 2.8-7.3L17 5"/>'],
    ["Gürz", "gurz", '<path d="M4 20 12.6 11.4"/><circle cx="15.5" cy="8.5" r="4"/><path d="M15.5 4.5V2.2M19.5 8.5h2.3M18.3 5.7 20 4M12.7 5.7 11 4M18.3 11.3 20 13"/>'],
    ["Mızrak", "mizrak", '<path d="M4 20 14 10"/><path d="M12.4 8.4 20.5 3.5l-4.9 8.1Z"/>'],
  ];
  const KISILER = ["Baykuş Savaşçı", "Uçurucu 1", "Uçurucu 2"];
  const ZIRH = 4; // zırh sayısı
  const SEVIYE = 8; // her türdeki silah sayısı
  const SILAH = TURLER.length * SEVIYE;
  const YUMUSAK = (k) => 1 - Math.pow(1 - k, 3);
  const mod = (a, n) => ((a % n) + n) % n;
  const { azHareket } = window.FTB;

  const el = (ad, sinif, ust) => {
    const n = document.createElement(ad);
    if (sinif) n.className = sinif;
    if (ad === "button") n.type = "button";
    if (ust) ust.appendChild(n);
    return n;
  };
  // Yan yana dizilmiş dosyadan bir parça gösterir: dosyanın boyu (W, H), parçanın yeri ve boyu (x, y, w, h)
  const parca = (n, dosya, W, H, x, y, w, h) => {
    Object.assign(n.style, {
      aspectRatio: w + " / " + h,
      background: `url(${U + dosya}.webp) ${(x / (W - w)) * 100}% ${H > h ? (y / (H - h)) * 100 : 0}% / ${(W / w) * 100}% ${(H / h) * 100}% no-repeat`,
    });
    return n;
  };

  // Sonsuz şerit: konum kesirli bir sayıdır, her öğe konuma en kısa yoldan uzaklığına göre dizilir
  function serit(adet, diz, degisti) {
    let konum = 0,
      secili = 0,
      kare = 0;
    const ciz = () => {
      for (let i = 0; i < adet; i++) diz(i, mod(i - konum + adet / 2, adet) - adet / 2);
      const yeni = mod(Math.round(konum), adet);
      if (yeni !== secili) degisti((secili = yeni));
    };
    const git = (hedef) => {
      cancelAnimationFrame(kare);
      const bas = konum,
        t0 = performance.now(),
        sure = azHareket ? 1 : 420;
      const adim = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / sure));
        konum = bas + (hedef - bas) * YUMUSAK(k);
        ciz();
        if (k < 1) kare = requestAnimationFrame(adim);
        else konum = mod(hedef, adet);
      };
      kare = requestAnimationFrame(adim);
    };
    return {
      ciz,
      git,
      konum: () => konum,
      tut: () => cancelAnimationFrame(kare),
      cek: (k) => {
        konum = k;
        ciz();
      },
      // seçilene en kısa yoldan kayarak
      sec: (i) => git(konum + (mod(i - konum + adet / 2, adet) - adet / 2)),
      // seçilene kaymadan
      koy: (i) => {
        cancelAnimationFrame(kare);
        konum = i;
        ciz();
      },
    };
  }

  // Bırakınca hıza göre bir sonrakine ya da en yakındakine oturur
  function oturt(s, dx, genislik, hiz, bas) {
    const k = bas - dx / genislik;
    s.git(Math.abs(hiz) > 0.35 && Math.abs(dx) > 12 ? (hiz < 0 ? Math.floor(bas + 0.001) + Math.max(1, Math.round(k - bas)) : Math.ceil(bas - 0.001) + Math.min(-1, Math.round(k - bas))) : Math.round(k));
  }

  function kur(kutu) {
    const sahne = el("div", "rt", kutu);

    /* Karakterler */
    const vitrin = el("div", "rt__vitrin", sahne);
    vitrin.setAttribute("role", "group");
    vitrin.setAttribute("aria-label", "Zırh");
    const tasiyici = el("div", "rt__tasiyici", vitrin);
    const zirhlar = Array.from({ length: ZIRH }, (_, i) => parca(el("span", "rt__karakter", tasiyici), "zirhlar", 3200, 1120, i * 800, 0, 800, 1120));
    const ucurucular = [0, 1].map((i) => parca(el("span", "rt__ucurucu", tasiyici), "ucurucu", 1600, 1000, i * 800, 0, 800, 1000));
    const noktalar = el("div", "rt__noktalar", sahne);
    const nokta = zirhlar.map((_, i) => {
      const d = el("button", "", noktalar);
      d.setAttribute("aria-label", "Zırh " + (i + 1));
      d.addEventListener("click", () => zirh.sec(i));
      return d;
    });
    const zirh = serit(
      ZIRH,
      (i, u) => {
        const a = Math.abs(u);
        zirhlar[i].style.transform = `translateX(${u * 72}vw) scale(${1 - Math.min(a, 1) * 0.17})`;
        zirhlar[i].style.opacity = String(a <= 1 ? 1 - a * 0.8 : Math.max(0, 0.2 - (a - 1) * 0.4));
        zirhlar[i].style.zIndex = a < 0.5 ? "2" : "1";
      },
      (i) => nokta.forEach((d, k) => d.setAttribute("aria-pressed", String(k === i)))
    );

    const kisiler = el("div", "rt__kisiler", sahne);
    const kisi = KISILER.map((ad, i) => {
      const d = el("button", "", kisiler);
      d.setAttribute("aria-label", ad);
      if (i === 0) parca(el("span", "", d), "zirhlar", 3200, 1120, 215, 75, 270, 270);
      else parca(el("span", "", d), "ucurucu", 1600, 1000, (i - 1) * 800 + 265, 60, 270, 270);
      d.addEventListener("click", () => kisiSec(i));
      return d;
    });
    const kisiSec = (i) => {
      sahne.dataset.kisi = i;
      kisi.forEach((d, k) => d.setAttribute("aria-pressed", String(k === i)));
      ucurucular.forEach((u, k) => u.classList.toggle("acik", k === i - 1));
      cekmece.inert = i !== 0;
    };

    /* Silah kutusu */
    const cekmece = el("div", "rt__cekmece", sahne);
    const yazi = el("div", "rt__yazi", cekmece);
    const ad = el("strong", "", yazi),
      sayi = el("span", "", yazi);
    const silahlar = Array.from({ length: SILAH }, (_, i) => {
      const n = i % SEVIYE;
      return parca(el("span", "rt__silah", cekmece), TURLER[(i / SEVIYE) | 0][1], 2000, 1600, (n % 4) * 500, (n >> 2) * 800, 500, 800);
    });
    const turler = el("div", "rt__turler", cekmece);
    turler.setAttribute("role", "group");
    turler.setAttribute("aria-label", "Silah");
    const turDugmesi = TURLER.map(([t, , simge], i) => {
      const d = el("button", "", turler);
      d.setAttribute("aria-label", t);
      d.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${simge}</svg>`;
      d.addEventListener("click", () => turSec(i));
      return d;
    });
    let secili = 0;
    // Tür değişince seviye aynı kalır; yeni silah kaymadan, yerinde belirir
    const turSec = (t) => {
      const i = t * SEVIYE + (secili % SEVIYE);
      if (i === secili) return;
      silah.koy(i);
      if (!azHareket) silahlar[i].animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    };
    const silahDegisti = (i) => {
      const t = (i / SEVIYE) | 0;
      secili = i;
      ad.textContent = TURLER[t][0];
      sayi.textContent = (i % SEVIYE) + 1 + " / " + SEVIYE;
      turDugmesi.forEach((d, k) => d.setAttribute("aria-pressed", String(k === t)));
    };
    const silahGorunur = new Uint8Array(SILAH).fill(2);
    const silah = serit(
      SILAH,
      (i, u) => {
        const a = Math.abs(u);
        const s = silahlar[i].style;
        const vis = a < 2 ? 1 : 0;
        if (silahGorunur[i] !== vis) {
          silahGorunur[i] = vis;
          s.visibility = vis ? "visible" : "hidden";
        }
        if (!vis) return;
        s.transform = `translateX(${u * 140}px) scale(${1 - Math.min(a, 1) * 0.2})`;
        // soldaki, yazının altına girmeden kaybolur
        s.opacity = String(u < 0 ? Math.max(0, 1 + u * 1.6) : a <= 1 ? 1 - a * 0.7 : Math.max(0, 0.3 - (a - 1) * 0.6));
      },
      silahDegisti
    );

    /* Parmak yana giderse şerit kayar, dikey giderse sayfa */
    let ara = 0;
    function izle(alan, s, adim) {
      let p = null;
      let sonSurukle = 0;
      const iptal = () => {
        if (!p) return;
        cancelAnimationFrame(p.raf);
        if (p.konum !== null) s.git(Math.round(s.konum()));
        p = null;
      };
      alan.addEventListener("pointerdown", (e) => {
        if (p || ara || !e.isPrimary || sahne.dataset.kisi !== "0") return;
        p = { id: e.pointerId, x: e.clientX, y: e.clientY, son: e.clientX, t: e.timeStamp, hiz: 0, konum: null, step: adim(), raf: 0, hedefKonum: 0 };
      });
      alan.addEventListener("pointermove", (e) => {
        if (!p || e.pointerId !== p.id) return;
        const dx = e.clientX - p.x,
          dy = e.clientY - p.y;
        if (p.konum === null) {
          if (Math.hypot(dx, dy) < 7) return;
          if (Math.abs(dx) <= Math.abs(dy)) return (p = null);
          alan.setPointerCapture(e.pointerId);
          s.tut();
          p.konum = s.konum();
        }
        p.hiz = p.hiz * 0.4 + ((e.clientX - p.son) / Math.max(1, e.timeStamp - p.t)) * 0.6;
        p.hedefKonum = p.konum - dx / p.step;
        if (!p.raf) {
          p.raf = requestAnimationFrame(() => {
            if (!p) return;
            p.raf = 0;
            s.cek(p.hedefKonum);
          });
        }
        p.son = e.clientX;
        p.t = e.timeStamp;
      });
      const birak = (e) => {
        if (!p || e.pointerId !== p.id) return;
        cancelAnimationFrame(p.raf);
        const { x, hiz, konum, t, step } = p;
        p = null;
        if (konum === null) return;
        sonSurukle = performance.now();
        oturt(s, e.clientX - x, step, e.timeStamp - t > 90 ? 0 : hiz, konum); // parmak bekleyip kalktıysa hız sayılmaz
      };
      alan.addEventListener(
        "click",
        (c) => {
          if (performance.now() - sonSurukle < 250) {
            c.stopPropagation();
            c.preventDefault();
          }
        },
        { capture: true }
      );
      alan.addEventListener("pointerup", birak);
      alan.addEventListener("pointercancel", birak);
      return iptal;
    }
    vitrin.style.touchAction = "pan-y";
    const vitrinIptal = izle(vitrin, zirh, () => innerWidth * 0.72);
    izle(cekmece, silah, () => 140);

    /* Karakteri iki parmakla yakından inceleme; bırakınca yerine döner */
    let pinchRaf = 0,
      pinchOlcek = 1;
    const olcu = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
    vitrin.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length < 2) return;
        vitrinIptal();
        if (e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        ara = olcu(e.touches);
        const r = vitrin.getBoundingClientRect();
        tasiyici.style.transition = "none";
        tasiyici.style.transformOrigin = `${(e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left}px ${(e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top}px`;
      },
      { passive: false }
    );
    vitrin.addEventListener(
      "touchmove",
      (e) => {
        if (!ara || e.touches.length < 2) return;
        if (e.cancelable) e.preventDefault();
        pinchOlcek = Math.max(1, Math.min(3.2, olcu(e.touches) / ara));
        if (!pinchRaf) {
          pinchRaf = requestAnimationFrame(() => {
            pinchRaf = 0;
            if (ara) tasiyici.style.transform = `scale(${pinchOlcek})`;
          });
        }
      },
      { passive: false }
    );
    const birak = (e) => {
      if (!ara || e.touches.length > 1) return;
      ara = 0;
      cancelAnimationFrame(pinchRaf);
      pinchRaf = 0;
      tasiyici.style.transition = "";
      tasiyici.style.transform = "";
    };
    vitrin.addEventListener("touchend", birak);
    vitrin.addEventListener("touchcancel", birak);
    vitrin.addEventListener("gesturestart", (e) => e.preventDefault());

    zirh.ciz();
    nokta[0].setAttribute("aria-pressed", "true");
    silahDegisti(0);
    silah.ciz();
    kisiSec(0);
  }

  // Yalnızca telefon genişliğinde kurulur
  window.FTB.ragamayaTelefon = (kutu) => {
    const telefon = matchMedia("(max-width: 809px)");
    const bak = () => {
      if (telefon.matches && !kutu.firstChild) kur(kutu);
    };
    bak();
    telefon.addEventListener("change", bak);
    return () => telefon.removeEventListener("change", bak);
  };
})();
