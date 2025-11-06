const pool = require('../config/database');

class User {
  static async create(userData) {
    const { username, email, password, verification_token, verification_token_expires } = userData;
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, verification_token, verification_token_expires) VALUES (?, ?, ?, ?, ?)',
      [username, email, password, verification_token, verification_token_expires]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, password, is_verified, created_at FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, is_verified, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findByVerificationToken(token) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE verification_token = ? AND verification_token_expires > NOW()',
      [token]
    );
    return rows[0];
  }

  static async verifyEmail(userId) {
    await pool.execute(
      'UPDATE users SET is_verified = TRUE, verification_token = NULL, verification_token_expires = NULL WHERE id = ?',
      [userId]
    );
  }

  static async updatePassword(userId, hashedPassword) {
    // 检查上次密码修改时间
    const [rows] = await pool.execute(
      'SELECT last_password_change FROM users WHERE id = ?',
      [userId]
    );

    const lastChange = rows[0]?.last_password_change;
    if (lastChange) {
      const lastChangeDate = new Date(lastChange);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      if (lastChangeDate > thirtyDaysAgo) {
        throw new Error('密码修改过于频繁，请30天后再试');
      }
    }

    await pool.execute(
      'UPDATE users SET password = ?, last_password_change = NOW(), reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [hashedPassword, userId]
    );
  }

  static async canChangePassword(userId) {
    const [rows] = await pool.execute(
      'SELECT last_password_change FROM users WHERE id = ?',
      [userId]
    );

    const lastChange = rows[0]?.last_password_change;
    if (!lastChange) return true; // 从未修改过密码

    const lastChangeDate = new Date(lastChange);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    return lastChangeDate <= thirtyDaysAgo;
  }

  static async findByResetToken(token) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    );
    return rows[0];
  }

  static async setResetToken(email, token, expiresAt, hashedPassword) {
    const query = `
      UPDATE users 
      SET reset_token = ?, reset_token_expires = ?, temp_password = ?
      WHERE email = ?
  `;
    await pool.execute(query, [token, expiresAt, hashedPassword, email]);
  }

  static async findByResetTokenWithTempPassword(token) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, password, temp_password, reset_token, reset_token_expires FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    );
    return rows[0];
  }

  static async clearResetToken(userId) {
    await pool.execute(
      'UPDATE users SET reset_token = NULL, reset_token_expires = NULL, temp_password = NULL WHERE id = ?',
      [userId]
    );
  }
}

module.exports = User;