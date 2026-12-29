# Lab Final: Re-organize shop

- **Name:** Aliza Asghar
- **Roll number:** FA24-BCS-016

## My personal numbers

- N = 16 (last two digits of my roll number)
- P = (16 mod 5) + 8 = 9 products in the database
- Q = (16 mod 5) + 3 = 4, the most of one product a cart may hold
- T = 16 x 100 = Rs. 1600, free shipping starts here

## How to run

1. Copy `.env.example` to `.env`
2. `npm install`
3. `npm start`
4. Open http://localhost:3000

## Routes

- `GET /` shows the home page
- `GET /products/:id` shows the product page

## Files changed

- Task 1: `app.js`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `README.md`, `routes/products.js`, `views/index.ejs`, `views/product.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs`, `public/css/style.css`, `public/images/`

## AI tools used

- Claude
