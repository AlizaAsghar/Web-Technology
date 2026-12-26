// Assignment 4 part 7: tests every API route. Run it while server.js is running
const API = 'http://localhost:3000/api';

async function test(name, expected, method, url, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;

  const response = await fetch(API + url, { method, headers, body: body && JSON.stringify(body) });
  const data = await response.json();
  const mark = response.status === expected ? 'PASS' : 'FAIL';
  console.log(mark, response.status, name);
  return data;
}

async function run() {
  // a new email each time, so the test can run again and again
  const user = { name: 'Test User', email: 'test' + Date.now() + '@example.com', password: 'password123' };
  const shipping = { name: 'Test User', email: user.email, phone: '03001234567', address: 'House 1, Street 2, Lahore' };
  const items = [{ id: 'pen', qty: 2 }];

  await test('list all products', 200, 'GET', '/products');
  await test('one product', 200, 'GET', '/products/pen');
  await test('wrong product id', 404, 'GET', '/products/xyz');

  await test('register', 201, 'POST', '/auth/register', user);
  await test('register same email again', 409, 'POST', '/auth/register', user);
  await test('register with short password', 400, 'POST', '/auth/register', { ...user, password: '123' });

  await test('login with wrong password', 401, 'POST', '/auth/login', { ...user, password: 'wrong' });
  const { token } = await test('login', 200, 'POST', '/auth/login', user);

  await test('order without login', 401, 'POST', '/orders', { items, shipping });
  await test('order with empty cart', 400, 'POST', '/orders', { items: [], shipping }, token);
  const order = await test('order with login', 201, 'POST', '/orders', { items, shipping }, token);
  console.log('Saved order:', order);
}

run().catch(err => console.error('Is the server running?', err.message));
