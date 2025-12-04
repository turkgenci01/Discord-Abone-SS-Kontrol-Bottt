const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { deleteConfig, getConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('abone-sifirla')
        .setDescription('Abone doğrulama sistemini sıfırlar')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction) {
        const guildId = interaction.guild.id;
        const config = getConfig(guildId);
        
        if (!config) {
            const noConfigEmbed = new EmbedBuilder()
                .setTitle('❌ Sistem Bulunamadı')
                .setDescription('Zaten kurulu bir abone doğrulama sistemi yok.')
                .setColor(0xFF0000);
            
            return await interaction.reply({ embeds: [noConfigEmbed], ephemeral: true });
        }
        
        const confirmEmbed = new EmbedBuilder()
            .setTitle('⚠️ Sistem Sıfırlama Onayı')
            .setDescription('**DİKKAT!** Bu işlem geri alınamaz.\n\nTüm abone doğrulama sistemi ayarları silinecek:')
            .addFields(
                { name: '📺 SS Kanalı', value: `<#${config.ssChannelId}>`, inline: true },
                { name: '🎭 Rol', value: `<@&${config.roleId}>`, inline: true },
                { name: '📋 Log Kanalı', value: `<#${config.logChannelId}>`, inline: true },
                { name: '🔗 YouTube Kanalı', value: config.youtubeChannelName, inline: false }
            )
            .setColor(0xFF6B00)
            .setFooter({ text: 'Bu işlemi onaylamak istediğinizden emin misiniz?' })
            .setTimestamp();
        
        const confirmButton = new ButtonBuilder()
            .setCustomId('confirm_reset')
            .setLabel('✅ Evet, Sıfırla')
            .setStyle(ButtonStyle.Danger);
        
        const cancelButton = new ButtonBuilder()
            .setCustomId('cancel_reset')
            .setLabel('❌ İptal Et')
            .setStyle(ButtonStyle.Secondary);
        
        const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);
        
        const response = await interaction.reply({
            embeds: [confirmEmbed],
            components: [row],
            ephemeral: true
        });
        
        const filter = (i) => i.user.id === interaction.user.id;
        
        try {
            const confirmation = await response.awaitMessageComponent({ filter, time: 30000 });
            
            if (confirmation.customId === 'confirm_reset') {
                // Sistemi sıfırla
                deleteConfig(guildId);
                
                const successEmbed = new EmbedBuilder()
                    .setTitle('✅ Sistem Sıfırlandı')
                    .setDescription('Abone doğrulama sistemi başarıyla sıfırlandı.\n\n`/abone-kur` komutu ile yeniden kurabilirsiniz.')
                    .setColor(0x00FF00)
                    .setTimestamp();
                
                await confirmation.update({ 
                    embeds: [successEmbed], 
                    components: [] 
                });
                
                // Log kanalına bildir (sistem silinmeden önce)
                const logChannel = interaction.guild.channels.cache.get(config.logChannelId);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('🔄 Sistem Sıfırlandı')
                        .setDescription(`${interaction.user} tarafından abone doğrulama sistemi sıfırlandı.`)
                        .setColor(0xFF6B00)
                        .setTimestamp();
                    
                    await logChannel.send({ embeds: [logEmbed] });
                }
                
            } else {
                const cancelEmbed = new EmbedBuilder()
                    .setTitle('❌ İşlem İptal Edildi')
                    .setDescription('Sistem sıfırlama işlemi iptal edildi. Ayarlar korundu.')
                    .setColor(0x00AE86);
                
                await confirmation.update({ 
                    embeds: [cancelEmbed], 
                    components: [] 
                });
            }
            
        } catch (error) {
            const timeoutEmbed = new EmbedBuilder()
                .setTitle('⏰ Zaman Aşımı')
                .setDescription('İşlem zaman aşımına uğradı. Sistem sıfırlanmadı.')
                .setColor(0xFFAA00);
            
            await interaction.editReply({ 
                embeds: [timeoutEmbed], 
                components: [] 
            });
        }
    }
};