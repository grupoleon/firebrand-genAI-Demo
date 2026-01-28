const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Send a message in the chat
router.post('/message', chatController.sendMessage);

// Get conversation history
router.get('/history/:conversationId', chatController.getHistory);

// Start a new conversation
router.post('/new', chatController.startNewConversation);

module.exports = router;
