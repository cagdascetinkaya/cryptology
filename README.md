# 🔐 DİJİTAL ENİGMA - Şifreli Haberleşme Ağı

**İnteraktif Kriptoloji Dersi Uygulaması**

Bu proje, öğrencilere kriptoloji ve şifreleme konularını eğlenceli ve interaktif bir şekilde öğretmek için tasarlanmış gerçek zamanlı bir web uygulamasıdır. Öğrenciler "Ajan" olarak sisteme bağlanır, birbirlerine şifreli mesajlar gönderir ve "Kod Kırıcı" olarak şifreleri çözmeye çalışır.

---

## 📦 Kurulum ve Başlatma

### Gereksinimler
- Node.js (v14 veya üzeri)
- npm

### Adımlar

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Sunucuyu başlat
npm start

# 3. Tarayıcıda aç
# http://localhost:3000
```

### 🔑 Admin Girişi
Giriş ekranında "Şifre" alanına `enigma2026` yazarak admin (öğretmen) olarak bağlanabilirsiniz. Boş bırakırsanız öğrenci olarak bağlanırsınız.

### 🌐 Farklı Ağlardan Erişim (Ngrok)
```bash
brew install ngrok        # macOS
ngrok http 3000           # başlat
# Verilen https://xxxx.ngrok.io linkini öğrencilere gönderin
```

---

## 🔣 ŞİFRELEME YÖNTEMLERİ — Mantık ve Örnekler

Uygulamada **12 farklı şifreleme yöntemi** bulunur. Her biri farklı bir kriptoloji konseptini öğretir.

---

### 1. 🔄 Sezar Şifresi (Caesar Cipher)
**Zorluk:** ⭐ Kolay | **Anahtar:** Sayı (1-28)

**Nasıl çalışır:** Her harf, alfabede belirtilen sayı kadar ileriye kaydırılır.

**Örnek** (Anahtar = 3):
```
Alfabe:  A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z
Şifreli: Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z A B C
```
```
Metin:    MERHABA
Şifreli:  ÖĞTKÇDÇ
```

**Çözme:** Aynı anahtar ile geriye kaydırılır.  
**Öğrettiği kavram:** Kaydırma şifreleri, brute-force (tüm 29 olasılığı denemek yeterli).

---

### 2. 🪞 Ayna Şifresi (Atbash)
**Zorluk:** ⭐ Kolay | **Anahtar:** Yok

**Nasıl çalışır:** Alfabedeki her harf, ayna simetriği ile karşılığına dönüştürülür. İlk harf ↔ son harf, ikinci harf ↔ sondan ikinci harf...

```
Normal:  A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z
Ayna:    Z Y V Ü U T Ş S Ö P O N M L K J İ I Ğ H G F E D C Ç B A
```
```
Metin:    MERHABA
Şifreli:  JĞGĞZYZ
```

**Çözme:** Aynı işlem tekrar uygulanır (kendisinin tersi).  
**Öğrettiği kavram:** Simetrik değiştirme, kendi tersini alan fonksiyonlar.

---

### 3. 🔃 Ters Çevirme (Reverse)
**Zorluk:** ⭐ Kolay | **Anahtar:** Yok

**Nasıl çalışır:** Metnin tüm karakterleri sondan başa yazılır.

```
Metin:    MERHABA
Şifreli:  ABAHREM
```

**Çözme:** Tekrar ters çevrilir.  
**Öğrettiği kavram:** En basit dönüşüm, palindrom kavramı.

---

### 4. 🔢 Rakam Şifresi (A1Z26)
**Zorluk:** ⭐ Kolay | **Anahtar:** Yok

**Nasıl çalışır:** Her harf, Türk alfabesindeki sıra numarasına dönüştürülür. Harfler `-` ile, boşluklar `/` ile ayrılır.

```
A=1, B=2, C=3, Ç=4, D=5, E=6, F=7, G=8, Ğ=9, H=10, I=11, İ=12, J=13,
K=14, L=15, M=16, N=17, O=18, Ö=19, P=20, R=21, S=22, Ş=23, T=24, U=25, Ü=26, V=27, Y=28, Z=29
```
```
Metin:    MERHABA
Şifreli:  16-6-21-10-1-2-1
```

**Çözme:** Rakamlar tekrar harfe dönüştürülür.  
**Öğrettiği kavram:** Harf-sayı eşlemesi, kodlama temelleri, ASCII mantığına giriş.

---

### 5. 🔀 Kelime Ters Çevirme (Word Reverse)
**Zorluk:** ⭐ Kolay | **Anahtar:** Yok

**Nasıl çalışır:** Harfler değil, kelimelerin sırası tersine çevrilir.

```
Metin:    BUGÜN HAVA ÇOK GÜZEL
Şifreli:  GÜZEL ÇOK HAVA BUGÜN
```

**Çözme:** Kelime sırası tekrar tersine çevrilir.  
**Öğrettiği kavram:** Harf düzeyi vs kelime düzeyi şifreleme farkı.

---

### 6. 🚧 Çit Şifresi (Rail Fence)
**Zorluk:** ⭐⭐ Orta | **Anahtar:** Sayı (ray/çit sayısı, 2-10)

**Nasıl çalışır:** Metin zigzag şeklinde yazılır, sonra satır satır okunur.

**Örnek** (2 ray):
```
M . R . A . A
. E . H . B .
→ Üst satır + Alt satır = "MRAA" + "EHB" = "MRAAEHB"
```

**Örnek** (3 ray):
```
M . . . A . .
. E . H . B .
. . R . . . A
→ "MA" + "EHB" + "RA" = "MAEHBRA"
```

**Çözme:** Ray sayısı bilinirse zigzag yeniden oluşturulup okunur.  
**Öğrettiği kavram:** Transpozisyon (yer değiştirme) şifreleri, geometrik düzenleme.

---

### 7. 📡 Morse Kodu
**Zorluk:** ⭐⭐ Orta | **Anahtar:** Yok

**Nasıl çalışır:** Her harf nokta (.) ve çizgi (-) kombinasyonlarına dönüştürülür. Harfler boşlukla, kelimeler `/` ile ayrılır. Türkçe karakterler (Ç, Ğ, İ, Ö, Ş, Ü) desteklenir.

```
A: .-      B: -...    C: -.-.    Ç: -.-..
D: -..     E: .       F: ..-.    G: --.
Ğ: --.-.   H: ....    I: ..      İ: .-..-
K: -.-     L: .-..    M: --      N: -.
O: ---     Ö: ---.    P: .--.    R: .-.
S: ...     Ş: .--..   T: -       U: ..-
Ü: ..--    V: ...-    Y: -.--    Z: --..
```
```
Metin:    SOS
Şifreli:  ... --- ...
```

**Çözme:** Morse kodları tekrar harflere çevrilir.  
**Öğrettiği kavram:** İkili kodlama sistemleri, telgraf tarihi, iletişim teknolojileri.

---

### 8. 🏰 Vigenère Şifresi
**Zorluk:** ⭐⭐⭐ Zor | **Anahtar:** Kelime (metin)

**Nasıl çalışır:** Sezar şifresinin gelişmiş hali. Her harf, anahtar kelimedeki karşılık gelen harfin sıra numarası kadar kaydırılır. Anahtar kelime metin boyunca tekrar eder.

**Örnek** (Anahtar = "GİZ"):
```
Metin:      M  E  R  H  A  B  A
Anahtar:    G  İ  Z  G  İ  Z  G
Kaydırma:  +8 +12 +29 +8 +12 +29 +8
Şifreli:    U  R  R  P  L  B  İ
```

**Çözme:** Aynı anahtar kelime ile geriye kaydırma yapılır.  
**Öğrettiği kavram:** Polialfabetik şifreler, tek anahtar yerine anahtar kelime, neden Sezar'dan daha güvenli olduğu.

---

### 9. 🏛️ Polybios Karesi
**Zorluk:** ⭐⭐ Orta | **Anahtar:** Yok

**Nasıl çalışır:** 29 Türkçe harf 6×5'lik bir ızgaraya yerleştirilir. Her harf satır-sütun koordinatlarıyla ifade edilir. Boşluklar `/` ile ayrılır.

```
    1   2   3   4   5
