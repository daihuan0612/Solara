import { getSessionUser, getSigningSecret, hasAuthConfig } from "../lib/auth";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// 返回当前登录用户信息（供前端展示用户名 / 判断是否管理员）
export async function onRequestGet(context: any) {
  const { request, env } = context;

  // 开放模式：AUTH_SECRET 与 PASSWORD 都没配
  if (!hasAuthConfig(env)) {
    return json({ authenticated: false, open: true });
  }

  // 配了鉴权但签名密钥取不到（没绑 D1 等）：明确报配置错误，别让前端把它当成「没登录」
  const secret = await getSigningSecret(env);
  if (!secret) {
    return json({ authenticated: false, error: "auth_unavailable" }, 503);
  }

  const user = await getSessionUser(request, env);
  if (!user) {
    return json({ authenticated: false }, 401);
  }

  return json({ authenticated: true, username: user.name, role: user.role, uid: user.uid });
}
