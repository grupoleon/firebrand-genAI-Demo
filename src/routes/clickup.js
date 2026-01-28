const express = require('express');
const router = express.Router();
const clickupController = require('../controllers/clickupController');

// Create a ClickUp task from approved prototype
router.post('/create-task', clickupController.createTask);

// Get project details
router.get('/project/:conversationId', clickupController.getProjectDetails);

module.exports = router;
