const { Events, EmbedBuilder } = require('discord.js');
const { getConfig } = require('../utils/configManager');
const { processScreenshot } = require('../utils/ocrProcessor');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        // Bot mesajlarını yoksay
        if (message.author.bot) return;

        const guildId = message.guild.id;
        const config = getConfig(guildId);

        // Sistem kurulmamışsa veya aktif değilse çık
        if (!config || !config.isActive) return;

        // Sadece belirlenen SS kanalını dinle
        if (message.channel.id !== config.ssChannelId) return;

        // Mesajda resim/attachment var mı kontrol et
        if (message.attachments.size === 0) {
            const warningEmbed = new EmbedBuilder()
                .setTitle('⚠️ Uyarı')
                .setDescription('Bu kanala sadece YouTube abone SS\'i atabilirsiniz!')
                .setColor(0xFFAA00)
                .setFooter({ text: 'Lütfen geçerli bir ekran görüntüsü atın.' });

            const reply = await message.reply({ embeds: [warningEmbed] });
            setTimeout(() => reply.delete().catch(() => {}), 5000);
            return;
        }

        // İlk attachment'ı al
        const attachment = message.attachments.first();
        
        // Sadece resim dosyalarını kabul et
        if (!attachment.contentType || !attachment.contentType.startsWith('image/')) {
            const errorEmbed = new EmbedBuilder()
                .setTitle('❌ Hata')
                .setDescription('Lütfen sadece resim dosyası (PNG, JPG, etc.) yükleyin!')
                .setColor(0xFF0000);

            const reply = await message.reply({ embeds: [errorEmbed] });
            setTimeout(() => reply.delete().catch(() => {}), 5000);
            return;
        }

        // İşlem başladı mesajı
        const processingEmbed = new EmbedBuilder()
            .setTitle('🔄 İşleniyor...')
            .setDescription('Ekran görüntünüz analiz ediliyor, lütfen bekleyin...')
            .setColor(0x00AE86)
            .setFooter({ text: 'Bu işlem birkaç saniye sürebilir.' });

        const processingMessage = await message.reply({ embeds: [processingEmbed] });

        try {
            // OCR işlemi
            const ocrResult = await processScreenshot(attachment.url, config.youtubeChannelName);
            
            if (ocrResult.isValid) {
                // Başarılı doğrulama
                const member = message.member;
                const role = message.guild.roles.cache.get(config.roleId);
                
                if (role && !member.roles.cache.has(role.id)) {
                    await member.roles.add(role);
                    
                    const successEmbed = new EmbedBuilder()
                        .setTitle('✅ Doğrulama Başarılı!')
                        .setDescription(`${config.youtubeChannelName} kanalına aboneliğiniz doğrulandı!`)
                        .addFields(
                            { name: '🎭 Verilen Rol', value: `<@&${role.id}>`, inline: true },
                            { name: '📺 Kanal', value: config.youtubeChannelName, inline: true }
                        )
                        .setColor(0x00FF00)
                        .setFooter({ text: 'Teşekkürler! 🎉' })
                        .setTimestamp();

                    await processingMessage.edit({ embeds: [successEmbed] });

                    // Log kanalına bildir
                    const logChannel = message.guild.channels.cache.get(config.logChannelId);
                    if (logChannel) {
                        const logEmbed = new EmbedBuilder()
                            .setTitle('✅ Yeni Abone Doğrulandı')
                            .setDescription(`${message.author} başarıyla doğrulandı!`)
                            .addFields(
                                { name: 'Kullanıcı', value: `${message.author.tag} (${message.author.id})`, inline: true },
                                { name: 'Verilen Rol', value: `<@&${role.id}>`, inline: true },
                                { name: 'Kanal', value: `<#${message.channel.id}>`, inline: true },
                                { name: 'YouTube Kanalı', value: config.youtubeChannelName, inline: false }
                            )
                            .setColor(0x00FF00)
                            .setTimestamp()
                            .setThumbnail(message.author.displayAvatarURL());

                        await logChannel.send({ embeds: [logEmbed] });
                    }
                } else if (member.roles.cache.has(role.id)) {
                    const alreadyHasEmbed = new EmbedBuilder()
                        .setTitle('ℹ️ Bilgi')
                        .setDescription('Zaten bu role sahipsiniz!')
                        .setColor(0x00AE86);

                    await processingMessage.edit({ embeds: [alreadyHasEmbed] });
                }
            } else {
                // Doğrulama başarısız
                const failEmbed = new EmbedBuilder()
                    .setTitle('❌ Doğrulama Başarısız')
                    .setDescription(ocrResult.reason || 'Ekran görüntüsünde geçerli abone bilgisi bulunamadı.')
                    .addFields(
                        { name: '💡 İpucu', value: `${config.youtubeChannelName} kanalına abone olduğunuzu gösteren net bir SS atın.`, inline: false },
                        { name: '📱 Öneriler', value: '• SS\'de "Abone olundu" yazısı görünür olmalı\n• Kanal adı net görünmeli\n• SS bulanık olmamalı', inline: false }
                    )
                    .setColor(0xFF0000)
                    .setFooter({ text: 'Tekrar deneyebilirsiniz.' });

                await processingMessage.edit({ embeds: [failEmbed] });

                // Log kanalına uyarı
                const logChannel = message.guild.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('⚠️ Başarısız Doğrulama')
                        .setDescription(`${message.author} tarafından geçersiz SS atıldı.`)
                        .addFields(
                            { name: 'Kullanıcı', value: `${message.author.tag} (${message.author.id})`, inline: true },
                            { name: 'Kanal', value: `<#${message.channel.id}>`, inline: true },
                            { name: 'Sebep', value: ocrResult.reason || 'Geçersiz SS', inline: false }
                        )
                        .setColor(0xFFAA00)
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            // Orijinal mesajı sil (5 saniye sonra)
            setTimeout(() => {
                message.delete().catch(() => {});
            }, 5000);

        } catch (error) {
            console.error('OCR işlem hatası:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setTitle('❌ İşlem Hatası')
                .setDescription('Ekran görüntüsü işlenirken bir hata oluştu. Lütfen tekrar deneyin.')
                .setColor(0xFF0000)
                .setFooter({ text: 'Sorun devam ederse yöneticiye başvurun.' });

            await processingMessage.edit({ embeds: [errorEmbed] });
        }
    },
};