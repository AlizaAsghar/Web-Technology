// Assignment 3 part 2: load the saved cart from localStorage
let cart = loadCart();

function loadCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

// Assignment 3 part 2: save the cart to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

const cartCountEl = document.querySelector('#cart-count');
const grid = document.querySelector('#product-grid');
const detailBtn = document.querySelector('#detail-add');
const qtyInput = document.querySelector('#qty');

// Assignment 3 part 1: add a product to the cart
function addToCart(product, qty = 1) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ ...product, qty });
  }

  saveCart();
  updateCartCount();
}

// Assignment 3 part 1: update the header cart count
function updateCartCount(animate = true) {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalItems;

  if (!animate) return;
  cartCountEl.classList.add('bump');
  setTimeout(() => cartCountEl.classList.remove('bump'), 300);
}

// Assignment 3 part 1: Add to Cart clicks on the homepage grid
if (grid) {
  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.addToCart');
    if (!button) return;

    const product = {
      id: button.dataset.id,
      name: button.dataset.name,
      price: Number(button.dataset.price),
    };

    addToCart(product);
  });
}

// Assignment 3 part 1: Add to Cart on the product page with quantity
if (detailBtn) {
  detailBtn.addEventListener('click', () => {
    const qty = Math.max(1, Number(qtyInput.value) || 1);
    const { id, name, price } = detailBtn.dataset;
    addToCart({ id, name, price: Number(price) }, qty);
  });
}

updateCartCount(false);

const cartItemsEl = document.querySelector('#cart-items');
const cartEmptyEl = document.querySelector('#cart-empty');
const cartTotalEl = document.querySelector('#cart-total');
const cartItemsCountEl = document.querySelector('#cart-items-count');

function formatPrice(amount) {
  return 'Rs. ' + amount.toLocaleString('en-PK');
}

// Assignment 3 part 2: show items count and total with reduce
function renderSummary() {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotalEl.textContent = formatPrice(total);
  cartItemsCountEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

// Assignment 3 part 2: build cart rows with map
function renderCart() {
  cartItemsEl.innerHTML = cart.map(item => `
    <li class="cart-item" data-id="${item.id}">
      <div class="cart-item-info">
        <h2 class="h5">${item.name}</h2>
        <p>${formatPrice(item.price)} each</p>
      </div>

      <label class="visually-hidden" for="qty-${item.id}">Quantity</label>
      <input type="number" id="qty-${item.id}" class="form-control qty-input cart-qty"
             min="1" value="${item.qty}">

      <p class="cart-line-total">${formatPrice(item.price * item.qty)}</p>

      <button type="button" class="btn btn-link cart-remove">Remove</button>
    </li>
  `).join('');

  renderSummary();
  cartEmptyEl.hidden = cart.length > 0;
}

// Assignment 3 part 2: change an item's quantity
function changeQty(id, newQty) {
  const item = cart.find(item => item.id === id);
  item.qty = Math.max(1, newQty || 1);
  updateCart();
}

// Assignment 3 part 2: remove an item with filter
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function updateCart() {
  saveCart();
  renderCart();
  updateCartCount();
}

// Assignment 3 part 2: remove and quantity events on the cart page
if (cartItemsEl) {
  renderCart();

  cartItemsEl.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('.cart-remove');
    if (!removeBtn) return;
    removeFromCart(removeBtn.closest('.cart-item').dataset.id);
  });

  cartItemsEl.addEventListener('change', (event) => {
    if (!event.target.classList.contains('cart-qty')) return;
    changeQty(event.target.closest('.cart-item').dataset.id, Number(event.target.value));
  });
}

const checkoutForm = document.querySelector('#checkout-form');

