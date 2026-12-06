/* Furkan Taha Bozyiğit · Portfolio v1
   Bütün hareketler: açılış perdesi, menü, sayfa geçişleri, fare parallax'ı,
   ışık topları, geyik kafaları, tanıtım kartı, ateş böcekleri ve orman sesi. */

(function () {
  "use strict";

  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const vh = () => window.innerHeight;
  const sayfa = document.body.dataset.sayfa;

  /* ---------- Küçük yardımcılar ---------- */

  // Yay (spring) benzetimi: Framer'daki stiffness / damping / mass ile aynı.
  function yay({ sertlik, sonum, kutle, baslangic, hedef, guncelle }) {
    return new Promise((bitti) => {
      let x = baslangic;
      let v = 0;
      let once = performance.now();
      function adim(simdi) {
        let dt = Math.min((simdi - once) / 1000, 1 / 30);
        once = simdi;
        // küçük alt adımlar daha kararlı
        for (let i = 0; i < 4; i++) {
          const h = dt / 4;
          const a = (-sertlik * (x - hedef) - sonum * v) / kutle;
          v += a * h;
          x += v * h;
        }
        guncelle(x);
        if (Math.abs(x - hedef) < 0.01 * Math.max(1, Math.abs(hedef - baslangic)) && Math.abs(v) < 0.05) {
          guncelle(hedef);
          bitti();
        } else requestAnimationFrame(adim);
      }
      requestAnimationFrame(adim);
    });
  }

  // Framer'ın ışık topları için kullandığı tohumlu rastgele sayı üreteci
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Kaydırma kilidi (açılış sırasında) ---------- */

  const KILIT_TUSLARI = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
  const engelle = (e) => e.preventDefault();
  const tusEngelle = (e) => {
    if (KILIT_TUSLARI.has(e.key)) e.preventDefault();
  };
  function kaydirmaKilitle() {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    addEventListener("wheel", engelle, { passive: false });
    addEventListener("touchmove", engelle, { passive: false });
    addEventListener("keydown", tusEngelle);
    scrollTo(0, 0);
  }
  function kaydirmaAc() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    removeEventListener("wheel", engelle);
    removeEventListener("touchmove", engelle);
    removeEventListener("keydown", tusEngelle);
  }

  /* ---------- Açılış: WELCOME perdesi ---------- */

  const PERDE_ONCESI = 800; // en kısa bekleme (ms)
  const EN_UZUN_BEKLEME = 4500; // internet yavaşsa en fazla bu kadar bekler
  const PERDE_SURE = 1000; // perdenin yukarıdan aşağı açılma süresi

  function yuklemeOlcer(gecen) {
    if (gecen >= EN_UZUN_BEKLEME) return 1;
    const resimler = [...document.querySelectorAll(".kapak img, .car-hero img")];
    const resim = resimler.length ? resimler.filter((r) => r.complete).length / resimler.length : 1;
    const hazir = document.readyState === "complete" ? 1 : document.readyState === "interactive" ? 0.4 : 0.1;
    const yazi = document.fonts && document.fonts.status === "loaded" ? 1 : 0;
    // 0.6 + 0.3 + 0.1 kayan noktada 0.9999… çıkar, o yüzden yuvarla
    return Math.round((resim * 0.6 + hazir * 0.3 + yazi * 0.1) * 1000) / 1000;
  }

  async function acilisOynat() {
    const kap = document.getElementById("acilis");
    if (!kap) return;
    try {
      sessionStorage.setItem("ftb-acilis-goruldu", "1");
    } catch (e) {}
    kaydirmaKilitle();
    const panel = kap.querySelector(".acilis__panel");
    const yazi = kap.querySelector(".acilis__yazi");
    const dolum = kap.querySelector(".acilis__dolum");

    if (document.fonts) await Promise.race([document.fonts.ready, bekle(100)]);

    yazi.animate(
      [
        { clipPath: "inset(0 100% 0 0)", opacity: 0.3 },
        { clipPath: "inset(0 0% 0 0)", opacity: 1 },
      ],
      { duration: 750, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" }
    );

    const t0 = performance.now();
    let p = 0;
    await new Promise((bitti) => {
      function adim() {
        const gecen = performance.now() - t0;
        const hedef = Math.min(yuklemeOlcer(gecen), gecen / PERDE_ONCESI);
        p += (hedef - p) * 0.25;
        if (hedef >= 0.999 && p > 0.97) p = 1;
        dolum.style.transform = "scaleX(" + p + ")";
        if (p >= 1) bitti();
        else requestAnimationFrame(adim);
      }
      adim();
    });

    await bekle(45);
    yazi.animate(
      [
        { opacity: 1, filter: "blur(0px)" },
        { opacity: 0, filter: "blur(6px)" },
      ],
      { duration: 600, easing: "ease-out", fill: "forwards" }
    );
    await panel.animate([{ clipPath: "inset(0% 0 0 0)" }, { clipPath: "inset(100% 0 0 0)" }], {
      duration: PERDE_SURE,
      easing: "cubic-bezier(.76,0,.24,1)",
      fill: "forwards",
    }).finished;
    kap.remove();
    kaydirmaAc();
  }

  /* ---------- Sayfa geçişleri ---------- */

  const perde = document.getElementById("gecis-perdesi");

  // Yeni sayfa açılırken perde yavaşça kalkar
  function gelisPerdesi() {
    if (!perde || perde.style.opacity !== "1") return;
    perde
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out", fill: "forwards" })
      .finished.then(() => {
        perde.style.opacity = "0";
        perde.getAnimations().forEach((a) => a.cancel());
      });
  }

  function hedefRengi(url) {
    return /\/hakkimda\/?(index\.html)?$/.test(url.pathname) ? "#000" : "#fff";
  }

  function perdeyleGit(url, renk, gecikme) {
    try {
      sessionStorage.setItem("ftb-gecis", renk);
    } catch (e) {}
    perde.style.background = renk;
    perde.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      delay: gecikme || 0,
      easing: "ease-in",
      fill: "forwards",
    });
    setTimeout(() => (location.href = url.href), (gecikme || 0) + 240);
  }

  function icBaglanti(a, e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
    if (a.target && a.target !== "_self") return null;
    if (a.hasAttribute("download")) return null;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return null;
    if (url.pathname === location.pathname && url.hash) return null;
    return url;
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.dataset.gecis === "portfolio") return;
    const url = icBaglanti(a, e);
    if (!url) return;
    e.preventDefault();
    perdeyleGit(url, hedefRengi(url));
  });

  // Geri tuşuyla dönünce (tarayıcı önbelleği) perde açık kalmasın
  addEventListener("pageshow", (e) => {
    if (e.persisted && perde) {
      perde.getAnimations().forEach((a) => a.cancel());
      perde.style.opacity = "0";
    }
  });

  /* ---------- Menü: aşağı kaydırınca saklan, yukarıda göster ---------- */

  const menu = document.querySelector(".menu");
  if (menu) {
    let sonY = scrollY;
    let fareUstte = false;
    const guncelle = () => {
      const y = scrollY;
      if (y < 80 || fareUstte) menu.classList.remove("sakli");
      else if (y > sonY + 2) menu.classList.add("sakli");
      else if (y < sonY - 2) menu.classList.remove("sakli");
      sonY = y;
    };
    addEventListener("scroll", guncelle, { passive: true });
    addEventListener("pointermove", (e) => {
      const once = fareUstte;
      fareUstte = e.clientY < 90;
      if (fareUstte !== once) guncelle();
    });
  }

  /* ---------- Fare parallax'ı ---------- */

  const katmanlar = [...document.querySelectorAll("[data-derinlik]")].map((el) => ({
    el,
    d: parseFloat(el.dataset.derinlik),
    kaydirma: el.dataset.kaydirma !== "0",
    solma: el.hasAttribute("data-solma"),
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  }));
  const hizli = [...document.querySelectorAll("[data-hiz]")].map((el) => ({ el, hiz: parseFloat(el.dataset.hiz) / 100 }));

  let nx = 0;
  let ny = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    nx = (e.clientX / innerWidth) * 2 - 1;
    ny = (e.clientY / innerHeight) * 2 - 1;
  });

  if ((katmanlar.length || hizli.length) && !azHareket) {
    let once = performance.now();
    const SERT = 50,
      SONUM = 18,
      KUTLE = 0.6;
    function kare(simdi) {
      const dt = Math.min((simdi - once) / 1000, 1 / 30);
      once = simdi;
      const y = scrollY;
      const s = Math.min(Math.max(y, 0), 0.6 * vh());
      for (const k of katmanlar) {
        const tx = -nx * k.d;
        const ty = -ny * k.d * 0.6;
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          k.vx += ((-SERT * (k.x - tx) - SONUM * k.vx) / KUTLE) * h;
          k.vy += ((-SERT * (k.y - ty) - SONUM * k.vy) / KUTLE) * h;
          k.x += k.vx * h;
          k.y += k.vy * h;
        }
        const ky = k.kaydirma ? (s * (k.d - 60)) / 450 : 0;
        k.el.style.transform = "translate3d(" + k.x.toFixed(2) + "px," + (k.y + ky).toFixed(2) + "px,0)";
        if (k.solma) k.el.style.opacity = Math.max(0, 1 - y / (0.55 * vh())).toFixed(3);
      }
      for (const h of hizli) {
        const r = h.el.parentElement.getBoundingClientRect();
        const orta = r.top + r.height / 2 - vh() / 2;
        h.el.style.transform = "translate3d(0," + (orta * -(1 - h.hiz)).toFixed(2) + "px,0)";
      }
      requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  }

  /* ---------- Işık topları ---------- */

  for (const kap of document.querySelectorAll(".isiklar")) {
    const o = kap.dataset;
    const adet = +o.adet,
      renk = o.renk,
      boyut = +o.boyut,
      parlak = +o.parlaklik,
      ust = +o.ust,
      alt = +o.alt,
      hiz = +(o.hiz || 1);
    const R = mulberry32(+o.tohum);
    for (let i = 0; i < adet; i++) {
      const b = boyut * (0.45 + R() * 0.75);
      const x = R() * 100;
      const y = ust + R() * (alt - ust);
      const dx = (R() - 0.5) * 70;
      const dy = (R() - 0.5) * 50;
      const sure = (7 + R() * 9) / hiz;
      const yanma = 2.2 + R() * 3.5;
      const gecikme = R() * 2;
      const tepe = parlak * (0.55 + R() * 0.45);

      const dis = document.createElement("span");
      dis.className = "isik";
      dis.style.cssText = "left:" + x + "%;top:" + y + "%;width:" + b + "px;height:" + b + "px;opacity:.3";
      const ic = document.createElement("span");
      ic.style.cssText =
        "position:absolute;inset:0;border-radius:50%;" +
        "background:radial-gradient(circle,#FFFBE0 0%," + renk + " 38%,transparent 72%);" +
        "box-shadow:0 0 " + 1.6 * b + "px " + 0.5 * b + "px " + renk;
      dis.appendChild(ic);
      kap.appendChild(dis);
      if (azHareket) continue;

      const ortak = { iterations: Infinity, easing: "ease-in-out", delay: gecikme * 1000 };
      dis.animate(
        [{ translate: "0px 0" }, { translate: dx + "px 0" }, { translate: -0.6 * dx + "px 0" }, { translate: "0px 0" }],
        { ...ortak, duration: sure * 1000 }
      );
      ic.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(" + dy + "px)" }, { transform: "translateY(" + -0.8 * dy + "px)" }, { transform: "translateY(0)" }],
        { ...ortak, duration: sure * 1200 }
      );
      // yanıp sönme + bekleme (repeatDelay = 0.4 · yanma)
      const top = yanma * 1.4;
      const f = (t) => (t * yanma) / top;
      dis.animate(
        [
          { opacity: 0.3, offset: 0 },
          { opacity: tepe, offset: f(0.25) },
          { opacity: 0.35, offset: f(0.5) },
          { opacity: tepe, offset: f(0.75) },
          { opacity: 0.3, offset: f(1) },
          { opacity: 0.3, offset: 1 },
        ],
        { ...ortak, duration: top * 1000 }
      );
    }
  }

  /* ---------- Geyik kafalarının dönme noktası ---------- */

  const kafalar = [...document.querySelectorAll(".geyik-kafa")];
  function donmeNoktalari() {
    for (const el of kafalar) {
      const [px, py] = el.dataset.pivot.split(",").map(Number);
      const W = el.offsetWidth,
        H = el.offsetHeight;
      const s = Math.max(W / 1600, H / 1130);
      const iw = 1600 * s,
        ih = 1130 * s;
      el.style.transformOrigin = (W - iw) / 2 + px * iw + "px " + ((H - ih) / 2 + py * ih) + "px";
    }
  }
  if (kafalar.length) {
    donmeNoktalari();
    addEventListener("resize", donmeNoktalari);
  }

  /* ---------- Kapak: PORTFOLIO düşüşü, tıklama büyümesi, kaydırma ipucu ---------- */

  const baslik = document.querySelector(".kapak__baslik");
  const ustSatir = document.querySelector(".kapak__ust-satir");
  if (baslik && !window.__ftbAcilisOlacak && !azHareket) {
    baslik.style.transform = "translateY(-900px)";
    ustSatir.style.opacity = "0";
    setTimeout(() => {
      yay({
        sertlik: 260,
        sonum: 16,
        kutle: 1.2,
        baslangic: -900,
        hedef: 0,
        guncelle: (y) => (baslik.style.transform = "translateY(" + y + "px)"),
      });
    }, 1400);
    ustSatir.animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 800, delay: 2400, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    );
  }

  const portfolioLink = document.querySelector('[data-gecis="portfolio"]');
  if (portfolioLink) {
    portfolioLink.addEventListener("click", (e) => {
      const url = icBaglanti(portfolioLink, e);
      if (!url) return;
      e.preventDefault();
      const yaziKatmani = document.querySelector(".kapak__yazi-katmani");
      yaziKatmani.style.zIndex = "20";
      setTimeout(() => (yaziKatmani.style.zIndex = ""), 2500);
      portfolioLink.style.color = "#fff";
      portfolioLink
        .animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }], {
          duration: 350,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "forwards",
        })
        .finished.then(() =>
          portfolioLink.animate([{ transform: "scale(1.15)" }, { transform: "scale(40)" }], {
            duration: 800,
            easing: "cubic-bezier(.7,0,.84,0)",
            fill: "forwards",
          })
        );
      try {
        sessionStorage.setItem("ftb-gecis", "#fff");
      } catch (err) {}
      perde.style.background = "#fff";
      perde.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 600, easing: "ease-in", fill: "forwards" });
      setTimeout(() => (location.href = url.href), 960);
    });
  }

  const ipucu = document.querySelector(".kapak__ipucu");
  if (ipucu) {
    const k = () => ipucu.classList.toggle("gizlendi", scrollY > 40);
    addEventListener("scroll", k, { passive: true });
    k();
  }

  /* ---------- Tanıtım kartı (Mikatia + Caravania) ---------- */

  const kart = document.querySelector(".tanitim");
  if (kart) {
    let durum = "kapali"; // kapali | acik | kapatildi
    const ayarla = (t) => {
      kart.style.transform = "translate(-50%," + (-30 - 20 * t) + "%)";
      kart.style.opacity = Math.min(1, Math.max(0, t)).toFixed(3);
    };
    const kontrol = () => {
      if (durum !== "kapali" || scrollY <= 0.2 * vh()) return;
      durum = "acik";
      kart.classList.add("acik");
      kart.removeAttribute("aria-hidden");
      if (azHareket) return ayarla(1);
      yay({ sertlik: 120, sonum: 20, kutle: 1, baslangic: 0, hedef: 1, guncelle: ayarla });
    };
    addEventListener("scroll", kontrol, { passive: true });
    kontrol();
    kart.querySelector(".tanitim__kapat").addEventListener("click", () => {
      durum = "kapatildi";
      kart
        .animate([{ opacity: kart.style.opacity }, { opacity: 0 }], { duration: 250, easing: "ease-out", fill: "forwards" })
        .finished.then(() => {
          kart.classList.remove("acik");
          kart.setAttribute("aria-hidden", "true");
        });
    });
  }

  /* ---------- Tıklayınca ateş böcekleri ---------- */

  if (!azHareket) {
    addEventListener("pointerdown", (e) => {
      for (let i = 0; i < 3; i++) {
        const b = 3 + Math.random() * 3;
        const n = document.createElement("span");
        n.className = "ates-bocegi";
        n.style.cssText = "left:" + (e.clientX - b / 2) + "px;top:" + (e.clientY - b / 2) + "px;width:" + b + "px;height:" + b + "px";
        document.body.appendChild(n);
        const dx = (Math.random() * 2 - 1) * 45;
        const dy = -30 - Math.random() * 80;
        n.animate(
          [
            { opacity: 0, transform: "translate(0,0) scale(.6)" },
            { opacity: 1, offset: 0.2 },
            { opacity: 0, transform: "translate(" + dx + "px," + dy + "px) scale(1)" },
          ],
          { duration: 1100 + Math.random() * 900, easing: "cubic-bezier(.22,1,.36,1)" }
        ).finished.then(() => n.remove());
      }
    });
  }

  /* ---------- Orman sesi (WebAudio ile üretilen dere + rüzgâr) ---------- */

  const sesDugmesi = document.querySelector(".ses-dugmesi");
  if (sesDugmesi) {
    let ctx = null,
      ana = null,
      acik = false;
    const ikon = (a) =>
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>' +
      (a ? '<path d="M16.5 9a4.5 4.5 0 0 1 0 6"/><path d="M19.5 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9.5l5 5"/><path d="M22 9.5l-5 5"/>') +
      "</svg>";
    sesDugmesi.innerHTML = ikon(false);

    function gurultu(tur) {
      const uz = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, uz, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let son = 0,
        b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < uz; i++) {
        const w = Math.random() * 2 - 1;
        if (tur === "kahve") {
          son = (son + 0.02 * w) / 1.02;
          d[i] = son * 3.5;
        } else {
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856;
          b4 = 0.55 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      return src;
    }
    function lfo(hedefParam, frekans, genlik) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = frekans;
      g.gain.value = genlik;
      o.connect(g).connect(hedefParam);
      o.start();
    }
    function zincir(kaynak, filtreTuru, frekans, q, kazanc) {
      const f = ctx.createBiquadFilter();
      f.type = filtreTuru;
      f.frequency.value = frekans;
      if (q) f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = kazanc;
      kaynak.connect(f).connect(g).connect(ana);
      kaynak.start();
      return { f, g };
    }
    function kur() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ana = ctx.createGain();
      ana.gain.value = 0;
      ana.connect(ctx.destination);
      // dere
      const dere = zincir(gurultu("kahve"), "lowpass", 1100, 0, 0.35);
      lfo(dere.g.gain, 0.21, 0.08);
      const serpinti = zincir(gurultu("pembe"), "bandpass", 2400, 0.9, 0.05);
      lfo(serpinti.f.frequency, 0.5, 500);
      // rüzgâr
      const ruzgar = zincir(gurultu("pembe"), "bandpass", 420, 0.6, 0.12);
      lfo(ruzgar.g.gain, 0.06, 0.08);
      lfo(ruzgar.f.frequency, 0.04, 160);
    }
    sesDugmesi.addEventListener("click", async () => {
      if (!ctx) kur();
      acik = !acik;
      sesDugmesi.innerHTML = ikon(acik);
      sesDugmesi.setAttribute("aria-pressed", String(acik));
      if (acik) {
        await ctx.resume();
        ana.gain.setTargetAtTime(0.5, ctx.currentTime, 0.6);
      } else {
        ana.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => !acik && ctx.suspend(), 1500);
      }
    });
  }

  /* ---------- Başlat ---------- */

  if (document.getElementById("acilis")) acilisOynat();
  else gelisPerdesi();
})();
