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

  // Part 2 Task 6: drop items whose product was deleted from the database
  const available = cart.filter((item) => products.some((product) => product.id === item.productId));
  const dropped = cart.length - available.length;
  if (dropped > 0) {
    req.session.cart = available;
    req.flash('error', `${dropped} item(s) removed from your cart because the product is no longer available`);
    return res.redirect('/cart');
  }

  // Part 2 Task 5: join each cart item with its product
  const items = cart
    .map((item) => ({
      product: products.find((product) => product.id === item.productId),
      qty: item.qty,
    }))
    .map((item) => ({ ...item, lineTotal: item.product.price * item.qty }));

  // Part 2 Task 5: totals, shipping is free from T
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const grandTotal = subtotal + shipping;
  const amountLeft = FREE_SHIPPING_FROM - subtotal;

  res.render('cart', { items, subtotal, shipping, grandTotal, amountLeft });
});

// Part 2 Task 6: change the quantity of one product
router.post('/cart/update/:id', async (req, res) => {
  const { id } = req.params;
  const cart = req.session.cart || [];
  const item = cart.find((cartItem) => cartItem.productId === id);
  if (!item) {
    req.flash('error', 'That product is not in your cart');
    return res.redirect('/cart');
  }

  // an empty box or text is not a quantity
  const text = String(req.body?.qty ?? '').trim();
  const qty = Number(text);
  if (text === '' || !Number.isInteger(qty)) {
    req.flash('error', 'Quantity must be a whole number');
    return res.redirect('/cart');
  }

  // Part 2 Task 6: 0 or less removes the item
  if (qty <= 0) {
    req.session.cart = cart.filter((cartItem) => cartItem.productId !== id);
    req.flash('success', 'Item removed from cart');
    return res.redirect('/cart');
  }

  // a deleted product is dropped by the cart page
  const product = await Product.findById(id);
  if (!product) {
    return res.redirect('/cart');
  }

  // Part 2 Task 6: same limits as Add to Cart
  const limitError = checkLimit(product, qty);
  if (limitError) {
    req.flash('error', limitError);
    return res.redirect('/cart');
  }

  item.qty = qty;
  req.flash('success', `${product.name} updated`);
  res.redirect('/cart');
});

// Part 2 Task 6: remove one product
router.post('/cart/remove/:id', (req, res) => {
  const cart = req.session.cart || [];
  req.session.cart = cart.filter((item) => item.productId !== req.params.id);
  req.flash('success', 'Item removed from cart');
  res.redirect('/cart');
});

// Part 2 Task 6: empty the whole cart
router.post('/cart/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared');
  res.redirect('/cart');
});

module.exports = router;