// Assignment 3 part 3: regex rules and error messages for each field
const rules = {
  name: {
    pattern: /^[A-Za-z][A-Za-z\s.'-]{1,49}$/,
    message: 'Please enter your full name (letters only, at least 2).',
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
    message: 'Please enter a valid email, like ali@example.com.',
  },
  phone: {
    pattern: /^(\+92|0)3\d{2}-?\d{7}$/,
    message: 'Please enter a valid phone number, like 03001234567 or +923001234567.',
  },
  address: {
    pattern: /^.{10,200}$/s,
    message: 'Please enter your full address (at least 10 characters).',
  },
};

// Assignment 3 part 3: test one field and show or clear its error
function validateField(id) {
  const input = document.querySelector('#' + id);
  const errorEl = document.querySelector('#' + id + '-error');
  const isValid = rules[id].pattern.test(input.value.trim());

  errorEl.textContent = isValid ? '' : rules[id].message;
  input.classList.toggle('is-invalid', !isValid);
  return isValid;
}

if (checkoutForm) {
  renderSummary();

  // Assignment 3 part 3: block submission if any field is invalid
  // Assignment 4 part 6: async, because we now wait for the server
  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const results = Object.keys(rules).map(validateField);
    const allValid = results.every(ok => ok);
    if (!allValid) return;

    // do not allow an order with an empty cart
    if (cart.length === 0) {
      alert('Your cart is empty. Add a product first.');
      return;
    }

    // Assignment 4 part 6: only a logged-in user can order
    if (!localStorage.getItem('token')) {
      goToLogin();
      return;
    }

    // Assignment 4 part 6: send the cart and address to the orders API
    const orderError = document.querySelector('#order-error');
    const orderBtn = checkoutForm.querySelector('button[type="submit"]');
    const success = document.querySelector('#form-success');
    orderError.textContent = '';
    success.hidden = true;
    orderBtn.disabled = true;               // stops a double click ordering twice

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('token'),
        },
        body: JSON.stringify({
          items: cart.map(item => ({ id: item.id, qty: item.qty })),
          shipping: {
            name: document.querySelector('#name').value.trim(),
            email: document.querySelector('#email').value.trim(),
            phone: document.querySelector('#phone').value.trim(),
            address: document.querySelector('#address').value.trim(),
          },
        }),
      });
      const data = await response.json();

      // token missing or expired, so log in again
      if (response.status === 401) {
        logout();
        goToLogin();
        return;
      }

      if (!response.ok) {
        orderError.textContent = data.error;
        return;
      }

      // order saved, now empty the cart
      cart = [];
      saveCart();
      updateCartCount();
      renderSummary();
      checkoutForm.reset();
      success.textContent = 'Thank you! Your order has been placed. Order number: ' + data.orderId;
      success.hidden = false;
    } catch (error) {
      orderError.textContent = 'Could not reach the server. Please try again.';
      console.error('Could not place order:', error);
    } finally {
      orderBtn.disabled = false;
    }
  });

  // Assignment 3 part 3: re-check a field when the user leaves it
  Object.keys(rules).forEach(id => {
    document.querySelector('#' + id).addEventListener('blur', () => validateField(id));
  });
}

// Assignment 3 part 4: build one product card from JSON data
function productCard(product) {
  return `
    <div class="col">
      <div class="card h-100">
        <a href="/products/${product.id}">
          <img src="${product.image}" class="card-img-top" alt="${product.alt}">
        </a>
        <div class="card-body">
          <h3 class="card-title h5"><a href="/products/${product.id}">${product.name}</a></h3>
          <p class="card-text">${formatPrice(product.price)}</p>
          <button type="button" class="btn w-100 addToCart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">Add to Cart</button>
        </div>
      </div>
    </div>
  `;
}

// Assignment 3 part 4: fetch products.json and render the grid
async function loadProducts() {
  try {

    // const response = await fetch('products.json');
    const response = await fetch('/api/products');

    if (!response.ok) throw new Error('HTTP ' + response.status);

    const products = await response.json();
    grid.innerHTML = products.map(productCard).join('');
  } catch (error) {
    grid.innerHTML = '<p class="col-12">Sorry, products could not be loaded.</p>';
    console.error('Could not load products:', error);
  }
}

if (grid) {
  loadProducts();
}

