const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
// CSRF Protection removed

router.post("/", paymentController.confirmPayment);

module.exports = router;