const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { once } = require('node:events');
const Compiler = require('../models/Compiler');
const ContactMessage = require('../models/ContactMessage');
const ProPlan = require('../models/ProPlan');
const ProSignup = require('../models/ProSignup');
const Tutorial = require('../models/Tutorial');
const { app } = require('../server');

const compilerData = [
  { _id: 'compiler-python', language: 'Python', title: 'Python Editor', fileName: 'main.py', badge: 'Python 3' }
];
const tutorialData = [
  { _id: 'tutorial-python', slug: 'python', title: 'Python', compilerLanguage: 'Python', published: true }
];
const planData = [
  { key: 'free', name: 'Free', price: 0, billingPeriod: 'forever', features: ['Use compilers'] },
  { key: 'pro-monthly', name: 'Programiz PRO', price: 12, billingPeriod: 'month', features: ['Guided learning'] }
];

function queryResult(data) {
  return {
    sort() { return this; },
    limit() { return this; },
    lean: async () => data
  };
}

const originals = {
  compilerFind: Compiler.find,
  compilerFindOne: Compiler.findOne,
  compilerCount: Compiler.countDocuments,
  compilerCreate: Compiler.create,
  compilerFindById: Compiler.findById,
  compilerDelete: Compiler.findByIdAndDelete,
  tutorialFind: Tutorial.find,
  tutorialFindOne: Tutorial.findOne,
  tutorialCount: Tutorial.countDocuments,
  tutorialCreate: Tutorial.create,
  tutorialFindById: Tutorial.findById,
  tutorialDelete: Tutorial.findByIdAndDelete,
  planFind: ProPlan.find,
  contactCreate: ContactMessage.create,
  contactFind: ContactMessage.find,
  signupCreate: ProSignup.create,
  signupFind: ProSignup.find
};

let server;
let baseUrl;
let priorAdminKey;

before(async () => {
  priorAdminKey = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = 'test-admin-key';
  Compiler.find = () => queryResult(compilerData);
  Compiler.findOne = async () => compilerData[0];
  Compiler.countDocuments = async () => compilerData.length;
  Compiler.create = async (data) => ({ _id: 'compiler-created', ...data });
  Compiler.findById = async (id) => id === 'compiler-created' ? {
    _id: id,
    language: 'C',
    title: 'C Compiler',
    description: 'Compile C code.',
    fileName: 'main.c',
    badge: 'GCC',
    icon: '',
    enabled: true,
    set(changes) { Object.assign(this, changes); },
    async save() { return this; }
  } : null;
  Compiler.findByIdAndDelete = async (id) => id === 'compiler-created' ? { _id: id, icon: '' } : null;
  Tutorial.find = () => queryResult(tutorialData);
  Tutorial.findOne = async () => tutorialData[0];
  Tutorial.countDocuments = async () => tutorialData.length;
  Tutorial.create = async (data) => ({ _id: 'tutorial-created', ...data });
  Tutorial.findById = async (id) => id === 'tutorial-created' ? {
    _id: id,
    title: 'Python',
    slug: 'python',
    description: 'Learn Python.',
    compilerLanguage: 'Python',
    image: '',
    published: true,
    set(changes) { Object.assign(this, changes); },
    async save() { return this; }
  } : null;
  Tutorial.findByIdAndDelete = async (id) => id === 'tutorial-created' ? { _id: id, image: '' } : null;
  ProPlan.find = () => queryResult(planData);
  ContactMessage.create = async (data) => ({ id: 'contact-test-id', ...data });
  ContactMessage.find = () => queryResult([]);
  ProSignup.create = async (data) => ({ id: 'signup-test-id', ...data });
  ProSignup.find = () => queryResult([]);

  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    server.close();
    await once(server, 'close');
  }
  Compiler.find = originals.compilerFind;
  Compiler.findOne = originals.compilerFindOne;
  Compiler.countDocuments = originals.compilerCount;
  Compiler.create = originals.compilerCreate;
  Compiler.findById = originals.compilerFindById;
  Compiler.findByIdAndDelete = originals.compilerDelete;
  Tutorial.find = originals.tutorialFind;
  Tutorial.findOne = originals.tutorialFindOne;
  Tutorial.countDocuments = originals.tutorialCount;
  Tutorial.create = originals.tutorialCreate;
  Tutorial.findById = originals.tutorialFindById;
  Tutorial.findByIdAndDelete = originals.tutorialDelete;
  ProPlan.find = originals.planFind;
  ContactMessage.create = originals.contactCreate;
  ContactMessage.find = originals.contactFind;
  ProSignup.create = originals.signupCreate;
  ProSignup.find = originals.signupFind;
  if (priorAdminKey === undefined) delete process.env.ADMIN_API_KEY;
  else process.env.ADMIN_API_KEY = priorAdminKey;
});

