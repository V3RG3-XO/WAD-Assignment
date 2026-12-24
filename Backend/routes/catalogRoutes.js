const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/catalogController');

const router = express.Router();

router.get('/tutorials', asyncHandler(controller.listTutorials));
router.get('/tutorials/:id', asyncHandler(controller.getTutorial));
router.get('/compilers', asyncHandler(controller.listCompilers));
router.get('/compilers/:language', asyncHandler(controller.getCompiler));
router.get('/pro-plans', asyncHandler(controller.listProPlans));
router.get('/stats', asyncHandler(controller.getSiteStats));

module.exports = router;
