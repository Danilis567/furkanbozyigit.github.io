/* Eser sayfaları: ana görselin büyüteci, katman yelpazesi ve katman penceresi, renk paleti,
   yakın plan kareleri, önce / sonra sürgüsü, iletişim kutusu, geri oku ve sayfa sonundaki "Diğer işler" kapısı. */

(function () {
  "use strict";

  const { azHareket, karartmaAc, karartmaKapat, perdeAcilisi, fareYeri, telefon, tamEkran, ikiParmak, enUstte, cubuk, CARPI } = window.FTB;
  const YUMUSAK = "cubic-bezier(0.22, 1, 0.36, 1)";
  const EGRI = "cubic-bezier(0.65, 0, 0.2, 1)";
  const anaKutu = document.getElementById("ana-gorsel");
  const anaImg = anaKutu.querySelector("img");
  const katmanKutusu = document.getElementById("katmanlar");

  function el(ad, stil, ust) {
    const n = document.createElement(ad);
    Object.assign(n.style, stil);
    if (ust) ust.appendChild(n);
    return n;
  }

  /* ---------- Büyüteç: fareyle hafif kayma, her tıklamada bir kademe yakınlaşma ---------- */

  const PARALLAX = 4; // yakınlaşma yokken kayma miktarı (px)

  // Görseli, fare nereye bakıyorsa oraya kaydırır. fx, fy: -1 … 1
  function yakinlastir(img, kutu, oran, fx, fy) {
    const r = kutu.getBoundingClientRect();
    const s = (1 + (PARALLAX * 2.4) / Math.min(r.width, r.height)) * oran;
    img.style.transformOrigin = "50% 50%";
    img.style.transition = `transform 0.6s ${YUMUSAK}`;
    img.style.transform = `translate(${(-fx * (s * r.width - r.width)) / 2}px, ${(-fy * (s * r.height - r.height)) / 2}px) scale(${s})`;
  }

  function buyutec(kutu, kademeler, karart) {
    const img = kutu.querySelector("img");
    let kademe = 0;
    const imlec = () => {
      if (kademeler.length > 1) kutu.style.cursor = kademe === kademeler.length - 1 ? "zoom-out" : "zoom-in";
    };
    const uygula = (e) => {
      yakinlastir(img, kutu, kademeler[kademe], ...fareYeri(e, kutu));
      imlec();
    };
    imlec();
    // Telefonda fare hareketleri yerine dokununca tam ekran açılır
    kutu.addEventListener("mousemove", (e) => {
      if (telefon.matches) return;
      if (!azHareket && !kutu.dataset.katmanAcik) uygula(e);
    });
    kutu.addEventListener("mouseenter", () => {
      if (karart && !kutu.dataset.katmanAcik && !telefon.matches) karartmaAc(kutu);
    });
    kutu.addEventListener("mouseleave", () => {
      if (karart) karartmaKapat();
      img.style.transition = `transform 0.6s ${YUMUSAK}`;
      img.style.transform = "";
      kademe = 0;
      imlec();
    });
    kutu.addEventListener("click", (e) => {
      if (telefon.matches) return void tamEkran(img);
      if (kutu.dataset.katmanAcik) return;
      kademe = (kademe + 1) % kademeler.length;
      uygula(e);
    });
  }

  buyutec(anaKutu, [1, 1.6, 2.3], true);
  document.querySelectorAll(".ana-gorsel, .yakin > div, .eski > div").forEach((kutu) => ikiParmak(kutu, kutu.querySelector("img")));

  // Yakın plan kareleri: ekrana gelince perde gibi açılır, içlerinde fareyle gezilir
  document.querySelectorAll(".yakin").forEach((dis) => {
    buyutec(dis.firstElementChild, [1], false);
    perdeAcilisi(dis.firstElementChild, dis);
  });

  /* ---------- Katman yelpazesi: çizimin katmanları çapraz dizilmiş paneller olarak ---------- */

  const ACI = 38; // panellerin dönme açısı (derece)
  const ARALIK = 150; // paneller arası mesafe (px)
  const ACIK_ARALIK = 190; // fare üstündeyken paneller arası mesafe (px)
  const DERINLIK = 1400; // perspektif (px)
  const SECILI_BUYUME = 1.08; // farenin üstündeki katmanın büyümesi
  const SUZULME = 7; // yukarı aşağı süzülme (px)
  const SUZULME_SURE = 3200; // bir süzülme turu (ms)
  const BIRLESIK_DERINLIK = [6, 14, 24, 38]; // birleşikken arka plandan ön plana kayma (px)
  const BIRLESME_SURE = 1100; // ms

  let penceredeKatman = false; // katman penceresi açık mı
  let birlesik = false;
  const paneller = katmanKutusu ? [...katmanKutusu.querySelectorAll(".katman-panel")] : [];

  function suzulmeyiBaslat(p) {
    if (p.suzulme || azHareket) return;
    const adimlar = [0, -SUZULME, 0, SUZULME * 0.6, 0].map((y) => ({ translate: `0px ${y}px`, easing: "ease-in-out" }));
    p.suzulme = p.animate(adimlar, { duration: SUZULME_SURE, iterations: Infinity });
  }

  function suzulmeyiDurdur(p) {
    if (!p.suzulme) return;
    const simdi = getComputedStyle(p).translate;
    p.suzulme.cancel();
    p.suzulme = null;
    // bulunduğu yerden yumuşakça yerine döner
    if (simdi && simdi !== "none")
      p.animate([{ translate: simdi }, { translate: "0px 0px" }], { duration: 400, easing: "ease-out" });
  }

  // Soldan sağa: en arka katman en solda, ön plan en sağda ve en önde
  function hedefler(acik, dx) {
    const n = paneller.length;
    return paneller.map((p, i) => {
      const x = katmanKutusu.clientWidth / 2 - p.offsetWidth / 2 + (i - (n - 1) / 2) * (acik ? ACIK_ARALIK : ARALIK) + dx;
      const y = katmanKutusu.clientHeight / 2 - p.offsetHeight / 2;
      const z = (i - (n - 1)) * 40;
      return { p, x, y, z, t: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ACI}deg)` };
    });
  }

  function yerlestir(acik) {
    if (!paneller.length) return;
    if (birlesik) return birlesikYerlestir(0, 0);
    // Önce ortalamak için kaymayı ölç (eğik paneller sola kayık görünür)
    const eski = paneller.map((p) => p.style.transform);
    paneller.forEach((p) => (p.style.transition = "none"));
    hedefler(acik, 0).forEach(({ p, t }) => (p.style.transform = t));
    const kr = katmanKutusu.getBoundingClientRect();
    let sol = Infinity,
      sag = -Infinity;
    paneller.forEach((p) => {
      const r = p.getBoundingClientRect();
      sol = Math.min(sol, r.left);
      sag = Math.max(sag, r.right);
    });
    const dx = kr.left + kr.width / 2 - (sol + sag) / 2;
    paneller.forEach((p, i) => (p.style.transform = eski[i]));
    void katmanKutusu.offsetWidth;
    hedefler(acik, dx).forEach(({ p, x, y, z, t }, i) => {
      suzulmeyiDurdur(p);
      Object.assign(p.style, {
        border: "",
        boxShadow: "",
        backgroundColor: "",
        transition: `transform 0.8s ${YUMUSAK}, filter 0.35s ease`,
        transform: t + " scale(1)",
        zIndex: String(10 + i),
        cursor: "pointer",
      });
      p.durus = { x, y, z, t };
      p.secili = false;
    });
  }

  // Farenin altındaki katman: sol kenarı fareye en yakın olan şerit
  function farenAltindaki(x) {
    let en = null,
      enSol = -Infinity;
    for (const p of paneller) {
      const r = p.getBoundingClientRect();
      if (r.left <= x && x <= r.right && r.left > enSol) {
        en = p;
        enSol = r.left;
      }
    }
    return en;
  }

  // Seçili katman parlak kalır, biraz büyür ve süzülür; diğerleri kararır
  function vurgula(secili) {
    paneller.forEach((p) => {
      p.style.filter = !secili || p === secili ? "brightness(1)" : "brightness(0.55)";
      const sec = p === secili;
      if (sec === !!p.secili) return;
      p.secili = sec;
      if (sec) suzulmeyiBaslat(p);
      else suzulmeyiDurdur(p);
      if (p.durus && !birlesik) p.style.transform = p.durus.t + ` scale(${sec ? SECILI_BUYUME : 1})`;
    });
  }

  // Katmanlar düzleşip üst üste biner ve bütün görseli doldurur
  function birlesikYerlestir(fx, fy, gecis) {
    const W = katmanKutusu.clientWidth,
      H = katmanKutusu.clientHeight;
    paneller.forEach((p, i) => {
      p.secili = false;
      suzulmeyiDurdur(p);
      const w = p.offsetWidth,
        h = p.offsetHeight;
      const s = Math.max(W / w, H / h) * 1.08;
      const d = BIRLESIK_DERINLIK[i] ?? 40;
      Object.assign(p.style, {
        transition: gecis
          ? `transform ${BIRLESME_SURE}ms ${EGRI}, border-color 0.6s ease, box-shadow 0.6s ease, background-color 0.6s ease, filter 0.35s ease`
          : "transform 0.25s ease-out",
        transform: `translate3d(${W / 2 - w / 2 - fx * d}px, ${H / 2 - h / 2 - fy * d * 0.6}px, 0px) scale(${s}) rotateY(0deg)`,
        borderColor: "transparent",
        boxShadow: "none",
        backgroundColor: "transparent",
        filter: "brightness(1)",
        cursor: "default",
      });
    });
  }

  function birlestir(yeni) {
    birlesik = yeni;
    if (birlesik) {
      katmanKutusu.querySelector(".katmanlar__ipucu").style.opacity = "0";
      birlesikYerlestir(0, 0, true);
    } else {
      yerlestir(false);
      paneller.forEach((p) => (p.style.transition = `transform ${BIRLESME_SURE}ms ${EGRI}, filter 0.35s ease`));
    }
  }

  // "Tıkla ve önizle": fare gelince kaybolur, sayfada 1 dakika hareket olmazsa yeniden belirir
  function ipucuKur() {
    const ipucu = katmanKutusu.querySelector(".katmanlar__ipucu");
    let zamanlayici = 0,
      gizleme = 0;
    const goster = () => {
      ipucu.style.opacity = "1";
      ipucu.style.filter = "blur(0px)";
    };
    const beklemeyiKur = () => {
      clearTimeout(zamanlayici);
      zamanlayici = setTimeout(goster, 60000);
    };
    katmanKutusu.addEventListener("mouseenter", () => {
      clearTimeout(gizleme);
      gizleme = setTimeout(() => {
        ipucu.style.opacity = "0";
        ipucu.style.filter = "blur(6px)";
        beklemeyiKur();
      }, 400);
    });
    katmanKutusu.addEventListener("mouseleave", () => {
      if (ipucu.style.opacity !== "0") clearTimeout(gizleme);
    });
    const hareket = () => {
      if (ipucu.style.opacity === "0") beklemeyiKur();
    };
    ["mousemove", "scroll", "keydown"].forEach((t) => addEventListener(t, hareket, { passive: true }));
  }

  // Katman ikonu: basınca katmanlar görselin üstünde açılıp çapraz dizilir, tekrar basınca birleşip görsele döner
  function katmanIkonu() {
    const d = el("button", { opacity: "0", transform: "scale(0.6)" }, anaKutu);
    d.className = "katman-ikonu";
    d.type = "button";
    d.title = "Katmanlar";
    d.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 12 10 5 10-5"/><path d="m2 16 10 5 10-5"/></svg>';
    let acik = false,
      kapaniyor = false;
    const goruntule = () => {
      document.getElementById("palet").style.visibility = acik ? "hidden" : "visible"; // renk çemberi yalnızca görsel için
      d.classList.toggle("acik", acik);
      d.setAttribute("aria-label", acik ? "Katmanları kapat" : "Katmanları göster");
    };
    d.addEventListener("click", (e) => {
      e.stopPropagation();
      if (telefon.matches) return yiginAc(!d.closest(".tam-ekran")); // kapaktaysa katmanlar kapağın kendi görüntüsünden ayrışır, önizlemedeyse düzleşip açılır
      if (kapaniyor) return; // kapanma animasyonu bitene kadar bekle
      acik = !acik;
      if (acik) {
        anaKutu.dataset.katmanAcik = "1";
        const W = katmanKutusu.clientWidth,
          H = katmanKutusu.clientHeight;
        paneller.forEach((p) => {
          p.style.transition = "none";
          p.style.opacity = "0";
          p.style.transform = `translate3d(${W / 2 - p.offsetWidth / 2}px, ${H / 2 - p.offsetHeight / 2}px, 0) scale(${W / p.offsetWidth})`;
        });
        katmanKutusu.style.opacity = "1";
        katmanKutusu.style.pointerEvents = "auto";
        setTimeout(() => {
          yerlestir(false);
          paneller.forEach((p, i) => {
            p.style.transition += `, opacity 0.6s ease ${i * 0.08}s`;
            p.style.transitionDelay = i * 0.08 + "s";
            p.style.opacity = "1";
          });
          setTimeout(() => paneller.forEach((p) => (p.style.transitionDelay = "0s")), 1200);
        }, 250);
        setTimeout(() => {
          const r = anaKutu.getBoundingClientRect();
          if (r.bottom > innerHeight || r.top < 0) scrollBy({ top: r.top - 90, behavior: "smooth" });
        }, 100);
      } else {
        // katmanlar birleşip görseli doldurur, sonra gerçek görsel geri gelir
        kapaniyor = true;
        setTimeout(() => (kapaniyor = false), BIRLESME_SURE + 750);
        katmanKutusu.style.pointerEvents = "none";
        delete anaKutu.dataset.katmanAcik;
        if (!birlesik) birlestir(true);
        setTimeout(() => (katmanKutusu.style.opacity = "0"), BIRLESME_SURE);
        setTimeout(() => {
          birlestir(false);
          paneller.forEach((p) => (p.style.opacity = "0"));
        }, BIRLESME_SURE + 700);
      }
      goruntule();
    });
    goruntule();
    // ana görsel yüklendikten sonra, renk çemberinden biraz sonra belirir
    const goster = () =>
      setTimeout(() => {
        d.style.opacity = "1";
        d.style.transform = "scale(1)";
      }, 1050);
    if (anaImg.complete) goster();
    else anaImg.addEventListener("load", goster, { once: true });
  }

  if (paneller.length) {
    yerlestir(false);
    ipucuKur();
    katmanIkonu();
    new ResizeObserver(() => yerlestir(false)).observe(katmanKutusu);
    katmanKutusu.addEventListener("mouseenter", () => {
      if (!birlesik) yerlestir(true);
    });
    katmanKutusu.addEventListener("mousemove", (e) => {
      e.stopPropagation();
      if (birlesik) birlesikYerlestir(...fareYeri(e, katmanKutusu));
      else if (!penceredeKatman) vurgula(farenAltindaki(e.clientX));
    });
    katmanKutusu.addEventListener("mouseleave", () => {
      if (penceredeKatman) return;
      yerlestir(false);
      vurgula(null);
    });
    katmanKutusu.addEventListener("click", (e) => {
      e.stopPropagation();
      const panel = birlesik ? null : farenAltindaki(e.clientX);
      if (panel) pencereAc(panel.querySelector("img"), panel, true);
    });
  }

  /* ---------- Telefonda katmanlar: tam ekranda üst üste dizilmiş eğik yığın; dokunulan katman düzleşip öne gelir ---------- */

  // kapaktan: kapağa dokunmadan basıldıysa katmanlar kapağın tam görünümünde başlar ve oradan ayrışır
  function yiginAc(kapaktan) {
    const sure = azHareket ? 1 : 900;
    const perde = el("div", {}, document.body);
    perde.className = "yigin" + (kapaktan ? " kapaktan" : "");
    perde.dataset.cubuk = "#0b1214";
    cubuk();
    const zemin = el("div", {}, perde); // koyu zemin: kapaktan açılırken yavaşça belirir
    zemin.className = "yigin__zemin";
    const beyazAlan = el("div", {}, perde);
    beyazAlan.className = "yigin__beyaz";
    perde.setAttribute("role", "dialog");
    perde.setAttribute("aria-modal", "true");
    perde.setAttribute("aria-label", "Katmanlar");
    const parcalar = paneller.map((p) => {
      const d = el("button", {}, perde);
      d.type = "button";
      d.className = "yigin__katman";
      d.setAttribute("aria-label", p.dataset.ad);
      const im = el("img", {}, d);
      im.src = p.querySelector("img").src;
      im.alt = "";
      ikiParmak(d, im, () => d.classList.contains("one")); // öne gelen katman da yakından incelenir
      return d;
    });
    const yazi = el("div", {}, perde);
    yazi.className = "yigin__yazi";
    const ad = el("strong", {}, yazi),
      alt = el("span", {}, yazi);
    const kapatma = el("button", {}, perde);
    kapatma.type = "button";
    kapatma.className = "kapat-dugmesi";
    kapatma.setAttribute("aria-label", "Kapat");
    kapatma.innerHTML = CARPI;

    // Öne gelen katmanın arkası beyaza boyanır; boya düğmeden yayılır
    const daire = el("button", {}, perde);
    daire.type = "button";
    daire.className = "yigin__daire";
    let beyaz = false;
    const beyazYap = (v) => {
      beyaz = v;
      perde.classList.toggle("beyaz", v);
      daire.setAttribute("aria-label", v ? "Arka planı şeffaf yap" : "Arka planı beyaz yap");
      perde.dataset.cubuk = v ? "#ffffff" : "#0b1214";
      cubuk();
    };
    beyazYap(false);
    parcalar.forEach((d) => {
      // Yakından bakarken de beyaz kalır
      d.firstChild.addEventListener("onizleme", ({ detail }) => {
        if (!detail || !beyaz) return;
        detail.perde.classList.add("beyaz");
        detail.perde.dataset.cubuk = "#ffffff";
        cubuk();
      });
    });

    let secili = -1,
      kapaniyor = false;
    const n = parcalar.length;
    // Bütün durumlarda aynı işlev listesi: iPhone Safari, calc() içeren ya da listesi farklı dönüşümleri
    // geçiş sırasında yanlış ara değerle çizip sonunda yerine zıplatıyordu
    const donusum = (y, x, z, olcek) => `translate(-50%, -50%) translateY(${y}px) rotateX(${x}deg) rotateZ(${z}deg) scale(${olcek})`;
    const duz = (olcek) => donusum(0, 0, 0, olcek);
    let boyYedek = 0;
    const yiginDonusumu = (i, aci) => {
      // yükseklik: animasyon sırasında ilk katman kapak boyunda olabilir, bu yüzden CSS'teki gerçek boyu ölçülür
      const yuk = parcalar[0].getAnimations().length ? boyYedek : parcalar[0].offsetHeight;
      const aralik = Math.min(110, (innerHeight - 190 - yuk * 1.25) / (n - 1));
      return aci ? donusum((i - (n - 1) / 2) * aralik, 52, -24, 1) : donusum(0, 0, 0, 1);
    };
    const diz = () => {
      const g = parcalar[0].offsetWidth;
      parcalar.forEach((d, i) => {
        const one = i === secili;
        d.style.zIndex = String(one ? 20 : i + 1);
        d.style.transform = one ? duz((innerWidth * 0.94) / g) : yiginDonusumu(i, true);
        d.style.opacity = secili === -1 || one ? "1" : "0.16";
        d.classList.toggle("one", one);
      });
      perde.classList.toggle("secildi", secili !== -1);
      if (secili === -1 && beyaz) beyazYap(false);
      ad.textContent = secili === -1 ? "Katmanlar" : paneller[secili].dataset.ad;
      alt.textContent = secili === -1 ? "Tek tek görmek için dokun" : `${secili + 1}. katman`;
    };
    // Önce düz ve üst üste (resmin kendisi gibi), sonra yığın açılır
    const topla = () =>
      parcalar.forEach((d) => {
        d.style.transform = duz(innerWidth / d.offsetWidth);
        d.style.opacity = "1";
        d.classList.remove("one");
      });
    const eskiTasma = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    /* Kapaktan açılış: her katman kapağın tam yerinde ve boyunda başlar (resim aynı kırpmada), sonra eğik yığına ayrışır.
       Kapanışta aynı yolu geri gider. */
    const kutuR = kapaktan ? anaKutu.getBoundingClientRect() : null;
    const kapakKirpma = kapaktan ? getComputedStyle(anaImg).objectPosition : "";
    const KARE_EGRI = "cubic-bezier(0.22, 1, 0.36, 1)";
    const boyutlar = parcalar.map((d) => ({ w: d.offsetWidth, h: d.offsetHeight }));
    boyYedek = boyutlar[0].h;
    // durum: "kapak" = tam ekran kapak, "duz" = birlikte küçülmüş tek resim, "yigin" = ayrışmış eğik yığın
    const kare = (i, durum) =>
      durum === "duz"
        ? {
            left: "50%", // yüzde: iPhone'da adres çubuğu açılıp kapanınca da CSS'teki yerle aynı kalır
            top: "calc(50% - 60px)",
            width: boyutlar[i].w + "px",
            height: boyutlar[i].h + "px",
            transform: yiginDonusumu(i, false),
            borderRadius: "6px",
            backgroundColor: "rgba(130, 165, 180, 0)",
            boxShadow: "0 0 0 0 rgba(255, 255, 255, 0)",
          }
        : durum === "kapak"
        ? {
            left: kutuR.left + kutuR.width / 2 + "px",
            top: kutuR.top + kutuR.height / 2 + "px",
            width: kutuR.width + "px",
            height: kutuR.height + "px",
            transform: yiginDonusumu(i, false),
            borderRadius: "0px",
            backgroundColor: "rgba(130, 165, 180, 0)",
            boxShadow: "0 0 0 0 rgba(255, 255, 255, 0)",
          }
        : {
            left: "50%", // yüzde: iPhone'da adres çubuğu açılıp kapanınca da CSS'teki yerle aynı kalır
            top: "calc(50% - 60px)",
            width: boyutlar[i].w + "px",
            height: boyutlar[i].h + "px",
            transform: yiginDonusumu(i, true),
            borderRadius: "6px",
            backgroundColor: "rgba(130, 165, 180, 0.12)",
            boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.4)",
          };
    let hareketli = false; // açılış ya da kapanış sürerken dokunmalar beklemeye alınır
    // kapaktan/kapağa giden hareket; ters: yığından kapağa
    const yuru = (ters, gecik) => {
      hareketli = true;
      // önce bütün resim birlikte küçülür (tek resim gibi), sonra katmanlar birbirinden ayrışır
      const secenek = { duration: sure * 1.7, delay: gecik, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "both" };
      const ORTA = 0.45;
      const yonlu = (a, b, c) => (ters ? [{ ...c, offset: 0 }, { ...b, offset: 1 - ORTA }, { ...a, offset: 1 }] : [{ ...a, offset: 0 }, { ...b, offset: ORTA }, { ...c, offset: 1 }]);
      const tamam = parcalar.map((d, i) => {
        d.firstChild.animate(yonlu({ objectPosition: kapakKirpma }, { objectPosition: "50% 50%" }, { objectPosition: "50% 50%" }), secenek);
        return d.animate(yonlu(kare(i, "kapak"), kare(i, "duz"), kare(i, "yigin")), secenek).finished;
      });
      return Promise.all(tamam).then(() => (hareketli = false));
    };
    const golge = kapaktan ? el("div", { left: kutuR.left + "px", top: kutuR.top + "px", width: kutuR.width + "px", height: kutuR.height + "px" }, perde) : null;
    if (golge) {
      golge.className = "yigin__golge";
      golge.style.setProperty("--eser-ust", getComputedStyle(anaKutu).getPropertyValue("--eser-ust"));
    }
    const solgunluk = (nesne, ters, gecik, sureEk) => nesne.animate(ters ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: sureEk, delay: gecik, fill: "both" });
    let acilma = 0;
    if (kapaktan) {
      parcalar.forEach((d) => (d.style.transition = "none"));
      diz();
      void perde.offsetWidth;
      perde.classList.add("acik");
      delete perde.dataset.cubuk; // durum çubuğu, katmanlar ayrışmaya başlayınca koyulaşır
      cubuk();
      acilma = setTimeout(() => {
        if (!kapaniyor && !beyaz) perde.dataset.cubuk = "#0b1214";
        cubuk();
      }, 450);
      const gecik = 60;
      solgunluk(golge, false, gecik, sure * 0.35).finished.then(() => golge.remove());
      [yazi, kapatma].forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: gecik + sure * 1.2, fill: "backwards" }));
      yuru(false, gecik).then(() => {
        parcalar.forEach((d) => {
          d.getAnimations().forEach((a) => a.cancel());
          d.firstChild.getAnimations().forEach((a) => a.cancel());
          d.style.transition = "";
        });
      });
    } else {
      topla();
      void perde.offsetWidth;
      perde.classList.add("acik");
      acilma = setTimeout(() => {
        parcalar.forEach((d, i) => (d.style.transitionDelay = i * 0.06 + "s"));
        diz();
        setTimeout(() => parcalar.forEach((d) => (d.style.transitionDelay = "")), sure + 300);
      }, 260);
    }
    perde.tabIndex = -1;
    perde.focus({ preventScroll: true });

    const bitir = () => {
      perde.remove();
      cubuk();
      document.documentElement.style.overflow = eskiTasma;
      removeEventListener("keydown", tus);
      removeEventListener("resize", diz);
    };
    const kapat = () => {
      if (kapaniyor) return;
      kapaniyor = true;
      geriBirak();
      clearTimeout(acilma);
      if (beyaz) beyazYap(false);
      perde.classList.remove("secildi");
      if (kapaktan) {
        // katmanlar toplanıp kapağın yerine döner
        secili = -1;
        parcalar.forEach((d) => {
          d.getAnimations().forEach((a) => a.cancel());
          d.style.transition = "none";
        });
        diz();
        void perde.offsetWidth;
        perde.classList.add("kapaniyor");
        delete perde.dataset.cubuk;
        cubuk();
        [yazi, kapatma].forEach((x) => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "both" }));
        if (golge.isConnected) golge.remove();
        const g2 = el("div", { left: kutuR.left + "px", top: kutuR.top + "px", width: kutuR.width + "px", height: kutuR.height + "px" }, perde);
        g2.className = "yigin__golge";
        g2.style.setProperty("--eser-ust", getComputedStyle(anaKutu).getPropertyValue("--eser-ust"));
        solgunluk(g2, true, sure * 1.35, sure * 0.35);
        yuru(true, 0).then(bitir);
        return;
      }
      topla();
      yazi.style.opacity = "0";
      setTimeout(() => perde.classList.remove("acik"), sure * 0.75);
      setTimeout(bitir, sure * 0.75 + 400);
    };
    const geriBirak = window.FTB.geriKapat(kapat);
    const tus = (e) => {
      if (e.key === "Escape" && enUstte(perde)) kapat();
    };
    addEventListener("keydown", tus);
    addEventListener("resize", diz);
    perde.addEventListener("click", (e) => {
      if (kapaniyor || hareketli) return;
      if (e.target.closest(".kapat-dugmesi")) return kapat();
      if (e.target.closest(".yigin__daire")) return beyazYap(!beyaz);
      const i = parcalar.indexOf(e.target.closest(".yigin__katman"));
      // Bir katman öndeyken her dokunuş yığına döner
      if (secili !== -1) secili = -1;
      else if (i !== -1) secili = i;
      else return;
      diz();
    });
  }

  /* ---------- Katman penceresi: panel bulunduğu yerden düzelerek büyük bir pencereye dönüşür ---------- */

  const ACILIS_SURE = 750; // panelden pencereye dönüşme süresi (ms)
  const DOLMA_SURE = 900; // beyazın yayılma süresi (ms)
  const BEYAZ_BEKLEME = 300; // beyaz dolduktan sonra düğmenin dönüşmesinden önce bekleme (ms)
  const DUZ = `perspective(${DERINLIK}px) translateZ(0px) rotateY(0deg) scale(1)`;

  function pencereAc(kaynak, panel, katmanMi) {
    if (penceredeKatman) return;
    penceredeKatman = true;
    const px = (sol, ust, en, boy) => ({ left: sol + "px", top: ust + "px", width: en + "px", height: boy + "px" });
    const yer = () => {
      if (!katmanMi) {
        const r = panel.getBoundingClientRect();
        return px(r.left, r.top, r.width, r.height);
      }
      const kr = katmanKutusu.getBoundingClientRect();
      return px(kr.left + panel.durus.x, kr.top + panel.durus.y, panel.offsetWidth, panel.offsetHeight);
    };
    const egik = (buyume) => `perspective(${DERINLIK}px) translateZ(${panel.durus.z}px) rotateY(${ACI}deg) scale(${buyume})`;
    const kose = katmanMi ? "4px" : "10px";
    const baslangic = { ...yer(), transform: katmanMi ? egik(panel.secili ? SECILI_BUYUME : 1) : DUZ, borderRadius: kose };
    // Pencerenin son yeri: ekranın ortası, ana görsel boyutunda
    const hedef = () => {
      const w = Math.min(1120, innerWidth * 0.9, innerHeight * 0.85 * 1.6);
      const h = w / 1.6;
      return { ...px((innerWidth - w) / 2, (innerHeight - h) / 2, w, h), transform: DUZ, borderRadius: "10px" };
    };

    const perde = el(
      "div",
      { position: "fixed", inset: "0", zIndex: "10050", background: "rgba(8, 10, 14, 0.55)", opacity: "0", transition: "opacity 0.4s ease" },
      document.body
    );
    const sahne = el(
      "div",
      {
        position: "fixed",
        ...baslangic,
        overflow: "hidden",
        cursor: "zoom-in",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        boxShadow: "0 40px 90px rgba(0, 0, 0, 0.55)",
        background: "rgba(120, 150, 190, 0.18)",
        boxSizing: "border-box",
      },
      perde
    );
    const beyaz = el("div", { position: "absolute", inset: "0", background: "#FFFFFF", clipPath: "circle(0px at 100% 0%)" }, sahne);
    const resim = el(
      "img",
      {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        maxWidth: "none",
        objectFit: "cover",
        transformOrigin: "50% 50%",
        transition: `transform 0.6s ${YUMUSAK}`,
        userSelect: "none",
        pointerEvents: "none",
      },
      sahne
    );
    resim.src = kaynak.src;
    resim.alt = kaynak.alt;
    resim.draggable = false;
    panel.style.visibility = "hidden";
    if (katmanMi) vurgula(panel);

    // Küçük düğmeler, pencerenin içinde sağ üstte
    const dugmeler = el(
      "div",
      {
        position: "absolute",
        top: "14px",
        right: "14px",
        display: "flex",
        gap: "10px",
        alignItems: "center",
        zIndex: "2",
        opacity: "0",
        transition: "opacity 0.3s ease",
      },
      sahne
    );
    const daire = el(
      "button",
      {
        width: "20px",
        height: "20px",
        borderRadius: "50%",
        border: "1.5px solid rgba(255,255,255,0.95)",
        background: "#FFFFFF",
        padding: "0",
        transition: `transform 0.35s ${YUMUSAK}`,
        transform: "scale(1)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
      },
      dugmeler
    );
    daire.setAttribute("aria-label", "Arka planı beyaz yap");
    if (!katmanMi) daire.style.display = "none"; // beyaz doldurma yalnızca katmanlarda
    const kapat = el(
      "button",
      { width: "22px", height: "22px", padding: "0", position: "relative", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5))" },
      dugmeler
    );
    kapat.setAttribute("aria-label", "Kapat");
    const xCizgi = [45, -45].map((a) =>
      el(
        "span",
        {
          position: "absolute",
          left: "3px",
          right: "3px",
          top: "10px",
          height: "2px",
          background: "#FFFFFF",
          transform: `rotate(${a}deg)`,
          borderRadius: "1px",
          transition: "background 0.3s ease",
        },
        kapat
      )
    );

    // Açılış: panelden pencereye
    const acilis = sahne.animate([baslangic, hedef()], { duration: ACILIS_SURE, easing: EGRI, fill: "forwards" });
    requestAnimationFrame(() => (perde.style.opacity = "1"));
    acilis.onfinish = () => {
      Object.assign(sahne.style, hedef());
      acilis.cancel();
      dugmeler.style.opacity = "1";
    };
    const yeniden = () => {
      if (acilis.playState !== "running") Object.assign(sahne.style, hedef());
    };
    addEventListener("resize", yeniden);

    // Beyaz arka plan / şeffaflık
    let beyazMi = false,
      mesgul = false;
    daire.onclick = (e) => {
      e.stopPropagation();
      if (mesgul) return;
      mesgul = true;
      const dr = daire.getBoundingClientRect(),
        sr = sahne.getBoundingClientRect();
      const cx = dr.left + dr.width / 2 - sr.left,
        cy = dr.top + dr.height / 2 - sr.top;
      const R = Math.max(
        Math.hypot(cx, cy),
        Math.hypot(sr.width - cx, cy),
        Math.hypot(cx, sr.height - cy),
        Math.hypot(sr.width - cx, sr.height - cy)
      );
      const cember = (r) => `circle(${r}px at ${cx}px ${cy}px)`;
      const egri = "cubic-bezier(0.65, 0, 0.35, 1)";
      const degis = (yeni) => {
        daire.style.background = yeni ? "conic-gradient(#2b2b2b 0 25%, #9a9a9a 0 50%, #2b2b2b 0 75%, #9a9a9a 0)" : "#FFFFFF";
        daire.style.border = yeni ? "1.5px solid rgba(0,0,0,0.25)" : "1.5px solid rgba(255,255,255,0.95)";
        daire.setAttribute("aria-label", yeni ? "Arka planı şeffaf yap" : "Arka planı beyaz yap");
        daire.style.transform = "scale(1)";
        beyazMi = yeni;
        mesgul = false;
      };
      daire.style.transform = "scale(0)";
      if (!beyazMi) {
        beyaz.animate([{ clipPath: cember(0) }, { clipPath: cember(R * 0.55), offset: 0.45 }, { clipPath: cember(R) }], {
          duration: DOLMA_SURE,
          easing: egri,
          fill: "forwards",
        });
        setTimeout(() => {
          xCizgi.forEach((c) => (c.style.background = "#111111"));
          degis(true);
        }, DOLMA_SURE + BEYAZ_BEKLEME);
      } else {
        beyaz.animate([{ clipPath: cember(R) }, { clipPath: cember(0) }], { duration: DOLMA_SURE * 0.8, easing: egri, fill: "forwards" });
        xCizgi.forEach((c) => (c.style.background = "#FFFFFF"));
        setTimeout(() => degis(false), DOLMA_SURE * 0.8 + 100);
      }
    };

    // Yakınlaşma ve kayma
    const KADEMELER = [1, 1.6, 2.3];
    let kademe = 0;
    const uygula = (fx, fy) => {
      yakinlastir(resim, sahne, KADEMELER[kademe], fx, fy);
      sahne.style.cursor = kademe === KADEMELER.length - 1 ? "zoom-out" : "zoom-in";
    };
    sahne.onmousemove = (e) => {
      if (acilis.playState !== "running") uygula(...fareYeri(e, sahne));
    };
    sahne.onmouseleave = () => {
      kademe = 0;
      uygula(0, 0);
    };
    sahne.onclick = (e) => {
      e.stopPropagation();
      kademe = (kademe + 1) % KADEMELER.length;
      uygula(...fareYeri(e, sahne));
    };

    // Kapatma: pencere panelin yerine geri döner
    let kapaniyor = false;
    const eskiTasma = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const kapa = () => {
      if (kapaniyor) return;
      kapaniyor = true;
      geriBirak();
      removeEventListener("resize", yeniden);
      removeEventListener("keydown", tus);
      dugmeler.style.opacity = "0";
      sahne.onmousemove = sahne.onmouseleave = sahne.onclick = null;
      resim.style.transform = "";
      const su = sahne.getBoundingClientRect();
      // sadece arka karartma solar; görsel görünür kalıp küçülerek yerine döner
      perde.style.transition = "background-color 0.5s ease";
      perde.style.backgroundColor = "rgba(8, 10, 14, 0)";
      sahne.style.boxShadow = "none";
      sahne.animate(
        [
          { ...px(su.left, su.top, su.width, su.height), transform: DUZ, borderRadius: "10px" },
          { ...yer(), transform: katmanMi ? egik(1) : DUZ, borderRadius: kose },
        ],
        { duration: ACILIS_SURE * 0.85, easing: EGRI, fill: "forwards" }
      ).onfinish = () => {
        panel.style.visibility = "";
        perde.remove();
        penceredeKatman = false;
        if (katmanMi) {
          yerlestir(false);
          vurgula(null);
        }
      };
      document.documentElement.style.overflow = eskiTasma;
    };
    const geriBirak = window.FTB.geriKapat(kapa);
    const tus = (e) => {
      if (e.key === "Escape") kapa();
    };
    kapat.onclick = (e) => {
      e.stopPropagation();
      kapa();
    };
    perde.onclick = (e) => {
      if (e.target === perde) kapa();
    };
    addEventListener("keydown", tus);
  }

  // Eski çizimler: üstüne gelince geri kalan kararır, tıklayınca aynı pencerede açılır
  document.querySelectorAll(".eski").forEach((dis) => {
    const kutu = dis.firstElementChild;
    const img = kutu.querySelector("img");
    perdeAcilisi(kutu, dis);
    kutu.addEventListener("mouseenter", () => {
      if (telefon.matches) return;
      img.style.transition = `transform 0.7s ${YUMUSAK}`;
      img.style.transform = "scale(1.06)";
      karartmaAc(kutu);
    });
    kutu.addEventListener("mouseleave", () => {
      img.style.transform = "scale(1)";
      karartmaKapat();
    });
    kutu.addEventListener("click", () => {
      if (telefon.matches) return tamEkran(img);
      karartmaKapat(true);
      img.style.transform = "scale(1)";
      pencereAc(img, kutu, false);
    });
  });

  /* ---------- Renk paleti: seçilen renk grubunun alanları parlar, geri kalan solar ---------- */

  // Hangi alanın hangi gruba girdiği hazır maske dosyalarında durur (assets/img/eserler/<eser>/renk-*.webp)
  function paletKur() {
    const kutu = document.getElementById("palet");
    const gruplar = JSON.parse(kutu.dataset.renkler); // [{ ad, renk, maske }]
    ["click", "mousedown", "pointerup"].forEach((t) => kutu.addEventListener(t, (e) => e.stopPropagation()));
    const ikon = document.createElement("button");
    ikon.type = "button";
    ikon.className = "palet__ikon";
    ikon.title = "Renk paleti";
    ikon.setAttribute("aria-label", "Renk paleti");
    ikon.appendChild(document.createElement("span"));
    const sira = document.createElement("div");
    sira.className = "palet__sira";
    kutu.append(ikon, sira);

    let acik = false,
      secili = -1,
      katman = null,
      karartma = null,
      izleyici = null,
      yuzey = anaKutu; // vurgunun çizildiği yer: kapak ya da telefondaki önizleme
    const sonmus = () =>
      [...sira.children].forEach((s) => {
        s.classList.remove("secili");
        s.style.transform = "scale(1)";
        s.style.boxShadow = "0 0 0 1px rgba(255,255,255,0.25)";
      });

    const kapat = () => {
      secili = -1;
      if (izleyici) izleyici.disconnect();
      if (katman) {
        const k = katman;
        k.style.transition = `opacity 0.6s ease 0.25s, clip-path 0.9s ${EGRI}`;
        k.style.clipPath = `circle(0% at ${telefon.matches ? "24% 94%" : "96% 93%"})`;
        k.style.opacity = "0";
        setTimeout(() => k.remove(), 1000);
        katman = null;
      }
      if (karartma) {
        const k = karartma;
        k.style.opacity = "0";
        setTimeout(() => k.remove(), 900);
        karartma = null;
      }
      sonmus();
    };

    const ac = (v) => {
      acik = v;
      kutu.classList.toggle("acik", v);
      [...sira.children].forEach((c, i) => {
        c.style.transitionDelay = v ? (sira.children.length - 1 - i) * 0.04 + "s" : "0s";
        c.style.opacity = v ? "1" : "0";
      });
      if (!v) kapat();
    };
    ikon.addEventListener("click", () => ac(!acik));

    const ikiKareSonra = (f) => requestAnimationFrame(() => requestAnimationFrame(f));

    async function parlat(i, hemen) {
      if (secili === i) return kapat();
      const oncekiVar = secili !== -1;
      secili = i;
      const maske = new Image();
      maske.src = document.body.dataset.kok + gruplar[i].maske;
      await maske.decode();
      if (secili !== i) return; // bu arada başka renk seçildi
      if (katman) {
        const k = katman;
        k.style.transition = "opacity 0.4s ease";
        k.style.opacity = "0";
        setTimeout(() => k.remove(), 450);
      }
      if (izleyici) izleyici.disconnect();
      sonmus();
      // sonuç: yalnızca seçilen bölgeler, orijinal renkleriyle
      const kc = document.createElement("canvas");
      kc.width = maske.naturalWidth;
      kc.height = maske.naturalHeight;
      const kose = telefon.matches ? "24% 94%" : "96% 93%"; // renk düğmesinin yeri
      const cx = kc.getContext("2d");
      cx.drawImage(anaImg, 0, 0, kc.width, kc.height);
      cx.globalCompositeOperation = "destination-in";
      cx.filter = "blur(1.5px)";
      cx.drawImage(maske, 0, 0);
      if (!karartma) {
        // geri kalan: soluk ve karanlık
        karartma = document.createElement("div");
        karartma.className = "palet__karartma";
        yuzey.appendChild(karartma);
        if (hemen) karartma.style.opacity = "1";
        else ikiKareSonra(() => karartma && (karartma.style.opacity = "1"));
      }
      Object.assign(kc.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: getComputedStyle(anaImg).objectPosition,
        pointerEvents: "none",
        zIndex: "3",
        opacity: hemen ? "1" : "0",
        clipPath: `circle(${oncekiVar || hemen ? 150 : 0}% at ${kose})`,
        transition: `opacity 0.5s ease, clip-path 1.3s ${EGRI}`,
      });
      yuzey.appendChild(kc);
      katman = kc;
      // ana görselin kayma/yakınlaşma hareketini takip eder
      const izle = () => {
        kc.style.transform = anaImg.style.transform;
        kc.style.transformOrigin = anaImg.style.transformOrigin || "50% 50%";
      };
      izle();
      izleyici = new MutationObserver(izle);
      izleyici.observe(anaImg, { attributes: true, attributeFilter: ["style"] });
      ikiKareSonra(() => {
        if (katman !== kc) return;
        kc.style.opacity = "1";
        kc.style.clipPath = `circle(150% at ${kose})`;
      });
      const az = { filter: "brightness(1.05) saturate(1.1) drop-shadow(0 0 3px rgba(255,240,210,0.35))" };
      const cok = { filter: "brightness(1.25) saturate(1.2) drop-shadow(0 0 9px rgba(255,240,210,0.6))" };
      kc.animate([az, cok, az], { duration: 2200, iterations: Infinity, easing: "ease-in-out" });
      sira.children[i].classList.add("secili");
      sira.children[i].style.transform = "scale(1.15)";
      sira.children[i].style.boxShadow = "0 0 0 2px #fff";
    }

    gruplar.forEach((g, i) => {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "palet__renk";
      s.style.background = g.renk;
      s.title = g.ad;
      s.setAttribute("aria-label", g.ad);
      const t = document.createElement("span");
      t.textContent = g.ad;
      s.appendChild(t);
      s.addEventListener("click", () => parlat(i));
      sira.appendChild(s);
    });

    // Telefonda önizleme: renk ve katman düğmeleri tam ekrana taşınır, seçili renk orada da sürer; kapanınca geri döner
    anaImg.addEventListener("onizleme", ({ detail }) => {
      const i = secili;
      if (izleyici) izleyici.disconnect();
      if (detail) [katman, karartma].forEach((n) => n && n.remove());
      katman = karartma = null;
      secili = -1;
      yuzey = detail ? detail.sahne : anaKutu;
      const yer = detail ? detail.perde : anaKutu;
      yer.classList.toggle("tam-ekran--eser", !!detail);
      const katmanlar = document.querySelector(".katman-ikonu");
      if (katmanlar) yer.appendChild(katmanlar);
      yer.appendChild(kutu);
      if (i !== -1) parlat(i, true);
    });

    const goster = () => setTimeout(() => kutu.classList.add("geldi"), 900);
    if (anaImg.complete) goster();
    else anaImg.addEventListener("load", goster, { once: true });
  }
  paletKur();

  /* ---------- Önce / sonra sürgüsü ---------- */

  document.querySelectorAll(".surgu").forEach((kutu) => {
    const ayarla = (e) => {
      const r = kutu.getBoundingClientRect();
      kutu.style.setProperty("--yer", Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)) + "%");
    };
    kutu.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" || e.buttons) ayarla(e);
    });
    kutu.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") ayarla(e);
    });
  });

  /* ---------- Telefonda menü kapağın üstündeyken düz beyaz, beyaz sayfada kendi hâlinde ---------- */

  const ustMenu = document.querySelector(".menu");
  new IntersectionObserver(([k]) => ustMenu.classList.toggle("kapakta", k.isIntersecting), { rootMargin: "-34px 0px -90% 0px" }).observe(anaKutu);

  /* ---------- Geri oku: fare gelince sağa sola süzülür ---------- */

  const ok = document.querySelector(".geri-ok");
  let okHareketi = null;
  ok.addEventListener("mouseenter", () => {
    if (azHareket) return;
    okHareketi = ok.animate(
      [0, -7, 0, 3.5, 0].map((x) => ({ translate: x + "px 0px" })),
      { duration: 1400, iterations: Infinity, easing: "ease-in-out" }
    );
  });
  ok.addEventListener("mouseleave", () => okHareketi && okHareketi.cancel());

  /* ---------- "Diğer işler" kapısı: sayfanın sonunda kaydırdıkça daire dolar, dolunca liste gelir ---------- */

  const KAPI_MESAFE = 260; // daireyi doldurmak için gereken kaydırma (px)
  const kapi = document.getElementById("kapi");
  const daire = kapi.querySelector(".kapi__dolum");
  const okYolu = kapi.querySelector(".kapi__ok");
  let birikim = 0,
    bosaltma = 0,
    sonDokunma = 0,
    bitti = false;

  const doldur = () => {
    const d = birikim / KAPI_MESAFE;
    daire.style.opacity = d ? "1" : "0";
    daire.style.strokeDashoffset = 2 * Math.PI * 26 * (1 - d);
    okYolu.style.transform = `translateY(${d * 4}px)`;
  };
  function kapiyiAc() {
    kapi.remove();
    const liste = document.querySelector(".diger__liste");
    document.querySelectorAll(".diger").forEach((n) => {
      n.classList.add("acik");
      if (n !== liste) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: "backwards" });
    });
    liste.animate(
      [
        { opacity: 0, transform: "translateY(40px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 1100, easing: YUMUSAK, fill: "backwards" }
    );
    setTimeout(() => scrollBy({ top: 320, behavior: "smooth" }), 150);
  }
  function ekle(miktar) {
    if (bitti || miktar <= 0) return;
    const r = kapi.getBoundingClientRect();
    if (r.top >= innerHeight || r.bottom <= 0) return;
    birikim = Math.min(KAPI_MESAFE, birikim + miktar);
    doldur();
    clearTimeout(bosaltma);
    if (birikim >= KAPI_MESAFE) {
      bitti = true;
      setTimeout(kapiyiAc, 250);
      return;
    }
    // kaydırma durursa daire yavaşça boşalır
    bosaltma = setTimeout(function bosalt() {
      birikim = Math.max(0, birikim - 40);
      doldur();
      if (birikim > 0) bosaltma = setTimeout(bosalt, 30);
    }, 900);
  }
  doldur();
  // daireye dokunmak/tıklamak da listeyi hemen açar
  kapi.style.cursor = "pointer";
  kapi.addEventListener("click", () => {
    if (bitti) return;
    bitti = true;
    birikim = KAPI_MESAFE;
    doldur();
    setTimeout(kapiyiAc, 150);
  });
  addEventListener("wheel", (e) => ekle(e.deltaY), { passive: true });
  addEventListener("touchstart", (e) => (sonDokunma = e.touches[0].clientY), { passive: true });
  addEventListener(
    "touchmove",
    (e) => {
      const y = e.touches[0].clientY;
      ekle((sonDokunma - y) * 2.5);
      sonDokunma = y;
    },
    { passive: true }
  );
})();
