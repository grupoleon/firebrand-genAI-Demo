const db = require('../config/database');

class ConversationModel {
  static async create(conversationId) {
    const query = 'INSERT INTO conversations (id) VALUES (?)';
    try {
      await db.execute(query, [conversationId]);
      return { success: true, conversationId };
    } catch (error) {
      console.error('Error creating conversation:', error);
      return { success: false, error: error.message };
    }
  }

  static async getMessages(conversationId) {
    const query = `
      SELECT role, content, created_at 
      FROM messages 
      WHERE conversation_id = ? 
      ORDER BY created_at ASC
    `;
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return rows;
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  static async addMessage(conversationId, role, content) {
    const query = 'INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)';
    try {
      const [result] = await db.execute(query, [conversationId, role, content]);
      return { success: true, messageId: result.insertId };
    } catch (error) {
      console.error('Error adding message:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateStatus(conversationId, status) {
    const query = 'UPDATE conversations SET status = ? WHERE id = ?';
    try {
      await db.execute(query, [status, conversationId]);
      return { success: true };
    } catch (error) {
      console.error('Error updating conversation status:', error);
      return { success: false, error: error.message };
    }
  }

  static async getConversation(conversationId) {
    const query = 'SELECT * FROM conversations WHERE id = ?';
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error fetching conversation:', error);
      return null;
    }
  }
}

module.exports = ConversationModel;
