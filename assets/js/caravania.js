/* Caravania sayfası: fragman, yürüyen kervan, tüccar odası, gece kampı, parçalar
   ve bilgisayarda sahne sahne ilerleyen kaydırma. */
(function () {
  "use strict";
  const { oge, createPortal, useState, useRef, useEffect, yerlestir } = window.Arayuz;
  const KOK = document.body.dataset.kok; // sitenin kök klasörüne giden yol
  // Caravania sayfasının oyun sahneleri. Bütün çizimler Furkan'ın oyun parçalarından gelir.
  // Hepsi tek bir görselde (PARCALAR) durur; aşağıdaki KONUM listesi her parçanın yerini söyler: [x, y, en, boy].
  const PARCALAR = KOK + "assets/img/caravania/parcalar.png";
  const ATLAS_H = 2660;
  const KONUM = {
    uzak: [0, 0, 1920, 190],
    binek: [0, 191, 448, 1116],
    oda_arka: [449, 191, 523, 184],
    oda_bulut: [973, 191, 523, 184],
    oda_on: [0, 1308, 523, 184],
    zemin: [524, 1308, 166, 153],
    parilti: [691, 1308, 960, 88],
    qazhan_city: [1652, 1308, 219, 85],
    portal_rocks: [0, 1493, 176, 85],
    palm: [177, 1493, 50, 62],
    samzen_city: [228, 1493, 106, 60],
    wall_right: [335, 1493, 17, 51],
    wall_left: [353, 1493, 17, 49],
    pano_outline: [371, 1493, 50, 47],
    signpost: [422, 1493, 13, 46],
    kasa_bugday: [436, 1493, 33, 40],
    kasa_bugday_outline: [470, 1493, 33, 40],
    palisade_1: [504, 1493, 32, 40],
    palisade_3: [537, 1493, 32, 40],
    palisade_5: [570, 1493, 32, 40],
    palisade_7: [603, 1493, 32, 40],
    bulut_kucuk_3: [636, 1493, 120, 40],
    house_with_tent: [757, 1493, 148, 39],
    kasa_havuc: [906, 1493, 35, 37],
    kasa_havuc_outline: [942, 1493, 35, 37],
    tent1: [978, 1493, 71, 36],
    tent2: [1050, 1493, 54, 36],
    kasa_marul: [1105, 1493, 33, 34],
    kasa_marul_outline: [1139, 1493, 33, 34],
    bulut_kucuk_1: [1173, 1493, 92, 34],
    cactus: [1266, 1493, 12, 31],
    icon_samzen: [1279, 1493, 75, 31],
    man_backpack_hand_out: [1355, 1493, 14, 31],
    man_backpack_idle: [1370, 1493, 14, 31],
    man_hand_out: [1385, 1493, 14, 31],
    man_idle: [1400, 1493, 14, 31],
    popup_gorev_alindi: [1415, 1493, 109, 31],
    palisade_2: [1525, 1493, 32, 31],
    palisade_4: [1558, 1493, 32, 31],
    palisade_6: [1591, 1493, 32, 31],
    palisade_8: [1624, 1493, 32, 31],
    yol: [0, 1579, 960, 29],
    karakter_1_idle_01: [961, 1579, 11, 29],
    karakter_1_idle_02: [973, 1579, 11, 29],
    karakter_2_idle_01: [985, 1579, 11, 29],
    karakter_2_idle_02: [997, 1579, 11, 29],
    karakter_3_idle_01: [1009, 1579, 11, 29],
    karakter_3_idle_02: [1021, 1579, 11, 29],
    karakter_4_idle_01: [1033, 1579, 11, 29],
    karakter_4_idle_02: [1045, 1579, 11, 29],
    enemy_rhino: [1057, 1579, 78, 28],
    icon_qazhan: [1136, 1579, 54, 26],
    bulut_kucuk_2: [1191, 1579, 64, 24],
    popup_bugday_en: [1256, 1579, 69, 23],
    popup_bugday_fiyat: [1326, 1579, 71, 23],
    popup_gorev_pano: [1398, 1579, 68, 23],
    popup_havuc_en: [1467, 1579, 71, 23],
    popup_havuc_fiyat: [1539, 1579, 67, 23],
    popup_marul_en: [1607, 1579, 71, 23],
    popup_marul_fiyat: [1679, 1579, 65, 23],
    enemy: [1745, 1579, 25, 21],
    namebox_frame: [1771, 1579, 99, 20],
    fire_1: [1871, 1579, 17, 19],
    kervan_panel: [0, 1609, 32, 18],
    kese_panel: [33, 1609, 42, 18],
    fire_2: [76, 1609, 17, 18],
    bulut_kucuk_4: [94, 1609, 48, 18],
    fire_3: [143, 1609, 15, 15],
    dry_grass_light: [159, 1609, 20, 14],
    dry_grass_dark: [180, 1609, 20, 14],
    ikon_bugday: [201, 1609, 13, 13],
    ikon_havuc: [215, 1609, 13, 13],
    ikon_marul: [229, 1609, 13, 13],
    imlec: [243, 1609, 9, 13],
    label_samzen: [253, 1609, 89, 12],
    enemy_wolf: [343, 1609, 18, 12],
    label_qazhan: [362, 1609, 59, 11],
    flower_bush: [422, 1609, 12, 10],
    woods: [435, 1609, 25, 9],
    huzme_0: [0, 1629, 14, 420],
    huzme_1: [16, 1629, 14, 420],
    huzme_2: [32, 1629, 14, 420],
    huzme_3: [48, 1629, 14, 420],
    huzme_4: [64, 1629, 14, 420],
    huzme_5: [80, 1629, 14, 420],
    huzme_6: [96, 1629, 14, 420],
    huzme_7: [112, 1629, 14, 420],
    bulut_sol_arka: [128, 1629, 336, 310],
    bulut_sol_orta: [466, 1629, 351, 310],
    bulut_sol_on: [819, 1629, 359, 310],
    bulut_sag_arka: [1180, 1629, 331, 310],
    bulut_sag_orta: [1513, 1629, 356, 310],
    bulut_sag_on: [0, 2051, 359, 310],
    portal_huzme: [361, 2051, 63, 121],
    portal_beam: [426, 2051, 63, 121],
    samzen_river: [491, 2051, 188, 93],
    isik_3: [681, 2051, 90, 90],
    portal_taslar: [773, 2051, 176, 85],
    girdap_0: [951, 2051, 64, 64],
    girdap_1: [1017, 2051, 64, 64],
    girdap_2: [1083, 2051, 64, 64],
    girdap_3: [1149, 2051, 64, 64],
    girdap_4: [1215, 2051, 64, 64],
    girdap_5: [1281, 2051, 64, 64],
    girdap_6: [1347, 2051, 64, 64],
    girdap_7: [1413, 2051, 64, 64],
    girdap_8: [1479, 2051, 64, 64],
    girdap_9: [1545, 2051, 64, 64],
    girdap_10: [1611, 2051, 64, 64],
    girdap_11: [1677, 2051, 64, 64],
    girdap_12: [1743, 2051, 64, 64],
    girdap_13: [1809, 2051, 64, 64],
    girdap_14: [0, 2363, 64, 64],
    girdap_15: [66, 2363, 64, 64],
    portal_kenar_isigi: [132, 2363, 114, 63],
    portal_glow: [248, 2363, 114, 63],
    palm_ters: [364, 2363, 50, 62],
    sis_1: [416, 2363, 640, 59],
    rakam_serit: [1058, 2363, 3, 59],
    sis_2: [1063, 2363, 640, 57],
    sis_3: [0, 2429, 621, 56],
    isik_2: [623, 2429, 54, 54],
    qazhan_path: [679, 2429, 509, 41],
    regular_tile_1: [1190, 2429, 55, 34],
    regular_tile_2: [1247, 2429, 55, 34],
    regular_tile_3: [1304, 2429, 55, 34],
    regular_tile_4: [1361, 2429, 55, 34],
    isik_1: [1418, 2429, 30, 30],
    kaya_duz: [1450, 2429, 48, 26],
    kaya_gocuk: [1500, 2429, 48, 26],
    kaya_tasli: [1550, 2429, 48, 26],
    kaya_yosunlu: [1600, 2429, 48, 26],
    popup_bugday: [1650, 2429, 49, 22],
    popup_havuc: [1701, 2429, 45, 22],
    popup_marul: [1748, 2429, 47, 22],
    top_yanik: [1797, 2429, 15, 17],
    bildirim_yuklendi: [0, 2487, 122, 17],
    parilti_1: [124, 2487, 23, 15],
    top_kor: [149, 2487, 12, 13],
    top_sonuk: [163, 2487, 12, 13],
    ikon_gorev: [177, 2487, 11, 11],
    rock_shadow: [190, 2487, 14, 7],
    coming_soon: [206, 2487, 48, 7],
    tik_1: [256, 2487, 7, 7],
    grass_strip_dark: [265, 2487, 54, 6],
    grass_strip_light: [321, 2487, 54, 6],
    sand_mounds: [377, 2487, 38, 6],
    cimen_acik: [417, 2487, 54, 6],
    cimen_koyu: [473, 2487, 54, 6],
    golge_karakter: [529, 2487, 19, 5],
    small_shadow: [550, 2487, 7, 3],
    top_0: [0, 2507, 48, 48],
    top_1: [50, 2507, 48, 48],
    top_2: [100, 2507, 48, 48],
    top_3: [150, 2507, 48, 48],
    top_4: [200, 2507, 48, 48],
    top_5: [250, 2507, 48, 48],
    top_6: [300, 2507, 48, 48],
    top_7: [350, 2507, 48, 48],
    top_8: [400, 2507, 48, 48],
    top_9: [450, 2507, 48, 48],
    top_10: [500, 2507, 48, 48],
    top_11: [550, 2507, 48, 48],
    top_12: [600, 2507, 48, 48],
    top_13: [650, 2507, 48, 48],
    top_14: [700, 2507, 48, 48],
    top_15: [750, 2507, 48, 48],
    top_16: [800, 2507, 48, 48],
    top_17: [850, 2507, 48, 48],
    top_18: [900, 2507, 48, 48],
    top_19: [950, 2507, 48, 48],
    qazhan_birlesik: [0, 2558, 509, 101],
    samzen_birlesik: [511, 2558, 188, 93],
    palisade_cift: [701, 2558, 66, 40],
    enemy_rhino_temiz: [769, 2558, 78, 28],
  };
  // Binek animasyonları: [satırın y'si, kare eni, kare boyu, kare sayısı, saniyedeki kare]
  const BINEK = {
    horse_walk_original: [0, 44, 33, 8, 8],
    horse_walk_chestnut: [33, 44, 33, 8, 8],
    horse_walk_bay: [66, 44, 33, 8, 8],
    horse_walk_cream: [99, 44, 33, 8, 8],
    horse_man_walk_original: [132, 44, 58, 8, 8],
    horse_man_walk_chestnut: [190, 44, 58, 8, 8],
    horse_man_walk_bay: [248, 44, 58, 8, 8],
    horse_man_walk_cream: [306, 44, 58, 8, 8],
    donkey_walk_original: [364, 44, 33, 8, 8],
    donkey_walk_gray: [397, 44, 33, 8, 8],
    donkey_walk_sand: [430, 44, 33, 8, 8],
    donkey_walk_dark: [463, 44, 33, 8, 8],
    camel_walk_original: [496, 64, 43, 7, 4],
    camel_walk_brown: [539, 64, 43, 7, 4],
    camel_walk_sand: [582, 64, 43, 7, 4],
    camel_walk_ash: [625, 64, 43, 7, 4],
    camel_load_walk_original: [668, 64, 45, 7, 4],
    camel_load_walk_brown: [713, 64, 45, 7, 4],
    camel_load_walk_sand: [758, 64, 45, 7, 4],
    camel_load_walk_ash: [803, 64, 45, 7, 4],
    horse_load_walk_original: [848, 44, 34, 8, 8],
    horse_load_walk_chestnut: [882, 44, 34, 8, 8],
    horse_load_walk_bay: [916, 44, 34, 8, 8],
    horse_load_walk_cream: [950, 44, 34, 8, 8],
    donkey_load_walk_original: [984, 44, 33, 8, 8],
    donkey_load_walk_gray: [1017, 44, 33, 8, 8],
    donkey_load_walk_sand: [1050, 44, 33, 8, 8],
    donkey_load_walk_dark: [1083, 44, 33, 8, 8],
  };
  // ---------------------------------------------------------------- ortak araçlar
  let parcaSozu = null;
  function parcalariYukle() {
    if (!parcaSozu)
      parcaSozu = new Promise((tamam, hata) => {
        const im = new Image();
        im.onload = () => tamam(im);
        im.onerror = () => {
          parcaSozu = null;
          hata(new Error("Caravania parçaları yüklenemedi"));
        };
        im.src = PARCALAR;
      });
    return parcaSozu;
  }
  // Bir parçayı tam piksele oturtarak çizer.
  function parca(k, im, ad, x, y, olcek = 1) {
    const [px, py, w, h] = KONUM[ad];
    k.drawImage(im, px, py, w, h, Math.round(x), Math.round(y), w * olcek, h * olcek);
  }
  // Yan yana tekrar eden katman (dağlar, yol, su parıltısı).
  function serit(k, im, ad, kayma, y, en) {
    const w = KONUM[ad][2];
    let x = -Math.round(((kayma % w) + w) % w);
    for (; x < en; x += w) parca(k, im, ad, x, y);
  }
  function binek(k, im, ad, x, altY, sn, olcek = 1) {
    const [sy, w, h, adet, hiz] = BINEK[ad];
    const [bx, by] = KONUM.binek;
    const kare = Math.floor(sn * hiz) % adet;
    k.drawImage(im, bx + kare * w, by + sy, w, h, Math.round(x), Math.round(altY - h * olcek), w * olcek, h * olcek);
  }
  // Tuvali kurar, yalnızca ekrandayken çalıştırır. olcek: bir oyun pikselinin ekrandaki boyu.
  // enCok verilirse sahne bu kadar oyun pikselinden geniş olmaz (oda resmi bittiği yerde biter).
  function useSahne(boy, olcekSec, ekranPikseli, ciz, enCok = 0, otomatikTemizle = true) {
    const tuval = useRef(null);
    const kutu = useRef(null);
    const olcekRef = useRef(2);
    useEffect(() => {
      const c = tuval.current;
      const d = kutu.current;
      if (!c || !d) return;
      const k = c.getContext("2d");
      if (!k) return;
      const sabit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let im = null;
      let istek = 0;
      let gorunur = false;
      let kirli = true;
      let onceki = 0;
      let gecen = 0;
      let bitti = false;
      const kare = (t) => {
        istek = 0;
        if (!im || bitti || document.hidden) return;
        const dt = onceki ? Math.min(0.05, (t - onceki) / 1000) : 0;
        onceki = t;
        gecen += dt;
        kirli = false;
        k.imageSmoothingEnabled = false;
        if (otomatikTemizle) k.clearRect(0, 0, c.width, c.height);
        ciz.current && ciz.current(k, c.width, c.height, gecen, dt);
        if (gorunur && !sabit) istek = requestAnimationFrame(kare);
      };
      const baslat = () => {
        if (!istek && im && !document.hidden) {
          onceki = 0;
          istek = requestAnimationFrame(kare);
        }
      };
      const boyutla = () => {
        const alan = (enCok && d.parentElement ? d.parentElement : d).clientWidth;
        if (!alan) return;
        const o = olcekSec(alan);
        const en = enCok ? Math.min(alan, enCok * o) : alan;
        if (enCok) d.style.width = en + "px";
        olcekRef.current = o;
        const yeniW = ekranPikseli ? en : Math.ceil(en / o);
        const yeniH = ekranPikseli ? boy * o : boy;
        const degisti = c.width !== yeniW || c.height !== yeniH;
        if (degisti) {
          c.width = yeniW;
          c.height = yeniH;
        }
        c.style.width = (ekranPikseli ? en : c.width * o) + "px";
        c.style.height = boy * o + "px";
        d.style.height = boy * o + "px";
        if (degisti) {
          if (gorunur) baslat();
          else kirli = true;
        }
      };
      const gorunurluk = () => {
        if (document.hidden) {
          if (istek) {
            cancelAnimationFrame(istek);
            istek = 0;
          }
        } else if (gorunur && (kirli || !sabit)) {
          onceki = 0;
          baslat();
        }
      };
      boyutla();
      const ro = new ResizeObserver(boyutla);
      ro.observe(enCok && d.parentElement ? d.parentElement : d);
      window.addEventListener("resize", boyutla);
      document.addEventListener("visibilitychange", gorunurluk);
      const io = new IntersectionObserver((g) => {
        gorunur = g[g.length - 1].isIntersecting;
        if (gorunur) {
          if (kirli || !sabit) baslat();
        } else if (istek) {
          cancelAnimationFrame(istek);
          istek = 0;
        }
      });
      io.observe(d);
      parcalariYukle().then(
        (r) => {
          im = r;
          c.__parcalar = r;
          if (!bitti) {
            if (gorunur) baslat();
            else kirli = true;
          }
        },
        () => {},
      );
      return () => {
        bitti = true;
        if (istek) cancelAnimationFrame(istek);
        window.removeEventListener("resize", boyutla);
        document.removeEventListener("visibilitychange", gorunurluk);
        ro.disconnect();
        io.disconnect();
      };
    }, []);
    return { tuval, kutu, olcekRef };
  }
  // Bilgisayarda (1200 px ve üstü) her sahne tam bir ekrandır; çizim ekranın boyuna göre büyür.
  const MASAUSTU = 1200;
  const ekranBoyu = () => window.innerHeight;
  let masaustuMu = window.innerWidth >= MASAUSTU;
  window.addEventListener("resize", () => {
    masaustuMu = window.innerWidth >= MASAUSTU;
  });
  const masaustu = () => masaustuMu;
  const tuvalStili = { display: "block", imageRendering: "pixelated" };
  const dugme = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    padding: "0 18px",
    border: 0,
    borderRadius: 6,
    font: "600 15px 'Space Grotesk', sans-serif",
    cursor: "pointer",
  };
  // ---------------------------------------------------------------- 1. Fragman
  // Fragman, sayfadayken sitenin ses ikonunu devralır: ikon videonun sesini açıp kapatır,
  // sitenin kendi sesi bu sırada susar (bkz. OrmanSesi.tsx).
  function sesDurumu(durum) {
    window.__ftbVideoSes = durum;
    window.dispatchEvent(new Event("ftb-video-ses"));
  }
  // Fragman alanının derinliği. fare: fareyle kaç px oynar. kaydirma: sayfa 1 px kayınca katman kaç px kayar
  // (artı = geride kalır, eksi = sayfadan hızlı yukarı çıkar).
  const FRAGMAN_DERINLIK = {
    video: { fare: 24, kaydirma: 0.4 },
    ok: { fare: 60, kaydirma: 0.18 },
    ipucu: { fare: 100, kaydirma: -0.35 },
  };
  // Fareyi yaylanarak izler, kaydırmaya göre katmanları oynatır. Katmanlar: { video, ok, ipucu } ref'leri.
  function useDerinlik(guc, fareKapali, katmanlar, kutu) {
    const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = azHareket ? 0 : guc;
    const fare = useRef({ x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, istek: 0, gorunur: true }).current;
    const uygula = () => {
      const s = Math.max(window.scrollY, 0);
      for (const ad of Object.keys(FRAGMAN_DERINLIK)) {
        const el = katmanlar[ad].current;
        const k = FRAGMAN_DERINLIK[ad];
        if (el) el.style.transform = "translate(" + fare.x * k.fare * g + "px," + (fare.y * k.fare + s * k.kaydirma) * g + "px)";
      }
      if (katmanlar.ipucu.current) katmanlar.ipucu.current.style.opacity = Math.max(0, 1 - s / 260);
    };
    const yaylan = () => {
      if (fare.istek || !fare.gorunur) return;
      let once = performance.now();
      const adim = (t) => {
        if (!fare.gorunur) {
          fare.istek = 0;
          return;
        }
        const dt = Math.min(1 / 30, Math.max(0, (t - once) / 1000)) / 4;
        once = t;
        for (let i = 0; i < 4; i++) {
          fare.vx += ((-50 * (fare.x - fare.hx) - 18 * fare.vx) / 0.6) * dt;
          fare.vy += ((-50 * (fare.y - fare.hy) - 18 * fare.vy) / 0.6) * dt;
          fare.x += fare.vx * dt;
          fare.y += fare.vy * dt;
        }
        const durdu = Math.abs(fare.x - fare.hx) + Math.abs(fare.y - fare.hy) + Math.abs(fare.vx) + Math.abs(fare.vy) < 0.0005;
        if (durdu) {
          fare.x = fare.hx;
          fare.y = fare.hy;
        }
        uygula();
        fare.istek = durdu ? 0 : requestAnimationFrame(adim);
      };
      fare.istek = requestAnimationFrame(adim);
    };
    const git = (x, y) => {
      fare.hx = x;
      fare.hy = y;
      if (fare.gorunur) yaylan();
    };
    useEffect(() => {
      const el = kutu.current;
      uygula();
      const kaydir = () => {
        if (fare.gorunur) uygula();
      };
      window.addEventListener("scroll", kaydir, { passive: true });
      const io = el
        ? new IntersectionObserver((girdi) => {
            fare.gorunur = girdi[girdi.length - 1].isIntersecting;
            if (!fare.gorunur && fare.istek) {
              cancelAnimationFrame(fare.istek);
              fare.istek = 0;
            } else if (fare.gorunur) {
              uygula();
            }
          })
        : null;
      if (io && el) io.observe(el);
      return () => {
        window.removeEventListener("scroll", kaydir);
        if (io) io.disconnect();
        if (fare.istek) {
          cancelAnimationFrame(fare.istek);
          fare.istek = 0;
        }
      };
    }, []);
    // Fragman açılınca görüntü yerine oturur, fareyle oynamaz.
    useEffect(() => {
      if (fareKapali || !g) {
        if (!fare.gorunur) {
          fare.hx = 0;
          fare.hy = 0;
          fare.x = 0;
          fare.y = 0;
          fare.vx = 0;
          fare.vy = 0;
          uygula();
        } else {
          git(0, 0);
        }
        return;
      }
      const oynat = (e) => {
        if (e.pointerType === "touch" || !fare.gorunur) return;
        git(0.5 - e.clientX / window.innerWidth, (0.5 - e.clientY / window.innerHeight) * 0.6);
      };
      window.addEventListener("pointermove", oynat, { passive: true });
      return () => window.removeEventListener("pointermove", oynat);
    }, [fareKapali, g]);
    return azHareket;
  }
  function CaravaniaFragman(props) {
    const { video, kapak, bulaniklik = 14, ipucu = "Aşağı kaydır", derinlik = 1, style } = props;
    const kutu = useRef(null);
    const oynatici = useRef(null);
    const [basladi, setBasladi] = useState(false);
    const [oynuyor, setOynuyor] = useState(false);
    const kat = { video: useRef(null), ok: useRef(null), ipucu: useRef(null) };
    const azHareket = useDerinlik(derinlik, basladi, kat, kutu);
    const devamEt = useRef(false); // ekrandan çıkınca duran video, geri gelince sürsün mü
    const oynat = () => {
      const v = oynatici.current;
      if (v) v.play().catch(() => {});
    };
    const sesAyarla = (acik) => {
      const v = oynatici.current;
      if (!v) return;
      v.muted = !acik;
      sesDurumu({
        acik,
        degistir: () => {
          sesAyarla(v.muted);
          // Fragman başlamadan ikona basılırsa fragman sesle başlar.
          if (!v.muted && v.currentTime === 0 && v.getBoundingClientRect().bottom > 0) oynat();
        },
      });
    };
    useEffect(() => {
      const v = oynatici.current;
      if (!v) return;
      sesAyarla(false);
      const io = new IntersectionObserver(
        (g) => {
          if (!g[g.length - 1].isIntersecting) {
            if (!v.paused) {
              devamEt.current = true;
              v.pause();
            }
          } else if (devamEt.current) {
            devamEt.current = false;
            oynat();
          }
        },
        { threshold: 0.15 },
      );
      io.observe(v);
      return () => {
        io.disconnect();
        sesDurumu(null);
      };
    }, []);
    const tikla = () => {
      const v = oynatici.current;
      if (!v) return;
      if (!v.paused) return v.pause();
      if (!basladi) sesAyarla(true);
      oynat();
    };
    // Fragman bitince bulanık kapağa ve başlat okuna döner.
    const bitti = () => {
      const v = oynatici.current;
      setOynuyor(false);
      setBasladi(false);
      if (v) v.load();
    };
    // Fragmanın bittiği yere, yani sıradaki bölüme iner.
    const asagiIn = () => {
      const k = kutu.current;
      if (k)
        window.scrollTo({
          top: k.getBoundingClientRect().bottom + window.scrollY,
          behavior: azHareket ? "auto" : "smooth",
        });
    };
    const gorsel = {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      display: "block",
    };
    return oge(
      "div",
      {
        ref: kutu,
        className: "cv-fragman",
        style: { ...style, position: "relative", width: "100%", background: "#A9DAD8", overflow: "hidden" },
      },
      oge(
        "style",
        null,
        ".cv-fragman{height:min(56.25vw,100vh);min-height:220px}@media (min-width:1200px){.cv-fragman{height:100vh;min-height:600px}}",
      ),
      oge(
        "div",
        { ref: kat.video, style: { position: "absolute", inset: 0 } },
        oge("video", {
          ref: oynatici,
          src: video,
          poster: kapak,
          playsInline: true,
          preload: "metadata",
          "aria-label": "Caravania",
          onPlay: () => {
            setBasladi(true);
            setOynuyor(true);
          },
          onPause: () => setOynuyor(false),
          onEnded: bitti,
          style: gorsel,
        }),
        kapak
          ? oge("img", {
              src: kapak,
              alt: "",
              "aria-hidden": "true",
              style: {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                pointerEvents: "none",
                filter: "blur(" + bulaniklik + "px)",
                transform: "scale(1.1)",
                opacity: basladi ? 0 : 1,
                transition: "opacity 0.6s ease",
                willChange: "opacity",
              },
            })
          : null,
      ),
      oge("div", {
        style: {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "linear-gradient(180deg, rgba(43,26,29,0) 60%, rgba(43,26,29,0.55) 100%)",
          opacity: oynuyor ? 0 : 1,
          transition: "opacity 0.4s ease",
        },
      }),
      oge(
        "button",
        {
          type: "button",
          onClick: tikla,
          "aria-label": oynuyor ? "Fragmanı duraklat" : "Fragmanı oynat",
          style: {
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            padding: 0,
            border: 0,
            background: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          },
        },
        oge(
          "span",
          { ref: kat.ok, style: { display: "block" } },
          oge(
            "span",
            {
              style: {
                width: "clamp(64px, 9vw, 104px)",
                height: "clamp(64px, 9vw, 104px)",
                borderRadius: 10,
                background: "#2B1A1D",
                color: "#FFF3E2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: oynuyor ? 0 : 1,
                transform: oynuyor ? "scale(0.85)" : "scale(1)",
                transition: "opacity 0.25s ease, transform 0.25s ease",
              },
            },
            oge(
              "svg",
              {
                width: "50%",
                height: "50%",
                viewBox: "0 0 13 13",
                shapeRendering: "crispEdges",
                fill: "currentColor",
                "aria-hidden": "true",
              },
              oge("path", { d: "M3 1h2v11H3zM5 2h2v9H5zM7 3h1v7H7zM8 4h1v5H8zM9 5h1v3H9zM10 6h1v1h-1z" }),
            ),
          ),
        ),
      ),
      ipucu
        ? oge(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                right: 0,
                bottom: "min(36px, 5vw)",
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
              },
            },
            oge(
              "div",
              { ref: kat.ipucu },
              oge(
                "button",
                {
                  type: "button",
                  onClick: asagiIn,
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    padding: "0 12px",
                    border: 0,
                    background: "none",
                    color: "#FFFFFF",
                    font: "400 14px/1.4 'Space Grotesk', sans-serif",
                    cursor: "pointer",
                    pointerEvents: "auto",
                    opacity: oynuyor ? 0 : 1,
                    visibility: oynuyor ? "hidden" : "visible",
                    transition: "opacity 0.35s ease, visibility 0.35s",
                  },
                },
                oge("span", null, ipucu),
                oge("span", {
                  className: "ipucu-cizgi",
                  "aria-hidden": "true",
                  style: { display: "block", width: 1, height: "min(48px, 6vw)", background: "rgba(255,255,255,0.7)" },
                }),
              ),
            ),
          )
        : null,
    );
  }
  // ---------------------------------------------------------------- 2. ve 5. Çöl sahneleri
  const UST = 130; // sahnenin oyun içindeki üst sınırı
  const SAHNE_BOY = 262;
  const YER = 314 - UST; // ayakların bastığı çizgi
  const SU = 341 - UST; // suyun başladığı yer
  const UZAK_HIZ = 0.4;
  // Kervanın ilk binekleri; + tuşu önce bunları ekler.
  const KERVAN = [
    "horse_man_walk_original",
    "camel_load_walk_brown",
    "horse_load_walk_bay",
    "camel_walk_sand",
    "donkey_load_walk_gray",
    "camel_load_walk_original",
    "horse_load_walk_chestnut",
    "donkey_load_walk_sand",
    "camel_load_walk_ash",
  ];
  // Yol kenarındaki parçalar: [parça, x, yere göre aşağı kayma]
  const YOL_BOYU = [
    ["cactus", 60, 0],
    ["dry_grass_light", 210, 2],
    ["palm", 330, 2],
    ["flower_bush", 392, 1],
    ["signpost", 606, 0],
    ["house_with_tent", 612, 2],
    ["palm", 726, 2],
    ["palm", 790, 2],
    ["cactus", 900, 0],
    ["dry_grass_dark", 1010, 2],
    ["palm", 1130, 2],
    ["flower_bush", 1210, 1],
  ];
  const YOL_UZUNLUK = 1300;
  const SEHIRLER = [
    { ad: "qazhan", x: 163, y: 172 },
    { ad: "samzen", x: 1747, y: 170 },
  ];
  function katman(ref, en, boy) {
    if (!ref.current) ref.current = document.createElement("canvas");
    const c = ref.current;
    if (c.width !== en || c.height !== boy) {
      c.width = en;
      c.height = boy;
    }
    const k = c.getContext("2d");
    k.imageSmoothingEnabled = false;
    k.globalAlpha = 1;
    k.globalCompositeOperation = "source-over";
    k.clearRect(0, 0, en, boy);
    return { c, k };
  }
  // Suyun üstündeki her şeyin ters, hafif dalgalı yansıması.
  function yansima(k, c, en, boy, sn, su) {
    k.fillStyle = su;
    k.fillRect(0, SU, en, boy - SU);
    k.save();
    k.globalAlpha = 0.62;
    k.scale(1, -1);
    const toplam = boy - SU;
    let i = 0;
    while (i < toplam) {
      const kay = Math.round(Math.sin(i * 0.55 + sn * 1.6) * Math.min(1.6, 0.3 + i * 0.03));
      let j = i + 1;
      while (j < toplam && Math.round(Math.sin(j * 0.55 + sn * 1.6) * Math.min(1.6, 0.3 + j * 0.03)) === kay) j++;
      const h = j - i;
      k.drawImage(c, 0, SU - j, en, h, kay, -(SU + j), en, h);
      i = j;
    }
    k.restore();
  }
  const sahneOlcegi = (en) =>
    en >= MASAUSTU ? Math.max(2, Math.floor(Math.min(en / 480, ekranBoyu() / 300))) : en >= 700 ? 2 : 1.5;
  // Hayvanlar, renkleri ve halleri. Binek animasyonunun adı: hal + "_" + renk
  const HAYVANLAR = [
    {
      ad: "At",
      renkler: ["original", "chestnut", "bay", "cream"],
      halleri: [
        ["Binicili", "horse_man_walk"],
        ["Yüklü", "horse_load_walk"],
        ["Yüksüz", "horse_walk"],
      ],
    },
    {
      ad: "Deve",
      renkler: ["original", "brown", "sand", "ash"],
      halleri: [
        ["Yüklü", "camel_load_walk"],
        ["Yüksüz", "camel_walk"],
      ],
    },
    {
      ad: "Eşek",
      renkler: ["original", "gray", "sand", "dark"],
      halleri: [
        ["Yüklü", "donkey_load_walk"],
        ["Yüksüz", "donkey_walk"],
      ],
    },
  ];
  // Her varyasyonun menüdeki yeri: [hayvan, hal, renk]
  const YERI = {};
  HAYVANLAR.forEach((h, a) => h.halleri.forEach((x, b) => h.renkler.forEach((r, c) => (YERI[x[1] + "_" + r] = [a, b, c]))));
  // Renklerin Parçalar bölümünde görünen adları
  const RENK_AD = {
    original: "Orijinal",
    chestnut: "Kestane",
    bay: "Doru",
    cream: "Krem",
    brown: "Kahverengi",
    sand: "Kum",
    ash: "Kül",
    gray: "Gri",
    dark: "Koyu",
  };
  const EN_COK = 28;
  // + tuşu varyasyonları bu sırayla ekler: önce KERVAN listesi, sonra kalan bütün varyasyonlar karışık.
  const KALAN = Object.keys(YERI)
    .filter((t) => KERVAN.indexOf(t) < 0)
    .sort((a, b) => YERI[a][2] - YERI[b][2] || YERI[a][1] - YERI[b][1]);
  const SIRA = [...KERVAN, ...KALAN];
  let binekNo = 0;
  const yeniBinek = (tur) => ({ id: ++binekNo, tur });
  const siradaki = (liste) => SIRA.find((t) => !liste.some((b) => b.tur === t)) || SIRA[liste.length % SIRA.length];
  // Piksel ikonlar: her # bir piksel.
  const IKONLAR = {
    binek: [
      "...........###..",
      "....##.....####.",
      "...####....##...",
      "..######...##...",
      ".########.###...",
      ".###########....",
      "###########.....",
      "#.########......",
      "..##.....##.....",
      "..##.....##.....",
      "..#.......#.....",
      "..#.......#.....",
      "..##......##....",
    ],
    ayar: [
      "..##........",
      "############",
      "..##........",
      "............",
      ".......##...",
      "############",
      ".......##...",
      "............",
      "....##......",
      "############",
      "....##......",
    ],
    arti: ["...##...", "...##...", "...##...", "########", "########", "...##...", "...##...", "...##..."],
    eksi: ["........", "........", "........", "########", "########", "........", "........", "........"],
    carpi: ["##....##", "###..###", ".######.", "..####..", "..####..", ".######.", "###..###", "##....##"],
  };
  function Ikon({ ad, boy }) {
    const s = IKONLAR[ad];
    let yol = "";
    s.forEach((satir, y) => [...satir].forEach((h, x) => h === "#" && (yol += "M" + x + " " + y + "h1v1h-1z")));
    return oge(
      "svg",
      {
        width: s[0].length * boy,
        height: s.length * boy,
        viewBox: "0 0 " + s[0].length + " " + s.length,
        shapeRendering: "crispEdges",
        fill: "currentColor",
        "aria-hidden": "true",
        style: { display: "block", flex: "none" },
      },
      oge("path", { d: yol }),
    );
  }
  // Bir bineği HTML içinde gösterir; yuru açıksa yürür.
  function BinekResmi({ tur, olcek, yuru }) {
    const [sy, w, h, adet, hiz] = BINEK[tur];
    const [bx, by] = KONUM.binek;
    return oge(
      "span",
      {
        style: {
          display: "block",
          flex: "none",
          width: w * olcek,
          height: h * olcek,
          overflow: "hidden",
          position: "relative",
        },
      },
      oge("span", {
        className: yuru ? "cvm-yuru" : undefined,
        style: {
          display: "block",
          width: (yuru ? adet * w : w) * olcek,
          height: h * olcek,
          backgroundImage: "url(" + PARCALAR + ")",
          backgroundSize: 1920 * olcek + "px " + ATLAS_H * olcek + "px",
          backgroundPosition: -bx * olcek + "px " + -(by + sy) * olcek + "px",
          imageRendering: "pixelated",
          "--son": -(adet * w) * olcek + "px",
          animationDuration: adet / hiz + "s",
          animationTimingFunction: "steps(" + adet + ")",
          willChange: yuru ? "transform" : undefined,
        },
      }),
    );
  }
  const MENU_CSS = `
@keyframes cvmYuru{to{transform:translateX(var(--son))}}
@keyframes cvmGel{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes cvmBelir{from{opacity:0}to{opacity:1}}
.cvm-yuru{animation:cvmYuru 1s steps(8) infinite}
.cvm-perde{position:fixed;inset:0;z-index:2000;box-sizing:border-box;padding:24px;display:flex;background:rgba(0,0,0,.7);overflow:auto;animation:cvmBelir .2s ease}
.cvm{margin:auto;width:100%;max-width:1040px;box-sizing:border-box;padding:24px;border-radius:10px;background:#fff;color:#000;font-family:'Space Grotesk',sans-serif;outline:none;animation:cvmGel .3s ease}
.cvm button{box-sizing:border-box;margin:0;padding:0;font-family:inherit;color:#000;cursor:pointer}
.cvm button:focus-visible{outline:2px solid #000;outline-offset:2px}
.cvm-bas{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;font:800 22px 'Montserrat',sans-serif}
.cvm-kapat{width:44px;height:44px;margin:-8px -8px -8px 0!important;border:0;background:none;display:flex;align-items:center;justify-content:center}
.cvm-etiket{font:700 14px/16px 'Montserrat',sans-serif;margin-bottom:8px}
.cvm-sahne{position:relative;height:500px;border-radius:10px;background:#F5F5F3;overflow:hidden}
.cvm-kutu{display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #E6E6E4;border-radius:8px;overflow:hidden;transition:border-color .2s}
.cvm-kutu:hover{border-color:#999}
.cvm-kutu[aria-pressed=true]{border-color:#000;outline:1px solid #000}
.cvm-sol{position:absolute;left:24px;top:24px}
.cvm-sol>div:last-child{display:grid;gap:10px}
.cvm-sol .cvm-kutu{width:146px;height:100px}
.cvm-sag{position:absolute;right:24px;top:24px;width:112px}
.cvm-sag>div:last-child{display:grid;gap:8px}
.cvm-sag .cvm-kutu{height:44px;border-radius:6px;font-size:14px}
.cvm-sag .cvm-kutu[aria-pressed=true]{background:#000;color:#fff}
.cvm-orta{position:absolute;left:170px;right:136px;top:24px;bottom:124px;display:flex;align-items:flex-end;justify-content:center}
.cvm-turler{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);display:flex;gap:8px;margin-left:17px}
.cvm-turler .cvm-kutu{width:92px;height:76px}
.cvm-alt{display:flex;align-items:center;justify-content:space-between;margin:20px 0 10px}
.cvm-alt .cvm-etiket{margin:0}
.cvm-cikar{height:44px;padding:0 16px!important;border:1px solid #E6E6E4;border-radius:6px;background:#fff;font-size:14px;transition:border-color .2s}
.cvm-cikar:hover{border-color:#999}
.cvm-cikar:disabled{opacity:.35;cursor:default}
.cvm-sira{scroll-padding-right:96px;display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px}
.cvm-sira .cvm-kutu{flex:none;width:84px;height:72px}
.cvm-sira .cvm-ekle{position:sticky;right:0;box-shadow:-8px 0 0 #fff,8px 0 0 #fff;background:#000;color:#fff!important;border-color:#000}
.cvm-sira .cvm-ekle:disabled{background:#C4C4C2;border-color:#C4C4C2;cursor:default}
@media (max-width:809px){
.cvm-perde{padding:12px}
.cvm{padding:16px}
.cvm-sahne{height:auto;padding:16px;display:flex;flex-direction:column;gap:16px}
.cvm-sol,.cvm-sag,.cvm-orta,.cvm-turler{position:static;width:auto;transform:none;margin:0}
.cvm-orta{order:-2;height:200px}
.cvm-turler{order:-1;justify-content:center}
.cvm-sol>div:last-child{grid-template-columns:repeat(2,1fr)}
.cvm-sol .cvm-kutu{width:auto}
.cvm-sag>div:last-child{grid-template-columns:repeat(3,1fr)}
}
@media (prefers-reduced-motion:reduce){.cvm,.cvm-perde,.cvm-yuru{animation:none}}
`;
  // Varyasyonlar penceresi: solda renkler, ortada seçili binek, altında hayvanlar, sağda haller; en altta kervanın sırası.
  function VaryasyonMenusu({ liste, degistir, kapat }) {
    const [secili, setSecili] = useState(liste[liste.length - 1].id);
    const pencere = useRef(null);
    const sira = useRef(null);
    const [genis, setGenis] = useState(true);
    const binek = liste.find((b) => b.id === secili) || liste[liste.length - 1];
    const [a, b, c] = YERI[binek.tur];
    const hayvan = HAYVANLAR[a];
    useEffect(() => window.FTB.geriKapat(kapat), []); // telefonda geri tuşu kapatır
    useEffect(() => {
      const once = document.activeElement;
      const tasma = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      pencere.current?.focus();
      const olc = () => setGenis(window.innerWidth > 809);
      olc();
      const tus = (e) => {
        if (e.key === "Escape") return kapat();
        if (e.key !== "Tab" || !pencere.current) return;
        // Klavye odağı pencerenin içinde döner.
        const d = [...pencere.current.querySelectorAll("button:not(:disabled)")];
        const su = document.activeElement;
        if (e.shiftKey && (su === d[0] || su === pencere.current)) {
          e.preventDefault();
          d[d.length - 1].focus();
        } else if (!e.shiftKey && su === d[d.length - 1]) {
          e.preventDefault();
          d[0].focus();
        }
      };
      window.addEventListener("keydown", tus);
      window.addEventListener("resize", olc);
      return () => {
        document.documentElement.style.overflow = tasma;
        window.removeEventListener("keydown", tus);
        window.removeEventListener("resize", olc);
        once?.focus({ preventScroll: true });
      };
    }, []);
    useEffect(() => {
      sira.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, [secili, liste.length]);
    const sec = (h, hal, renk) => {
      const tur = HAYVANLAR[h].halleri[hal][1] + "_" + HAYVANLAR[h].renkler[renk];
      degistir(liste.map((x) => (x.id === binek.id ? { ...x, tur } : x)));
    };
    const hayvanSec = (h) => {
      // Yeni hayvanda aynı hal varsa korunur (örneğin yüklü deve, yüklü eşek olur).
      const hal = HAYVANLAR[h].halleri.findIndex((x) => x[0] === hayvan.halleri[b][0]);
      sec(h, Math.max(0, hal), c);
    };
    const ekle = () => {
      const y = yeniBinek(siradaki(liste));
      degistir([...liste, y]);
      setSecili(y.id);
    };
    const cikar = () => {
      const i = liste.indexOf(binek);
      const kalan = liste.filter((x) => x !== binek);
      degistir(kalan);
      setSecili(kalan[Math.min(i, kalan.length - 1)].id);
    };
    return createPortal(
      oge(
        "div",
        { className: "cvm-perde", onClick: (e) => e.target === e.currentTarget && kapat() },
        oge("style", null, MENU_CSS),
        oge(
          "div",
          { ref: pencere, className: "cvm", role: "dialog", "aria-modal": "true", "aria-label": "Varyasyonlar", tabIndex: -1 },
          oge(
            "div",
            { className: "cvm-bas" },
            oge("span", null, "Varyasyonlar"),
            oge(
              "button",
              { type: "button", className: "cvm-kapat", onClick: kapat, "aria-label": "Kapat" },
              oge(Ikon, { ad: "carpi", boy: 2 }),
            ),
          ),
          oge(
            "div",
            { className: "cvm-sahne" },
            oge(
              "div",
              { className: "cvm-sol" },
              oge("div", { className: "cvm-etiket" }, "Renk"),
              oge(
                "div",
                null,
                hayvan.renkler.map((r, i) =>
                  oge(
                    "button",
                    {
                      key: r,
                      type: "button",
                      className: "cvm-kutu",
                      "aria-pressed": i === c,
                      "aria-label": "Renk " + (i + 1),
                      onClick: () => sec(a, b, i),
                    },
                    oge(BinekResmi, { tur: hayvan.halleri[b][1] + "_" + r, olcek: BINEK[binek.tur][2] > 50 ? 1.5 : 2 }),
                  ),
                ),
              ),
            ),
            oge(
              "div",
              { className: "cvm-orta" },
              oge(BinekResmi, { key: binek.tur, tur: binek.tur, olcek: genis ? 6 : 3, yuru: true }),
            ),
            oge(
              "div",
              { className: "cvm-sag" },
              oge("div", { className: "cvm-etiket" }, "Yük"),
              oge(
                "div",
                null,
                hayvan.halleri.map((x, i) =>
                  oge(
                    "button",
                    { key: x[0], type: "button", className: "cvm-kutu", "aria-pressed": i === b, onClick: () => sec(a, i, c) },
                    x[0],
                  ),
                ),
              ),
            ),
            oge(
              "div",
              { className: "cvm-turler" },
              HAYVANLAR.map((h, i) =>
                oge(
                  "button",
                  {
                    key: h.ad,
                    type: "button",
                    className: "cvm-kutu",
                    "aria-pressed": i === a,
                    "aria-label": h.ad,
                    title: h.ad,
                    onClick: () => hayvanSec(i),
                  },
                  oge(BinekResmi, { tur: h.halleri[h.halleri.length - 1][1] + "_original", olcek: 1 }),
                ),
              ),
            ),
          ),
          oge(
            "div",
            { className: "cvm-alt" },
            oge("div", { className: "cvm-etiket" }, "Kervan"),
            oge("button", { type: "button", className: "cvm-cikar", disabled: liste.length < 2, onClick: cikar }, "Bineği çıkar"),
          ),
          oge(
            "div",
            { className: "cvm-sira", ref: sira },
            liste.map((x, i) =>
              oge(
                "button",
                {
                  key: x.id,
                  type: "button",
                  className: "cvm-kutu",
                  "aria-pressed": x === binek,
                  "aria-label": i + 1 + ". binek",
                  onClick: () => setSecili(x.id),
                },
                oge(BinekResmi, { tur: x.tur, olcek: 1, yuru: x === binek }),
              ),
            ),
            oge(
              "button",
              {
                type: "button",
                className: "cvm-kutu cvm-ekle",
                disabled: liste.length >= EN_COK,
                onClick: ekle,
                "aria-label": "Kervana bir binek ekle",
              },
              oge(Ikon, { ad: "arti", boy: 3 }),
            ),
          ),
        ),
      ),
      document.body,
    );
  }
  const BULUTLAR = [
    ["bulut_kucuk_1", 40, 14, 2.2],
    ["bulut_kucuk_3", 330, 34, 3],
    ["bulut_kucuk_2", 620, 6, 1.6],
  ];
  function CaravaniaYolculuk(props) {
    const { baslangic = 3, gok = "#A9DAD8", style } = props;
    const [liste, setListe] = useState(() => SIRA.slice(0, baslangic).map(yeniBinek));
    const [menu, setMenu] = useState(false);
    const listeRef = useRef(liste);
    listeRef.current = liste;
    const ara = useRef(null);
    // kam: fareyle kaydırma miktarı (oyun pikseli); hedef: ekleme sonrası kameranın gideceği yer
    const durum = useRef({ yol: 0, kam: 0, hiz: 0, hedef: null, sonAdet: liste.length, yer: {}, ilk: true, yerler: [], tut: null });
    const ciz = useRef(null);
    const { tuval, kutu, olcekRef } = useSahne(SAHNE_BOY, sahneOlcegi, false, ciz);
    ciz.current = (k, en, boy, sn, dt) => {
      const im = tuval.current.__parcalar;
      const d = durum.current;
      const kervan = listeRef.current;
      d.yol += dt * 30;
      // Bineklerin sıradaki yerleri: ilki sağda, yeniler arkaya dizilir.
      const yerler = d.yerler;
      yerler.length = kervan.length;
      let x = Math.min(en * 0.66, en - 60);
      for (let i = 0; i < kervan.length; i++) {
        if (i) x -= BINEK[kervan[i].tur][1] + 5;
        yerler[i] = x;
      }
      const enSol = Math.max(0, 70 - x);
      if (kervan.length > d.sonAdet) d.hedef = enSol;
      d.sonAdet = kervan.length;
      // Kamera: sürüklerken eli izler, bırakınca biraz kayar, sınırı aşınca yumuşakça döner.
      if (!d.tut) {
        if (d.hedef !== null) {
          d.kam += (d.hedef - d.kam) * Math.min(1, dt * 4);
          if (Math.abs(d.hedef - d.kam) < 0.5) d.hedef = null;
        } else {
          d.kam += d.hiz * dt;
          d.hiz *= Math.max(0, 1 - dt * 4);
          const sinir = Math.max(-en * 0.25, Math.min(enSol, d.kam));
          d.kam += (sinir - d.kam) * Math.min(1, dt * 8);
        }
      }
      const kam = Math.round(d.kam);
      const yol = d.yol - kam;
      const { c, k: a } = katman(ara, en, SU);
      const uzakKay = 790 - en * 0.62 + yol * UZAK_HIZ;
      const yaziSonu = masaustu() ? en / 2 + 290 / olcekRef.current : 0;
      for (const [ad, bx, y, hiz] of BULUTLAR) {
        const tur = Math.max(en, 700) + 180;
        const x = ((((bx - sn * hiz + kam * 0.15) % tur) + tur) % tur) - 170;
        // Bilgisayarda yazı gökyüzünde durur; bulutlar yazıya gelmeden erir.
        k.globalAlpha = yaziSonu ? Math.round(Math.min(1, Math.max(0, (x - yaziSonu) / 40)) * 4) / 4 : 1;
        parca(k, im, ad, x, y);
        k.globalAlpha = 1;
      }
      serit(a, im, "uzak", uzakKay, 0, en);
      for (const s of SEHIRLER) {
        const sx = (((s.x - uzakKay) % 1920) + 1920) % 1920;
        const gorun = Math.min(1, Math.max(0, Math.min(sx - 70, en - 70 - sx) / 50));
        if (gorun > 0) {
          k.globalAlpha = Math.round(gorun * 4) / 4;
          const y = s.y - UST;
          parca(k, im, "namebox_frame", sx - 49, y);
          parca(k, im, "label_" + s.ad, sx - KONUM["label_" + s.ad][2] / 2, y + 5);
          k.globalAlpha = 1;
        }
      }
      const yolKay = ((yol % YOL_UZUNLUK) + YOL_UZUNLUK) % YOL_UZUNLUK;
      for (const [ad, px0, asagi] of YOL_BOYU) {
        for (let px = px0 - yolKay - YOL_UZUNLUK; px < en; px += YOL_UZUNLUK)
          if (px > -160) parca(a, im, ad, px, YER + asagi - KONUM[ad][3]);
      }
      serit(a, im, "yol", yol, 312 - UST, en);
      // Kervan: yeni katılan binek soldan koşarak yerine gelir.
      const eski = d.yer;
      const ilk = d.ilk;
      d.ilk = false;
      for (let i = 0; i < kervan.length; i++) {
        const b = kervan[i];
        const w = BINEK[b.tur][1];
        const simdi = eski[b.id] ?? (ilk ? yerler[i] : Math.min(yerler[i] - 40, -(d.hedef ?? d.kam) - w));
        const yeni = simdi + (yerler[i] - simdi) * Math.min(1, dt * 3);
        eski[b.id] = yeni;
        if (yeni + kam > -w && yeni + kam < en) binek(a, im, b.tur, yeni + kam, YER + 1, sn + b.id * 0.17);
      }
      k.drawImage(c, 0, 0);
      yansima(k, c, en, boy, sn, gok);
      serit(k, im, "parilti", yol + sn * 4, SU, en);
    };
    const birak = () => {
      const d = durum.current;
      if (d.tut && performance.now() - d.tut.t > 80) d.hiz = 0;
      d.tut = null;
      if (kutu.current) kutu.current.style.cursor = "grab";
    };
    const arti = { ...dugme, width: 44, padding: 0, background: "#2B1A1D", color: "#FFF3E2" };
    const bar = {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: 8,
      borderRadius: 10,
      background: "#FFF3E2",
      color: "#2B1A1D",
      font: "600 15px 'Space Grotesk', sans-serif",
    };
    return oge(
      "div",
      { style: { ...style, position: "relative", width: "100%" } },
      oge(
        "div",
        {
          ref: kutu,
          onPointerDown: (e) => {
            if (e.button) return;
            const d = durum.current;
            d.tut = { x: e.clientX, t: performance.now() };
            d.hiz = 0;
            d.hedef = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.style.cursor = "grabbing";
          },
          onPointerMove: (e) => {
            const d = durum.current;
            if (!d.tut) return;
            const simdi = performance.now();
            const fark = (e.clientX - d.tut.x) / olcekRef.current;
            d.kam += fark;
            d.hiz = d.hiz * 0.6 + (fark / Math.max(0.008, (simdi - d.tut.t) / 1000)) * 0.4;
            d.tut = { x: e.clientX, t: simdi };
          },
          onPointerUp: birak,
          onPointerCancel: birak,
          style: { width: "100%", overflow: "hidden", cursor: "grab", touchAction: "pan-y", userSelect: "none" },
        },
        oge("canvas", { ref: tuval, style: tuvalStili, role: "img", "aria-label": "Çölde yürüyen kervan" }),
      ),
      oge(
        "div",
        {
          style: {
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: 24,
            display: "flex",
            gap: 8,
            userSelect: "none",
          },
        },
        oge("style", null, "@media (max-width:479px){.cv-yazi{display:none}}"),
        oge(
          "div",
          { style: bar },
          oge("span", { title: "Kervan", style: { padding: "0 6px 0 8px" } }, oge(Ikon, { ad: "binek", boy: 2 })),
          oge(
            "button",
            {
              type: "button",
              "aria-label": "Kervandan bir binek çıkar",
              disabled: liste.length <= 1,
              onClick: () => setListe((l) => (l.length > 1 ? l.slice(0, -1) : l)),
              style: { ...arti, opacity: liste.length <= 1 ? 0.35 : 1 },
            },
            oge(Ikon, { ad: "eksi", boy: 2 }),
          ),
          oge("span", { "aria-live": "polite", style: { minWidth: 24, textAlign: "center" } }, liste.length),
          oge(
            "button",
            {
              type: "button",
              "aria-label": "Kervana bir binek ekle",
              disabled: liste.length >= EN_COK,
              onClick: () => setListe((l) => (l.length < EN_COK ? [...l, yeniBinek(siradaki(l))] : l)),
              style: { ...arti, opacity: liste.length >= EN_COK ? 0.35 : 1 },
            },
            oge(Ikon, { ad: "arti", boy: 2 }),
          ),
        ),
        oge(
          "div",
          { style: bar },
          oge(
            "button",
            {
              type: "button",
              "aria-label": "Varyasyonlar",
              onClick: () => setMenu(true),
              style: { ...dugme, padding: "0 16px", background: "#2B1A1D", color: "#FFF3E2" },
            },
            oge(Ikon, { ad: "ayar", boy: 1.5 }),
            oge("span", { className: "cv-yazi" }, "Varyasyonlar"),
          ),
        ),
      ),
      menu && oge(VaryasyonMenusu, { liste: liste, degistir: setListe, kapat: () => setMenu(false) }),
    );
  }
  // Camp.psd içindeki yerler (x, üst y); yer çizgisi 124.
  const KAMP = [
    ["palisade_1", 42, 84],
    ["palisade_2", 74, 93],
    ["palisade_3", 106, 84],
    ["palisade_4", 138, 93],
    ["palisade_5", 170, 84],
    ["palisade_6", 202, 93],
    ["palisade_7", 234, 84],
    ["palisade_8", 266, 93],
    ["wall_right", 297, 74],
    ["wall_left", 25, 75],
    ["tent2", 103, 90],
    ["tent2", 234, 90],
    ["tent1", 46, 89],
    ["tent1", 187, 89],
    ["woods", 156, 117],
  ];
  const KAMP_YER = 190 - UST; // Camp.psd'den sahneye y farkı
  const ATES = [
    ["fire_1", 162, 102],
    ["fire_2", 162, 103],
    ["fire_3", 163, 105],
  ];
  const DUSMAN = { enemy: { hiz: 16 }, enemy_wolf: { hiz: 26 }, enemy_rhino: { hiz: 9 } };
  // ---------------------------------------------------------------- Gece kampının sesleri
  // Sesler sağ üstteki ses ikonuna bağlıdır: ikon açıksa ve kamp ekrandaysa yumuşakça duyulur.
  // Dosya seçilmeyen ses çalmaz.
  const KAMP_SES = {
    ortam: 0.9,
    bocek: 0.6,
    muzik: 0.5,
    su: 0.4,
    at: 0.3,
    at2: 0.25,
    vurus: 0.45,
    vurus2: 0.45,
    hirilti: 0.1,
  };
  const DONGULER = ["ortam", "bocek", "su"]; // başa dönerken yumuşakça karışır; müzik ise dikişsiz döngüdür
  const DONGU_GECIS = 1.5; // döngü başa dönerken iki ucun üst üste bindiği süre (sn)
  // Ortak, tembel AudioContext: kamp ve tüccar sahneleri aynı bağlamı paylaşır.
  let ortakCtx = null;
  let aktifSes = 0;
  let ortakSus = 0;
  function sesBaglami() {
    if (!ortakCtx) ortakCtx = new (window.AudioContext || window.webkitAudioContext)();
    return ortakCtx;
  }
  function sesAktifArtir() {
    aktifSes++;
    clearTimeout(ortakSus);
    if (ortakCtx && ortakCtx.state === "suspended") ortakCtx.resume();
  }
  function sesAktifAzalt() {
    aktifSes = Math.max(0, aktifSes - 1);
    if (aktifSes === 0 && ortakCtx) {
      clearTimeout(ortakSus);
      ortakSus = setTimeout(() => {
        if (aktifSes === 0 && ortakCtx && ortakCtx.state === "running") ortakCtx.suspend();
      }, 1800);
    }
  }
  function kampSesi(dosya) {
    const ctx = sesBaglami();
    const ana = ctx.createGain();
    ana.gain.value = 0;
    ana.connect(ctx.destination);
    const hazir = {};
    const saat = {};
    const bitis = {};
    const kaynaklar = new Set();
    let acik = false;
    let bitti = false;
    const cal = (ad, hiz = 1, tekrar = false) => {
      const b = hazir[ad];
      if (!b) return null;
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = b;
      s.playbackRate.value = hiz;
      s.loop = tekrar;
      g.gain.value = KAMP_SES[ad];
      s.connect(g);
      g.connect(ana);
      kaynaklar.add(s);
      s.onended = () => kaynaklar.delete(s);
      s.start();
      return g;
    };
    const bekle = (ad) => {
      if (bitti || !acik) return;
      const kalan = bitis[ad] - ctx.currentTime;
      if (kalan <= 0.03) dongu(ad);
      else saat[ad] = setTimeout(() => bekle(ad), Math.max(20, kalan * 1000 - 10));
    };
    const dongu = (ad) => {
      if (bitti || !acik) return;
      const g = cal(ad);
      if (!g) return;
      const sure = hazir[ad].duration;
      const gecis = Math.min(DONGU_GECIS, sure / 4);
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(KAMP_SES[ad], t + gecis);
      g.gain.setValueAtTime(KAMP_SES[ad], t + sure - gecis);
      g.gain.linearRampToValueAtTime(0, t + sure);
      bitis[ad] = t + sure - gecis;
      bekle(ad);
    };
    const atSirasi = () => {
      if (bitti || !acik) return;
      clearTimeout(saat.at);
      saat.at = setTimeout(
        () => {
          saat.at = 0;
          if (!acik || bitti) return;
          cal(hazir.at2 && Math.random() < 0.5 ? "at2" : "at", 0.94 + Math.random() * 0.12);
          atSirasi();
        },
        9000 + Math.random() * 12000,
      );
    };
    for (const ad of Object.keys(KAMP_SES)) {
      const url = dosya[ad];
      if (!url) continue;
      window.FTB.sesOku(url)
        .then((v) => ctx.decodeAudioData(v))
        .then((b) => {
          if (bitti) return;
          hazir[ad] = b;
          if (DONGULER.indexOf(ad) >= 0 && acik) dongu(ad);
          if (ad === "muzik") cal(ad, 1, true);
          if (ad === "at" && acik) atSirasi();
        })
        .catch(() => {});
    }
    return {
      ctx,
      ayarla(yeni) {
        if (yeni === acik) return;
        acik = yeni;
        if (acik) {
          sesAktifArtir();
          for (const ad of DONGULER) {
            if (!hazir[ad]) continue;
            clearTimeout(saat[ad]);
            if (bitis[ad] && bitis[ad] > ctx.currentTime + 0.05) bekle(ad);
            else dongu(ad);
          }
          if (hazir.at && !saat.at) atSirasi();
        } else {
          for (const ad of DONGULER) {
            clearTimeout(saat[ad]);
            saat[ad] = 0;
          }
          clearTimeout(saat.at);
          saat.at = 0;
          sesAktifAzalt();
        }
        ana.gain.cancelScheduledValues(ctx.currentTime);
        ana.gain.setTargetAtTime(acik ? 1 : 0, ctx.currentTime, acik ? 0.7 : 0.35);
      },
      cal: (ad, hiz) => {
        // İki vuruş sesi varsa rastgele biri çalar.
        if (acik) cal(ad === "vurus" && hazir.vurus2 && Math.random() < 0.5 ? "vurus2" : ad, hiz);
      },
      kapat() {
        bitti = true;
        if (acik) {
          acik = false;
          sesAktifAzalt();
        }
        Object.values(saat).forEach(clearTimeout);
        ana.gain.cancelScheduledValues(ctx.currentTime);
        ana.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
        setTimeout(() => {
          kaynaklar.forEach((s) => {
            try {
              s.stop();
            } catch {}
          });
          kaynaklar.clear();
          ana.disconnect();
        }, 500);
      },
    };
  }
  const ATES_HALKALAR = [
    [92, 0.1],
    [62, 0.14],
    [36, 0.2],
  ];
  const DUSMAN_SIRALI = ["enemy_wolf", "enemy", "enemy_wolf", "enemy_rhino", "enemy"];
  function CaravaniaKamp(props) {
    const { gok = "#1F1C3A", ortam, bocek, muzik, su, at, at2, vurus, vurus2, hirilti, style } = props;
    const [skor, setSkor] = useState(0);
    const ara = useRef(null);
    const onbellek = useRef({ en: 0, im: null, yildizlar: [], kareler: [] });
    const rectRef = useRef(null);
    const d = useRef({ liste: [], bekle: 0.4, sira: 0, ilk: true, kivilcim: [] });
    const ses = useRef(null);
    const sonHirilti = useRef(0);
    const ciz = useRef(null);
    const { tuval, kutu, olcekRef } = useSahne(SAHNE_BOY, sahneOlcegi, false, ciz);
    const kampX = (en) => Math.round(Math.max(-150, Math.min(en * 0.36 - 170, en - 420)));
    useEffect(() => {
      const sifirla = () => {
        rectRef.current = null;
      };
      window.addEventListener("resize", sifirla);
      window.addEventListener("scroll", sifirla, { passive: true });
      return () => {
        window.removeEventListener("resize", sifirla);
        window.removeEventListener("scroll", sifirla);
      };
    }, []);
    ciz.current = (k, en, boy, sn, dt) => {
      const im = tuval.current.__parcalar;
      const s = d.current;
      const ob = onbellek.current;
      const kx = kampX(en);
      const duvar = kx + 316;
      if (ob.en !== en || ob.im !== im) {
        ob.en = en;
        ob.im = im;
        const yildizlar = [];
        const rast = (n) => Math.abs(Math.sin(n) * 43758.5453) % 1;
        for (let i = 0; i < en / 9; i++) {
          yildizlar.push([
            Math.round(rast(i * 12.9898 + 1) * en),
            Math.round(Math.pow(rast(i * 78.233 + 2), 1.2) * 100),
          ]);
        }
        ob.yildizlar = yildizlar;
        const taban = document.createElement("canvas");
        taban.width = en;
        taban.height = SU;
        const tk = taban.getContext("2d");
        tk.imageSmoothingEnabled = false;
        serit(tk, im, "uzak", 163 - Math.max(en * 0.78, duvar + 60), 0, en);
        serit(tk, im, "yol", 40, 312 - UST, en);
        for (const [ad, x, y] of KAMP) parca(tk, im, ad, kx + x, y + KAMP_YER);
        parca(tk, im, "flower_bush", duvar + 40, YER - 9);
        parca(tk, im, "dry_grass_dark", duvar + 150, YER - 12);
        // Gece ışığı
        tk.globalCompositeOperation = "source-atop";
        tk.fillStyle = "rgba(38,30,78,0.6)";
        tk.fillRect(0, 0, en, SU);
        const ax = kx + 170;
        for (let titre = 0; titre < 3; titre++) {
          const fc = ob.kareler[titre] || (ob.kareler[titre] = document.createElement("canvas"));
          fc.width = en;
          fc.height = SU;
          const fk = fc.getContext("2d");
          fk.imageSmoothingEnabled = false;
          fk.drawImage(taban, 0, 0);
          // Ateşin ışığı, piksel halkalar halinde
          fk.globalCompositeOperation = "source-atop";
          for (const [r, g] of ATES_HALKALAR) {
            fk.fillStyle = "rgba(255,150,60," + g + ")";
            for (let y = -r; y <= r; y += 2) {
              const yari = Math.round(Math.sqrt(r * r - y * y)) + titre;
              fk.fillRect(ax - yari, 300 - UST + y, yari * 2, 2);
            }
          }
          fk.globalCompositeOperation = "source-over";
          const atKare = ATES[titre];
          parca(fk, im, atKare[0], kx + atKare[1], atKare[2] + KAMP_YER);
        }
      }
      const { c, k: a } = katman(ara, en, SU);
      // Yıldızlar
      const yildizlar = ob.yildizlar;
      for (let i = 0; i < yildizlar.length; i++) {
        const yanip = Math.sin(sn * 1.3 + i * 2.1);
        k.fillStyle = yanip > 0.55 ? "#FFF3E2" : "#7D78A8";
        k.fillRect(yildizlar[i][0], yildizlar[i][1], 1, 1);
      }
      a.drawImage(ob.kareler[Math.floor(sn * 8) % 3], 0, 0);
      // Düşmanlar
      if (s.ilk) {
        s.ilk = false;
        s.liste = [
          { ad: "enemy", x: duvar + 60, hal: "gel", sure: 0 },
          { ad: "enemy_wolf", x: duvar + 112, hal: "gel", sure: 0 },
          { ad: "enemy_rhino", x: duvar + 170, hal: "gel", sure: 0 },
        ];
      }
      s.bekle -= dt;
      if (s.bekle <= 0 && s.liste.length < 4 && dt > 0) {
        const ad = DUSMAN_SIRALI[s.sira++ % DUSMAN_SIRALI.length];
        s.liste.push({ ad, x: en + 10, hal: "gel", sure: 0 });
        // Arada bir uzaktan hafif hırıltı gelir.
        if (ad !== "enemy" && sn - sonHirilti.current > 14) {
          sonHirilti.current = sn;
          ses.current?.cal("hirilti", ad === "enemy_rhino" ? 0.8 : 1.1);
        }
        s.bekle = 2.6;
      }
      let yaz = 0;
      for (let i = 0; i < s.liste.length; i++) {
        const u = s.liste[i];
        if (u.hal === "vur" ? u.sure < 0.45 : u.hal === "kac" ? u.x < en + 20 : true) {
          s.liste[yaz++] = u;
        }
      }
      s.liste.length = yaz;
      for (let i = 0; i < s.liste.length; i++) {
        const u = s.liste[i];
        const [, , w, h] = KONUM[u.ad];
        u.sure += dt;
        if (u.hal === "gel") {
          if (u.x > duvar + 2) u.x -= DUSMAN[u.ad].hiz * dt;
          else if (u.sure > 0) {
            u.hal = "kac";
            u.sure = 0;
          }
        } else if (u.hal === "kac" && u.sure > 1.2) u.x += DUSMAN[u.ad].hiz * 2.2 * dt;
        else if (u.hal === "vur") u.x += 60 * dt;
        const adim = Math.floor((sn + u.ad.length) * 6) % 2;
        const y = YER + 1 - h - (u.hal === "vur" ? 5 : adim);
        if (u.hal === "vur" && Math.floor(u.sure * 16) % 2) continue;
        a.save();
        if (u.hal === "kac" && u.sure > 1.2) {
          a.translate(Math.round(u.x) + w, 0);
          a.scale(-1, 1);
          parca(a, im, u.ad, 0, y);
        } else parca(a, im, u.ad, u.x, y);
        a.restore();
      }
      // Vuruş kıvılcımları
      yaz = 0;
      for (let i = 0; i < s.kivilcim.length; i++) {
        const p = s.kivilcim[i];
        if (p.sure < 0.45) s.kivilcim[yaz++] = p;
      }
      s.kivilcim.length = yaz;
      for (let i = 0; i < s.kivilcim.length; i++) {
        const p = s.kivilcim[i];
        p.sure += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        a.fillStyle = p.sure < 0.18 ? "#FFF3E2" : "#F96938";
        a.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
      k.drawImage(c, 0, 0);
      yansima(k, c, en, boy, sn, gok);
      k.globalAlpha = 0.6;
      serit(k, im, "parilti", sn * 4, SU, en);
      k.globalAlpha = 1;
    };
    // Ses: sağ üstteki ikon açıkken ve kamp ekrandayken çalar.
    useEffect(() => {
      const el = kutu.current;
      if (!el) return;
      let ekranda = false;
      const esitle = () => {
        const istenen = ekranda && !document.hidden && !!window.__ftbVideoSes?.acik;
        if (istenen && !ses.current) ses.current = kampSesi({ ortam, bocek, muzik, su, at, at2, vurus, vurus2, hirilti });
        ses.current?.ayarla(istenen);
      };
      const io = new IntersectionObserver(
        (g) => {
          ekranda = g[g.length - 1].isIntersecting;
          esitle();
        },
        { threshold: 0.3 },
      );
      io.observe(el);
      window.addEventListener("ftb-video-ses", esitle);
      document.addEventListener("visibilitychange", esitle);
      return () => {
        io.disconnect();
        window.removeEventListener("ftb-video-ses", esitle);
        document.removeEventListener("visibilitychange", esitle);
        ses.current?.kapat();
        ses.current = null;
      };
    }, [ortam, bocek, muzik, su, at, at2, vurus, vurus2, hirilti]);
    const bul = (e) => {
      const r = rectRef.current || (rectRef.current = kutu.current.getBoundingClientRect());
      const x = (e.clientX - r.left) / olcekRef.current;
      const y = (e.clientY - r.top) / olcekRef.current;
      return d.current.liste.find((u) => {
        const [, , w, h] = KONUM[u.ad];
        return u.hal !== "vur" && x > u.x - 9 && x < u.x + w + 9 && y > YER - h - 10 && y < YER + 8;
      });
    };
    return oge(
      "div",
      { style: { ...style, position: "relative", width: "100%" } },
      oge(
        "div",
        {
          ref: kutu,
          onPointerEnter: () => {
            if (kutu.current) rectRef.current = kutu.current.getBoundingClientRect();
          },
          onPointerMove: (e) => {
            e.currentTarget.style.cursor = bul(e) ? "pointer" : "";
          },
          onPointerDown: (e) => {
            const u = bul(e);
            if (!u) return;
            u.hal = "vur";
            u.sure = 0;
            const [, , w, h] = KONUM[u.ad];
            for (let i = 0; i < 9; i++)
              d.current.kivilcim.push({
                x: u.x + w / 2,
                y: YER - h / 2,
                vx: (Math.random() - 0.3) * 130,
                vy: -30 - Math.random() * 70,
                sure: Math.random() * 0.1,
              });
            // Büyük düşman kalın, küçük düşman ince ses çıkarır.
            ses.current?.cal(
              "vurus",
              (u.ad === "enemy_rhino" ? 0.8 : u.ad === "enemy_wolf" ? 1.35 : 1.1) * (0.95 + Math.random() * 0.1),
            );
            setSkor((n) => n + 1);
          },
          style: { width: "100%", overflow: "hidden" },
        },
        oge("canvas", { ref: tuval, style: tuvalStili, role: "img", "aria-label": "Gece kampı ve kampa yaklaşan düşmanlar" }),
      ),
      oge(
        "div",
        {
          style: {
            position: "absolute",
            right: "max(20px, calc(50% - 560px))",
            bottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 10,
            minHeight: 44,
            padding: "0 16px",
            borderRadius: 10,
            background: "#FFF3E2",
            color: "#2B1A1D",
            font: "600 15px 'Space Grotesk', sans-serif",
            pointerEvents: "none",
          },
        },
        oge("span", null, "Püskürtülen düşman"),
        oge("span", { "aria-live": "polite" }, skor),
      ),
    );
  }
  // ---------------------------------------------------------------- 3. Tüccar odası
  const TUCCARLAR = [
    { no: 1, x: 169, kasa: "havuc", kx: 192, ky: 129 },
    { no: 2, x: 244, kasa: "marul", kx: 267, ky: 132 },
    { no: 3, x: 319, kasa: "bugday", kx: 342, ky: 126 },
  ];
  const PANO = { x: 393, y: 69 };
  // Tüccar odasının sesleri de sağ üstteki ikona bağlıdır: ikon açıksa ve oda ekrandaysa duyulur.
  const TUCCAR_GENEL = 0.35; // odanın genel ses düzeyi (site sesi gibi hafif)
  const TUCCAR_SES = { ortam: 0.9, muzik: 0.45, secim: 0.35, pano: 0.5, gorev: 0.5, adim: 0.18 };
  function tuccarSesi(dosya) {
    const ctx = sesBaglami();
    const ana = ctx.createGain();
    ana.gain.value = 0;
    ana.connect(ctx.destination);
    const hazir = {};
    const kaynaklar = new Set();
    let acik = false;
    let bitti = false;
    const cal = (ad, hiz = 1, tekrar = false) => {
      const b = hazir[ad];
      if (!b) return;
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = b;
      s.playbackRate.value = hiz;
      s.loop = tekrar;
      g.gain.value = TUCCAR_SES[ad];
      s.connect(g);
      g.connect(ana);
      kaynaklar.add(s);
      s.onended = () => kaynaklar.delete(s);
      s.start();
    };
    for (const ad of Object.keys(TUCCAR_SES)) {
      const url = dosya[ad];
      if (!url) continue;
      window.FTB.sesOku(url)
        .then((v) => ctx.decodeAudioData(v))
        .then((b) => {
          if (bitti) return;
          hazir[ad] = b;
          // Ortam ve müzik dikişsiz döngüdür.
          if (ad === "ortam" || ad === "muzik") cal(ad, 1, true);
        })
        .catch(() => {});
    }
    return {
      ayarla(yeni) {
        if (yeni === acik) return;
        acik = yeni;
        if (acik) sesAktifArtir();
        else sesAktifAzalt();
        ana.gain.cancelScheduledValues(ctx.currentTime);
        ana.gain.setTargetAtTime(acik ? TUCCAR_GENEL : 0, ctx.currentTime, acik ? 0.7 : 0.35);
      },
      cal: (ad) => {
        if (acik) cal(ad, 0.93 + Math.random() * 0.14);
      },
      kapat() {
        bitti = true;
        if (acik) {
          acik = false;
          sesAktifAzalt();
        }
        ana.gain.cancelScheduledValues(ctx.currentTime);
        ana.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
        setTimeout(() => {
          kaynaklar.forEach((s) => {
            try {
              s.stop();
            } catch {}
          });
          kaynaklar.clear();
          ana.disconnect();
        }, 500);
      },
    };
  }
  function CaravaniaTicaret(props) {
    const { kose = 10, ortam, muzik, secim, pano, gorev, adim, style } = props;
    const ses = useRef(null);
    const sonAdim = useRef(0);
    const rectRef = useRef(null);
    const d = useRef({ kamera: -1, hedef: 0.5, usta: 224, secili: 1, gorev: 0, belirme: 0, sonAnahtar: "" });
    const ciz = useRef(null);
    const { tuval, kutu, olcekRef } = useSahne(
      184,
      (en) => (masaustu() ? Math.min(4, Math.max(2, Math.floor((ekranBoyu() - 292) / 184))) : en >= 900 ? 3 : 2),
      true,
      ciz,
      523,
      false,
    );
    useEffect(() => {
      const sifirla = () => {
        rectRef.current = null;
      };
      window.addEventListener("resize", sifirla);
      window.addEventListener("scroll", sifirla, { passive: true });
      return () => {
        window.removeEventListener("resize", sifirla);
        window.removeEventListener("scroll", sifirla);
      };
    }, []);
    ciz.current = (k, en, boy, sn, dt) => {
      const im = tuval.current.__parcalar;
      const s = d.current;
      const o = olcekRef.current;
      const kisi = o >= 4 ? 7 : o === 3 ? 5 : 3; // karakterler odadan biraz daha iri çizilir, fragmandaki gibi
      const bos = Math.max(0, 523 * o - en);
      const hedef = s.hedef * bos;
      if (s.kamera < 0) s.kamera = hedef;
      s.kamera += (hedef - s.kamera) * Math.min(1, dt * 3);
      const kam = Math.round(s.kamera / o) * o;
      const bulut = Math.round(((sn * 1.5) % 40) - 20) * o;
      // Kervanbaşı seçilen tüccarın yanına yürür.
      const yer = s.secili === 3 ? 392 : s.secili >= 0 ? TUCCARLAR[s.secili].x - 20 : s.usta;
      const fark = yer - s.usta;
      const yurur = Math.abs(fark) > 1;
      if (yurur) s.usta += Math.sign(fark) * Math.min(Math.abs(fark), dt * 70);
      // Yürürken her adımda hafif ayak sesi
      if (yurur && sn - sonAdim.current > 0.3) {
        sonAdim.current = sn;
        ses.current?.cal("adim");
      }
      const kare = Math.floor(sn * (yurur ? 7 : 1.6)) % 2;
      if (s.secili >= 0) s.belirme = Math.min(1, s.belirme + dt * 6);
      const nefes0 = Math.floor(sn * 1.6) % 2;
      const nefes1 = Math.floor(sn * 1.6 + 0.4) % 2;
      const nefes2 = Math.floor(sn * 1.6 + 0.8) % 2;
      const ustaX = Math.round(s.usta * o - kam);
      const belirme = s.secili >= 0 ? Math.round(s.belirme * 1000) : -1;
      const dil = document.documentElement.lang;
      const anahtar =
        en + "|" + boy + "|" + o + "|" + kam + "|" + bulut + "|" +
        nefes0 + "|" + nefes1 + "|" + nefes2 + "|" +
        s.secili + "|" + s.gorev + "|" + ustaX + "|" + (yurur ? 1 : 0) + "|" + kare + "|" +
        belirme + "|" + dil;
      if (s.sonAnahtar === anahtar) return;
      s.sonAnahtar = anahtar;
      k.clearRect(0, 0, en, boy);
      const X = (x) => x * o - kam;
      parca(k, im, "oda_arka", -kam, 0, o);
      parca(k, im, "oda_bulut", -kam + bulut, 0, o);
      parca(k, im, "oda_on", -kam, 0, o);
      const nefesler = [nefes0, nefes1, nefes2];
      for (let i = 0; i < TUCCARLAR.length; i++) {
        const t = TUCCARLAR[i];
        const nefes = nefesler[i] ? "02" : "01";
        const secili = s.secili === i;
        parca(k, im, "karakter_" + t.no + "_idle_" + nefes, X(t.x), 160 * o - 29 * kisi, kisi);
        parca(k, im, "kasa_" + t.kasa, X(t.kx), t.ky * o, o);
        if (secili) parca(k, im, "kasa_" + t.kasa + "_outline", X(t.kx), t.ky * o, o);
      }
      if (s.secili === 3) parca(k, im, "pano_outline", X(PANO.x), PANO.y * o, o);
      parca(k, im, "karakter_4_idle_0" + (kare + 1), X(s.usta), 181 * o - 29 * kisi - (yurur && kare ? o : 0), kisi);
      if (s.secili >= 0) {
        const en2 = dil === "en";
        const ad =
          s.secili === 3
            ? s.gorev
              ? "popup_gorev_alindi"
              : "popup_gorev_pano"
            : "popup_" + TUCCARLAR[s.secili].kasa + (en2 ? "_en" : "_fiyat");
        const orta = s.secili === 3 ? PANO.x + 25 : TUCCARLAR[s.secili].x + 9;
        const alt = s.secili === 3 ? PANO.y - 2 : 108;
        const [, , w, h] = KONUM[ad];
        const px = Math.max(o * 2, Math.min(en - w * o - o * 2, X(orta) - (w * o) / 2));
        k.globalAlpha = s.belirme;
        parca(k, im, ad, px, (alt - h + Math.round((1 - s.belirme) * 5)) * o, o);
        k.globalAlpha = 1;
      }
    };
    const sec = (e, tikla) => {
      const r = rectRef.current || (rectRef.current = kutu.current.getBoundingClientRect());
      const s = d.current;
      const o = olcekRef.current;
      const px = e.clientX - r.left;
      s.hedef = Math.max(0, Math.min(1, px / r.width));
      const x = (px + s.kamera) / o;
      const y = (e.clientY - r.top) / o;
      let yeni = -1;
      TUCCARLAR.forEach((t, i) => {
        if (x > t.x - 4 && x < t.kx + 36 && y > 95 && y < 172) yeni = i;
      });
      if (x > PANO.x - 2 && x < PANO.x + 52 && y > PANO.y - 4 && y < PANO.y + 50) yeni = 3;
      if (yeni >= 0 && yeni !== s.secili) {
        s.secili = yeni;
        s.belirme = 0;
        ses.current?.cal(yeni === 3 ? "pano" : "secim");
      }
      if (yeni === 3 && tikla) {
        if (!s.gorev) ses.current?.cal("gorev");
        s.gorev = 1;
        s.belirme = 0;
      }
      kutu.current.style.cursor = yeni >= 0 ? "pointer" : "";
    };
    // Ses: sağ üstteki ikon açıkken ve oda ekrandayken çalar.
    useEffect(() => {
      const el = kutu.current;
      if (!el) return;
      let ekranda = false;
      const esitle = () => {
        const istenen = ekranda && !document.hidden && !!window.__ftbVideoSes?.acik;
        if (istenen && !ses.current) ses.current = tuccarSesi({ ortam, muzik, secim, pano, gorev, adim });
        ses.current?.ayarla(istenen);
      };
      const io = new IntersectionObserver(
        (g) => {
          ekranda = g[g.length - 1].isIntersecting;
          esitle();
        },
        { threshold: 0.3 },
      );
      io.observe(el);
      window.addEventListener("ftb-video-ses", esitle);
      document.addEventListener("visibilitychange", esitle);
      return () => {
        io.disconnect();
        window.removeEventListener("ftb-video-ses", esitle);
        document.removeEventListener("visibilitychange", esitle);
        ses.current?.kapat();
        ses.current = null;
      };
    }, [ortam, muzik, secim, pano, gorev, adim]);
    return oge(
      "div",
      { style: { ...style, position: "relative", width: "100%" } },
      oge(
        "div",
        {
          ref: kutu,
          onPointerEnter: () => {
            if (kutu.current) rectRef.current = kutu.current.getBoundingClientRect();
          },
          onPointerMove: (e) => sec(e, false),
          onPointerDown: (e) => sec(e, true),
          style: { position: "relative", overflow: "hidden", borderRadius: kose },
        },
        oge("canvas", {
          ref: tuval,
          style: tuvalStili,
          role: "img",
          "aria-label": "Tüccar loncası: havuç, marul ve buğday satan üç tüccar",
        }),
      ),
    );
  }
  // ---------------------------------------------------------------- 5. Parçalar
  const kare = (ad, n, bas = 0) => Array.from({ length: n }, (_, i) => ad + "_" + (i + bas));
  const o = (y, a, extra = {}) => ({ y, a, ...extra });
  const SEKMELER = [
    {
      ad: "Manzara",
      ogeler: [
        o("Qazhan", "qazhan_birlesik", { s: 2 }),
        o("Portal kayaları", "portal_rocks", { s: 2 }),
        o("Samzen", "samzen_birlesik", { s: 2 }),
        o("Uzak manzara", "uzak", { s: 4 }),
        o("Yol", "yol", { s: 4 }),
        o("Zemin parçaları", "zemin", { s: 2 }),
      ],
    },
    {
      ad: "Köy ve kamp",
      ogeler: [
        o("Çadır", "tent1"),
        o("Küçük çadır", "tent2"),
        o("Köy evi", "house_with_tent", { s: 2 }),
        o("Tabela", "signpost"),
        o("Ateş", "fire_1", { f: ["fire_1", "fire_2", "fire_3"], ms: 125 }),
        o("Çit", "palisade_cift"),
        o("Sol duvar", "wall_left"),
        o("Sağ duvar", "wall_right"),
        o("Orman", "woods"),
      ],
    },
    {
      ad: "Doğa",
      ogeler: [
        o("Palmiye", "palm"),
        o("Ters palmiye", "palm_ters"),
        o("Kaktüs", "cactus"),
        o("Çalı", "flower_bush"),
        o("Kuru ot (açık)", "dry_grass_light"),
        o("Kuru ot (koyu)", "dry_grass_dark"),
        o("Çimen şeridi (açık)", "grass_strip_light"),
        o("Çimen şeridi (koyu)", "grass_strip_dark"),
        o("Kum tepeleri", "sand_mounds"),
        o("Çimen (açık)", "cimen_acik"),
        o("Çimen (koyu)", "cimen_koyu"),
        o("Düz kaya", "kaya_duz"),
        o("Göçük kaya", "kaya_gocuk"),
        o("Taşlı kaya", "kaya_tasli"),
        o("Yosunlu kaya", "kaya_yosunlu"),
        o("Kaya gölgesi", "rock_shadow"),
        o("Küçük gölge", "small_shadow"),
        o("Zemin döngüsü", "regular_tile_1", { f: kare("regular_tile", 4, 1), ms: 400 }),
      ],
    },
    {
      ad: "Karakterler",
      ogeler: [
        o("Kervanbaşı", "man_backpack_idle", {
          f: ["man_backpack_idle", "man_backpack_hand_out", "man_hand_out", "man_idle"],
          ms: 700,
        }),
        o("Karakter 1", "karakter_1_idle_01", { f: ["karakter_1_idle_01", "karakter_1_idle_02"], ms: 600 }),
        o("Karakter 2", "karakter_2_idle_01", { f: ["karakter_2_idle_01", "karakter_2_idle_02"], ms: 600 }),
        o("Karakter 3", "karakter_3_idle_01", { f: ["karakter_3_idle_01", "karakter_3_idle_02"], ms: 600 }),
        o("Karakter 4", "karakter_4_idle_01", { f: ["karakter_4_idle_01", "karakter_4_idle_02"], ms: 600 }),
        o("Haydut", "enemy"),
        o("Kurt", "enemy_wolf"),
        o("Gergedan", "enemy_rhino_temiz"),
      ],
    },
    {
      ad: "Binekler",
      ogeler: Object.keys(BINEK).map((t) => {
        const [a, b, c] = YERI[t];
        const h = HAYVANLAR[a];
        return o(h.ad + " · " + h.halleri[b][0] + " · " + (RENK_AD[h.renkler[c]] || h.renkler[c]), "@" + t);
      }),
    },
    {
      ad: "Ticaret",
      ogeler: [
        o("Buğday", "ikon_bugday"),
        o("Havuç", "ikon_havuc"),
        o("Marul", "ikon_marul"),
        o("Buğday sandığı", "kasa_bugday"),
        o("Havuç sandığı", "kasa_havuc"),
        o("Marul sandığı", "kasa_marul"),
      ],
    },
  ];
  function Kart({ y: yazi, a, k: azami = 8, f: kareler, z: zemin, kose, pk, kareNo = 0 }) {
    const kutu = useRef(null);
    const binek = a[0] === "@" ? BINEK[a.slice(1)] : null;
    const [w, h] = binek ? [binek[1], binek[2]] : KONUM[a].slice(2);
    const [olcek, setOlcek] = useState(1);
    useEffect(() => {
      const el = kutu.current;
      if (!el) return;
      const ro = new ResizeObserver(() => {
        const sw = (el.clientWidth - 12) / w;
        const sh = (el.clientHeight - 12) / h;
        const s = Math.min(azami, sw, sh);
        setOlcek(s >= 1 ? Math.floor(s) : Math.max(0.2, Math.floor(s * 20) / 20));
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, [w, h, azami]);
    const [x, y, pw, ph] = KONUM[kareler ? kareler[kareNo % kareler.length] : binek ? "binek" : a];
    return oge(
      "div",
      { className: "cv-hucre" },
      oge(
        "div",
        {
          ref: kutu,
          className: "cv-kart",
          style: {
            borderRadius: kose,
            background: zemin || pk,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          },
        },
        binek
          ? oge(BinekResmi, { tur: a.slice(1), olcek: olcek, yuru: true })
          : oge("div", {
              className: "cv-parca",
              role: "img",
              "aria-label": yazi,
              style: {
                width: pw * olcek,
                height: ph * olcek,
                flex: "none",
                backgroundImage: "url(" + PARCALAR + ")",
                backgroundPosition: -x * olcek + "px " + -y * olcek + "px",
                backgroundSize: 1920 * olcek + "px " + ATLAS_H * olcek + "px",
                backgroundRepeat: "no-repeat",
                imageRendering: olcek >= 1 ? "pixelated" : "auto",
              },
            }),
      ),
      oge("div", { style: { marginTop: 8, font: "500 14px/18px 'Space Grotesk', sans-serif", color: "#2B1A1D" } }, yazi),
    );
  }
  function CaravaniaParcalar(props) {
    const { zemin = "#F3DFC6", kose = 10, style } = props;
    const [sek, setSek] = useState(0);
    const [aktif, setAktif] = useState(false);
    const [zaman, setZaman] = useState(0);
    const kap = useRef(null);
    const liste = SEKMELER[sek].ogeler;
    const hucre = liste.reduce((t, x) => t + (x.s || 1), 0);
    const sutun = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(hucre * 1.9))));
    const satir = Math.ceil(hucre / sutun);
    useEffect(() => {
      const el = kap.current;
      if (!el) return;
      let ekranda = false;
      const esitle = () => setAktif(ekranda && !document.hidden);
      const io = new IntersectionObserver((g) => {
        ekranda = g[g.length - 1].isIntersecting;
        esitle();
      });
      io.observe(el);
      document.addEventListener("visibilitychange", esitle);
      return () => {
        io.disconnect();
        document.removeEventListener("visibilitychange", esitle);
      };
    }, []);
    useEffect(() => {
      const anim = liste.filter((x) => x.f);
      if (!aktif || !anim.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ebob = (a, b) => (b ? ebob(b, a % b) : a);
      const adim = Math.max(
        50,
        anim.reduce((g, x) => ebob(g, x.ms || 700), anim[0].ms || 700),
      );
      let t = 0;
      const id = setInterval(() => {
        const once = t;
        t += adim;
        if (anim.some((x) => Math.floor(t / (x.ms || 700)) !== Math.floor(once / (x.ms || 700)))) {
          setZaman(t);
        }
      }, adim);
      return () => clearInterval(id);
    }, [aktif, sek]);
    return oge(
      "div",
      {
        ref: kap,
        className: aktif ? "cv-parcalar" : "cv-parcalar cv-durgun",
        style: { ...style, width: "100%", "--sutun": sutun, "--satir": satir },
      },
      oge(
        "style",
        null,
        `.cv-sekmeler{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.cv-sekme{appearance:none;border:0;cursor:pointer;padding:8px 14px;border-radius:999px;background:rgba(43,26,29,.08);color:#2B1A1D;font:500 14px/18px 'Space Grotesk',sans-serif}
.cv-sekme[aria-selected=true]{background:#2B1A1D;color:#F3DFC6}
.cv-sekme:focus-visible{outline:2px solid #F96938;outline-offset:2px}
.cv-izgara{display:grid;gap:24px 16px;grid-template-columns:repeat(2,1fr)}
.cv-izgara>*{grid-column:span 1}.cv-izgara>.cv-genis{grid-column:span 2}
.cv-kart{height:212px}
@media (min-width:810px){.cv-izgara{grid-template-columns:repeat(4,1fr)}.cv-izgara>.cv-genis{grid-column:span 2}}
@media (min-width:1200px){.cv-parcalar{height:100%;display:flex;flex-direction:column}.cv-sekmeler{flex:none;margin-bottom:12px}.cv-izgara{flex:1 1 0;min-height:0;grid-template-columns:repeat(var(--sutun),minmax(0,1fr));grid-template-rows:repeat(var(--satir),minmax(0,1fr));grid-auto-flow:dense;gap:12px 14px}.cv-izgara>*{min-height:0;display:flex;flex-direction:column;grid-column:span var(--yay,1)}.cv-izgara>.cv-genis{grid-column:span var(--yay)}.cv-hucre{flex:1 1 0;min-height:0;display:flex;flex-direction:column}.cv-kart{height:auto;flex:1 1 0;min-height:0}}
.cv-parca{transition:transform .3s steps(4)}.cv-kart:hover .cv-parca{transform:translateY(-8px)}
@keyframes cvmYuru{to{transform:translateX(var(--son))}}.cvm-yuru{animation:cvmYuru 1s steps(8) infinite}
.cv-durgun .cvm-yuru{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.cv-parca{transition:none}.cvm-yuru{animation:none}}`,
      ),
      oge(
        "div",
        { className: "cv-sekmeler", role: "tablist", "aria-label": "Parça grupları" },
        SEKMELER.map((s, i) =>
          oge(
            "button",
            { key: s.ad, role: "tab", "aria-selected": i === sek, className: "cv-sekme", onClick: () => setSek(i) },
            s.ad,
            oge("span", { style: { opacity: 0.55, marginLeft: 6 } }, s.ogeler.length),
          ),
        ),
      ),
      oge(
        "div",
        { className: "cv-izgara", key: sek },
        liste.map((x) =>
          oge(
            "div",
            { key: x.a + x.y, className: x.s ? "cv-genis" : undefined, style: { "--yay": Math.min(x.s || 1, sutun) } },
            oge(Kart, { ...x, kose: kose, pk: zemin, kareNo: x.f ? Math.floor(zaman / (x.ms || 700)) % x.f.length : 0 }),
          ),
        ),
      ),
    );
  }
  // ---------------------------------------------------------------- Sahne sahne kaydırma
  // Caravania: bilgisayarda sayfa sahne sahne ilerler. Küçük bir dokunuş sayfayı oynatmaz;
  // tekerleğin bir tıkı ya da kısa bir kaydırma sıradaki sahneye götürür. Telefon ve tablette normal kaydırma sürer.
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
    let onbellekDuraklar = null;
    const duraklariHesapla = () => {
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
      onbellekDuraklar = y
        .map((v) => Math.round(Math.min(enAlt, Math.max(0, v))))
        .sort((a, b) => a - b)
        .filter((v, i, l) => !i || v - l[i - 1] > 8);
      return onbellekDuraklar;
    };
    const duraklar = () => onbellekDuraklar || duraklariHesapla();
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
    const kaydi = () => {
      if (istek || kapali()) return;
      durakNo = duraklar().findIndex((v) => Math.abs(v - window.scrollY) < 4);
    };
    let bekle = 0;
    const boyut = () => {
      const no = durakNo;
      onbellekDuraklar = null;
      clearTimeout(bekle);
      bekle = window.setTimeout(() => {
        const l = duraklariHesapla();
        if (!kapali() && no > 0 && no < l.length) window.scrollTo({ top: l[no], behavior: "instant" });
      }, 120);
    };
    let tekerlekBagli = false;
    const tekerlekGuncelle = () => {
      const aktif = uygun.matches && !azHareket.matches;
      if (aktif && !tekerlekBagli) {
        window.addEventListener("wheel", tekerlek, { passive: false });
        tekerlekBagli = true;
      } else if (!aktif && tekerlekBagli) {
        window.removeEventListener("wheel", tekerlek);
        tekerlekBagli = false;
      }
    };
    tekerlekGuncelle();
    uygun.addEventListener("change", tekerlekGuncelle);
    azHareket.addEventListener("change", tekerlekGuncelle);
    window.addEventListener("load", duraklariHesapla);
    if (kap) {
      const ro = new ResizeObserver(() => {
        onbellekDuraklar = null;
      });
      ro.observe(kap);
    }
    window.addEventListener("keydown", tus);
    window.addEventListener("scroll", kaydi, { passive: true });
    window.addEventListener("resize", boyut);
  }
  // ---------------------------------------------------------------- Yerleştirme
  const ses = (klasor, adlar) => Object.fromEntries(adlar.map((a) => [a, KOK + "assets/ses/" + klasor + "/" + a + ".mp3"]));
  const kutu = (ad) => document.querySelector('[data-sahne="' + ad + '"]');
  yerlestir(
    oge(CaravaniaFragman, {
      video: KOK + "assets/video/caravania-fragman.mp4",
      kapak: KOK + "assets/img/caravania/fragman-kapak.jpg",
    }),
    kutu("fragman"),
  );
  yerlestir(oge(CaravaniaYolculuk, null), kutu("yolculuk"));
  yerlestir(oge(CaravaniaTicaret, { ...ses("tuccar", ["ortam", "muzik", "secim", "pano", "gorev", "adim"]) }), kutu("ticaret"));
  yerlestir(
    oge(CaravaniaKamp, { ...ses("kamp", ["ortam", "bocek", "muzik", "su", "at", "at2", "vurus", "vurus2", "hirilti"]) }),
    kutu("kamp"),
  );
  yerlestir(oge(CaravaniaParcalar, null), kutu("parcalar"));
  sahneKaydirma(document.getElementById("caravania-sayfa"));
})();
