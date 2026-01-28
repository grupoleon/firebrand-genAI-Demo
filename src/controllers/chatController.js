const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');

class ChatController {
  async sendMessage(req, res) {
    try {
      const { message, conversationId } = req.body;

      if (!message || !conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Message and conversation ID are required' 
        });
      }

      // Ensure conversation exists
      let conversation = await Conversation.getConversation(conversationId);
      if (!conversation) {
        await Conversation.create(conversationId);
      }

      // Save user message
      await Conversation.addMessage(conversationId, 'user', message);

      // Get conversation history
      const messages = await Conversation.getMessages(conversationId);
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Get AI response
      const aiResponse = await aiService.askClarifyingQuestion(formattedHistory);

      if (!aiResponse.success) {
        return res.status(500).json(aiResponse);
      }

      // Save assistant message
      await Conversation.addMessage(conversationId, 'assistant', aiResponse.message);

      // Check if AI is ready to build
      const isReady = aiResponse.message.includes('READY_TO_BUILD');

      res.json({
        success: true,
        message: aiResponse.message,
        readyToBuild: isReady,
        conversationId
      });

    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async getHistory(req, res) {
    try {
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      const messages = await Conversation.getMessages(conversationId);

      res.json({
        success: true,
        messages,
        conversationId
      });

    } catch (error) {
      console.error('Get history error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async startNewConversation(req, res) {
    try {
      const conversationId = 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      await Conversation.create(conversationId);

      // Add initial greeting
      const greeting = "Hello! I'm here to help you build a prototype for your project. Let's start by understanding what you need. What kind of application or website are you looking to create?";
      await Conversation.addMessage(conversationId, 'assistant', greeting);

      res.json({
        success: true,
        conversationId,
        initialMessage: greeting
      });

    } catch (error) {
      console.error('Start conversation error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
}

module.exports = new ChatController();
