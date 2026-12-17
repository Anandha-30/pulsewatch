const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = require('./app');
const connectDB = require('./config/db');
const { startScheduler, stopScheduler } = require('./jobs/scheduler');

const PORT = process.env.PORT || 5000;

let server;

connectDB()
  .then(() => {
    // Start the monitoring scheduler after DB is connected
    // Skip starting scheduler during tests
    if (process.env.NODE_ENV !== 'test') {
      startScheduler();
    }

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`${signal} received, shutting down gracefully...`);
  
  // Stop the scheduler to prevent new checks from starting
  stopScheduler();
  
  // Close the HTTP server (stops accepting new connections)
  server.close(async () => {
    console.log('HTTP server closed');
    try {
      // Close MongoDB connection
      const mongoose = require('mongoose');
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  });

  // Force exit if graceful shutdown takes too long
  setTimeout(() => {
    console.error('Forced shutdown after 10s');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));