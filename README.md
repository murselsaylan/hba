# Not a Studio — cinematic GitHub Pages site

HBA ve HOLO’nun aktif mağaza sayfaları, geliştirme aşamasındaki LIMORA, gerçek oyun görselleri ve kaydırmayla kontrol edilen 3D web sahneleri. Topluluk bağlantısı: Instagram @notastudiotr.

## Çalıştır

```powershell
npm ci
npm run dev
```

Önizleme: http://127.0.0.1:5173/

API anahtarı, giriş sistemi veya uygulama sunucusu gerekmez. Site Supabase’e istek göndermez. HBA ve HOLO’nun oyun backend’i bu sitenin dışında kalır.

## Görsel deneyim

- GSAP / ScrollTrigger: doğal sayfa kaydırması, başlık açılışları, bölüm girişleri ve sahne ilerlemesi.
- Three.js: tek WebGL renderer; HBA, HOLO ve LIMORA sahneleri arasında geçiş.
- HBA: oyunun yedi gerçek mesh parçası ve CockroachBuilder/BikeVisual kaynak koordinatlarıyla hazırlanan web showroom uyarlaması. Tam Unity prefabının birebir dışa aktarımı değildir. GLB: yaklaşık 720 KB. Kaynak kaydı `public/models/manifest.json`; üretim betiği `tools/export_hba.py`.
- HOLO: iki küre ve bağlı hareketini anlatan web kompozisyonu. LIMORA: oda/küp fikrini anlatan geliştirme kompozisyonu. Bu iki sahne oyun içi kayıt olarak sunulmaz; gerçek oyun görselleri oyun kartlarında ve detaylarda bulunur.
- HBA detayında klavyeyle de kullanılabilen 360° model inceleme kontrolü.
- Üç boyutlu kod ayrı, tembel yüklenen bir pakettir. Görünmeyen sahnede ve arka plan sekmesinde render durur. Mobil piksel oranı sınırlıdır.
- Sistem hareket azaltma tercihi varsayılan olarak korunur. Kullanıcı “3D deneyimi aç” veya “Hareketi azalt” ile site tercihini değiştirebilir. Tek yerel depolama bu tercihtir.
- WebGL/model yükleme hatasında gerçek oyun görseli ve normal sayfa akışı kalır. JavaScript kapalıysa mağaza bağlantıları noscript alanında erişilebilir.

## İçerik ve topluluk

HBA, HOLO ve LIMORA aynı veri yapısını kullanır: `src/data.js`. Dört mevcut mağaza bağlantısı, `#hba` ve `test.html` korunur. Geliştirme günlükleri/yol haritası sayfaları doğrulanmış içerik bulunmadığında bunu açıkça söyler ve stüdyonun Instagram’ına yönlendirir. Site içi hesap, yorum, oy, dosya yükleme, yönetici paneli veya oyuncu istatistiği yoktur.

Topluluk paylaşımı, öneri ve hata bildirimleri Instagram üzerinden yapılır. Discord daveti veya YouTube/TikTok profil adresi verilmediğinden tahminî bağlantı eklenmedi.

## Test ve üretim

```powershell
npm test
npx playwright install chromium webkit
npm run test:browser
npm run build
npm run preview -- --port 4173 --base /hba/
```

Build önizlemesi: http://127.0.0.1:4173/hba/

Test raporu `verification/REPORT.md`. Fiziksel iPhone ve gerçek Instagram uygulaması testleri henüz yapılmadı; tarayıcı emülasyonu bunların yerine geçmez.

## GitHub Pages

Üretim adresi: https://murselsaylan.github.io/hba/.

Pages, `gh-pages` dalının kökünden yalnız derlenmiş statik dosyaları yayınlar. Kaynak kod `main` dalındadır. Temiz yayın çıktısı `npm run build -- --outDir dist-publish` ile üretilir; `.nojekyll` eklenerek `gh-pages` dalına aktarılır. Vite göreli asset yolları ve hash rotaları `/hba/` altında çalışır. GitHub Actions workflow'u alternatif olarak depoda kalır; hesap faturalandırma kilidi nedeniyle bu yayında kullanılamadı. Repo variables, API anahtarları veya başka sunucu gerekmez.

## Altyapı

Bu depo statik siteyi yayınlar. Önceki topluluk backend’i kaldırıldı; geçmiş veritabanı migrasyonları ve özel doğrulama kayıtları bu yayın deposuna eklenmez. Oyunların backend altyapısı bu siteden bağımsızdır.
