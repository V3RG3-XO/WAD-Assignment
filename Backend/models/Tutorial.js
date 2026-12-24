const mongoose = require('mongoose');

const tutorialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
    },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    compilerLanguage: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40
    },
    image: { type: String, default: '' },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Tutorial', tutorialSchema);
