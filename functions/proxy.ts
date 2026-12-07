import { isBlockedTarget, blockedTargetResponse } from "./lib/net-guard";

const API_BASE_URL = "https://music-api.gdstudio.xyz/api.php";
const SAFE_RESPONSE_HEADERS = ["content-type", "cache-control", "accept-ranges", "content-length", "content-range", "etag", "last-modified", "expires"];
const AUDIO_FETCH_TIMEOUT_MS = 20000;

function createCorsHeaders(init?: Headers): Headers {
  const headers = new Headers();
  if (init) {
    for (const [key, value] of init.entries()) {
      if (SAFE_RESPONSE_HEADERS.includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    }
  }
  const contentType = (headers.get("Content-Type") || "").toLowerCase();
  if (contentType.startsWith("image/")) {
    // 封面图强制长缓存：这里原来统一发 no-store，导致浏览器每次切歌都要把同一张
    // 封面重新经 /proxy 回源下载（实测一次 300~800ms），取色只能排在它后面，
    // 用户感知就是"取色慢"。封面 URL 带专辑 id、内容稳定，7 天缓存是安全的。
    headers.set("Cache-Control", "public, max-age=604800, immutable");
  } else if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }
  headers.set("Access-Control-Allow-Origin", "*");
  return headers;
}

function handleOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,HEAD,OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Max-Age": "86400",
    },
  });
}

async function proxyAudio(targetUrl: string, request: Request): Promise<Response> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return new Response("Invalid target URL", { status: 400 });
  }

  // 只允许HTTP和HTTPS协议，且不允许指向内网/环回/保留地址（防 SSRF 与内网探测）
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return new Response("Only HTTP and HTTPS are allowed", { status: 400 });
  }
  if (isBlockedTarget(parsedUrl.toString())) {
    return blockedTargetResponse();
  }

  // 根据不同的域名设置不同的Referer
  let referer = parsedUrl.origin + "/";
  let origin = parsedUrl.origin;
  
  // 酷我音乐特殊处理
  if (parsedUrl.hostname.includes("kuwo")) {
    referer = "https://www.kuwo.cn/";
    origin = "https://www.kuwo.cn";
  }
  // 酷狗音乐特殊处理
  else if (parsedUrl.hostname.includes("kugou")) {
    referer = "https://www.kugou.com/";
    origin = "https://www.kugou.com";
  }
  // 妖狐API特殊处理
  else if (parsedUrl.hostname.includes("yaohud")) {
    referer = "https://api.yaohud.cn/";
    origin = "https://api.yaohud.cn";
  }
  // 网易云直链防盗链（与 server/routes/proxy.js 保持一致，两边逻辑不要漂）
  else if (parsedUrl.hostname.includes("126.net") || parsedUrl.hostname.includes("music.163")) {
    referer = "https://music.163.com/";
    origin = "https://music.163.com";
  }

  const init: RequestInit = {
    method: request.method,
    headers: {
      "User-Agent": request.headers.get("User-Agent") ?? "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "*/*",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
      "Referer": referer,
      "Origin": origin,
      "Connection": "keep-alive",
    },
  };

  const rangeHeader = request.headers.get("Range");
  if (rangeHeader) {
    (init.headers as Record<string, string>)["Range"] = rangeHeader;
  }

  try {
    const upstream = await fetch(parsedUrl.toString(), {
      ...init,
      signal: AbortSignal.timeout(AUDIO_FETCH_TIMEOUT_MS),
    });
    const headers = createCorsHeaders(upstream.headers);
    // 只有成功响应才允许缓存：4xx/5xx 若被标成 max-age=3600，一次上游抖动会让
    // 这首歌在边缘/浏览器里坏一小时（换音源、清缓存前一直播放失败）
    if (!upstream.ok) {
      headers.set("Cache-Control", "no-store");
    } else if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", "public, max-age=3600");
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  } catch (error) {
    return new Response("Failed to fetch audio", { status: 502 });
  }
}

async function proxyApiRequest(url: URL, request: Request): Promise<Response> {
  const apiUrl = new URL(API_BASE_URL);
  url.searchParams.forEach((value, key) => {
    if (key === "target" || key === "callback" || key === "api") {
      return;
    }
    apiUrl.searchParams.set(key, value);
  });

  if (!apiUrl.searchParams.has("types")) {
    return new Response("Missing types", { status: 400 });
  }

  try {
    // 注意：不要手动指定 Accept-Encoding —— 交给平台协商，
    // 否则上游返回 br 压缩时，平台可能判为"无法解析"而报 520
    const upstream = await fetch(apiUrl.toString(), {
      headers: {
        "User-Agent": request.headers.get("User-Agent") ?? "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Connection": "keep-alive",
        "Referer": "https://music.gdstudio.xyz/",
        "Origin": "https://music.gdstudio.xyz",
      },
      signal: AbortSignal.timeout(30000),
    });

    const headers = createCorsHeaders(upstream.headers);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json; charset=utf-8");
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  } catch (error) {
    // 上游异常包成明确的 502，而不是让平台抛 520（520 无法定位）
    return new Response(
      JSON.stringify({
        error: "gd_upstream_error",
        message: String((error as Error)?.message || error),
      }),
      { status: 502, headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  }
}

export async function onRequest({ request }: { request: Request }): Promise<Response> {
  if (request.method === "OPTIONS") {
    return handleOptions();
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const url = new URL(request.url);
  const target = url.searchParams.get("target");

  if (target) {
    return proxyAudio(target, request);
  }

  return proxyApiRequest(url, request);
}
