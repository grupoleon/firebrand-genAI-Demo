const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class ClickUpService {
  constructor() {
    this.apiKey = process.env.CLICKUP_API_KEY;
    this.workspaceId = process.env.CLICKUP_WORKSPACE_ID;
    this.listId = process.env.CLICKUP_LIST_ID;
    this.baseUrl = 'https://api.clickup.com/api/v2';
  }

  async getRandomEngineer() {
    try {
      const engineersPath = path.join(__dirname, '../data/engineers.json');
      const data = await fs.readFile(engineersPath, 'utf8');
      const engineersData = JSON.parse(data);
      
      // Filter active engineers
      const activeEngineers = engineersData.engineers.filter(eng => eng.active);
      
      if (activeEngineers.length === 0) {
        throw new Error('No active engineers available');
      }

      // Select random engineer
      const randomIndex = Math.floor(Math.random() * activeEngineers.length);
      return activeEngineers[randomIndex];
    } catch (error) {
      console.error('Error loading engineers:', error);
      throw error;
    }
  }

  async createTask(projectData) {
    try {
      console.log('🎲 Selecting random engineer...');
      const engineer = await this.getRandomEngineer();
      console.log('Selected engineer:', engineer.name);

      // Build description with all information
      let fullDescription = projectData.summary || '';
      
      // Add conversation link to description if provided
      if (projectData.conversationLink) {
        fullDescription += `\n\n---\n**Project Link:** ${projectData.conversationLink}`;
      }
      
      // Add any additional metadata
      fullDescription += `\n\n**Created by:** AI Prototype Builder`;
      fullDescription += `\n**Assigned to:** ${engineer.name}`;

      const taskData = {
        name: projectData.title || 'New Prototype Project',
        description: fullDescription,
        assignees: [parseInt(engineer.clickup_id)],
        tags: ['prototype', 'ai-generated'],
        status: 'to do',
        priority: 3
      };

      console.log('📡 Sending request to ClickUp API...');
      const response = await axios.post(
        `${this.baseUrl}/list/${this.listId}/task`,
        taskData,
        {
          headers: {
            'Authorization': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ ClickUp task created successfully');
      return {
        success: true,
        taskId: response.data.id,
        taskUrl: response.data.url,
        assignedTo: engineer.name,
        engineerId: engineer.id
      };
    } catch (error) {
      console.error('❌ ClickUp API Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.err || error.message
      };
    }
  }

  async addComment(taskId, comment) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/task/${taskId}/comment`,
        {
          comment_text: comment
        },
        {
          headers: {
            'Authorization': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        commentId: response.data.id
      };
    } catch (error) {
      console.error('ClickUp Comment Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async attachFile(taskId, fileUrl) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/task/${taskId}/attachment`,
        {
          attachment: fileUrl
        },
        {
          headers: {
            'Authorization': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        attachmentId: response.data.id
      };
    } catch (error) {
      console.error('ClickUp Attachment Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new ClickUpService();
