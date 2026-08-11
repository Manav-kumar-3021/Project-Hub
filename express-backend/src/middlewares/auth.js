import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { sendError } from '../utils/response.js';

export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return sendError(res, 'Access denied. Authorization token missing.', [{ message: 'Token required.' }], 401);
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    if (!user || user.deleted) {
      return sendError(res, 'The user belonging to this token no longer exists.', [{ message: 'User deleted.' }], 401);
    }

    if (user.status !== 'Active') {
      return sendError(res, 'Your account is suspended or inactive.', [{ message: `Status is ${user.status}.` }], 403);
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', [], 401);
    }

    const hasRole = req.user.roles.some((role) => roles.includes(role));
    if (!hasRole) {
      return sendError(res, 'Permission denied. Insufficient privileges.', [{ message: 'Role unauthorized.' }], 403);
    }

    next();
  };
};
