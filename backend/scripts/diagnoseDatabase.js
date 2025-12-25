const { sequelize } = require('../src/models');

async function diagnose() {
    try {
        console.log('='.repeat(60));
        console.log('DATABASE DIAGNOSTIC REPORT');
        console.log('='.repeat(60));

        // 1. Check connection
        await sequelize.authenticate();
        console.log('\n✅ Database connection: OK');
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   Host: ${process.env.DB_HOST}`);

        // 2. Check products table structure
        console.log('\n📋 Products Table Structure:');
        const [columns] = await sequelize.query("DESCRIBE products");
        const columnNames = columns.map(col => col.Field);
        console.log(`   Columns: ${columnNames.join(', ')}`);

        // 3. Count products
        const [countResult] = await sequelize.query("SELECT COUNT(*) as total FROM products");
        const totalProducts = countResult[0].total;
        console.log(`\n📊 Total Products: ${totalProducts}`);

        // 4. Count categories
        const [catResult] = await sequelize.query("SELECT COUNT(*) as total FROM categories");
        console.log(`📁 Total Categories: ${catResult[0].total}`);

        // 5. Count product images
        const [imgResult] = await sequelize.query("SELECT COUNT(*) as total FROM productimages");
        console.log(`🖼️  Total Product Images: ${imgResult[0].total}`);

        // 6. Check if products have categories
        const [productsWithCat] = await sequelize.query(`
      SELECT COUNT(*) as total 
      FROM products p 
      INNER JOIN categories c ON p.category_id = c.id
    `);
        console.log(`🔗 Products with valid categories: ${productsWithCat[0].total}`);

        // 7. Sample products
        if (totalProducts > 0) {
            console.log('\n📦 Sample Products (first 3):');
            const [samples] = await sequelize.query(`
        SELECT p.id, p.name, p.price, p.stock, c.name as category
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LIMIT 3
      `);

            samples.forEach((product, index) => {
                console.log(`\n   ${index + 1}. ${product.name}`);
                console.log(`      ID: ${product.id}`);
                console.log(`      Category: ${product.category || 'N/A'}`);
                console.log(`      Price: Rp ${product.price}`);
                console.log(`      Stock: ${product.stock}`);
            });
        } else {
            console.log('\n⚠️  WARNING: No products found in database!');
        }

        console.log('\n' + '='.repeat(60));
        console.log('DIAGNOSIS COMPLETE');
        console.log('='.repeat(60));

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        await sequelize.close();
    }
}

diagnose();
