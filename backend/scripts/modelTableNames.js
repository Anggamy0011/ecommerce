// Script to add tableName to all models
// This ensures Sequelize uses the correct lowercase table names

const models = [
    { file: 'tag.js', modelName: 'Tag', tableName: 'tags' },
    { file: 'color.js', modelName: 'Color', tableName: 'colors' },
    { file: 'storage.js', modelName: 'Storage', tableName: 'storages' },
    { file: 'productTag.js', modelName: 'ProductTag', tableName: 'producttags' },
    { file: 'productColor.js', modelName: 'ProductColor', tableName: 'productcolors' },
    { file: 'productStorage.js', modelName: 'ProductStorage', tableName: 'productstorages' },
    { file: 'user.js', modelName: 'User', tableName: 'users' },
    { file: 'order.js', modelName: 'Order', tableName: 'orders' },
    { file: 'orderItem.js', modelName: 'OrderItem', tableName: 'orderitems' },
    { file: 'cart.js', modelName: 'Cart', tableName: 'carts' },
    { file: 'cartItem.js', modelName: 'CartItem', tableName: 'cartitems' },
    { file: 'payment.js', modelName: 'Payment', tableName: 'payments' },
    { file: 'Wishlist.js', modelName: 'Wishlist', tableName: 'wishlists' },
    { file: 'ProductReview.js', modelName: 'ProductReview', tableName: 'productreviews' },
];

console.log('📋 Models that need tableName configuration:\n');
models.forEach(model => {
    console.log(`   ${model.file.padEnd(20)} -> tableName: '${model.tableName}'`);
});

console.log('\n⚠️ Please manually add tableName to each model file.');
console.log('   Example: { tableName: \'products\' } in model options');
