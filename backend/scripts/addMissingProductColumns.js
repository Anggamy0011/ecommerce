const { sequelize } = require('../src/models');

async function addMissingColumns() {
    try {
        console.log('🔧 Adding missing columns to products table...\n');

        // Add is_active column
        try {
            await sequelize.query(`
        ALTER TABLE products 
        ADD COLUMN is_active TINYINT(1) DEFAULT 1
      `);
            console.log('✅ Added column: is_active');
        } catch (error) {
            if (error.message.includes('Duplicate column')) {
                console.log('ℹ️  Column is_active already exists');
            } else {
                throw error;
            }
        }

        // Add sku column
        try {
            await sequelize.query(`
        ALTER TABLE products 
        ADD COLUMN sku VARCHAR(255) UNIQUE
      `);
            console.log('✅ Added column: sku');
        } catch (error) {
            if (error.message.includes('Duplicate column')) {
                console.log('ℹ️  Column sku already exists');
            } else {
                throw error;
            }
        }

        // Add weight column
        try {
            await sequelize.query(`
        ALTER TABLE products 
        ADD COLUMN weight DECIMAL(8, 2) DEFAULT 1000
      `);
            console.log('✅ Added column: weight');
        } catch (error) {
            if (error.message.includes('Duplicate column')) {
                console.log('ℹ️  Column weight already exists');
            } else {
                throw error;
            }
        }

        // Add deletedAt column for soft delete
        try {
            await sequelize.query(`
        ALTER TABLE products 
        ADD COLUMN deletedAt DATETIME NULL
      `);
            console.log('✅ Added column: deletedAt (for soft delete)');
        } catch (error) {
            if (error.message.includes('Duplicate column')) {
                console.log('ℹ️  Column deletedAt already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed!');

        // Show updated structure
        const [columns] = await sequelize.query("DESCRIBE products");
        console.log('\n📋 Updated products table structure:');
        columns.forEach(col => {
            console.log(`   ${col.Field.padEnd(20)} ${col.Type.padEnd(20)}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await sequelize.close();
    }
}

addMissingColumns();