// Product page: read the id from the URL and show that product
async function loadProductDetail() {
  // Assignment 4 part 1: read id from /products/pen (or the old ?id=pen)
  const id = location.pathname.split('/products/')[1]
          || new URLSearchParams(location.search).get('id');
  if (!id) return;

  const title = document.querySelector('.product h1');
 
 try {
    // Assignment 4 part 1: ask the API for just this product
    const response = await fetch('/api/products/' + id);
    // Assignment 4 part 1: unknown id → show only "Product not found"
    if (response.status === 404) {
      document.querySelector('.product .container').innerHTML = '<h1>Product not found</h1>';
      return;
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);

    const product = await response.json();

    const image = document.querySelector('.product-main');
    image.src = product.image;
    image.alt = product.alt;
    title.textContent = product.name;
    document.querySelector('.product-price').textContent = formatPrice(product.price);

    // the description comes from products.json, if you add one there
    if (product.id !== 'dot-grid') {
      document.querySelector('.product h1 + p').textContent = product.description || '';
    }

    detailBtn.dataset.id = product.id;
    detailBtn.dataset.name = product.name;
    detailBtn.dataset.price = product.price;
  }  catch (error) {
    title.textContent = 'Sorry, this product could not be loaded.';
    detailBtn.disabled = true;
    console.error('Could not load product:', error);
  }
}

if (detailBtn) {
  loadProductDetail();
}

// Assignment 4 part 5: remember or forget the logged-in user
function saveLogin(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('userName', data.name);
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
}

// Assignment 4 part 5: go to login, then come back to checkout after it
function goToLogin() {
  sessionStorage.setItem('backToCheckout', 'yes');
  location.href = 'login.html';
}

// Assignment 4 part 5: header shows Login, or Logout (name) when logged in
const authLink = document.querySelector('#auth-link');

if (authLink && localStorage.getItem('token')) {
  authLink.textContent = 'Logout (' + localStorage.getItem('userName') + ')';
  authLink.addEventListener('click', (event) => {
    event.preventDefault();
    logout();
    location.href = 'index.html';
  });
}

// Assignment 4 part 5: send the login or register form to the API
async function sendAuthForm(form, url, body) {
  const errorEl = document.querySelector('#auth-error');
  const button = form.querySelector('button[type="submit"]');
  errorEl.textContent = '';
  button.disabled = true;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json();

    if (!response.ok) {
      errorEl.textContent = data.error;     // e.g. "Wrong email or password"
      return;
    }

    saveLogin(data);

    const backToCheckout = sessionStorage.getItem('backToCheckout');
    sessionStorage.removeItem('backToCheckout');
    location.href = backToCheckout ? 'checkout.html' : 'index.html';
  } catch (error) {
    errorEl.textContent = 'Could not reach the server. Please try again.';
    console.error('Login/register failed:', error);
  } finally {
    button.disabled = false;
  }
}

// Assignment 4 part 5: check the password box is long enough
function validatePassword(minLength, message) {
  const input = document.querySelector('#password');
  const isValid = input.value.length >= minLength;

  document.querySelector('#password-error').textContent = isValid ? '' : message;
  input.classList.toggle('is-invalid', !isValid);
  return isValid;
}

// Assignment 4 part 5: register page (reuses the Assignment 3 regex rules)
const registerForm = document.querySelector('#register-form');

if (registerForm) {
  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const results = [
      validateField('name'),
      validateField('email'),
      validatePassword(8, 'Password must be at least 8 characters.'),
    ];
    if (!results.every(ok => ok)) return;

    sendAuthForm(registerForm, '/api/auth/register', {
      name: document.querySelector('#name').value.trim(),
      email: document.querySelector('#email').value.trim(),
      password: document.querySelector('#password').value,
    });
  });
}

// Assignment 4 part 5: login page
const loginForm = document.querySelector('#login-form');

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const results = [
      validateField('email'),
      validatePassword(1, 'Please enter your password.'),
    ];
    if (!results.every(ok => ok)) return;

    sendAuthForm(loginForm, '/api/auth/login', {
      email: document.querySelector('#email').value.trim(),
      password: document.querySelector('#password').value,
    });
  });
}
