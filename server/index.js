/**
 * Solara 独立 Node.js 服务器（本地/家用服务器版）
 * 替代 wrangler pages dev / Cloudflare Pages，完全不依赖 Cloudflare
 *
 * 路由结构（与 Cloudflare Pages Functions 完全一致）：
 *   GET  /              → index.html（需要认证）
 *   GET  /login         → login.html（公开）
 *   POST /api/login     → 登录
 *   GET/POST/DELETE /api/storage → 数据持久化（SQLite，可选）
 *   GET  /proxy         → 音乐 API / 音频直链 通用代理（带内存缓存）
 *   GET  /palette       → 专辑封面调色板分析（带内存缓存）
 *   *                   → 静态文件（css/, js/, favicon 等）
 */

'use strict';

// ─── 进程级安全网 ────────────────────────────────────────────────────────────
// 家用长驻服务器：切歌/断连产生的瞬时流错误（AbortError / ECONNRESET / EPIPE）
// 不应让整个进程崩溃。此处只放行这几类可预期的瞬时错误，其余仍照常抛出。
process.on('uncaughtException', (err) => {
  const name = err && err.name;
  const code = err && err.code;
  if (name === 'AbortError' || code === 'ECONNRESET' || code === 'EPIPE') {
    console.warn('[safe-net] 忽略瞬时错误:', name || code, err.message);
    return;
  }
  console.error('[uncaughtException]', err);
  process.exit(1);
});

const express      = require('express');
const cookieParser = require('cookie-parser');
const path         = require('path');

const createAuthMiddleware = require('./routes/auth');
const createLoginRouter    = require('./routes/login');
const createProxyRouter    = require('./routes/proxy');
const createPaletteRouter  = require('./routes/palette');
const { COOKIE_NAME, resolveSessionSecret } = require('./session');

const PORT     = parseInt(process.env.PORT || '8787', 10);
const HOST     = process.env.HOST || '0.0.0.0';
const PASSWORD = process.env.PASSWORD || null;
const AUTH_SECRET = process.env.AUTH_SECRET || null;
// 鉴权开关：PASSWORD 或 AUTH_SECRET 任一存在就算启用（与 CF 版 hasAuthConfig 一致）。
// 只配 AUTH_SECRET 没配 PASSWORD 时不是"开放"，而是"配置不全"——登录接口回 500，绝不能放行。
const HAS_AUTH = Boolean(PASSWORD || AUTH_SECRET);
// 会话签名密钥：AUTH_SECRET 优先，否则用 data/session.key 自动生成的随机值。
// 不再拿 PASSWORD 当签名密钥 —— cookie 是「已知明文 + 单轮 HMAC」的样本，可离线爆破口令。
const SESSION_SECRET = HAS_AUTH ? resolveSessionSecret() : null;
const ROOT_DIR = path.join(__dirname, '..');  // 项目根目录（index.html, css/, js/ 等）

// 存储路由（SQLite）为可选：Node 无 node:sqlite 时自动降级为纯前端 localStorage
let createStorageRouter = null;
try {
  createStorageRouter = require('./routes/storage');
} catch (err) {
  console.warn('[Storage] SQLite 存储不可用，将退回浏览器 localStorage：', err.message);
}

const app = express();

// ─── 基础中间件 ────────────────────────────────────────────────────────────────
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));

// ─── 公开路由（在认证中间件之前）──────────────────────────────────────────────

// POST /api/login（登录接口，不需要认证）
app.use('/api/login', createLoginRouter(PASSWORD, SESSION_SECRET, HAS_AUTH));

// 退出登录：清掉会话 cookie（之前 Node 版没有这个路由，前端跳 /login 但 cookie 还在，
// 刷新仍是登录态 —— 共用电脑上等于没退）
app.post('/api/logout', (req, res) => {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${COOKIE_NAME}=`, 'Max-Age=0', 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true });
});

// GET /login → 提供 login.html
app.get('/login', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'login.html'));
});

// ─── 认证中间件（公开路径会被自动跳过，见 routes/auth.js）───────────────────
app.use(createAuthMiddleware(PASSWORD, SESSION_SECRET, HAS_AUTH));

// ─── 受保护的 API 路由 ──────────────────────────────────────────────────────────
if (createStorageRouter) {
  try {
    app.use('/api/storage', createStorageRouter());
  } catch (err) {
    console.warn('[Storage] 初始化失败，跳过 /api/storage：', err.message);
  }
}
app.use('/proxy',   createProxyRouter());
app.use('/palette', createPaletteRouter());

// ─── 静态文件服务（css/, js/, favicon.png 等）──────────────────────────────────
app.use(express.static(ROOT_DIR, {
  index: false,          // 不自动提供 index.html（由认证中间件控制）
  dotfiles: 'ignore',    // 拒绝访问 .env, .git 等隐藏文件
}));

// ─── 主页（index.html，需要已通过认证中间件）──────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

// ─── 404 兜底 ──────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).send('Not Found');
});

// ─── 启动 ──────────────────────────────────────────────────────────────────────
app.listen(PORT, HOST, () => {
  const passwordState = PASSWORD
    ? 'configured'
    : HAS_AUTH
      ? 'MISSING —— 只配了 AUTH_SECRET，登录会回 500'
      : 'not set (open access)';
  console.log('');
  console.log('  小苹果Music Standalone Server');
  console.log('  ─────────────────────────────────────');
  console.log(`  Ready on http://${HOST}:${PORT}`);
  console.log(`  Password: ${passwordState}`);
  console.log(`  Storage : ${createStorageRouter ? 'SQLite' : 'localStorage only'}`);
  console.log('  ─────────────────────────────────────');
  console.log('');
});
