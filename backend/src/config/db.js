const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  try {
    if (env.MONGO_URI.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    const options = env.NODE_ENV === 'production' ? { dbName: 'krishi_vyapar_production' } : {};
    const conn = await mongoose.connect(env.MONGO_URI, options);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
