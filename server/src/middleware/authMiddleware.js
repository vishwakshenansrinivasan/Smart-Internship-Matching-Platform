import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { errorResponse } from '../utils/apiResponse.js';

export const protect = async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 'Not authorized. Please log in to continue.', 401);
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_jwt_key_smart_internship_matching_2026_dev_key'
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      return errorResponse(res, 'User no longer exists.', 401);
    }

    if (user.status === 'blocked') {
      return errorResponse(res, 'Your account has been suspended by an administrator.', 403);
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Token is invalid or expired. Please re-authenticate.', 401);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Role [${req.user?.role || 'anonymous'}] is not permitted to access this resource.`,
        403
      );
    }
    next();
  };
};

export const optionalProtect = async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_jwt_key_smart_internship_matching_2026_dev_key'
    );
    const user = await User.findById(decoded.id);
    if (user && user.status !== 'blocked') {
      req.user = user;
    }
  } catch (err) {
    // Continue without req.user for optional auth
  }
  next();
};

export default {
  protect,
  authorize,
  optionalProtect
};
