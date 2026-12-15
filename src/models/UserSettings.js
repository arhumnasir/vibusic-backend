const mongoose = require('mongoose');
module.exports = mongoose.model('UserSettings', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  theme: { type: String, enum: ['dark','light','system'], default: 'dark' },
  audioQuality: { type: String, enum: ['auto','low','medium','high'], default: 'auto' },
  volume: { type: Number, min: 0, max: 1, default: 0.75 },
  shuffle: { type: Boolean, default: false }, repeatMode: { type: String, enum: ['off','all','one'], default: 'off' },
  notifications: { email: { type: Boolean, default: true }, product: { type: Boolean, default: true }, social: { type: Boolean, default: true } },
  privacy: { listeningActivityPublic: { type: Boolean, default: false }, profilePublic: { type: Boolean, default: true } }
}, { timestamps: true }));
