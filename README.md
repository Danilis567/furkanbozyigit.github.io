# Furkan Taha Bozyiğit · Portfolio

2D oyun sanatı ve konsept art portfolyosu. Framer'da tasarlanan sitenin elle kodlanmış hâli (HTML, CSS ve JavaScript; hiçbir kütüphane ya da derleme adımı yok).

## Sürümler

| Sürüm | Tarih | Ne var |
| --- | --- | --- |
| v1 | 6 Aralık 2026 | Açılış perdesi (Welcome), fare ile hareket eden katmanlı kapak, kafasını oynatan geyikler, ışık topları, oyunlar kartı, galeri ve 10 eser sayfası, Mikatia, Caravania, Hakkımda, orman sahneli alt bilgi |
| v2 | 23 Aralık 2026 | Yeni kapak (Portfolyo / Portfolio), galeri ve 9 eser sayfası (katmanlar, renk paleti, önce/sonra sürgüsü, Ragamaya ekranı), eskizler, Caravania (fragman, kervan, tüccar odası, gece kampı, parçalar), Bana ulaş, TR/EN, sesler. Mikatia sayfası şimdilik boş |

Her onaylanan sürüm aynı adlı bir dalda (`v1`, `v2` …) olduğu gibi saklanır; `main` her zaman en son sürümdür.

## Bilgisayarda açmak

Klasördeki `index.html` dosyasına çift tıklaman yeterli. İnternet bağlantısı gerekmez: yazı tipleri, görseller, sesler ve fragman klasörün içinde.

## Klasörler

```
index.html                 Ana sayfa (kapak + Ben Furkan)
konsept-art/               Galeri, eskizler ve 9 eserin kendi sayfası
caravania/                 Caravania
hakkimda/                  Bana ulaş (adres eski adıyla kaldı)
mikatia/                   Boş sayfa, sonra eklenecek
assets/css/site.css        Renkler, yazı stilleri, bütün sayfaların düzeni
assets/js/site.js          Ortak hareketler (açılış, geçişler, parallax, yazılar, ses, imleç)
assets/js/dil.js           TR/EN sözlüğü
assets/js/galeri.js        Eskiz penceresi
assets/js/eser.js          Katmanlar, renk paleti, önce/sonra sürgüsü
assets/js/ragamaya.js      Ragamaya karakter ekranı
assets/js/caravania.js     Caravania sahneleri
assets/js/iletisim.js      Bana ulaş sahnesi ve mail formu
assets/js/arayuz.js        ragamaya.js ve caravania.js'in kullandığı küçük yardımcı
assets/img/  assets/font/  Görseller ve yazı tipleri
assets/ses/  assets/video/ Sesler ve Caravania fragmanı
araclar/                   Sayfaları ve renk maskelerini üreten betikler
```

`assets/ses/` içindeki `.mp3.js` dosyaları seslerin kopyasıdır; site çift tıklamayla açıldığında sesler bunlardan okunur. Silme.

## Metin değiştirmek ya da eser eklemek

Türkçe metinler ve eser listesi `araclar/sayfalari-olustur.mjs`, İngilizce karşılıklar `assets/js/dil.js` dosyasında. HTML dosyalarını elle değiştirme, betik üzerlerine yazar:

```
node araclar/sayfalari-olustur.mjs
```

Renk paletindeki maskeler önceden hesaplanır. Katmanlı bir eser eklenince ya da kapağı değişince `araclar/renkler.json` güncellenip `node araclar/renk-maskeleri.mjs` çalıştırılır (Playwright ister).

## Yayına almak (GitHub Pages)

Depo **Settings → Pages → Branch: main / (root)** ile yayına alınabilir. Gizli (private) bir depoda Pages için GitHub Pro gerekir; öğrenciler GitHub Student Developer Pack ile ücretsiz alabiliyor. Bütün bağlantılar göreli olduğu için site `kullanici.github.io/depo-adi/` altında da çalışır.

## Bekleyenler

- Mikatia sayfası
- Telefon düzeni (öncelik masaüstündeydi)
- Yayına almadan önce ElevenLabs ile üretilen seslerin lisans ve atıf koşullarına bakılması
