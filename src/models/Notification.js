const mongoose = require('mongoose');
module.exports = mongoose.model('Notification', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['system','social','subscription','security'], default: 'system' },
  title: { type: String, required: true, maxlength: 120 }, message: { type: String, required: true, maxlength: 500 },
  data: { type: mongoose.Schema.Types.Mixed, default: {} }, readAt: { type: Date, default: null }
}, { timestamps: true }).index({ user: 1, readAt: 1, createdAt: -1 }));
