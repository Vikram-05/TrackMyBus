import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler = (err, req, res, _next) => {

  console.error('🔥 GLOBAL ERROR:', err); 
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  if (status >= 500) logger.error({ err }, message);
  res.status(status).json({
    success: false,
    message,
    details: err.details || undefined,
  });
};