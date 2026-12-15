const mongoose = require('mongoose');
module.exports = mongoose.model('ListeningHistory', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  songId: { type: String, required: true }, title: String, artist: String, image: String, duration: Number,
  completed: { type: Boolean, default: false }, playedAt: { type: Date, default: Date.now, index: true }
}, { timestamps: true }).index({ user: 1, songId: 1, playedAt: -1 }));
