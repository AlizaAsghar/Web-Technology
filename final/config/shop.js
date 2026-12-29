// Part 2 Task 4: limits made from the last two digits of my roll number
const N = 16;

// Q = the most of one product that a cart may hold (4)
const MAX_QTY = (N % 5) + 3;

// Part 2 Task 5: T = shipping is free from this amount (Rs. 1600)
const FREE_SHIPPING_FROM = N * 100;

// Part 2 Task 5: normal shipping price
const SHIPPING_FEE = 200;

module.exports = { MAX_QTY, FREE_SHIPPING_FROM, SHIPPING_FEE };
