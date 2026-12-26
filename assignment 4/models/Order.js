// Assignment 4 part 4: order shape stored in MongoDB
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who ordered
  items: [{
    _id: false,
    id: String,
    name: String,
    price: Number,
    qty: Number,
  }],
  total: { type: Number, required: true },
  shipping: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Order', orderSchema);
