// Assignment 4 part 2: user shape stored in MongoDB
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }, // never the real password
});

module.exports = mongoose.model('User', userSchema);
