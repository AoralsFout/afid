const pool = require('../config/database');

class OAuthAccessToken {
  static async create(tokenData) {
    const { access_token, client_id, user_id, scope, expires_at } = tokenData;
    
    const [result] = await pool.execute(
      'INSERT INTO oauth_access_tokens (access_token, client_id, user_id, scope, expires_at) VALUES (?, ?, ?, ?, ?)',
      [access_token, client_id, user_id, scope, expires_at]
    );
    return result.insertId;
  }

  static async findByAccessToken(accessToken) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_access_tokens WHERE access_token = ? AND expires_at > NOW()',
      [accessToken]
    );
    return rows[0];
  }

  static async findByUserIdAndClientId(userId, clientId) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_access_tokens WHERE user_id = ? AND client_id = ? AND expires_at > NOW()',
      [userId, clientId]
    );
    return rows[0];
  }

  static async deleteByAccessToken(accessToken) {
    await pool.execute(
      'DELETE FROM oauth_access_tokens WHERE access_token = ?',
      [accessToken]
    );
  }

  static async deleteExpiredTokens() {
    await pool.execute(
      'DELETE FROM oauth_access_tokens WHERE expires_at <= NOW()'
    );
  }
}

module.exports = OAuthAccessToken;