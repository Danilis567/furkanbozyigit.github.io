# Furkan Taha Bozyiğit · Portfolio

2D oyun sanatı ve konsept art portfolyosu. Framer'da tasarlanan sitenin elle kodlanmış hâli (HTML, CSS ve JavaScript; hiçbir kütüphane ya da derleme adımı yok).

## Sürümler

| Sürüm | Tarih | Ne var |
| --- | --- | --- |
| v1 | 6 Aralık 2026 | Açılış perdesi (Welcome), fare ile hareket eden katmanlı kapak, kafasını oynatan geyikler, ışık topları, oyunlar kartı, galeri ve 10 eser sayfası, Mikatia, Caravania, Hakkımda, orman sahneli alt bilgi |

Her onaylanan sürüm aynı adlı bir dalda (`v1`, `v2` …) olduğu gibi saklanır; `main` her zaman en son sürümdür.

## Klasörler

```
index.html                 Ana sayfa (kapak + Ben Furkan + oyunlar kartı)
konsept-art/               Galeri ve her eserin kendi sayfası
mikatia/  caravania/  hakkimda/
assets/css/site.css        Renkler, yazı stilleri, bütün sayfaların düzeni
assets/js/site.js          Bütün hareketler (açılış, menü, geçişler, parallax, ses …)
assets/img/kapak/          Kapak katmanları (arka, kıyı, ön plan, geyik parçaları, çizgi devamı)
assets/img/caravania/      Caravania görselleri (şimdilik vize PDF'inden kesildi)
araclar/sayfalari-olustur.mjs   Bütün HTML sayfalarını üreten betik
```

## Metin değiştirmek

Bütün metinler ve eser listesi `araclar/sayfalari-olustur.mjs` dosyasında. Değiştirdikten sonra sayfaları yeniden üret:

```
node araclar/sayfalari-olustur.mjs
```

## Bilgisayarda açmak

Klasörde bir yerel sunucu çalıştır, sonra tarayıcıda `http://localhost:8000` adresini aç:

```
python3 -m http.server 8000
```

(`index.html` dosyasına çift tıklamak da çalışır ama sayfalar arası bağlantılar klasör açar; sunucu ile açmak daha doğru.)

## Yayına almak (GitHub Pages)

Depo **Settings → Pages → Branch: main / (root)** ile yayına alınabilir. Gizli (private) bir depoda Pages için GitHub Pro gerekir; öğrenciler GitHub Student Developer Pack ile ücretsiz alabiliyor. Bütün bağlantılar göreli olduğu için site `kullanici.github.io/depo-adi/` altında da çalışır.

## Bekleyen içerikler

- Galeri ve eser sayfalarının görselleri
- Mikatia görselleri
- Ana sayfadaki çizim/fotoğraf alanı ve Hakkımda portresi
- Orman sesi için ses dosyası (şimdilik tarayıcıda üretilen dere ve rüzgâr sesi çalıyor)
- İngilizce sayfalar (TR / EN düğmesi şimdilik sadece yazı)
