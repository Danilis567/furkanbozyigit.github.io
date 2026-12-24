// Bütün HTML sayfalarını tek yerden üretir.
// Çalıştırmak için (depo kökünde):  node araclar/sayfalari-olustur.mjs
// Metinleri ya da eser listesini değiştirdikten sonra bu komutu tekrar çalıştır.
// Yeni bir Türkçe yazının İngilizcesi assets/js/dil.js içindeki SOZLUK'e eklenir.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARAC = dirname(fileURLToPath(import.meta.url));
const KOK = join(ARAC, "..");

/* ---------- İçerik ---------- */

const ISIM = "Furkan Taha Bozyiğit";
const ARTSTATION = "https://www.artstation.com/yelyre_art";
const EPOSTA = "mailto:furkanbozyigitt@hotmail.com";

// Galerideki sırayla. Her eserin görselleri assets/img/eserler/<slug>/ klasöründedir:
//   kapak.jpg, yakin-1..3.jpg, katman-1.jpg (en arka) ve katman-2..4.webp (öne doğru), eski-1..2.jpg, once.jpg
// odak: telefonda dik kırpılan kapağın yatay odağı (%)
// ust: kapağın üst kenarının rengi; telefonda saat ve pil satırı bu renge boyanır
const ESERLER = [
  {
    baslik: "Suncrest Castle",
    slug: "mikatia-castle",
    odak: 54,
    ust: "#727272",
    kategori: "Çevre",
    alt: "Suncrest Castle – vadide bir kale",
    yakin: ["kale yakın plan", "kalenin solundaki ağaçlar", "koyunlar"],
    katman: ["arka plan, sis ve kale", "uzak tepeler", "toprak ve ot dokusu", "ağaçlar, çalılar ve koyunlar"],
    surgu: { once: "once.jpg", sonra: "sonra.jpg", onceAlt: "shader'sız ilk hali", sol: "Shadersız", sag: "Shaderlı" },
  },
  {
    baslik: "Asheswatch",
    slug: "asheswatch",
    odak: 47,
    ust: "#373634",
    kategori: "Çevre",
    alt: "Asheswatch: dumanlı tepede karanlık kale",
    yakin: ["ana kule", "köprü başı ve evler", "atlı yolcu"],
    katman: ["gökyüzü ve dağlar", "kale ve köprü", "sis", "yol ve atlı"],
    surgu: { once: "once.jpg", sonra: "kapak.jpg", onceAlt: "gölgesiz hali", sol: "Gölgesiz", sag: "Gölgeli" },
  },
  {
    baslik: "Two Cavalry",
    slug: "two-cavalry",
    odak: 61,
    ust: "#485162",
    kategori: "Çevre",
    alt: "Two Cavalry: tepedeki kale ve iki atlı",
    yakin: ["kale", "mızraklı süvari", "koşan atlı"],
    katman: ["gökyüzü", "kale ve tepe", "tarla, çit ve koşan atlı", "mızraklı süvari"],
  },
  {
    baslik: "Deer in The Mist",
    slug: "deer-in-the-mist",
    odak: 48,
    ust: "#1b2729",
    kategori: "Çevre",
    alt: "Deer in the Mist: sisli ormanda dereden su içen geyik ve yavrusu",
    yakin: ["geyik ve yavrusu", "yapraklı dal", "genç ağaç"],
    katman: ["arka plan, orman ve dere", "kıyı ve çimenler", "geyik ve yavrusu", "ön plan bitkileri"],
    yil: "2026",
    eski: [
      ["2024", "Deer in the Mist'in ilk hali"],
      ["2025", "Deer in the Mist'in eski hali"],
    ],
  },
  {
    baslik: "Dragon Waterfall",
    slug: "dragon-waterfall",
    odak: 61,
    ust: "#354343",
    kategori: "Çevre",
    alt: "Dragon Waterfall: şelaleler arasında uçan ejderha",
    yakin: ["ejderha", "yolcular", "sütun ve su"],
    katman: ["şelaleler", "ejderha", "sütunlar ve yolcular", "ışık ve su damlaları"],
  },
  {
    baslik: "Fallen Guardian",
    slug: "fallen-guardian",
    odak: 60,
    ust: "#2e2d2e",
    kategori: "Karakter",
    alt: "Fallen Guardian: ayı postlu kanatlı şövalye",
    yakin: ["ayı", "miğfer ve hale", "haç işlemeli zırh"],
  },
  {
    baslik: "Desert Environment",
    slug: "desert-environment",
    odak: 83,
    ust: "#285b6c",
    kategori: "Çevre",
    alt: "Desert Environment: çölde yüklü bir deve",
    yakin: ["deve", "kaya kemer", "kayalıklar"],
    katman: ["gökyüzü", "kayalıklar ve kum", "öndeki kayalar", "deve"],
  },
  {
    baslik: "Pluvia Cover Art",
    slug: "pluvia-cover-art",
    odak: 57,
    ust: "#07080a",
    kategori: "Kapak ve illüstrasyon",
    alt: "Pluvia Cover Art: mağarada fenerli sarı pelerinli karakter",
  },
  {
    baslik: "Ragamaya Concept Art & Workflow",
    slug: "ragamaya-concept-art-workflow",
    odak: 64,
    ust: "#12120b",
    kategori: "Eskiz ve süreç",
    alt: "Ragamaya Concept Art & Workflow",
    ragamaya: true, // karakter ekranı (assets/js/ragamaya.js)
  },
];

