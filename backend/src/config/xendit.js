const { Invoice } = require("xendit-node");

const x = new Invoice({
  secretKey: process.env.XENDIT_SECRET_KEY,
});

module.exports = { Invoice: x };
