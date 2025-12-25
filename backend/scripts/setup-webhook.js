const { execSync } = require('child_process');
const axios = require('axios');
require('dotenv').config();

async function setupXenditWebhook() {
  try {
    console.log('🚀 Setting up Xendit Webhook...\n');

    // Get ngrok URL
    console.log('1. Getting ngrok URL...');
    const ngrokUrl = execSync('curl -s http://127.0.0.1:4040/api/tunnels/cmdline', { encoding: 'utf8' })
      .match(/https:\/\/[^"]*\.ngrok[^"]*/)?.[0]?.split('"')?.[0] ||
      execSync('curl -s http://127.0.0.1:4040/api/tunnels', { encoding: 'utf8' })
      .match(/https:\/\/[^"]*\.ngrok[^"]*/)?.[0] || '';

    if (!ngrokUrl) {
      console.error('❌ Ngrok is not running! Please start ngrok first:');
      console.error('   ngrok http 4000');
      return;
    }

    console.log(`✅ Ngrok URL found: ${ngrokUrl}`);

    // Construct webhook URL
    const webhookUrl = `${ngrokUrl}/api/confirmPayment`;
    console.log(`\n2. Webhook URL: ${webhookUrl}`);

    // Instructions for manual setup
    console.log('\n📋 Setup Instructions:');
    console.log('1. Login to Xendit Dashboard: https://dashboard.xendit.co/');
    console.log('2. Go to Settings → Webhooks');
    console.log('3. Add new webhook for "Invoice Paid"');
    console.log(`4. Set callback URL to: ${webhookUrl}`);
    console.log('5. Save configuration\n');

    // Test webhook endpoint
    console.log('3. Testing webhook endpoint...');
    try {
      const response = await axios.post(webhookUrl, {
        id: 'test-invoice-id',
        external_id: 'ORDER-TEST-123',
        status: 'PAID',
        payment_method: 'TEST'
      });
      console.log('✅ Webhook endpoint is accessible!');
    } catch (error) {
      console.error('❌ Webhook endpoint error:', error.message);
    }

    // Create test script
    console.log('\n4. Creating test script...');
    const testScript = `
const axios = require('axios');

async function testWebhook() {
  const testPayload = {
    id: 'test-invoice-id',
    external_id: 'ORDER-TEST-123',
    status: 'PAID',
    payment_method: 'BANK_TRANSFER',
    payment_channel: 'BCA',
    paid_amount: 100000
  };

  try {
    const response = await axios.post('${webhookUrl}', testPayload);
    console.log('✅ Test webhook sent successfully!');
    console.log('Response:', response.data);
  } catch (error) {
    console.error('❌ Test webhook failed:', error.message);
  }
}

testWebhook();
`;

    require('fs').writeFileSync('test-webhook.js', testScript);
    console.log('✅ Test script created: test-webhook.js');
    console.log('\n📝 Next Steps:');
    console.log('1. Setup webhook URL in Xendit dashboard');
    console.log('2. Run: node test-webhook.js');
    console.log('3. Check backend logs for webhook processing');
    console.log('4. Test with real payment via Xendit');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

setupXenditWebhook();