// Galerinin altındaki küçük kartlar: [başlık, dosya, görselin dikey odağı (%), açıklama]
const ESKIZLER = [
  ["Gün batımında şövalye", "sovalye", 12, "Gün batımında kılıcına yaslanan şövalye"],
  ["Kaleye bakan karakter", "kaleye-bakan-karakter", 8, "Kaleye bakan zırhlı karakter"],
  ["Kule", "kule", 10, "Taş kule"],
  ["Kayalıklar", "kayaliklar", 50, "Kayalıklar eskizi"],
  ["Bitkiler eskizi", "bitkiler", 50, "Bitkiler eskizi"],
];
const SEPARATORLER = [["Castles", "castles", 50, "Castles separatörü"]];

const SAYFALAR = [
  ["galeri", "Galeri", "konsept-art/"],
  ["mikatia", "Mikatia", "mikatia/"],
  ["caravania", "Caravania", "caravania/"],
  ["hakkimda", "Bana ulaş", "hakkimda/"],
];

// Renk paletinin renkleri ve maskeleri (araclar/renk-maskeleri.mjs hazırlar)
const RENKLER = JSON.parse(readFileSync(join(ARAC, "renkler.json"), "utf8"));

/* ---------- Yardımcılar ---------- */

const k = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const OK_SAG =
  '<svg viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M40 128h104M144 56v144l72-72Z"/></svg>';

const buton = (href, yazi) =>
  `<a class="buton" href="${href}" data-suzul="6,1"><span class="buton__yazi">${k(yazi)}</span><span class="buton__ok">${OK_SAG}</span></a>`;

const sayfaBaglantilari = (kok, aktif, sira, sinif) =>
  sira
    .map((id) => SAYFALAR.find((s) => s[0] === id))
    .map(([id, ad, yol]) => `<a class="${sinif}" href="${kok}${yol}index.html"${id === aktif ? ' aria-current="page"' : ""}>${ad}</a>`)
    .join("");

// ana: ana sayfada mıyız (isim orada bağlantı değildir; eser sayfalarında da ana sayfaya götürür)
function menu(kok, aktif, ana) {
  return `<nav class="menu" aria-label="Ana menü">
  ${!ana ? `<a class="menu__logo" href="${kok}index.html">${ISIM}</a>` : `<span class="menu__logo">${ISIM}</span>`}
  <div class="menu__sag">
    ${aktif ? `<a class="menu__baglanti" href="${kok}index.html">Anasayfa</a>` : ""}
    ${sayfaBaglantilari(kok, aktif, ["galeri", "mikatia", "caravania", "hakkimda"], "menu__baglanti")}
    <div class="menu__dil"><button type="button" data-dil="tr" lang="tr">TR</button><span>/</span><button type="button" data-dil="en" lang="en">EN</button></div>
    <button class="ses-dugmesi" type="button" aria-label="Sesi aç"></button>
    <button class="menu__ac" type="button" aria-label="Menü" aria-expanded="false" aria-controls="tam-menu"><span></span><span></span><span></span></button>
  </div>
</nav>
${tamMenu(kok, aktif, ana)}`;
}

// Telefonda üç çizgiye basınca açılan tam ekran menü (bilgisayarda görünmez)
function tamMenu(kok, aktif, ana) {
  return `<div class="tam-menu" id="tam-menu" inert>
  <div class="tam-menu__bulanik"></div>
  <nav class="tam-menu__liste" aria-label="Tam ekran menü">
    <a class="tam-menu__baglanti" href="${kok}index.html"${ana ? ' aria-current="page"' : ""}>Anasayfa</a>
    ${sayfaBaglantilari(kok, aktif, ["galeri", "mikatia", "caravania", "hakkimda"], "tam-menu__baglanti")}
  </nav>
  <div class="tam-menu__alt">
    <div class="menu__dil"><button type="button" data-dil="tr" lang="tr">TR</button><span>/</span><button type="button" data-dil="en" lang="en">EN</button></div>
    <a href="${ARTSTATION}" target="_blank" rel="noopener">ArtStation ↗</a>
  </div>
</div>`;
}

const isiklar = (adet, boyut, parlaklik, ust, alt, tohum) =>
  `<div class="isiklar" data-adet="${adet}" data-renk="#F3E38A" data-boyut="${boyut}" data-parlaklik="${parlaklik}" data-ust="${ust}" data-alt="${alt}" data-tohum="${tohum}"></div>`;

// Dik tutulan telefon: bu koşulda resimlerin yalnızca ekranda görünen kısmı iner (site.css'teki aynı koşulla birlikte değişmeli)
const TELEFON = "(max-width: 809px) and (max-aspect-ratio: 5/7)";

// Kapak resimlerinin telefon kopyaları: 1600×1130'luk asıl resmin içinde boş yerleri kesilmiş parçanın yeri [x, y, en, boy]
const KAPAK_TELEFON = {
  "1-arka.jpg": [400, 0, 800, 1130], // sis de bu resmin içinde
  "3-kiyi.webp": [400, 0, 800, 1130],
  "4-geyik-govde.webp": [517, 595, 486, 343],
  "4a-anne-bas.webp": [838, 552, 224, 287],
  "4b-yavru-bas.webp": [670, 783, 78, 73],
  "4c-anne-goz.webp": [918, 729, 32, 72],
  "5-on-sol.webp": [400, 0, 511, 1130],
  "6-on-sag.webp": [805, 621, 395, 509],
};

