import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';

export class ApplicationException extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, next) => {
  logger.error(`Error details: ${err.message}`);
  if (err.stack && env.NODE_ENV === 'development') {
    logger.error(err.stack);
  }

  // Zod validation error
  if (err.name === 'ZodError') {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return sendError(res, 'Validation failed.', errors, 400);
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const errors = [
      {
        field,
        message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`,
      },
    ];
    return sendError(res, 'Duplicate entry found.', errors, 400);
  }

  // MongoDB CastError
  if (err.name === 'CastError') {
    const errors = [
      {
        field: err.path,
        message: `Invalid format for field '${err.path}'.`,
      },
    ];
    return sendError(res, 'Resource identifier cast failed.', errors, 400);
  }

  // JWT validation errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid authentication token.', [{ message: err.message }], 401);
  }
  if (err.name === 'TokenExpiredError') {
    return sendError(res, 'Authentication token expired.', [{ message: 'Please log in again.' }], 401);
  }

  // Custom Application Error
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'An internal server error occurred.';
  const errors = err.errors || [{ message: err.message }];

  return sendError(res, message, errors, statusCode);
};

export default errorHandler;
