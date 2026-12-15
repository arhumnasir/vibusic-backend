const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sha256, randomToken } = require('../utils/crypto');
const AppError = require('../utils/AppError');
const ms = value => { const m = /^(\d+)([smhd])$/.exec(value || '15m'); return m ? Number(m[1]) * ({s:1000,m:60000,h:3600000,d:86400000}[m[2]]) : 900000; };
exports.hashPassword = password => bcrypt.hash(password, 12);
exports.comparePassword = (password, hash) => bcrypt.compare(password, hash);
exports.issueTokens = async user => {
  const accessToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' });
  const refreshToken = randomToken();
  const expiresAt = new Date(Date.now() + ms(process.env.JWT_REFRESH_EXPIRES_IN || '7d'));
  user.refreshTokens = (user.refreshTokens || []).filter(t => t.expiresAt > new Date()).slice(-4);
  user.refreshTokens.push({ tokenHash: sha256(refreshToken), expiresAt });
  await user.save();
  return { accessToken, refreshToken, accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' };
};
exports.rotateRefresh = async token => {
  if (!token) throw new AppError('Refresh token required.', 401);
  const hash = sha256(token);
  const user = await User.findOne({ 'refreshTokens.tokenHash': hash }).select('+refreshTokens');
  if (!user || !user.isActive) throw new AppError('Invalid refresh token.', 401);
  const entry = user.refreshTokens.find(t => t.tokenHash === hash);
  if (!entry || entry.expiresAt < new Date()) throw new AppError('Refresh token expired.', 401);
  user.refreshTokens = user.refreshTokens.filter(t => t.tokenHash !== hash);
  const tokens = await exports.issueTokens(user);
  return { user, tokens };
};
exports.revokeRefresh = async (user, token) => {
  if (!token) return;
  user.refreshTokens = user.refreshTokens.filter(t => t.tokenHash !== sha256(token));
  await user.save();
};
