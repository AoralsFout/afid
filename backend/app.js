const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const oauthRoutes = require('./routes/oauthRoutes');
const authController = require('./controllers/authController');
const { authenticateToken } = require('./middleware/auth'); // 修改这里

const app = express();

// 中间件
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'], // 添加前端URL到允许的源
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/oauth', oauthRoutes);

// 邮箱验证路由
app.get('/api/auth/verify-email', authController.verifyEmail);

// 密码重置token验证路由（GET）
app.get('/api/auth/validate-reset-token', authController.validateResetToken);

app.post('/api/auth/request-password-reset', authController.requestPasswordReset);

// Token验证端点
app.get('/api/auth/verify', authenticateToken, authController.verifyToken);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ message: '服务器运行正常', timestamp: new Date().toISOString() });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});