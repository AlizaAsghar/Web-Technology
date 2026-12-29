# Lab Final: Re-organize shop

- **Name:** Aliza Asghar
- **Roll number:** FA24-BCS-016

## My personal numbers

- N = 16 (last two digits of my roll number)
- P = (16 mod 5) + 8 = 9 products in the database
- Q = (16 mod 5) + 3 = 4, the most of one product a cart may hold
- T = 16 x 100 = Rs. 1600, free shipping starts here

## How to run

1. Start MongoDB
2. Copy `.env.example` to `.env` and set the variables:
   - `PORT`: the port for the site (3000 if not set)
   - `MONGO_URI`: the MongoDB connection string
   - `SESSION_SECRET`: any long random text, used to sign the session cookie
3. `npm install`
4. `npm run seed`
5. `npm start`
6. Open http://localhost:3000

## Routes

- `GET /` shows the home page with all products from the database
- `GET /products/:id` shows one product, or a 404 page if it does not exist
- `GET /cart` shows the cart with the subtotal, shipping and grand total
- `POST /cart/add/:id` adds a product to the cart in the session
- `POST /cart/update/:id` changes the quantity, 0 or less removes the product
- `POST /cart/remove/:id` removes one product
- `POST /cart/clear` empties the cart
- Any other address shows the 404 page

## Files changed

- Task 1: `app.js`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `README.md`, `routes/products.js`, `views/index.ejs`, `views/product.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs`, `public/css/style.css`, `public/images/`
- Task 2: `config/db.js`, `models/Product.js`, `seed.js`, `app.js`, `.env.example`, `README.md`
- Task 3: `routes/products.js`, `middleware/errors.js`, `views/index.ejs`, `views/product.ejs`, `views/404.ejs`, `views/500.ejs`, `public/css/style.css`, `app.js`, `README.md`
- Task 4: `routes/cart.js`, `config/shop.js`, `app.js`, `views/partials/header.ejs`, `views/index.ejs`, `views/product.ejs`, `public/css/style.css`, `package.json`, `package-lock.json`, `.env.example`, `README.md`
- Task 5: `views/cart.ejs`, `routes/cart.js`, `config/shop.js`, `views/partials/header.ejs`, `public/css/style.css`, `README.md`
- Task 6: `routes/cart.js`, `views/cart.ejs`, `README.md`
- Task 7: `middleware/requestLogger.js`, `middleware/pageData.js`, `app.js`, `views/partials/header.ejs`, `public/css/style.css`, `README.md`
- Completion PDF: `FA24-BCS-016-final.pdf`

## AI tools used

- Claude
