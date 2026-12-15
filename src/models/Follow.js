const mongoose = require('mongoose');
module.exports = mongoose.model('Follow', new mongoose.Schema({
  follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending','accepted'], default: 'accepted' }
}, { timestamps: true }).index({ follower: 1, following: 1 }, { unique: true }));
