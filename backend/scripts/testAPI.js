const axios = require('axios');

async function testAPI() {
    try {
        console.log('🧪 Testing API Endpoints...\n');

        const baseURL = 'http://localhost:4000';

        // Test 1: Get all products
        console.log('1️⃣ Testing GET /api/admin/products');
        try {
            const response = await axios.get(`${baseURL}/api/admin/products`);
            console.log(`   Status: ${response.status}`);
            console.log(`   Total products: ${response.data.products?.length || 0}`);

            if (response.data.products && response.data.products.length > 0) {
                console.log(`   First product: ${response.data.products[0].name}`);
            } else {
                console.log('   ⚠️ No products returned!');
            }
        } catch (error) {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
        }

        // Test 2: Get categories
        console.log('\n2️⃣ Testing GET /api/admin/categories');
        try {
            const response = await axios.get(`${baseURL}/api/admin/categories`);
            console.log(`   Status: ${response.status}`);
            console.log(`   Total categories: ${response.data.categories?.length || 0}`);
        } catch (error) {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
        }

        // Test 3: Database connection
        console.log('\n3️⃣ Testing database connection via Sequelize');
        const { sequelize } = require('../src/models');
        await sequelize.authenticate();
        console.log('   ✅ Database connection OK');

        const [result] = await sequelize.query('SELECT COUNT(*) as count FROM products');
        console.log(`   Products in DB: ${result[0].count}`);

        await sequelize.close();

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
    }
}

testAPI();
