const mongoose = require('mongoose');

// Part 1 Task 2: rules that every product must follow
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Cards', 'Accessories', 'Journals'],
    },
    image: String,
    description: String,
    stock: { type: Number, min: 0, default: 10 },
  },
  // Part 1 Task 2: adds createdAt and updatedAt automatically
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
