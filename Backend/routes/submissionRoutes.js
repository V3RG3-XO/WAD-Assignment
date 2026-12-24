const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/submissionController');

const router = express.Router();

router.post('/contact', asyncHandler(controller.createContactMessage));
router.post('/pro-signups', asyncHandler(controller.createProSignup));

module.exports = router;
