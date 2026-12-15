const rateLimit = require('express-rate-limit');
const common = { standardHeaders: true, legacyHeaders: false, handler: (req, res) => res.status(429).json({ success: false, message: 'Too many requests. Please try again later.', errors: [] }) };
exports.authLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 12 });
exports.musicLimiter = rateLimit({ ...common, windowMs: 60 * 1000, limit: 90 });
exports.apiLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 300 });
