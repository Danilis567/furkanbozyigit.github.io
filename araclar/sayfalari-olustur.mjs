// Bütün HTML sayfalarını tek yerden üretir.
// Çalıştırmak için (depo kökünde):  node araclar/sayfalari-olustur.mjs
// Metinleri ya da eser listesini değiştirdikten sonra bu komutu tekrar çalıştır.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- İçerik ---------- */

const ISIM = "Furkan Taha Bozyiğit";
const ARTSTATION = "https://www.artstation.com/yelyre_art";
const EPOSTA = "mailto:furkanbozyigitt@hotmail.com";

const ESER_ACIKLAMA =
  "Bu eserin kısa açıklaması buraya gelecek: hangi oyun ya da proje için çizildiği, nasıl bir süreçten geçtiği.";

const ESERLER = [
  ["Deer in The Mist", "deer-in-the-mist", "Ortam"],
  ["Mikatia Castle", "mikatia-castle", "Ortam"],
  ["Asheswatch", "asheswatch", "Ortam"],
  ["Dragon Waterfall", "dragon-waterfall", "Ortam"],
  ["Fallen Guardian", "fallen-guardian", "Karakter"],
  ["Desert Environment", "desert-environment", "Ortam"],
  ["Pluvia Cover Art", "pluvia-cover-art", "Kapak ve illüstrasyon"],
  ["Ragamaya Concept Art & Workflow", "ragamaya-concept-art-workflow", "Eskiz ve süreç"],
  ["Fire Particle Simulation", "fire-particle-simulation", "Eskiz ve süreç"],
  ["My Other Concepts & Sketches", "my-other-concepts-sketches", "Eskiz ve süreç"],
].map(([baslik, slug, kategori]) => ({ baslik, slug, kategori, aciklama: ESER_ACIKLAMA }));

const SAYFALAR = [
  ["galeri", "Galeri", "konsept-art/"],
  ["mikatia", "Mikatia", "mikatia/"],
  ["caravania", "Caravania", "caravania/"],
  ["hakkimda", "Hakkımda", "hakkimda/"],
];

/* ---------- Yardımcılar ---------- */

const k = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const IKON = {
  okSag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
  okCapraz:
    '<svg class="tanitim__ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10"/></svg>',
  kapat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
};

const buton = (href, yazi) =>
  `<a class="buton" href="${href}"><span class="buton__yazi">${k(yazi)}</span><span class="buton__ok">${IKON.okSag}</span></a>`;

function menu(kok, aktif) {
  const baglantilar = SAYFALAR.map(
    ([id, ad, yol]) =>
      `<a class="menu__baglanti" href="${kok}${yol}"${id === aktif ? ' aria-current="page"' : ""}>${ad}</a>`
  ).join("");
  return `<nav class="menu" aria-label="Ana menü">
  <a class="menu__logo" href="${kok}" lang="en">HOME</a>
  <div class="menu__sag">
    <div class="menu__baglantilar">${baglantilar}</div>
    <div class="menu__dil"><span>TR</span><span>/</span><span>EN</span></div>
    <button class="ses-dugmesi" type="button" aria-label="Orman sesini aç / kapat" aria-pressed="false"></button>
  </div>
</nav>`;
}

