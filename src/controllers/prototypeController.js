const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');
const Prototype = require('../models/Prototype');

class PrototypeController {
  async generate(req, res) {
    try {
      const { conversationId } = req.body;
      console.log('🎨 Prototype generation request');
      console.log('Conversation ID:', conversationId);

      if (!conversationId) {
        console.log('❌ Missing conversation ID');
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      // Get conversation history
      console.log('📚 Fetching conversation history');
      const messages = await Conversation.getMessages(conversationId);
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));
      console.log(`Loaded ${messages.length} messages`);

      // Extract requirements from conversation
      const requirements = messages
        .filter(msg => msg.role === 'user')
        .map(msg => msg.content)
        .join('\n');
      console.log('Requirements extracted:', requirements.substring(0, 100) + '...');

      // Generate prototype
      console.log('🤖 Requesting AI to generate prototype...');
      const prototypeResult = await aiService.generatePrototype(requirements, formattedHistory);

      if (!prototypeResult.success) {
        console.log('❌ Prototype generation failed:', prototypeResult.error);
        return res.status(500).json(prototypeResult);
      }

      console.log('✅ Prototype HTML generated');
      console.log('HTML length:', prototypeResult.html.length, 'characters');

      // Get next version number
      const version = await Prototype.getNextVersion(conversationId);
      console.log('Prototype version:', version);

      // Save prototype
      console.log('💾 Saving prototype to database');
      await Prototype.create(conversationId, 'html', prototypeResult.html, version);

      console.log('✅ Prototype generation completed\n');
      res.json({
        success: true,
        html: prototypeResult.html,
        version,
        conversationId
      });

    } catch (error) {
      console.error('❌ Generate prototype error:', error.message);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async getLatest(req, res) {
    try {
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      const prototype = await Prototype.getLatest(conversationId);

      if (!prototype) {
        return res.status(404).json({ 
          success: false, 
          error: 'No prototype found' 
        });
      }

      res.json({
        success: true,
        prototype
      });

    } catch (error) {
      console.error('Get prototype error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async approve(req, res) {
    try {
      const { prototypeId } = req.body;

      if (!prototypeId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Prototype ID is required' 
        });
      }

      await Prototype.updateStatus(prototypeId, 'approved');

      res.json({
        success: true,
        message: 'Prototype approved'
      });

    } catch (error) {
      console.error('Approve prototype error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async requestChanges(req, res) {
    try {
      const { prototypeId, conversationId, changes } = req.body;

      if (!prototypeId || !conversationId || !changes) {
        return res.status(400).json({ 
          success: false, 
          error: 'Prototype ID, conversation ID, and changes are required' 
        });
      }

      // Mark current prototype as rejected
      await Prototype.updateStatus(prototypeId, 'rejected');

      // Add change request to conversation
      await Conversation.addMessage(conversationId, 'user', changes);

      // Get AI response about changes
      const messages = await Conversation.getMessages(conversationId);
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const aiResponse = await aiService.askClarifyingQuestion(formattedHistory);

      if (aiResponse.success) {
        await Conversation.addMessage(conversationId, 'assistant', aiResponse.message);
      }

      res.json({
        success: true,
        message: 'Change request submitted',
        aiResponse: aiResponse.message
      });

    } catch (error) {
      console.error('Request changes error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async getAllVersions(req, res) {
    try {
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      const prototypes = await Prototype.getAll(conversationId);

      res.json({
        success: true,
        prototypes
      });

    } catch (error) {
      console.error('Get all versions error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
}

module.exports = new PrototypeController();
