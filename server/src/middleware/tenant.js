import { ApiError } from '../utils/ApiError.js';

export const tenant = (req, res, next) => {
  if (!req.user?.schoolId) return next(ApiError.forbidden('No school context'));
  req.schoolId = req.user.schoolId;
  next();
};