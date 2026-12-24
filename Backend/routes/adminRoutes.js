const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');
const { imageUpload } = require('../middleware/upload');

const router = express.Router();
router.use(adminAuth);

router.get('/tutorials', asyncHandler(controller.listTutorials));
router.post('/tutorials', imageUpload.single('image'), asyncHandler(controller.createTutorial));
router.put('/tutorials/:id', imageUpload.single('image'), asyncHandler(controller.updateTutorial));
router.delete('/tutorials/:id', asyncHandler(controller.deleteTutorial));

router.get('/compilers', asyncHandler(controller.listCompilers));
router.post('/compilers', imageUpload.single('image'), asyncHandler(controller.createCompiler));
router.put('/compilers/:id', imageUpload.single('image'), asyncHandler(controller.updateCompiler));
router.delete('/compilers/:id', asyncHandler(controller.deleteCompiler));

router.get('/contact-messages', asyncHandler(controller.listContactMessages));
router.get('/pro-signups', asyncHandler(controller.listProSignups));

module.exports = router;
