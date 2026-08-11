import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { configureCloudinary } from './config/cloudinary.js';
import { initEmail } from './config/email.js';
import { initSocket } from './config/socket.js';
import { logger } from './utils/logger.js';

const startServer = async () => {
  try {
    logger.info('Starting ProjectHub Express Backend...');

    // 1. Connect MongoDB
    await connectDB();

    // 2. Connect Redis
    connectRedis();

    // 3. Configure Cloudinary
    configureCloudinary();

    // 4. Initialize Email transporter
    initEmail();

    // 5. Create HTTP Server
    const server = http.createServer(app);

    // 6. Initialize Socket.IO
    initSocket(server);

    // 7. Start Listening
    server.listen(env.PORT, () => {
      logger.info(`🚀 Primary backend running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });

    // Graceful Shutdown
    const gracefulShutdown = (signal) => {
      logger.info(`Received ${signal}. Shutting down server gracefully...`);
      server.close(() => {
        logger.info('HTTP server closed.');
        // Close MongoDB connection
        import('mongoose').then((mongoose) => {
          mongoose.default.connection.close(false).then(() => {
            logger.info('MongoDB connection closed.');
            process.exit(0);
          });
        });
      });
      
      // Force exit after 10s if graceful shutdown fails
      setTimeout(() => {
        logger.error('Forced shutdown due to timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error(`Critical Server Startup Failure: ${error.message}`);
    process.exit(1);
  }
};

startServer();
