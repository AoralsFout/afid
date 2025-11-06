const express = require('express');
const { 
  authorize, 
  authorizeConsent, 
  token, 
  refreshToken, 
  userInfo ,
  getClientInfo  
} = require('../controllers/oauthController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 授权端点 (GET) - 需要用户认证
router.get('/authorize', authenticateToken, authorize);

// 授权同意端点 (POST) - 需要用户认证
router.post('/authorize/consent', authenticateToken, authorizeConsent);

// 令牌端点 (POST)
router.post('/token', token);

// 刷新令牌端点 (POST)
router.post('/token/refresh', refreshToken);

// 用户信息端点 (GET) - 需要访问令牌
router.get('/userinfo', authenticateToken, userInfo);

// 获取客户端信息端点 (GET)
router.get('/clients/:client_id', getClientInfo);

module.exports = router;