/* Ragamaya karakter ekranının telefon hali: karakteri yana kaydırınca zırh, alttaki kutuda silahı yana kaydırınca
   silah değişir; ikisi de sonsuz döner. Kutu tutma çizgisinden yukarı çekilince silahlar ızgara halinde açılır;
   ızgarayı yukarı aşağı kaydırmak silah türünü değiştirir (soldaki dikey noktalar), o da sonsuz döner. */

(function () {
  "use strict";

  const U = document.body.dataset.kok + "assets/img/eserler/ragamaya-concept-art-workflow/";
  const TURLER = [
    ["Asa", "asa"],
    ["Balta", "balta"],
    ["Gürz", "gurz"],
    ["Mızrak", "mizrak"],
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
      if (i) cekmeceAyarla(false);
      cekmece.inert = i !== 0;
    };

    /* Silah kutusu */
    const cekmece = el("div", "rt__cekmece", sahne);
    const bas = el("div", "rt__bas", cekmece);
    const tutma = el("button", "rt__tutma", bas);
    tutma.setAttribute("aria-label", "Bütün silahlar");
    const yazi = el("div", "rt__yazi", bas);
    const ad = el("strong", "", yazi),
      sayi = el("span", "", yazi);
    const silahlar = Array.from({ length: SILAH }, (_, i) => {
      const n = i % SEVIYE;
      return parca(el("span", "rt__silah", bas), TURLER[(i / SEVIYE) | 0][1], 2000, 1600, (n % 4) * 500, (n >> 2) * 800, 500, 800);
    });
    const alt = el("div", "rt__alt", cekmece);
    const turNoktalari = el("div", "rt__noktalar dikey", alt);
    const turNoktasi = TURLER.map(([t], i) => {
      const d = el("button", "", turNoktalari);
      d.setAttribute("aria-label", t);
      d.addEventListener("click", () => silahKoy(i * SEVIYE + (secili % SEVIYE)));
      return d;
    });
    const pencere = el("div", "rt__pencere", alt);
    const izgaralar = TURLER.map(([t, dosya], i) => {
      const g = el("div", "rt__izgara", pencere);
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", t);
      for (let n = 0; n < SEVIYE; n++) {
        const d = el("button", "", g);
        d.setAttribute("aria-label", "Seviye " + (n + 1));
        parca(el("span", "", d), dosya, 2000, 1600, (n % 4) * 500, (n >> 2) * 800 + 30, 500, 500);
        d.addEventListener("click", () => silahKoy(i * SEVIYE + n));
      }
      return g;
    });
    let secili = 0;
    let turElle = false; // tür şeridini parmak mı çeviriyor
    const turSeridi = serit(
      TURLER.length,
      (i, u) => {
        const a = Math.abs(u);
        izgaralar[i].style.transform = `translateY(${u * 100}%)`;
        izgaralar[i].style.opacity = String(Math.max(0, 1 - a * 0.8));
        izgaralar[i].style.visibility = a < 1 ? "visible" : "hidden";
      },
      (t) => turElle && silahKoy(t * SEVIYE + (secili % SEVIYE), true)
    );
    // Uzaktaki silaha kaymadan geçer, yenisi yerinde belirir
    const silahKoy = (i, elle) => {
      turElle = !!elle;
      if (i === secili) return;
      silah.koy(i);
      if (!azHareket) silahlar[i].animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    };
    let tur = -1;
    const silahDegisti = (i) => {
      const t = (i / SEVIYE) | 0;
      secili = i;
      if (t !== tur) {
        tur = t;
        ad.textContent = TURLER[t][0];
        turNoktasi.forEach((d, k) => d.setAttribute("aria-pressed", String(k === t)));
        izgaralar.forEach((g, k) => (g.inert = k !== t));
        if (!turElle) turSeridi.sec(t);
      }
      sayi.textContent = (i % SEVIYE) + 1 + " / " + SEVIYE;
      izgaralar[t].childNodes.forEach((d, n) => d.setAttribute("aria-pressed", String(n === i % SEVIYE)));
    };
    const silah = serit(
      SILAH,
      (i, u) => {
        const a = Math.abs(u);
        const s = silahlar[i].style;
        s.visibility = a < 2 ? "visible" : "hidden";
        if (a >= 2) return;
        s.transform = `translateX(${u * 140}px) scale(${1 - Math.min(a, 1) * 0.2})`;
        // soldaki, yazının altına girmeden kaybolur
        s.opacity = String(u < 0 ? Math.max(0, 1 + u * 1.6) : a <= 1 ? 1 - a * 0.7 : Math.max(0, 0.3 - (a - 1) * 0.6));
      },
      silahDegisti
    );

    /* Kutunun açılması: --acik 0 (yalnızca seçili silah) … 1 (bütün silahlar) */
    let acik = false,
      oran = 0;
    const yol = () => cekmece.offsetHeight - bas.offsetHeight - parseFloat(getComputedStyle(cekmece).paddingBottom);
    const oranYaz = (o) => {
      oran = Math.max(0, Math.min(1, o));
      sahne.style.setProperty("--acik", oran.toFixed(4));
    };
    const cekmeceAyarla = (v) => {
      acik = v;
      sahne.classList.remove("cekiliyor");
      oranYaz(v ? 1 : 0);
      tutma.setAttribute("aria-expanded", String(v));
      alt.inert = !v;
    };

    /* Parmaklar: ilk harekette yön belli olur, yana ise şerit, dikey ise kutu (ya da sayfa) ya da ikinci şerit kayar */
    function izle(alan, yan, dik) {
      let p = null;
      alan.addEventListener("pointerdown", (e) => {
        if (p || !e.isPrimary || sahne.dataset.kisi !== "0") return;
        p = { id: e.pointerId, x: e.clientX, y: e.clientY, sonX: e.clientX, sonY: e.clientY, t: e.timeStamp, vx: 0, vy: 0, yon: "", konum: 0, oran };
      });
      alan.addEventListener("pointermove", (e) => {
        if (!p || e.pointerId !== p.id) return;
        const dx = e.clientX - p.x,
          dy = e.clientY - p.y;
        if (!p.yon) {
          if (Math.hypot(dx, dy) < 7) return;
          p.yon = Math.abs(dx) > Math.abs(dy) ? "yan" : "dik";
          if (p.yon === "dik" && !dik) return (p = null);
          p.s = p.yon === "yan" ? yan : dik;
          alan.setPointerCapture(e.pointerId);
          if (p.s === "kutu") sahne.classList.add("cekiliyor");
          else {
            turElle = p.s.serit === turSeridi;
            p.s.serit.tut();
            p.konum = p.s.serit.konum();
          }
        }
        const gecen = Math.max(1, e.timeStamp - p.t);
        p.vx = p.vx * 0.4 + ((e.clientX - p.sonX) / gecen) * 0.6;
        p.vy = p.vy * 0.4 + ((e.clientY - p.sonY) / gecen) * 0.6;
        if (p.s !== "kutu") p.s.serit.cek(p.konum - (p.yon === "yan" ? dx : dy) / p.s.adim());
        else {
          const o = p.oran - dy / yol();
          // Kutu zaten o yöndeki sonundaysa hareket sayfayı kaydırır
          if ((o < 0 && p.oran === 0) || (o > 1 && p.oran === 1)) scrollBy({ top: p.sonY - e.clientY, behavior: "instant" });
          oranYaz(o);
        }
        p.sonX = e.clientX;
        p.sonY = e.clientY;
        p.t = e.timeStamp;
      });
      const birak = (e) => {
        if (!p || e.pointerId !== p.id) return;
        const { yon, s, x, y, vx, vy, konum } = p;
        const durdu = e.timeStamp - p.t > 90; // parmak bekleyip kalktıysa hız sayılmaz
        p = null;
        if (s && s !== "kutu") oturt(s.serit, yon === "yan" ? e.clientX - x : e.clientY - y, s.adim(), durdu ? 0 : yon === "yan" ? vx : vy, konum);
        else if (s) cekmeceAyarla(!durdu && Math.abs(vy) > 0.35 ? vy < 0 : oran > 0.5);
        if (yon) alan.addEventListener("click", (c) => (c.stopPropagation(), c.preventDefault()), { capture: true, once: true });
        if (yon) setTimeout(() => alan.dispatchEvent(new Event("click")), 0); // tıklama gelmediyse engeli kaldırır
      };
      alan.addEventListener("pointerup", birak);
      alan.addEventListener("pointercancel", birak);
    }
    const silahYan = { serit: silah, adim: () => 140 };
    izle(vitrin, { serit: zirh, adim: () => innerWidth * 0.72 * (1 - oran * 0.38) });
    izle(bas, silahYan, "kutu");
    izle(pencere, silahYan, { serit: turSeridi, adim: () => pencere.offsetHeight });
    tutma.addEventListener("click", () => cekmeceAyarla(!acik));

    /* Karakteri iki parmakla yakından inceleme; bırakınca yerine döner */
    let ara = 0;
    const olcu = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
    vitrin.addEventListener(
      "touchstart",
      (e) => {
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
        tasiyici.style.transform = `scale(${Math.max(1, Math.min(3.2, olcu(e.touches) / ara))})`;
      },
      { passive: false }
    );
    const birak = (e) => {
      if (!ara || e.touches.length > 1) return;
      ara = 0;
      tasiyici.style.transition = "";
      tasiyici.style.transform = "";
    };
    vitrin.addEventListener("touchend", birak);
    vitrin.addEventListener("touchcancel", birak);
    vitrin.addEventListener("gesturestart", (e) => e.preventDefault());

    zirh.ciz();
    nokta[0].setAttribute("aria-pressed", "true");
    turSeridi.ciz();
    silahDegisti(0);
    silah.ciz();
    cekmeceAyarla(false);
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
  };
})();
