// 小苹果Music —— 多用户认证共享库（Cloudflare Pages Functions / D1）
//
// 设计要点：
//  - 密码用 PBKDF2-HMAC-SHA256（10 万次迭代 + 每人独立随机盐）哈希，绝不存明文。
//  - 会话用「签名 Cookie」：payload.sig，sig = HMAC-SHA256(payload, 会话密钥)。
//    密钥优先取 AUTH_SECRET；**没配时不再退回 PASSWORD**（cookie 是「已知明文 + 单轮 HMAC」的样本，
//    拿到自己那张就能离线爆破口令）——改为用 D1 里自动生成的 256 位随机密钥（app_meta.session_secret）。
//  - Cookie 里的 role 只是快照；真正的 role 与「会话版本号 sess_ver」每次校验都回查 users 表
//    （isolate 内缓存 60 秒）。降级 / 提升 / 删号 / 改密时 sess_ver+1 或整行消失，
//    旧 Cookie 最迟 60 秒失效，不再需要等 7 天自然过期。
//  - 没有 D1 时**不再**降级成「任意用户名 + 共享口令 = 管理员」：登录直接 500 db_unbound（失败安全）。
//  - 用户数据（歌单/收藏）按 user_id 隔离，存在 *_store_v2 表；首个管理员播种时把旧的全局数据迁到管理员名下。

export type SessionUser = { uid: number; name: string; role: string; ver: number };

const SESSION_COOKIE = "session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // cookie 最长 7 天；真正谁能用由 sess_ver 决定（见下）
const USER_STATE_TTL_MS = 60 * 1000; // users 表 role/sess_ver 的 isolate 内缓存，最迟 1 分钟生效
const PBKDF2_ITERATIONS = 100000;

