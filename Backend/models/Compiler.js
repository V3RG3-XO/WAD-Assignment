const mongoose = require('mongoose');

const compilerSchema = new mongoose.Schema(
  {
    language: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 40
    },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    fileName: { type: String, required: true, trim: true, maxlength: 40 },
    badge: { type: String, required: true, trim: true, maxlength: 60 },
    icon: { type: String, default: '' },
    enabled: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Compiler', compilerSchema);
