const Tesseract = require('tesseract.js');
const sharp = require('sharp');
const https = require('https');

/**
 * Ekran görüntüsünü işleyip OCR analizi yapar
 * @param {string} imageUrl - Resim URL'i
 * @param {string} targetChannelName - Hedef YouTube kanal adı
 * @returns {Promise<Object>} Doğrulama sonucu
 */
async function processScreenshot(imageUrl, targetChannelName) {
    return new Promise(async (resolve) => {
        try {
            console.log(`🔍 OCR işlemi başlatılıyor: ${imageUrl}`);
            
            // Resmi indir ve optimize et
            const imageBuffer = await downloadImage(imageUrl);
            const optimizedImage = await optimizeImage(imageBuffer);
            
            // Tesseract ile OCR işlemi
            const { data: { text } } = await Tesseract.recognize(optimizedImage, 'tur+eng', {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        console.log(`📝 OCR İlerlemesi: ${Math.round(m.progress * 100)}%`);
                    }
                }
            });
            
            console.log('🔤 OCR Sonucu:', text);
            
            // Metni analiz et
            const analysisResult = analyzeText(text, targetChannelName);
            
            resolve(analysisResult);
            
        } catch (error) {
            console.error('❌ OCR Hatası:', error);
            resolve({
                isValid: false,
                reason: 'Resim işlenirken teknik bir hata oluştu.',
                confidence: 0
            });
        }
    });
}

/**
 * Resmi URL'den indir
 * @param {string} url - Resim URL'i
 * @returns {Promise<Buffer>} Resim buffer'ı
 */
function downloadImage(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (response) => {
            const chunks = [];
            
            response.on('data', (chunk) => {
                chunks.push(chunk);
            });
            
            response.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
            
            response.on('error', (error) => {
                reject(error);
            });
        }).on('error', (error) => {
            reject(error);
        });
    });
}

/**
 * Resmi OCR için optimize et
 * @param {Buffer} imageBuffer - Orijinal resim buffer'ı
 * @returns {Promise<Buffer>} Optimize edilmiş resim buffer'ı
 */
async function optimizeImage(imageBuffer) {
    try {
        return await sharp(imageBuffer)
            .resize({ width: 1200, height: 800, fit: 'inside', withoutEnlargement: true })
            .grayscale()
            .normalize()
            .sharpen()
            .png({ quality: 90 })
            .toBuffer();
    } catch (error) {
        console.error('Resim optimize hatası:', error);
        return imageBuffer;
    }
}

/**
 * OCR metnini analiz et ve YouTube aboneliği doğrula
 * @param {string} text - OCR'dan gelen metin
 * @param {string} targetChannelName - Hedef kanal adı
 * @returns {Object} Analiz sonucu
 */
function analyzeText(text, targetChannelName) {
    // Metni temizle ve normalize et
    const cleanText = text
        .toLowerCase()
        .replace(/[^\w\s\-@]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    
    console.log('🧹 Temizlenmiş metin:', cleanText);
    
    // Türkçe abone kelimelerini kontrol et
    const subscriptionKeywords = [
        'abone ol',
        'abone olundu',
        'abone oldun',
        'subscribed',
        'subscribe',
        'takip et',
        'takip edildi',
        'following',
        'followed'
    ];
    
    // YouTube anahtar kelimelerini kontrol et
    const youtubeKeywords = [
        'youtube',
        'yt',
        '@',
        'kanal',
        'channel'
    ];
    
    // Hedef kanal adını kontrol et
    const targetChannelLower = targetChannelName.toLowerCase();
    const channelNameVariations = [
        targetChannelLower,
        targetChannelLower.replace(/\s+/g, ''),
        targetChannelLower.replace(/\s+/g, '-'),
        targetChannelLower.replace(/\s+/g, '_')
    ];
    
    let hasSubscriptionKeyword = false;
    let hasYouTubeKeyword = false;
    let hasTargetChannel = false;
    let confidence = 0;
    
    // Abone kelimelerini ara
    for (const keyword of subscriptionKeywords) {
        if (cleanText.includes(keyword)) {
            hasSubscriptionKeyword = true;
            confidence += 30;
            console.log(`✅ Abone anahtar kelimesi bulundu: ${keyword}`);
            break;
        }
    }
    
    // YouTube kelimelerini ara
    for (const keyword of youtubeKeywords) {
        if (cleanText.includes(keyword)) {
            hasYouTubeKeyword = true;
            confidence += 20;
            console.log(`✅ YouTube anahtar kelimesi bulundu: ${keyword}`);
            break;
        }
    }
    
    // Hedef kanal adını ara
    for (const variation of channelNameVariations) {
        if (cleanText.includes(variation)) {
            hasTargetChannel = true;
            confidence += 50;
            console.log(`✅ Hedef kanal bulundu: ${variation}`);
            break;
        }
    }
    
    // Sonuç hesapla
    const isValid = hasSubscriptionKeyword && hasTargetChannel && confidence >= 70;
    
    console.log(`📊 Analiz Sonucu:
    - Abone kelimesi: ${hasSubscriptionKeyword}
    - YouTube kelimesi: ${hasYouTubeKeyword}
    - Hedef kanal: ${hasTargetChannel}
    - Güven skoru: ${confidence}%
    - Geçerli: ${isValid}`);
    
    let reason = '';
    if (!hasSubscriptionKeyword) {
        reason = 'Abone olduğunu gösteren bir kelime bulunamadı.';
    } else if (!hasTargetChannel) {
        reason = `${targetChannelName} kanal adı bulunamadı.`;
    } else if (confidence < 70) {
        reason = 'Ekran görüntüsü yeterince net değil veya eksik bilgi var.';
    }
    
    return {
        isValid,
        reason,
        confidence,
        detectedText: cleanText.substring(0, 200),
        hasSubscriptionKeyword,
        hasYouTubeKeyword,
        hasTargetChannel
    };
}

module.exports = {
    processScreenshot
};