const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/userModel');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');
const { log } = require('console');

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 后端验证
    if (username.length > 15) {
      return res.status(400).json({ error: '用户名不能超过15个字符' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: '请输入有效的邮箱地址' });
    }

    const passwordRegex = /^[a-zA-Z0-9]+$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ error: '密码只能包含英文字符和数字' });
    }

    if (password.length > 30) {
      return res.status(400).json({ error: '密码不能超过30个字符' });
    }

    // 检查用户是否已存在
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: '邮箱已被注册' });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 12);

    // 生成验证token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24小时

    // 创建用户
    const userId = await User.create({
      username,
      email,
      password: hashedPassword,
      verification_token: verificationToken,
      verification_token_expires: verificationTokenExpires
    });

    // 发送验证邮件
    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      message: '用户注册成功，请检查邮箱完成验证',
      userId
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({ error: '服务器错误' });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    const user = await User.findByVerificationToken(token);
    if (!user) {
      return res.status(400).json({ error: '验证链接无效或已过期' });
    }

    await User.verifyEmail(user.id);

    res.json({ message: '邮箱验证成功' });
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 查找用户
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(400).json({ error: '邮箱或密码错误' });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: '邮箱或密码错误' });
    }

    // 检查邮箱是否已验证
    if (!user.is_verified) {
      return res.status(403).json({
        error: '邮箱未验证，请先验证邮箱后再登录',
        requiresVerification: true
      });
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
};

const verifyToken = async (req, res) => {
  try {
    // 中间件已经验证了token，如果执行到这里说明token有效
    res.json({ valid: true, message: 'Token有效' });
  } catch (error) {
    res.status(401).json({ error: 'Token无效' });
  }
};

const requestPasswordReset = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    // 后端密码格式验证
    const passwordRegex = /^[a-zA-Z0-9]+$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ error: '密码只能包含英文字符和数字' });
    }

    if (newPassword.length > 30) {
      return res.status(400).json({ error: '密码不能超过30个字符' });
    }

    // 检查用户是否存在
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({ error: '该邮箱未注册' });
    }

    // 检查是否可以修改密码（30天限制）
    const canChange = await User.canChangePassword(user.id);
    if (!canChange) {
      return res.status(400).json({ error: '密码修改过于频繁，请30天后再试' });
    }

    // 生成重置token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1小时

    // 保存重置token和新密码（加密存储）
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await User.setResetToken(email, resetToken, resetTokenExpires, hashedPassword);

    // 发送重置邮件
    await sendPasswordResetEmail(email, resetToken);

    res.json({ message: '密码重置链接已发送，请检查您的邮箱' });
  } catch (error) {
    console.log(error);
    if (error.message.includes('密码修改过于频繁')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: '服务器错误' });
  }
};

const validateResetToken = async (req, res) => {
  try {
    const { token } = req.query;

    const user = await User.findByResetToken(token);
    if (!user) {
      return res.status(400).json({ error: '重置链接无效或已过期' });
    }

    // 检查是否可以修改密码
    const canChange = await User.canChangePassword(user.id);
    if (!canChange) {
      return res.status(400).json({ error: '密码修改过于频繁，请30天后再试' });
    }

    await User.updatePassword(user.id, user.temp_password);
    await User.clearResetToken(user.id);

    res.redirect('http://localhost:5173/password-reset-success');
  } catch (error) {
    if (error.message.includes('密码修改过于频繁')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: '服务器错误' });
  }
};

module.exports = { register, login, getProfile, verifyToken, verifyEmail, requestPasswordReset, validateResetToken };
