const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI; 
  if (!uri) {
    throw new Error('Set MONGO_URI in Backend/.env before starting the server.');
  }
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
