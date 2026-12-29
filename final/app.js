// Part 1 Task 1: load the settings from the .env file
require('dotenv').config();

const express = require('express');
const path = require('path');
const connectDB = require('./config/db');
const productRoutes = require('./routes/products');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

// Part 1 Task 1: use EJS to build the pages in the views folder
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Part 1 Task 3: every page can show a price with two decimals
app.locals.formatPrice = (amount) =>
  'Rs. ' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Part 1 Task 1: send css and images from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Part 1 Task 1: home page and product page routes
app.use('/', productRoutes);

// Part 1 Task 3: unknown addresses, then errors (must stay last)
app.use(notFound);
app.use(errorHandler);

// Part 1 Task 1: use PORT from .env, or 3000 if it is not set
const PORT = process.env.PORT || 3000;

// Part 1 Task 2: connect to the database first, then start the server
connectDB().then(() => {
  app.listen(PORT, (err) => {
    // for example, when the port is already in use
    if (err) {
      console.error('Could not start the server: ' + err.message);
      process.exit(1);
    }
    console.log(`Server running at http://localhost:${PORT}`);
  });
});
