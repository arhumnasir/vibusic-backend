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

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from environment variables');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      autoIndex: process.env.NODE_ENV !== 'production'
    })
    .then(() => {
      console.log('MongoDB connected:', mongoose.connection.host);
      return mongoose.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      console.error('MongoDB connection failed:', error.message);
      throw error;
    });
  }

  return connectionPromise;
};

module.exports = connectDB;
