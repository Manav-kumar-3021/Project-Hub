import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  handler: (req, res) => {
    return sendError(
      res,
      'Too many requests from this IP. Please try again later.',
      [{ message: 'Rate limit exceeded. Max 100 requests per 15 minutes.' }],
      429
    );
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15, // Limit each IP to 15 auth requests per hour
  handler: (req, res) => {
    return sendError(
      res,
      'Too many authentication attempts. Please try again in an hour.',
      [{ message: 'Auth rate limit exceeded. Max 15 attempts per hour.' }],
      429
    );
  },
  standardHeaders: true,
  legacyHeaders: false,
});
