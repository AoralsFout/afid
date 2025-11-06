const pool = require('../config/database');

class OAuthAuthorizationCode {
  static async create(codeData) {
    const { code, client_id, user_id, redirect_uri, scope, expires_at } = codeData;
    
    const [result] = await pool.execute(
      'INSERT INTO oauth_authorization_codes (code, client_id, user_id, redirect_uri, scope, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [code, client_id, user_id, redirect_uri, scope, expires_at]
    );
    return result.insertId;
  }

  static async findByCode(code) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_authorization_codes WHERE code = ? AND expires_at > NOW()',
      [code]
    );
    return rows[0];
  }

  static async deleteByCode(code) {
    await pool.execute(
      'DELETE FROM oauth_authorization_codes WHERE code = ?',
      [code]
    );
  }

  static async deleteExpiredCodes() {
    await pool.execute(
      'DELETE FROM oauth_authorization_codes WHERE expires_at <= NOW()'
    );
  }
}

module.exports = OAuthAuthorizationCode;