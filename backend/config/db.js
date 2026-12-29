// const mongoose = require('mongoose');

// let retryTimer = null;

// const isDbConnected = () => mongoose.connection.readyState === 1;

// const connectDB = async () => {
//   const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/airvault';

//   if (mongoose.connection.listenerCount('connected') === 0) {
//     mongoose.connection.on('connected', () => {
//       if (retryTimer) {
//         clearTimeout(retryTimer);
//         retryTimer = null;
//       }
//       console.log(
//         `[MongoDB] Connected: ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`
//       );
//     });

//     mongoose.connection.on('disconnected', () => {
//       console.warn('[MongoDB] Disconnected. Will keep server alive and retry...');
//     });

//     mongoose.connection.on('error', (err) => {
//       console.warn(`[MongoDB] Connection warning: ${err.message}`);
//     });
//   }

//   try {
//     await mongoose.connect(uri, {
//       serverSelectionTimeoutMS: 5000,
//       autoIndex: true,
//     });
//     return true;
//   } catch (err) {
//     console.warn(
//       `[MongoDB] Local database not reachable at ${uri} (${err.message}). Server will keep running and retry in 10s.`
//     );
//     if (!retryTimer && process.env.NODE_ENV !== 'test') {
//       retryTimer = setTimeout(() => {
//         retryTimer = null;
//         connectDB();
//       }, 10000);
//       if (retryTimer.unref) retryTimer.unref();
//     }
//     return false;
//   }
// };

// module.exports = { connectDB, isDbConnected };

const mongoose = require('mongoose');

let retryTimer = null;
let isConnecting = false;

const isDbConnected = () => {
  return mongoose.connection.readyState === 1;
};

const connectDB = async () => {
  if (isDbConnected() || isConnecting) {
    return isDbConnected();
  }

  const uri =
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/airvault';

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
      autoIndex: true,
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

const scheduleRetry = () => {
  if (retryTimer || process.env.NODE_ENV === 'test') {
    return;
  }

  retryTimer = setTimeout(() => {
    retryTimer = null;
    connectDB();
  }, 10000);

  if (retryTimer.unref) {
    retryTimer.unref();
  }
};

module.exports = {
  connectDB,
  isDbConnected,
};