function altBilgi(kok, aktif) {
  // "Bana ulaş" sayfasında alt bilgi sahnenin devamıdır, ana sayfada düz renktir; ikisinde de orman katmanları olmaz
  const katman = (ad, derinlik, ek = "") =>
    `<div class="alt-bilgi__katman${ek}" data-derinlik="${derinlik}" data-kaydirma="0"><img src="${kok}assets/img/kapak/${ad}" alt="" loading="lazy" decoding="async"></div>`;
  const sahne =
    aktif === "hakkimda" || aktif === ""
      ? ""
      : `
  <div class="alt-bilgi__sahne" aria-hidden="true">
    ${katman("1-arka.jpg", 6, " alt-bilgi__katman--arka")}
    <div class="alt-bilgi__karartma"></div>
    ${isiklar(22, 4, 0.9, 5, 75, 11)}
    ${katman("5-on-sol.webp", 16)}
    ${katman("6-on-sag.webp", 16)}
  </div>`;
  return `<footer class="alt-bilgi">${sahne}
  <div class="alt-bilgi__icerik">
    <div class="alt-bilgi__kimlik">
      <p class="alt-bilgi__isim">${ISIM}</p>
      <p class="alt-bilgi__unvan">2D Oyun Sanatı ve İllüstrasyon</p>
    </div>
    <div class="alt-bilgi__sutunlar">
      <div class="alt-bilgi__grup">${sayfaBaglantilari(kok, aktif, ["mikatia", "galeri", "caravania", "hakkimda"], "alt-bilgi__baglanti")}</div>
      <div class="alt-bilgi__grup"><a class="alt-bilgi__baglanti" href="${ARTSTATION}" target="_blank" rel="noopener">ArtStation</a><a class="alt-bilgi__baglanti" href="${EPOSTA}">E-posta</a></div>
    </div>
    <p class="alt-bilgi__telif">© 2026 ${ISIM}. Tüm hakları saklıdır.</p>
  </div>
</footer>`;
}

