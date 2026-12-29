const mongoose = require('mongoose');

// Part 1 Task 2: connect to MongoDB, used by app.js and seed.js
async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in the .env file');
    }

    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    // Part 1 Task 2: show a clear message and stop the process
    console.error('Could not connect to MongoDB: ' + err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
