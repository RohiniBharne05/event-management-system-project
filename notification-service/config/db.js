const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[Notification Service] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Notification Service] MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
