# AFID - 用户认证与授权系统

## 项目介绍

AFID 是一个基于 `Node.js`, `Vue 3`, `MySQL`, `OAuth 2.0` 的现代化用户登录授权项目。提供完整的用户注册、登录、邮箱验证、密码重置功能，并支持 OAuth 2.0 授权流程。

## 技术栈

### 后端技术栈
- **Node.js** - 运行时环境
- **Express.js** - Web 框架
- **MySQL** - 数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密
- **Nodemailer** - 邮件服务
- **CORS** - 跨域支持

### 前端技术栈
- **Vue 3** - 前端框架
- **Vue Router** - 路由管理
- **Pinia** - 状态管理
- **Axios** - HTTP 客户端
- **Vite** - 构建工具

## 功能特性

### 用户认证功能
- ✅ 用户注册与邮箱验证
- ✅ 用户登录与 JWT 认证
- ✅ 密码重置（30天限制）
- ✅ 邮箱验证链接
- ✅ Token 自动验证

### OAuth 2.0 功能
- ✅ 授权码模式 (Authorization Code)
- ✅ 访问令牌获取
- ✅ 刷新令牌机制
- ✅ 用户信息端点
- ✅ 客户端信息管理

### 安全特性
- ✅ 密码强度验证
- ✅ 邮箱验证机制
- ✅ JWT Token 认证
- ✅ CORS 安全配置
- ✅ SQL 注入防护


## 快速开始

### 环境要求
- Node.js >= 16.0.0
- MySQL >= 5.7
- npm >= 7.0.0

### 数据库设置

1. 创建数据库：
```sql
CREATE DATABASE afid_db;
```

2. 执行建表脚本：
```sql
source backend/database/creat.sql
```

### 后端启动

1. 进入 backend 目录
```bash
cd backend
```

2. 安装依赖：
```bash
npm install
```

3. 配置环境变量：
复制以下内容为 `.env` 并修改配置：
```
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=afid_db
DB_PORT=3306

JWT_SECRET=your_jwt_secret
PORT=3002

EMAIL_HOST=smtp.qq.com
EMAIL_PORT=465
EMAIL_USER=your_email@qq.com
EMAIL_PASSWORD=your_email_password
EMAIL_FROM=your_display_name
```


4. 启动服务：
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

### 前端启动

1. 进入 frontend 目录
```bash
cd frontend
```

2. 安装依赖：
```bash
npm install
```

3. 启动开发服务器：
```bash
npm run dev
```

4. 构建生产版本：
```bash
npm run build
```

## API 接口文档

### 认证接口

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET  | `/api/auth/profile` | 获取用户信息 |
| GET  | `/api/auth/verify` | 验证 Token |
| GET  | `/api/auth/verify-email` | 邮箱验证 |
| POST | `/api/auth/request-password-reset` | 请求密码重置 |
| GET  | `/api/auth/validate-reset-token` | 验证重置令牌 |

### OAuth 2.0 接口

| 方法 | 端点 | 描述 |
|------|------|------|
| GET  | `/api/oauth/authorize` | 授权端点 |
| POST | `/api/oauth/authorize/consent` | 授权同意 |
| POST | `/api/oauth/token` | 令牌端点 |
| POST | `/api/oauth/token/refresh` | 刷新令牌 |
| GET  | `/api/oauth/userinfo` | 用户信息 |
| GET  | `/api/oauth/clients/:client_id` | 客户端信息 |

## 数据库结构

主要数据表：
- `users` - 用户表
- `oauth_clients` - OAuth 客户端表
- `oauth_authorization_codes` - 授权码表
- `oauth_access_tokens` - 访问令牌表
- `oauth_refresh_tokens` - 刷新令牌表

详细结构见：`backend/database/creat.sql`

## OAuth 2.0 授权流程

### 授权码模式流程

1. **授权请求**：客户端重定向到授权端点
2. **用户认证**：用户登录并授权
3. **授权码返回**：服务器返回授权码
4. **令牌交换**：客户端用授权码交换访问令牌
5. **API 调用**：使用访问令牌调用受保护接口

### 示例客户端配置

```javascript
{
  client_id: "test_client",
  client_secret: "test_secret",
  redirect_uris: ["http://localhost:5173/oauth/callback"],
  scope: "profile email"
}
```