function altBilgi(kok, aktif) {
  const img = (ad) => `${kok}assets/img/kapak/${ad}`;
  const sira = ["mikatia", "galeri", "caravania", "hakkimda"];
  const sayfaLink = sira
    .map((id) => SAYFALAR.find((s) => s[0] === id))
    .map(
      ([id, ad, yol]) =>
        `<a class="alt-bilgi__baglanti" href="${kok}${yol}"${id === aktif ? ' aria-current="page"' : ""}>${ad}</a>`
    )
    .join("");
  return `<footer class="alt-bilgi">
  <div class="alt-bilgi__sahne" aria-hidden="true">
    <div class="alt-bilgi__katman alt-bilgi__katman--arka" data-derinlik="6" data-kaydirma="0"><img src="${img("1-arka.jpg")}" alt="" loading="lazy"></div>
    <div class="katman alt-bilgi__karartma"></div>
    <div class="katman"><div class="isiklar" data-adet="22" data-renk="#F3E38A" data-boyut="4" data-parlaklik="0.9" data-ust="5" data-alt="75" data-tohum="11"></div></div>
    <div class="alt-bilgi__katman" data-derinlik="16" data-kaydirma="0"><img src="${img("5-on-sol.webp")}" alt="" loading="lazy"></div>
    <div class="alt-bilgi__katman" data-derinlik="16" data-kaydirma="0"><img src="${img("6-on-sag.webp")}" alt="" loading="lazy"></div>
  </div>
  <div class="alt-bilgi__icerik">
    <div class="alt-bilgi__kimlik">
      <p class="alt-bilgi__isim">${ISIM}</p>
      <p class="alt-bilgi__unvan">2D Game Art &amp; Illustration</p>
    </div>
    <div class="alt-bilgi__sutunlar">
      <div class="alt-bilgi__grup">${sayfaLink}</div>
      <div class="alt-bilgi__grup">
        <a class="alt-bilgi__baglanti" href="${ARTSTATION}" target="_blank" rel="noopener">ArtStation</a>
        <a class="alt-bilgi__baglanti" href="${EPOSTA}">E-posta</a>
      </div>
    </div>
    <p class="alt-bilgi__telif">© 2026 ${ISIM}. Tüm hakları saklıdır.</p>
  </div>
</footer>`;
}

// Gövdenin en başında çalışır: açılış perdesini ya da sayfa geçiş perdesini
// ilk boyamadan önce koyar, böylece arada beyaz/siyah bir titreme olmaz.
const ILK_BETIK = `<script>(function(){var d=document,b=d.body,a=null,g=null,r=matchMedia("(prefers-reduced-motion: reduce)").matches;try{a=sessionStorage.getItem("ftb-acilis-goruldu");g=sessionStorage.getItem("ftb-gecis");sessionStorage.removeItem("ftb-gecis")}catch(e){}var p=d.createElement("div");p.id="gecis-perdesi";p.className="gecis-perdesi";p.setAttribute("aria-hidden","true");if(!a&&!r){window.__ftbAcilisOlacak=true;b.insertAdjacentHTML("afterbegin",'<div class="acilis" id="acilis" aria-hidden="true"><div class="acilis__panel"><div class="acilis__yazi" lang="en">Welcome</div><div class="acilis__bar"><div class="acilis__dolum"></div></div></div></div>')}else if(g){p.style.background=g;p.style.opacity="1"}b.appendChild(p)})();</script>`;

