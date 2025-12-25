const { sequelize } = require('../src/models');

async function checkStructure() {
    try {
        console.log('🔍 Checking products table structure...\n');

        // Describe products table
        const [columns] = await sequelize.query("DESCRIBE products");

        console.log('📋 Products table columns:');
        columns.forEach(col => {
            console.log(`   - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? `[${col.Key}]` : ''}`);
        });

        // Check total products
        const [productCount] = await sequelize.query("SELECT COUNT(*) as total FROM products");
        console.log(`\n📊 Total products: ${productCount[0].total}`);

        // Get sample products with only existing columns
        const [products] = await sequelize.query(`
      SELECT * FROM products LIMIT 5
    `);

        if (products.length > 0) {
            console.log('\n📦 Sample products:');
            console.log(JSON.stringify(products, null, 2));
        } else {
            console.log('\n⚠️ No products found in database!');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkStructure();
