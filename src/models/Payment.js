const mongoose = require('mongoose');
module.exports = mongoose.model('Payment', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  provider: { type: String, required: true }, providerPaymentId: String,
  amount: { type: Number, required: true, min: 0 }, currency: { type: String, default: 'PKR' },
  status: { type: String, enum: ['created','pending','succeeded','failed','refunded'], default: 'created' },
  verifiedAt: Date, metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true }));
