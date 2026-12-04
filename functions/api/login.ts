import {
  createSessionCookie,
  getSigningSecret,
  hasAuthConfig,
  hasD1,
  seedAdminIfEmpty,
  verifyPassword,
} from "../lib/auth";

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

// 登录失败限速：同一 IP+账号 10 分钟内最多错 10 次。
// 2026-12-04 线上实测推翻了旧做法：只放 isolate 内存的 Map 在这套部署上不生效 ——
// Pages Functions 的请求散在多个执行实例，每个实例各数各的（全新账号连发 12 次错误登录，零 429）。
// 现在权威计数落在 D1 的 login_rate_limits 表（跨实例有效），内存 Map 只当同实例内的快速短路。
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
const loginFailures = new Map<string, { count: number; resetAt: number }>();

let rateTableReady = false;
async function ensureRateLimitTable(env: any): Promise<void> {
  if (rateTableReady) return;
  try {
    await env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS login_rate_limits (bucket TEXT PRIMARY KEY, fails INTEGER NOT NULL DEFAULT 0, reset_at INTEGER NOT NULL DEFAULT 0)"
    ).run();
  } catch (err) {
    console.error("[login] 建限速表失败（下次请求重试）：", err);
    return;
  }
  rateTableReady = true;
}

function loginBucketKey(request: Request, username: string): string {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For") ||
    "unknown";
  return `${ip}|${username}`;
}

function isBlockedInMemory(key: string): boolean {
  const entry = loginFailures.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginFailures.delete(key);
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILS;
}

async function isLoginBlocked(env: any, key: string): Promise<boolean> {
  if (isBlockedInMemory(key)) return true;
  try {
    const row = await env.DB.prepare("SELECT fails, reset_at FROM login_rate_limits WHERE bucket = ?1")
      .bind(key)
      .first();
    const fails = Number((row as any)?.fails || 0);
    const resetAt = Number((row as any)?.reset_at || 0);
    return resetAt > Date.now() && fails >= LOGIN_MAX_FAILS;
  } catch (err) {
    // 读不到限速状态不该把人挡在门外（D1 抖动时 fail-open，代价只是这几次不计数）
    console.error("[login] 读取限速状态失败：", err);
    return false;
  }
}

async function noteLoginFailure(env: any, key: string): Promise<void> {
  // 超量时淘汰最旧的一批，绝不整表清空 —— clear() 会被人用大量假账号
  // 刷到 5000 条来重置限速，等于限速形同虚设。
  if (loginFailures.size > 5000) {
    let removed = 0;
    for (const oldest of loginFailures.keys()) {
      loginFailures.delete(oldest);
      if (++removed >= 500) break;
    }
  }
  const now = Date.now();
  const entry = loginFailures.get(key);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    // 先删再插：Map 按插入序淘汰，热 key 不刷新位置会被提前驱逐
    loginFailures.delete(key);
    loginFailures.set(key, { count: entry.count + 1, resetAt: entry.resetAt });
  }

  // 权威计数：D1。窗口过期就重开 1 次，否则 +1；UPSERT 一条语句完成，跨实例串行安全
  try {
    await env.DB.prepare(
      "INSERT INTO login_rate_limits (bucket, fails, reset_at) VALUES (?1, 1, ?2) " +
        "ON CONFLICT(bucket) DO UPDATE SET " +
        "fails = CASE WHEN login_rate_limits.reset_at <= ?3 THEN 1 ELSE login_rate_limits.fails + 1 END, " +
        "reset_at = CASE WHEN login_rate_limits.reset_at <= ?3 THEN excluded.reset_at ELSE login_rate_limits.reset_at END"
    )
      .bind(key, now + LOGIN_WINDOW_MS, now)
      .run();
  } catch (err) {
    console.error("[login] 写限速计数失败：", err);
  }
}

async function clearLoginFailures(env: any, key: string): Promise<void> {
  loginFailures.delete(key);
  try {
    await env.DB.prepare("DELETE FROM login_rate_limits WHERE bucket = ?1").bind(key).run();
  } catch (err) {
    console.error("[login] 清限速计数失败：", err);
  }
}

export async function onRequestPost(context: any) {
  const { request, env } = context;
  const url = new URL(request.url);
  const isHttps = url.protocol === "https:";
  const secret = await getSigningSecret(env);

  const body = await request.json().catch(() => ({}));
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  // 未启用鉴权（AUTH_SECRET 与 PASSWORD 都没配）：开放模式，直接放行
  if (!secret && !hasAuthConfig(env)) {
    return json({ success: true, role: "user" });
  }

  // 配了鉴权却拿不到签名密钥 / 没有 D1：拒绝登录（失败安全）。
  // 以前这里会退回「任意用户名 + 正确 PASSWORD 就是管理员」：D1 绑定一掉（变量名写错 / 换库），
  // 系统不报错反而敞开 —— 知道共享口令的人随便填用户名就能进后台。
  if (!secret) {
    return json({ success: false, error: hasD1(env) ? "auth_unavailable" : "db_unbound" }, 500);
  }
  if (!hasD1(env)) {
    return json({ success: false, error: "db_unbound" }, 500);
  }

  // 多用户模式（D1）
  await seedAdminIfEmpty(env);
  await ensureRateLimitTable(env);

  // 限速放在 D1 就绪之后：计数表就在 D1 里，没绑定 D1 时没必要查
  const bucket = loginBucketKey(request, username);
  if (await isLoginBlocked(env, bucket)) {
    return json({ success: false, error: "too_many_attempts" }, 429);
  }

  if (!username || !password) {
    return json({ success: false, error: "missing_fields" }, 400);
  }

  const row = await env.DB.prepare(
    "SELECT id, username, salt, hash, role, sess_ver FROM users WHERE username = ?1"
  )
    .bind(username)
    .first();

  if (!row) {
    await noteLoginFailure(env, bucket);
    return json({ success: false, error: "invalid_credentials" }, 401);
  }

  const ok = await verifyPassword(password, (row as any).salt, (row as any).hash);
  if (!ok) {
    await noteLoginFailure(env, bucket);
    return json({ success: false, error: "invalid_credentials" }, 401);
  }

  await clearLoginFailures(env, bucket);

  const cookie = await createSessionCookie(
    {
      uid: Number((row as any).id),
      name: String((row as any).username),
      role: String((row as any).role || "user"),
      ver: Number((row as any).sess_ver || 0),
    },
    secret,
    isHttps
  );
  return json({ success: true, role: String((row as any).role || "user") }, 200, {
    "Set-Cookie": cookie,
  });
}
