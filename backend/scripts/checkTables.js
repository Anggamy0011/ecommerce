const { sequelize } = require('../src/models');

async function checkTables() {
  try {
    console.log('🔍 Checking existing tables in database...');

    const [results] = await sequelize.query("SHOW TABLES");

    console.log(`\n📊 Found ${results.length} tables:`);
    results.forEach(row => {
      console.log(`   - ${Object.values(row)[0]}`);
    });

    // Check if cart table exists
    const cartTableExists = results.some(row => Object.values(row)[0] === 'carts' || Object.values(row)[0] === 'cart');
    console.log(`\n✅ Cart table exists: ${cartTableExists ? 'YES' : 'NO'}`);

  } catch (error) {
    console.error('❌ Error checking tables:', error);
  } finally {
    await sequelize.close();
  }
}

checkTables();