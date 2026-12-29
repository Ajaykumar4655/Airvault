const mongoose = require('mongoose');

let retryTimer = null;
let isConnecting = false;

const isDbConnected = () => mongoose.connection.readyState === 1;

const scheduleRetry = () => {
  if (retryTimer || process.env.NODE_ENV === 'test') return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    connectDB();
  }, 10000);
  if (retryTimer.unref) retryTimer.unref();
};

const connectDB = async () => {
  if (isDbConnected() || isConnecting) return isDbConnected();

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/airvault';

  if (mongoose.connection.listenerCount('connected') === 0) {
    mongoose.connection.on('connected', () => {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      console.log(
        `[MongoDB] Connected: ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`
      );
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Disconnected. Retrying...');
      scheduleRetry();
    });
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Error:', err.message);
    });
  }

  isConnecting = true;
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: process.env.NODE_ENV !== 'production',
    });
    return true;
  } catch (err) {
    console.error('[MongoDB] Connection failed:', err.message);
    scheduleRetry();
    return false;
  } finally {
    isConnecting = false;
  }
};

module.exports = { connectDB, isDbConnected };
