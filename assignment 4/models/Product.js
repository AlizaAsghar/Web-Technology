// Assignment 4 part 1: product shape stored in MongoDB
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: String,
  alt: String,
  description: String,
});

module.exports = mongoose.model('Product', productSchema);
