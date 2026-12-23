// Eser sayfalarındaki renk paletinin maskelerini hazırlar: hangi alan kahverengi, yeşil ya da mavi gruba girer?
// Yeni bir eser ekleyince ya da görseli değişince çalıştır (Playwright gerekir):  node araclar/renk-maskeleri.mjs
// Çıktı: assets/img/eserler/<eser>/renk-*.webp ve araclar/renkler.json
//
// Eserin 4 katmanı varsa maskeler katmanlardan çıkar (kenarlar tam oturur), yoksa renk tonundan hesaplanır.
// Klasörde elle çizilmiş maske-kahverengi / maske-yesil / maske-mavi .png varsa o grup için o kullanılır (beyaz = seçili).

import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const ARAC = dirname(fileURLToPath(import.meta.url));
const ESERLER = join(ARAC, "..", "assets", "img", "eserler");

const veriAdresi = (dosya) => {
  const tur = dosya.endsWith("png") ? "png" : dosya.endsWith("webp") ? "webp" : "jpeg";
  return existsSync(dosya) ? `data:image/${tur};base64,${readFileSync(dosya).toString("base64")}` : null;
};

// Tarayıcıda çalışır
async function hesapla({ kapak, katmanlar, elMaskeleri }) {
  const GRUPLAR = ["Kahverengi", "Yeşil", "Mavi"];
  const VARSAYILAN = { Kahverengi: [120, 82, 50], Yeşil: [88, 120, 64], Mavi: [92, 124, 150] };
  const yukle = async (src) => {
    const i = new Image();
    i.src = src;
    await i.decode();
    return i;
  };
  const hsv = (r, g, b) => {
    const mx = Math.max(r, g, b),
      d = mx - Math.min(r, g, b);
    let h = 0;
    if (d) {
      h = 60 * (mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
      if (h < 0) h += 360;
    }
    return { h, s: mx ? d / mx : 0, v: mx / 255 };
  };
  const rampa = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const aralik = (h, a, b, y = 14) => Math.min(rampa(h, a - y, a), 1 - rampa(h, b, b + y));
  const uyum = (ad, r, g, b) => {
    const { h, s, v } = hsv(r, g, b);
    const yesil = aralik(h, 68, 165) * rampa(s, 0.12, 0.26) * rampa(v, 0.12, 0.24);
    if (ad === "Yeşil") return yesil;
    // Mavi: sisli arka plan, gökyüzü, su
    if (ad === "Mavi") return aralik(h, 150, 260, 20) * rampa(s, 0.04, 0.14) * rampa(v, 0.2, 0.3) * (1 - yesil);
    // Kahverengi: turuncu ve kahve tonlar + koyu gövdeler
    const kahve = Math.max(aralik(h, 8, 50), aralik(h, 345, 372)) * rampa(s, 0.14, 0.3) * (1 - rampa(v, 0.82, 0.95)) * rampa(v, 0.06, 0.16);
    return Math.max(kahve, (1 - rampa(v, 0.13, 0.22)) * (1 - yesil));
  };
  // Düğme rengi: görseldeki ton korunur, doygunluk ve parlaklık artırılır
  const canlandir = (c) => {
    const { h, s, v } = hsv(...c);
    const S = Math.min(0.85, Math.max(0.55, s * 1.7)),
      V = Math.min(0.88, Math.max(0.62, v * 1.6));
    const k = (n) => {
      const x = (n + h / 60) % 6;
      return Math.round(255 * (V - V * S * Math.max(0, Math.min(x, 4 - x, 1))));
    };
    return "#" + [k(5), k(3), k(1)].map((x) => x.toString(16).padStart(2, "0")).join("");
  };

  const ana = await yukle(kapak);
  const W = 960,
    H = Math.round((ana.naturalHeight / ana.naturalWidth) * W),
    N = W * H;
  const tuval = document.createElement("canvas");
  tuval.width = W;
  tuval.height = H;
  const cx = tuval.getContext("2d", { willReadFrequently: true });
  const oku = async (src) => {
    cx.clearRect(0, 0, W, H);
    cx.drawImage(await yukle(src), 0, 0, W, H);
    return cx.getImageData(0, 0, W, H).data;
  };
  const d = await oku(kapak);
  const m = Object.fromEntries(GRUPLAR.map((g) => [g, new Float32Array(N)]));
  if (katmanlar.length === 4) {
    const alfa = [];
    for (const k of katmanlar) alfa.push(await oku(k));
    for (let p = 0, q = 0; p < N; p++, q += 4) {
      const [a0, a1, a2, a3] = alfa.map((x) => x[q + 3] / 255);
      const kb = uyum("Kahverengi", d[q], d[q + 1], d[q + 2]); // ön plandaki koyu gövdeler ve kahve tonlar
      m["Kahverengi"][p] = Math.min(1, a2 * (1 - a3) + a3 * kb);
      m["Yeşil"][p] = Math.min(1, a1 * (1 - a2) * (1 - a3) + a3 * (1 - kb));
      m["Mavi"][p] = a0 * (1 - a1) * (1 - a2) * (1 - a3);
    }
  } else for (let p = 0, q = 0; p < N; p++, q += 4) for (const g of GRUPLAR) m[g][p] = uyum(g, d[q], d[q + 1], d[q + 2]);
  for (const g of GRUPLAR) {
    if (!elMaskeleri[g]) continue;
    const e = await oku(elMaskeleri[g]);
    for (let p = 0, q = 0; p < N; p++, q += 4) m[g][p] = (e[q] / 255) * (e[q + 3] / 255);
  }
  return GRUPLAR.map((ad) => {
    const t = [0, 0, 0];
    let n = 0;
    for (let p = 0, q = 0; p < N; p += 3, q += 12) {
      if (m[ad][p] < 0.6) continue;
      const h = hsv(d[q], d[q + 1], d[q + 2]);
      if (ad === "Kahverengi" && (h.s < 0.25 || h.v < 0.2)) continue;
      for (let i = 0; i < 3; i++) t[i] += d[q + i];
      n++;
    }
    const c = cx.createImageData(W, H);
    for (let p = 0, q = 0; p < N; p++, q += 4) {
      c.data[q] = c.data[q + 1] = c.data[q + 2] = 255;
      c.data[q + 3] = Math.round(Math.min(1, m[ad][p] * 1.15) * 255);
    }
    cx.putImageData(c, 0, 0);
    return { ad, renk: canlandir(n > 50 ? t.map((x) => x / n) : VARSAYILAN[ad]), veri: tuval.toDataURL("image/webp", 0.8).split(",")[1] };
  });
}

const DOSYA = { Kahverengi: "kahverengi", Yeşil: "yesil", Mavi: "mavi" };
const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage();
const renkler = {};
for (const eser of readdirSync(ESERLER)) {
  const d = (ad) => veriAdresi(join(ESERLER, eser, ad));
  const sonuc = await sayfa.evaluate(hesapla, {
    kapak: d("kapak.jpg"),
    katmanlar: [d("katman-1.jpg"), d("katman-2.webp"), d("katman-3.webp"), d("katman-4.webp")].filter(Boolean),
    elMaskeleri: Object.fromEntries(Object.entries(DOSYA).map(([g, ad]) => [g, d(`maske-${ad}.png`)])),
  });
  renkler[eser] = sonuc.map(({ ad, renk, veri }) => {
    writeFileSync(join(ESERLER, eser, `renk-${DOSYA[ad]}.webp`), Buffer.from(veri, "base64"));
    return { ad, renk, maske: `assets/img/eserler/${eser}/renk-${DOSYA[ad]}.webp` };
  });
  console.log(eser, sonuc.map((s) => s.renk).join(" "));
}
writeFileSync(join(ARAC, "renkler.json"), JSON.stringify(renkler, null, 2) + "\n");
await tarayici.close();