// Gövdenin en başında çalışır: açılış perdesini, sayfa geçiş perdesini ve galeriden uçan görseli
// ilk boyamadan önce koyar, böylece arada beyaz/siyah bir titreme olmaz.
const ILK_BETIK = `<script>
(function () {
  // Sayfalar arası hafıza: açılış görüldü mü, geçiş, dil, ses.
  // Site dosyadan (çift tıklayarak) açılınca Firefox her sayfayı ayrı site sayar ve tarayıcı hafızasını paylaştırmaz.
  // O yüzden hafıza orada bir sonraki sayfaya adresin sonunda taşınır, varınca adres temizlenir.
  var dosyadan = location.protocol === "file:", ISARET = "#ftb=", kutu = {};
  var sakla = function (adres) {
    try { history.replaceState({ ftb: kutu }, "", adres || location.href); } catch (e) {}
  };
  if (dosyadan) {
    try {
      if (location.hash.indexOf(ISARET) === 0) {
        kutu = JSON.parse(decodeURIComponent(location.hash.slice(ISARET.length)));
        sakla(location.href.split("#")[0]);
      } else if (history.state && history.state.ftb) kutu = history.state.ftb;
    } catch (e) {}
  }
  var depo = (window.__ftbDepo = {
    // kalici: tarayıcı kapansa da hatırlansın (dil)
    oku: function (ad, kalici) {
      if (ad in kutu) return kutu[ad];
      try { return (kalici ? localStorage : sessionStorage).getItem(ad); } catch (e) { return null; }
    },
    yaz: function (ad, deger, kalici) {
      if (dosyadan) {
        kutu[ad] = deger;
        if (ad !== "ftb-gecis") sakla(); // geçiş yalnızca sonraki sayfaya gider, geri tuşunda yeniden oynamasın
      }
      try { (kalici ? localStorage : sessionStorage).setItem(ad, deger); } catch (e) {}
    },
    sil: function (ad) {
      if (dosyadan) { delete kutu[ad]; sakla(); }
      try { sessionStorage.removeItem(ad); } catch (e) {}
    },
    git: function (adres) {
      location.href = dosyadan ? adres.split("#")[0] + ISARET + encodeURIComponent(JSON.stringify(kutu)) : adres;
    },
  });
  var g = null, a = depo.oku("ftb-acilis-goruldu"), geri = false;
  try {
    g = JSON.parse(depo.oku("ftb-gecis"));
    geri = performance.getEntriesByType("navigation")[0].type === "back_forward";
  } catch (e) {}
  depo.sil("ftb-gecis");
  window.__ftbSiteIcinden = !!g || geri;
  window.__ftbUcanYap = function (u) {
    var d = document.createElement("div"), i = document.createElement("div");
    var yer = function (n, r) { n.style.left = r[0] + "px"; n.style.top = r[1] + "px"; n.style.width = r[2] + "px"; n.style.height = r[3] + "px"; };
    d.id = "ucan-gorsel";
    yer(d, u.kutu);
    yer(i, u.ic);
    i.style.backgroundImage = 'url("' + u.src + '")';
    d.appendChild(i);
    return d;
  };
  var p = document.createElement("div");
  p.id = "gecis-perdesi";
  p.setAttribute("aria-hidden", "true");
  if (!a && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="acilis" id="acilis" aria-hidden="true"><div class="acilis__panel"><div class="acilis__yazi" lang="en">Welcome</div><div class="acilis__bar"><div class="acilis__dolum"></div></div></div></div>');
  } else if (g) {
    p.style.background = g.renk;
    p.style.opacity = "1";
  }
  document.body.appendChild(p);
  var u = g && g.ucus ? document.body.appendChild(window.__ftbUcanYap(g.ucus)) : null;
  if (!g) return;
  // Geliş: sayfa hazır olur olmaz perde kalkar. Resimler beklenmez; kart görseli perde kalkarken yerine uçar.
  var html = document.documentElement, geldi = false;
  if (u) html.classList.add("ucuyor"); // büyük görsel, kopya yerine varana kadar gizli
  var gel = function () {
    if (geldi) return;
    geldi = true;
    var ana = u && document.getElementById("ana-gorsel");
    var ac = p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out" });
    p.style.opacity = "0";
    ac.onfinish = function () { p.style.pointerEvents = ""; };
    if (u && ana) uc(u, g.ucus, ana);
    else if (u) { u.remove(); html.classList.remove("ucuyor"); }
  };
  // GPU FLIP: hedef kutu başta (ve pencere değişince) ölçülür, uçuş yalnızca transform ile yapılır
  var uc = function (u, b, ana) {
    var ic = u.firstElementChild, img = ana.querySelector("img"), t0 = 0, SURE = 420;
    var kose = parseFloat(getComputedStyle(ana).borderTopLeftRadius) || 0;
    if (img) ic.style.backgroundPosition = getComputedStyle(img).objectPosition;
    var h = ana.getBoundingClientRect();
    var konumla = function () {
      u.style.left = h.left + "px";
      u.style.top = h.top + "px";
      u.style.width = h.width + "px";
      u.style.height = h.height + "px";
      u.style.transformOrigin = "0 0";
      ic.style.left = "0px";
      ic.style.top = "0px";
      ic.style.width = "100%";
      ic.style.height = "100%";
    };
    var olc = function () {
      h = ana.getBoundingClientRect();
      konumla();
    };
    konumla();
    u.style.borderRadius = kose + "px";
    addEventListener("resize", olc, { passive: true });
    var kare = function (t) {
      if (!u.isConnected) {
        removeEventListener("resize", olc);
        return;
      }
      t0 = t0 || t;
      var x = Math.min(1, (t - t0) / SURE), e = 1 - Math.pow(1 - x, 3), k = 1 - e;
      var sx0 = h.width ? b.kutu[2] / h.width : 1;
      var sy0 = h.height ? b.kutu[3] / h.height : 1;
      var dx = (b.kutu[0] - h.left) * k;
      var dy = (b.kutu[1] - h.top) * k;
      var sx = sx0 + (1 - sx0) * e;
      var sy = sy0 + (1 - sy0) * e;
      u.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      if (x < 1) return requestAnimationFrame(kare);
      removeEventListener("resize", olc);
      u.style.transform = "translate3d(0,0,0) scale(1,1)";
      html.classList.remove("ucuyor");
      // Büyük resim daha inmediyse kart görseli onun yerinde arka plan olarak bekler; başlık ve düğmeler kopyanın altında kalmaz
      if (img && !img.complete) {
        ana.style.background = ic.style.backgroundImage + " " + ic.style.backgroundPosition + " / cover no-repeat";
        img.addEventListener("load", function () { setTimeout(function () { ana.style.background = ""; }, 600); }, { once: true });
      }
      u.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }).onfinish = function () { u.remove(); };
    };
    requestAnimationFrame(kare);
  };
  document.addEventListener("DOMContentLoaded", gel);
  // İnternet yavaşsa betikleri de bekleme (İngilizce çeviri ve Caravania sahneleri betikle gelir, onlar bekler)
  if (depo.oku("ftb-dil", true) !== "en" && document.body.dataset.sayfa !== "caravania")
    setTimeout(function () { if (document.querySelector("main")) gel(); }, 400);
})();
</script>`;

// Tarayıcı stil ve betikleri 10 dakika saklar. Adrese dosyanın içeriğinden çıkan bir numara eklenir ki yeni sayfa eski stille açılmasın.
// Bu yüzden assets/css ya da assets/js değişince bu dosya yeniden çalıştırılmalı.
const surumlu = (yol) => `${yol}?v=${createHash("sha256").update(readFileSync(join(KOK, yol))).digest("hex").slice(0, 8)}`;

