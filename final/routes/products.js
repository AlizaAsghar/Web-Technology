const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

// Part 1 Task 1: a router keeps the routes out of app.js
const router = express.Router();

// Part 1 Task 3: show the "Product not found" page with status 404
function productNotFound(res) {
  res.status(404).render('404', {
    title: 'Product not found',
    message: 'Sorry, we could not find that product. It may have been removed.',
  });
}

// Part 1 Task 1: home page
router.get('/', async (req, res) => {
  // Part 1 Task 3: read all products from the database
  const products = await Product.find();
  res.render('index', { products });
});

// Part 1 Task 1: product page
router.get('/products/:id', async (req, res) => {
  // Part 1 Task 3: an invalid id like "abc" never reaches the database
  if (!mongoose.isValidObjectId(req.params.id)) {
    return productNotFound(res);
  }

  // Part 1 Task 3: load one product by its id
  const product = await Product.findById(req.params.id);
  if (!product) {
    return productNotFound(res);
  }

  res.render('product', { product });
});

module.exports = router;