function sayfa({ yol, baslik, aciklama, id, aktif, govde }) {
  const derinlik = yol === "" ? 0 : yol.split("/").filter(Boolean).length;
  const kok = "../".repeat(derinlik);
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${k(baslik)}</title>
<meta name="description" content="${k(aciklama)}">
<meta name="theme-color" content="${id === "hakkimda" ? "#000000" : "#ffffff"}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Space+Grotesk:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="${kok}assets/css/site.css">
${id === "ana" ? `<link rel="preload" as="image" href="${kok}assets/img/kapak/1-arka.jpg">\n` : ""}<script src="${kok}assets/js/site.js" defer></script>
</head>
<body data-sayfa="${id}">
${ILK_BETIK}
${menu(kok, aktif)}
<main>
${govde(kok)}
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
  aktif: "",
  baslik: `${ISIM} | Portfolio`,
  aciklama: "2D oyun sanatçısı ve konsept artist Furkan Taha Bozyiğit'in portfolyosu.",
  govde: (kok) => {
    const img = (ad) => `${kok}assets/img/kapak/${ad}`;
    const resim = (ad, ek = "") => `<img class="katman__resim${ek}" src="${img(ad)}" alt="" decoding="async">`;
    return `<header class="kapak" id="ana-sayfa">
  <div class="katman" data-derinlik="24">${resim("1-arka.jpg")}</div>
  <div class="katman kapak__sis"></div>
  <div class="katman" data-derinlik="60">${resim("3-kiyi.webp")}</div>
  <div class="katman" data-derinlik="44"><div class="isiklar" data-adet="26" data-renk="#F3E38A" data-boyut="4.5" data-parlaklik="1" data-ust="8" data-alt="62" data-tohum="3"></div></div>
  <div class="katman kapak__yazi-katmani" data-derinlik="44" data-solma>
    <div class="kapak__yazi">
      <p class="kapak__ust-satir" lang="en">2D Game Art &amp; Illustrations</p>
      <h1 class="y-kapak kapak__baslik" lang="en"><a href="${kok}konsept-art/" data-gecis="portfolio">Portfolio</a></h1>
    </div>
  </div>
  <div class="katman" data-derinlik="120">${resim("5-on-sol.webp")}</div>
  <div class="katman" data-derinlik="130">${resim("6-on-sag.webp")}</div>
  <div class="katman" data-derinlik="80">
    ${resim("4-geyik-govde.webp")}
    <div class="geyik-kafa geyik-kafa--anne" data-pivot="0.5334,0.5778">${resim("4a-anne-bas.webp")}${resim("4c-anne-goz.webp", " anne-goz")}</div>
    <div class="geyik-kafa geyik-kafa--yavru" data-pivot="0.4254,0.7398">${resim("4b-yavru-bas.webp")}</div>
  </div>
  <div class="kapak__ipucu" aria-hidden="true"><span>Aşağı kaydır</span><span class="kapak__ipucu-cizgi"></span></div>
</header>

<section class="sanatci" aria-labelledby="sanatci-baslik">
  <div class="sanatci__cizgi" aria-hidden="true"></div>
  <div class="sanatci__metin">
    <h2 class="y-bolum" id="sanatci-baslik">Ben Furkan.</h2>
    <p class="y-govde">2D oyun sanatçısı ve konsept artistim. Grafik tasarım okurken oyunlara çizmeye başladım. Şu an iki bağımsız oyunun görsel dünyasını kuruyorum: elle boyanan bir macera olan Mikatia ve piksel bir ticaret oyunu olan Caravania.</p>
    ${buton(`${kok}hakkimda/`, "Hakkımda")}
  </div>
  <div class="yer-tutucu sanatci__gorsel">Buraya bir çizimin ya da çalışırken çekilmiş bir fotoğrafın gelecek</div>
</section>

<aside class="tanitim" aria-label="Oyunlarım" aria-hidden="true">
  <a class="tanitim__yari" href="${kok}mikatia/">
    <h2 class="y-bolum">Mikatia</h2>
    <p>Elle çizilmiş bir macera oyunu.</p>
    ${IKON.okCapraz}
  </a>
  <a class="tanitim__yari" href="${kok}caravania/">
    <h2 class="y-bolum">Caravania</h2>
    <p>Piksel sanatla bir ticaret ve kervan oyunu.</p>
    ${IKON.okCapraz}
  </a>
  <button class="tanitim__kapat" type="button" aria-label="Kapat">${IKON.kapat}</button>
</aside>`;
  },
});

/* ---------- Galeri ---------- */

sayfa({
  yol: "konsept-art",
  id: "galeri",
  aktif: "galeri",
  baslik: `Galeri | ${ISIM}`,
  aciklama: "Oyunlar, kapaklar ve kişisel projeler için çizilmiş ortamlar, karakterler ve süreç çalışmaları.",
  govde: () => `<section class="sayfa-basi">
  <div class="kap yukari-gel">
    <p class="y-etiket">Konsept Art</p>
    <h1 class="y-bolum">Çizimler</h1>
    <p class="y-giris">Oyunlar, kapaklar ve kişisel projeler için çizdiğim ortamlar, karakterler ve süreç çalışmaları.</p>
  </div>
</section>
<section class="galeri" aria-label="Eserler">
  <div class="kap galeri__izgara">
${ESERLER.map(
  (e) => `    <a class="kart" href="${e.slug}/">
      <div class="kart__gorsel"><div class="kart__gorsel-ic"></div></div>
      <div class="kart__bilgi"><h2 class="y-kart">${k(e.baslik)}</h2><span class="y-etiket">${k(e.kategori)}</span></div>
    </a>`
).join("\n")}
  </div>
</section>`,
});

for (const e of ESERLER) {
  sayfa({
    yol: `konsept-art/${e.slug}`,
    id: "detay",
    aktif: "galeri",
    baslik: `${e.baslik} | ${ISIM}`,
    aciklama: e.aciklama,
    govde: () => `<article class="eser">
  <div class="kap">
    <a class="metin-baglanti y-kucuk" href="../">← Tüm konsept artlar</a>
    <div class="eser__baslik yukari-gel">
      <p class="y-etiket">${k(e.kategori)}</p>
      <h1 class="y-bolum">${k(e.baslik)}</h1>
    </div>
    <div class="eser__gorsel" role="img" aria-label="${k(e.baslik)} görseli yakında"></div>
    <p class="y-giris">${k(e.aciklama)}</p>
  </div>
</article>`,
  });
}

