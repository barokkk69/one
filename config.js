module.exports = {
    // --- TELEGRAM SETTINGS ---
    botToken: "8581665920:AAFj6taNZZNbWC5Y0JxlTRrRwsrKDY8FFdQ",
    ownerId: 5894696119,
    ownerName: "picung",
    ownerWa: "Tidak ada",
    ownerUser: "@sipicung",
    botName: "pteroqbot",
    startPhoto: "https://files.catbox.moe/fdm5e5.jpg",
    startAudio: "https://files.catbox.moe/1u42o5.mp3",
    startAudioCaption: "Gas Order Abangkuh",
    testimoniChannel: "@tokopicung",
    
    // --- Nokos Setting ( Rumah Otp )
    RUMAHOTP: "otp_iAFQitfRuRYRuKf",
    UNTUNG_NOKOS: 500,
    UNTUNG_DEPOSIT: 500,
    ppthumb: "https://files.catbox.moe/fdm5e5.jpg",

    // --- PAYMENT ORKUT ---
    payment: {
        apikey: "ubot",
        username: "hendryawn",
        token: "2331655:Jwy647hcDmfvsWFdgz2YuPLRHSOG5pxM"
    },
    
    // Tambahkan di dalam module.exports, di bawah payment duitku/atlantic
    
    // --- PAYMENT PAKASIR ---
    payment_pakasir: {
        project: "panel", // Ganti dengan Project ID Pakasir
        apiKey: "riuH0xj3C97mOkbLxmfE5WKjeY9zCoTb",      // Ganti dengan API Key Pakasir
    },
    
    // Tambahkan di dalam module.exports, di bagian // --- PAYMENT ORKUT --- atau buat bagian baru
    
    // --- PAYMENT DUITKU ---
    payment_duitku: {
        merchantCode: "D20182", // Ganti dengan Merchant Code Anda
        apiKey: "caa4719cecc7354ad8671daf42a44d82", // Ganti dengan API Key Anda
    },

    // --- PAYMENT ATLANTIC ---
    ApikeyAtlantic: "CfMXjK0CxMfyeIc3uJnAELWgFUSC9xqo6anX0kIYYDqfB7lIqrKXQeZKjoPz42SYYoGIXg20HPRTdkpMJQyduyqr2PKCP7uZEbA9",
    wd_balance: {
        bank_code: "DANA", // DANA, BCA, BRI, dll
        destination_number: "081230305611",
        destination_name: "VICTOR ADI TJANDRA",
    },
    
    // --- Qris Manual Setting ---
    manualQrisPhoto: "https://files.catbox.moe/orwja1.png",
    
    // --- Vps Setting ---
    ApiDO1: "digitalocean_api_key_lu", // ganti api do lu
    hargaVPS: {
       low: {
        "2c2": 20000,
        "4c2": 35000,
        "8c4": 60000,
        "16c4": 90000,
        "16c8": 120000
      },
       medium: {
        "2c2": 25000,
        "4c2": 40000,
        "8c4": 65000,
        "16c4": 95000,
        "16c8": 125000
      },
       high: {
        "2c2": 50000,
        "4c2": 75000,
        "8c4": 100000,
        "16c4": 130000,
        "16c8": 150000
    }
  },
    // --- Fix Error Setting
    USER_LIMIT: 3,
    GEMINI_API_KEY: "AIzaSyB47adRUMkO-Yn_MOcOZBDV0PFIpzqKBy4",
    
    // --- PTERODACTYL PANEL ---
    panel: {
        domain: "https://alergi-sus.miunst.site",
        apikey: "ptla_4tkfk2pgUng5tILY1MW3RNmDBBOs6e7yBRvIrHuye",
        nestId: 5,
        eggId: 15,
        locationId: 1,
        startup: "npm start",
        image: "ghcr.io/parkervcp/yolks:nodejs_23"
    },

    // --- HARGA PANEL ---
    hargaPanel: {
        unlimited: 4000,
        perGB: 1000,  
    }
};