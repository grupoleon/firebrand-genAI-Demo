const db = require('../config/database');

class ProjectModel {
  static async create(conversationId, clickupTaskId, assignedEngineerId, summary) {
    const query = `
      INSERT INTO projects (conversation_id, clickup_task_id, assigned_engineer_id, summary) 
      VALUES (?, ?, ?, ?)
    `;
    try {
      const [result] = await db.execute(query, [conversationId, clickupTaskId, assignedEngineerId, summary]);
      return { success: true, projectId: result.insertId };
    } catch (error) {
      console.error('Error creating project:', error);
      return { success: false, error: error.message };
    }
  }

  static async getByConversation(conversationId) {
    const query = 'SELECT * FROM projects WHERE conversation_id = ?';
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error fetching project:', error);
      return null;
    }
  }

  static async getByClickUpTaskId(taskId) {
    const query = 'SELECT * FROM projects WHERE clickup_task_id = ?';
    try {
      const [rows] = await db.execute(query, [taskId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error fetching project by task ID:', error);
      return null;
    }
  }
}

module.exports = ProjectModel;
