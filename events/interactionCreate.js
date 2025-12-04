const { Events, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { saveConfig, getConfig } = require('../utils/configManager');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        // Slash komut işleme
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error('Komut hatası:', error);
                const errorEmbed = new EmbedBuilder()
                    .setTitle('❌ Hata!')
                    .setDescription('Komut çalıştırılırken bir hata oluştu.')
                    .setColor(0xFF0000);

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
                } else {
                    await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
                }
            }
        }

        // Select menu işleme
        if (interaction.isStringSelectMenu()) {
            await handleSelectMenu(interaction);
        }

        // Modal işleme
        if (interaction.isModalSubmit()) {
            await handleModal(interaction);
        }
    },
};

async function handleSelectMenu(interaction) {
    const { customId, values } = interaction;
    const guildId = interaction.guild.id;
    let config = getConfig(guildId) || {};

    switch (customId) {
        case 'setup_step_channel':
            config.ssChannelId = values[0];
            saveConfig(guildId, config);

            const roleSelectMenu = new StringSelectMenuBuilder()
                .setCustomId('setup_step_role')
                .setPlaceholder('🎭 Verilecek rolü seçin')
                .addOptions(
                    interaction.guild.roles.cache
                        .filter(role => !role.managed && role.name !== '@everyone')
                        .first(25)
                        .map(role => ({
                            label: role.name,
                            value: role.id,
                            description: `${role.members.size} üye`
                        }))
                );

            const embed = new EmbedBuilder()
                .setTitle('🎭 Rol Seçimi')
                .setDescription(`✅ Kanal seçildi: <#${values[0]}>\n\nŞimdi abone olan kullanıcılara verilecek rolü seçin:`)
                .setColor(0x00AE86);

            await interaction.update({
                embeds: [embed],
                components: [new ActionRowBuilder().addComponents(roleSelectMenu)]
            });
            break;

        case 'setup_step_role':
            config.roleId = values[0];
            saveConfig(guildId, config);

            const logSelectMenu = new StringSelectMenuBuilder()
                .setCustomId('setup_step_log')
                .setPlaceholder('📋 Log kanalını seçin')
                .addOptions(
                    interaction.guild.channels.cache
                        .filter(channel => channel.type === 0)
                        .first(25)
                        .map(channel => ({
                            label: `# ${channel.name}`,
                            value: channel.id,
                            description: 'Log mesajları burada gösterilecek'
                        }))
                );

            const embed2 = new EmbedBuilder()
                .setTitle('📋 Log Kanalı Seçimi')
                .setDescription(`✅ Rol seçildi: <@&${values[0]}>\n\nLog mesajlarının gönderileceği kanalı seçin:`)
                .setColor(0x00AE86);

            await interaction.update({
                embeds: [embed2],
                components: [new ActionRowBuilder().addComponents(logSelectMenu)]
            });
            break;

        case 'setup_step_log':
            config.logChannelId = values[0];
            saveConfig(guildId, config);

            const modal = new ModalBuilder()
                .setCustomId('setup_youtube_info')
                .setTitle('YouTube Kanal Bilgileri');

            const channelInput = new TextInputBuilder()
                .setCustomId('youtube_channel_name')
                .setLabel('YouTube Kanal Adı')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('Örnek: TechChannel TR')
                .setRequired(true);

            const urlInput = new TextInputBuilder()
                .setCustomId('youtube_channel_url')
                .setLabel('YouTube Kanal URL (Opsiyonel)')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('Örnek: https://youtube.com/@techchannel')
                .setRequired(false);

            modal.addComponents(
                new ActionRowBuilder().addComponents(channelInput),
                new ActionRowBuilder().addComponents(urlInput)
            );

            await interaction.showModal(modal);
            break;
    }
}

async function handleModal(interaction) {
    if (interaction.customId === 'setup_youtube_info') {
        const guildId = interaction.guild.id;
        let config = getConfig(guildId);
        
        config.youtubeChannelName = interaction.fields.getTextInputValue('youtube_channel_name');
        config.youtubeChannelUrl = interaction.fields.getTextInputValue('youtube_channel_url') || null;
        config.isActive = true;
        config.setupDate = new Date().toISOString();
        
        saveConfig(guildId, config);

        const successEmbed = new EmbedBuilder()
            .setTitle('✅ Kurulum Tamamlandı!')
            .setDescription('Abone doğrulama sistemi başarıyla kuruldu!')
            .addFields(
                { name: '📺 SS Kanalı', value: `<#${config.ssChannelId}>`, inline: true },
                { name: '🎭 Verilecek Rol', value: `<@&${config.roleId}>`, inline: true },
                { name: '📋 Log Kanalı', value: `<#${config.logChannelId}>`, inline: true },
                { name: '🔗 YouTube Kanalı', value: config.youtubeChannelName, inline: false }
            )
            .setColor(0x00FF00)
            .setFooter({ text: 'Sistem aktif! Kullanıcılar artık SS atabilir.' })
            .setTimestamp();

        await interaction.reply({
            embeds: [successEmbed],
            ephemeral: true
        });

        // Log kanalına bilgilendirme gönder
        const logChannel = interaction.guild.channels.cache.get(config.logChannelId);
        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setTitle('🔧 Sistem Kurulumu')
                .setDescription(`${interaction.user} tarafından abone doğrulama sistemi kuruldu.`)
                .addFields(
                    { name: 'SS Kanalı', value: `<#${config.ssChannelId}>` },
                    { name: 'Verilecek Rol', value: `<@&${config.roleId}>` },
                    { name: 'YouTube Kanalı', value: config.youtubeChannelName }
                )
                .setColor(0x00AE86)
                .setTimestamp();

            await logChannel.send({ embeds: [logEmbed] });
        }
    }
}