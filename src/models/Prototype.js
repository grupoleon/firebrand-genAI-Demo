const db = require('../config/database');

class PrototypeModel {
  static async create(conversationId, type, content, version = 1) {
    const query = 'INSERT INTO prototypes (conversation_id, type, content, version) VALUES (?, ?, ?, ?)';
    try {
      const [result] = await db.execute(query, [conversationId, type, content, version]);
      return { success: true, prototypeId: result.insertId };
    } catch (error) {
      console.error('Error creating prototype:', error);
      return { success: false, error: error.message };
    }
  }

  static async getLatest(conversationId) {
    const query = `
      SELECT * FROM prototypes 
      WHERE conversation_id = ? 
      ORDER BY version DESC, created_at DESC 
      LIMIT 1
    `;
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error fetching latest prototype:', error);
      return null;
    }
  }

  static async getAll(conversationId) {
    const query = `
      SELECT * FROM prototypes 
      WHERE conversation_id = ? 
      ORDER BY version ASC, created_at ASC
    `;
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return rows;
    } catch (error) {
      console.error('Error fetching prototypes:', error);
      return [];
    }
  }

  static async updateStatus(prototypeId, status) {
    const query = 'UPDATE prototypes SET status = ? WHERE id = ?';
    try {
      await db.execute(query, [status, prototypeId]);
      return { success: true };
    } catch (error) {
      console.error('Error updating prototype status:', error);
      return { success: false, error: error.message };
    }
  }

  static async getNextVersion(conversationId) {
    const query = 'SELECT MAX(version) as max_version FROM prototypes WHERE conversation_id = ?';
    try {
      const [rows] = await db.execute(query, [conversationId]);
      return (rows[0].max_version || 0) + 1;
    } catch (error) {
      console.error('Error getting next version:', error);
      return 1;
    }
  }
}

module.exports = PrototypeModel;
