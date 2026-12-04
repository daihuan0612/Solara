/**
 * Node 版会话票据（与 Cloudflare 版同样是「无状态签名」）
 *
 * 旧实现直接把 base64(password) 塞进 cookie：cookie 一泄露就等于口令泄露，
 * 且无法单独吊销。这里改成 `过期秒.签名`，签名 = HMAC-SHA256(密钥, 前缀+过期秒)：
 *   - 不含任何口令信息
 *   - 有明确过期时间（默认 48 小时）
 *   - 签名密钥独立于登录口令：AUTH_SECRET 优先，否则用 data/session.key 自动生成的 256 位随机值。
 *     以前是拿 PASSWORD 当签名密钥 —— cookie 就是「已知明文 + 单轮 HMAC」的样本，可离线爆破口令；
 *     现在换密钥（AUTH_SECRET / 删 data/session.key）让所有旧票据立即失效，换口令不再影响已签发票据。
 *
 * 注意：升级后浏览器里的旧 cookie 不再被接受，用户需要重新登录一次。
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const COOKIE_NAME = 'auth';
const SESSION_TTL_SECONDS = 48 * 60 * 60;
const SIG_PREFIX = 'solara-node-session|';

function sign(exp, secret) {
  return crypto
    .createHmac('sha256', String(secret))
    .update(SIG_PREFIX + exp)
    .digest('base64url');
}

function createToken(secret, ttlSeconds = SESSION_TTL_SECONDS) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  return { token: `${exp}.${sign(exp, secret)}`, maxAge: ttlSeconds };
}

function verifyToken(token, secret) {
  if (typeof token !== 'string') return false;
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const expText = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(expText)) return false;
  const exp = Number(expText);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expected = sign(expText, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// 会话签名密钥：AUTH_SECRET 优先；否则用 data/session.key 里自动生成的 256 位随机值（data/ 已被 .gitignore 排除）。
// 绝不再拿 PASSWORD 当签名密钥：cookie 是「已知明文 + 单轮 HMAC」的样本，拿到自己那张就能离线爆破口令。
function resolveSessionSecret() {
  const explicit = process.env.AUTH_SECRET;
  if (typeof explicit === 'string' && explicit.length > 0) return explicit;

  const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  const keyPath = path.join(dataDir, 'session.key');
  try {
    const existing = fs.readFileSync(keyPath, 'utf8').trim();
    if (existing.length >= 32) return existing;
  } catch {
    /* 文件不存在：下面生成 */
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(keyPath, generated + '\n', { mode: 0o600 });
    console.warn('[session] 未配置 AUTH_SECRET：已在 ' + keyPath + ' 生成随机会话密钥（不再用 PASSWORD 当签名密钥）。');
  } catch (err) {
    console.error('[session] 写 session.key 失败，本次运行改用临时密钥（重启后需重登）：' + err.message);
  }
  return generated;
}

module.exports = { COOKIE_NAME, SESSION_TTL_SECONDS, createToken, verifyToken, resolveSessionSecret };
