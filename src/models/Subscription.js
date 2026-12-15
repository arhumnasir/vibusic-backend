const mongoose = require('mongoose');
module.exports = mongoose.model('Subscription', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  plan: { type: String, enum: ['monthly','yearly'], required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
  planName: { type: String, default: '' },
  featureSnapshot: { type: [String], default: [] },
  status: { type: String, enum: ['pending','active','expired','cancelled','failed'], default: 'pending' },
  startsAt: Date, expiresAt: Date, provider: String, providerSubscriptionId: String,
  complimentary: { type: Boolean, default: false }, assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true }));
