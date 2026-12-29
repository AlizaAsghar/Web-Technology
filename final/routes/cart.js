const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { MAX_QTY, FREE_SHIPPING_FROM, SHIPPING_FEE } = require('../config/shop');

const router = express.Router();

// Part 2 Task 4: go back to the page the form was sent from
function redirectBack(req, res) {
  res.redirect(req.get('Referrer') || '/');
}

// Part 2 Task 4: the limit is Q or the stock, whichever is smaller
function checkLimit(product, qty) {
  const limit = Math.min(MAX_QTY, product.stock);
  if (qty <= limit) return null;

  if (limit === MAX_QTY) {
    return `You can have at most ${MAX_QTY} of ${product.name} in your cart`;
  }
  return `Only ${product.stock} of ${product.name} in stock`;
}

// Part 2 Task 4: add a product to the cart in the session
router.post('/cart/add/:id', async (req, res) => {
  const { id } = req.params;

  // the cards send no quantity, so 1 is used
  const qty = Number(req.body?.qty ?? 1);
  if (!Number.isInteger(qty) || qty < 1) {
    req.flash('error', 'Quantity must be a whole number, 1 or more');
    return redirectBack(req, res);
  }

  // Part 2 Task 4: the product must exist and be in stock
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
  if (!product) {
    req.flash('error', 'Product not found');
    return redirectBack(req, res);
  }
  if (product.stock < 1) {
    req.flash('error', `${product.name} is out of stock`);
    return redirectBack(req, res);
  }

  // Part 2 Task 4: count what is already in the cart, then check the limit
  const cart = req.session.cart || [];
  const item = cart.find((cartItem) => cartItem.productId === product.id);
  const newQty = (item ? item.qty : 0) + qty;

  const limitError = checkLimit(product, newQty);
  if (limitError) {
    req.flash('error', limitError);
    return redirectBack(req, res);
  }

  if (item) {
    item.qty = newQty;
  } else {
    cart.push({ productId: product.id, qty });
  }
  req.session.cart = cart;

  req.flash('success', `${product.name} added to cart`);
  redirectBack(req, res);
});

// Part 2 Task 5: cart page
router.get('/cart', async (req, res) => {
  const cart = req.session.cart || [];

  // Part 2 Task 5: get all products of the cart with one query
  const ids = cart.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: ids } });

  // Part 2 Task 5: join each cart item with its product
  const items = cart
    .map((item) => ({
      product: products.find((product) => product.id === item.productId),
      qty: item.qty,
    }))
    .filter((item) => item.product)
    .map((item) => ({ ...item, lineTotal: item.product.price * item.qty }));

  // Part 2 Task 5: totals, shipping is free from T
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const grandTotal = subtotal + shipping;
  const amountLeft = FREE_SHIPPING_FROM - subtotal;

  res.render('cart', { items, subtotal, shipping, grandTotal, amountLeft });
});

module.exports = router;
