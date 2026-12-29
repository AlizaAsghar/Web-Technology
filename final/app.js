// Part 1 Task 1: load the settings from the .env file
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const connectDB = require('./config/db');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const requestLogger = require('./middleware/requestLogger');
const pageData = require('./middleware/pageData');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

// Part 2 Task 7: log every request, first so that nothing is missed
app.use(requestLogger);

// Part 1 Task 1: use EJS to build the pages in the views folder
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Part 1 Task 3: every page can show a price with two decimals
app.locals.formatPrice = (amount) =>
  'Rs. ' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Part 1 Task 1: send css and images from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Part 2 Task 4: read the data sent by html forms
app.use(express.urlencoded({ extended: false }));

// Part 2 Task 4: the session secret must be in .env
if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is missing in the .env file');
  process.exit(1);
}

// Part 2 Task 4: keep the cart in a session on the server
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000, // one hour
  },
}));

// Part 2 Task 4: messages that are shown once
app.use(flash());

// Part 2 Task 7: cart count and flash messages for the header, before the routes
app.use(pageData);

// Part 1 Task 1: home page and product page routes
app.use('/', productRoutes);

// Part 2 Task 4: cart routes
app.use('/', cartRoutes);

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
