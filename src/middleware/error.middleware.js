const AppError = require('../utils/AppError');
function notFound(req, res, next) { next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404)); }
function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500, message = err.message || 'Internal server error';
  let errors = err.errors || [];
  if (err.name === 'ValidationError') { status = 400; message = 'Validation failed'; errors = Object.values(err.errors).map(e => e.message); }
  if (err.code === 11000) { status = 409; message = 'A record with this value already exists.'; errors = Object.keys(err.keyValue || {}); }
  if (err.name === 'CastError') { status = 400; message = 'Invalid resource identifier.'; }
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ success: false, message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : message, errors });
}
module.exports = { notFound, errorHandler };
