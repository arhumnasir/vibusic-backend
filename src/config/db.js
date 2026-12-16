// const mongoose = require('mongoose');
// async function connectDB() {
//   mongoose.set('strictQuery', true);
//   await mongoose.connect(process.env.MONGODB_URI, {
//     serverSelectionTimeoutMS: 10000,
//     autoIndex: process.env.NODE_ENV !== 'production'
//   });
//   console.log(`MongoDB connected: ${mongoose.connection.host}`);
// }
// module.exports = connectDB;

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    return conn.connection;
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message);
    throw error;
  }
};

module.exports = connectDB;
