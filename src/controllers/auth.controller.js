const User = require('../models/User');
const auth = require('../services/auth.service');
const email = require('../services/email.service');
const { randomToken, sha256 } = require('../utils/crypto');
const AppError = require('../utils/AppError');
const { ok } = require('../utils/apiResponse');
const cookieOpts = (path) => ({ httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: process.env.COOKIE_SAME_SITE || 'lax', path });
const setCookies = (res, t) => {
  res.cookie('accessToken', t.accessToken, { ...cookieOpts('/api/v1'), maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', t.refreshToken, { ...cookieOpts('/api/v1/auth'), maxAge: 7 * 86400000 });
};
exports.register = async (req,res) => {
  const { name, username, email: mail, password, avatar } = req.body;
  const existing = await User.findOne({ $or: [{ email: mail.toLowerCase() }, { username: username.toLowerCase() }] });
  if (existing) throw new AppError('Email or username is already in use.', 409);
  const user = await User.create({ name, username, email: mail, avatar: typeof avatar === 'string' ? avatar : '', passwordHash: await auth.hashPassword(password) });
  const verificationToken = randomToken();
  user.emailVerificationTokenHash = sha256(verificationToken);
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  // Email delivery must never turn a successfully-created account into a failed signup.
  try { await email.send({ to:user.email, subject:'Verify your Vibusic email', text:`Your verification token is: ${verificationToken}` }); }
  catch (mailError) { console.warn('Vibusic verification email could not be sent:', mailError.message); }
  const tokens = await auth.issueTokens(user); setCookies(res,tokens);
  if (process.env.NODE_ENV !== 'production' && !process.env.EMAIL_HOST) console.info(`Development email verification token for ${user.email}: ${verificationToken}`);
  ok(res,{ user, accessToken: tokens.accessToken },'Account created. Verify your email to complete setup.',201);
};
exports.login = async (req,res) => {
  const identity = req.body.identity.toLowerCase();
  const user = await User.findOne({ $or: [{ email: identity }, { username: identity }] }).select('+passwordHash +refreshTokens');
  if (!user || !user.isActive || !(await auth.comparePassword(req.body.password,user.passwordHash))) throw new AppError('Invalid credentials.',401);
  user.lastLoginAt = new Date(); await user.save();
  const tokens = await auth.issueTokens(user); setCookies(res,tokens);
  ok(res,{ user, accessToken: tokens.accessToken },'Signed in.');
};
exports.refresh = async (req,res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  const result = await auth.rotateRefresh(token); setCookies(res,result.tokens);
  ok(res,{ user: result.user, accessToken: result.tokens.accessToken },'Session refreshed.');
};
exports.logout = async (req,res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  await auth.revokeRefresh(req.user,token);
  res.clearCookie('accessToken',cookieOpts('/api/v1')); res.clearCookie('refreshToken',cookieOpts('/api/v1/auth'));
  ok(res,{},'Signed out.');
};
exports.me = async (req,res) => ok(res,{ user:req.user });
exports.forgotPassword = async (req,res) => {
  const user = await User.findOne({ email:req.body.email.toLowerCase() }).select('+passwordResetTokenHash +passwordResetExpires');
  // Always return the same message to avoid account enumeration.
  if (user) {
    const token = randomToken(); user.passwordResetTokenHash=sha256(token); user.passwordResetExpires=new Date(Date.now()+30*60000); await user.save();
    const url = `${process.env.PASSWORD_RESET_URL || 'http://localhost:5173/reset-password'}?token=${token}`;
    await email.send({ to:user.email, subject:'Vibusic password reset', text:`Reset your password using this link: ${url}` });
    if (process.env.NODE_ENV !== 'production') console.info(`Development password reset token for ${user.email}: ${token}`);
  }
  ok(res,{},'If the account exists, password reset instructions will be sent.');
};
exports.resetPassword = async (req,res) => {
  const user = await User.findOne({ passwordResetTokenHash:sha256(req.body.token), passwordResetExpires:{ $gt:new Date() } }).select('+passwordHash +passwordResetTokenHash +passwordResetExpires +refreshTokens');
  if (!user) throw new AppError('Reset token is invalid or expired.',400);
  user.passwordHash=await auth.hashPassword(req.body.password); user.passwordResetTokenHash=undefined; user.passwordResetExpires=undefined; user.refreshTokens=[]; await user.save();
  ok(res,{},'Password updated. Please sign in again.');
};
exports.changePassword = async (req,res) => {
  const user = await User.findById(req.user.id).select('+passwordHash +refreshTokens');
  if (!(await auth.comparePassword(req.body.currentPassword,user.passwordHash))) throw new AppError('Current password is incorrect.',400);
  user.passwordHash=await auth.hashPassword(req.body.newPassword); user.refreshTokens=[]; await user.save();
  ok(res,{},'Password changed. Please sign in again.');
};

exports.verifyEmail = async (req,res) => {
  const user = await User.findOne({ emailVerificationTokenHash:sha256(req.body.token), emailVerificationExpires:{ $gt:new Date() } }).select('+emailVerificationTokenHash +emailVerificationExpires');
  if (!user) throw new AppError('Verification token is invalid or expired.',400);
  user.isEmailVerified=true; user.emailVerificationTokenHash=undefined; user.emailVerificationExpires=undefined; await user.save();
  ok(res,{ user },'Email verified.');
};
exports.resendVerification = async (req,res) => {
  const user = await User.findById(req.user.id).select('+emailVerificationTokenHash +emailVerificationExpires');
  if (user.isEmailVerified) return ok(res,{},'Email is already verified.');
  const token=randomToken(); user.emailVerificationTokenHash=sha256(token); user.emailVerificationExpires=new Date(Date.now()+24*60*60*1000); await user.save();
  await email.send({to:user.email,subject:'Verify your Vibusic email',text:`Your verification token is: ${token}`});
  if(process.env.NODE_ENV!=='production'&&!process.env.EMAIL_HOST) console.info(`Development email verification token for ${user.email}: ${token}`);
  ok(res,{},'If email delivery is configured, a verification message has been sent.');
};
