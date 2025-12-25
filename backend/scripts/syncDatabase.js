const { sequelize } = require('../src/models');

async function syncDatabase() {
  try {
    console.log('🔄 Starting database synchronization...');

    // Force sync to create all tables (this will drop existing tables if they exist)
    // Note: Use with caution in development only!
    await sequelize.sync({ force: true });

    console.log('✅ Database synchronized successfully!');
    console.log('\n📊 Tables created:');

    // List all tables
    const [results] = await sequelize.query("SHOW TABLES");
    results.forEach(row => {
      console.log(`   - ${Object.values(row)[0]}`);
    });

  } catch (error) {
    console.error('❌ Failed to synchronize database:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

syncDatabase();