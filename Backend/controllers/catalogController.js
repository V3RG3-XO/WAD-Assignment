const mongoose = require('mongoose');
const Compiler = require('../models/Compiler');
const ProPlan = require('../models/ProPlan');
const Tutorial = require('../models/Tutorial');

async function listTutorials(_req, res) {
  const tutorials = await Tutorial.find({ published: true }).sort({ title: 1 }).lean();
  res.json({ data: tutorials });
}

async function getTutorial(req, res) {
  const query = mongoose.isValidObjectId(req.params.id)
    ? { _id: req.params.id, published: true }
    : { slug: req.params.id, published: true };
  const tutorial = await Tutorial.findOne(query).lean();
  if (!tutorial) return res.status(404).json({ message: 'Tutorial not found.' });
  return res.json({ data: tutorial });
}

async function listCompilers(_req, res) {
  const compilers = await Compiler.find({ enabled: true }).sort({ language: 1 }).lean();
  res.json({ data: compilers });
}

async function getCompiler(req, res) {
  const compiler = await Compiler.findOne({ language: req.params.language, enabled: true }).lean();
  if (!compiler) return res.status(404).json({ message: 'Compiler not found.' });
  return res.json({ data: compiler });
}

async function listProPlans(_req, res) {
  const plans = await ProPlan.find().sort({ price: 1 }).lean();
  res.json({ data: plans });
}

async function getSiteStats(_req, res) {
  const [tutorialCount, compilerCount] = await Promise.all([
    Tutorial.countDocuments({ published: true }),
    Compiler.countDocuments({ enabled: true })
  ]);
  res.json({ data: { tutorialCount, compilerCount } });
}

module.exports = { listTutorials, getTutorial, listCompilers, getCompiler, listProPlans, getSiteStats };
