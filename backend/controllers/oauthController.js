const crypto = require('crypto');
const OAuthClient = require('../models/oauthClientModel');
const OAuthAuthorizationCode = require('../models/oauthAuthorizationCodeModel');
const OAuthAccessToken = require('../models/oauthAccessTokenModel');
const OAuthRefreshToken = require('../models/oauthRefreshTokenModel');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

// 授权端点 - 处理OAuth2.0授权请求
const authorize = async (req, res) => {
    try {
        const { client_id, redirect_uri, response_type, scope, state } = req.query;

        // 验证必填参数
        if (!client_id || !redirect_uri || !response_type) {
            return res.status(400).json({ error: '缺少必要参数' });
        }

        // 验证response_type
        if (response_type !== 'code') {
            return res.status(400).json({ error: '不支持的response_type' });
        }

        // 验证客户端
        const client = await OAuthClient.findByClientId(client_id);
        if (!client) {
            return res.status(400).json({ error: '无效的客户端ID' });
        }

        // 验证重定向URI
        if (!OAuthClient.validateRedirectUri(client, redirect_uri)) {
            return res.status(400).json({ error: '无效的重定向URI' });
        }

        // 返回重定向URL而不是直接重定向
        const authParams = new URLSearchParams({
            client_id,
            redirect_uri,
            response_type,
            scope: scope || '',
            state: state || ''
        });

        const redirectUrl = `http://localhost:5173/oauth/authorize?${authParams.toString()}`;
        res.json({ redirectUrl });

    } catch (error) {
        console.error('授权端点错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
};

// 授权同意端点 - 处理用户授权决定
const authorizeConsent = async (req, res) => {
    try {
        const { client_id, redirect_uri, scope, state, consent } = req.body;
        const userId = req.user.userId;

        // 验证参数
        if (!client_id || !redirect_uri) {
            return res.status(400).json({ error: '缺少必要参数' });
        }

        // 验证客户端
        const client = await OAuthClient.findByClientId(client_id);
        if (!client) {
            return res.status(400).json({ error: '无效的客户端ID' });
        }

        // 验证重定向URI
        if (!OAuthClient.validateRedirectUri(client, redirect_uri)) {
            return res.status(400).json({ error: '无效的重定向URI' });
        }

        if (consent === 'deny') {
            // 用户拒绝授权，重定向回客户端并携带错误信息
            const errorParams = new URLSearchParams({
                error: 'access_denied',
                error_description: '用户拒绝授权'
            });
            if (state) errorParams.append('state', state);

            return res.redirect(`${redirect_uri}?${errorParams.toString()}`);
        }

        // 用户同意授权，生成授权码
        const authorizationCode = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10分钟有效期

        // 保存授权码
        await OAuthAuthorizationCode.create({
            code: authorizationCode,
            client_id: client.id,
            user_id: userId,
            redirect_uri,
            scope: scope || '',
            expires_at: expiresAt
        });

        // 返回重定向URL给前端，让前端处理重定向
        const successParams = new URLSearchParams({
            code: authorizationCode
        });
        if (state) successParams.append('state', state);

        res.json({
            redirect_uri: `${redirect_uri}?${successParams.toString()}`
        });

    } catch (error) {
        console.error('授权同意端点错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
};

// 令牌端点 - 交换授权码获取访问令牌
const token = async (req, res) => {
    try {
        const { grant_type, code, redirect_uri, client_id, client_secret } = req.body;

        // 验证必填参数
        if (!grant_type || !code || !redirect_uri || !client_id || !client_secret) {
            return res.status(400).json({ error: 'invalid_request', error_description: '缺少必要参数' });
        }

        // 验证grant_type
        if (grant_type !== 'authorization_code') {
            return res.status(400).json({ error: 'unsupported_grant_type', error_description: '不支持的授权类型' });
        }

        // 验证客户端凭据
        const client = await OAuthClient.findByClientId(client_id);
        if (!client || client.client_secret !== client_secret) {
            return res.status(401).json({ error: 'invalid_client', error_description: '无效的客户端凭据' });
        }

        // 验证授权码
        const authCode = await OAuthAuthorizationCode.findByCode(code);
        if (!authCode) {
            return res.status(400).json({ error: 'invalid_grant', error_description: '无效的授权码' });
        }

        // 检查授权码是否过期
        if (new Date() > authCode.expires_at) {
            await OAuthAuthorizationCode.deleteByCode(code);
            return res.status(400).json({ error: 'invalid_grant', error_description: '授权码已过期' });
        }

        // 验证重定向URI
        if (authCode.redirect_uri !== redirect_uri) {
            return res.status(400).json({ error: 'invalid_grant', error_description: '重定向URI不匹配' });
        }

        // 生成访问令牌
        const accessToken = jwt.sign(
            {
                userId: authCode.user_id,
                clientId: client.id,
                scope: authCode.scope
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        const accessTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1小时

        // 生成刷新令牌
        const refreshToken = crypto.randomBytes(64).toString('hex');
        const refreshTokenExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30天

        // 保存访问令牌
        const accessTokenId = await OAuthAccessToken.create({
            access_token: accessToken,
            client_id: client.id,
            user_id: authCode.user_id,
            expires_at: accessTokenExpiresAt,
            scope: authCode.scope
        });

        // 保存刷新令牌
        await OAuthRefreshToken.create({
            refresh_token: refreshToken,
            access_token_id: accessTokenId,  // 添加access_token_id参数
            client_id: client.id,
            user_id: authCode.user_id,
            expires_at: refreshTokenExpiresAt,
            scope: authCode.scope
        });

        // 删除已使用的授权码
        await OAuthAuthorizationCode.deleteByCode(code);

        // 返回令牌
        res.json({
            access_token: accessToken,
            token_type: 'Bearer',
            expires_in: 3600,
            refresh_token: refreshToken,
            scope: authCode.scope
        });

    } catch (error) {
        console.error('令牌端点错误:', error);
        res.status(500).json({ error: 'server_error', error_description: '服务器错误' });
    }
};

// 刷新令牌端点
const refreshToken = async (req, res) => {
    try {
        const { grant_type, refresh_token, client_id, client_secret, scope } = req.body;

        // 验证参数
        if (!grant_type || !refresh_token || !client_id || !client_secret) {
            return res.status(400).json({ error: 'invalid_request' });
        }

        if (grant_type !== 'refresh_token') {
            return res.status(400).json({ error: 'unsupported_grant_type' });
        }

        // 验证客户端
        const client = await OAuthClient.findByClientId(client_id);
        if (!client || client.client_secret !== client_secret) {
            return res.status(401).json({ error: 'invalid_client' });
        }

        // 验证刷新令牌
        const refreshTokenRecord = await OAuthRefreshToken.findByToken(refresh_token);
        if (!refreshTokenRecord || refreshTokenRecord.client_id !== client.id) {
            return res.status(400).json({ error: 'invalid_grant' });
        }

        // 检查刷新令牌是否过期
        if (new Date() > refreshTokenRecord.expires_at) {
            await OAuthRefreshToken.deleteByToken(refresh_token);
            return res.status(400).json({ error: 'invalid_grant' });
        }

        // 生成新的访问令牌
        const newAccessToken = crypto.randomBytes(64).toString('hex');
        const accessTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

        // 保存新的访问令牌
        await OAuthAccessToken.create({
            access_token: newAccessToken,
            client_id: client.id,
            user_id: refreshTokenRecord.user_id,
            expires_at: accessTokenExpiresAt,
            scope: scope || refreshTokenRecord.scope
        });

        // 返回新的访问令牌
        res.json({
            access_token: newAccessToken,
            token_type: 'Bearer',
            expires_in: 3600,
            scope: scope || refreshTokenRecord.scope
        });

    } catch (error) {
        console.error('刷新令牌错误:', error);
        res.status(500).json({ error: 'server_error' });
    }
};

// 用户信息端点
const userInfo = async (req, res) => {
    try {
        // 从认证中间件获取用户信息
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ error: '用户不存在' });
        }

        // 返回用户基本信息
        res.json({
            sub: user.id.toString(),
            name: user.username,
            email: user.email,
            email_verified: user.is_verified
        });

    } catch (error) {
        console.error('用户信息端点错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
};

// 获取客户端信息
const getClientInfo = async (req, res) => {
    try {
        const { client_id } = req.params;

        // 验证参数
        if (!client_id) {
            return res.status(400).json({ error: '缺少客户端ID参数' });
        }

        // 获取客户端信息
        const client = await OAuthClient.findByClientId(client_id);
        if (!client) {
            return res.status(404).json({ error: '客户端不存在' });
        }

        // 处理redirect_uris字段 - 如果是字符串且包含逗号，则分割为数组
        let redirectUris = [];
        if (client.redirect_uris) {
            if (typeof client.redirect_uris === 'string') {
                // 如果是字符串，尝试按逗号分割
                redirectUris = client.redirect_uris.split(',').map(uri => uri.trim());
            } else if (Array.isArray(client.redirect_uris)) {
                // 如果已经是数组，直接使用
                redirectUris = client.redirect_uris;
            }
        }

        // 返回客户端信息（使用数据库中的实际字段名）
        res.json({
            client_id: client.client_id,
            client_name: client.client_name,
            redirect_uris: redirectUris,
            scope: client.scope || ''
        });

    } catch (error) {
        console.error('获取客户端信息错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
};


module.exports = { authorize, authorizeConsent, token, refreshToken, userInfo, getClientInfo };