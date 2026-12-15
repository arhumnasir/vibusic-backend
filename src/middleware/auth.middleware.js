const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
module.exports = async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (!token) throw new AppError('Authentication required.', 401);
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash -refreshTokens -passwordResetTokenHash -passwordResetExpires');
    if (!user || !user.isActive) throw new AppError('Account is unavailable.', 401);
    req.user = user; next();
  } catch (err) { next(err instanceof AppError ? err : new AppError('Invalid or expired access token.', 401)); }
};
