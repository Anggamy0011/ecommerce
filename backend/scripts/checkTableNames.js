const { sequelize } = require('../src/models');

async function checkTableNames() {
    try {
        console.log('🔍 Checking actual table names in database...\n');

        const [tables] = await sequelize.query("SHOW TABLES");

        console.log('📊 All tables in database:');
        tables.forEach(row => {
            const tableName = Object.values(row)[0];
            console.log(`   - ${tableName}`);
        });

        // Check specific tables
        console.log('\n🔎 Checking if specific tables exist:');
        const tableNames = tables.map(row => Object.values(row)[0]);

        const requiredTables = ['products', 'Products', 'categories', 'Categories', 'productimages', 'ProductImages'];
        requiredTables.forEach(table => {
            const exists = tableNames.includes(table);
            console.log(`   ${exists ? '✅' : '❌'} ${table}: ${exists ? 'EXISTS' : 'NOT FOUND'}`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await sequelize.close();
    }
}

checkTableNames();
