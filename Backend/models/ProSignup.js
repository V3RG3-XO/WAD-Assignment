const mongoose = require('mongoose');

const proSignupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    plan: { type: String, enum: ['pro-monthly'], default: 'pro-monthly' },
    status: { type: String, enum: ['pending', 'contacted'], default: 'pending' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProSignup', proSignupSchema);
