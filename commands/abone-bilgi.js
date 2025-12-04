const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('abone-bilgi')
        .setDescription('Mevcut abone doğrulama sistemi ayarlarını gösterir')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction) {
        const guildId = interaction.guild.id;
        const config = getConfig(guildId);
        
        if (!config || !config.isActive) {
            const noConfigEmbed = new EmbedBuilder()
                .setTitle('❌ Sistem Kurulmamış')
                .setDescription('Abone doğrulama sistemi henüz kurulmamış.\n`/abone-kur` komutu ile sistemi kurabilirsiniz.')
                .setColor(0xFF0000);
            
            return await interaction.reply({ embeds: [noConfigEmbed], ephemeral: true });
        }
        
        const ssChannel = interaction.guild.channels.cache.get(config.ssChannelId);
        const role = interaction.guild.roles.cache.get(config.roleId);
        const logChannel = interaction.guild.channels.cache.get(config.logChannelId);
        
        const embed = new EmbedBuilder()
            .setTitle('ℹ️ Abone Doğrulama Sistemi Bilgileri')
            .setDescription('Mevcut sistem ayarları:')
            .addFields(
                {
                    name: '📺 SS Kanalı',
                    value: ssChannel ? `<#${ssChannel.id}>` : '❌ Kanal bulunamadı',
                    inline: true
                },
                {
                    name: '🎭 Verilecek Rol',
                    value: role ? `<@&${role.id}>` : '❌ Rol bulunamadı',
                    inline: true
                },
                {
                    name: '📋 Log Kanalı',
                    value: logChannel ? `<#${logChannel.id}>` : '❌ Kanal bulunamadı',
                    inline: true
                },
                {
                    name: '🔗 YouTube Kanalı',
                    value: config.youtubeChannelName || 'Belirtilmemiş',
                    inline: false
                },
                {
                    name: '🌐 YouTube URL',
                    value: config.youtubeChannelUrl || 'Belirtilmemiş',
                    inline: false
                },
                {
                    name: '⚡ Durum',
                    value: config.isActive ? '✅ Aktif' : '❌ Pasif',
                    inline: true
                },
                {
                    name: '📅 Kurulum Tarihi',
                    value: config.setupDate ? 
                        `<t:${Math.floor(new Date(config.setupDate).getTime() / 1000)}:F>` : 
                        'Bilinmiyor',
                    inline: true
                },
                {
                    name: '🔄 Son Güncelleme',
                    value: config.lastUpdated ? 
                        `<t:${Math.floor(new Date(config.lastUpdated).getTime() / 1000)}:R>` : 
                        'Bilinmiyor',
                    inline: true
                }
            )
            .setColor(config.isActive ? 0x00FF00 : 0xFFAA00)
            .setFooter({ 
                text: config.isActive ? 
                    'Sistem çalışıyor! Kullanıcılar SS atabilir.' : 
                    'Sistem pasif durumda.' 
            })
            .setTimestamp();
        
        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};