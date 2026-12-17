/*
 * 封面候选地址（纯函数，浏览器和 Node 测试共用）。
 *
 * 背景：酷我妖狐接口给的封面是 http://imgN.kwcdn.kuwo.cn/...。
 * 生产 /proxy 取这个域名偶发长时间不回包，而同一路径在 imgN.kuwo.cn 的 HTTPS
 * 直连约 100ms 就能取到，且允许跨域取色。这里只负责排候选顺序；真正的加载、
 * 超时重试与“只让当前歌曲落地”由 js/index.js 的封面加载器负责。
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    } else {
        root.SolaraArtwork = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    function preferHttpsUrl(value, baseUrl) {
        if (!value || typeof value !== "string") return value;
        try {
            const base = new URL(baseUrl);
            const parsed = new URL(value, base);
            if (parsed.protocol === "http:" && base.protocol === "https:") {
                parsed.protocol = "https:";
            }
            return parsed.toString();
        } catch (error) {
            return value;
        }
    }

    function getKuwoDirectUrl(value, baseUrl) {
        if (!value || typeof value !== "string") return "";
        let parsed;
        try {
            parsed = new URL(value, baseUrl);
        } catch (error) {
            return "";
        }
        if (!/^img\d*\.(?:kwcdn\.)?kuwo\.cn$/i.test(parsed.hostname)) return "";
        parsed.protocol = "https:";
        parsed.hostname = parsed.hostname.replace(/\.kwcdn\.kuwo\.cn$/i, ".kuwo.cn");
        return parsed.toString();
    }

    function buildArtworkCandidates(options) {
        const opts = options || {};
        const baseUrl = opts.baseUrl || "http://localhost/";
        const actualUrl = opts.actualUrl || "";
        const rawPicUrl = opts.rawPicUrl || "";
        const candidates = [];
        const add = (value) => {
            if (!value || typeof value !== "string") return;
            let absolute = "";
            try {
                absolute = new URL(value, baseUrl).toString();
            } catch (error) {
                return;
            }
            if (!candidates.includes(absolute)) candidates.push(absolute);
        };

        const kuwoDirect = getKuwoDirectUrl(rawPicUrl || actualUrl, baseUrl);
        if (kuwoDirect) {
            // 酷我：可达的 HTTPS 直连优先；kwcdn 直连与同源代理留作兜底。
            add(kuwoDirect);
            if (rawPicUrl) add(preferHttpsUrl(rawPicUrl, baseUrl));
            add(preferHttpsUrl(actualUrl, baseUrl));
        } else {
            // 其他源保持原来的顺序：解析出的实际地址优先，原始直链/代理随后。
            add(preferHttpsUrl(actualUrl, baseUrl));
            if (rawPicUrl) add(preferHttpsUrl(rawPicUrl, baseUrl));
        }
        if (opts.proxyUrl) add(opts.proxyUrl);
        return candidates;
    }

    return { preferHttpsUrl, getKuwoDirectUrl, buildArtworkCandidates };
});
