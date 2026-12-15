const mongoose = require('mongoose');
module.exports = mongoose.model('Download', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  songId: { type: String, required: true }, title: String, artist: String, image: String, duration: Number,
  storage: { type: String, enum: ['indexeddb'], default: 'indexeddb' },
  localStored: { type: Boolean, default: false }, sizeBytes: { type: Number, default: null }, savedAt: { type: Date, default: Date.now }
}, { timestamps: true }).index({ user: 1, songId: 1 }, { unique: true }));
