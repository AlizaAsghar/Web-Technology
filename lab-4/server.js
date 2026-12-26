const express = require('express');
const app = express();

// 5 products written directly in the code (no database)
const products = [
  { id: 1, name: 'Laptop', price: 120000 },
  { id: 2, name: 'Mouse', price: 1500 },
  { id: 3, name: 'Keyboard', price: 3500 },
  { id: 4, name: 'Monitor', price: 35000 },
  { id: 5, name: 'Headphones', price: 5000 },
];

// send the HTML page from the public folder
app.use(express.static('public'));

// the one API route: send all products as JSON
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

app.listen(4000, () => {
  console.log('Open http://localhost:4000');
});
