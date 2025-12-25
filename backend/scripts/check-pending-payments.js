require("dotenv").config();
const { Order, Payment } = require("./src/models");
const axios = require("axios");

/**
 * Script untuk auto-check payment status dari Xendit
 * dan update order status jika sudah paid
 */
async function checkPendingPayments() {
    try {
        console.log("🔍 Checking pending payments...\n");

        // Get all orders with pending payment
        const pendingOrders = await Order.findAll({
            where: { status: "pending" },
            include: [{ model: Payment, where: { status: "pending" } }]
        });

        console.log(`Found ${pendingOrders.length} pending orders\n`);

        for (const order of pendingOrders) {
            const payment = order.Payment;
            if (!payment || !payment.transaction_id) {
                console.log(`⏭️  Order #${order.id} - No transaction ID, skipping`);
                continue;
            }

            console.log(`🔎 Checking Order #${order.id} - Invoice: ${payment.transaction_id}`);

            try {
                // Check invoice status from Xendit
                const response = await axios.get(
                    `https://api.xendit.co/v2/invoices/${payment.transaction_id}`,
                    {
                        auth: {
                            username: process.env.XENDIT_SECRET_KEY,
                            password: ""
                        }
                    }
                );

                const invoice = response.data;
                console.log(`   Status: ${invoice.status}`);

                // If paid, update order status
                if (invoice.status === "PAID" || invoice.status === "SETTLED") {
                    console.log(`   ✅ Payment confirmed! Updating order...`);

                    await Payment.update(
                        { status: "success" },
                        { where: { id: payment.id } }
                    );

                    await Order.update(
                        { status: "paid" },
                        { where: { id: order.id } }
                    );

                    console.log(`   ✅ Order #${order.id} updated to PAID\n`);
                } else {
                    console.log(`   ⏳ Still pending\n`);
                }
            } catch (error) {
                console.error(`   ❌ Error checking invoice:`, error.response?.data || error.message);
            }
        }

        console.log("\n✅ Check completed!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

checkPendingPayments();
