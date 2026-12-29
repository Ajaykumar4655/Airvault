const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const ApiError = require('./utils/ApiError');
const { isDbConnected } = require('./config/db');
const {
  globalLimiter,
  requestSanitizer,
  requireDatabase,
} = require('./middleware/securityMiddleware');

const app = express();
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to AirVault API',
    status: 'Server is running',
    database: isDbConnected() ? 'Connected' : 'Disconnected'
  });
});

// Hide framework fingerprint header
app.disable('x-powered-by');

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new ApiError(403, 'Blocked by AirVault CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(requestSanitizer);

app.use('/api', globalLimiter);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'AirVault API — Advanced Air Parts Pty Ltd (Guildford NSW 2161)',
    dbConnected: isDbConnected(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', requireDatabase, productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/admin', requireDatabase, adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
