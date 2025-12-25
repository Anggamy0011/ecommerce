const axios = require('axios');

// Script untuk test webhook secara manual
// Gunakan ini untuk memastikan endpoint webhook berfungsi

async function testWebhook() {
    const orderId = process.argv[2];

    if (!orderId) {
        console.log("❌ Harap masukkan Order ID!");
        console.log("Usage: node src/scripts/test-webhook-endpoint.js <ORDER_ID>");
        console.log("Contoh: node src/scripts/test-webhook-endpoint.js 89");
        process.exit(1);
    }

    console.log(`🧪 Testing webhook endpoint untuk Order #${orderId}...`);

    try {
        // Simulasi payload dari Xendit
        const payload = {
            id: `test-invoice-${Date.now()}`,
            external_id: `ORDER-${orderId}-TEST`,
            status: "PAID",
            amount: 100000,
            payment_method: "BANK_TRANSFER",
            payment_channel: "BCA",
            paid_at: new Date().toISOString()
        };

        console.log("📤 Mengirim payload:", JSON.stringify(payload, null, 2));

        const response = await axios.post("http://localhost:4000/api/confirmPayment", payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log("✅ Response dari webhook:", response.data);
        console.log("✅ Status Code:", response.status);
        console.log("\n👉 Cek terminal backend untuk melihat log detail!");
        console.log("👉 Cek database untuk memastikan status order berubah!");

    } catch (error) {
        console.error("❌ Error:", error.message);
        if (error.response) {
            console.error("Response data:", error.response.data);
            console.error("Status code:", error.response.status);
        }
        if (error.code === 'ECONNREFUSED') {
            console.error("\n💡 Tip: Pastikan backend server berjalan (npm run dev)");
        }
    }
}

testWebhook();
