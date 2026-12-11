
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const pool = require('./config/database');
const { initializeDatabase } = require('./config/database');

const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ============================================================
// TEMPORARY REQUEST DIAGNOSTICS
// ============================================================

app.use((req, res, next) => {
  logger.info('INCOMING HTTP REQUEST', {
    method: req.method,
    path: req.originalUrl,
    origin: req.headers.origin || 'No origin header',
  });

  next();
});

// ============================================================
// SECURITY MIDDLEWARE
// ============================================================

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// ============================================================
// CORS CONFIGURATION
// ============================================================

const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  'https://globaldigitalmarket.online'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header,
      // such as server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin
        .trim()
        .replace(/\/+$/, '');

      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(normalizedOrigin)
      ) {
        return callback(null, true);
      }

      logger.warn('CORS ORIGIN BLOCKED', {
        origin: normalizedOrigin,
        allowedOrigins,
      });

      return callback(
        new Error('Origin not allowed by CORS')
      );
    },

    credentials: true,

    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
    ],

    optionsSuccessStatus: 204,
  })
);

// ============================================================
// BODY PARSERS
// ============================================================

app.use(
  express.json({
    limit: '10mb',
  })
);

app.use(
  express.urlencoded({
    limit: '10mb',
    extended: true,
  })
);

// ============================================================
// API PREFIX
// ============================================================

const API_PREFIX = process.env.API_PREFIX || '/api';

// ============================================================
// HEALTH CHECK
// ============================================================

app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'OK',
    platform: 'GlobalDigitalMarket.online',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// DATABASE HEALTH CHECK
// ============================================================

app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT NOW() AS database_time'
    );

    const usersTable = await pool.query(`
      SELECT EXISTS (
        SELECT
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'users'
      ) AS users_table_exists
    `);

    return res.status(200).json({
      status: 'OK',
      database: 'connected',
      usersTableExists:
        usersTable.rows[0].users_table_exists,
      databaseTime:
        result.rows[0].database_time,
      message:
        usersTable.rows[0].users_table_exists
          ? 'PostgreSQL connected and users table exists.'
          : 'PostgreSQL connected but users table does not exist.',
    });
  } catch (error) {
    logger.error('DATABASE HEALTH CHECK FAILED:', {
      message: error.message,
      code: error.code || null,
    });

    return res.status(500).json({
      status: 'ERROR',
      database: 'not connected',
      message: 'Database health check failed.',
      code: error.code || null,
    });
  }
});

// ============================================================
// AUTH ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/auth`,
  require('./routes/authRoutes')
);

// ============================================================
// USER ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/users`,
  require('./routes/userRoutes')
);

// ============================================================
// SUPPORT / LIVE CHAT
// ============================================================

app.use(
  `${API_PREFIX}/support`,
  require('./routes/supportRoutes')
);

// ============================================================
// PORTFOLIO ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/portfolio`,
  require('./routes/portfolioRoutes')
);

// ============================================================
// TRADING ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/trades`,
  require('./routes/tradeRoutes')
);

// ============================================================
// MARKET ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/market`,
  require('./routes/marketRoutes')
);

// ============================================================
// WALLET ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/wallet`,
  require('./routes/walletRoutes')
);

// ============================================================
// KYC / IDENTITY VERIFICATION
// ============================================================

app.use(
  `${API_PREFIX}/kyc`,
  require('./routes/kycRoutes')
);

// ============================================================
// ADMIN ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/admin`,
  require('./routes/adminRoutes')
);

// ============================================================
// TESTIMONIAL ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/testimonials`,
  require('./routes/testimonialRoutes')
);

// ============================================================
// NOTIFICATION ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/notifications`,
  require('./routes/notificationRoutes')
);

// ============================================================
// EMAIL ROUTES
// ============================================================

app.use(
  `${API_PREFIX}/email`,
  require('./routes/emailRoutes')
);

// ============================================================
// LEGACY SIGNUP REDIRECT
// ============================================================

app.get('/signup.html', (req, res) => {
  return res.redirect(
    `${API_PREFIX}/auth/register`
  );
});

// ============================================================
// API 404 HANDLER
// ============================================================

app.use((req, res) => {
  logger.warn('API ENDPOINT NOT FOUND', {
    method: req.method,
    path: req.originalUrl,
  });

  return res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
  });
});

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

app.use(errorHandler);

// ============================================================
// SERVER CONFIGURATION
// ============================================================

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// ============================================================
// START SERVER
// ============================================================

const startServer = async () => {
  try {
    await initializeDatabase();

    logger.info(
      'Database initialization completed successfully'
    );

    app.listen(PORT, HOST, () => {
      logger.info(
        `GlobalDigitalMarket.online API running on ${HOST}:${PORT}`
      );
    });
  } catch (error) {
    logger.error('Server startup failed:', {
      message: error.message,
      stack: error.stack,
    });

    process.exit(1);
  }
};

// ============================================================
// START APPLICATION
// ============================================================

if (require.main === module) {
  startServer();
}

module.exports = app;

