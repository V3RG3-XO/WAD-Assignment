const mongoose = require('mongoose');

const proPlanSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, enum: ['free', 'pro-monthly'] },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    price: { type: Number, required: true, min: 0 },
    billingPeriod: { type: String, required: true, enum: ['forever', 'month'] },
    features: [{ type: String, trim: true, maxlength: 100 }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProPlan', proPlanSchema);
