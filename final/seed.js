// Part 1 Task 2: fill the database with my products
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');

// Part 1 Task 2: P = (16 mod 5) + 8 = 9 products
const products = [
  {
    name: 'Dot Grid Cards',
    price: 2900,
    category: 'Cards',
    image: '/images/dot&grid.jpg',
    description: 'A flexible grid of dots for sketching, planning, or writing without lines getting in the way.',
    stock: 20,
  },
  {
    name: 'Lined Cards',
    price: 2900,
    category: 'Cards',
    image: '/images/lined.jpg',
    description: 'Clean ruled lines that keep your notes and lists neat and easy to read.',
    stock: 15,
  },
  {
    name: 'Graph Cards',
    price: 2900,
    category: 'Cards',
    image: '/images/graph.jpg',
    description: 'A light square grid for diagrams, tables and careful planning.',
    stock: 12,
  },
  {
    // no stock given, so the default of 10 is used
    name: 'Blank Cards',
    price: 2900,
    category: 'Cards',
    image: '/images/blank.jpg',
    description: 'Plain cards with no lines at all, ready for drawings and big ideas.',
  },
  {
    name: 'Task Cards',
    price: 3200,
    category: 'Cards',
    image: '/images/task.jpg',
    description: 'A checklist on every card, so you can plan the day and tick things off.',
    stock: 8,
  },
  {
    name: 'Walnut Card Holder',
    price: 6500,
    category: 'Accessories',
    image: '/images/card-holder.jpg',
    description: 'A solid walnut stand that keeps your cards upright and in view on your desk.',
    stock: 2,
  },
  {
    name: 'Brass Pen',
    price: 2400,
    category: 'Accessories',
    image: '/images/pen.jpg',
    description: 'A weighty brass pen that writes smoothly and looks better with age.',
    stock: 25,
  },
  {
    name: 'Leather Journal',
    price: 8900,
    category: 'Journals',
    image: '/images/journal.jpg',
    description: 'A soft leather cover around thick paper, made to be carried every day.',
    stock: 0,
  },
  {
    name: 'Pocket Note Pad',
    price: 650,
    category: 'Journals',
    image: '/images/cards.jpg',
    description: 'A small pastel pad for quick notes, reminders and shopping lists.',
    stock: 30,
  },
];

async function seed() {
  await connectDB();

  // Part 1 Task 2: delete the old products first, so there are never duplicates
  await Product.deleteMany({});
  await Product.insertMany(products);

  const total = await Product.countDocuments();
  console.log(`Seeded ${total} products`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding failed: ' + err.message);
  process.exit(1);
});