// ---------- 编码工具 ----------
function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 ? "0" + hex : hex;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function b64urlEncode(input: string): string {
  const b64 = btoa(unescape(encodeURIComponent(input)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(input: string): string {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  return decodeURIComponent(escape(atob(b64 + pad)));
}

function b64urlFromBytes(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// 恒定时间比较，防时序侧信道
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------- 密码哈希 ----------
async function pbkdf2(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<{ salt: string; hash: string }> {
  const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await pbkdf2(password, salt);
  return { salt, hash };
}

export async function verifyPassword(password: string, salt: string, hash: string): Promise<boolean> {
  if (!salt || !hash) return false;
  const computed = await pbkdf2(password, salt);
  return timingSafeEqual(computed, hash);
}

// ---------- 会话签名 ----------
async function hmacSign(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return b64urlFromBytes(new Uint8Array(sig));
}

export async function createSessionCookie(
  user: SessionUser,
  secret: string,
  isHttps: boolean
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  // ver = users.sess_ver 的快照：库里 +1 之后，这张 cookie 就对不上了（降级/改密即时生效）
  const payload = b64urlEncode(
    JSON.stringify({ uid: user.uid, name: user.name, role: user.role, ver: user.ver | 0, exp })
  );
  const sig = await hmacSign(payload, secret);
  const value = `${payload}.${sig}`;
  const segments = [
    `${SESSION_COOKIE}=${value}`,
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "Path=/",
    "SameSite=Lax",
    "HttpOnly",
  ];
  if (isHttps) segments.push("Secure");
  return segments.join("; ");
}

export function clearSessionCookie(isHttps: boolean): string {
  const segments = [`${SESSION_COOKIE}=`, "Max-Age=0", "Path=/", "SameSite=Lax", "HttpOnly"];
  if (isHttps) segments.push("Secure");
  return segments.join("; ");
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get("Cookie") || "";
  const cookies: Record<string, string> = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) cookies[k] = v;
  });
  return cookies;
}

// 校验签名 Cookie，并回查 users 表核对 role 与会话版本号；返回用户或 null。
// 权限一律以库里的 role 为准（cookie 里的 role 只当快照，改过就不认）：
// 降级 / 删号 / 改密后，旧 cookie 最迟 USER_STATE_TTL_MS（60 秒）内失效。
export async function getSessionUser(request: Request, env: any): Promise<SessionUser | null> {
  const secret = await getSigningSecret(env);
  if (!secret) return null;
  if (!hasD1(env)) return null; // 没有库就无法核对角色与版本号：宁可拒绝，也不信 cookie 里自报的身份
  const cookies = parseCookies(request);
  const raw = cookies[SESSION_COOKIE];
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot === -1) return null;
  const payload = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = await hmacSign(payload, secret);
  if (!timingSafeEqual(sig, expected)) return null;
  let data: any;
  try {
    data = JSON.parse(b64urlDecode(payload));
  } catch {
    return null;
  }
  if (!data || typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return null;
  if (typeof data.uid !== "number" || typeof data.name !== "string") return null;
  const state = await loadUserState(env, data.uid);
  if (!state) return null; // 账号已被删除
  // 升级前签发的老 cookie 没有 ver 字段，按 0 处理（users.sess_ver 默认也是 0），升级后不会把人踢下线
  const cookieVer = typeof data.ver === "number" ? data.ver : 0;
  if (cookieVer !== state.ver) return null;
  return { uid: data.uid, name: data.name, role: state.role, ver: state.ver };
}

// 是否配置了任何形式的鉴权：AUTH_SECRET 或 PASSWORD 之一。
// 两者都空 = 开放访问（只该出现在本地预览）；只配 PASSWORD **不再**等于「用口令当签名密钥」。
export function hasAuthConfig(env: any): boolean {
  const hasSecret = typeof env.AUTH_SECRET === "string" && env.AUTH_SECRET.length > 0;
  const hasPassword = typeof env.PASSWORD === "string" && env.PASSWORD.length > 0;
  return hasSecret || hasPassword;
}

let dbSecretCache: string | null = null;
let warnedDbSecret = false;

// 会话签名密钥。四种情况：
//  1) 配了 AUTH_SECRET → 用它（推荐；换掉它 = 所有会话立即失效）。
//  2) 没配 AUTH_SECRET、配了 PASSWORD → 用 D1 里自动生成的 256 位随机密钥（app_meta.session_secret）。
//     绝不退回 PASSWORD：cookie 是「已知明文 + 单轮 HMAC」的样本，拿到自己那张就能离线爆破口令，
//     等于把「口令 + 签名密钥」两层保障压成一层。INSERT OR IGNORE 保证多 isolate 并发也不会互相覆盖。
//  3) 没配 AUTH_SECRET、也没有 D1 → null：不再签发/接受会话（登录侧回 500，失败安全）。
//  4) AUTH_SECRET 与 PASSWORD 都没配 → null，调用方按「开放模式」处理。
export async function getSigningSecret(env: any): Promise<string | null> {
  if (typeof env.AUTH_SECRET === "string" && env.AUTH_SECRET.length > 0) return env.AUTH_SECRET;
  if (!hasAuthConfig(env)) return null;
  if (!hasD1(env)) return null;
  if (dbSecretCache) return dbSecretCache;
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS app_meta (k TEXT PRIMARY KEY, v TEXT)").run();
    const generated = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.prepare("INSERT OR IGNORE INTO app_meta (k, v) VALUES ('session_secret', ?1)")
      .bind(generated)
      .run();
    const row = await env.DB.prepare("SELECT v FROM app_meta WHERE k = 'session_secret'").first();
    let value = row && typeof (row as any).v === "string" ? String((row as any).v) : "";
    if (value.length < 32) {
      // 库里是个空值 / 被截断的短值：直接覆盖成新的随机密钥（旧会话因此失效，属于修复损坏状态）。
      // 不这样做的话会永远返回 null，全站都取不到签名密钥。
      const regenerated = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
      await env.DB.prepare("INSERT OR REPLACE INTO app_meta (k, v) VALUES ('session_secret', ?1)")
        .bind(regenerated)
        .run();
      value = regenerated;
      console.error("[auth] app_meta.session_secret 内容过短，已重新生成（旧会话全部失效）。");
    }
    dbSecretCache = value;
    if (!warnedDbSecret) {
      warnedDbSecret = true;
      console.warn(
        "[auth] 未配置 AUTH_SECRET：会话密钥已改用 D1 app_meta.session_secret 里自动生成的随机值（不再使用 PASSWORD）。建议在 Pages 后台单独配置一个高熵 AUTH_SECRET。"
      );
    }
    return value;
  } catch (err) {
    console.error("[auth] 生成/读取会话密钥失败（D1 不可用？）：", err);
    return null;
  }
}

// users 表里的「角色 + 会话版本」，按 uid 缓存 1 分钟（音频流请求量大的时候别每次都读库）。
type CachedUserState = { role: string | null; ver: number; at: number };
const userStateCache = new Map<number, CachedUserState>();

// 管理员改角色 / 重置密码 / 删号之后立刻清缓存，让下一次请求就按新状态判（不必等 60 秒）
export function invalidateUserState(uid: number): void {
  userStateCache.delete(uid);
}

async function loadUserState(env: any, uid: number): Promise<{ role: string; ver: number } | null> {
  const now = Date.now();
  const hit = userStateCache.get(uid);
  if (hit && now - hit.at < USER_STATE_TTL_MS) {
    return hit.role === null ? null : { role: hit.role, ver: hit.ver };
  }
  try {
    const row = await env.DB.prepare("SELECT role, sess_ver FROM users WHERE id = ?1").bind(uid).first();
    if (!row) {
      userStateCache.set(uid, { role: null, ver: -1, at: now });
      return null;
    }
    const role = String((row as any).role || "user");
    const ver = Number((row as any).sess_ver || 0);
    userStateCache.set(uid, { role, ver, at: now });
    return { role, ver };
  } catch (err) {
    console.error("[auth] 读取用户角色/会话版本失败：", err);
    return null; // 读不到就拒绝，绝不放行
  }
}

// 从未联网的一端生成随机口令（首次播种用，替代固定的 admin888）
function randomPassword(bytes = 12): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  let out = "";
  for (let i = 0; i < buf.length; i++) out += alphabet[buf[i] % alphabet.length];
  return out;
}

