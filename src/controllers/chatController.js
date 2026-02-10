const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');

class ChatController {
  async sendMessage(req, res) {
    try {
      const { message, conversationId } = req.body;
      console.log('📩 Incoming chat message');
      console.log('Conversation ID:', conversationId);
      console.log('User message:', message);

      if (!message || !conversationId) {
        console.log('❌ Missing required fields');
        return res.status(400).json({ 
          success: false, 
          error: 'Message and conversation ID are required' 
        });
      }

      // Ensure conversation exists
      console.log('🔍 Checking if conversation exists...');
      let conversation = await Conversation.getConversation(conversationId);
      if (!conversation) {
        console.log('➕ Creating new conversation');
        await Conversation.create(conversationId);
      } else {
        console.log('✅ Conversation exists');
      }

      // Save user message
      console.log('💾 Saving user message to database');
      await Conversation.addMessage(conversationId, 'user', message);

      // Get conversation history
      console.log('📚 Fetching conversation history');
      const messages = await Conversation.getMessages(conversationId);
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));
      console.log(`History loaded: ${messages.length} messages`);

      // Get AI response
      console.log('🤖 Requesting AI response...');
      const aiResponse = await aiService.askClarifyingQuestion(formattedHistory);

      if (!aiResponse.success) {
        console.log('❌ AI request failed:', aiResponse.error);
        return res.status(500).json(aiResponse);
      }

      console.log('✅ AI response received');
      console.log('Response:', aiResponse.message.substring(0, 100) + '...');

      // Save assistant message
      console.log('💾 Saving AI response to database');
      await Conversation.addMessage(conversationId, 'assistant', aiResponse.message);

      // Check if AI is ready to build
      const isReady = aiResponse.message.includes('READY_TO_BUILD');
      console.log('Ready to build:', isReady);

      console.log('✅ Chat message processed successfully\n');
      res.json({
        success: true,
        message: aiResponse.message,
        readyToBuild: isReady,
        conversationId
      });

    } catch (error) {
      console.error('❌ Chat error:', error.message);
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