/* ---------- Mikatia ---------- */

const blok = ([baslik, metin], yerTutucu = "Görsel gelecek") => `<div class="blok">
      <div class="kesik kare">${yerTutucu}</div>
      <h3 class="y-kart">${baslik}</h3>
      <p>${metin}</p>
    </div>`;

sayfa({
  yol: "mikatia",
  id: "mikatia",
  aktif: "mikatia",
  baslik: `Mikatia | ${ISIM}`,
  aciklama: "Mikatia: elle çizilmiş bir 2D aksiyon macera oyunu.",
  govde: () => `<section class="sayfa-basi">
  <div class="kap yukari-gel">
    <p class="y-etiket">Erken geliştirme aşamasında bir oyun</p>
    <h1 class="y-kapak" lang="en">Mikatia</h1>
    <p class="y-giris">Elle çizilmiş bir 2D aksiyon macera oyunu. Katman katman boyanmış ortamlar ve derinlik hissi veren bir kamera ile her sahne bir resim gibi kuruluyor.</p>
  </div>
</section>
<section class="mikatia-ana">
  <div class="kap"><div class="kesik" data-hiz="92">Ana oyun görseli buraya gelecek</div></div>
</section>
<section class="bolum bolum--gri">
  <div class="kap">
    <div class="bolum__bas">
      <p class="y-etiket">Dünya</p>
      <h2 class="y-bolum">Katmanlarla kurulan bir dünya</h2>
    </div>
    <div class="uclu">
    ${[
      ["Ortamlar", "Kaleler, ormanlar ve yıkık köyler. Her sahne ön, orta ve arka plan katmanlarına ayrılarak çiziliyor."],
      ["Karakterler", "Kahraman, düşmanlar ve yan karakterler için tasarımlar ve poz çalışmaları."],
      ["Süreç", "Eskizden son boyamaya: renk denemeleri, ışık çalışmaları ve katman hazırlığı."],
    ]
      .map((b) => blok(b))
      .join("\n    ")}
    </div>
  </div>
</section>`,
});

/* ---------- Caravania ---------- */

