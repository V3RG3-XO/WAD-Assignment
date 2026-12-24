const assert = require('node:assert/strict');
const { test } = require('node:test');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

test('MongoDB connection prefers the MONGO_URI environment variable', async () => {
  const previousMongoUri = process.env.MONGO_URI;
  const previousMongoDbUri = process.env.MONGODB_URI;
  const previousConnect = mongoose.connect;
  const expectedUri = 'mongodb://example.test/programiz_test';
  let receivedUri;

  process.env.MONGO_URI = expectedUri;
  delete process.env.MONGODB_URI;
  mongoose.connect = async (uri) => {
    receivedUri = uri;
    return mongoose;
  };

  try {
    await connectDB();
    assert.equal(receivedUri, expectedUri);
  } finally {
    mongoose.connect = previousConnect;
    if (previousMongoUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = previousMongoUri;
    if (previousMongoDbUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previousMongoDbUri;
  }
});

test('MongoDB connection reports missing environment configuration', async () => {
  const previousMongoUri = process.env.MONGO_URI;
  const previousMongoDbUri = process.env.MONGODB_URI;
  delete process.env.MONGO_URI;
  delete process.env.MONGODB_URI;

  try {
    await assert.rejects(connectDB, /Set MONGO_URI or MONGODB_URI in Backend\/\.env/);
  } finally {
    if (previousMongoUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = previousMongoUri;
    if (previousMongoDbUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previousMongoDbUri;
  }
});
