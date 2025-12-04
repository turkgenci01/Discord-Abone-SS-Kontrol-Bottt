const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits } = require('discord.js');
const { saveConfig, getConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('abone-kur')
        .setDescription('YouTube abone doğrulama sistemini kurar')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('🔧 Abone Doğrulama Sistemi Kurulumu')
            .setDescription('Aşağıdaki adımları takip ederek sistemi kuralım!')
            .addFields(
                { name: '1️⃣ İlk Adım', value: 'Abone SS\'lerinin atılacağı kanalı seçin', inline: false },
                { name: '2️⃣ İkinci Adım', value: 'Verilecek rolü seçin', inline: false },
                { name: '3️⃣ Üçüncü Adım', value: 'Log kanalını seçin', inline: false },
                { name: '4️⃣ Son Adım', value: 'YouTube kanal bilgilerini girin', inline: false }
            )
            .setColor(0x00AE86)
            .setFooter({ text: 'Kurulum süreci başlatılıyor...' })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('setup_step_channel')
            .setPlaceholder('📺 Abone SS kanalını seçin')
            .addOptions(
                interaction.guild.channels.cache
                    .filter(channel => channel.type === 0) // Text channels
                    .first(25)
                    .map(channel => ({
                        label: `# ${channel.name}`,
                        value: channel.id,
                        description: `${channel.topic || 'Açıklama yok'}`
                    }))
            );

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true
        });
    }
};