// Assignment 4 part 1: copy products.json into the database
const mongoose = require('mongoose');
const Product = require('./models/Product');
const products = require('./products.json');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reorganize';

async function seed() {
  await mongoose.connect(MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log('Seeded ' + products.length + ' products');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
