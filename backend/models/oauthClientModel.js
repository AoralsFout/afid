const pool = require('../config/database');

class OAuthClient {
  static async findByClientId(clientId) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_clients WHERE client_id = ?',
      [clientId]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_clients WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async validateClient(clientId, clientSecret) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_clients WHERE client_id = ? AND client_secret = ?',
      [clientId, clientSecret]
    );
    return rows[0];
  }

  static async validateRedirectUri(clientId, redirectUri) {
    const [rows] = await pool.execute(
      'SELECT * FROM oauth_clients WHERE client_id = ?',
      [clientId]
    );
    
    if (!rows[0]) return false;
    
    const allowedUris = JSON.parse(rows[0].redirect_uris);
    return allowedUris.includes(redirectUri);
  }
}

module.exports = OAuthClient;