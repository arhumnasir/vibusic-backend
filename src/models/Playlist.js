const mongoose = require('mongoose');
const songSchema = new mongoose.Schema({ songId: { type: String, required: true }, title: String, artist: String, image: String, duration: Number, addedAt: { type: Date, default: Date.now } }, { _id: false });
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 }, description: { type: String, maxlength: 500, default: '' },
  artwork: { type: String, default: '' }, visibility: { type: String, enum: ['private', 'public'], default: 'private' },
  songs: { type: [songSchema], default: [] }
}, { timestamps: true });
schema.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('Playlist', schema);
