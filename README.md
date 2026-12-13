<img width="1891" height="907" alt="image" src="https://github.com/user-attachments/assets/6f148f12-6ae7-4904-a727-3ffe959bd5dd" /># Cinemelia | Beyond the Screen

**Yapay zekâ destekli film keşif platformu**

Cinemelia, sinema tutkunlarının yeni filmler keşfedebildiği, film detaylarını inceleyebildiği, favori listeleri oluşturabildiği ve Melia AI ile kişiselleştirilmiş film önerileri alabildiği bir web uygulamasıdır.

**Geliştirici:** Eren Soyer — Ermelia

**Canlı Demo:** [Cinemelia]([CANLI_SITE_ADRESI](https://cinemelia-2azmkuoua-ermelia.vercel.app/))

---

## Projenin Amacı

Bu projede modern web geliştirme teknolojilerini, API entegrasyonlarını ve üretken yapay zekâyı bir araya getirerek kullanışlı ve modern bir film keşif platformu geliştirmeyi amaçladım.

Geliştirme sürecinde kullanıcı deneyimi, görsel tasarım, mobil uyumluluk, performans, erişilebilirlik ve API güvenliği gibi konulara önem verdim.

## Proje Özellikleri

- Otomatik geçişli sinematik film vitrini
- Fare ve parmak hareketleriyle film geçişi
- Haftanın trend filmleri
- Vizyondaki filmler
- Yakında vizyona girecek filmler
- Popüler ve yüksek puanlı filmler
- Kategorilere göre film keşfetme
- Anlık film arama sistemi
- Sayfalama ve daha fazla film yükleme
- Film detayları ve yönetmen bilgileri
- Oyuncu kadrosu
- YouTube üzerinden fragman izleme
- Sinema bileti arama bağlantıları
- Türkiye'deki dijital yayın platformları
- Benzer film önerileri
- LocalStorage tabanlı favori sistemi
- Melia AI sinema asistanı
- Mobil ve tablet uyumluluğu

---

## Melia AI

Melia AI, Google Gemini API kullanılarak geliştirilen yapay zekâ destekli bir sinema asistanıdır.

Kullanıcılara aşağıdaki konularda yardımcı olur:

- Kişiselleştirilmiş film önerileri
- Ruh haline göre film önerileri
- Benzer film tavsiyeleri
- Film, oyuncu ve yönetmen bilgileri
- Film serilerinin izleme sırası
- Spoiler içermeyen film açıklamaları

Özel bir sistem promptu (System Instruction) kullanılarak asistanın kişiliği, cevap uzunluğu, konuşma biçimi ve film öneri sistemi özelleştirilmiştir.

Sohbet geçmişi kullanılarak konuşmanın devamlılığı sağlanır. Önerilen film isimleri sohbet ekranında özel bir renkle vurgulanır.

Melia AI, güncel vizyon ve yayın platformu bilgilerine doğrudan erişmez.

---

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
| --- | --- |
| React | Bileşen tabanlı kullanıcı arayüzü |
| JavaScript (ES6+) | Uygulama ve sunucu mantığı |
| Vite | Geliştirme ve derleme ortamı |
| CSS3 | Arayüz tasarımı ve animasyonlar |
| Flexbox & Grid | Sayfa yerleşimi |
| Lucide React | İkon sistemi |
| Inter | Yazı tipi |
| TMDB API | Film ve oyuncu verileri |
| Google Gemini API | Yapay zekâ asistanı |
| Node.js | Sunucu tarafı işlemleri |
| LocalStorage | Favorilerin saklanması |
| Vercel Functions | Serverless backend |
| GitHub | Kaynak kod paylaşımı |
| Vercel | Web sitesinin yayınlanması |

---

## Performans ve Teknik Optimizasyonlar

Cinemelia'nın geliştirme sürecinde gereksiz API isteklerini, veri tüketimini ve tekrar eden render işlemlerini azaltmaya yönelik çeşitli optimizasyonlar uygulanmıştır.

| Optimizasyon | Açıklama |
| --- | --- |
| Responsive Design | Telefon, tablet ve masaüstü uyumluluğu |
| React.memo | Gereksiz bileşen render işlemlerinin azaltılması |
| useCallback | Fonksiyon referanslarının korunması |
| Lazy Loading | Görsellerin ihtiyaç duyulduğunda yüklenmesi |
| Asynchronous Image Decoding | Görsellerin asenkron çözümlenmesi |
| Responsive Images | srcSet ve sizes ile uygun afiş çözünürlüğünün seçilmesi |
| Adaptive Image Resolution | Ekran çözünürlüğüne göre arka plan görseli seçimi |
| Debounce | Arama isteklerinin 400 ms gecikmeyle gönderilmesi |
| AbortController | Gereksiz arama isteklerinin iptal edilmesi |
| Conditional API Fetching | API verilerinin ihtiyaç duyulduğunda yüklenmesi |
| API Caching | API verilerinin geçici olarak saklanması |
| Cache Expiration (TTL) | Önbellek verilerinin geçerlilik süresinin yönetilmesi |
| Cache Size Management | Önbelleğin 150 kayıt ile sınırlandırılması |
| Request Deduplication | İptal sinyali olmayan eşdeğer API isteklerinin birleştirilmesi |
| Web Accessibility (ARIA) | Ekran okuyucu ve klavye erişilebilirliğinin desteklenmesi |

### API Önbellekleme Süreleri

| Veri Türü | Önbellek Süresi |
| --- | --- |
| Film aramaları | 1 dakika |
| Film listeleri | 5 dakika |
| Film detayları | 10 dakika |
| Arka plan görsel bilgileri | 30 dakika |

Önbellekleme sistemi sayesinde daha önce alınan veriler belirli bir süre boyunca tekrar kullanılabilir.

Bellek içi önbellek sayfa tamamen yenilendiğinde sıfırlanır. Bu optimizasyonlar performansı iyileştirmek amacıyla uygulanmıştır. Nicel performans artışı henüz ölçülmemiştir.

---

## Yazılım Mimarisi

Projede frontend ve backend sorumlulukları birbirinden ayrılmıştır.

- Component Based Architecture
- Service Layer
- Separation of Concerns
- Serverless Backend Architecture
- Server-side API Proxy
- Environment Variables
- API Request Validation
- Server-side Caching
- Request Timeout Management
- Error Handling

Yerel geliştirme ortamında Vite Proxy ve middleware, canlı ortamda ise Vercel Serverless Functions kullanılmaktadır.

Gemini API bağlantısı için ortak sunucu kodu kullanılarak yerel ve canlı ortamdaki kod tekrarları azaltılmıştır.

### Sistem Mimarisi

```text
Kullanıcı
    |
React Kullanıcı Arayüzü
    |
API Servis Katmanı
    |
Sunucu Tarafı API Fonksiyonları
    |
    +---- TMDB API
    |
    +---- Google Gemini API
```

---

## API Güvenliği

API anahtarları doğrudan frontend kodlarında kullanılmamakta, sunucu tarafındaki ortam değişkenlerinde saklanmaktadır.

Uygulanan güvenlik yöntemleri:

- Environment Variables kullanımı
- Gizli dosyaların .gitignore ile korunması
- Sunucu tarafında API yetkilendirmesi
- HTTP istek yöntemlerinin kontrol edilmesi
- API adreslerinin ve parametrelerinin doğrulanması
- Mesaj uzunluğu kontrolü
- API isteklerinde zaman aşımı kontrolü
- Hata yönetimi

---

## Proje Dosya Yapısı

```text
Cinemelia/
├── api/
│   ├── tmdb.js
│   └── melia.js
├── public/
├── screenshots/
├── server/
│   └── melia.js
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── services/
│   │   └── tmdb.js
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── vite.config.js
└── README.md
```

---

## Kurulum ve Çalıştırma

Projeyi yerel ortamda çalıştırmak için Node.js ve npm kurulu olmalıdır.

### 1. Projeyi klonlayın

```bash
git clone https://github.com/MrSoulll/Cinemelia.git
cd Cinemelia
```

### 2. Bağımlılıkları yükleyin

```bash
npm install
```

### 3. API anahtarlarını yapılandırın

Projenin ana dizininde `.env.local` dosyası oluşturun.

```env
TMDB_ACCESS_TOKEN=YOUR_TMDB_ACCESS_TOKEN
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

TMDB için API Read Access Token, Gemini için Google Gemini API anahtarı kullanılmalıdır.

Gerçek API anahtarları herkese açık şekilde paylaşılmamalıdır.

### 4. Geliştirme sunucusunu başlatın

```bash
npm run dev
```

Tarayıcınız üzerinden aşağıdaki adrese gidin:

http://localhost:5173

### 5. Üretim derlemesi oluşturun

```bash
npm run build
```

Derleme sonucunda yayınlanabilir dosyalar `dist` klasöründe oluşturulur.

API bağlantılarının canlı ortamda çalışması için Vercel fonksiyonlarının ve ortam değişkenlerinin de yapılandırılması gerekmektedir.

---

## Geliştirme Sürecinde Yapay Zekâ Kullanımı

Cinemelia projesinin geliştirme sürecinde ChatGPT'den yazılım geliştirme asistanı olarak yararlandım.

Yapay zekâyı aşağıdaki alanlarda kullandım:

- Proje planlaması
- Yazılım mimarisinin oluşturulması
- React bileşenlerinin geliştirilmesi
- API entegrasyonları
- Hata tespiti ve hata giderme
- Responsive tasarım
- Performans optimizasyonları
- API önbellekleme sistemi
- Sistem promptu geliştirme
- Logo ve ikon tasarımı
- API güvenliği
- Yayınlama işlemleri
- Proje dokümantasyonu

Geliştirme sürecinde tasarım kararlarını belirledim, önerilen kodları projeye uyguladım, kodların çalışma mantığını inceledim ve uygulamanın çeşitli özelliklerini test ettim.

Ayrıca üretken yapay zekâ, Google Gemini API aracılığıyla Melia AI adı altında doğrudan web sitesine entegre edilmiştir.

---

## Veri Kaynakları

- [TMDB](https://www.themoviedb.org/)
- [Google Gemini API](https://ai.google.dev/)
- [JustWatch](https://www.justwatch.com/)
- [YouTube](https://www.youtube.com/)

This product uses the TMDB API but is not endorsed or certified by TMDB.

Yayın platformu verileri TMDB üzerinden JustWatch tarafından sağlanmaktadır.

---

## Proje Hakkında

Cinemelia, eğitim ve portföy amacıyla geliştirilmiş ticari olmayan bir yazılım projesidir.

Platform film keşfetme, film bilgilerine ulaşma ve yapay zekâ destekli öneriler alma amacı taşımaktadır. Film yayınlama veya barındırma hizmeti sunmamaktadır.

Film görsellerinin ve içeriklerinin hakları ilgili hak sahiplerine aittir.

---

**Cinemelia — Beyond the Screen**

Developed by **Ermelia** | 2026

---

## Proje Ekran Görüntüleri

### Ana Sayfa

![Ana Sayfa](screenshots/homepage.png)

### Yakında Vizyonda

![Yakında Vizyonda](screenshots/upcoming.png)

### Melia AI

<img src="screenshots/melia-ai.png" width="400">

### Anlık Film Arama Sistemi

<img src="screenshots/search.png" width="400">



