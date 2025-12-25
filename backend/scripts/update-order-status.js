require("dotenv").config();
const { sequelize } = require("./src/models");

async function updateOrderStatus(orderId) {
    try {
        // Update Order status to 'paid'
        await sequelize.query(
            `UPDATE Orders SET status = 'paid' WHERE id = ?`,
            { replacements: [orderId] }
        );

        // Update Payment status to 'success'
        await sequelize.query(
            `UPDATE Payments SET status = 'success' WHERE order_id = ?`,
            { replacements: [orderId] }
        );

        console.log(`✅ Order #${orderId} berhasil diupdate ke status 'paid'`);
        console.log(`✅ Payment untuk Order #${orderId} berhasil diupdate ke 'success'`);

        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error.message);
        process.exit(1);
    }
}

// Ambil order ID dari command line argument
const orderId = process.argv[2];

if (!orderId) {
    console.error("❌ Harap sertakan Order ID!");
    console.log("Contoh: node update-order-status.js 101");
    process.exit(1);
}

updateOrderStatus(orderId);
