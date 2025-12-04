const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');

// .env dosyasını yükle
require('dotenv').config();

// Bot client'ı oluştur
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Komutları yükle
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');

if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        }
    }
}

// Event handler'ları yükle
const eventsPath = path.join(__dirname, 'events');

if (fs.existsSync(eventsPath)) {
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    
    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const event = require(filePath);
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        } else {
            client.on(event.name, (...args) => event.execute(...args));
        }
    }
}

// Bot hazır olduğunda
client.once(Events.ClientReady, readyClient => {
    console.log(`✅ ${readyClient.user.tag} başarıyla giriş yaptı!`);
    console.log(`🔧 ${client.guilds.cache.size} sunucuda aktif`);
    
    // Bot durumunu ayarla
    client.user.setActivity('YouTube abonelikleri doğrulanıyor 📺', { type: 3 }); // 3 = WATCHING
});

// Hata yakalama
client.on('error', console.error);
client.on('warn', console.warn);

process.on('unhandledRejection', error => {
    console.error('Yakalanmamış hata:', error);
});

// Bot token'ını kontrol et
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';

if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
    console.error('❌ HATA: Discord bot token\'ı ayarlanmamış!');
    console.log('📝 .env dosyası oluşturun ve DISCORD_BOT_TOKEN=your_token_here ekleyin');
    console.log('🔍 Mevcut token değeri:', BOT_TOKEN ? 'Token var ama geçersiz' : 'Token bulunamadı');
    process.exit(1);
}

console.log('🔑 Token yüklendi, bot başlatılıyor...');

// Botu başlat
client.login(BOT_TOKEN).catch(error => {
    console.error('❌ Bot giriş hatası:', error);
    console.log('💡 Token doğru mu kontrol edin: https://discord.com/developers/applications');
    process.exit(1);
});

module.exports = client;