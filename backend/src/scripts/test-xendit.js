require('dotenv').config();
const { Invoice } = require('xendit-node');

console.log("XENDIT_SECRET_KEY loaded:", process.env.XENDIT_SECRET_KEY ? "YES (Length: " + process.env.XENDIT_SECRET_KEY.length + ")" : "NO");

const x = new Invoice({
    secretKey: process.env.XENDIT_SECRET_KEY,
});

async function testInvoice() {
    try {
        const invoice = await x.createInvoice({
            data: {
                externalId: `TEST-${Date.now()}`,
                amount: 50000,
                payerEmail: "test@example.com",
                description: "Test Invoice"
            }
        });
        console.log("✅ Invoice created successfully:", invoice.id);
    } catch (error) {
        console.error("❌ Error creating invoice:", error);
    }
}

testInvoice();
