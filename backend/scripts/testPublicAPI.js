const axios = require('axios');

async function testPublicAPI() {
    try {
        console.log('🧪 Testing PUBLIC API Endpoints...\n');

        const baseURL = 'http://localhost:4000';

        // Test 1: Get all products (PUBLIC - no auth required)
        console.log('1️⃣ Testing GET /api/user/products (PUBLIC)');
        try {
            const response = await axios.get(`${baseURL}/api/user/products`);
            console.log(`   ✅ Status: ${response.status}`);
            console.log(`   Total products: ${response.data.products?.length || 0}`);

            if (response.data.products && response.data.products.length > 0) {
                console.log(`\n   📦 Sample products:`);
                response.data.products.slice(0, 3).forEach((product, index) => {
                    console.log(`      ${index + 1}. ${product.name}`);
                    console.log(`         Price: Rp ${product.price}`);
                    console.log(`         Stock: ${product.stock}`);
                    console.log(`         Category: ${product.Category?.name || 'N/A'}`);
                });
            } else {
                console.log('   ⚠️ No products returned!');
            }
        } catch (error) {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
            if (error.response?.data) {
                console.log(`   Details: ${JSON.stringify(error.response.data)}`);
            }
        }

        // Test 2: Get categories (PUBLIC)
        console.log('\n2️⃣ Testing GET /api/user/categories (PUBLIC)');
        try {
            const response = await axios.get(`${baseURL}/api/user/categories`);
            console.log(`   ✅ Status: ${response.status}`);
            console.log(`   Total categories: ${response.data.categories?.length || 0}`);

            if (response.data.categories && response.data.categories.length > 0) {
                console.log(`   Categories: ${response.data.categories.map(c => c.name).join(', ')}`);
            }
        } catch (error) {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
        }

        // Test 3: Get specific product
        console.log('\n3️⃣ Testing GET /api/user/products/1 (PUBLIC)');
        try {
            const response = await axios.get(`${baseURL}/api/user/products/1`);
            console.log(`   ✅ Status: ${response.status}`);
            console.log(`   Product: ${response.data.product?.name || 'N/A'}`);
        } catch (error) {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
        }

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
    }
}

testPublicAPI();
