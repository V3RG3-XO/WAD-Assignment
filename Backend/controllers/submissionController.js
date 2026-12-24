const ContactMessage = require('../models/ContactMessage');
const ProSignup = require('../models/ProSignup');

async function createContactMessage(req, res) {
  const message = await ContactMessage.create({
    name: req.body.name,
    email: req.body.email,
    message: req.body.message
  });
  res.status(201).json({ data: { id: message.id }, message: 'Your message has been received.' });
}

async function createProSignup(req, res) {
  const signup = await ProSignup.create({
    name: req.body.name,
    email: req.body.email,
    plan: 'pro-monthly'
  });
  res.status(201).json({ data: { id: signup.id }, message: 'Your PRO signup request has been received.' });
}

module.exports = { createContactMessage, createProSignup };
