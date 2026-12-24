/* Furkan Taha Bozyiğit · Portfolio v2
   Bütün sayfaların ortak hareketleri: açılış perdesi, menü, sayfa geçişleri, fare parallax'ı, ışık topları,
   geyik kafaları, harf harf gelen başlıklar, galeri kartları, imleç, ateş böcekleri ve orman sesi. */

(function () {
  "use strict";

  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const kok = document.body.dataset.kok;
  const YUMUSAK = "cubic-bezier(.22,1,.36,1)";
  const FTB = (window.FTB = {});
  const depo = window.__ftbDepo; // sayfalar arası hafıza (her sayfanın başındaki betikte)
  FTB.azHareket = azHareket;

  /* ---------- Adreslerde "index.html" görünmesin (internette) ---------- */

  // Bilgisayardan çift tıklayarak açılınca klasör adresleri çalışmaz, orada index.html kalır.
  if (location.protocol !== "file:") {
    document.querySelectorAll('a[href$="index.html"]').forEach((a) => a.setAttribute("href", a.getAttribute("href").replace(/index\.html$/, "")));
    if (/\/index\.html$/.test(location.pathname)) history.replaceState(history.state, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash);
  }

  // Görseller tutulup sürüklenmesin (Firefox bunu yalnızca buradan kapatır)
  addEventListener("dragstart", (e) => {
    if (e.target.closest && (e.target.matches("img") || e.target.closest("a")?.querySelector("img"))) e.preventDefault();
  });

  /* ---------- Küçük yardımcılar ---------- */

  // Yay (spring) benzetimi: stiffness / damping / mass ile aynı.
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

  // Işık toplarının dağılımı her açılışta aynı olsun diye tohumlu rastgele sayı üreteci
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

  function yuklemeOlcer(gecen, resimler) {
    if (gecen >= EN_UZUN_BEKLEME) return 1;
    const resim = resimler.length ? resimler.filter((r) => r.complete).length / resimler.length : 1;
    const hazir = document.readyState === "complete" ? 1 : document.readyState === "interactive" ? 0.4 : 0.1;
    const yazi = document.fonts && document.fonts.status === "loaded" ? 1 : 0;
    // 0.6 + 0.3 + 0.1 kayan noktada 0.9999… çıkar, o yüzden yuvarla
    return Math.round((resim * 0.6 + hazir * 0.3 + yazi * 0.1) * 1000) / 1000;
  }

  async function acilisOynat() {
    const kap = document.getElementById("acilis");
    if (!kap) return;
    depo.yaz("ftb-acilis-goruldu", "1");
    kaydirmaKilitle();
    const panel = kap.querySelector(".acilis__panel");
    const yazi = kap.querySelector(".acilis__yazi");
    const dolum = kap.querySelector(".acilis__dolum");
    const kapakResimler = [...document.querySelectorAll(".kapak img")];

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
        const hedef = Math.min(yuklemeOlcer(gecen, kapakResimler), gecen / PERDE_ONCESI);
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
    await panel.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }], {
      duration: PERDE_SURE,
      easing: "cubic-bezier(.76,0,.24,1)",
      fill: "forwards",
    }).finished;
    kap.remove();
    kaydirmaAc();
  }

  /* ---------- Sayfa geçişleri ---------- */

  let perde = document.getElementById("gecis-perdesi");
  const siteIcinden = !!window.__ftbSiteIcinden; // başka bir sayfamızdan gelindi
  let gecisSuruyor = false;

  const hedefRengi = (url) => (/\/hakkimda\/(index\.html)?$/.test(url.pathname) ? "#000" : "#fff");

  function kaydet(veri) {
    depo.yaz("ftb-gecis", JSON.stringify(veri));
  }

  // Perde kapanmaya başlar başlamaz sonraki sayfa istenir; sayfa çoğunlukla önceden indiği için perde tam kapanınca gelir
  function gec(url, veri, sure = 150, gecikme = 0) {
    kaydet(veri);
    perde.style.background = veri.renk;
    perde.style.pointerEvents = "auto";
    perde.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure, delay: gecikme, easing: "ease-out", fill: "forwards" });
    setTimeout(() => depo.git(url.href), gecikme + sure - 40);
  }

  // Perde yenisiyle değiştirilir: Samsung tarayıcısı geri dönünce yarım kalan animasyonu silsek de perdeyi beyaz çizmeyi sürdürüyordu
  function perdeTemizle() {
    const yeni = perde.cloneNode(false);
    yeni.removeAttribute("style");
    perde.replaceWith(yeni);
    perde = yeni;
  }

  // Yeni sayfada perdenin kalkması ve kartın uçuşu her sayfanın başındaki betikte: bu dosyanın inmesini beklemez

  function icBaglanti(a, e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
    if (a.target && a.target !== "_self") return null;
    if (a.hasAttribute("download")) return null;
    const url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return null;
    if (url.pathname === location.pathname && url.hash) return null;
    return url;
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const url = icBaglanti(a, e);
    if (!url) return;
    e.preventDefault();
    if (gecisSuruyor) return;
    gecisSuruyor = true;
    FTB.karartmaKapat(true);
    if (a.dataset.gecis === "portfolio" && !azHareket) return buyuyerekGec(a, url);
    if (a.dataset.gecis === "kart" && !azHareket) return ucarakGec(a, url);
    gec(url, { renk: hedefRengi(url) });
  });

  // PORTFOLIO: yazı biraz büyür, sonra ekranı doldururken beyaza geçilir
  function buyuyerekGec(a, url) {
    const katman = a.closest(".kapak__yazi-katmani");
    katman.style.zIndex = "9000";
    setTimeout(() => (katman.style.zIndex = ""), 2500);
    a.animate([{ transform: "scale(1)", easing: YUMUSAK }, { transform: "scale(1.12)", offset: 0.25, easing: "cubic-bezier(.7,0,.84,0)" }, { transform: "scale(40)" }], {
      duration: 700,
      fill: "forwards",
    });
    gec(url, { renk: "#fff" }, 180, 320);
  }

  // Galeri kartı: görselin kopyası yerinde kalır, sayfa beyaza döner; kopya yeni sayfada büyük görsele uçar
  function ucarakGec(a, url) {
    const kutu = a.querySelector(".kart__gorsel");
    const img = kutu.querySelector("img");
    const r = kutu.getBoundingClientRect();
    const ir = img.getBoundingClientRect(); // parallax ve büyüme dahil, görselin o anki yeri
    const ucus = {
      src: img.currentSrc || img.src,
      kutu: [r.left, r.top, r.width, r.height],
      ic: [ir.left - r.left, ir.top - r.top, ir.width, ir.height],
    };
    document.body.appendChild(window.__ftbUcanYap(ucus));
    gec(url, { renk: "#fff", ucus });
  }

  /* ---------- Sayfaları önceden indirme ---------- */

  // Sayfa açıldıktan sonra, boş anda bağlantı verilen sayfalar ve betikleri tarayıcı önbelleğine alınır.
  // Dokununca internet beklenmez. GitHub dosyaları 10 dakika taze sayar, sonra dokunma anında yenilenir.
  const inen = new Map();
  const TAZE = 9 * 60 * 1000;
  function onceden(adres) {
    if (Date.now() - (inen.get(adres) || -TAZE) < TAZE) return Promise.resolve();
    inen.set(adres, Date.now());
    return fetch(adres, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.text() : ""))
      .then((metin) => {
        if (!/\/$|\.html$/.test(new URL(adres).pathname)) return;
        const betikler = [...metin.matchAll(/<script src="([^"]+)"/g)].map((m) => new URL(m[1], adres).href);
        const buradakiler = [...document.scripts].map((s) => s.src);
        return Promise.all(betikler.filter((b) => !buradakiler.includes(b)).map(onceden));
      })
      .catch(() => inen.delete(adres));
  }
  if (location.protocol !== "file:") {
    const adresi = (a) => {
      const url = new URL(a.href, location.href);
      return url.host === location.host && /^http/.test(url.protocol) && url.pathname !== location.pathname && !a.hasAttribute("download") ? url.origin + url.pathname : null;
    };
    const niyet = (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      const adres = a && adresi(a);
      if (adres) onceden(adres);
    };
    addEventListener("pointerdown", niyet, { passive: true });
    addEventListener("pointerover", niyet, { passive: true });
    const tasarruf = navigator.connection && navigator.connection.saveData;
    const hepsi = async () => {
      for (const adres of new Set([...document.querySelectorAll("a[href]")].map(adresi).filter(Boolean))) await onceden(adres);
    };
    if (!tasarruf) {
      const basla = () => setTimeout(hepsi, 300);
      if (document.readyState === "complete") basla();
      else addEventListener("load", basla);
    }
  }

  // Geri tuşuyla dönünce (tarayıcı önbelleği) perde ve kopya ekranda kalmasın
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    gecisSuruyor = false;
    perdeTemizle();
    document.getElementById("ucan-gorsel")?.remove();
    document.querySelectorAll('[data-gecis="portfolio"]').forEach((a) => {
      a.getAnimations().forEach((x) => x.cancel());
      // Katmanı baştan kurulsun (perdedeki sorunun aynısı)
      a.style.display = "none";
      void a.offsetWidth;
      a.style.display = "";
    });
    depo.sil("ftb-gecis");
  });

  /* ---------- Telefonda geri tuşu tam ekran pencereyi kapatır, sayfadan çıkarmaz ---------- */

  // Pencere açılınca çağrılır; dönen işlev pencere kapanırken çağrılır (nasıl kapandığı fark etmez)
  const pencereler = [];
  let yokSay = 0; // pencere başka yolla kapandı, geçmişteki adımını biz geri alıyoruz
  FTB.geriKapat = (kapat) => {
    if (!matchMedia("(max-width: 809px)").matches) return () => {};
    const pencere = { kapat };
    try {
      history.pushState(history.state, "", location.href);
    } catch (e) {
      return () => {};
    }
    pencereler.push(pencere);
    return () => {
      const i = pencereler.indexOf(pencere);
      if (i < 0) return; // geri tuşuyla kapandı
      pencereler.splice(i, 1);
      yokSay++;
      history.back();
    };
  };
  addEventListener("popstate", () => {
    if (yokSay) return void yokSay--;
    const pencere = pencereler.pop();
    if (pencere) pencere.kapat();
  });

  /* ---------- Menü: aşağı kaydırınca saklan, yukarı kaydırınca ya da fare üstteyken göster ---------- */

  const menu = document.querySelector(".menu");
  if (menu) {
    let sonY = scrollY;
    let kaydirGizle = false;
    let fareUstte = false;
    const uygula = () => menu.classList.toggle("sakli", kaydirGizle && !fareUstte && !menu.classList.contains("acik"));
    addEventListener(
      "scroll",
      () => {
        const y = scrollY;
        const fark = y - sonY;
        if (y < 80) kaydirGizle = false;
        else if (fark > 4) kaydirGizle = true;
        else if (fark < -4) kaydirGizle = false;
        sonY = y;
        uygula();
      },
      { passive: true }
    );
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const yeni = e.clientY < 90;
        if (yeni === fareUstte) return;
        fareUstte = yeni;
        uygula();
      },
      { passive: true }
    );
  }

  /* ---------- Telefon menüsü: üç çizgiye basınca ekran bulanıklaşır, yazılar gelir ---------- */

  const telefon = matchMedia("(max-width: 809px)");
  const tamMenu = document.getElementById("tam-menu");
  const menuDugmesi = document.querySelector(".menu__ac");
  if (tamMenu && menuDugmesi) {
    const menuyuAyarla = (acik) => {
      if (acik === menu.classList.contains("acik")) return;
      menu.classList.toggle("acik", acik);
      tamMenu.classList.toggle("acik", acik);
      tamMenu.inert = !acik;
      menuDugmesi.setAttribute("aria-expanded", String(acik));
      document.documentElement.style.overflow = acik ? "hidden" : "";
    };
    menuDugmesi.addEventListener("click", () => menuyuAyarla(!menu.classList.contains("acik")));
    tamMenu.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      // Bulunduğumuz sayfanın adı ya da boşluk: menü kapanır
      if (a && a.getAttribute("aria-current") === "page") {
        e.preventDefault();
        menuyuAyarla(false);
        scrollTo({ top: 0, behavior: azHareket ? "auto" : "smooth" });
      } else if (!e.target.closest("a, button")) menuyuAyarla(false);
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !menu.classList.contains("acik")) return;
      menuyuAyarla(false);
      menuDugmesi.focus();
    });
    // Geri tuşuyla dönünce ya da ekran genişleyince açık kalmasın
    addEventListener("pageshow", (e) => e.persisted && menuyuAyarla(false));
    telefon.addEventListener("change", () => menuyuAyarla(false));
  }

  /* ---------- Telefonda tarayıcının saat ve adres çubukları sayfanın rengini alır ---------- */

  // Kapak ekrandayken kapağın üst rengi, tam ekran bir pencere açıkken onun zemini, diğer yerlerde beyaz
  const ustRenk = document.body.style.getPropertyValue("--ust");
  const cubukMeta = document.querySelector('meta[name="theme-color"][media]');
  const cubukKapak = document.querySelector(".kapak, .ana-gorsel");
  let kapakGorunur = cubukKapak ? cubukKapak.getBoundingClientRect().bottom > 0 : false;
  let cubukSimdi = ustRenk;
  FTB.cubuk = () => {
    if (!ustRenk || !cubukMeta) return;
    const pencere = [...document.querySelectorAll("[data-cubuk]")].pop();
    const renk = pencere ? pencere.dataset.cubuk : kapakGorunur ? ustRenk : "#ffffff";
    if (renk === cubukSimdi) return;
    cubukSimdi = renk;
    cubukMeta.content = renk;
    document.body.style.setProperty("--ust", renk);
  };
  if (ustRenk && cubukKapak) {
    let cubukGoz = null;
    const cubukIzle = () => {
      if (cubukGoz) {
        cubukGoz.disconnect();
        cubukGoz = null;
      }
      if (!telefon.matches) return;
      cubukGoz = new IntersectionObserver(
        (entries) => {
          kapakGorunur = entries[0].isIntersecting;
          FTB.cubuk();
        },
        { threshold: 0 }
      );
      cubukGoz.observe(cubukKapak);
    };
    telefon.addEventListener("change", cubukIzle);
    cubukIzle();
  }
  FTB.cubuk();

  // Telefonda ana sayfa kapağına dokununca sayfa bir sonraki bölüme kayar
  const anaKapak = document.querySelector(".kapak");
  if (anaKapak)
    anaKapak.addEventListener("click", (e) => {
      if (!telefon.matches || e.target.closest("a, button")) return;
      scrollTo({ top: anaKapak.offsetHeight, behavior: azHareket ? "auto" : "smooth" });
    });

  /* ---------- Fare parallax'ı ---------- */

  const darEkran = matchMedia("(max-width: 1199px)");
  const katmanlar = [...document.querySelectorAll("[data-derinlik]")].map((el) => ({
    el,
    bolum: el.parentElement,
    altKatman: el.classList.contains("alt-bilgi__katman"),
    d: parseFloat(el.dataset.derinlik),
    kaydirma: el.dataset.kaydirma !== "0",
    solma: el.hasAttribute("data-solma"),
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  }));
  let nx = 0;
  let ny = 0;
  let egimVar = false;
  let ekranW = innerWidth || 1;
  let ekranH = innerHeight || 1;
  let uyandirParallax = () => {};

  // Katmanların ve ışık toplarının bulunduğu bölüm ekranda değilken hesap da animasyon da durur
  const gorunen = new Set();
  const gorununce = [];
  const gozlenen = new Set();
  const goz = new IntersectionObserver(
    (g) => {
      for (const o of g) {
        gorunen[o.isIntersecting ? "add" : "delete"](o.target);
        o.target.classList.toggle("uzakta", !o.isIntersecting);
      }
      gorununce.forEach((f) => f());
    },
    {}
  );
  const bolumuIzle = (b) => {
    if (!b || gozlenen.has(b)) return;
    gozlenen.add(b);
    goz.observe(b);
  };
  katmanlar.forEach((k) => bolumuIzle(k.bolum));

  if (katmanlar.length && !azHareket) {
    let once = performance.now();
    let istek = 0;
    const SERT = 50,
      SONUM = 18,
      KUTLE = 0.6;
    const kare = (simdi) => {
      istek = 0;
      if (document.hidden || !gorunen.size) return;
      const dt = Math.min((simdi - once) / 1000, 1 / 30);
      once = simdi;
      const y = scrollY;
      const s = Math.min(Math.max(y, 0), 0.6 * ekranH);
      const tel = telefon.matches;
      const dar = darEkran.matches;
      let hareketVar = false;
      for (const k of katmanlar) {
        if (!gorunen.has(k.bolum)) continue;
        if (k.altKatman && dar) continue;
        // Telefonda dev yazı kenardan kenara: yana az oynar ki harfler taşmasın, dikeyde geyikle (80) birlikte oynar ki arkasında kalsın
        const dev = k.solma && tel;
        const tx = -nx * (dev ? k.d * 0.35 : k.d);
        const ty = -ny * (dev ? 80 : k.d) * 0.6;
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          k.vx += ((-SERT * (k.x - tx) - SONUM * k.vx) / KUTLE) * h;
          k.vy += ((-SERT * (k.y - ty) - SONUM * k.vy) / KUTLE) * h;
          k.x += k.vx * h;
          k.y += k.vy * h;
        }
        if (Math.abs(k.x - tx) < 0.01 && Math.abs(k.y - ty) < 0.01 && Math.abs(k.vx) < 0.01 && Math.abs(k.vy) < 0.01) {
          k.x = tx;
          k.y = ty;
          k.vx = 0;
          k.vy = 0;
        } else hareketVar = true;
        // Aşağı kaydırdıkça öndeki katmanlar daha hızlı yukarı kayar, arkadakiler geride kalır
        const ky = k.kaydirma ? (s * (k.d - 60)) / 450 : 0;
        const yer = "translate3d(" + k.x.toFixed(2) + "px," + (k.y - ky).toFixed(2) + "px,0)";
        if (yer !== k.yer) k.el.style.transform = k.yer = yer;
        if (!k.solma) continue;
        const solma = Math.max(0, 1 - y / (0.55 * ekranH)).toFixed(3);
        if (solma !== k.opak) k.el.style.opacity = k.opak = solma;
      }
      if (hareketVar && gorunen.size && !document.hidden) istek = requestAnimationFrame(kare);
    };
    uyandirParallax = () => {
      if (istek || !gorunen.size || document.hidden) return;
      once = performance.now();
      istek = requestAnimationFrame(kare);
    };
    gorununce.push(uyandirParallax);
    addEventListener(
      "pointermove",
      (e) => {
        if (egimVar && e.pointerType === "touch") return;
        nx = e.clientX / ekranW - 0.5;
        ny = e.clientY / ekranH - 0.5;
        uyandirParallax();
      },
      { passive: true }
    );
    addEventListener("scroll", uyandirParallax, { passive: true });
    addEventListener(
      "resize",
      () => {
        ekranW = innerWidth || 1;
        ekranH = innerHeight || 1;
        uyandirParallax();
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(istek);
        istek = 0;
      } else uyandirParallax();
    });
  }

  /* ---------- Telefonda parallax: telefonu eğince katmanlar kayar ---------- */

  // Telefonu eğme, kapaktaki "Derinlik için dokun" düğmesine basılınca başlar. iPhone ayrıca kendi iznini ister ve bunu ancak bir dokunuşta sorar.
  // İzin verilmezse katmanlar yalnızca kaydırdıkça hareket eder.
  if (document.querySelector(".kapak") && !azHareket && window.DeviceOrientationEvent && matchMedia("(pointer: coarse)").matches) {
    const EN_COK = 18; // bu kadar derece eğince katmanlar en uca gelir
    const RAD = Math.PI / 180;
    const sinirla = (v) => Math.max(-0.5, Math.min(0.5, v));
    const fark = (a, b) => ((((a - b + 180) % 360) + 360) % 360) - 180;
    let orta = null; // telefonun ilk tutuluşu; tutuş değişirse yavaşça yeni tutuşa kayar
    const egildi = (e) => {
      if (e.beta === null || e.gamma === null) return;
      egimVar = true;
      // Yer çekiminin ekrana göre yönü (telefon dik tutulunca gamma tek başına sıçrar)
      const b = e.beta * RAD;
      const g = e.gamma * RAD;
      const sagX = Math.cos(b) * Math.sin(g);
      const ustY = Math.sin(b);
      const aci = (((screen.orientation && screen.orientation.angle) || 0) * Math.PI) / 180;
      const x = sagX * Math.cos(aci) + ustY * Math.sin(aci);
      const y = ustY * Math.cos(aci) - sagX * Math.sin(aci);
      const yan = Math.asin(Math.max(-1, Math.min(1, x))) / RAD;
      const on = Math.atan2(y, Math.cos(b) * Math.cos(g)) / RAD;
      if (!orta || orta.aci !== aci) orta = { yan, on, aci };
      orta.yan += (yan - orta.yan) * 0.004;
      orta.on += fark(on, orta.on) * 0.004;
      nx = sinirla((yan - orta.yan) / (2 * EN_COK));
      ny = sinirla(fark(on, orta.on) / (2 * EN_COK));
      uyandirParallax();
    };
    const dinle = () => {
      removeEventListener("deviceorientation", egildi);
      addEventListener("deviceorientation", egildi);
    };
    const izinIste = DeviceOrientationEvent.requestPermission;
    const dugme = document.querySelector(".kapak__derinlik");
    // Android'de tarayıcı ya hiç izin istemez ya da sormadan "granted" döner; ikisinde de önce düğmeye dokunulmasını bekleriz
    const sor = () => (typeof izinIste === "function" ? izinIste.call(DeviceOrientationEvent) : Promise.resolve("granted"));
    const dugmeyiGoster = async () => {
      if (!dugme || depo.oku("ftb-derinlik")) return;
      await bekle(600);
      dugme.hidden = false;
      dugme.addEventListener("click", () => {
        sor()
          .then((c) => {
            if (c === "denied") return; // bazı Android sürümleri "prompt" döner, sensör yine çalışabilir
            dinle();
            depo.yaz("ftb-derinlik-onay", "1", true);
          })
          .catch(() => {})
          .then(() => {
            depo.yaz("ftb-derinlik", "1");
            dugme.classList.add("gitti");
            setTimeout(() => (dugme.hidden = true), 400);
          });
      });
    };
    // Daha önce onaylandıysa Android'de doğrudan başlar; iPhone yeni sekmede dokunuş ister, o zaman düğme yine çıkar.
    // Düğme yalnızca telefon görünümünde var; Android tablette eğme doğrudan çalışır.
    if (depo.oku("ftb-derinlik-onay", true) || !telefon.matches) sor().then((c) => c !== "denied" && dinle(), dugmeyiGoster);
    else dugmeyiGoster();
  }

  /* ---------- Işık topları ---------- */

  const GIT_GEL = "ease-in-out";
  const adimlar = (ozellik, degerler) => degerler.map((d) => ({ [ozellik]: d, easing: GIT_GEL }));
  const isikGruplari = [];
  for (const kap of document.querySelectorAll(".isiklar")) {
    const o = kap.dataset;
    const R = mulberry32(+o.tohum);
    const bolum = (kap.closest("[data-derinlik]") && kap.closest("[data-derinlik]").parentElement) || kap.closest(".alt-bilgi__sahne");
    if (bolum) bolumuIzle(bolum);
    const grupCanli = [];
    const parca = document.createDocumentFragment();
    for (let i = 0; i < +o.adet; i++) {
      const b = +o.boyut * (0.45 + R() * 0.75);
      const x = R() * 100;
      const y = +o.ust + R() * (+o.alt - +o.ust);
      const dx = (R() - 0.5) * 70;
      const dy = (R() - 0.5) * 50;
      const sure = 7 + R() * 9;
      const yanma = 2.2 + R() * 3.5;
      const gecikme = R() * 2;
      const tepe = +o.parlaklik * (0.55 + R() * 0.45);

      const dis = document.createElement("span");
      dis.className = "isik";
      dis.style.cssText = `left:${x}%;top:${y}%;width:${b}px;height:${b}px;margin:${-b / 2}px 0 0 ${-b / 2}px;opacity:.3`;
      const ic = document.createElement("span");
      ic.style.cssText = `position:absolute;inset:-85%;border-radius:50%;background:radial-gradient(circle,#FFFBE0 0%,${o.renk} 26%,rgba(0,0,0,0) 72%)`;
      dis.appendChild(ic);
      parca.appendChild(dis);
      if (azHareket) continue;

      const ortak = { iterations: Infinity, delay: gecikme * 1000 };
      // üç hareket de aynı öğede: her ışık topu tek katman
      const a1 = dis.animate(adimlar("transform", [0, dx, -0.6 * dx, 0].map((v) => `translateX(${v}px)`)), { ...ortak, duration: sure * 1000 });
      const a2 = dis.animate(adimlar("translate", [0, dy, -0.8 * dy, 0].map((v) => `0px ${v}px`)), { ...ortak, duration: sure * 1200 });
      // yanıp sönme, sonra yanmanın 0.4'ü kadar bekleme
      const parlama = adimlar("opacity", [0.3, tepe, 0.35, tepe, 0.3]).map((k, n) => ({ ...k, offset: (n * 0.25) / 1.4 }));
      const a3 = dis.animate([...parlama, { opacity: 0.3, offset: 1 }], { ...ortak, duration: yanma * 1400 });
      if (bolum) {
        a1.pause();
        a2.pause();
        a3.pause();
      }
      grupCanli.push(a1, a2, a3);
    }
    kap.appendChild(parca);
    if (grupCanli.length) isikGruplari.push({ bolum, canli: grupCanli, calisiyor: !bolum });
  }
  if (isikGruplari.length) {
    const isiklariGuncelle = () => {
      const gizli = document.hidden;
      for (const g of isikGruplari) {
        const ac = !gizli && (!g.bolum || gorunen.has(g.bolum));
        if (ac === g.calisiyor) continue;
        g.calisiyor = ac;
        g.canli.forEach((a) => (ac ? a.play() : a.pause()));
      }
    };
    gorununce.push(isiklariGuncelle);
    document.addEventListener("visibilitychange", isiklariGuncelle);
    isiklariGuncelle();
  }

  /* ---------- Geyik kafalarının dönme noktası ---------- */

  const kafalar = [...document.querySelectorAll(".geyik-kafa")];
  function donmeNoktalari() {
    const olculer = kafalar.map((el) => [el, el.dataset.pivot.split(",").map(Number), el.offsetWidth, el.offsetHeight]);
    for (const [el, [px, py], W, H] of olculer) {
      const s = Math.max(W / 1600, H / 1130);
      const iw = 1600 * s,
        ih = 1130 * s;
      el.style.transformOrigin = (W - iw) / 2 + px * iw + "px " + ((H - ih) / 2 + py * ih) + "px";
    }
  }
  if (kafalar.length) {
    donmeNoktalari();
    let kafaRaf = 0;
    addEventListener(
      "resize",
      () => {
        if (kafaRaf) return;
        kafaRaf = requestAnimationFrame(() => {
          kafaRaf = 0;
          donmeNoktalari();
        });
      },
      { passive: true }
    );
  }

  /* ---------- Harf harf ve satır satır gelen yazılar ---------- */

  // Başlıklar: her harf aşağıdan yaylanarak gelir. Yay: 0,7 sn, sekme 0,35.
  const HARF_YAYI = (() => {
    const z = 0.65,
      w = 14.84,
      wd = w * Math.sqrt(1 - z * z),
      sure = 0.7;
    const n = [];
    for (let i = 0; i <= 44; i++) {
      const t = (i / 44) * sure;
      n.push((1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))).toFixed(4));
    }
    n[44] = "1";
    const egri = "linear(" + n.join(",") + ")";
    return { sure: sure * 1000, egri: window.CSS && CSS.supports("transition-timing-function", egri) ? egri : "cubic-bezier(.34,1.4,.64,1)" };
  })();

  const bekleyenYazilar = new Set();
  FTB.yazilariBitir = () => [...bekleyenYazilar].forEach((bitir) => bitir());

  function yaziyiBol(el, harfHarf) {
    const asil = [...el.childNodes];
    const parcalar = [];
    const kapla = (metin, ust) => {
      const s = document.createElement("span");
      s.style.display = "inline-block";
      if (metin) s.textContent = metin;
      ust.appendChild(s);
      return s;
    };
    const yeni = document.createDocumentFragment();
    for (const bolum of el.textContent.split(/(\s+)/)) {
      if (!bolum) continue;
      if (/^\s+$/.test(bolum)) {
        yeni.append(" ");
        continue;
      }
      const kelime = kapla(harfHarf ? "" : bolum, yeni);
      kelime.style.whiteSpace = "nowrap";
      if (harfHarf) for (const h of bolum) parcalar.push(kapla(h, kelime));
      else parcalar.push(kelime);
    }
    el.setAttribute("aria-label", el.textContent.trim());
    el.replaceChildren(yeni);
    return {
      parcalar,
      geriAl: () => {
        el.replaceChildren(...asil);
        el.removeAttribute("aria-label");
      },
    };
  }

  const inceImlec = matchMedia("(pointer: fine)").matches;
  const YAZI_ETKISI = {
    harf: {
      harfHarf: true,
      bas: inceImlec
        ? { opacity: 0, transform: "translateY(60px) scale(.6) rotate(-8deg)", filter: "blur(8px)" }
        : { opacity: 0, transform: "translateY(60px) scale(.6) rotate(-8deg)" },
      son: inceImlec ? { opacity: 1, transform: "none", filter: "blur(0px)" } : { opacity: 1, transform: "none" },
      sure: HARF_YAYI.sure,
      egri: HARF_YAYI.egri,
      gecikme: 0,
      ara: 50,
    },
    satir: {
      bas: inceImlec ? { opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" } : { opacity: 0, transform: "translateY(18px)" },
      son: inceImlec ? { opacity: 1, transform: "none", filter: "blur(0px)" } : { opacity: 1, transform: "none" },
      sure: 900,
      egri: YUMUSAK,
      gecikme: 600,
      ara: 50,
    },
    solma: { bas: { opacity: 0 }, son: { opacity: 1 }, sure: 800, egri: YUMUSAK, gecikme: 100, ara: 100 },
  };

  function yaziOynat(el) {
    const t = YAZI_ETKISI[el.dataset.yazi];
    const { parcalar, geriAl } = yaziyiBol(el, t.harfHarf);
    // Önce bütün satır konumlarını oku, sonra animasyonları başlat (layout thrashing olmasın)
    let sira = -1,
      ust = null;
    const siralar = parcalar.map((p, i) => {
      if (t.harfHarf) return i;
      const top = p.offsetTop;
      if (ust === null || Math.abs(top - ust) > 4) {
        sira++; // yeni satır
        ust = top;
      }
      return sira;
    });
    const hareketler = parcalar.map((p, i) =>
      p.animate([t.bas, t.son], { duration: t.sure, easing: t.egri, delay: t.gecikme + siralar[i] * t.ara, fill: "both" })
    );
    const bitir = () => {
      if (!bekleyenYazilar.delete(bitir)) return;
      hareketler.forEach((a) => a.cancel());
      geriAl();
    };
    bekleyenYazilar.add(bitir);
    el.classList.add("geldi");
    Promise.all(hareketler.map((a) => a.finished)).then(bitir, () => {});
  }

  if (!azHareket) {
    const gozcu = new IntersectionObserver(
      (kayitlar) => {
        for (const k of kayitlar)
          if (k.isIntersecting) {
            gozcu.unobserve(k.target);
            yaziOynat(k.target);
          }
      },
      { threshold: 0.5 }
    );
    const baslat = () =>
      document.querySelectorAll("[data-yazi]").forEach((el) => {
        // telefonda kart başlıkları beklemeden görünür
        if (el.closest(".kart") && matchMedia("(max-width: 809px)").matches) return el.classList.add("geldi");
        gozcu.observe(el);
      });
    if (document.fonts) Promise.race([document.fonts.ready, bekle(600)]).then(baslat);
    else baslat();
  }

  // Görsel ekrana gelince yukarıdan aşağıya açılır (perde gibi)
  FTB.perdeAcilisi = (ic, dis, { margin = "0px", basla } = {}) => {
    // telefonda görseller perde gibi açılmaz, doğrudan görünür (kaydırırken yük olmasın)
    if (azHareket || matchMedia("(max-width: 809px)").matches) return basla && basla();
    ic.style.clipPath = "inset(0% 0% 100% 0%)";
    ic.style.opacity = "0.2";
    const gozcu = new IntersectionObserver(
      (k) => {
        if (!k.some((x) => x.isIntersecting)) return;
        gozcu.disconnect();
        ic.style.clipPath = "";
        ic.style.opacity = "";
        const uzun = { duration: 1600, easing: YUMUSAK };
        ic.animate([{ clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }], uzun);
        ic.animate([{ translate: "0px 24px" }, { translate: "0px 0px" }], uzun);
        ic.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 1200, easing: "ease-out" });
        basla && basla();
      },
      { rootMargin: margin }
    );
    gozcu.observe(dis);
  };

  /* ---------- Fare üstüne gelince süzülme (düğme, portre, iletişim kutusu) ---------- */

  document.querySelectorAll("[data-suzul]").forEach((el) => {
    if (azHareket) return;
    const [boy, egim] = el.dataset.suzul.split(",").map(Number);
    let hareket = null;
    const k = (y, r) => ({ translate: `0px ${y}px`, rotate: r + "deg" });
    el.addEventListener("mouseenter", () => {
      hareket && hareket.cancel();
      hareket = el.animate([k(0, 0), k(-boy / 2, -egim), k(-boy, 0), k(-boy / 2, egim), k(0, 0)], {
        duration: 2400,
        iterations: Infinity,
        easing: "ease-in-out",
      });
    });
    el.addEventListener("mouseleave", () => {
      if (!hareket) return;
      const s = getComputedStyle(el);
      const t = s.translate !== "none" ? s.translate : "0px 0px";
      const r = s.rotate !== "none" ? s.rotate : "0deg";
      hareket.cancel();
      hareket = null;
      el.animate([{ translate: t, rotate: r }, k(0, 0)], { duration: 600, easing: YUMUSAK });
    });
  });

  /* ---------- Kapak: PORTFOLIO düşüşü ve kaydırma ipucu ---------- */

  const baslik = document.querySelector(".kapak__baslik");
  if (baslik && !siteIcinden && !azHareket) {
    baslik.style.transform = "translateY(-900px)";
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
    document.querySelector(".kapak__ust-satir").animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 800, delay: 2400, easing: YUMUSAK, fill: "both" }
    );
  }

  const ipucu = document.querySelector(".kapak__ipucu");
  if (ipucu) {
    const k = () => ipucu.classList.toggle("gizlendi", scrollY > 40);
    addEventListener("scroll", k, { passive: true });
    k();
  }

  /* ---------- Karartma: fare bir görselin üstündeyken geri kalan her şey biraz kararır ---------- */

  let karartma = null;
  let karartmaKutu = null;
  let karartmaRaf = 0;
  let karartmaSon = "";

  function karartmaGuncelle() {
    if (!karartma || !karartmaKutu) return;
    const rect = karartmaKutu.getBoundingClientRect();
    const x = Math.round(rect.left);
    const y = Math.round(rect.top);
    const X = Math.round(rect.right);
    const Y = Math.round(rect.bottom);
    const W = Math.round(innerWidth);
    const H = Math.round(innerHeight);
    const anahtar = `${x},${y},${X},${Y},${W},${H}`;
    if (anahtar === karartmaSon) return;
    karartmaSon = anahtar;
    const r = 10;
    const delik = `M${x + r} ${y}H${X - r}A${r} ${r} 0 0 1 ${X} ${y + r}V${Y - r}A${r} ${r} 0 0 1 ${X - r} ${Y}H${x + r}A${r} ${r} 0 0 1 ${x} ${Y - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    karartma.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z ${delik}")`;
  }

  function karartmaTetikle() {
    if (!karartma || !karartmaKutu || karartmaRaf) return;
    karartmaRaf = requestAnimationFrame(() => {
      karartmaRaf = 0;
      karartmaGuncelle();
    });
  }

  FTB.karartmaAc = (kutu) => {
    if (azHareket || gecisSuruyor) return;
    if (document.body.dataset.sayfa === "eser") return; // eser sayfalarında karartma yok, yalnızca galeride
    if (!karartma) {
      karartma = document.createElement("div");
      karartma.className = "karartma";
      document.body.appendChild(karartma);
      addEventListener("scroll", karartmaTetikle, { passive: true });
      addEventListener("resize", karartmaTetikle, { passive: true });
    }
    karartmaKutu = kutu;
    karartmaSon = "";
    cancelAnimationFrame(karartmaRaf);
    karartmaRaf = 0;
    karartmaGuncelle();
    requestAnimationFrame(() => karartma && (karartma.style.opacity = "0.25"));
  };

  FTB.karartmaKapat = (hemen) => {
    cancelAnimationFrame(karartmaRaf);
    karartmaRaf = 0;
    karartmaKutu = null;
    karartmaSon = "";
    removeEventListener("scroll", karartmaTetikle);
    removeEventListener("resize", karartmaTetikle);
    const k = karartma;
    karartma = null;
    if (!k) return;
    if (hemen) return k.remove();
    k.style.opacity = "0";
    setTimeout(() => k.remove(), 400);
  };

  // Farenin kutu içindeki yeri: -1 … 1
  FTB.fareYeri = (e, kutu) => {
    const r = kutu.getBoundingClientRect();
    const s = (v) => Math.max(-1, Math.min(1, v));
    return [s(((e.clientX - r.left) / r.width) * 2 - 1), s(((e.clientY - r.top) / r.height) * 2 - 1)];
  };

  /* ---------- Galeri kartları: karartma ve görselin içinde hafif kayma ---------- */

  const KART_KAYMA = 14;
  const kartlar = [...document.querySelectorAll(".kart")];
  let kartRectSurum = 0;
  if (kartlar.length) {
    const boz = () => kartRectSurum++;
    addEventListener("scroll", boz, { passive: true });
    addEventListener("resize", boz, { passive: true });
  }
  kartlar.forEach((kart) => {
    const kutu = kart.querySelector(".kart__gorsel");
    const img = kutu.querySelector("img");
    let rect = null;
    let rectSurum = -1;
    let fareRaf = 0;
    let sonX = 0;
    let sonY = 0;
    const sinirla = (v) => Math.max(-1, Math.min(1, v));
    const rectAl = () => {
      if (!rect || rectSurum !== kartRectSurum) {
        rect = kutu.getBoundingClientRect();
        rectSurum = kartRectSurum;
      }
      return rect;
    };
    kart.addEventListener("mouseenter", () => {
      rect = kutu.getBoundingClientRect();
      rectSurum = kartRectSurum;
      FTB.karartmaAc(kutu);
    });
    kart.addEventListener("mousemove", (e) => {
      if (azHareket) return;
      sonX = e.clientX;
      sonY = e.clientY;
      if (fareRaf) return;
      fareRaf = requestAnimationFrame(() => {
        fareRaf = 0;
        const r = rectAl();
        if (!r.width || !r.height) return;
        const x = sinirla(((sonX - r.left) / r.width) * 2 - 1);
        const y = sinirla(((sonY - r.top) / r.height) * 2 - 1);
        const buyume = 1 + (KART_KAYMA * 2.4) / Math.min(r.width, r.height);
        img.style.transition = `translate .5s ${YUMUSAK}, scale .5s ${YUMUSAK}`;
        img.style.translate = -x * KART_KAYMA + "px " + -y * KART_KAYMA + "px";
        img.style.scale = String(buyume);
      });
    });
    kart.addEventListener("mouseleave", () => {
      cancelAnimationFrame(fareRaf);
      fareRaf = 0;
      rect = null;
      FTB.karartmaKapat();
      img.style.transition = `translate .7s ${YUMUSAK}, scale .7s ${YUMUSAK}`;
      img.style.translate = "0px 0px";
      img.style.scale = "1";
    });
  });

  /* ---------- İmleç: koyu zeminde koyu set, açık zeminde açık set ---------- */

  if (inceImlec) {
    let imlecHedefi = null;
    let imlecBekliyor = false;
    addEventListener(
      "mouseover",
      (e) => {
        imlecHedefi = e.target;
        if (imlecBekliyor) return;
        imlecBekliyor = true;
        requestAnimationFrame(() => {
          imlecBekliyor = false;
          let koyu = false;
          for (let el = imlecHedefi; el && el !== document.documentElement; el = el.parentElement) {
            const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
            const p = m ? m[1].split(",").map(parseFloat) : null;
            if (!p || (p.length > 3 && p[3] <= 0.5)) continue;
            koyu = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255 < 0.45;
            break;
          }
          document.documentElement.classList.toggle("imlec-koyu", koyu);
        });
      },
      { passive: true }
    );
  }

  /* ---------- Tıklayınca ateş böcekleri ---------- */

  if (!azHareket)
    addEventListener("pointerdown", (e) => {
      const frag = document.createDocumentFragment();
      const ogeler = [];
      for (let i = 0; i < 3; i++) {
        const b = 3 + Math.random() * 3;
        const n = document.createElement("span");
        n.className = "ates-bocegi";
        n.style.cssText = `left:${e.clientX - b / 2}px;top:${e.clientY - b / 2}px;width:${b}px;height:${b}px;box-shadow:0 0 ${b * 2.5}px ${b * 0.8}px #F3E38A`;
        frag.appendChild(n);
        ogeler.push(n);
      }
      document.body.appendChild(frag);
      ogeler.forEach((n, i) => {
        const dx = (Math.random() - 0.5) * 90;
        const dy = -(30 + Math.random() * 80);
        const k = (x, y, s, o, offset) => ({ transform: `translate(${dx * x}px,${dy * y}px) scale(${s})`, opacity: o, offset });
        n.animate([k(0, 0, 0.6, 0, 0), k(0.3, 0.3, 1, 1, 0.2), k(0.7, 0.75, 0.9, 0.4, 0.55), k(1, 1, 0.6, 0, 1)], {
          duration: 1100 + Math.random() * 900,
          easing: "ease-out",
          delay: i * 40,
          fill: "both",
        }).finished.then(() => n.remove());
      });
    });

  /* ---------- Ana sayfa: Caravania gibi sahne sahne kaydırma ---------- */

  // Kapak, "Ben Furkan" ve alt bilgi birer sahnedir; tekerleğin bir tıkı sıradakine götürür (bilgisayarda).
  const ESIK = 50; // bu kadar kaydırmadan önce sayfa yerinden oynamaz (tekerleğin bir tıkı yaklaşık 100)
  const SURE = 850; // sahne geçişinin süresi (ms)
  const yumusat = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function sahneKaydirma(kap) {
    const uygun = window.matchMedia("(min-width: 1200px) and (pointer: fine)");
    const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
    let istek = 0;
    let toplam = 0;
    let sonOlay = 0;
    let sonBoy = 0;
    let sustur = false; // geçişten sonra dokunmatik yüzeyin süren kayması yeni geçiş başlatmasın
    let durakNo = -1;
    const kapali = (e) =>
      !uygun.matches ||
      azHareket.matches ||
      document.documentElement.style.overflow === "hidden" ||
      document.body.style.overflow === "hidden" ||
      !!(e && e.target instanceof Element && e.target.closest("[role=dialog]"));
    // Durulacak yerler: her sahnenin başı, ekrandan uzun sahnenin sonu ve sayfanın sonu (alt bilgi).
    const duraklar = () => {
      const el = kap;
      const ekran = window.innerHeight;
      const enAlt = document.documentElement.scrollHeight - ekran;
      const y = [];
      for (const c of Array.from(el.children)) {
        const r = c.getBoundingClientRect();
        if (r.height < 100) continue;
        y.push(r.top + window.scrollY);
        if (r.height > ekran + 8) y.push(r.bottom + window.scrollY - ekran);
      }
      y.push(enAlt);
      return y
        .map((v) => Math.round(Math.min(enAlt, Math.max(0, v))))
        .sort((a, b) => a - b)
        .filter((v, i, l) => !i || v - l[i - 1] > 8);
    };
    const git = (hedef) => {
      const bas = window.scrollY;
      let t0 = 0;
      cancelAnimationFrame(istek);
      const adim = (t) => {
        if (!t0) t0 = t;
        const o = Math.min(1, (t - t0) / SURE);
        window.scrollTo({ top: bas + (hedef - bas) * yumusat(o), behavior: "instant" });
        istek = o < 1 ? requestAnimationFrame(adim) : 0;
      };
      istek = requestAnimationFrame(adim);
    };
    const ilerle = (yon) => {
      const l = duraklar();
      const y = window.scrollY;
      const no = yon > 0 ? l.findIndex((v) => v > y + 8) : l.map((v) => v < y - 8).lastIndexOf(true);
      if (no < 0) return;
      durakNo = no;
      sustur = true;
      git(l[no]);
    };
    const tekerlek = (e) => {
      if (kapali(e) || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
      const ara = e.timeStamp - sonOlay;
      const boy = Math.abs(d);
      const hizlandi = boy > sonBoy + 15;
      sonOlay = e.timeStamp;
      sonBoy = boy;
      if (istek) return;
      if (sustur) {
        if (ara < 140 && !hizlandi && boy < 90) return;
        sustur = false;
        toplam = 0;
      }
      if (ara > 250 || toplam * d < 0) toplam = 0;
      toplam += d;
      if (Math.abs(toplam) < ESIK) return;
      const yon = Math.sign(toplam);
      toplam = 0;
      ilerle(yon);
    };
    const tus = (e) => {
      if (kapali(e) || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
      const h = e.target;
      if (h.closest && h.closest("input, textarea, select, [contenteditable=true]")) return;
      if (e.key === " " && h.closest && h.closest("button, a")) return;
      const yon =
        e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp" || e.key === " "
            ? -1
            : 0;
      if (!yon) return;
      e.preventDefault();
      if (!istek) ilerle(yon);
    };
    // Hangi sahnede durulduğunu hatırlar; pencere boyu değişince o sahneye yeniden oturur.
    let kaydiZaman = 0;
    const kaydi = () => {
      if (istek || kapali()) return;
      clearTimeout(kaydiZaman);
      kaydiZaman = window.setTimeout(() => {
        if (istek || kapali()) return;
        durakNo = duraklar().findIndex((v) => Math.abs(v - window.scrollY) < 4);
      }, 100);
    };
    let bekle = 0;
    const boyut = () => {
      const no = durakNo;
      clearTimeout(bekle);
      bekle = window.setTimeout(() => {
        const l = duraklar();
        if (!kapali() && no > 0 && no < l.length) window.scrollTo({ top: l[no], behavior: "instant" });
      }, 120);
    };
    addEventListener("wheel", tekerlek, { passive: false });
    window.addEventListener("keydown", tus);
    window.addEventListener("scroll", kaydi, { passive: true });
    window.addEventListener("resize", boyut);
  }
  if (document.body.dataset.sayfa === "ana") sahneKaydirma(document.querySelector("main"));

  /* ---------- Ses dosyası okuma ---------- */

  // Site dosyadan (çift tıklayarak) açıldıysa tarayıcı mp3'ü okutmaz; o zaman aynı sesin .mp3.js kopyası kullanılır.
  FTB.sesOku = (url) => {
    if (location.protocol !== "file:") return fetch(url).then((r) => r.arrayBuffer());
    return new Promise((oldu, olmadi) => {
      const s = document.createElement("script");
      s.src = url + ".js";
      s.onload = () => {
        const ham = atob(window.__ftbSesVerisi);
        const v = new Uint8Array(ham.length);
        for (let i = 0; i < ham.length; i++) v[i] = ham.charCodeAt(i);
        s.remove();
        oldu(v.buffer);
      };
      s.onerror = olmadi;
      document.head.appendChild(s);
    });
  };

  /* ---------- Orman sesi: dört ses üst üste, dikişsiz döngüde. Varsayılan kapalı, sayfa değişince sürer. ---------- */

  const sesDugmesi = document.querySelector(".ses-dugmesi");
  if (sesDugmesi) {
    const SESLER = { orman: 0.6, dere: 0.5, kuslar: 0.35, muzik: 0.5 };
    const SEVIYE = 0.1;
    const EN_AZ = 0.15;
    const kayit = (ad, deger) => {
      if (deger === undefined) return depo.oku(ad);
      depo.yaz(ad, deger);
    };
    let ctx = null,
      ana = null,
      acik = false,
      sus = 0;

    // Ana sayfada "Ben Furkan" bölümüne indikçe ses kısılır
    const hakkimdaBolum = document.getElementById("hakkimda-bolum");
    const kisma = () => {
      if (!hakkimdaBolum) return 1;
      const t = Math.max(0, Math.min(1, hakkimdaBolum.getBoundingClientRect().top / innerHeight));
      return EN_AZ + (1 - EN_AZ) * t * t;
    };

    function kur() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ana = ctx.createGain();
      ana.gain.value = 0;
      ana.connect(ctx.destination);
      if (!kayit("ftb-ses-basi")) kayit("ftb-ses-basi", String(Date.now()));
      const basi = +kayit("ftb-ses-basi") || Date.now();
      for (const ad in SESLER)
        FTB.sesOku(kok + "assets/ses/site/" + ad + ".mp3")
          .then((v) => ctx.decodeAudioData(v))
          .then((b) => {
            const s = ctx.createBufferSource();
            const g = ctx.createGain();
            s.buffer = b;
            s.loop = true;
            g.gain.setValueAtTime(0, ctx.currentTime);
            g.gain.linearRampToValueAtTime(SESLER[ad], ctx.currentTime + 1.5);
            s.connect(g).connect(ana);
            s.start(0, ((Date.now() - basi) / 1000) % b.duration); // önceki sayfada kaldığı yerden
          })
          .catch(() => {});
    }

    function ayarla(yeni) {
      acik = yeni;
      if (!acik && !ctx) return;
      if (!ctx) kur();
      clearTimeout(sus);
      if (acik) ctx.resume();
      else sus = setTimeout(() => ctx.suspend(), 1800);
      ana.gain.cancelScheduledValues(ctx.currentTime);
      ana.gain.setTargetAtTime(acik ? SEVIYE * kisma() : 0, ctx.currentTime, acik ? 0.7 : 0.35);
    }

    const ciz = () => {
      const v = window.__ftbVideoSes; // Caravania: ikon fragmanın sesini gösterir
      const a = v ? v.acik : acik;
      sesDugmesi.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>' +
        (a
          ? '<path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 5.5a9 9 0 0 1 0 13"/>'
          : '<path d="M17 9l5 6"/><path d="M22 9l-5 6"/>') +
        "</svg>";
      sesDugmesi.title = a ? "Sesi kapat" : "Sesi aç";
      sesDugmesi.setAttribute("aria-label", sesDugmesi.title);
    };
    sesDugmesi.addEventListener("click", () => {
      if (window.__ftbVideoSes) return window.__ftbVideoSes.degistir();
      ayarla(!acik);
      kayit("ftb-ses", acik ? "1" : "0");
      ciz();
    });
    addEventListener("ftb-video-ses", ciz);
    if (hakkimdaBolum) {
      let sesRaf = 0;
      addEventListener(
        "scroll",
        () => {
          if (!acik || !ctx || sesRaf) return;
          sesRaf = requestAnimationFrame(() => {
            sesRaf = 0;
            if (!acik || !ctx) return;
            ana.gain.cancelScheduledValues(ctx.currentTime);
            ana.gain.setTargetAtTime(SEVIYE * kisma(), ctx.currentTime, 0.2);
          });
        },
        { passive: true }
      );
    }
    // Önceki sayfada açıktıysa sürer. Tarayıcı izin vermezse ilk tıklamada başlar.
    if (kayit("ftb-ses") === "1" && document.body.dataset.sayfa !== "caravania") {
      ayarla(true);
      addEventListener("pointerdown", () => acik && ctx.resume(), { once: true });
    }
    ciz();
  }

  /* ---------- Başlat ---------- */

  if (document.getElementById("acilis")) acilisOynat();
})();
