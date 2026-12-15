const mongoose = require('mongoose');
async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: process.env.NODE_ENV !== 'production'
  });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
module.exports = connectDB;
