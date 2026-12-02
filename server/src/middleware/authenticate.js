import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const authenticate = (req, res, next) => {
  // Prefer httpOnly cookie, fall back to Authorization header (for tools/tests)
  const cookieToken = req.cookies?.at;
  const headerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;

  const token = cookieToken || headerToken;

  if (!token) return next(ApiError.unauthorized());

  try {
    const payload = jwt.verify(token, config.jwt.accessSecret);
    req.user = {
      id: payload.sub,
      role: payload.role,
      schoolId: payload.schoolId,
    };
    next();
  } catch {
    next(ApiError.unauthorized('Token expired or invalid'));
  }
};