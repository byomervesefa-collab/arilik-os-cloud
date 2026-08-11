# Arılık OS — Bulut Senkronizasyonlu sürüm

Bu sürüm bilgisayar ve telefon arasında aynı verileri paylaşmak için Cloudflare Workers + D1 kullanır.

## Önemli
- `public/index.html` mevcut Arılık OS arayüzünü ve mevcut kayıtları içerir.
- Veriler cihazda da tutulur; internet geçici olarak kesilse bile yerel kayıt çalışır.
- Site açıldığında buluttaki kayıt alınır. Yeni kayıt kaydedildiğinde otomatik olarak buluta gönderilir.
- `/api/state` endpoint'i Cloudflare Access tarafından korunmalıdır. Access politikası yalnızca senin e-posta adresine Allow vermelidir.

## Kurulum (Cloudflare)
1. Bu projeyi GitHub'a yükle.
2. Cloudflare → Workers & Pages → Create application → Workers → Git repository ile bu GitHub deposunu bağla.
3. Worker adı `arilik-os-cloud` olabilir.
4. Cloudflare → D1 → Create database → `arilik-os-db` gibi bir ad ver.
5. Worker → Settings → Bindings → Add → D1 database seç.
6. Variable name olarak tam olarak `DB` yaz ve oluşturduğun D1 veritabanını seç.
7. Yeniden deploy et.
8. Worker'ın `*.workers.dev` adresine Cloudflare Access uygulaması ekle ve yalnızca kendi e-posta adresine Allow ver.

## Test
- Siteyi aç.
- Veri → Bulut senkronizasyonu bölümünde `Kaydedildi — tüm cihazlarla eşitlendi.` mesajını gör.
- Bilgisayarda yeni kayıt oluştur.
- Telefonda siteyi açık/yenile; kayıt otomatik gelmelidir.

## Not
Bu proje doğrudan eski Cloudflare Pages “Drag and Drop” yüklemesi için değildir; çünkü Pages Functions/D1 sunucu tarafı kodu gerektiğinden bu sürüm Workers Static Assets kullanır. Cloudflare'ın güncel dokümanına göre Worker ile statik dosyalar ve D1 aynı uygulamada birlikte çalıştırılabilir.
