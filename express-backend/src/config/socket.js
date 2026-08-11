import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let io = null;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // JWT Auth Middleware for Socket.IO connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      // Handle token format (e.g. "Bearer <token>" or raw token)
      const tokenString = token.startsWith('Bearer ') ? token.slice(7) : token;
      
      const decoded = jwt.verify(tokenString, env.JWT_SECRET);
      socket.user = decoded; // Contains id, email, username, roles
      next();
    } catch (err) {
      logger.warn(`Unauthorized Socket connection attempt: ${err.message}`);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    logger.info(`Socket connected: ${socket.id} (User: ${userId})`);

    // 1. Join Personal User Room
    socket.join(`user:${userId}`);

    // Join Notification Room
    socket.join(`notifications:${userId}`);

    // 2. Client events listeners
    socket.on('project:join', (projectId) => {
      socket.join(`project:${projectId}`);
      logger.debug(`User ${userId} joined room project:${projectId}`);
    });

    socket.on('project:leave', (projectId) => {
      socket.leave(`project:${projectId}`);
      logger.debug(`User ${userId} left room project:${projectId}`);
    });

    socket.on('typing:start', ({ projectId }) => {
      socket.to(`project:${projectId}`).emit('typing:start', { userId, projectId });
    });

    socket.on('typing:stop', ({ projectId }) => {
      socket.to(`project:${projectId}`).emit('typing:stop', { userId, projectId });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id} (User: ${userId})`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO is not initialized!');
  }
  return io;
};

// Emit event helper
export const emitToUser = (userId, event, data) => {
  try {
    const ioClient = getIO();
    ioClient.to(`user:${userId}`).emit(event, data);
  } catch (error) {
    logger.error(`Error emitting event to user ${userId}: ${error.message}`);
  }
};

export const emitToProject = (projectId, event, data) => {
  try {
    const ioClient = getIO();
    ioClient.to(`project:${projectId}`).emit(event, data);
  } catch (error) {
    logger.error(`Error emitting event to project ${projectId}: ${error.message}`);
  }
};