test('public catalog, submissions, guarded admin views, and static pages work', async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).data.status, 'ok');

  const homepage = await fetch(`${baseUrl}/`);
  assert.equal(homepage.status, 200);
  assert.match(await homepage.text(), /compilerCardsContainer/);

  const tutorials = await fetch(`${baseUrl}/api/tutorials`);
  assert.deepEqual((await tutorials.json()).data, tutorialData);
  const compilers = await fetch(`${baseUrl}/api/compilers`);
  assert.deepEqual((await compilers.json()).data, compilerData);
  const plans = await fetch(`${baseUrl}/api/pro-plans`);
  assert.deepEqual((await plans.json()).data, planData);
  const stats = await fetch(`${baseUrl}/api/stats`);
  assert.deepEqual((await stats.json()).data, { tutorialCount: 1, compilerCount: 1 });

  const contact = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Learner', email: 'learner@example.com', message: 'A question' })
  });
  assert.equal(contact.status, 201);
  assert.match((await contact.json()).message, /received/);

  const signup = await fetch(`${baseUrl}/api/pro-signups`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Learner', email: 'pro@example.com' })
  });
  assert.equal(signup.status, 201);
  assert.match((await signup.json()).message, /PRO signup/);

  const unauthenticated = await fetch(`${baseUrl}/api/admin/tutorials`);
  assert.equal(unauthenticated.status, 401);
  const adminHeaders = { Authorization: 'Bearer test-admin-key' };
  const invalidImageForm = new FormData();
  invalidImageForm.append('image', new Blob(['not an image'], { type: 'image/gif' }), 'invalid.gif');
  const rejectedImage = await fetch(`${baseUrl}/api/admin/tutorials`, {
    method: 'POST',
    headers: adminHeaders,
    body: invalidImageForm
  });
  assert.equal(rejectedImage.status, 400);
  assert.match((await rejectedImage.json()).message, /JPEG, PNG, and WebP/);
  const adminTutorials = await fetch(`${baseUrl}/api/admin/tutorials`, { headers: adminHeaders });
  assert.equal(adminTutorials.status, 200);
  const createdTutorial = await fetch(`${baseUrl}/api/admin/tutorials`, {
    method: 'POST',
    headers: { ...adminHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Rust', slug: 'rust', description: 'Learn Rust.', compilerLanguage: 'Rust' })
  });
  assert.equal(createdTutorial.status, 201);
  const tutorialId = (await createdTutorial.json()).data._id;
  const updatedTutorial = await fetch(`${baseUrl}/api/admin/tutorials/${tutorialId}`, {
    method: 'PUT',
    headers: { ...adminHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: 'Updated description.' })
  });
  assert.equal(updatedTutorial.status, 200);
  assert.equal((await updatedTutorial.json()).data.description, 'Updated description.');
  const deletedTutorial = await fetch(`${baseUrl}/api/admin/tutorials/${tutorialId}`, {
    method: 'DELETE',
    headers: adminHeaders
  });
  assert.equal(deletedTutorial.status, 200);

  const createdCompiler = await fetch(`${baseUrl}/api/admin/compilers`, {
    method: 'POST',
    headers: { ...adminHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'Rust', title: 'Rust Compiler', description: 'Compile Rust code.', fileName: 'main.rs', badge: 'Rust' })
  });
  assert.equal(createdCompiler.status, 201);
  const compilerId = (await createdCompiler.json()).data._id;
  const updatedCompiler = await fetch(`${baseUrl}/api/admin/compilers/${compilerId}`, {
    method: 'PUT',
    headers: { ...adminHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: 'Updated compiler.' })
  });
  assert.equal(updatedCompiler.status, 200);
  assert.equal((await updatedCompiler.json()).data.description, 'Updated compiler.');
  const deletedCompiler = await fetch(`${baseUrl}/api/admin/compilers/${compilerId}`, {
    method: 'DELETE',
    headers: adminHeaders
  });
  assert.equal(deletedCompiler.status, 200);

  const messages = await fetch(`${baseUrl}/api/admin/contact-messages`, { headers: adminHeaders });
  assert.equal(messages.status, 200);
  const signups = await fetch(`${baseUrl}/api/admin/pro-signups`, { headers: adminHeaders });
  assert.equal(signups.status, 200);

  const adminPage = await fetch(`${baseUrl}/admin.html`);
  assert.equal(adminPage.status, 200);
  assert.match(await adminPage.text(), /tutorialForm/);
});
