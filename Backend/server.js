const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const adminRoutes = require('./routes/adminRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const seedInitialData = require('./seed/initialData');

const app = express();
const frontendDirectory = path.resolve(__dirname, '..', 'frontend');
const uploadDirectory = path.resolve(__dirname, 'uploads');
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return next();
});
app.use(cors({
  origin(origin, callback) {
    if (!origin || !allowedOrigins.length || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  }
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use('/uploads', express.static(uploadDirectory, { dotfiles: 'deny', fallthrough: false, index: false }));

app.get('/api/health', (_req, res) => {
  const mongoose = require('mongoose');
  res.json({ data: { status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } });
});
app.use('/api', catalogRoutes);
app.use('/api', submissionRoutes);
app.use('/api/admin', adminRoutes);
app.use(express.static(frontendDirectory, { dotfiles: 'deny' }));
app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use(errorHandler);

async function startServer() {
  await connectDB();
  await seedInitialData();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`Programiz app is available at http://localhost:${port}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start the application:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
