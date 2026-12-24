/* Ragamaya sayfasının karakter ekranı */

(function () {
  "use strict";
  const { oge, Parca, createPortal, useState, useRef, useEffect, yerlestir } = window.Arayuz;
  // Ragamaya sayfasının karakter ekranı: tek sahnede karakter, zırh ve silah seçimi; ayrıca pozlar ve ortam konseptleri.
  // Görseller "atlas" (yan yana dizilmiş) dosyalardır; silahlar karakterden ayrı gösterilir.
  const U = document.body.dataset.kok + "assets/img/eserler/ragamaya-concept-art-workflow/";
  const ZIRH = U + "zirhlar.webp"; // 4 zırh yan yana
  const SILAHLAR = [
    { ad: "Asa", url: U + "asa.webp" },
    { ad: "Balta", url: U + "balta.webp" },
    { ad: "Gürz", url: U + "gurz.webp" },
    { ad: "Mızrak", url: U + "mizrak.webp" },
  ];
  const ASAMALAR = [U + "asama-1.jpg", U + "asama-2.jpg", U + "asama-3.jpg", U + "asama-4.jpg"];
  const UCURUCU = U + "ucurucu.webp";
  const POZLAR = U + "pozlar.jpg";
  const SUREC = U + "surec.jpg";
  const GEMI = U + "gemi.jpg";
  const KESIT = U + "kesit.jpg";
  const BASLIK = "'Montserrat', sans-serif";
  const METIN = "'Space Grotesk', sans-serif";
  const CIZGI = "1px solid #E6E6E4";
  const KARAKTERLER = ["Baykuş Savaşçı", "Uçurucu 1", "Uçurucu 2"];
  const ZIRHLAR = [0, 1, 2, 3];
  const SEVIYELER = [0, 1, 2, 3, 4, 5, 6, 7]; // Büyük dosyadan bir parçayı gösterir: dosyanın boyu (W, H), parçanın yeri (x, y) ve boyu (w, h).
  // Ölçüler yüzde olduğu için parça her kutu boyutuna uyar.
  function kesit(url, W, H, x, y, w, h) {
    return {
      display: "block",
      width: "100%",
      aspectRatio: w + " / " + h,
      backgroundImage: "url(" + url + ")",
      backgroundRepeat: "no-repeat",
      backgroundSize: (W / w) * 100 + "% " + (H / h) * 100 + "%",
      backgroundPosition: (W > w ? (x / (W - w)) * 100 : 0) + "% " + (H > h ? (y / (H - h)) * 100 : 0) + "%",
    };
  } // Tam boy kareler
  const zirhKare = (i) => kesit(ZIRH, 3200, 1120, i * 800, 0, 800, 1120);
  const ucurucuKare = (i) => kesit(UCURUCU, 1600, 1e3, i * 800, 0, 800, 1e3);
  const silahKare = (tur, n) => kesit(SILAHLAR[tur].url, 2e3, 1600, (n % 4) * 500, Math.floor(n / 4) * 800, 500, 800); // Küçük düğme kareleri: zırhın üst kısmı, silahın ucu, karakterin yüzü
  const zirhUst = (i) => kesit(ZIRH, 3200, 1120, i * 800 + 200, 30, 400, 400);
  const silahUc = (tur, n) => kesit(SILAHLAR[tur].url, 2e3, 1600, (n % 4) * 500, Math.floor(n / 4) * 800 + 30, 500, 500);
  const yuz = (i) =>
    i === 0 ? kesit(ZIRH, 3200, 1120, 215, 75, 270, 270) : kesit(UCURUCU, 1600, 1e3, (i - 1) * 800 + 265, 60, 270, 270);
  function Baslik({ children }) {
    return oge(
      "div",
      {
        style: { fontFamily: BASLIK, fontWeight: 800, fontSize: 22, color: "#000" },
      },
      children,
    );
  }
  function Etiket({ children }) {
    return oge(
      "div",
      {
        style: { fontFamily: BASLIK, fontWeight: 700, fontSize: 14, lineHeight: "16px", marginBottom: 6, color: "#000" },
      },
      children,
    );
  }
  const dugme = {
    border: CIZGI,
    borderRadius: 10,
    padding: 0,
    background: "#fff",
    cursor: "pointer",
    outlineOffset: 2,
    transition: "border-color .2s",
  };
  const CSS = `
@keyframes rgGel{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes rgBelir{from{opacity:0}to{opacity:1}}
@keyframes rgSilah{from{opacity:0;transform:rotate(-8deg)}to{opacity:1;transform:none}}
.rg-gor img{transition:transform .5s ease,filter .5s ease}
.rg-gor:hover img{transform:scale(1.06);filter:brightness(.8)}
.rg-onizleme{animation:rgGel .3s ease}

/* Sahne: geniş ekran. --o, büyük görsellerin ölçeği */
.rg-kap{container-type:inline-size;width:100%;max-width:1120px}
.rg-sahne{--o:1;position:relative;width:100%;height:620px;box-sizing:border-box;background:#F5F5F3;border-radius:10px;overflow:hidden}
.rg-sahne button{box-sizing:border-box;margin:0;padding:0;cursor:pointer;font-family:inherit}
.rg-kutu,.rg-tur{display:block;background:#fff;border:1px solid #E6E6E4;border-radius:8px;overflow:hidden;transition:border-color .2s}
.rg-kutu:hover,.rg-tur:hover{border-color:#999}
.rg-kutu[aria-pressed=true]{border-color:#000;outline:1px solid #000}
.rg-tur{height:35px;border-radius:6px;font-size:13px;color:#000}
.rg-tur[aria-pressed=true]{border-color:#000;background:#000;color:#fff}
.rg-sahne button:focus-visible{outline:2px solid #000;outline-offset:2px}
.rg-kisiler{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:8px}
.rg-kisiler button{width:56px;height:56px}
.rg-zirhlar{position:absolute;left:24px;top:24px}
.rg-zirhlar>div:last-child{display:grid;gap:10px;grid-template-columns:110px}
.rg-turler{position:absolute;right:104px;top:24px;width:76px}
.rg-turler>div:last-child{display:grid;gap:6px;margin-top:12px}
.rg-seviyeler{position:absolute;right:24px;top:24px;display:grid;gap:9px;grid-template-columns:62px}
.rg-sahne .rg-buyuk{display:block;border-radius:8px}
.rg-buyuk>*{display:block}
.rg-yk>*{pointer-events:none}
.rg-karakter,.rg-silah,.rg-ucurucu{position:absolute}
.rg-karakter{width:calc(371.43px*var(--o));top:calc(280px - 260px*var(--o));left:calc(134px + (100% - 314px - 585px*var(--o))*.751)}
.rg-silah{width:calc(275px*var(--o));top:calc(280px - 220px*var(--o));left:calc(134px + (100% - 314px - 585px*var(--o))*.751 + 310px*var(--o))}
.rg-ucurucu{width:416px;top:20px;left:calc(50% - 208px);animation:rgBelir .35s ease}
.rg-katman{display:grid;animation:rgBelir .35s ease}
.rg-katman>span{grid-area:1/1;opacity:0;transition:opacity .35s ease}
.rg-katman>span[data-acik=true]{opacity:1}
.rg-don{animation:rgSilah .4s ease-out}

/* Sahne açılırken parçalar sırayla perde gibi açılır (gizli, açık, bitti). Bitince kırpma kalkar ki yakınlaşan görsel taşabilsin */
.rg-gizle{visibility:hidden;pointer-events:none}
.rg-par{transition:clip-path 1.2s cubic-bezier(.22,1,.36,1) var(--d,0s),opacity .9s ease var(--d,0s),translate 1.2s cubic-bezier(.22,1,.36,1) var(--d,0s)}
.rg-sahne[data-durum=gizli] .rg-par{clip-path:inset(0 0 100% 0);opacity:.2;translate:0 16px}
.rg-sahne[data-durum=acik] .rg-par{clip-path:inset(0 0 0 0);opacity:1;translate:0 0}
.rg-sahne[data-durum=bitti] .rg-par{clip-path:none;opacity:1;translate:none;transition:none}
.rg-zirhlar{--d:.45s}
.rg-karakter,.rg-ucurucu{--d:.7s}
.rg-silah{--d:.95s}
.rg-turler{--d:1.15s}
.rg-seviyeler{--d:1.3s}
.rg-kisiler{--d:1.5s}

/* Orta genişlik: aynı düzen, büyük görseller sığacak kadar küçülür */
@container (max-width:899px){.rg-sahne{--o:.76}}
@container (max-width:759px){.rg-sahne{--o:.64}}
/* Dar ekran: her şey alt alta */
@container (max-width:689px){
.rg-gizle{display:none}
.rg-sahne{height:auto;padding:14px;display:flex;flex-direction:column;gap:16px}
.rg-kisiler,.rg-zirhlar,.rg-turler,.rg-seviyeler,.rg-karakter,.rg-silah,.rg-ucurucu{position:static;transform:none;width:auto}
.rg-kisiler{justify-content:center}
.rg-zirhlar>div:last-child,.rg-turler>div:last-child{grid-template-columns:repeat(4,1fr);gap:8px;margin-top:0}
.rg-seviyeler{grid-template-columns:repeat(8,1fr);gap:8px;margin-top:-8px}
.rg-tur{height:40px}
.rg-ikili{display:flex;align-items:center;width:100%;max-width:480px;margin:0 auto}
.rg-karakter{flex:57 1 0;min-width:0}
.rg-silah{flex:43 1 0;min-width:0}
.rg-ucurucu{width:100%;max-width:360px;margin:0 auto!important}
}
@container (max-width:479px){.rg-seviyeler{grid-template-columns:repeat(4,1fr)}}
@media (prefers-reduced-motion:reduce){
.rg-onizleme,.rg-ucurucu,.rg-katman,.rg-don{animation:none}
.rg-par{transition:none}
.rg-katman>span,.rg-kutu,.rg-tur,.rg-gor img{transition:none}
}
`; // Bölümler sayfaya gelince yukarıdan aşağıya açılır (Deer in the Mist'teki kartlarla aynı perde açılışı).
  // Görünürlüğü kırpılmayan dış kutu ölçer; kırpılan iç kutu açılır. Böylece hızlı kaydırınca da bölüm açılır.
  const BOLUM = { display: "flex", flexDirection: "column", gap: 16 };
  function Bolum({ children, onAcil }) {
    const dis = useRef(null);
    const ic = useRef(null);
    useEffect(() => {
      if (azHareket()) return; // hareketi azaltma ayarı açıksa bölüm animasyonsuz görünür
      window.FTB.perdeAcilisi(ic.current, dis.current, { margin: "0px 0px -12% 0px", basla: onAcil });
    }, []);
    return oge(
      "div",
      {
        ref: dis,
      },
      oge(
        "div",
        {
          ref: ic,
          style: BOLUM,
        },
        children,
      ),
    );
  }
  // Yakınlaşma: ana görseldeki gibi fareyle hafif kayar (parallax), tıklayınca iki kademe yakınlaşır.
  // Üçüncü tıklama eski haline döndürür.
  const KADEMELER = [1, 1.6, 2.3];
  const PARALLAX = 4; // yakınlaşma yokken kayma miktarı (px)
  const GECIS = "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)";
  const azHareket = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Fareyle hafif kayan, tıklayınca yakınlaşan kutu. İçindeki ilk öğe hareket eder.
  // tasar açıksa görsel kendi kutusunun dışına taşabilir (sahnenin kenarında kesilir); değilse kutunun kenarında kesilir.
  function Yakin({ children, className, style, etiket, durdur, tasar }) {
    const [kademe, setKademe] = useState(0);
    const uygula = (kutu, k, e) => {
      const ic = kutu.firstElementChild;
      if (!ic) return;
      const r = kutu.getBoundingClientRect();
      const fx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const fy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      const o = azHareket() ? KADEMELER[k] : (1 + (PARALLAX * 2.4) / Math.min(r.width, r.height)) * KADEMELER[k];
      ic.style.transition = GECIS;
      ic.style.transform =
        "translate(" +
        (-fx * (o * r.width - r.width)) / 2 +
        "px, " +
        (-fy * (o * r.height - r.height)) / 2 +
        "px) scale(" +
        o +
        ")";
    };
    return oge(
      "div",
      {
        className: "rg-yk " + (className || ""),
        role: "button",
        tabIndex: 0,
        "aria-label": etiket,
        style: {
          ...style,
          overflow: tasar ? "visible" : "hidden",
          zIndex: tasar && kademe > 0 ? 3 : undefined,
          cursor: kademe === KADEMELER.length - 1 ? "zoom-out" : "zoom-in",
        },
        onMouseMove: (e) => uygula(e.currentTarget, kademe, e),
        onMouseLeave: (e) => {
          const ic = e.currentTarget.firstElementChild;
          if (ic) {
            ic.style.transition = GECIS;
            ic.style.transform = "";
          }
          setKademe(0);
        },
        onClick: (e) => {
          if (durdur) e.stopPropagation();
          const yeni = (kademe + 1) % KADEMELER.length;
          setKademe(yeni);
          uygula(e.currentTarget, yeni, e);
        },
      },
      children,
    );
  } // Büyük önizleme penceresi (yalnızca yapım aşamaları için)
  function Onizleme({ url }) {
    return oge(
      Yakin,
      {
        className: "rg-onizleme",
        durdur: true,
        style: { background: "#fff", borderRadius: 10, maxWidth: "100%", maxHeight: "100%", display: "flex" },
      },
      oge("img", {
        src: url,
        alt: "",
        style: { display: "block", maxWidth: "calc(100vw - 80px)", maxHeight: "calc(100vh - 80px)" },
      }),
    );
  }
  function RagamayaEkrani() {
    const [kim, setKim] = useState(0);
    const [zirh, setZirh] = useState(0);
    const [tur, setTur] = useState(0);
    const [seviye, setSeviye] = useState(0); // Sahnenin açılış durumu: gizli, açık (parçalar sırayla açılıyor), bitti
    const [acilis, setAcilis] = useState("gizli");
    const azHareketli = azHareket();
    const durum = azHareketli ? "bitti" : acilis;
    const gizle = kim === 0 ? "" : " rg-gizle"; // Zırh ve silah paneli kuş seçilince silinmez, saklanır: geri dönünce yeniden çizilmez
    const sahneAc = () => {
      setAcilis((d) => (d === "gizli" ? "acik" : d));
      setTimeout(() => setAcilis("bitti"), 3400);
    }; // Büyük önizleme penceresinde açık olan görsel
    const [buyuk, setBuyuk] = useState(null);
    const telefonSahnesi = useRef(null);
    useEffect(() => window.FTB.ragamayaTelefon(telefonSahnesi.current), []); // telefonda bu sahne görünür (ragamaya-telefon.js)
    useEffect(() => {
      // Görselleri önceden indir ki seçim anında değişsin
      for (const u of [ZIRH, UCURUCU, ...SILAHLAR.map((s) => s.url)]) new Image().src = u;
    }, []);
    useEffect(() => {
      if (!buyuk) return;
      const tus = (e) => e.key === "Escape" && setBuyuk(null);
      window.addEventListener("keydown", tus);
      return () => window.removeEventListener("keydown", tus);
    }, [buyuk]);
    const ortam = (url, alt, oran, etiket) =>
      oge(
        "button",
        {
          key: url,
          type: "button",
          className: "rg-gor",
          onClick: () => setBuyuk(url),
          "aria-label": alt,
          style: {
            ...dugme,
            position: "relative",
            cursor: "zoom-in",
            overflow: "hidden",
            width: "100%",
            aspectRatio: oran,
            display: "block",
          },
        },
        oge("img", {
          src: url,
          alt: alt,
          loading: "lazy",
          style: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
        }),
        etiket &&
          oge(
            "span",
            {
              style: {
                position: "absolute",
                left: 12,
                bottom: 12,
                padding: "4px 10px",
                background: "rgba(0,0,0,0.7)",
                color: "#fff",
                borderRadius: 6,
                fontFamily: METIN,
                fontSize: 13,
              },
            },
            etiket,
          ),
      ); // Tıklanan yerde yakınlaşan görsel (yapım aşamaları dışındaki tüm görseller)
    const yerinde = (url, alt, oran) =>
      oge(
        Yakin,
        {
          etiket: alt,
          style: { border: CIZGI, borderRadius: 10, width: "100%", aspectRatio: oran },
        },
        oge("img", {
          src: url,
          alt: alt,
          loading: "lazy",
          style: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
        }),
      );
    return oge(
      "div",
      {
        style: { width: "100%", display: "flex", flexDirection: "column", gap: 40, fontFamily: METIN },
      },
      oge("style", null, CSS),
      oge(
        Bolum,
        null,
        oge(Baslik, null, "Yapım aşamaları"),
        oge(
          "div",
          {
            style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 },
          },
          ASAMALAR.map((u, i) => ortam(u, i + 1 + ". aşama", "16 / 9", i + 1 + ". aşama")),
        ),
      ),
      oge(
        Bolum,
        {
          onAcil: sahneAc,
        },
        oge(Baslik, null, "Karakterler"),
        oge("div", { ref: telefonSahnesi, className: "rg-telefon" }),
        oge(
          "div",
          {
            className: "rg-kap",
          },
          oge(
            "div",
            {
              className: "rg-sahne",
              "data-test": "sahne",
              "data-durum": durum,
            },
            oge(
              "div",
              {
                className: "rg-kisiler rg-par",
              },
              KARAKTERLER.map((ad, i) =>
                oge(
                  "button",
                  {
                    key: ad,
                    type: "button",
                    className: "rg-kutu",
                    onClick: () => setKim(i),
                    "aria-label": ad,
                    "aria-pressed": kim === i,
                  },
                  oge("span", {
                    style: yuz(i),
                  }),
                ),
              ),
            ),
            oge(
                  Parca,
                  null,
                  oge(
                    "div",
                    {
                      className: "rg-zirhlar rg-par" + gizle,
                    },
                    oge(Etiket, null, "Zırh"),
                    oge(
                      "div",
                      null,
                      ZIRHLAR.map((i) =>
                        oge(
                          "button",
                          {
                            key: i,
                            type: "button",
                            className: "rg-kutu",
                            onClick: () => setZirh(i),
                            "aria-label": "Zırh " + (i + 1),
                            "aria-pressed": zirh === i,
                          },
                          oge("span", {
                            style: zirhUst(i),
                          }),
                        ),
                      ),
                    ),
                  ),
                  oge(
                    "div",
                    {
                      className: "rg-ikili" + gizle,
                    },
                    oge(
                      Yakin,
                      {
                        tasar: true,
                        className: "rg-buyuk rg-karakter rg-par",
                        etiket: "Karakteri büyüt",
                      },
                      oge(
                        "span",
                        {
                          className: "rg-katman",
                        },
                        ZIRHLAR.map((i) =>
                          oge("span", {
                            key: i,
                            "data-acik": zirh === i,
                            style: zirhKare(i),
                          }),
                        ),
                      ),
                    ),
                    oge(
                      Yakin,
                      {
                        key: tur + "-" + seviye,
                        tasar: true,
                        className: "rg-buyuk rg-silah rg-don rg-par",
                        etiket: "Silahı büyüt",
                      },
                      oge("span", {
                        style: silahKare(tur, seviye),
                      }),
                    ),
                  ),
                  oge(
                    "div",
                    {
                      className: "rg-turler rg-par" + gizle,
                    },
                    oge(Etiket, null, "Silah"),
                    oge(
                      "div",
                      null,
                      SILAHLAR.map((s, i) =>
                        oge(
                          "button",
                          {
                            key: s.ad,
                            type: "button",
                            className: "rg-tur",
                            onClick: () => setTur(i),
                            "aria-pressed": tur === i,
                          },
                          s.ad,
                        ),
                      ),
                    ),
                  ),
                  oge(
                    "div",
                    {
                      className: "rg-seviyeler rg-par" + gizle,
                    },
                    SEVIYELER.map((n) =>
                      oge(
                        "button",
                        {
                          key: n,
                          type: "button",
                          className: "rg-kutu",
                          onClick: () => setSeviye(n),
                          "aria-label": "Seviye " + (n + 1),
                          "aria-pressed": seviye === n,
                        },
                        oge("span", {
                          style: silahUc(tur, n),
                        }),
                      ),
                    ),
                  ),
                ),
            kim !== 0 &&
              oge(
                  Yakin,
                  {
                    key: kim,
                    tasar: true,
                    className: "rg-buyuk rg-ucurucu rg-par",
                    etiket: "Karakteri büyüt",
                  },
                  oge("span", {
                    style: ucurucuKare(kim - 1),
                  }),
                ),
          ),
        ),
      ),
      oge(Bolum, null, oge(Baslik, null, "Pozlar"), yerinde(POZLAR, "Baykuş savaşçı pozları", "1600 / 1253")),
      oge(
        Bolum,
        null,
        oge(Baslik, null, "Ortam konseptleri"),
        yerinde(SUREC, "Ağaç şehri çalışma süreci", "1800 / 975"),
        oge(
          "div",
          {
            style: { display: "grid", gridTemplateColumns: "1.75fr 0.95fr", gap: 20, alignItems: "start" },
          },
          yerinde(GEMI, "Hava gemisi konsepti", "1800 / 1030"),
          yerinde(KESIT, "Yapı kesiti", "1332 / 1400"),
        ),
      ),
      buyuk &&
        createPortal(
          oge(
            "div",
            {
              role: "dialog",
              "aria-modal": "true",
              "aria-label": "Büyük önizleme",
              onClick: () => setBuyuk(null),
              style: {
                position: "fixed",
                inset: 0,
                zIndex: 2e3,
                boxSizing: "border-box",
                background: "rgba(0,0,0,0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
                cursor: "zoom-out",
              },
            },
            oge(Onizleme, {
              url: buyuk,
            }),
          ),
          document.body,
        ),
    );
  }

  yerlestir(oge(RagamayaEkrani), document.getElementById("ragamaya-ekrani"));
})();
