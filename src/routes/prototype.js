const express = require('express');
const router = express.Router();
const prototypeController = require('../controllers/prototypeController');

// Generate a new prototype
router.post('/generate', prototypeController.generate);

// Get the latest prototype
router.get('/latest/:conversationId', prototypeController.getLatest);

// Get all prototype versions
router.get('/versions/:conversationId', prototypeController.getAllVersions);

// Approve a prototype
router.post('/approve', prototypeController.approve);

// Request changes to a prototype
router.post('/changes', prototypeController.requestChanges);

module.exports = router;
