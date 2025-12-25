const axios = require('axios');

async function detailedTest() {
    try {
        console.log('🧪 Detailed API Test\n');

        const baseURL = 'http://localhost:4000';

        console.log('Testing GET /api/user/products');
        const response = await axios.get(`${baseURL}/api/user/products`);

        console.log(`✅ Status: ${response.status}`);
        console.log(`📊 Response data:`, JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.error(`❌ Error: ${error.response?.status || error.message}`);
        console.error(`Response:`, JSON.stringify(error.response?.data, null, 2));
    }
}

detailedTest();
