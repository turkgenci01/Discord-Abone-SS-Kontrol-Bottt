# 🤖 Discord YouTube Abone Doğrulama Botu

Modern Discord botu ile YouTube aboneliklerini otomatik olarak doğrulayın! OCR teknolojisi kullanarak ekran görüntülerini analiz eder ve gerçek abonelere otomatik rol verir.

## ✨ Özellikler

- **🔧 Kolay Kurulum**: Slash komutları ile adım adım kurulum
- **📷 OCR Analizi**: Tesseract.js ile güçlü görüntü analizi
- **🎭 Otomatik Rol**: Doğrulanmış kullanıcılara otomatik rol verme
- **📋 Log Sistemi**: Detaylı log ve bildirim sistemi
- **🌐 Çoklu Dil**: Türkçe + İngilizce OCR desteği
- **⚡ Modern Arayüz**: Discord v14 component'ları

## 🚀 Kurulum

### 1. Gereksinimler
- Node.js 16.0.0+
- Discord Bot Token
- Yönetici yetkisi

### 2. Projeyi İndirin
\`\`\`bash
git clone <repository-url>
cd discord-abone-bot
npm install
\`\`\`

### 3. Çevre Değişkenlerini Ayarlayın
\`\`\`bash
cp .env.example .env
\`\`\`

`.env` dosyasını düzenleyin:
\`\`\`env
DISCORD_BOT_TOKEN=your_bot_token_here
\`\`\`

### 4. Botu Başlatın
\`\`\`bash
npm start
\`\`\`

## 📖 Kullanım

### Yönetici Komutları

- **`/abone-kur`** - Sistemi kurar (adım adım kurulum)
- **`/abone-bilgi`** - Mevcut ayarları gösterir  
- **`/abone-sifirla`** - Sistemi sıfırlar
- **`/abone-yardim`** - Yardım menüsü

### Kullanıcı Rehberi

1. Belirlenen SS kanalına YouTube abone ekran görüntüsü atın
2. Bot otomatik olarak görüntüyü analiz edecek
3. Geçerliyse belirtilen rolü alacaksınız!

### Geçerli SS Kriterleri

✅ **Olması Gerekenler:**
- "Abone olundu" yazısı görünür
- Hedef kanal adı net
- PNG/JPG formatında
- Net ve bulanık olmayan

❌ **Olmaması Gerekenler:**
- Bulanık/kesik görüntü
- Yanlış kanal aboneliği
- Eksik bilgiler

## 🔧 Teknik Detaylar

### Kullanılan Teknolojiler
- **Discord.js v14** - Discord API
- **Tesseract.js** - OCR işlemi
- **Sharp** - Görüntü optimizasyonu
- **Canvas** - Görüntü işleme

### Dosya Yapısı
\`\`\`
├── commands/           # Slash komutları
├── events/             # Discord event'ları
├── utils/              # Yardımcı fonksiyonlar
├── config/             # Konfigürasyon dosyaları
├── index.js            # Ana bot dosyası
└── package.json        # Proje bağımlılıkları
\`\`\`

### OCR Analiz Süreci
1. Görüntü indirilir ve optimize edilir
2. Tesseract ile metin çıkarılır
3. Anahtar kelimeler aranır:
   - Abone kelimeleri: "abone ol", "subscribed" vb.
   - YouTube belirteçleri: "youtube", "@", "kanal" vb.
   - Hedef kanal adı kontrolü
4. Güven skoru hesaplanır (min %70)
5. Sonuç döndürülür

## 🛠️ Konfigürasyon

Bot her sunucu için ayrı ayarları `config/guilds.json` dosyasında saklar:

\`\`\`json
{
  "guildId": {
    "ssChannelId": "kanal_id",
    "roleId": "rol_id", 
    "logChannelId": "log_kanal_id",
    "youtubeChannelName": "Kanal Adı",
    "youtubeChannelUrl": "https://youtube.com/@kanal",
    "isActive": true,
    "setupDate": "2024-01-01T00:00:00.000Z"
  }
}
\`\`\`

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (\`git checkout -b feature/amazing-feature\`)
3. Commit edin (\`git commit -m 'Add amazing feature'\`)
4. Push edin (\`git push origin feature/amazing-feature\`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🆘 Destek

Sorun yaşıyorsanız:
- GitHub Issues kullanın
- Dokümantasyonu kontrol edin
- `/abone-yardim` komutunu kullanın

---

**Not**: Bot token'ınızı kimseyle paylaşmayın ve güvenli tutun!