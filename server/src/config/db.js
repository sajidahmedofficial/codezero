const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is not defined');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
}

function isDatabaseConnected() {
  // Mongoose readyState: 1 = connected
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDatabaseConnected };
