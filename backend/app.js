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
const { logSecurityEvent } = require('./utils/securityLogger');
const {
  ALLOWED_ORIGINS,
  globalLimiter,
  requestSanitizer,
  csrfProtection,
  enforceHttps,
  requireDatabase,
} = require('./middleware/securityMiddleware');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Enforce HTTPS in production
app.use(enforceHttps);

// Comprehensive security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: process.env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || ALLOWED_ORIGINS().includes(origin)) return cb(null, true);
      logSecurityEvent('CORS_BLOCKED', { origin });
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
app.use(csrfProtection);

app.use('/api', globalLimiter);

// Hardened static uploads serving (no directory listings, no dotfiles)
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    index: false,
    dotfiles: 'deny',
    maxAge: '1d',
  })
);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to AirVault API',
    status: 'Server is running',
    database: isDbConnected() ? 'Connected' : 'Disconnected',
  });
});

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
