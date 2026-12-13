# Odak Bahçem

Odak Bahçem, odaklanma seanslarını küçük bir bahçeyi büyütme fikriyle birleştiren bir web uygulamasıdır. Kullanıcı bir seans süresi seçer, sayacı başlatır ve günlük görevlerini takip eder. Tamamlanan seanslar sanal bahçeyi büyütür. Görev ve seans verileri tarayıcıda LocalStorage ile saklanır.

## Özellikler

- 25, 40 veya 50 dakikalık odak süresi seçme
- Sayacı başlatma, duraklatma ve sıfırlama
- Seans tamamlama ve günlük odak hedefini izleme
- Günlük görev ekleme, tamamlama ve silme
- Odak geçmişini ve son yedi günün grafiğini görme
- Seanslar tamamlandıkça bahçenin büyümesini izleme
- Verileri LocalStorage’da saklama
- Telefon ve bilgisayara uyumlu arayüz

## Kullanılan teknolojiler

- React
- Vite
- JavaScript
- Saf CSS
- LocalStorage

## Kurulum ve çalıştırma

1. Bu klasörü VS Code’da aç.
2. VS Code’da **Terminal → New Terminal** seç.
3. Paketleri kur:

   ```bash
   npm install
   ```

4. Geliştirme sunucusunu başlat:

   ```bash
   npm run dev
   ```

5. Terminalde yazan `http://localhost:5173` benzeri adresi tarayıcıda aç.

Windows PowerShell `npm.ps1` komutunu engellerse `npm` yerine `npm.cmd` yazabilirsin (ör. `npm.cmd run dev`).

Üretim derlemesi için `npm run build` komutunu çalıştır. Yayına hazır dosyalar `dist` klasöründe oluşturulur.

## Ekran görüntüsü

![Odak Bahçem uygulamasının ana ekranı](<screenshots/odak bahçem.jpg>)

## Yapay zekâ kullanımı

Yapay zekâ proje ekran/veri planını belirlemede, React bileşenleri ile CSS için ilk taslağı oluşturmada, hataları açıklayıp çözüm önerileri sunmada ve bu dokümantasyonu hazırlamada kullanılmıştır.