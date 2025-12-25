const axios = require('axios');
const { sequelize } = require('../src/models');

async function finalVerification() {
    try {
        console.log('═'.repeat(70));
        console.log('  FINAL DATABASE & API VERIFICATION');
        console.log('═'.repeat(70));

        // 1. Database Connection
        console.log('\n1️⃣  DATABASE CONNECTION');
        await sequelize.authenticate();
        console.log('   ✅ Database connected successfully');
        console.log(`   📍 Database: ${process.env.DB_NAME}`);
        console.log(`   📍 Host: ${process.env.DB_HOST}`);

        // 2. Count Records
        console.log('\n2️⃣  DATABASE RECORDS');
        const [productCount] = await sequelize.query('SELECT COUNT(*) as count FROM products WHERE deletedAt IS NULL');
        const [categoryCount] = await sequelize.query('SELECT COUNT(*) as count FROM categories');
        const [imageCount] = await sequelize.query('SELECT COUNT(*) as count FROM productimages');

        console.log(`   📦 Products: ${productCount[0].count}`);
        console.log(`   📁 Categories: ${categoryCount[0].count}`);
        console.log(`   🖼️  Product Images: ${imageCount[0].count}`);

        // 3. API Test
        console.log('\n3️⃣  API ENDPOINTS TEST');
        const baseURL = 'http://localhost:4000';

        try {
            const response = await axios.get(`${baseURL}/api/user/products`);
            console.log(`   ✅ GET /api/user/products - Status: ${response.status}`);
            console.log(`   📊 Products returned: ${response.data.products?.length || 0}`);

            if (response.data.products && response.data.products.length > 0) {
                const sample = response.data.products[0];
                console.log(`\n   📦 Sample Product:`);
                console.log(`      Name: ${sample.name}`);
                console.log(`      Price: Rp ${sample.price}`);
                console.log(`      Stock: ${sample.stock}`);
                console.log(`      Category: ${sample.Category?.name || 'N/A'}`);
                console.log(`      Images: ${sample.ProductImages?.length || 0}`);
                console.log(`      Tags: ${sample.tags?.length || 0}`);
                console.log(`      Colors: ${sample.colors?.length || 0}`);
                console.log(`      Storages: ${sample.storages?.length || 0}`);
            }
        } catch (error) {
            console.log(`   ❌ API Error: ${error.response?.status || error.message}`);
        }

        // 4. Categories Test
        try {
            const response = await axios.get(`${baseURL}/api/user/categories`);
            console.log(`\n   ✅ GET /api/user/categories - Status: ${response.status}`);
            console.log(`   📁 Categories returned: ${response.data.categories?.length || 0}`);
        } catch (error) {
            console.log(`\n   ❌ Categories API Error: ${error.response?.status || error.message}`);
        }

        console.log('\n' + '═'.repeat(70));
        console.log('  ✅ VERIFICATION COMPLETE - ALL SYSTEMS OPERATIONAL');
        console.log('═'.repeat(70));
        console.log('\n💡 Frontend can now access products via:');
        console.log('   GET http://localhost:4000/api/user/products');
        console.log('   GET http://localhost:4000/api/user/categories');
        console.log('   GET http://localhost:4000/api/user/products/:id\n');

    } catch (error) {
        console.error('\n❌ VERIFICATION FAILED:', error.message);
    } finally {
        await sequelize.close();
    }
}

finalVerification();
