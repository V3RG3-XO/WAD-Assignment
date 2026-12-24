const Compiler = require('../models/Compiler');
const ProPlan = require('../models/ProPlan');
const Tutorial = require('../models/Tutorial');

const compilers = [
  { language: 'Python', title: 'Python Editor', description: 'Write and run Python code online.', fileName: 'main.py', badge: 'Python 3.10' },
  { language: 'JavaScript', title: 'JavaScript Editor', description: 'Try JavaScript in your browser.', fileName: 'script.js', badge: 'Node.js v18.15' },
  { language: 'HTML', title: 'HTML Editor', description: 'Build and preview HTML and CSS.', fileName: 'index.html', badge: 'HTML5 & CSS3' },
  { language: 'C', title: 'C Compiler', description: 'Compile and practice C programs.', fileName: 'main.c', badge: 'GCC 10.2 (C17)' },
  { language: 'C++', title: 'C++ Compiler', description: 'Compile and practice C++ programs.', fileName: 'main.cpp', badge: 'G++ 10.2 (C++17)' }
];

const tutorials = [
  { title: 'Python', slug: 'python', description: 'Start with variables, functions, loops, and hands-on examples.', compilerLanguage: 'Python' },
  { title: 'JavaScript', slug: 'javascript', description: 'Learn core syntax, arrays, functions, and browser scripting.', compilerLanguage: 'JavaScript' },
  { title: 'HTML & Tailwind CSS', slug: 'html-tailwind', description: 'Structure pages with HTML and build responsive interfaces with utility classes.', compilerLanguage: 'HTML' },
  { title: 'C', slug: 'c', description: 'Explore types, control flow, functions, and memory fundamentals.', compilerLanguage: 'C' },
  { title: 'C++', slug: 'cpp', description: 'Practice modern C++ fundamentals, containers, and algorithms.', compilerLanguage: 'C++' },
  { title: 'Data Structures & Algorithms', slug: 'dsa', description: 'Learn to reason about common data structures and problem-solving patterns.', compilerLanguage: 'Python' }
];

const plans = [
  {
    key: 'free',
    name: 'Free',
    description: 'For exploring and practicing at your own pace.',
    price: 0,
    billingPeriod: 'forever',
    features: ['Use online compilers', 'Browse programming tutorials', 'Practice with code examples']
  },
  {
    key: 'pro-monthly',
    name: 'Programiz PRO',
    description: 'Structured courses and support for steady progress.',
    price: 12,
    billingPeriod: 'month',
    features: ['Guided, structured learning paths', 'Progress tracking and practice', 'Learn at your own pace']
  }
];

async function seedInitialData() {
  if ((await Compiler.countDocuments()) === 0) await Compiler.insertMany(compilers);
  if ((await Tutorial.countDocuments()) === 0) await Tutorial.insertMany(tutorials);
  if ((await ProPlan.countDocuments()) === 0) await ProPlan.insertMany(plans);
}

module.exports = seedInitialData;