function sayfa({ yol, baslik, aciklama, id, aktif, betikler = [], ust, govde }) {
  const kok = "../".repeat(yol.split("/").filter(Boolean).length);
  const js = ["dil", "site", ...betikler].map((ad) => `<script src="${kok}${surumlu(`assets/js/${ad}.js`)}" defer></script>`).join("\n");
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${k(baslik)}</title>
<meta name="description" content="${k(aciklama)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Furkan Taha Bozyiğit">
<meta property="og:title" content="${k(baslik)}">
<meta property="og:description" content="${k(aciklama)}">
<meta property="og:url" content="https://furkanbozyigit.github.io/${yol ? yol.replace(/\/?$/, "/") : ""}">
<meta property="og:image" content="https://furkanbozyigit.github.io/assets/img/paylasim.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${ust ? `<meta name="theme-color" media="(max-width: 809px)" content="${ust}">\n` : ""}<meta name="theme-color" content="${id === "hakkimda" ? "#000000" : "#ffffff"}">
<link rel="stylesheet" href="${kok}${surumlu("assets/css/site.css")}">
${js}
</head>
<body data-sayfa="${id}" data-kok="${kok}"${ust ? ` style="--ust:${ust}"` : ""}>
${ILK_BETIK}
${menu(kok, aktif, id === "ana")}
<main>
${govde(kok).trim()}
</main>
${altBilgi(kok, aktif)}
</body>
</html>
`;
  const dosya = join(KOK, yol, "index.html");
  mkdirSync(dirname(dosya), { recursive: true });
  writeFileSync(dosya, html);
  console.log("yazıldı:", join(yol, "index.html"));
}

/* ---------- Ana sayfa ---------- */

sayfa({
  yol: "",
  id: "ana",
  ust: "#213033",
  aktif: "",
  baslik: `${ISIM} · 2D Game Art & Illustration`,
  aciklama: `2D oyun sanatçısı ve konsept artist ${ISIM}’in portfolyosu: ortamlar, karakterler ve geliştirilen oyunlar Mikatia ile Caravania.`,
  govde: (kok) => {
    const resim = (ad, ek = "") => {
      const [x, y, en, boy] = KAPAK_TELEFON[ad];
      return `<picture><source media="${TELEFON}" srcset="${kok}assets/img/kapak/${ad.replace(".", "-telefon.")}"><img class="katman__resim${ek}" style="--kx:${x};--ky:${y};--kg:${en};--kb:${boy}" src="${kok}assets/img/kapak/${ad}" alt="" decoding="async"></picture>`;
    };
    return `<header class="kapak" id="ana-sayfa">
  <div class="katman" data-derinlik="24">${resim("1-arka.jpg")}</div>
  <div class="katman kapak__sis"></div>
  <div class="katman" data-derinlik="60">${resim("3-kiyi.webp")}</div>
  <div class="katman" data-derinlik="44">${isiklar(26, 4.5, 1, 8, 62, 3)}</div>
  <div class="katman kapak__yazi-katmani" data-derinlik="44" data-solma>
    <div class="kapak__yazi">
      <p class="kapak__ust-satir">2D Oyun Çizimi &amp; İllüstrasyonlar</p>
      <h1 class="y-kapak kapak__baslik"><a href="${kok}konsept-art/index.html" data-gecis="portfolio"><span class="baslik-ust">Port</span><span class="baslik-alt">folyo</span></a></h1>
    </div>
  </div>
  <div class="katman" data-derinlik="120">${resim("5-on-sol.webp", " kapak__on-sol")}</div>
  <div class="katman" data-derinlik="130">${resim("6-on-sag.webp")}</div>
  <div class="katman" data-derinlik="80">
    ${resim("4-geyik-govde.webp")}
    <div class="geyik-kafa geyik-kafa--anne" data-pivot="0.5334,0.5778">${resim("4a-anne-bas.webp")}${resim("4c-anne-goz.webp", " anne-goz")}</div>
    <div class="geyik-kafa geyik-kafa--yavru" data-pivot="0.4254,0.7398">${resim("4b-yavru-bas.webp")}</div>
  </div>
  <button class="kapak__derinlik" type="button" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="4.5" width="8" height="15" rx="1.8" transform="rotate(14 12 12)"/><path d="M4 9v6M20 9v6"/></svg><span>Derinlik için dokun</span></button>
  <div class="kapak__ipucu" aria-hidden="true"><span class="yalniz-genis">Aşağı kaydır</span><span class="yalniz-telefon">Dokun veya aşağı kaydır</span><span class="ipucu-cizgi"></span></div>
</header>

<section class="sanatci" id="hakkimda-bolum" aria-labelledby="sanatci-baslik">
  <div class="sanatci__cizgi" aria-hidden="true"></div>
  <div class="kap">
    <div class="sanatci__metin">
      <h2 class="y-bolum" id="sanatci-baslik" data-yazi="harf">Ben Furkan.</h2>
      <p class="y-govde" data-yazi="satir">2D oyun sanatçısı ve konsept artistim. Grafik tasarım okurken oyunlara çizmeye başladım. Şu an iki bağımsız oyunun görsel dünyasını kuruyorum: elle boyanan bir macera olan Mikatia ve piksel bir ticaret oyunu olan Caravania.</p>
      ${buton(`${kok}hakkimda/index.html`, "Bana ulaş")}
    </div>
    <img class="sanatci__portre" src="${kok}assets/img/ana/portre.png" srcset="${kok}assets/img/ana/portre-720.png 720w, ${kok}assets/img/ana/portre.png 1348w" sizes="(max-width: 809px) 56vw, 480px" width="480" height="480" alt="${ISIM} otoportresi" loading="lazy" decoding="async" data-suzul="14,1.2">
  </div>
</section>`;
  },
});

/* ---------- Galeri ---------- */

const gorselYolu = (kok, e, ad) => `${kok}assets/img/eserler/${e.slug}/${ad}`;

// Küçük kopyalar (ad-900.jpg, ad-1600.jpg): kartlarda telefon dev resmi çözüp kaydırırken takılmasın diye
// srcset ile verilir. Kopya yoksa (resim zaten küçükse) yalnızca asıl dosya kullanılır.
const srcset = (klasor, ad, url) => {
  const taban = ad.replace(/\.jpg$/, "");
  const parca = [900, 1600].filter((w) => existsSync(join(KOK, klasor, `${taban}-${w}.jpg`))).map((w) => `${url.replace(/[^/]+$/, "")}${taban}-${w}.jpg ${w}w`);
  if (!parca.length) return "";
  return ` srcset="${parca.join(", ")}, ${url} 2560w" sizes="(max-width: 809px) 50vw, 560px"`;
};


const kart = (kok, e) => `<a class="kart" href="${kok}konsept-art/${e.slug}/index.html" data-gecis="kart">
      <div class="kart__gorsel"><img src="${gorselYolu(kok, e, "kapak.jpg")}"${srcset(`assets/img/eserler/${e.slug}`, "kapak.jpg", gorselYolu(kok, e, "kapak.jpg"))} alt="${k(e.alt)}" loading="lazy" decoding="async"></div>
      <div class="kart__bilgi"><h2 class="y-kart" data-yazi="solma">${k(e.baslik)}</h2><span class="y-etiket">${k(e.kategori)}</span></div>
    </a>`;

const eskiz = (kok, [baslik, dosya, odak, alt]) => `<figure class="eskiz">
        <button class="eskiz__kutu" type="button" data-baslik="${k(baslik)}" aria-label="${k(baslik)} (büyüt)"><img src="${kok}assets/img/eskizler/${dosya}.jpg"${srcset("assets/img/eskizler", `${dosya}.jpg`, `${kok}assets/img/eskizler/${dosya}.jpg`)} alt="${k(alt)}" style="object-position:50% ${odak}%" loading="lazy" decoding="async"></button>
        <figcaption>${k(baslik)}</figcaption>
      </figure>`;

sayfa({
  yol: "konsept-art",
  id: "galeri",
  aktif: "galeri",
  betikler: ["buyut", "galeri"],
  baslik: `Galeri · ${ISIM}`,
  aciklama: "Oyunlar, kapaklar ve kişisel projeler için çizilmiş ortamlar, karakterler ve süreç çalışmaları.",
  govde: (kok) => `<section class="galeri-basi">
  <div class="kap yukari-gel">
    <h1 class="y-bolum" data-yazi="harf">İllüstrasyonlar</h1>
    <p class="y-giris">Oyunlar, kapaklar ve kişisel projeler için çizdiğim ortamlar, karakterler ve süreç çalışmaları.</p>
  </div>
</section>
<section class="galeri" aria-label="Eserler">
  <div class="kap">
    <div class="duzen" role="group" aria-label="Görünüm">
      <button type="button" class="duzen__dugme" data-duzen="ikili" aria-label="İkili ızgara" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg></button>
      <button type="button" class="duzen__dugme" data-duzen="tekli" aria-label="Tekli düzen" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="8" rx="1.5"/><rect x="3" y="13" width="18" height="8" rx="1.5"/></svg></button>
    </div>
    <div class="kart-izgara" data-duzen="ikili">
    ${ESERLER.map((e) => kart(kok, e)).join("\n    ")}
    </div>
  </div>
</section>
<section class="galeri eskizler">
  <div class="kap">
    <h2 class="y-bolum" data-yazi="harf">Diğer Konseptlerim ve Eskizlerim</h2>
    <div>
      <div class="eskiz-izgara">
      ${ESKIZLER.map((s) => eskiz(kok, s)).join("\n      ")}
      </div>
      <h3>Separatörler</h3>
      <div class="eskiz-izgara">
      ${SEPARATORLER.map((s) => eskiz(kok, s)).join("\n      ")}
      </div>
    </div>
  </div>
</section>`,
});

/* ---------- Eser sayfaları ---------- */

function eserSayfasi(kok, e) {
  const g = (ad) => gorselYolu(kok, e, ad);
  const alt = (yazi) => k(`${e.baslik}: ${yazi}`);
  const uzanti = (i) => (i === 0 ? "jpg" : "webp");
  const bolumler = [];

  // Telefonda başlık kapağın üstünde dev yazıyla durur; --harf (en uzun kelime) ekrana sığacak boyu belirler
  const enUzun = Math.max(...e.baslik.split(" ").map((s) => s.length));
  bolumler.push(`<div class="eser__baslik" style="--harf:${enUzun}">
      <p class="eser__kunye"><span>${e.kategori}</span>${e.yil ? `<span>${e.yil}</span>` : ""}</p>
      <h1 class="y-bolum" data-yazi="harf">${k(e.baslik)}</h1>
    </div>`);

  const katmanlar = e.katman
    ? `
      <div class="katmanlar" id="katmanlar">
        ${e.katman.map((ad, i) => `<div class="katman-panel" data-ad="${k(ad[0].toLocaleUpperCase("tr") + ad.slice(1))}"><img src="${g(`katman-${i + 1}.${uzanti(i)}`)}" alt="${alt(ad)}" loading="lazy" decoding="async" draggable="false"></div>`).join("\n        ")}
        <p class="katmanlar__ipucu">Tıkla ve önizle</p>
      </div>`
    : "";
  bolumler.push(`<div class="ana-gorsel" id="ana-gorsel" style="--odak:${e.odak}%;--eser-ust:${e.ust}">
      <img src="${g("kapak.jpg")}" alt="${k(e.alt)}" decoding="async" draggable="false">${e.yil ? `<span class="yil">${e.yil}</span>` : ""}${katmanlar}
      <div class="eser__ipucu" aria-hidden="true"><span>Dokun veya aşağı kaydır</span><span class="ipucu-cizgi"></span></div>
      <div class="palet" id="palet" data-renkler="${k(JSON.stringify(RENKLER[e.slug]))}"></div>
    </div>`);

  if (e.ragamaya) bolumler.push(`<div id="ragamaya-ekrani"></div>`);

  if (e.yakin)
    bolumler.push(`<div class="yakinlar">
      ${e.yakin.map((ad, i) => `<div class="yakin"><div><img src="${g(`yakin-${i + 1}.jpg`)}" alt="${alt(ad)}" loading="lazy" decoding="async"></div></div>`).join("\n      ")}
    </div>`);

  bolumler.push(`<div class="program"><img src="${kok}assets/img/ortak/procreate.png" width="64" height="64" alt="Procreate ile çizildi" title="Procreate" loading="lazy" decoding="async"></div>`);

  if (e.eski)
    bolumler.push(`<div class="eskiler">
      <p class="y-etiket">Bu çalışma, daha önce çizdiğim bir görselin yeniden çizimi. Eski hali:</p>
      ${e.eski.map(([yil, a], i) => `<div class="eski"><div><img src="${g(`eski-${i + 1}.jpg`)}" alt="${k(a)}" loading="lazy" decoding="async"><span class="yil">${yil}</span></div></div>`).join("\n      ")}
    </div>`);

  if (e.surgu)
    bolumler.push(`<div class="surgu">
      <img src="${g(e.surgu.sonra)}" alt="${k(e.alt)}" loading="lazy" decoding="async" draggable="false">
      <img class="surgu__once" src="${g(e.surgu.once)}" alt="${alt(e.surgu.onceAlt)}" loading="lazy" decoding="async" draggable="false">
      <span class="surgu__cizgi"></span><span class="surgu__tutamac" aria-hidden="true">↔</span>
      <span class="surgu__etiket">${e.surgu.sol}</span><span class="surgu__etiket surgu__etiket--sag">${e.surgu.sag}</span>
    </div>`);

  bolumler.push(`<div class="bosluk"></div>`);
  bolumler.push(`<a class="iletisim-kutusu" href="${kok}hakkimda/index.html" data-suzul="6,1">
      <span>Bir projen mi var?</span>
      <strong>BANA ULAŞ</strong>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
    </a>`);
  bolumler.push(`<div class="diger diger__cizgi"></div>`);
  bolumler.push(`<p class="diger y-etiket">Diğer işler</p>`);
  bolumler.push(`<div class="kapi" id="kapi">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="26" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/><circle class="kapi__dolum" cx="32" cy="32" r="26" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-dasharray="163.363" stroke-dashoffset="163.363" transform="rotate(-90 32 32)"/><path class="kapi__ok" d="M32 24v15m-6-6 6 6 6-6" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>Daha fazlası için aşağı kaydır</span>
    </div>`);
  bolumler.push(`<div class="diger diger__liste kart-izgara" data-duzen="ikili">
    ${ESERLER.map((x) => kart(kok, x)).join("\n    ")}
    </div>`);

  return `<a class="geri-ok" href="${kok}konsept-art/index.html" aria-label="Galeriye dön"><span class="geri-ok__ok">←</span><svg width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M25 6H1.5M6.5 1 1.5 6l5 5"/></svg><span class="geri-ok__yazi">Galeri</span></a>
<article class="eser">
  <div class="kap">
    ${bolumler.join("\n    ")}
  </div>
</article>`;
}

for (const e of ESERLER)
  sayfa({
    yol: `konsept-art/${e.slug}`,
    id: "eser",
    ust: e.ust,
    aktif: "",
    betikler: ["buyut", "eser", ...(e.ragamaya ? ["arayuz", "ragamaya-telefon", "ragamaya"] : [])],
    baslik: `${e.baslik} · ${ISIM}`,
    aciklama: e.alt,
    govde: (kok) => eserSayfasi(kok, e),
  });

/* ---------- Mikatia: sayfa daha sonra eklenecek ---------- */

sayfa({
  yol: "mikatia",
  id: "mikatia",
  aktif: "mikatia",
  baslik: `Mikatia · ${ISIM}`,
  aciklama: "Mikatia: elle çizilmiş bir 2D aksiyon macera oyunu.",
  govde: () => `<section class="bos-sayfa"><h1 class="gizli">Mikatia</h1></section>`,
});

/* ---------- Caravania ---------- */

sayfa({
  yol: "caravania",
  id: "caravania",
  aktif: "caravania",
  betikler: ["arayuz", "caravania"],
  baslik: `Caravania · ${ISIM}`,
  aciklama: "Caravania: piksel bir ticaret oyunu. Fragman, yürüyen kervan, tüccar odası ve gece kampı.",
  // Sahnelerin içini assets/js/caravania.js çizer (data-sahne)
  govde: (kok) => `<div id="caravania-sayfa">
  <section class="car-fragman" data-sahne="fragman"></section>
  <section class="car-sahne car-sahne--gunduz">
    <div class="car-sahne__yazi"><div class="kap">
      <h1><img class="car-logo" src="${kok}assets/img/caravania/logo.png" width="330" height="94" alt="Caravania" decoding="async"></h1>
      <h2 class="y-bolum">Her yolculuk yeni bir hikâye.</h2>
      <p class="y-govde">Bir kervanbaşı ticaret ve keşif dolu bir yolculuğa çıkar. Uzak diyarları keşfeder, yeni tüccarlarla tanışır ve kervanını büyüterek uçsuz bucaksız çöl yollarında kendi hikâyesini yazar.</p>
    </div></div>
    <div class="car-tuval" data-sahne="yolculuk"></div>
  </section>
  <section class="car-ticaret">
    <div class="car-ticaret__ic">
      <h2 class="y-bolum">Tüccar odası</h2>
      <p class="y-govde">Tüccarların üstüne gel, ne sattıklarını gör. Sağdaki ilan panosuna tıklayıp bir görev al.</p>
      <div data-sahne="ticaret"></div>
    </div>
  </section>
  <section class="car-sahne car-sahne--gece">
    <div class="car-sahne__yazi"><div class="kap">
      <h2 class="y-bolum">Gece olunca kampı koru</h2>
      <p class="y-govde">Karanlıkta kampa haydutlar ve vahşi hayvanlar yaklaşır. Üstlerine tıklayıp geri püskürt.</p>
    </div></div>
    <div class="car-tuval" data-sahne="kamp"></div>
  </section>
  <section class="car-parcalar">
    <div class="kap">
      <div class="car-parcalar__bas">
        <h2 class="y-bolum">Dünyayı kuran parçalar</h2>
        <p class="y-govde">Şehirler, bitkiler, kasalar ve düşmanlar. Oyunun dünyası bu küçük parçaların bir araya gelmesiyle kuruluyor.</p>
      </div>
      <div class="car-parcalar__sekmeler" data-sahne="parcalar"></div>
    </div>
  </section>
</div>`,
});

/* ---------- Bana ulaş ---------- */

sayfa({
  yol: "hakkimda",
  id: "hakkimda",
  aktif: "hakkimda",
  betikler: ["iletisim"],
  baslik: `Bana ulaş · ${ISIM}`,
  aciklama: `${ISIM} ile ArtStation ya da e-posta üzerinden iletişim.`,
  govde: (kok) => `<div class="iletisim" id="hakkimda-sayfa">
  <div class="sahne" aria-hidden="true">
    ${[1, 2, 3, 4]
      .map((i) => {
        // Dik telefonda gökyüzü, kale ve sis tek resimdir (zaten birlikte kayarlar): 1 numara üçünü taşır, 2 ve 3 boş kalır
        const klasor = `${kok}assets/img/eserler/asheswatch/`;
        const tel = i === 1 ? klasor + "sahne-arka-telefon.jpg" : i === 4 ? klasor + "sahne-on-telefon.webp" : "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
        const sinif = i === 4 ? "" : i === 1 ? ' class="sahne__uzak"' : ' class="sahne__uzak sahne__bos"';
        return `<picture><source media="${TELEFON}" srcset="${tel}"><img${sinif} src="${klasor}katman-${i}.${i === 1 ? "jpg" : "webp"}" alt="" decoding="async" draggable="false"></picture>`;
      })
      .join("\n    ")}
  </div>
  <section class="iletisim__bolum">
    <div class="kap">
      <div class="iletisim__yazi yukari-gel">
        <h1 class="y-bolum" data-yazi="harf">Bir projen mi var?</h1>
        <p class="y-giris">Bana ArtStation ya da e-posta üzerinden ulaşabilirsin.</p>
        <a class="y-bolum" href="${ARTSTATION}" target="_blank" rel="noopener">ArtStation ↗</a>
      </div>
      <form class="mail" action="${EPOSTA}" novalidate>
        <input type="email" name="eposta" autocomplete="email" placeholder="E-posta adresin" aria-label="E-posta adresin">
        <textarea name="mesaj" rows="6" placeholder="Mesajın" aria-label="Mesajın"></textarea>
        <div data-dil-yok><button type="submit">Gönder →</button><span role="status"></span></div>
      </form>
    </div>
  </section>
</div>`,
});

/* ---------- Seslerin dosyadan açılan site için kopyası ---------- */

// Site internet sunucusu olmadan (index.html'e çift tıklayarak) açılınca tarayıcı mp3 dosyalarını okutmaz.
// Bu yüzden her sesin .mp3.js kopyası da tutulur; yalnızca o durumda kullanılır.
for (const klasor of readdirSync(join(KOK, "assets", "ses"))) {
  const yol = join(KOK, "assets", "ses", klasor);
  for (const ad of readdirSync(yol).filter((a) => a.endsWith(".mp3"))) {
    const hedef = join(yol, ad + ".js");
    const icerik = `window.__ftbSesVerisi = "${readFileSync(join(yol, ad)).toString("base64")}";\n`;
    if (!existsSync(hedef) || readFileSync(hedef, "utf8") !== icerik) writeFileSync(hedef, icerik);
  }
}
