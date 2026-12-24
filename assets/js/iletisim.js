/* "Bana ulaş" sayfası: arkada katmanlı Asheswatch sahnesi ve mail formu. */

(function () {
  "use strict";

  /* ---------- Sahne: fare ve kaydırmayla katman katman kayar, alt bilginin arkasına kadar uzanır ---------- */

  // Gökyüzü, kale ve sis tek parça gibi birlikte kayar (ayrı kayarlarsa arkadaki silik kale izi ve kenar ışıkları açığa çıkar).
  // Yalnızca en öndeki yol ve atlı daha fazla kayar.
  const KATMANLAR = [
    { fare: 12, kaydir: 8 },
    { fare: 12, kaydir: 8 },
    { fare: 12, kaydir: 8 },
    { fare: 40, kaydir: -26 },
  ];
  const sahne = document.querySelector(".sahne");
  const altBilgi = document.querySelector(".alt-bilgi");
  new ResizeObserver(() => (sahne.style.bottom = -altBilgi.offsetHeight + "px")).observe(altBilgi);

  if (!window.FTB.azHareket) {
    const resimler = [...sahne.querySelectorAll("img")];
    const bos = resimler.map((n) => n.classList.contains("sahne__bos"));
    const dikTelefon = matchMedia("(max-width: 809px) and (max-aspect-ratio: 5/7)");
    let w = innerWidth || 1,
      h = innerHeight || 1,
      hx = 0,
      hy = 0,
      x = 0,
      y = 0,
      rafId = 0;

    const don = () => {
      rafId = 0;
      if (document.hidden) return;
      const dx = hx - x;
      const dy = hy - y;
      const durdu = Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005;
      if (durdu) {
        x = hx;
        y = hy;
      } else {
        x += dx * 0.07;
        y += dy * 0.07;
      }
      const p = Math.max(-1, Math.min(1, scrollY / h));
      const gizli = dikTelefon.matches;
      for (let i = 0; i < resimler.length; i++) {
        if (bos[i] && gizli) continue;
        const l = KATMANLAR[i];
        const yer = `translate3d(${(-x * l.fare).toFixed(2)}px, ${(-y * l.fare * 0.5 - p * l.kaydir).toFixed(2)}px, 0) scale(1.1)`;
        if (yer !== l.yer) resimler[i].style.transform = l.yer = yer;
      }
      if (!durdu) rafId = requestAnimationFrame(don);
    };

    const uyandir = () => {
      if (!rafId && !document.hidden) rafId = requestAnimationFrame(don);
    };

    addEventListener(
      "mousemove",
      (e) => {
        hx = e.clientX / w - 0.5;
        hy = e.clientY / h - 0.5;
        uyandir();
      },
      { passive: true }
    );
    addEventListener("scroll", uyandir, { passive: true });
    addEventListener(
      "resize",
      () => {
        w = innerWidth || 1;
        h = innerHeight || 1;
        uyandir();
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else uyandir();
    });
    uyandir();
  }

  /* ---------- Mail formu: ziyaretçinin posta uygulamasını hazır yazıyla açar ---------- */

  const T = {
    tr: {
      eposta: "E-posta adresin",
      mesaj: "Mesajın",
      gonder: "Gönder",
      konu: "Portfolyo sitesinden mesaj",
      don: "Bana şuradan dönebilirsin",
      hata: "Geçerli bir e-posta yaz",
      bos: "Bir mesaj yaz",
      ac: "Posta uygulaman açılıyor…",
    },
    en: {
      eposta: "Your email",
      mesaj: "Your message",
      gonder: "Send",
      konu: "Message from your portfolio",
      don: "You can reply to me at",
      hata: "Enter a valid email",
      bos: "Write a message",
      ac: "Opening your mail app…",
    },
  };
  const form = document.querySelector(".mail");
  const { eposta, mesaj } = form.elements;
  const dugme = form.querySelector("button");
  const durum = form.querySelector("[role=status]");
  let t = T.tr;

  const dileGore = () => {
    t = T[window.ftbDil.aktif()];
    for (const alan of [eposta, mesaj]) {
      alan.placeholder = t[alan.name];
      alan.setAttribute("aria-label", t[alan.name]);
    }
    dugme.textContent = t.gonder + " →";
    durum.textContent = "";
  };
  window.ftbDil.dinle(dileGore);
  dileGore();

  form.addEventListener("input", () => (durum.textContent = ""));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const adres = eposta.value.trim();
    const yazi = mesaj.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(adres)) return (durum.textContent = t.hata);
    if (!yazi) return (durum.textContent = t.bos);
    durum.textContent = t.ac;
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(t.konu)}&body=${encodeURIComponent(`${yazi}\n\n${t.don}: ${adres}`)}`;
  });
})();
