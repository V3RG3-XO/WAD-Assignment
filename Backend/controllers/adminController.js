const fs = require('node:fs/promises');
const path = require('node:path');
const ContactMessage = require('../models/ContactMessage');
const Compiler = require('../models/Compiler');
const ProSignup = require('../models/ProSignup');
const Tutorial = require('../models/Tutorial');
const { uploadDirectory } = require('../middleware/upload');

function uploadedImage(req) {
  return req.file ? `/uploads/${req.file.filename}` : undefined;
}

async function removeStoredImage(imagePath) {
  if (typeof imagePath !== 'string' || !imagePath.startsWith('/uploads/')) return;
  const filePath = path.resolve(uploadDirectory, path.basename(imagePath));
  if (path.dirname(filePath) !== uploadDirectory) return;
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(`Unable to remove uploaded image ${filePath}:`, error);
  }
}

function uploadCleanupOnError(handler) {
  return async function cleanupUploadedFile(req, res, next) {
    try {
      await handler(req, res);
      if (res.statusCode >= 400 && req.file) {
        await removeStoredImage(`/uploads/${req.file.filename}`);
      }
    } catch (error) {
      if (req.file) await removeStoredImage(`/uploads/${req.file.filename}`);
      next(error);
    }
  };
}

const listTutorials = async (_req, res) => {
  const tutorials = await Tutorial.find().sort({ title: 1 }).lean();
  res.json({ data: tutorials });
};

const createTutorial = uploadCleanupOnError(async (req, res) => {
  const tutorial = await Tutorial.create({ ...req.body, image: uploadedImage(req) || req.body.image || '' });
  res.status(201).json({ data: tutorial });
});

const updateTutorial = uploadCleanupOnError(async (req, res) => {
  const tutorial = await Tutorial.findById(req.params.id);
  if (!tutorial) return res.status(404).json({ message: 'Tutorial not found.' });

  const previousImage = tutorial.image;
  const changes = { ...req.body };
  if (req.file) changes.image = uploadedImage(req);
  tutorial.set(changes);
  await tutorial.save();
  if (req.file && previousImage !== tutorial.image) await removeStoredImage(previousImage);
  return res.json({ data: tutorial });
});

const deleteTutorial = async (req, res) => {
  const tutorial = await Tutorial.findByIdAndDelete(req.params.id);
  if (!tutorial) return res.status(404).json({ message: 'Tutorial not found.' });
  await removeStoredImage(tutorial.image);
  return res.json({ message: 'Tutorial deleted.' });
};

const listCompilers = async (_req, res) => {
  const compilers = await Compiler.find().sort({ language: 1 }).lean();
  res.json({ data: compilers });
};

const createCompiler = uploadCleanupOnError(async (req, res) => {
  const compiler = await Compiler.create({ ...req.body, icon: uploadedImage(req) || req.body.icon || '' });
  res.status(201).json({ data: compiler });
});

const updateCompiler = uploadCleanupOnError(async (req, res) => {
  const compiler = await Compiler.findById(req.params.id);
  if (!compiler) return res.status(404).json({ message: 'Compiler not found.' });

  const previousIcon = compiler.icon;
  const changes = { ...req.body };
  if (req.file) changes.icon = uploadedImage(req);
  compiler.set(changes);
  await compiler.save();
  if (req.file && previousIcon !== compiler.icon) await removeStoredImage(previousIcon);
  return res.json({ data: compiler });
});

const deleteCompiler = async (req, res) => {
  const compiler = await Compiler.findByIdAndDelete(req.params.id);
  if (!compiler) return res.status(404).json({ message: 'Compiler not found.' });
  await removeStoredImage(compiler.icon);
  return res.json({ message: 'Compiler deleted.' });
};

const listContactMessages = async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(500).lean();
  res.json({ data: messages });
};

const listProSignups = async (_req, res) => {
  const signups = await ProSignup.find().sort({ createdAt: -1 }).limit(500).lean();
  res.json({ data: signups });
};

module.exports = {
  listTutorials,
  createTutorial,
  updateTutorial,
  deleteTutorial,
  listCompilers,
  createCompiler,
  updateCompiler,
  deleteCompiler,
  listContactMessages,
  listProSignups
};
