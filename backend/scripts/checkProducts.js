const { sequelize } = require('../src/models');

async function checkProducts() {
    try {
        console.log('🔍 Checking products in database...\n');

        // Check total products
        const [productCount] = await sequelize.query("SELECT COUNT(*) as total FROM products");
        console.log(`📊 Total products: ${productCount[0].total}`);

        // Check products with details
        const [products] = await sequelize.query(`
      SELECT 
        p.id, 
        p.name, 
        p.price, 
        p.stock, 
        p.is_active,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LIMIT 10
    `);

        if (products.length > 0) {
            console.log('\n📦 Sample products:');
            products.forEach(product => {
                console.log(`   - [${product.id}] ${product.name}`);
                console.log(`     Category: ${product.category_name || 'N/A'}`);
                console.log(`     Price: Rp ${product.price}`);
                console.log(`     Stock: ${product.stock}`);
                console.log(`     Active: ${product.is_active ? 'YES' : 'NO'}`);
                console.log('');
            });
        } else {
            console.log('\n⚠️ No products found in database!');
        }

        // Check categories
        const [categoryCount] = await sequelize.query("SELECT COUNT(*) as total FROM categories");
        console.log(`📁 Total categories: ${categoryCount[0].total}`);

        // Check product images
        const [imageCount] = await sequelize.query("SELECT COUNT(*) as total FROM productimages");
        console.log(`🖼️ Total product images: ${imageCount[0].total}`);

    } catch (error) {
        console.error('❌ Error checking products:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkProducts();
