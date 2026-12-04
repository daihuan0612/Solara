import {
  createSessionCookie,
  getSessionUser,
  getSigningSecret,
  hasD1,
  hashPassword,
  invalidateUserState,
  verifyPassword,
} from "../lib/auth";

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

// 普通用户修改自己的密码：{ oldPassword, newPassword }
// 改完 sess_ver+1（别处已登录的旧 cookie 立即作废），并给当前这台重新签发一张，免得把自己踢下线。
export async function onRequestPost(context: any) {
  const { request, env } = context;
  const url = new URL(request.url);
  const isHttps = url.protocol === "https:";
  const secret = await getSigningSecret(env);

  if (!secret || !hasD1(env)) {
    return json({ success: false, error: "not_supported" }, 400);
  }

  const user = await getSessionUser(request, env);
  if (!user) {
    return json({ success: false, error: "unauthorized" }, 401);
  }

  const body = await request.json().catch(() => ({}));
  const oldPassword = typeof body.oldPassword === "string" ? body.oldPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

  if (newPassword.length < 4) {
    return json({ success: false, error: "weak_password" }, 400);
  }

  const row = await env.DB.prepare("SELECT id, salt, hash FROM users WHERE id = ?1")
    .bind(user.uid)
    .first();
  if (!row) {
    return json({ success: false, error: "user_not_found" }, 404);
  }

  const ok = await verifyPassword(oldPassword, (row as any).salt, (row as any).hash);
  if (!ok) {
    return json({ success: false, error: "wrong_old_password" }, 400);
  }

  const { salt, hash } = await hashPassword(newPassword);
  await env.DB.prepare("UPDATE users SET salt = ?1, hash = ?2, sess_ver = sess_ver + 1 WHERE id = ?3")
    .bind(salt, hash, user.uid)
    .run();
  invalidateUserState(user.uid);

  // 读回新的 sess_ver 再签发，否则这张新 cookie 自己就先对不上了
  const fresh = (await env.DB.prepare("SELECT role, sess_ver FROM users WHERE id = ?1")
    .bind(user.uid)
    .first()) as any;
  if (!fresh) {
    // 刚 UPDATE 成功却读不到行（D1 瞬时异常）：不能拿 ver=0 硬签一张必然对不上的 cookie，
    // 也别回 success 让用户以为还能用 —— 让他重登一次即可。
    return json({ success: false, error: "user_not_found" }, 404);
  }
  const cookie = await createSessionCookie(
    {
      uid: user.uid,
      name: user.name,
      role: String(fresh.role || user.role),
      ver: Number(fresh.sess_ver || 0),
    },
    secret,
    isHttps
  );

  return json({ success: true }, 200, { "Set-Cookie": cookie });
}