export function hasD1(env: any): boolean {
  return Boolean(env && env.DB && typeof env.DB.prepare === "function");
}

// ---------- D1 表结构 ----------
let sessionVersionColumnReady = false;

// 老库补 sess_ver 列（新库建表时已带）。ALTER 的幂等性靠 try/catch：列已存在会报错，忽略即可。
// 不能塞进上面的 batch：D1 的 batch 是原子的，一条失败会拖垮建表。
async function ensureSessionVersionColumn(env: any): Promise<void> {
  if (sessionVersionColumnReady) return;
  try {
    await env.DB.prepare("ALTER TABLE users ADD COLUMN sess_ver INTEGER NOT NULL DEFAULT 0").run();
  } catch (err) {
    // 只有「列已存在」是预期失败。D1 限流 / 网络抖动这类失败不能置就绪标志：
    // 否则这个 isolate 内永远不再补列，后面的 SELECT sess_ver 一直报错 → 已登录用户全被拒。
    const message = String((err as any)?.message || err);
    if (!/duplicate column/i.test(message)) {
      console.error("[auth] 补 sess_ver 列失败（下次请求会重试）：", message);
      return;
    }
  }
  sessionVersionColumnReady = true;
}

export async function ensureAuthSchema(env: any): Promise<void> {
  if (!hasD1(env)) return;
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', sess_ver INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT (datetime('now')))"
    ),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS playback_store_v2 (user_id INTEGER NOT NULL, key TEXT NOT NULL, value TEXT, updated_at TEXT DEFAULT (datetime('now')), PRIMARY KEY (user_id, key))"
    ),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS favorites_store_v2 (user_id INTEGER NOT NULL, key TEXT NOT NULL, value TEXT, updated_at TEXT DEFAULT (datetime('now')), PRIMARY KEY (user_id, key))"
    ),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS app_meta (k TEXT PRIMARY KEY, v TEXT)"),
  ]);
  await ensureSessionVersionColumn(env);
}

// 首次无用户时播种管理员，并把旧的全局数据迁到管理员名下（幂等）
export async function seedAdminIfEmpty(env: any): Promise<void> {
  if (!hasD1(env)) return;
  await ensureAuthSchema(env);
  const countRow = await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first();
  const n = countRow ? Number((countRow as any).n) : 0;
  if (n > 0) return;

  const username = (typeof env.ADMIN_USERNAME === "string" && env.ADMIN_USERNAME) || "admin";
  // 没配显式密码时不再用固定的 admin888（公网部署等于送人一个管理员账号），
  // 改为随机口令并打到日志里：管理员从 wrangler/pages 日志取一次即可登录并改密。
  const explicitPassword =
    (typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD) ||
    (typeof env.PASSWORD === "string" && env.PASSWORD) ||
    "";
  const password = explicitPassword || randomPassword();
  const { salt, hash } = await hashPassword(password);
  const inserted = await env.DB.prepare(
    "INSERT INTO users (username, salt, hash, role) VALUES (?1, ?2, ?3, 'admin')"
  )
    .bind(username, salt, hash)
    .run();
  const adminId = Number((inserted as any).meta?.last_row_id || 1);

  if (!explicitPassword) {
    console.warn(
      `[auth] 未配置 ADMIN_PASSWORD/PASSWORD，已用随机口令创建管理员「${username}」：${password}\n` +
        "        请立刻登录后台改成自己的密码；配置 ADMIN_PASSWORD 后重新播种可避免每次随机。"
    );
  }

  // 迁移旧全局数据（playback_store / favorites_store）到管理员名下，只做一次
  const migratedRow = await env.DB.prepare("SELECT v FROM app_meta WHERE k = 'migrated_v2'").first();
  if (!migratedRow) {
    try {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO playback_store_v2 (user_id, key, value, updated_at) SELECT ?1, key, value, updated_at FROM playback_store"
      )
        .bind(adminId)
        .run();
    } catch {
      /* 旧表不存在则忽略 */
    }
    try {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO favorites_store_v2 (user_id, key, value, updated_at) SELECT ?1, key, value, updated_at FROM favorites_store"
      )
        .bind(adminId)
        .run();
    } catch {
      /* 旧表不存在则忽略 */
    }
    await env.DB.prepare("INSERT OR REPLACE INTO app_meta (k, v) VALUES ('migrated_v2', ?1)")
      .bind(String(adminId))
      .run();
  }
}

// 从会话解析出 user_id：开放模式（AUTH_SECRET 与 PASSWORD 都没配）返回 0（共享/访客数据槽）
export async function resolveUserId(request: Request, env: any): Promise<number> {
  if (!hasAuthConfig(env)) return 0;
  const user = await getSessionUser(request, env);
  return user ? user.uid : 0;
}
