const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('abone-yardim')
        .setDescription('Abone doğrulama sistemi hakkında yardım alın'),
    
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('📚 Abone Doğrulama Sistemi Yardımı')
            .setDescription('YouTube abone doğrulama botu kullanım kılavuzu')
            .addFields(
                {
                    name: '🔧 **Kurulum Komutları** (Sadece Yöneticiler)',
                    value: '`/abone-kur` - Sistemi kurar\n`/abone-bilgi` - Mevcut ayarları gösterir\n`/abone-sifirla` - Sistemi sıfırlar',
                    inline: false
                },
                {
                    name: '📱 **Kullanıcı Rehberi**',
                    value: '1. Belirlenen kanala YouTube abone SS\'i atın\n2. Bot otomatik olarak analiz edecek\n3. Geçerliyse rol alacaksınız!',
                    inline: false
                },
                {
                    name: '✅ **Geçerli SS Kriterleri**',
                    value: '• "Abone olundu" yazısı görünür olmalı\n• Hedef kanal adı net görünmeli\n• SS bulanık/kesik olmamalı\n• Sadece PNG/JPG formatı',
                    inline: false
                },
                {
                    name: '❌ **Yaygın Hatalar**',
                    value: '• Yanlış kanala SS atmak\n• SS\'de kanal adı görünmemesi\n• "Abone olundu" yazısının gözükmemesi\n• Bulanık/net olmayan görüntü',
                    inline: false
                },
                {
                    name: '🔄 **Sistem Özelikleri**',
                    value: '• OCR ile otomatik analiz\n• Akıllı metin tanıma\n• Detaylı log sistemi\n• Otomatik rol verme\n• Çoklu dil desteği',
                    inline: false
                },
                {
                    name: '💡 **İpuçları**',
                    value: '• SS alırken net görüntü elde edin\n• Tam ekran yerine sadece gerekli kısmı alın\n• Farklı cihazlardan deneyebilirsiniz\n• Işık durumuna dikkat edin',
                    inline: false
                }
            )
            .setColor(0x00AE86)
            .setFooter({ 
                text: 'Sorun yaşıyorsanız sunucu yöneticilerine başvurun' 
            })
            .setTimestamp();
        
        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};