const axios = require('axios');
const { Order, Payment } = require('../models');
require('dotenv').config();

// Script untuk memalsukan Webhook Xendit ke localhost
// Guna: Agar status order berubah jadi "Paid/Processing" tanpa harus deploy atau pakai ngrok

async function simulateWebhook() {
    const orderId = process.argv[2];
    if (!orderId) {
        console.log("❌ Harap masukkan Order ID!");
        console.log("Usage: node src/scripts/simulate-webhook.js <ORDER_ID>");
        process.exit(1);
    }

    // Cari payment terkait order ini
    const payment = await Payment.findOne({ where: { order_id: orderId } });

    if (!payment) {
        console.error(`❌ Payment untuk Order #${orderId} tidak ditemukan.`);
        process.exit(1);
    }

    if (!payment.transaction_id) {
        console.error("❌ Order ini belum memiliki Invoice Xendit (transaction_id kosong).");
        process.exit(1);
    }

    console.log(`🚀 Mengirim webhook palsu untuk Order #${orderId}`);
    console.log(`   Invoice ID (Xendit): ${payment.transaction_id}`);

    try {
        const payload = {
            id: payment.transaction_id, // ID Invoice Xendit yang asli
            external_id: `ORDER-${orderId}-SIMULATION`,
            status: "PAID",
            amount: payment.amount || 50000,
            payment_method: "BANK_TRANSFER",
            payment_channel: "BCA",
            paid_at: new Date().toISOString()
        };

        // Tembak endpoint webhook local
        const webhookUrl = "http://localhost:4000/api/confirmPayment"; // Sesuaikan route Anda!

        // Cek route dari code user (backend/src/routes/paymentRoutes.js atau index.js)
        // asumsi /api/confirmPayment sesuai dokumen

        const response = await axios.post(webhookUrl, payload);
        console.log("✅ Webhook sukses dikirim!", response.data);
        console.log("👉 Cek status order di database/frontend sekarang.");

    } catch (error) {
        console.error("❌ Gagal mengirim webhook:", error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error("   Tip: Pastikan server backend berjalan (npm run dev)");
        }
    }
}

simulateWebhook();
