const clickupService = require('../services/clickupService');
const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');
const Prototype = require('../models/Prototype');
const Project = require('../models/Project');

class ClickUpController {
  async createTask(req, res) {
    try {
      const { conversationId } = req.body;
      console.log('📋 ClickUp task creation request');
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

      // Generate summary
      console.log('🤖 Requesting AI to summarize conversation...');
      const summaryResult = await aiService.summarizeConversation(formattedHistory);

      if (!summaryResult.success) {
        console.log('❌ Summary generation failed:', summaryResult.error);
        return res.status(500).json({ 
          success: false, 
          error: 'Failed to generate summary' 
        });
      }

      console.log('✅ Summary generated');
      console.log('Summary:', summaryResult.message.substring(0, 100) + '...');

      // Get latest prototype
      console.log('🔍 Fetching latest prototype');
      const prototype = await Prototype.getLatest(conversationId);
      if (prototype) {
        console.log(`Found prototype v${prototype.version}`);
      }

      // Create project link (this would be a real URL in production)
      const projectLink = `${req.protocol}://${req.get('host')}/project/${conversationId}`;
      console.log('Project link:', projectLink);

      // Prepare project data
      const projectData = {
        title: `AI Prototype Project - ${conversationId}`,
        summary: `${summaryResult.message}\n\n---\n**Project Link:** ${projectLink}\n**Prototype Version:** ${prototype?.version || 'N/A'}`,
        conversationLink: projectLink
      };

      // Create ClickUp task
      console.log('📤 Creating ClickUp task...');
      const taskResult = await clickupService.createTask(projectData);

      if (!taskResult.success) {
        console.log('❌ ClickUp task creation failed:', taskResult.error);
        return res.status(500).json(taskResult);
      }

      console.log('✅ ClickUp task created');
      console.log('Task ID:', taskResult.taskId);
      console.log('Assigned to:', taskResult.assignedTo);

      // Save project record
      console.log('💾 Saving project record to database');
      await Project.create(
        conversationId,
        taskResult.taskId,
        taskResult.engineerId,
        summaryResult.message
      );

      // Update conversation status
      console.log('📝 Updating conversation status to completed');
      await Conversation.updateStatus(conversationId, 'completed');

      console.log('✅ Task creation completed\n');
      res.json({
        success: true,
        taskId: taskResult.taskId,
        taskUrl: taskResult.taskUrl,
        assignedTo: taskResult.assignedTo,
        summary: summaryResult.message
      });

    } catch (error) {
      console.error('❌ Create task error:', error.message);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  async getProjectDetails(req, res) {
    try {
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      const project = await Project.getByConversation(conversationId);

      if (!project) {
        return res.status(404).json({ 
          success: false, 
          error: 'Project not found' 
        });
      }

      res.json({
        success: true,
        project
      });

    } catch (error) {
      console.error('Get project details error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
}

module.exports = new ClickUpController();
