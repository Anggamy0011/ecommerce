const { v4: uuidv4 } = require("uuid");
const { Order, OrderItem, Product, Payment, User } = require("../models");
const { Invoice } = require("../config/xendit");
const axios = require("axios");
const sendWhatsAppMessage = require("../utils/sendWhatsAppMessage");
const { calculateShippingCost } = require("../utils/rajaOngkirUtils");

// Estimate shipping cost (untuk endpoint /shipping/estimate)
exports.estimateShipping = async (req, res) => {
  try {
    let { destination, weight = 1000, courier = "jne" } = req.body;
    let origin = process.env.SHOP_CITY_ID;

    // If destination not provided, get from user
    if (!destination || isNaN(Number(destination))) {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(400).json({ message: "User ID tidak ditemukan di token" });
      }

      const user = await User.findByPk(userId);
      if (!user || !user.city_id) {
        return res.status(400).json({ message: "city_id tidak ditemukan di data user" });
      }

      destination = String(user.city_id).trim();
    }

    // Calculate shipping cost using utility function
    const { cost, detail } = await calculateShippingCost(origin, destination, weight, courier);

    res.json({
      shipping_cost: cost,
      shipping_detail: detail
    });

  } catch (err) {
    res.status(500).json({
      message: "Gagal menghitung ongkir",
      error: err.message
    });
  }
};

// Checkout (menggunakan estimateShipping untuk ongkir)
exports.checkout = async (req, res) => {
  const t = await Order.sequelize.transaction();

  try {
    const user_id = req.user.id;
    const { items, method, shipping_cost, shipping_detail } = req.body;

    let totalPrice = 0;
    const orderItemsData = [];

    // Hitung total dan update stok
    for (const item of items) {
      const product = await Product.findByPk(item.product_id, { transaction: t });
      if (!product) throw new Error(`Produk dengan id ${item.product_id} tidak ditemukan`);
      if (product.stock < item.quantity) throw new Error(`Stok produk ${product.name} tidak mencukupi`);

      const subtotal = product.price * item.quantity;
      totalPrice += subtotal;

      product.stock -= item.quantity;
      await product.save({ transaction: t });

      orderItemsData.push({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
        color_id: item.color_id || null,
        storage_id: item.storage_id || null,
      });
    }

    // Ambil user dan city_id
    const user = await require("../models/user").findByPk(user_id);
    if (!user || !user.city_id) throw new Error("Alamat user belum lengkap (city_id kosong)");
    const destination = user.city_id;
    const origin = process.env.SHOP_CITY_ID;
    if (!origin) throw new Error("SHOP_CITY_ID belum diatur di .env");

    // Berat barang (default 1kg)
    let totalWeight = 1000;

    // Gunakan ongkir dari frontend jika ada, jika tidak fallback hit RajaOngkir
    let shippingCost = 0;
    let shippingDetail = null;

    if (shipping_cost && shipping_detail) {
      shippingCost = Number(shipping_cost);
      shippingDetail = shipping_detail;
    } else {
      try {
        const { cost, detail } = await calculateShippingCost(origin, destination, totalWeight);
        shippingCost = cost;
        shippingDetail = detail;
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error("❌ Gagal hit RajaOngkir:", err.message);
        }
        shippingCost = 0;
        shippingDetail = null;
      }
    }

    // Buat order
    const order = await Order.create(
      { user_id, total_price: totalPrice + shippingCost, status: "pending", shipping_cost: shippingCost },
      { transaction: t }
    );

    // Buat order items
    await OrderItem.bulkCreate(
      orderItemsData.map(i => ({ ...i, order_id: order.id })),
      { transaction: t }
    );

    // Buat payment record
    const payment = await Payment.create(
      {
        order_id: order.id,
        method: method,
        status: "pending",
      },
      { transaction: t }
    );

    await t.commit();

    // Buat invoice Xendit dengan error handling
    let invoice;
    try {
      console.log('🔄 Creating Xendit invoice...');
      console.log('Invoice data:', {
        externalId: `ORDER-${order.id}-${uuidv4()}`,
        amount: Number(totalPrice + shippingCost),
        payerEmail: req.user.email || "customer@email.com",
        successRedirectUrl: `${process.env.FRONTEND_URL}/pesananSaya?payment=success`,
        failureRedirectUrl: `${process.env.FRONTEND_URL}/pesananSaya?payment=failed`,
      });

      // Tentukan callback URL (ngrok untuk dev, production URL untuk prod)
      const callbackUrl = process.env.USE_NGROK === 'true'
        ? `https://separably-proindustrial-noreen.ngrok-free.dev/api/confirmPayment`
        : `${process.env.BACKEND_URL || 'http://localhost:4000'}/api/confirmPayment`;

      invoice = await Invoice.createInvoice({
        data: {
          externalId: `ORDER-${order.id}-${uuidv4()}`,
          amount: Number(totalPrice + shippingCost),
          payerEmail: req.user.email || "customer@email.com",
          description: `Pembayaran pesanan produk`,
          successRedirectUrl: `${process.env.FRONTEND_URL}/pesananSaya?payment=success`,
          failureRedirectUrl: `${process.env.FRONTEND_URL}/pesananSaya?payment=failed`,
          callbackUrl: callbackUrl, // Tambahkan callback URL untuk webhook
        },
      });

      console.log('✅ Callback URL set to:', callbackUrl);

      console.log('✅ Xendit invoice created:', invoice.id);
    } catch (xenditError) {
      console.error('❌ Xendit invoice creation failed:', xenditError);
      console.error('Error details:', {
        message: xenditError.message,
        response: xenditError.response?.data,
        status: xenditError.response?.status,
      });

      // Rollback order jika invoice gagal dibuat
      await Order.destroy({ where: { id: order.id } });
      await Payment.destroy({ where: { order_id: order.id } });

      return res.status(500).json({
        message: 'Gagal membuat invoice pembayaran',
        error: xenditError.message,
        details: xenditError.response?.data || 'Silakan coba lagi atau hubungi admin'
      });
    }

    // pembaruan: gunakan update query langsung untuk menghindari isu instance context
    await Payment.update(
      { transaction_id: invoice.id },
      { where: { id: payment.id } }
    );
    // Refresh payment object for response
    payment.transaction_id = invoice.id;

    // Send WhatsApp notification to admin for new order
    try {
      await sendWhatsAppMessage(
        process.env.WA_ADMIN_NUMBER,
        `🔔 *Order Baru!*\\n\\nOrder ID: #${order.id}\\nCustomer: ${user.name}\\nEmail: ${user.email}\\nTotal: Rp ${(totalPrice + shippingCost).toLocaleString('id-ID')}\\nStatus: Menunggu Pembayaran\\n\\nInvoice: ${invoice.invoiceUrl}\\n\\nCek dashboard untuk detail.`
      );
    } catch (waError) {
      if (process.env.NODE_ENV === 'development') {
        console.error("❌ Gagal kirim WhatsApp:", waError.message);
      }
    }

    res.status(201).json({
      message: "Checkout berhasil",
      order,
      payment,
      shipping_cost: shippingCost,
      shipping_detail: shippingDetail,
      invoice_url: invoice.invoiceUrl,
      raw_invoice: invoice,
    });

  } catch (error) {
    if (!t.finished) {
      await t.rollback();
    }
    if (process.env.NODE_ENV === 'development') {
      console.error("❌ Gagal checkout:", error);
      console.error("Stack trace:", error.stack);
      if (error.errors) console.error("Validation errors:", error.errors);
    }
    res.status(500).json({ message: error.message || "Terjadi kesalahan", error: error.toString() });
  }
};