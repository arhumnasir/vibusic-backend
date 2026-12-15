const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 30, match: /^[a-z0-9_.]+$/ },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  avatar: { type: String, default: '' }, bio: { type: String, maxlength: 300, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isEmailVerified: { type: Boolean, default: false }, isActive: { type: Boolean, default: true },
  premiumStatus: { type: String, enum: ['free', 'active', 'expired', 'cancelled'], default: 'free' },
  premiumExpiry: { type: Date, default: null },
  refreshTokens: [{ tokenHash: String, expiresAt: Date, createdAt: { type: Date, default: Date.now } }],
  passwordResetTokenHash: { type: String, select: false }, passwordResetExpires: { type: Date, select: false },
  emailVerificationTokenHash: { type: String, select: false }, emailVerificationExpires: { type: Date, select: false },
  lastLoginAt: Date
}, { timestamps: true, toJSON: { transform: (_, ret) => { delete ret.passwordHash; delete ret.refreshTokens; delete ret.passwordResetTokenHash; delete ret.passwordResetExpires; delete ret.emailVerificationTokenHash; delete ret.emailVerificationExpires; return ret; } } });
userSchema.index({ email: 1 }, { unique: true }); userSchema.index({ username: 1 }, { unique: true });
module.exports = mongoose.model('User', userSchema);
