const clickupService = require('../services/clickupService');
const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');
const Prototype = require('../models/Prototype');
const Project = require('../models/Project');

class ClickUpController {
  async createTask(req, res) {
    try {
      const { conversationId } = req.body;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Conversation ID is required' 
        });
      }

      // Get conversation history
      const messages = await Conversation.getMessages(conversationId);
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Generate summary
      const summaryResult = await aiService.summarizeConversation(formattedHistory);

      if (!summaryResult.success) {
        return res.status(500).json({ 
          success: false, 
          error: 'Failed to generate summary' 
        });
      }

      // Get latest prototype
      const prototype = await Prototype.getLatest(conversationId);

      // Create project link (this would be a real URL in production)
      const projectLink = `${req.protocol}://${req.get('host')}/project/${conversationId}`;

      // Prepare project data
      const projectData = {
        title: `AI Prototype Project - ${conversationId}`,
        summary: `${summaryResult.message}\n\n---\n**Project Link:** ${projectLink}\n**Prototype Version:** ${prototype?.version || 'N/A'}`,
        conversationLink: projectLink
      };

      // Create ClickUp task
      const taskResult = await clickupService.createTask(projectData);

      if (!taskResult.success) {
        return res.status(500).json(taskResult);
      }

      // Save project record
      await Project.create(
        conversationId,
        taskResult.taskId,
        taskResult.engineerId,
        summaryResult.message
      );

      // Update conversation status
      await Conversation.updateStatus(conversationId, 'completed');

      res.json({
        success: true,
        taskId: taskResult.taskId,
        taskUrl: taskResult.taskUrl,
        assignedTo: taskResult.assignedTo,
        summary: summaryResult.message
      });

    } catch (error) {
      console.error('Create task error:', error);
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
