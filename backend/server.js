require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { validateEnv } = require('./config/validateEnv');

const PORT = process.env.PORT || 5000;

validateEnv();

process.on('unhandledRejection', (err) => {
  console.error('[Server] Unhandled promise rejection:', err?.message || err);
});

process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception:', err?.message || err);
  process.exit(1);
});

const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log(
      `[AirVault API] Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });

  connectDB().catch((err) => {
    console.error('[MongoDB] Connection failed:', err.message);
  });

  return server;
};

startServer();
