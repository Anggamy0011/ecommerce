const axios = require('axios');

/**
 * Script untuk test apakah webhook endpoint bisa diakses via ngrok
 */

const NGROK_WEBHOOK_URL = 'https://separably-proindustrial-noreen.ngrok-free.dev/api/confirmPayment';

async function testWebhook() {
    console.log('🧪 Testing Ngrok Webhook Endpoint...');
    console.log(`📍 URL: ${NGROK_WEBHOOK_URL}\n`);

    // Simulasi payload dari Xendit
    const testPayload = {
        id: 'test-invoice-id-123',
        external_id: 'ORDER-999-test-uuid',
        status: 'PAID',
        amount: 100000,
        payment_method: 'BANK_TRANSFER',
        payment_channel: 'BCA',
        paid_at: new Date().toISOString()
    };

    try {
        console.log('📤 Mengirim test webhook...');
        const response = await axios.post(NGROK_WEBHOOK_URL, testPayload, {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Xendit-Webhook-Test'
            },
            timeout: 10000
        });

        console.log('✅ Webhook endpoint BERHASIL diakses!');
        console.log('📊 Response Status:', response.status);
        console.log('📦 Response Data:', response.data);
        console.log('\n✨ Ngrok webhook sudah siap digunakan!');
        console.log('👉 Sekarang set URL ini di Xendit Dashboard');

    } catch (error) {
        console.error('❌ Gagal mengakses webhook endpoint');

        if (error.code === 'ECONNREFUSED') {
            console.error('   → Backend tidak running atau ngrok tidak aktif');
        } else if (error.code === 'ENOTFOUND') {
            console.error('   → URL ngrok tidak valid atau sudah expired');
        } else if (error.response) {
            console.error('   → Status:', error.response.status);
            console.error('   → Data:', error.response.data);
        } else {
            console.error('   → Error:', error.message);
        }

        console.log('\n🔍 Troubleshooting:');
        console.log('   1. Pastikan backend running (npm run dev)');
        console.log('   2. Pastikan ngrok masih aktif');
        console.log('   3. Cek apakah URL ngrok masih sama');
    }
}

testWebhook();
