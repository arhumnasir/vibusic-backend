const mongoose = require('mongoose');
module.exports = mongoose.model('LikedSong', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  songId: { type: String, required: true }, title: String, artist: String, image: String, duration: Number
}, { timestamps: true }).index({ user: 1, songId: 1 }, { unique: true }));
