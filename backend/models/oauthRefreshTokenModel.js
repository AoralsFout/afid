const pool = require('../config/database');

class OAuthRefreshToken {
  static async create(tokenData) {
    const { refresh_token, access_token_id, client_id, user_id, scope, expires_at } = tokenData;
    
    const [result] = await pool.execute(
      'INSERT INTO oauth_refresh_tokens (refresh_token, access_token_id, client_id, user_id, scope, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [refresh_token, access_token_id, client_id, user_id, scope, expires_at]
    );
    return result.insertId;
  }

  static async findByRefreshToken(refreshToken) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_refresh_tokens WHERE refresh_token = ? AND expires_at > NOW()',
      [refreshToken]
    );
    return rows[0];
  }

  static async deleteByRefreshToken(refreshToken) {
    await pool.execute(
      'DELETE FROM oauth_refresh_tokens WHERE refresh_token = ?',
      [refreshToken]
    );
  }

  static async deleteExpiredTokens() {
    await pool.execute(
      'DELETE FROM oauth_refresh_tokens WHERE expires_at <= NOW()'
    );
  }
}

module.exports = OAuthRefreshToken;