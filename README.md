# İsim Şehir Artist

Tarayıcıda, telefonlar arasında oynanan isim şehir oyunu. Uygulama ya da üyelik gerekmez.

Oyna: https://enesis123.github.io/isim-sehir/

## Nasıl oynanır

1. Hakem **Oda kur, hakem ol** düğmesine basar ve davet linkini paylaşır.
2. Gelenler adını yazıp oyuncu olarak katılır (en fazla 12 kişi).
3. Hakem harfi seçer ya da rastgele başlatır. Her "Bitti!" diyen süreyi 10 saniye azaltır (en az 5 saniye kalır). 3 kişi bitirince son 5 saniye sayılır.
4. Hakem cevaplara dokunarak onaylar ya da iptal eder, sonra puanları açıklar.

Hakem de oynar. Sadece yönetmek isterse oda ekranında **Ben oynamayayım, sadece hakem olayım** düğmesine basar.

Hakemin sayfası oyun boyunca açık kalmalı, çünkü odayı o telefon tutar. Sayfa yenilenirse oda ve puanlar geri gelir.

Odasız da oynanır: bilgisayara karşı ya da tek telefonda sırayla.

## Admin paneli

Kategori ekle, sil, sırala. Liste hakemin cihazında saklanır ve odadaki herkese uygulanır. Eklenen kategoriler bilgisayara karşı oyunda çıkmaz.

## Puanlama

| Durum | Puan |
|---|---|
| Kategoride tek cevap veren | 20 |
| Farklı cevap | 10 |
| Aynı cevap | 5 |
| Boş, yanlış harf ya da hakem iptali | 0 |

## Teknik

`index.html` oyunun tamamı. Bağlantı [PeerJS](https://peerjs.com) (MIT, `peerjs.min.js`) ile WebRTC üzerinden kurulur; eşleşme için PeerJS'in ücretsiz genel sunucusu kullanılır.

## Mahallede Vampir Var

Aynı repoda ikinci oyun (`vampir/`): 3-8 kişilik, evli ve animasyonlu gizli rol oyunu. Boş evlere bilgisayar komşular yerleşir. Karakter ve ev çizimleri bu oyuna özeldir.

Oyna: https://enesis123.github.io/isim-sehir/vampir/

## Milyonluk Sahne

Üçüncü oyun (`yarisma/`): en fazla 4 kişilik, şıklı bilgi yarışması. 12 soru, 3 joker, kendi sorularını ekleme.

Oyna: https://enesis123.github.io/isim-sehir/yarisma/

## 101 Okey

Dördüncü oyun (`okey/`): 4 kişilik 101 Okey. Boş yerlere bilgisayar oturur. Eşli, katlamalı, cezalı ve yardımsız masa seçenekleri, sohbet, ses ve istatistik var.

Oyna: https://enesis123.github.io/isim-sehir/okey/
