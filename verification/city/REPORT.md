# Şehir animasyonları — 13 Aralık 2026

- Tek sabit animasyon katmanı açılıştan finale ve içerik sayfalarına kadar devam eder. Şehir ve onaylı 360° gösterimi kaydırma konumuna göre yumuşakça karışır; kamera bölüm değişiminde sıfırlanmaz.
- Onaylı src/worlds.js ve hba-courier.glb SHA-256 değerleri değişmedi.
- Kartlar, başlıklar, navigasyon ve footer animasyonun üzerinde okunabilir saydam katmanlar kullanır. İçerik Not a Studio odağında kaldı.
- Araç dönüşümleri temiz nesnelere işlendi; gövde içinde kalan tekerlekler dışarı alındı. Üç araç yola 0.02 yüksekliğinde oturtuldu. Gerçek HBA kaynaklarından web uyarlamasıdır; birebir oyun haritası değildir.
- 6 kaynak/model testi ve üretim derlemesi geçti. Yeni şehir/geçiş testleri Chrome, WebKit iPhone 13 boyutu ve Instagram user-agent kullanan mobil Chromium üzerinde kontrol edildi.
- Geniş tarayıcı koşusu: 34/36 geçti. İki WebKit hatasından model görüntüleyici zaman aşımı tek işçiyle tekrarında geçti. Hızlı sayfa değişiminde tamamlanmamış resim yüklemelerinin access-control hatası devam ediyor; çözülmüş sayılmıyor. Sayfa gezinmesi tamamlanıyor ancak bu otomatik test başarısız.
- Hareket azaltma, başarısız model yükleme ve mağaza gezinmesi kontrolleri geçti. Fiziksel iPhone Safari/Instagram, FPS, pil ve ısı testi yapılmadı.
- GitHub Pages statik altyapısı korundu. Supabase bağlantısı yok. Canlıya push/deploy yapılmadı.

Kanıtlar: observations.json, preserved-baseline.json, intro.png, ride.png, outro.png, raw-car.png ve test-results/browser.json.
