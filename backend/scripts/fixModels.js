// Script to fix all Sequelize models to add tableName and timestamp config
const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, '../src/models');

// Models that are already fixed
const fixedModels = ['user.js', 'device.js', 'otp.js', 'order.js', 'orderItem.js', 'payment.js', 'product.js', 'category.js'];

// Simple models that just need tableName and timestamps
const simpleModelFixes = {
    'cart.js': 'carts',
    'cartItem.js': 'cartitems',
    'booking.js': 'bookings',
    'bookingPayment.js': 'bookingpayments',
    'color.js': 'colors',
    'storage.js': 'storages',
    'tag.js': 'tags',
    'technician.js': 'technicians',
    'serviceType.js': 'service_types',
    'productImage.js': 'productimages',
    'productColor.js': 'productcolors',
    'productStorage.js': 'productstorages',
    'productTag.js': 'producttags',
    'blog.js': 'blogs',
    'blogContent.js': 'blog_contents'
};

console.log('🔧 Checking models that need fixing...\n');

Object.entries(simpleModelFixes).forEach(([filename, tableName]) => {
    const filePath = path.join(modelsDir, filename);

    if (!fs.existsSync(filePath)) {
        console.log(`⚠️  ${filename} not found, skipping`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');

    // Check if already has tableName config
    if (content.includes(`tableName: '${tableName}'`)) {
        console.log(`✅ ${filename} already fixed`);
        return;
    }

    // Find the closing of sequelize.define
    const defineMatch = content.match(/sequelize\.define\([^,]+,\s*{[\s\S]*?}\s*,?\s*{?/);

    if (!defineMatch) {
        console.log(`❌ ${filename} - couldn't find define pattern`);
        return;
    }

    // Check if there's already a config object
    const hasConfigObject = content.match(/sequelize\.define\([^,]+,\s*{[\s\S]*?}\s*,\s*{/);

    if (hasConfigObject) {
        // Add to existing config
        content = content.replace(
            /}\s*\);/,
            `}, {\n  tableName: '${tableName}',\n  timestamps: true,\n  createdAt: 'createdAt',\n  updatedAt: 'updatedAt'\n});`
        );
    } else {
        // Add new config object
        content = content.replace(
            /}\s*\);/,
            `}, {\n  tableName: '${tableName}',\n  timestamps: true,\n  createdAt: 'createdAt',\n  updatedAt: 'updatedAt'\n});`
        );
    }

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed ${filename} -> tableName: '${tableName}'`);
});

console.log('\n✨ Model fixing complete!');
