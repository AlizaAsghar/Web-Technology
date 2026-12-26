const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('./models/Product');

// Assignment 4 part 2: password hashing, login tokens and the User model
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

// Assignment 4 part 3: login check middleware
const { requireAuth, JWT_SECRET } = require('./middleware/auth');

// Assignment 4 part 4: the Order model
const Order = require('./models/Order');

const app = express();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reorganize';

// Assignment 4 part 1: custom middleware, logs every request
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Assignment 4 part 1: list all products (200)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({}, { _id: 0, __v: 0 });
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: 'Could not load products' });
  }
});

// Assignment 4 part 1: one product by id (200 or 404)
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id }, { _id: 0, __v: 0 });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Could not load product' });
  }
});

// Assignment 4 part 2: make a login token that lasts 1 day
function createToken(user) {
  return jwt.sign({ userId: user._id, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
}

// Assignment 4 part 2: create an account (201, 400 or 409)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email' });
    }
    // bcrypt only reads the first 72 bytes, so longer passwords are refused
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ error: 'Password must be 8 to 72 characters' });
    }

    if (await User.findOne({ email: cleanEmail })) {
      return res.status(409).json({ error: 'This email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: cleanName, email: cleanEmail, passwordHash });

    res.status(201).json({ token: createToken(user), name: user.name });
  } catch (err) {
    // 11000 = MongoDB's "duplicate value" error, if two people register at once
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This email is already registered' });
    }
    res.status(500).json({ error: 'Could not create account' });
  }
});

// Assignment 4 part 2: log in (200, 400 or 401)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const passwordOk = user && await bcrypt.compare(password, user.passwordHash);

    // same message for both cases, so nobody can find out which emails exist
    if (!passwordOk) {
      return res.status(401).json({ error: 'Wrong email or password' });
    }

    res.status(200).json({ token: createToken(user), name: user.name });
  } catch (err) {
    res.status(500).json({ error: 'Could not log in' });
  }
});

// Assignment 4 part 4: place an order, only for logged-in users (201, 400 or 401)
app.post('/api/orders', requireAuth, async (req, res) => {
  try {
    const { items, shipping } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    const fields = ['name', 'email', 'phone', 'address'];
    const shippingOk = shipping && fields.every(field =>
      typeof shipping[field] === 'string' && shipping[field].trim() !== '');
    if (!shippingOk) {
      return res.status(400).json({ error: 'Name, email, phone and address are required' });
    }

    // names and prices come from the database, never from the browser
    const orderItems = [];
    for (const item of items) {
      if (!item || typeof item.id !== 'string' || !Number.isInteger(item.qty) || item.qty < 1) {
        return res.status(400).json({ error: 'Each item needs an id and a quantity of 1 or more' });
      }

      const product = await Product.findOne({ id: item.id });
      if (!product) {
        return res.status(400).json({ error: 'Unknown product: ' + item.id });
      }

      orderItems.push({ id: product.id, name: product.name, price: product.price, qty: item.qty });
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = await Order.create({ user: req.user.userId, items: orderItems, total, shipping });

    res.status(201).json({ orderId: order._id, total: order.total });
  } catch (err) {
    res.status(500).json({ error: 'Could not place the order' });
  }
});

// Assignment 4 part 4: any other /api address gets a JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Assignment 4 part 1: page that shows all products
app.get('/products', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Assignment 4 part 1: page that shows one product
app.get('/products/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'product.html'));
});

// Assignment 4 part 4: broken JSON in a request gets a 400, anything else a 500
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  res.status(500).json({ error: 'Something went wrong' });
});

// Assignment 4 part 1: connect to MongoDB, then start the server
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(3000, () => console.log('Open http://localhost:3000'));
  })
  .catch(err => console.error('MongoDB connection failed:', err));
