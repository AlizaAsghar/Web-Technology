const express = require('express');

// Part 1 Task 1: a router keeps the routes out of app.js
const router = express.Router();

// Part 1 Task 1: home page
router.get('/', (req, res) => {
  res.render('index');
});

// Part 1 Task 1: product page (real product data comes in Task 3)
router.get('/products/:id', (req, res) => {
  res.render('product');
});

module.exports = router;
