require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

process.on('unhandledRejection', (err) => {
  console.warn('[Server] Unhandled promise rejection:', err?.message || err);
});

process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception:', err?.message || err);
});

const startServer = async () => {
  // Non-blocking connect so server stays healthy and retries if local MongoDB starts later
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `[AirVault API] Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });
};

startServer();