1   A   B   C   Ç   D
2   E   F   G   Ğ   H
3   I   İ   J   K   L
4   M   N   O   Ö   P
5   R   S   Ş   T   U
6   Ü   V   Y   Z
```
```
Metin:    MERHABA
Şifreli:  41 21 51 25 11 12 11
```

**Çözme:** Koordinatlar ızgaradan tekrar harfe çevrilir.  
**Öğrettiği kavram:** Matris/ızgara tabanlı şifreleme, koordinat sistemleri, tarihte hapishane iletişimi (duvara vurarak mesaj gönderme).

---

### 10. 💻 Binary (İkili Kodlama)
**Zorluk:** ⭐⭐ Orta | **Anahtar:** Yok

**Nasıl çalışır:** Her karakter Unicode/ASCII koduna dönüştürülüp 8 bitlik ikili sayı olarak yazılır.

```
Metin:    ABC
Şifreli:  01000001 01000010 01000011
```
```
M = 77 → 01001101
E = 69 → 01000101
```

**Çözme:** İkili sayılar tekrar karaktere dönüştürülür.  
**Öğrettiği kavram:** Bilgisayarların veriyi nasıl sakladığı, bit ve byte, ikili sayı sistemi.

---

### 11. 🗝️ Anahtar Kelime Şifresi (Keyword Cipher)
**Zorluk:** ⭐⭐⭐ Zor | **Anahtar:** Kelime (metin)

**Nasıl çalışır:** Anahtar kelime önce yazılır (tekrar eden harfler çıkarılır), kalan alfabe harfleri sırayla eklenir. Bu yeni alfabe, normal alfabenin yerine kullanılır.

**Örnek** (Anahtar = "KRİPTO"):
```
Normal alfabe:  A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z
Yeni alfabe:    K R İ P T O F G Ğ H I Ö J A L M N B Ç D E S Ş Ü U C V Y Z
```
```
Metin:    MERHABA     (M→M, E→O, R→E, H→H, A→K, B→R, A→K)
Şifreli:  MOEHKRK
```

**Çözme:** Yeni alfabeden normale geri dönüş yapılır.  
**Öğrettiği kavram:** Monoalfabetik yerine koyma, frekans analizi ile kırılabilirlik.

---

### 12. ⚡ XOR Şifresi
**Zorluk:** ⭐⭐⭐ Zor | **Anahtar:** Sayı

**Nasıl çalışır:** Her karakterin sayısal kodu, anahtar sayı ile XOR (özel veya) işlemine tabi tutulur. Sonuç hexadecimal (16'lık) olarak yazılır.

**XOR mantığı:**
```
0 XOR 0 = 0
0 XOR 1 = 1
1 XOR 0 = 1
1 XOR 1 = 0
```

**Örnek** (Anahtar = 5):
```
M = 77 → 77 XOR 5 = 72 → hex: 0048
E = 69 → 69 XOR 5 = 64 → hex: 0040
```
```
Metin:    ME
Şifreli:  0048 0040
```

**Çözme:** Aynı anahtar ile tekrar XOR yapılır (XOR kendi tersini alır).  
**Öğrettiği kavram:** Modern dijital şifrelemenin temeli, bitwise işlemler, AES/RSA gibi algoritmaların yapı taşı.

---

## 🎮 ETKİNLİKLER

Uygulama, ders sırasında kullanılmak üzere **4 farklı etkinlik** sunar. Tümü admin panelinden yönetilir.

---

### 💬 Etkinlik 1: Şifreli Sohbet (Serbest Mod)

**Nedir:** Öğrenciler istedikleri şifreleme yöntemini seçerek birbirleriyle şifreli mesajlaşır. Diğer öğrenciler şifre çözücü (decoder) panelini kullanarak mesajları çözmeye çalışır.

**Nasıl yapılır:**
1. Öğrenciler sol paneldeki mesaj kutusuna metin yazar
2. Şifreleme yöntemini seçer (12 yöntemden biri)
3. Gerekirse anahtar değeri veya anahtar kelime girer
4. "Gönder" butonuna basar → mesaj şifreli olarak tüm sınıfa gider
5. Diğer öğrenciler sağ paneldeki "Şifre Çözücü"ye şifreli metni yapıştırır
6. Doğru yöntemi ve anahtarı seçerek "Çöz" butonuna basar

**Admin kontrolleri:**
- 🔇 **Mesajı Kapat/Aç:** Sohbeti tamamen kapatabilir
- 👑 **Admin Modu:** Sadece öğretmenin yazmasını sağlar
- 🗑️ **Sohbeti Temizle:** Tüm mesajları siler
- 🔒 **Şifre Çözücüyü Gizle/Göster:** Öğrencilerin decoder kullanmasını engelleyebilir

---

### 📝 Etkinlik 2: İsim Şifreleme

**Nedir:** Öğretmen bir Sezar anahtarı belirler, öğrenciler kendi isimlerini bu anahtarla şifreler. Sonra rastgele seçilen şifreli isimlerin kime ait olduğu tahmin edilir.

**Nasıl yapılır:**
1. **Öğretmen:** Admin panelinden "İsim Etkinliği" bölümünden anahtar değerini girer ve "Başlat"a basar
2. **Öğrenciler:** Ekranın altında açılan barda kendi isimlerini şifreli olarak yazar ve gönderir
3. **Öğretmen:** "🎲 Rastgele Seç" butonuyla bir şifreli isim seçer
4. Sınıf bu şifreli ismin kime ait olduğunu tartışır
5. **Öğretmen:** "🔓 İsimleri Aç" butonuyla tüm isimlerin gerçek halini gösterir
6. **Öğretmen:** "Bitir" ile etkinliği kapatır

**Öğretim amacı:** Sezar şifresini bizzat uygulama, harfleri elle kaydırmayı deneyimleme.

---

### 🪞 Etkinlik 3: Ayna Oyunu

**Nedir:** Öğretmen bir kelime ve Sezar anahtarı belirler. Öğrenciler kelimenin şifreli halini bulmaya çalışır, cevaplarını kilitler. Sonra doğru cevap açıklanır.

**Nasıl yapılır:**
1. **Öğretmen:** Admin panelinde "Ayna Oyunu" bölümüne kelimeyi ve kaydırma değerini girer, "🪞 Başlat"a basar
2. **Öğrenciler:** Ekranın altında soruyu görür, cevaplarını yazar ve "🔒 Kilitle" butonuna basar (kilitlenen cevap değiştirilemez)
3. **Öğretmen:** Tüm öğrenciler cevabını kilitlediğinde "🔓 Aynaları Aç" butonuna basar
4. Doğru cevap ve her öğrencinin cevabı ✅/❌ ile gösterilir
5. **Öğretmen:** "Bitir" ile etkinliği kapatır

**Öğretim amacı:** Zaman baskısı altında şifreleme, yarışma ortamı, hızlı düşünme.

---

### ⛓️ Etkinlik 4: Zincir Yarışması

**Nedir:** Sıralı bir şifreleme-çözme zinciri. Öğretmen ilk şifreli mesajı gönderir → bir öğrenci çözer → o öğrenci yeni bir mesaj şifreler → başka biri çözer → zincir devam eder.

**Nasıl yapılır:**
1. **Öğretmen:** Admin panelinden "🔥 Başlat" butonuna basar
2. **Öğretmen:** Bir mesaj yazar, şifreleme yöntemini seçer ve "🔗 Şifrele & Gönder" butonuna basar
3. **Öğrenciler:** Şifreli mesajı görür, çözümünü yazar ve "🏆 Çözümü Gönder" butonuna basar
4. Yanlış cevap → kırmızı titreme efekti, tekrar deneme hakkı
5. Doğru cevap → 🏆 banner ile kazanan ilan edilir
6. **Öğretmen:** Admin panelinde "✅ Yetkilendir" butonuna basarak kazananı sıradaki şifreleyici yapar
7. **Yetkili öğrenci:** Yeni bir mesaj şifreler ve gönderir
8. Zincir devam eder... 🔁
9. **Öğretmen:** İstediği zaman "🛑 Yarışmayı Bitir" ile durabilir

**Admin panelinde görünen bilgiler:** Sıradaki kişi, şifreli metin, kullanılan yöntem, çözüm, çözen kişi, tur sayısı.

**Öğretim amacı:** Hem şifreleme hem çözme pratiği, yarışma heyecanı, farklı yöntemleri keşfetme motivasyonu.

---

## 👑 ADMİN PANELİ (Öğretmen Kontrolleri)

Admin olarak giriş yapıldığında sağ panelde tüm kontroller görünür:

| Bölüm | Kontroller |
|-------|-----------|
| **Sohbet** | Mesajı Kapat/Aç, Admin Modu, Sohbeti Temizle |
| **Görünürlük** | Şifre Çözücüyü Gizle/Göster |
| **Alfabe Şeridi** | Belirli bir kaydırma ile alfabe eşlemesini ekranda göster/gizle |
| **İsim Etkinliği** | Başlat, Rastgele Seç, İsimleri Aç, Bitir |
| **Ayna Oyunu** | Kelime + anahtar gir, Başlat, Aç, Bitir |
| **Zincir Yarışması** | Başlat, Yetkilendir, Bitir |
| **Kullanıcıları At** | Herhangi bir öğrenciyi sistemden çıkar |

**Not:** Admin, öğrencilerin hangi yöntemi ve anahtarı kullandığını mesajların altında görebilir. Öğrenciler bu bilgiyi göremez.

---

## 🎨 Ekran Yapısı

```
┌──────────────────────────────────────────────────────────┐
│  🔐 Dijital Enigma          🔐 Ajan Adı    X ajan çevrimiçi │
├──────────────────────────────────────────────────────────┤
│  Ajanlar: [Tag1] [Tag2] [Tag3] ...                        │
├────────────────────────────────┬─────────────────────────┤
│                                │  🔓 Şifre Çözücü         │
│     💬 Şifreli Sohbet Alanı   │  [metin] [yöntem] [Çöz]  │
│                                │                         │
│     Mesajlar burada akar...    │  👑 Admin Paneli          │
│                                │  (sadece öğretmen görür)  │
│                                │                         │
├────────────────────────────────┤                         │
│ [Mesaj yaz] [Yöntem▼] [3] [Gönder]                       │
└────────────────────────────────┴─────────────────────────┘
│  📝 / 🪞 / ⛓️ Etkinlik barı (altta açılır)                 │
└──────────────────────────────────────────────────────────┘
```

---

## 🎓 Örnek Ders Akışı (40 Dakika)

### Isınma — 5 dk
- Öğrenciler siteye bağlanır, ajan adlarını girer
- Öğretmen serbest sohbeti açar, öğrenciler birbirine "merhaba" yazar

### Görev 1: Sezar'ı Anla — 10 dk
1. Öğretmen alfabe şeridini açar (+3 kaydırma gösterir)
2. "Herkes Sezar modunu seçsin, anahtarı 3 yapsın, ismini göndersin"
3. Ekranda anlamsız harfler akar → "Şifreleme böyle çalışır!"
4. Öğretmen "Şifre Çözücüyü" açar, öğrenciler birbirinin mesajını çözmeye çalışır

### Görev 2: Şifre Kır — 10 dk
1. Öğretmen Admin Modunu açar (sadece kendisi yazabilir)
2. Anahtarı **bilinmeyen** bir değerle mesaj atar (ör. anahtar=7, "GİZLİ GÖREV")
3. Öğrenciler decoder'da anahtarı tek tek dener
4. Bulan öğrenci "Buldum! Anahtar 7!" diye bağırır 🎉

### Görev 3: Zincir Yarışması — 10 dk
1. Öğretmen zincir yarışmasını başlatır
2. İlk mesajı şifreli gönderir
3. Çözen öğrenci yetkilendirilir, o da yeni mesaj şifreler
4. Her turda farklı yöntem kullanılmasını teşvik eder (Morse, Binary, vb.)

### Serbest Ajan Modu — 5 dk
1. Tüm kontroller açılır
2. Öğrenciler 12 yöntemden istediklerini deneyerek birbirine mesaj atar
3. Ders özeti ve soru-cevap

---

## 📝 Teknik Detaylar

### Kullanılan Teknolojiler
| Katman | Teknoloji |
|--------|-----------|
| **Backend** | Node.js + Express |
| **WebSocket** | Socket.io (gerçek zamanlı iletişim) |
| **Frontend** | Vanilla JavaScript, HTML5, CSS3 |
| **Şifreleme** | 12 adet özel JavaScript fonksiyonu |

### Dosya Yapısı
```
kriptol/
├── server.js           # Node.js sunucu + tüm etkinlik mantığı + sunucu tarafı çözme
├── package.json        # Bağımlılıklar (express, socket.io)
├── public/
│   ├── index.html     # Arayüz yapısı (login, sohbet, decoder, admin, etkinlik barları)
│   ├── style.css      # Karanlık tema, animasyonlar, responsive tasarım
│   └── app.js         # Şifreleme/çözme fonksiyonları + Socket.io istemci + tüm UI mantığı
└── README.md          # Bu dosya
```

### Şifreleme Yöntemleri Özet Tablosu

| # | Yöntem | Anahtar Türü | Zorluk | Kriptoloji Konsepti |
|---|--------|-------------|--------|-------------------|
| 1 | Sezar | Sayı (1-28) | ⭐ | Kaydırma şifresi |
| 2 | Ayna (Atbash) | — | ⭐ | Simetrik değiştirme |
| 3 | Ters Çevirme | — | ⭐ | Karakter sırası |
| 4 | Rakam (A1Z26) | — | ⭐ | Harf-sayı eşleme |
| 5 | Kelime Ters | — | ⭐ | Kelime düzeyi dönüşüm |
| 6 | Çit (Rail Fence) | Sayı (ray) | ⭐⭐ | Transpozisyon |
| 7 | Morse | — | ⭐⭐ | İkili kodlama |
| 8 | Vigenère | Kelime | ⭐⭐⭐ | Polialfabetik şifre |
| 9 | Polybios | — | ⭐⭐ | Matris/koordinat |
| 10 | Binary | — | ⭐⭐ | Sayı sistemleri |
| 11 | Anahtar Kelime | Kelime | ⭐⭐⭐ | Alfabe permütasyonu |
| 12 | XOR | Sayı | ⭐⭐⭐ | Bitwise / dijital şifreleme |

---

## 🎯 Öğrenme Hedefleri

Bu ders ile öğrenciler:
- ✅ 12 farklı şifreleme yönteminin mantığını öğrenir
- ✅ Basit şifrelerden (Sezar) ileri şifrelere (Vigenère, XOR) doğru ilerler
- ✅ Şifre kırma / brute-force mantığını keşfeder
- ✅ Bilgi güvenliğinin önemini kavrar
- ✅ Binary ve Morse gibi kodlama sistemlerini tanır
- ✅ Polialfabetik vs monoalfabetik şifrelerin farkını anlar
- ✅ Problem çözme ve takım çalışması becerileri gelişir

## 🔒 Güvenlik Notu

Bu uygulama **eğitim amaçlıdır**. Buradaki yöntemler kriptoloji tarihindeki klasik şifrelerdir. Gerçek dünyada güvenli iletişim için modern şifreleme algoritmaları (AES-256, RSA, TLS vb.) kullanılmalıdır.

## 📄 Lisans

MIT License

---

**Hedef Kitle:** İlkokul 3-8. Sınıf  
**Süre:** 40 Dakika  
**Konu:** Kriptoloji ve Şifreleme Temelleri  
**Şifreleme Yöntemi Sayısı:** 12

🔐 **İyi Dersler!** 🕵️
