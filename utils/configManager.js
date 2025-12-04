const fs = require('fs');
const path = require('path');

const configDir = path.join(__dirname, '..', 'config');
const configFile = path.join(configDir, 'guilds.json');

// Config klasörünü oluştur
if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
}

// Config dosyasını oluştur
if (!fs.existsSync(configFile)) {
    fs.writeFileSync(configFile, '{}', 'utf8');
}

/**
 * Sunucu konfigürasyonunu yükle
 * @param {string} guildId - Sunucu ID'si
 * @returns {Object|null} Konfigürasyon objesi
 */
function getConfig(guildId) {
    try {
        const data = fs.readFileSync(configFile, 'utf8');
        const configs = JSON.parse(data);
        return configs[guildId] || null;
    } catch (error) {
        console.error('Config okuma hatası:', error);
        return null;
    }
}

/**
 * Sunucu konfigürasyonunu kaydet
 * @param {string} guildId - Sunucu ID'si
 * @param {Object} config - Konfigürasyon objesi
 */
function saveConfig(guildId, config) {
    try {
        let configs = {};
        
        if (fs.existsSync(configFile)) {
            const data = fs.readFileSync(configFile, 'utf8');
            configs = JSON.parse(data);
        }
        
        configs[guildId] = {
            ...configs[guildId],
            ...config,
            lastUpdated: new Date().toISOString()
        };
        
        fs.writeFileSync(configFile, JSON.stringify(configs, null, 2), 'utf8');
        console.log(`✅ Config kaydedildi: ${guildId}`);
        
    } catch (error) {
        console.error('Config kaydetme hatası:', error);
    }
}

/**
 * Sunucu konfigürasyonunu sil
 * @param {string} guildId - Sunucu ID'si
 */
function deleteConfig(guildId) {
    try {
        if (fs.existsSync(configFile)) {
            const data = fs.readFileSync(configFile, 'utf8');
            const configs = JSON.parse(data);
            
            if (configs[guildId]) {
                delete configs[guildId];
                fs.writeFileSync(configFile, JSON.stringify(configs, null, 2), 'utf8');
                console.log(`🗑️ Config silindi: ${guildId}`);
            }
        }
    } catch (error) {
        console.error('Config silme hatası:', error);
    }
}

/**
 * Tüm konfigürasyonları getir
 * @returns {Object} Tüm konfigürasyonlar
 */
function getAllConfigs() {
    try {
        if (fs.existsSync(configFile)) {
            const data = fs.readFileSync(configFile, 'utf8');
            return JSON.parse(data);
        }
        return {};
    } catch (error) {
        console.error('Tüm config\'ları okuma hatası:', error);
        return {};
    }
}

module.exports = {
    getConfig,
    saveConfig,
    deleteConfig,
    getAllConfigs
};