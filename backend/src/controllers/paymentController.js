const Booking = require("../models/booking");
const BookingPayment = require("../models/bookingPayment");
const Order = require("../models/order");
const Payment = require("../models/Payment");
const sendWhatsAppMessage = require("../utils/sendWhatsAppMessage");

exports.confirmPayment = async (req, res) => {
  try {
    const {
      id,
      status,
      external_id,
      payment_method,
      payment_channel,
      bank_code,
      paid_amount
    } = req.body;

    console.log("========================================");
    console.log("🔔 Webhook Xendit Diterima!");
    console.log("========================================");
    console.log("📦 Full Payload:", JSON.stringify(req.body, null, 2));
    console.log("🆔 Invoice ID:", id);
    console.log("📋 External ID:", external_id);
    console.log("💰 Status:", status);
    console.log("========================================");

    // Gabungkan metode pembayaran biar lebih jelas
    let finalMethod = payment_channel
      ? `${payment_method}-${payment_channel}`
      : payment_method;

    // Kalau ada bank_code, tambahkan juga
    if (payment_method === "BANK_TRANSFER" && bank_code) {
      finalMethod = `${payment_method}-${bank_code}`;
    }

    // === Handle Booking ===
    if (external_id.startsWith("BOOKING-")) {
      const bookingPayment = await BookingPayment.findOne({
        where: { transaction_id: id },
      });
      if (!bookingPayment) {
        return res.status(404).json({ message: "Booking payment not found" });
      }

      bookingPayment.payment_status =
        status === "PAID" || status === "SETTLED"
          ? "success"
          : status === "EXPIRED" || status === "FAILED"
            ? "failed"
            : "pending";

      bookingPayment.method = finalMethod || bookingPayment.method;

      await bookingPayment.save();

      if (bookingPayment.payment_status === "success") {

        bookingPayment.payment_method = req.body.payment_channel || req.body.payment_method;
        await bookingPayment.save();

        const booking = await Booking.findByPk(bookingPayment.booking_id);
        if (booking) {
          booking.status = "confirmed";
          await booking.save();

          await sendWhatsAppMessage(
            process.env.WA_ADMIN_NUMBER,
            `📌 Booking baru telah dikonfirmasi.\nBooking ID: ${booking.id}\nNama: ${booking.customer_name}\nMetode: ${bookingPayment.method}`
          );
        }
      }
    }
    // === Handle Order ===
    else if (external_id.startsWith("ORDER-")) {
      console.log(`🔍 Processing Order Webhook for External ID: ${external_id}`);

      // Strategi Baru: Parsing Order ID langsung dari External ID
      // Format: ORDER-{order_id}-{uuid} -> Split shimggal dapat order_id
      const parts = external_id.split('-');
      const orderId = parts[1]; // Ambil bagian kedua (angka ID)

      if (!orderId) {
        console.error("❌ Gagal parsing Order ID dari External ID");
        return res.status(400).json({ message: "Invalid External ID format" });
      }

      console.log(`🎯 Terdeteksi Order ID: ${orderId}`);

      // Cari Order langsung
      const order = await Order.findByPk(orderId);
      if (!order) {
        console.error(`❌ Order #${orderId} tidak ditemukan di database`);
        return res.status(404).json({ message: "Order not found" });
      }

      // Cari Payment yang terhubung dengan Order ini
      const payment = await Payment.findOne({ where: { order_id: orderId } });
      if (!payment) {
        console.error(`❌ Payment record untuk Order #${orderId} tidak ditemukan`);
        return res.status(404).json({ message: "Payment record not found" });
      }

      // ✅ IDEMPOTENCY CHECK: Skip jika sudah diproses
      if (order.status === "paid" || order.status === "processing" || order.status === "completed") {
        console.log(`⚠️ Webhook duplicate detected for Order #${order.id} - Already processed (Status: ${order.status})`);
        return res.status(200).json({ message: "Webhook already processed" });
      }

      if (status === "PAID" || status === "SETTLED") {
        payment.status = "success";
        order.status = "paid";

        // Simpan juga ID Transaksi Xendit jika belum ada (untuk referensi)
        if (!payment.transaction_id) {
          payment.transaction_id = id;
        }

        // Simpan detail metode pembayaran
        payment.method = finalMethod || payment.method;

      } else if (status === "EXPIRED" || status === "FAILED") {
        payment.status = "failed";
        order.status = "cancelled";
      } else {
        // Status PENDING dsb, biarkan saja
        console.log(`ℹ️ Status pembayaran: ${status}, tidak ada update order.`);
        return res.status(200).json({ message: "Status pending, no update needed" });
      }

      // Simpan perubahan
      await payment.save();
      await order.save();

      console.log(`✅ SUKSES! Order #${order.id} status updated to: ${order.status}`);
      console.log(`✅ Payment #${payment.id} status updated to: ${payment.status}`);

      if (payment.status === "success") {
        try {
          await sendWhatsAppMessage(
            process.env.WA_ADMIN_NUMBER,
            `⚡ Pesanan baru telah dibayar.\nOrder ID: ${order.id}\nTotal: ${order.total_price}\nMetode: ${payment.method}`
          );
        } catch (waErr) {
          console.error("⚠️ Gagal kirim WA notif (abaikan):", waErr.message);
        }
      }
    }

    return res.status(200).json({ message: "Webhook processed" });
  } catch (error) {
    console.error("❌ Gagal proses webhook:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};