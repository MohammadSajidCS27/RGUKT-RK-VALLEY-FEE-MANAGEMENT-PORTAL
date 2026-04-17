const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/.env' });

const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const feeRoutes = require('./routes/feeRoutes');
const scholarshipRoutes = require('./routes/scholarshipRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const queryRoutes = require('./routes/queryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const testRoutes = require('./routes/testRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/test', testRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'University Fee Management Portal API is running.' });
});

// Auto-create database if it doesn't exist
const ensureDatabase = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``
  );
  console.log(`✅ Database "${process.env.DB_NAME}" ensured.`);
  await connection.end();
};

// Start server
const startServer = async () => {
  try {
    await ensureDatabase();

    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    // Sync tables without altering existing ones
    await sequelize.sync();
    console.log('✅ Database synced.');

    // Try to listen, if port in use, try next ports until available
    const tryPort = async (port, maxAttempts = 10) => {
      for (let i = 0; i < maxAttempts; i++) {
        try {
          const currentPort = port + i;
          const server = await new Promise((resolve, reject) => {
            const s = app.listen(currentPort, () => {
              console.log(`🚀 Server running on http://localhost:${currentPort}`);
              resolve(s);
            });
            s.on('error', (err) => {
              if (err.code === 'EADDRINUSE') {
                s.close(() => {}); // Close the server attempt
                reject(new Error('PORT_IN_USE'));
              } else {
                reject(err);
              }
            });
          });
          return server;
        } catch (err) {
          if (err.message === 'PORT_IN_USE') {
            console.log(`Port ${port + i} in use, trying ${port + i + 1}...`);
            continue;
          }
          throw err;
        }
      }
      throw new Error(`Could not find an available port after ${maxAttempts} attempts`);
    };

    try {
      await tryPort(PORT);
    } catch (error) {
      console.error('❌ Unable to start server:', error.message);
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
};

startServer();