sayfa({
  yol: "caravania",
  id: "caravania",
  aktif: "caravania",
  baslik: `Caravania | ${ISIM}`,
  aciklama: "Caravania: A Caravan's Tale. 2D piksel art oyun fragmanı.",
  govde: (kok) => `<header class="car-hero" id="caravania-sayfa">
  <div class="car-hero__col" data-derinlik="24">
    <div class="car-hero__resim"></div>
    <div class="portal" aria-hidden="true"><span class="portal__isin"></span><span class="portal__kure"></span></div>
  </div>
  <div class="car-hero__logo" data-derinlik="44" data-solma>
    <h1><img src="${kok}assets/img/caravania/logo.png" width="520" height="150" alt="Caravania"></h1>
    <p class="car-hero__alt">A Caravan’s Tale</p>
  </div>
</header>

<section class="car-tanitim">
  <div class="kap">
    <div class="car-tanitim__sol">
      <p class="y-etiket car-etiket">2D piksel art oyun fragmanı</p>
      <h2 class="y-bolum">Her yolculuk yeni bir hikâye.</h2>
    </div>
    <div class="car-tanitim__sag">
      <p class="y-govde">Bir kervanbaşı ticaret ve keşif dolu bir yolculuğa çıkar. Uzak diyarları keşfeder, yeni tüccarlarla tanışır ve kervanını büyüterek uçsuz bucaksız çöl yollarında kendi hikâyesini yazar.</p>
      <dl class="kunye">
        ${[
          ["Tür", "Oyun tanıtım fragmanı"],
          ["Teknik", "2D piksel art"],
          ["Süre", "1–1,5 dakika"],
          ["Araçlar", "Procreate, After Effects, Unity"],
        ]
          .map(([a, b]) => `<div class="kunye__satir"><dt>${a}</dt><dd>${b}</dd></div>`)
          .join("\n        ")}
      </dl>
    </div>
  </div>
</section>

<section class="car-kervanbasi">
  <div class="kap">
    <div class="car-kervanbasi__ust">
      <div class="car-kervanbasi__metin">
        <p class="y-etiket car-etiket">Karakter</p>
        <h2 class="y-bolum">Kervanbaşı</h2>
        <p class="y-govde">Oyuncunun yolculuk boyunca kontrol ettiği ana karakter. Ticaret, keşif ve kervan yönetiminde oyuncuyu temsil ediyor. Bekleme, etkileşim ve binek animasyonlarıyla piksel piksel çizildi.</p>
      </div>
      <img class="car-kervanbasi__sprite piksel" src="${kok}assets/img/caravania/kervanbasi.png" width="513" height="405" alt="Kervanbaşı karakterinin bekleme ve etkileşim kareleri">
    </div>
    <figure class="car-binek" style="margin:0">
      <img class="piksel" src="${kok}assets/img/caravania/binek.png" alt="Kervanbaşının binek animasyonu kareleri" loading="lazy">
      <figcaption class="y-etiket">Binek animasyonu, 8 kare</figcaption>
    </figure>
  </div>
</section>

<section class="bolum bolum--gri">
  <div class="kap">
    <div class="bolum__bas">
      <p class="y-etiket">Dünya</p>
      <h2 class="y-bolum">Yolda geçen bir krallık</h2>
    </div>
    <div class="uclu">
    ${[
      ["Kervan", "Yük hayvanları, arabalar ve tüccarlar. Yolculuk boyunca büyüyen bir kervan."],
      ["Şehirler", "Her biri kendi ürünleri ve mimarisiyle ticaret durakları."],
      ["Savunma", "Gece çöktüğünde kurulan surlar, kuleler ve okçular."],
    ]
      .map((b) => blok(b))
      .join("\n    ")}
    </div>
  </div>
</section>

<section class="bolum">
  <div class="kap">
    <div class="bolum__bas">
      <p class="y-etiket">Varlıklar</p>
      <h2 class="y-bolum">Hazır piksel varlıklar</h2>
    </div>
    <div class="dortlu">
      ${["Karakter sprite’ı", "Bina", "Arazi parçası", "Arayüz öğesi", "Düşman", "Eşya ikonu", "Arka plan", "Efekt"]
        .map((a) => `<div class="kesik kare">${a}</div>`)
        .join("\n      ")}
    </div>
  </div>
</section>`,
});

/* ---------- Hakkımda ---------- */

sayfa({
  yol: "hakkimda",
  id: "hakkimda",
  aktif: "hakkimda",
  baslik: `Hakkımda | ${ISIM}`,
  aciklama: "2D oyun sanatçısı ve konsept artist Furkan Taha Bozyiğit hakkında.",
  govde: () => `<section class="hk-bas" id="hakkimda-sayfa">
  <div class="kap">
    <div class="hk-portre">Fotoğraf ya da otoportre</div>
    <div class="hk-metin yukari-gel">
      <p class="y-etiket">Hakkımda</p>
      <h1 class="y-bolum">Merhaba, ben Furkan.</h1>
      <p class="y-giris">2D oyun sanatçısı ve konsept artistim. Sisli ormanlar, eski kaleler ve içinde hikâye saklayan ortamlar çizmeyi seviyorum.</p>
      <p class="y-govde">Grafik tasarım eğitimimin son yılındayım. Şu anda iki bağımsız oyunun, Mikatia ve Caravania’nın, bütün görsel dünyasını kuruyorum: ortam konseptlerinden karakterlere, piksel varlıklardan arayüze kadar.</p>
    </div>
  </div>
</section>
<section class="hk-uzmanlik">
  <div class="kap">
    <div class="bolum__bas">
      <p class="y-etiket">Uzmanlık</p>
      <h2 class="y-bolum">Neler çiziyorum</h2>
    </div>
    <ul class="etiketler">
      ${["Ortam konsepti", "Karakter tasarımı", "Oyun içi varlıklar", "Piksel sanat", "Kapak illüstrasyonu", "Süreç ve eskiz"]
        .map((e) => `<li>${e}</li>`)
        .join("\n      ")}
    </ul>
  </div>
</section>`,
});
