const axios = require("axios");

const sendWhatsAppMessage = async (to, message) => {
  try {
    // ✅ Check apakah FONNTE_TOKEN tersedia
    if (!process.env.FONNTE_TOKEN) {
      console.log(`⚠️ FONNTE_TOKEN tidak ditemukan. WhatsApp notification ke ${to} di-skip.`);
      console.log(`📱 Pesan yang seharusnya dikirim: ${message}`);
      return;
    }

    const data = {
      target: to,
      message: message,
      countryCode: "62", // optional
    };

    const response = await axios.post("https://api.fonnte.com/send", data, {
      headers: {
        Authorization: process.env.FONNTE_TOKEN,
      },
    });

    console.log(`✅ WA Fonnte terkirim ke ${to}:`, response.data);
  } catch (error) {
    console.error("❌ Gagal kirim WA Fonnte:", error?.response?.data || error.message);
  }
};

module.exports = sendWhatsAppMessage;