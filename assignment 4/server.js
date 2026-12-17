const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('./models/Product');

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



// Assignment 4 part 1: page that shows all products
app.get('/products', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Assignment 4 part 1: page that shows one product
app.get('/products/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'product.html'));
});



// Assignment 4 part 1: connect to MongoDB, then start the server
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(3000, () => console.log('Open http://localhost:3000'));
  })
  .catch(err => console.error('MongoDB connection failed:', err));
