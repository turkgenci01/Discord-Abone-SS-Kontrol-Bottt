const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`🤖 ${client.user.tag} hazır!`);
        console.log(`📊 ${client.guilds.cache.size} sunucuda aktif`);
        console.log(`👥 ${client.users.cache.size} kullanıcıya hizmet veriyor`);
        
        // Slash komutlarını kaydet
        client.application.commands.set(
            client.commands.map(command => command.data.toJSON())
        );
        
        console.log('✅ Slash komutları başarıyla kaydedildi!');
    },
};