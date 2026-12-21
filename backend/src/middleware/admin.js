import ApiError from '../utils/ApiError.js';

export function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Administrator access required'));
  }
  next();
}

export default adminOnly;
