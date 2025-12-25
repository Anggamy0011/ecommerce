const { sequelize } = require('../src/models');

async function checkTimestamps() {
    try {
        const [columns] = await sequelize.query("DESCRIBE products");

        console.log('📋 All columns in products table:\n');
        columns.forEach(col => {
            console.log(`   ${col.Field}`);
        });

        // Check for timestamp columns
        const timestampColumns = columns.filter(col =>
            col.Field.toLowerCase().includes('created') ||
            col.Field.toLowerCase().includes('updated') ||
            col.Field.toLowerCase().includes('time')
        );

        console.log('\n⏰ Timestamp-related columns:');
        timestampColumns.forEach(col => {
            console.log(`   ${col.Field.padEnd(20)} ${col.Type}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkTimestamps();
