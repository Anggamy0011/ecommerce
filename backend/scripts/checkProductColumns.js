const { sequelize } = require('../src/models');

async function checkProductColumns() {
    try {
        console.log('🔍 Checking products table columns...\n');

        const [columns] = await sequelize.query("DESCRIBE products");

        console.log('📋 Columns in products table:');
        columns.forEach(col => {
            console.log(`   ${col.Field.padEnd(20)} ${col.Type.padEnd(20)} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL    '} ${col.Key || ''}`);
        });

        // Check if is_active exists
        const hasIsActive = columns.some(col => col.Field === 'is_active');
        console.log(`\n${hasIsActive ? '✅' : '❌'} Column 'is_active' exists: ${hasIsActive}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkProductColumns();
