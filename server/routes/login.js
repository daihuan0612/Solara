/**
 * 登录接口 —— 移植自 functions/api/login.ts
 * POST /api/login
 */

const { Router } = require('express');
const { COOKIE_NAME, createToken } = require('../session');

module.exports = function createLoginRouter(password, sessionSecret, authEnabled) {
  const router = Router();

  router.post('/', async (req, res) => {
    const body = req.body || {};
    const providedPassword = typeof body.password === 'string' ? body.password : '';

    // 开放模式：PASSWORD 与 AUTH_SECRET 都没配
    if (!authEnabled) {
      return res.json({ success: true });
    }

    // 只配了 AUTH_SECRET、没配登录口令：没东西可比对，直接报配置错（不能当成登录成功）
    if (typeof password !== 'string' || password.length === 0) {
      return res.status(500).json({ success: false, error: 'password_not_configured' });
    }

    // 配了口令却拿不到签名密钥（AUTH_SECRET / data/session.key 都不可用）：拒绝，别退化成用口令签名
    if (typeof sessionSecret !== 'string' || sessionSecret.length < 32) {
      return res.status(500).json({ success: false, error: 'auth_unavailable' });
    }

    if (providedPassword === password) {
      // 只下发「过期时间 + HMAC 签名」，不再把口令本身写进 cookie；签名密钥独立于口令
      const { token, maxAge } = createToken(sessionSecret);
      const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';

      const cookieParts = [
        `${COOKIE_NAME}=${token}`,
        `Max-Age=${maxAge}`,
        'Path=/',
        'SameSite=Lax',
        'HttpOnly',
      ];
      if (isHttps) cookieParts.push('Secure');

      res.setHeader('Set-Cookie', cookieParts.join('; '));
      return res.json({ success: true });
    }

    return res.status(401).json({ success: false });
  });

  return router;
};
