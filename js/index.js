const dom = {
    container: document.getElementById("mainContainer"),
    backgroundStage: document.getElementById("backgroundStage"),
    backgroundBaseLayer: document.getElementById("backgroundBaseLayer"),
    backgroundTransitionLayer: document.getElementById("backgroundTransitionLayer"),
    playlist: document.getElementById("playlist"),
    playlistItems: document.getElementById("playlistItems"),
    favorites: document.getElementById("favorites"),
    favoriteItems: document.getElementById("favoriteItems"),
    lyrics: document.getElementById("lyrics"),
    lyricsScroll: document.getElementById("lyricsScroll"),
    lyricsContent: document.getElementById("lyricsContent"),
    mobileInlineLyrics: document.getElementById("mobileInlineLyrics"),
    mobileInlineLyricsScroll: document.getElementById("mobileInlineLyricsScroll"),
    mobileInlineLyricsContent: document.getElementById("mobileInlineLyricsContent"),
    audioPlayer: document.getElementById("audioPlayer"),
    themeToggleButton: document.getElementById("themeToggleButton"),
    showPlaylistBtn: document.getElementById("showPlaylistBtn"),
    showLyricsBtn: document.getElementById("showLyricsBtn"),
    searchInput: document.getElementById("searchInput"),
    searchBtn: document.getElementById("searchBtn"),
    sourceSelectButton: document.getElementById("sourceSelectButton"),
    sourceSelectLabel: document.getElementById("sourceSelectLabel"),
    sourceMenu: document.getElementById("sourceMenu"),
    searchResults: document.getElementById("searchResults"),
    searchResultsList: document.getElementById("searchResultsList"),
    notification: document.getElementById("notification"),
    albumCover: document.getElementById("albumCover"),
    currentSongTitle: document.getElementById("currentSongTitle"),
    currentSongArtist: document.getElementById("currentSongArtist"),
    debugInfo: document.getElementById("debugInfo"),
    importSelectedBtn: document.getElementById("importSelectedBtn"),
    importSelectedCount: document.getElementById("importSelectedCount"),
    importSelectedMenu: document.getElementById("importSelectedMenu"),
    importToPlaylist: document.getElementById("importToPlaylist"),
    importToFavorites: document.getElementById("importToFavorites"),
    importPlaylistBtn: document.getElementById("importPlaylistBtn"),
    exportPlaylistBtn: document.getElementById("exportPlaylistBtn"),
    importPlaylistInput: document.getElementById("importPlaylistInput"),
    clearPlaylistBtn: document.getElementById("clearPlaylistBtn"),
    mobileImportPlaylistBtn: document.getElementById("mobileImportPlaylistBtn"),
    mobileExportPlaylistBtn: document.getElementById("mobileExportPlaylistBtn"),
    playModeBtn: document.getElementById("playModeBtn"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    progressBar: document.getElementById("progressBar"),
    currentTimeDisplay: document.getElementById("currentTimeDisplay"),
    durationDisplay: document.getElementById("durationDisplay"),
    volumeSlider: document.getElementById("volumeSlider"),
    volumeIcon: document.getElementById("volumeIcon"),
    qualityToggle: document.getElementById("qualityToggle"),
    playerQualityMenu: document.getElementById("playerQualityMenu"),
    qualityLabel: document.getElementById("qualityLabel"),
    mobileToolbarTitle: document.getElementById("mobileToolbarTitle"),
    mobileSearchToggle: document.getElementById("mobileSearchToggle"),
    mobileSearchClose: document.getElementById("mobileSearchClose"),
    mobilePanelClose: document.getElementById("mobilePanelClose"),
    mobileClearPlaylistBtn: document.getElementById("mobileClearPlaylistBtn"),
    mobilePlaylistActions: document.getElementById("mobilePlaylistActions"),
    mobileFavoritesActions: document.getElementById("mobileFavoritesActions"),
    mobileAddAllFavoritesBtn: document.getElementById("mobileAddAllFavoritesBtn"),
    mobileImportFavoritesBtn: document.getElementById("mobileImportFavoritesBtn"),
    mobileExportFavoritesBtn: document.getElementById("mobileExportFavoritesBtn"),
    mobileClearFavoritesBtn: document.getElementById("mobileClearFavoritesBtn"),
    mobileOverlayScrim: document.getElementById("mobileOverlayScrim"),
    mobileQualityToggle: document.getElementById("mobileQualityToggle"),
    mobileQualityLabel: document.getElementById("mobileQualityLabel"),
    mobilePanel: document.getElementById("mobilePanel"),
    mobileQueueToggle: document.getElementById("mobileQueueToggle"),
    shuffleToggleBtn: document.getElementById("shuffleToggleBtn"),
    searchArea: document.getElementById("searchArea"),
    libraryTabs: Array.from(document.querySelectorAll(".playlist-tab[data-target]")),
    addAllFavoritesBtn: document.getElementById("addAllFavoritesBtn"),
    importFavoritesBtn: document.getElementById("importFavoritesBtn"),
    exportFavoritesBtn: document.getElementById("exportFavoritesBtn"),
    importFavoritesInput: document.getElementById("importFavoritesInput"),
    clearFavoritesBtn: document.getElementById("clearFavoritesBtn"),
    currentFavoriteToggle: document.getElementById("currentFavoriteToggle"),
};

window.SolaraDom = dom;

const isMobileView = Boolean(window.__SOLARA_IS_MOBILE);

const mobileBridge = window.SolaraMobileBridge || {};
mobileBridge.handlers = mobileBridge.handlers || {};
mobileBridge.queue = Array.isArray(mobileBridge.queue) ? mobileBridge.queue : [];
window.SolaraMobileBridge = mobileBridge;

function invokeMobileHook(name, ...args) {
    if (!isMobileView) {
        return undefined;
    }
    const handler = mobileBridge.handlers[name];
    if (typeof handler === "function") {
        return handler(...args);
    }
    mobileBridge.queue.push({ name, args });
    return undefined;
}

function initializeMobileUI() {
    return invokeMobileHook("initialize");
}

function updateMobileToolbarTitle() {
    return invokeMobileHook("updateToolbarTitle");
}

function runAfterOverlayFrame(callback) {
    if (typeof callback !== "function" || !isMobileView) {
        return;
    }
    const runner = () => {
        if (!document.body) {
            return;
        }
        callback();
    };
    if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(runner);
    } else {
        window.setTimeout(runner, 0);
    }
}

function syncMobileOverlayVisibility() {
    if (!isMobileView || !document.body) {
        return;
    }
    const searchOpen = document.body.classList.contains("mobile-search-open");
    const panelOpen = document.body.classList.contains("mobile-panel-open");
    if (dom.searchArea) {
        dom.searchArea.setAttribute("aria-hidden", searchOpen ? "false" : "true");
    }
    if (dom.mobileOverlayScrim) {
        dom.mobileOverlayScrim.setAttribute("aria-hidden", (searchOpen || panelOpen) ? "false" : "true");
    }
}

function updateMobileClearPlaylistVisibility() {
    if (!isMobileView) {
        return;
    }
    const button = dom.mobileClearPlaylistBtn;
    if (!button) {
        return;
    }
    const playlistElement = dom.playlist;
    const body = document.body;
    const currentView = body ? body.getAttribute("data-mobile-panel-view") : null;
    const isPlaylistView = !body || !currentView || currentView === "playlist";
    const playlistSongs = (typeof state !== "undefined" && Array.isArray(state.playlistSongs)) ? state.playlistSongs : [];
    const isEmpty = playlistSongs.length === 0 || !playlistElement || playlistElement.classList.contains("empty");
    const isPlaylistVisible = Boolean(playlistElement && !playlistElement.hasAttribute("hidden"));
    const shouldShow = isPlaylistView && isPlaylistVisible && !isEmpty;
    button.hidden = !shouldShow;
    button.setAttribute("aria-hidden", shouldShow ? "false" : "true");
}

function updateMobileLibraryActionVisibility(showFavorites) {
    if (!isMobileView) {
        return;
    }
    const playlistGroup = dom.mobilePlaylistActions;
    const favoritesGroup = dom.mobileFavoritesActions;
    const showFavoritesGroup = Boolean(showFavorites);

    if (playlistGroup) {
        if (showFavoritesGroup) {
            playlistGroup.setAttribute("hidden", "");
            playlistGroup.setAttribute("aria-hidden", "true");
        } else {
            playlistGroup.removeAttribute("hidden");
            playlistGroup.setAttribute("aria-hidden", "false");
        }
    }

    if (favoritesGroup) {
        if (showFavoritesGroup) {
            favoritesGroup.removeAttribute("hidden");
            favoritesGroup.setAttribute("aria-hidden", "false");
        } else {
            favoritesGroup.setAttribute("hidden", "");
            favoritesGroup.setAttribute("aria-hidden", "true");
        }
    }
}

function forceCloseMobileSearchOverlay() {
    if (!isMobileView || !document.body) {
        return;
    }
    document.body.classList.remove("mobile-search-open");
    if (dom.searchInput) {
        dom.searchInput.blur();
    }
    syncMobileOverlayVisibility();
}

function forceCloseMobilePanelOverlay() {
    if (!isMobileView || !document.body) {
        return;
    }
    document.body.classList.remove("mobile-panel-open");
    syncMobileOverlayVisibility();
}

function openMobileSearch() {
    return invokeMobileHook("openSearch");
}

function closeMobileSearch() {
    const result = invokeMobileHook("closeSearch");
    runAfterOverlayFrame(forceCloseMobileSearchOverlay);
    return result;
}

function toggleMobileSearch() {
    return invokeMobileHook("toggleSearch");
}

function openMobilePanel(view = "playlist") {
    return invokeMobileHook("openPanel", view);
}

function closeMobilePanel() {
    const result = invokeMobileHook("closePanel");
    runAfterOverlayFrame(forceCloseMobilePanelOverlay);
    return result;
}

function toggleMobilePanel(view = "playlist") {
    return invokeMobileHook("togglePanel", view);
}

function closeAllMobileOverlays() {
    const result = invokeMobileHook("closeAllOverlays");
    runAfterOverlayFrame(() => {
        forceCloseMobileSearchOverlay();
        forceCloseMobilePanelOverlay();
    });
    return result;
}

function updateMobileInlineLyricsAria(isOpen) {
    if (!dom.mobileInlineLyrics) {
        return;
    }
    dom.mobileInlineLyrics.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

function setMobileInlineLyricsOpen(isOpen) {
    if (!isMobileView || !document.body || !dom.mobileInlineLyrics) {
        return;
    }
    state.isMobileInlineLyricsOpen = Boolean(isOpen);
    document.body.classList.toggle("mobile-inline-lyrics-open", Boolean(isOpen));
    updateMobileInlineLyricsAria(Boolean(isOpen));
}

function hasInlineLyricsContent() {
    const content = dom.mobileInlineLyricsContent;
    if (!content) {
        return false;
    }
    return content.textContent.trim().length > 0;
}

function canOpenMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return false;
    }
    const hasSong = Boolean(state.currentSong);
    return hasSong && hasInlineLyricsContent();
}

function closeMobileInlineLyrics(options = {}) {
    if (!isMobileView || !document.body) {
        return false;
    }
    if (!document.body.classList.contains("mobile-inline-lyrics-open")) {
        updateMobileInlineLyricsAria(false);
        state.isMobileInlineLyricsOpen = false;
        return false;
    }
    setMobileInlineLyricsOpen(false);
    if (options.force) {
        state.userScrolledLyrics = false;
    }
    return true;
}

function openMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return false;
    }
    if (!canOpenMobileInlineLyrics()) {
        return false;
    }
    setMobileInlineLyricsOpen(true);
    state.userScrolledLyrics = false;
    window.requestAnimationFrame(() => {
        const container = dom.mobileInlineLyricsScroll || dom.mobileInlineLyrics;
        const activeLyric = dom.mobileInlineLyricsContent?.querySelector(".current") ||
            dom.mobileInlineLyricsContent?.querySelector("div[data-index]");
        if (container && activeLyric) {
            scrollToCurrentLyric(activeLyric, container);
        }
    });
    syncLyrics();
    return true;
}

function toggleMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return;
    }
    if (document.body.classList.contains("mobile-inline-lyrics-open")) {
        closeMobileInlineLyrics();
    } else {
        openMobileInlineLyrics();
    }
}

const PLACEHOLDER_HTML = `<div class="placeholder"><i class="fas fa-music"></i></div>`;
const paletteCache = new Map();
const PALETTE_STORAGE_KEY = "paletteCache.v3";
// v1 里缓存过"酷我永远取色失败 → 默认紫蓝渐变"的错误结果，加载时直接丢弃
const PALETTE_STORAGE_KEY_LEGACY = "paletteCache.v2";
let paletteAbortController = null;
const BACKGROUND_TRANSITION_DURATION = 850;
let backgroundTransitionTimer = null;
const PALETTE_APPLY_DELAY = 140;
let pendingPaletteTimer = null;
let deferredPaletteHandle = null;
let deferredPaletteType = "";
let deferredPaletteUrl = null;
const themeDefaults = {
    light: {
        gradient: "",
        primaryColor: "",
        primaryColorDark: "",
    },
    dark: {
        gradient: "",
        primaryColor: "",
        primaryColorDark: "",
    }
};
let paletteRequestId = 0;

const REMOTE_STORAGE_ENDPOINT = "/api/storage";
let remoteSyncEnabled = false;
// 需要跨设备同步到 D1 的键（用户要求：只同步两份列表 + 音质，不同步播放进度/音量/播放模式/音源/当前第几首等）。
// 其余键仍保存在本地 localStorage（同一浏览器内照常记忆），只是不再上传/下载 D1。
const STORAGE_KEYS_TO_SYNC = new Set([
    "playlistSongs",     // 播放列表
    "favoriteSongs",     // 收藏列表
    "playbackQuality",   // 选择的音质
]);

function createPersistentStorageClient() {
    let availabilityPromise = null;
    let remoteAvailable = false;

    const checkAvailability = async () => {
        if (availabilityPromise) {
            return availabilityPromise;
        }
        const currentProbe = (async () => {
            try {
                const url = new URL(REMOTE_STORAGE_ENDPOINT, window.location.origin);
                url.searchParams.set("status", "1");
                const response = await fetch(url.toString(), { method: "GET" });
                if (!response.ok) {
                    return false;
                }
                const result = await response.json().catch(() => ({}));
                remoteAvailable = Boolean(result && result.d1Available);
                return remoteAvailable;
            } catch (error) {
                console.warn("检查远程存储可用性失败", error);
                return false;
            }
        })();
        availabilityPromise = currentProbe;
        // 失败结果不要永久缓存：否则 D1 抖一次，整个会话都只写本地，刷新前无法恢复。
        // 只重置"自己这次"的缓存值，别把 60 秒内新发起的探测结果一起清掉。
        currentProbe.then((available) => {
            if (!available) {
                setTimeout(() => {
                    if (availabilityPromise === currentProbe) availabilityPromise = null;
                }, 60000);
            }
        });
        return currentProbe;
    };

    const getItems = async (keys = []) => {
        const available = await checkAvailability();
        if (!available || !Array.isArray(keys) || keys.length === 0) {
            return null;
        }
        try {
            const url = new URL(REMOTE_STORAGE_ENDPOINT, window.location.origin);
            url.searchParams.set("keys", keys.join(","));
            const response = await fetch(url.toString(), { method: "GET" });
            if (!response.ok) {
                return null;
            }
            return await response.json();
        } catch (error) {
            console.warn("获取远程存储数据失败", error);
            return null;
        }
    };

    const setItems = async (items) => {
        const available = await checkAvailability();
        if (!available || !items || typeof items !== "object") {
            return false;
        }
        try {
            const response = await fetch(REMOTE_STORAGE_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ data: items }),
            });
            // 4xx/5xx 也是"没写成"，不能当成功（否则数据静默丢失且无人知道）
            if (!response.ok) {
                console.warn("写入远程存储被拒绝", response.status);
                return false;
            }
            return true;
        } catch (error) {
            console.warn("写入远程存储失败", error);
            return false;
        }
    };

    const removeItems = async (keys = []) => {
        const available = await checkAvailability();
        if (!available || !Array.isArray(keys) || keys.length === 0) {
            return false;
        }
        try {
            const response = await fetch(REMOTE_STORAGE_ENDPOINT, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keys }),
            });
            if (!response.ok) {
                console.warn("删除远程存储被拒绝", response.status);
                return false;
            }
            return true;
        } catch (error) {
            console.warn("删除远程存储数据失败", error);
            return false;
        }
    };

    return {
        checkAvailability,
        getItems,
        setItems,
        removeItems,
    };
}

const persistentStorage = createPersistentStorageClient();

function shouldSyncStorageKey(key) {
    return STORAGE_KEYS_TO_SYNC.has(key);
}

function persistStorageItems(items) {
    if (!items || typeof items !== "object") {
        return;
    }
    persistentStorage.setItems(items).catch((error) => {
        console.warn("同步远程存储失败", error);
    });
}

function removePersistentItems(keys = []) {
    if (!Array.isArray(keys) || keys.length === 0) {
        return;
    }
    persistentStorage.removeItems(keys).catch((error) => {
        console.warn("移除远程存储数据失败", error);
    });
}

// 同一轮里的多次写入合并成一次 POST：savePlayerState 一次要写十来个 key，
// 逐个提交既费 D1 写配额、又可能乱序（后发的旧值盖掉先发的新值）。
let pendingSyncItems = null;
let pendingSyncTimer = null;

function queueStorageSync(key, value) {
    if (!remoteSyncEnabled || !shouldSyncStorageKey(key)) return;
    if (!pendingSyncItems) pendingSyncItems = {};
    pendingSyncItems[key] = value;
    if (pendingSyncTimer) return;
    pendingSyncTimer = setTimeout(() => {
        const items = pendingSyncItems;
        pendingSyncItems = null;
        pendingSyncTimer = null;
        if (items && Object.keys(items).length) {
            persistStorageItems(items);
        }
    }, 0);
}

// 关页面/切到后台时把还没发出去的那批写掉：0ms 合并窗口里正好卸载，
// 最后几次改动（音量、进度、切歌）就只留在本机，换设备看不到。
function flushPendingStorageSync() {
    if (!pendingSyncItems) return;
    const items = pendingSyncItems;
    pendingSyncItems = null;
    if (pendingSyncTimer) {
        clearTimeout(pendingSyncTimer);
        pendingSyncTimer = null;
    }
    if (!items || Object.keys(items).length === 0) return;
    let body = "";
    try {
        body = JSON.stringify({ data: items });
    } catch (_) {
        persistStorageItems(items);
        return;
    }
    // keepalive 的请求体上限约 64KB，超了会被浏览器直接丢掉，那就退回普通请求
    if (body.length > 60000) {
        persistStorageItems(items);
        return;
    }
    try {
        // keepalive 让请求在页面卸载后继续发完
        fetch(REMOTE_STORAGE_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
        }).catch(() => {});
    } catch (error) {
        persistStorageItems(items);
    }
}

if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flushPendingStorageSync);
    window.addEventListener("beforeunload", flushPendingStorageSync);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") flushPendingStorageSync();
    });
}

function safeGetLocalStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.warn(`读取本地存储失败: ${key}`, error);
        return null;
    }
}

function safeSetLocalStorage(key, value, options = {}) {
    const { skipRemote = false, batch = false } = options;
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn(`写入本地存储失败: ${key}`, error);
    }
    if (!skipRemote && remoteSyncEnabled && shouldSyncStorageKey(key)) {
        if (batch) {
            queueStorageSync(key, value);
        } else {
            persistStorageItems({ [key]: value });
        }
    }
}

function safeRemoveLocalStorage(key, options = {}) {
    const { skipRemote = false } = options;
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.warn(`移除本地存储失败: ${key}`, error);
    }
    if (!skipRemote && remoteSyncEnabled && shouldSyncStorageKey(key)) {
        removePersistentItems([key]);
    }
}

function parseJSON(value, fallback) {
    if (!value) return fallback;
    try {
        const parsed = JSON.parse(value);
        return parsed;
    } catch (error) {
        console.warn("解析本地存储 JSON 失败", error);
        return fallback;
    }
}

function cloneSearchResults(results) {
    if (!Array.isArray(results)) {
        return [];
    }
    try {
        return JSON.parse(JSON.stringify(results));
    } catch (error) {
        console.warn("复制搜索结果失败，回退到浅拷贝", error);
        return results.map((item) => {
            if (item && typeof item === "object") {
                return { ...item };
            }
            return item;
        });
    }
}

function sanitizeStoredSearchState(data, defaultSource = SOURCE_OPTIONS[0].value) {
    if (!data || typeof data !== "object") {
        return null;
    }

    const keyword = typeof data.keyword === "string" ? data.keyword : "";
    const sourceValue = typeof data.source === "string" ? data.source : defaultSource;
    const source = normalizeSource(sourceValue);
    const page = Number.isInteger(data.page) && data.page > 0 ? data.page : 1;
    const hasMore = typeof data.hasMore === "boolean" ? data.hasMore : true;
    const results = cloneSearchResults(data.results);

    return { keyword, source, page, hasMore, results };
}

function loadStoredPalettes() {
    // 清理旧版缓存（含酷我取色失败被写死的默认调色板）
    try {
        if (localStorage.getItem(PALETTE_STORAGE_KEY_LEGACY) !== null) {
            localStorage.removeItem(PALETTE_STORAGE_KEY_LEGACY);
            console.log('🧹 已清理旧版调色板缓存（paletteCache.v2，取色算法升级后的旧结果）');
        }
    } catch (error) {
        console.warn('清理旧版调色板缓存失败', error);
    }

    const stored = safeGetLocalStorage(PALETTE_STORAGE_KEY);
    if (!stored) {
        return;
    }

    try {
        const entries = JSON.parse(stored);
        if (Array.isArray(entries)) {
            for (const entry of entries) {
                if (Array.isArray(entry) && typeof entry[0] === "string" && entry[1] && typeof entry[1] === "object") {
                    paletteCache.set(entry[0], entry[1]);
                }
            }
        }
    } catch (error) {
        console.warn("解析调色板缓存失败", error);
    }
}

function persistPaletteCache() {
    const maxEntries = 20;
    const entries = Array.from(paletteCache.entries()).slice(-maxEntries);
    try {
        safeSetLocalStorage(PALETTE_STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
        console.warn("保存调色板缓存失败", error);
    }
}

function preferHttpsUrl(url) {
    if (!url || typeof url !== "string") return url;

    try {
        const parsedUrl = new URL(url, window.location.href);
        if (parsedUrl.protocol === "http:" && window.location.protocol === "https:") {
            parsedUrl.protocol = "https:";
            return parsedUrl.toString();
        }
        return parsedUrl.toString();
    } catch (error) {
        if (window.location.protocol === "https:" && url.startsWith("http://")) {
            return "https://" + url.substring("http://".length);
        }
        return url;
    }
}

/**
 * 音频专用：只要原来是 http 就升成 https，**不看页面协议**。
 * 为什么单独开一个、不直接改 preferHttpsUrl：
 *  - preferHttpsUrl 还被封面/取色链路复用（getPicUrl / palette），而酷我封面域名
 *    img1.kwcdn.kuwo.cn 实测 https 不通（握手即失败），全局升级会把封面和取色一起弄坏；
 *  - 音频这边升级对 http 页面同样无害（http 页面用 https 资源不构成混合内容），
 *    而且这样本地 http 调试环境也能验证线上那条「https 直连优先」的分支。
 * 升级后万一不通（酷狗部分 CDN 证书主机名不匹配），由候选循环自动退到 /proxy。
 */
function preferAudioHttpsUrl(url) {
    if (!url || typeof url !== "string") return url;
    try {
        const parsedUrl = new URL(url, window.location.href);
        if (parsedUrl.protocol === "http:") {
            parsedUrl.protocol = "https:";
        }
        return parsedUrl.toString();
    } catch (error) {
        if (url.startsWith("http://")) {
            return "https://" + url.substring("http://".length);
        }
        return url;
    }
}

function toAbsoluteUrl(url) {
    if (!url) {
        return "";
    }

    try {
        const absolute = new URL(url, window.location.href);
        return absolute.href;
    } catch (_) {
        return url;
    }
}

function buildAudioProxyUrl(url) {
    if (!url || typeof url !== "string") return url;

    try {
        const parsedUrl = new URL(url, window.location.href);
        
        // 检查是否是需要代理的URL（酷我、酷狗等有防盗链限制的平台）
        // 酷我相关域名
        const needsProxy = /(^|\.)kuwo\.cn$/i.test(parsedUrl.hostname) ||
                          /(^|\.)kuwo\.com$/i.test(parsedUrl.hostname) ||
                          /(^|\.)sycdn\.kuwo\.cn$/i.test(parsedUrl.hostname) ||
                          /(^|\.)other\.web\..*kuwo/i.test(parsedUrl.hostname) ||
                          /(^|\.)kuwoyy\.com$/i.test(parsedUrl.hostname) ||
                          // 酷狗相关域名
                          /(^|\.)kugou\.com$/i.test(parsedUrl.hostname) ||
                          /(^|\.)kugou\.cn$/i.test(parsedUrl.hostname) ||
                          /(^|\.)kgimg\.com$/i.test(parsedUrl.hostname) ||
                          /(^|\.)kugouimg\.com$/i.test(parsedUrl.hostname) ||
                          /(^|\.)trackercdn\.kugou\.com$/i.test(parsedUrl.hostname) ||
                          // 妖狐API返回的音频URL可能来自这些域名
                          /(^|\.)yaohud\.cn$/i.test(parsedUrl.hostname) ||
                          // 其他可能需要代理的CDN域名
                          /(^|\.)migu\.cn$/i.test(parsedUrl.hostname) ||
                          /(^|\.)music\.126\.net$/i.test(parsedUrl.hostname) ||
                          /(^|\.)kuai\.cdn\.net$/i.test(parsedUrl.hostname);
        
        if (needsProxy) {
            debugLog(`[代理] 音频URL需要代理: ${parsedUrl.hostname} (${parsedUrl.protocol})`);
            return `/proxy?target=${encodeURIComponent(parsedUrl.toString())}`;
        }
        
        // HTTP URL 直接升级为 HTTPS，不走代理（减少延迟）
        if (parsedUrl.protocol === "http:") {
            parsedUrl.protocol = "https:";
            debugLog(`[代理] HTTP URL 直接升级为 HTTPS: ${parsedUrl.toString()}`);
            return parsedUrl.toString();
        }
        
        // 其他HTTPS URL保持原样
        return parsedUrl.toString();
    } catch (error) {
        console.warn("无法解析音频地址，跳过代理", error);
        return url;
    }
}

// 顺序即默认优先级：normalizeSource() 用 [0] 兜底。
// 2026-12-07 把酷我提到第一（用户同意）：网易走 GD 台，搜索实测 1.9~3.8s；
// 酷我 0.27s、酷狗 0.57s。网易仍保留在下拉里，要听网易自己切即可。
const SOURCE_OPTIONS = [
    { value: "kuwo", label: "酷我音乐" },
    { value: "netease", label: "网易音乐" },
    { value: "kugou", label: "酷狗音乐" },
    { value: "xima", label: "喜马拉雅" }
];

const SEARCH_SOURCE_STORAGE_KEY = "searchSource.v2";

function normalizeSource(value) {
    const allowed = SOURCE_OPTIONS.map(option => option.value);
    return allowed.includes(value) ? value : SOURCE_OPTIONS[0].value;
}

const QUALITY_OPTIONS = [
    { value: "128", label: "标准音质", description: "128 kbps" },
    { value: "192", label: "高品音质", description: "192 kbps" },
    { value: "320", label: "极高音质", description: "320 kbps" },
    { value: "999", label: "无损音质", description: "FLAC" }
];

// 各来源支持的音质列表（仅免费可用音质）
const SOURCE_QUALITY_MAP = {
    netease: ['128', '192', '320', '999'],
    kuwo: ['320', '192', '128'],  // 酷我免费音质：SQ(320k)/exhigh(192k)/Standard(128k)
    kugou: ['999', '320', '128'],  // 酷狗：FLAC无损/320kbps MP3/128kbps MP3
    xima: ['128'],  // 喜马拉雅仅一种音质（MP3）
};

function getSupportedQualities(source) {
    return SOURCE_QUALITY_MAP[source] || ['320', '192', '128'];
}

function normalizeQuality(value) {
    const match = QUALITY_OPTIONS.find(option => option.value === value);
    return match ? match.value : "320";
}

const savedPlaylistSongs = (() => {
    const stored = safeGetLocalStorage("playlistSongs");
    const playlist = parseJSON(stored, []);
    return Array.isArray(playlist) ? playlist : [];
})();

const PLAYLIST_EXPORT_VERSION = 1;

const savedFavoriteSongs = (() => {
    const stored = safeGetLocalStorage("favoriteSongs");
    const favorites = parseJSON(stored, []);
    return Array.isArray(favorites) ? favorites : [];
})();

const FAVORITE_EXPORT_VERSION = 1;

const savedCurrentFavoriteIndex = (() => {
    const stored = safeGetLocalStorage("currentFavoriteIndex");
    const index = Number.parseInt(stored, 10);
    return Number.isInteger(index) && index >= 0 ? index : 0;
})();

const savedFavoritePlayMode = (() => {
    const stored = safeGetLocalStorage("favoritePlayMode");
    const normalized = stored === "order" ? "list" : stored;
    const modes = ["list", "single", "random"];
    return modes.includes(normalized) ? normalized : "list";
})();

const savedFavoritePlaybackTime = (() => {
    const stored = safeGetLocalStorage("favoritePlaybackTime");
    const time = Number.parseFloat(stored);
    return Number.isFinite(time) && time >= 0 ? time : 0;
})();

const savedCurrentList = (() => {
    const stored = safeGetLocalStorage("currentList");
    return stored === "favorite" ? "favorite" : "playlist";
})();

const savedCurrentTrackIndex = (() => {
    const stored = safeGetLocalStorage("currentTrackIndex");
    const index = Number.parseInt(stored, 10);
    return Number.isInteger(index) ? index : -1;
})();

const savedPlayMode = (() => {
    const stored = safeGetLocalStorage("playMode");
    const modes = ["list", "single", "random"];
    return modes.includes(stored) ? stored : "list";
})();

const savedPlaybackQuality = normalizeQuality(safeGetLocalStorage("playbackQuality"));

const savedVolume = (() => {
    const stored = safeGetLocalStorage("playerVolume");
    const volume = Number.parseFloat(stored);
    if (Number.isFinite(volume)) {
        return Math.min(Math.max(volume, 0), 1);
    }
    return 1;
})();

const savedSearchSource = (() => {
    // 2026-12-07：默认源改为酷我（SOURCE_OPTIONS[0]）。
    // 但**不覆盖**用户已有的源偏好：先读新键 .v2；没有就如实沿用旧键 "searchSource" 的值
    // （老用户多半存的是 netease），并顺手迁移进 .v2；两者都没有才落到默认（酷我）。
    // 这样「设为酷我优先」只影响没有偏好的人，老偏好仍可恢复、也能随时自己切回来。
    const storedV2 = safeGetLocalStorage(SEARCH_SOURCE_STORAGE_KEY);
    if (storedV2 != null && storedV2 !== "") {
        return normalizeSource(storedV2);
    }
    const legacy = safeGetLocalStorage("searchSource");
    if (legacy != null && legacy !== "") {
        const migrated = normalizeSource(legacy);
        safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, migrated, { skipRemote: true });
        return migrated;
    }
    return normalizeSource(undefined);
})();

const LAST_SEARCH_STATE_STORAGE_KEY = "lastSearchState.v1";

const savedLastSearchState = (() => {
    const stored = safeGetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY);
    const parsed = parseJSON(stored, null);
    return sanitizeStoredSearchState(parsed, savedSearchSource || SOURCE_OPTIONS[0].value);
})();

let lastSearchStateCache = savedLastSearchState
    ? { ...savedLastSearchState, results: cloneSearchResults(savedLastSearchState.results) }
    : null;

const savedPlaybackTime = (() => {
    const stored = safeGetLocalStorage("currentPlaybackTime");
    const time = Number.parseFloat(stored);
    return Number.isFinite(time) && time >= 0 ? time : 0;
})();

const savedCurrentSong = (() => {
    const stored = safeGetLocalStorage("currentSong");
    return parseJSON(stored, null);
})();

const savedCurrentPlaylist = (() => {
    const stored = safeGetLocalStorage("currentPlaylist");
    const playlists = ["playlist", "online", "search", "favorites"];
    return playlists.includes(stored) ? stored : "playlist";
})();

// ================================================
// GD Studio 请求通道：浏览器直连优先 + 同源代理兜底
// 背景：GD 会拒绝数据中心 IP（Cloudflare Workers/Pages 出口），
// 走服务端代理会拿到 HTTP 520；而浏览器直连（家庭宽带 IP）正常 200。
// 两条腿走路：直连失败后本次会话直接改走代理，代理被拒时也还能直连。
// ================================================
const GD_DIRECT_API = "https://music-api.gdstudio.xyz/api.php";
const GD_PROXY_API = "/proxy";
let gdDirectUsable = null; // null=未知；true=直连可用；false=直连刚失败过
// 降级必须能自动恢复：上游偶发 503（实测并发请求时约 1/4 命中）不该让整个会话一直走代理；
// 代理只是兜底通道，永远不参与"直连是否可用"的判定（否则代理成功会被误当成直连可用）。
const GD_DIRECT_FAIL_THRESHOLD = 2;   // 连续失败几次才临时降级
const GD_DIRECT_COOLDOWN_MS = 30000;  // 降级持续多久（到期自动回到直连优先）
const GD_RETRY_DELAY_MS = 600;        // 上游 5xx 之后重试一次前的等待
let gdDirectFailStreak = 0;
let gdDirectCooldownUntil = 0;
let gdLastFailAt = 0;                 // 最近一次直连失败的起始时刻，用于挡住"迟到的成功"清冷却

/** 从任意形态的 GD 请求地址中取出查询串；非 GD API 请求返回 null */
function gdQueryString(url) {
    try {
        const parsed = new URL(url, window.location.href);
        if (parsed.searchParams.has("target")) return null; // 音频/封面直链代理，不是 GD API
        if (!parsed.searchParams.has("types")) return null; // 不是 GD API 请求
        return parsed.searchParams.toString();
    } catch (_) {
        return null;
    }
}

/** 直连优先 + 代理兜底；返回 Response，由调用方解析 */
/**
 * 带超时的 fetch：优先用 AbortSignal.timeout（Safari 16+），
 * 老 Safari / 老 WebView 上没有这个 API 时退回 AbortController + 定时器，
 * 否则这些设备上每个请求都会直接抛 TypeError，播放与搜索全废。
 */
function fetchWithTimeout(url, init = {}, timeoutMs = 12000) {
    if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
        return fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function gdFetch(url, timeoutMs = 12000) {
    const qs = gdQueryString(url);
    if (qs === null) {
        return fetchWithTimeout(url, { headers: { "Accept": "application/json" } }, timeoutMs);
    }

    const directInCooldown = gdDirectUsable === false && Date.now() < gdDirectCooldownUntil;
    const candidates = directInCooldown
        ? [{ url: `${GD_PROXY_API}?${qs}`, isDirect: false }]
        : [
            { url: `${GD_DIRECT_API}?${qs}`, isDirect: true },
            { url: `${GD_PROXY_API}?${qs}`, isDirect: false },
        ];

    let lastError = null;
    for (const candidate of candidates) {
        for (let attempt = 1; attempt <= 2; attempt++) {
            // 每次尝试都重新取时刻：5xx 重试成功时要算"这次成功比最近一次失败新"，
            // 沿用第一次的时间戳会让重试成功反而恢复不了直连。
            const attemptStartedAt = Date.now();
            try {
                const response = await fetchWithTimeout(
                    candidate.url,
                    { headers: { "Accept": "application/json, text/plain, */*" } },
                    timeoutMs
                );
                if (!response.ok) {
                    const httpError = new Error(`HTTP ${response.status}`);
                    httpError.status = response.status;
                    throw httpError;
                }
                if (candidate.isDirect && attemptStartedAt >= gdLastFailAt) {
                    // 只有"比最近一次失败更新"的成功才算恢复；只有直连成功才算直连可用
                    gdDirectFailStreak = 0;
                    gdDirectCooldownUntil = 0;
                    gdDirectUsable = true;
                }
                return response;
            } catch (error) {
                lastError = error;
                // 5xx 多为上游瞬时抖动：同一通道内重试一次再判定
                //（超时/网络错误不重试，避免把等待时间翻倍）
                if (attempt === 1 && typeof error.status === "number" && error.status >= 500) {
                    await new Promise((resolve) => setTimeout(resolve, GD_RETRY_DELAY_MS));
                    continue;
                }
                if (candidate.isDirect) {
                    gdLastFailAt = Math.max(gdLastFailAt, attemptStartedAt);
                    gdDirectFailStreak += 1;
                    gdDirectUsable = false;
                    if (gdDirectFailStreak >= GD_DIRECT_FAIL_THRESHOLD) {
                        gdDirectCooldownUntil = Date.now() + GD_DIRECT_COOLDOWN_MS;
                        debugLog(`[GD] 直连连续失败 ${gdDirectFailStreak} 次(${error.message})，${GD_DIRECT_COOLDOWN_MS / 1000}s 内先走代理，到期自动重试直连`);
                    } else {
                        debugLog(`[GD] 直连失败(${error.message})，改用同源代理兜底`);
                    }
                }
                break;
            }
        }
    }

    throw lastError || new Error("GD 请求失败");
}

// API配置 - 仅使用GD Studio（浏览器直连，代理兜底）
const API_CONFIG = {
    primary: {
        name: "GD Studio",
        baseUrl: GD_DIRECT_API,
        searchFormat: "gd",
    }
};

// 酷我原生歌词缓存：getSongUrlByRid 获取到 lyric 后缓存，供 getLyricWithFallback 复用
const kuwoLyricCache = new Map();

// 新的酷我音乐API配置（备用源）
const API_KUWO = {
    baseUrl: "https://api.yaohud.cn/api/music/kuwo",
    key: "nja5qfri5GBrsgfdK1j",
    
    // 搜索歌曲
    search: async (keyword, count = 20) => {
        const url = `${API_KUWO.baseUrl}?key=${API_KUWO.key}&msg=${encodeURIComponent(keyword)}&g=${Math.min(count, 50)}&action=so`;
        
        try {
            debugLog(`[酷我API] 搜索请求: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);
            
            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }
            
            const data = await response.json();
            debugLog(`[酷我API] 搜索响应: ${JSON.stringify(data).substring(0, 200)}...`);
            
            if (data.code !== 200 || !data.data || !data.data.songs) {
                return [];
            }
            
            return data.data.songs.map(song => ({
                id: song.rid,
                name: song.name,
                artist: song.singer,
                album: song.album,
                // API新增 image 字段：直接使用封面图直链，避免额外请求
                pic_url: song.image || "",
                pic_id: song.rid,
                url_id: song.rid,
                lyric_id: song.rid,
                source: "kuwo",
                apiSource: "kuwo_api",
            }));
        } catch (error) {
            debugLog(`[酷我API] 搜索错误: ${error.message}`);
            return [];
        }
    },
    
    // 获取单曲播放链接（通过关键词+序号）
    getSongUrlByKeyword: async (keyword, index = 1, quality = "320") => {
        const qualityMap = {
            '320': 'SQ',
            '192': 'exhigh',
            '128': 'Standard'
        };
        const kuwoQuality = qualityMap[quality] || 'SQ'; // 999(hires)/740(lossless)需VIP→降级SQ
        
        const url = `${API_KUWO.baseUrl}?key=${API_KUWO.key}&msg=${encodeURIComponent(keyword)}&n=${index}&size=${kuwoQuality}`;
        
        try {
            debugLog(`[酷我API] 获取播放链接: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);
            
            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }
            
            const data = await response.json();
            debugLog(`[酷我API] 关键词播放响应: ${JSON.stringify(data).substring(0, 200)}...`);
            
            if (data.code === 200 && data.data && data.data.vipmusic && data.data.vipmusic.url) {
                return {
                    url: data.data.vipmusic.url,
                    br: data.data.vipmusic.bitrate,
                    size: 0,
                    apiSource: "kuwo_api",
                };
            }
            
            return null;
        } catch (error) {
            debugLog(`[酷我API] 关键词获取播放链接错误: ${error.message}`);
            return null;
        }
    },
    
    // 获取单曲播放链接（通过RID）
    // 注意：API更新后 action=song 模式要求 msg 参数必填
    getSongUrlByRid: async (rid, quality = "320", msg = "", timeoutMs = 8000) => {
        const qualityMap = {
            '320': 'SQ',
            '192': 'exhigh',
            '128': 'Standard'
        };
        const kuwoQuality = qualityMap[quality] || 'SQ'; // 999(hires)/740(lossless)需VIP→降级SQ

        // msg 为必填参数：优先使用传入值，否则用 rid 兜底
        const msgParam = msg || String(rid);
        const url = `${API_KUWO.baseUrl}?key=${API_KUWO.key}&action=song&id=${rid}&msg=${encodeURIComponent(msgParam)}&size=${kuwoQuality}`;

        try {
            debugLog(`[酷我API] 通过RID获取播放链接: ${url}`);
            const response = await fetchWithTimeout(url, {}, timeoutMs);

            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }

            const data = await response.json();
            debugLog(`[酷我API] RID播放响应: ${JSON.stringify(data).substring(0, 200)}...`);

            if (data.code === 200 && data.data && data.data.vipmusic && data.data.vipmusic.url) {
                const result = {
                    url: data.data.vipmusic.url,
                    br: data.data.vipmusic.bitrate,
                    size: 0,
                    apiSource: "kuwo_api",
                    picture: data.data.picture,
                };
                // 缓存原生歌词供 getLyricWithFallback 使用
                const lrcText = data.data.lyric && data.data.lyric.lrc;
                if (lrcText) {
                    kuwoLyricCache.set(String(rid), lrcText);
                }
                return result;
            }

            return null;
        } catch (error) {
            debugLog(`[酷我API] RID获取播放链接错误: ${error.message}`);
            return null;
        }
    },
    
    // 获取封面图片
    getPicUrl: (rid) => {
        return `http://artistpicserver.kuwo.cn/pic.web?rid=${rid}`;
    },
};

// 新的酷狗音乐API配置
const API_KUGOU = {
    baseUrl: "https://api.yaohud.cn/api/music/kg",
    key: "nja5qfri5GBrsgfdK1j",
    
    // 搜索歌曲
    search: async (keyword, count = 20) => {
        const url = `${API_KUGOU.baseUrl}?key=${API_KUGOU.key}&msg=${encodeURIComponent(keyword)}&g=${Math.min(count, 50)}`;
        
        try {
            debugLog(`[酷狗API] 搜索请求: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);
            
            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }
            
            const data = await response.json();
            debugLog(`[酷狗API] 搜索响应: ${JSON.stringify(data).substring(0, 200)}...`);
            
            if (data.code !== 200 || !data.data || !data.data.songs) {
                return [];
            }
            
            return data.data.songs.map((song, index) => ({
                id: song.name + "_" + song.singer, // 使用歌名+歌手作为ID
                name: song.name,
                artist: song.singer,
                album: song.album,
                pic_id: index.toString(),
                url_id: song.name + "_" + song.singer,
                lyric_id: song.name + "_" + song.singer,
                source: "kugou",
                apiSource: "kugou_api",
                qualities: song.qualities || ['128', '320', 'flac'],
                // 搜索接口现在直接返回封面直链，收下它，避免再去 GD 取封面（GD 不支持 kugou 源）
                pic_url: song.image || "",
                // 保存原始搜索关键词和序号，供 getSongUrlByKeyword 精确匹配
                searchKeyword: keyword,
                searchN: song.n,
            }));
        } catch (error) {
            debugLog(`[酷狗API] 搜索错误: ${error.message}`);
            return [];
        }
    },
    
    // 获取单曲播放链接（通过关键词+序号）
    // 上游这个接口不稳定：实测同一请求约 30%~50% 概率返回 {"code":404,"msg":"获取播放链接失败"}
    // （HTTP 仍是 200），而且 exec_time 经常 4~7 秒。所以这里加长超时并支持多次尝试。
    // attempts=1 时由调用方自己做"轮转重试"（见 playSong），避免在一个音质上死磕。
    getSongUrlByKeyword: async (keyword, index = 1, quality = "flac", attempts = 2, timeoutMs = 12000) => {
        const url = `${API_KUGOU.baseUrl}?key=${API_KUGOU.key}&msg=${encodeURIComponent(keyword)}&n=${index}&quality=${quality}`;
        const maxAttempts = Math.max(1, attempts);
        let lastReason = "";

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                debugLog(`[酷狗API] 获取播放链接 (${attempt}/${maxAttempts}): ${url}`);
                const response = await fetchWithTimeout(url, {}, timeoutMs);

                if (!response.ok) {
                    lastReason = `HTTP ${response.status}`;
                    throw new Error(`请求失败: ${response.status}`);
                }

                const data = await response.json();

                if (data.code === 200 && data.data && data.data.play_url) {
                    if (attempt > 1) debugLog(`[酷狗API] 第 ${attempt} 次重试成功`);
                    return {
                        url: data.data.play_url,
                        br: data.data.bit_rate,
                        size: data.data.file_size,
                        apiSource: "kugou_api",
                        picture: data.data.cover || "",
                        duration: data.data.duration,
                    };
                }

                // code!==200（常见的 404 "获取播放链接失败"）→ 退避后重试
                lastReason = `code ${data.code} ${data.msg || ""}`.trim();
                debugLog(`[酷狗API] 播放响应异常: ${JSON.stringify(data).substring(0, 200)}...`);
            } catch (error) {
                lastReason = error.message;
                debugLog(`[酷狗API] 获取播放链接错误 (${attempt}/${maxAttempts}): ${error.message}`);
            }

            if (attempt < maxAttempts) {
                await new Promise(r => setTimeout(r, 400 * attempt));
            }
        }

        debugLog(`[酷狗API] 重试 ${maxAttempts} 次仍未取到播放链接: ${lastReason}`);
        return null;
    },
    
    // 获取封面图片
    getPicUrl: (songName, singer) => {
        // 酷狗封面需要从播放接口获取，这里返回一个通用占位
        return null;
    },
};

// 喜马拉雅API配置（听书/相声/有声小说）
const API_XIMA = {
    baseUrl: "https://api.yaohud.cn/api/music/xima",
    key: "nja5qfri5GBrsgfdK1j",

    // 搜索专辑（自动过滤付费专辑）
    search: async (keyword, count = 20) => {
        const url = `${API_XIMA.baseUrl}?key=${API_XIMA.key}&msg=${encodeURIComponent(keyword)}&g=${Math.min(count, 50)}`;

        try {
            debugLog(`[喜马拉雅API] 搜索请求: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);

            if (!response.ok) throw new Error(`请求失败: ${response.status}`);

            const data = await response.json();
            debugLog(`[喜马拉雅API] 搜索响应: ${JSON.stringify(data).substring(0, 200)}...`);

            if (data.code !== 200 || !data.data || !data.data.albums) {
                return [];
            }

            return data.data.albums
                .filter(album => album.isPaid !== "收费")  // 过滤付费专辑
                .map((album) => ({
                    id: "xima_" + album.title + "_" + album.anchorName,
                    name: album.title,
                    artist: album.anchorName,
                    album: album.title,
                    pic_id: album.picture || "",
                    url_id: encodeURIComponent(keyword) + "|||" + album.n,
                    lyric_id: "xima_" + album.title + "_" + album.anchorName,
                    source: "xima",
                    apiSource: "xima_api",
                    pic_url: (album.picture || "").replace(/^http:/i, "https:"),  // 封面URL直接可用
                    duration: 0,  // 专辑时长需展开才能获取
                }));
        } catch (error) {
            debugLog(`[喜马拉雅API] 搜索错误: ${error.message}`);
            return [];
        }
    },

    // 获取专辑内第一个免费音频的播放链接
    getTrackUrlByAlbumIndex: async (keyword, albumIndex) => {
        const url = `${API_XIMA.baseUrl}?key=${API_XIMA.key}&msg=${encodeURIComponent(keyword)}&n=${albumIndex}&g=1`;

        try {
            debugLog(`[喜马拉雅API] 获取专辑音频: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);

            if (!response.ok) throw new Error(`请求失败: ${response.status}`);

            const data = await response.json();
            debugLog(`[喜马拉雅API] 专辑响应: ${JSON.stringify(data).substring(0, 200)}...`);

            if (data.code === 200 && data.data && Array.isArray(data.data.audioList)) {
                // 取第一个免费音频
                const freeTrack = data.data.audioList.find(t => t.isPaid === false || t.pay === "免费");
                if (freeTrack && freeTrack.musicurl) {
                    return {
                        url: freeTrack.musicurl,
                        br: 128,
                        size: 0,
                        apiSource: "xima_api",
                        picture: freeTrack.picture || data.data.albumMeta?.picture || "",
                    };
                }
            }

            return null;
        } catch (error) {
            debugLog(`[喜马拉雅API] 获取音频链接错误: ${error.message}`);
            return null;
        }
    },

    // 获取专辑内所有免费音轨
    getAlbumTracks: async (keyword, albumIndex) => {
        const url = `${API_XIMA.baseUrl}?key=${API_XIMA.key}&msg=${encodeURIComponent(keyword)}&n=${albumIndex}&g=50`;

        try {
            debugLog(`[喜马拉雅API] 获取专辑音轨列表: ${url}`);
            const response = await fetchWithTimeout(url, {}, 5000);

            if (!response.ok) throw new Error(`请求失败: ${response.status}`);

            const data = await response.json();

            if (data.code === 200 && data.data && Array.isArray(data.data.audioList)) {
                const filteredTracks = data.data.audioList.filter(t => !(/【视频】/.test(t.title || "")));
                const videoCount = data.data.audioList.length - filteredTracks.length;
                if (videoCount > 0) {
                    debugLog(`[喜马拉雅API] 过滤了 ${videoCount} 个视频音轨`);
                }
                const tracks = filteredTracks
                    .filter(t => t.isPaid === false || t.pay === "免费")
                    .map((t, i) => ({
                        id: "xima_track_" + (t.orderNo || i) + "_" + (t.title || "").replace(/\s+/g, '_'),
                        name: t.title || ("第" + ((t.orderNo || i) + 1) + "集"),
                        artist: data.data.albumMeta?.anchorName || "",
                        album: data.data.albumMeta?.albumTitle || keyword,
                        pic_id: t.picture || "",
                        url_id: t.musicurl || "",
                        lyric_id: "xima_track_" + (t.orderNo || i),
                        source: "xima",
                        apiSource: "xima_api",
                        pic_url: (t.picture || "").replace(/^http:/i, "https:"),
                        isXimaTrack: true,
                        duration: t.duration || 0,
                    }));
                debugLog(`[喜马拉雅API] 专辑共 ${tracks.length} 个免费音轨`);
                return tracks;
            }

            return [];
        } catch (error) {
            debugLog(`[喜马拉雅API] 获取专辑音轨列表错误: ${error.message}`);
            return [];
        }
    },
};

const API = {
    baseUrl: API_CONFIG.primary.baseUrl,

    fetchJson: async (url, timeoutMs = 12000) => {
        try {
            // GD API 请求走"直连优先 + 代理兜底"，其余（如 /proxy?target= 直链）原样请求
            const response = await gdFetch(url, timeoutMs);

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const text = await response.text();
            try {
                return JSON.parse(text);
            } catch (parseError) {
                console.warn("JSON parse failed, returning raw text", parseError);
                return text;
            }
        } catch (error) {
            console.error("API request error:", error);
            throw error;
        }
    },

    search: async (keyword, source = "netease", count = 20, page = 1) => {
        // 酷我使用新的API
        if (source === "kuwo") {
            return await API_KUWO.search(keyword, count);
        }
        
        // 酷狗音乐使用新的API
        if (source === "kugou") {
            return await API_KUGOU.search(keyword, count);
        }

        // 喜马拉雅使用新的API
        if (source === "xima") {
            return await API_XIMA.search(keyword, count);
        }

        // 网易云使用GD Studio API（带自动重试）
        const searchUrl = (retryCount) => {
            let url = `${API.baseUrl}?types=search&source=${source}&name=${encodeURIComponent(keyword)}&count=${count}&pages=${page}`;
            if (retryCount > 0) url += `&_retry=${retryCount}_${Date.now()}`;
            return url;
        };

        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const url = searchUrl(attempt - 1);
                debugLog(`API请求 (第${attempt}次): ${url}`);
                const data = await API.fetchJson(url);
                debugLog(`API响应: ${JSON.stringify(data).substring(0, 200)}...`);

                if (!Array.isArray(data)) {
                    throw new Error("搜索结果格式错误");
                }

                if (data.length === 0 && attempt < 3) {
                    debugLog(`API返回空结果，第${attempt + 1}次重试...`);
                    await new Promise(r => setTimeout(r, 500 * attempt));
                    continue;
                }

                return data.map(song => ({
                    id: song.id,
                    name: song.name,
                    artist: song.artist,
                    album: song.album,
                    pic_id: song.pic_id,
                    url_id: song.url_id,
                    lyric_id: song.lyric_id,
                    source: song.source,
                    apiSource: "gd",
                }));
            } catch (error) {
                debugLog(`API错误 (第${attempt}次): ${error.message}`);
                if (attempt < 3) {
                    await new Promise(r => setTimeout(r, 500 * attempt));
                } else {
                    debugLog(`API搜索失败，返回空数组`);
                    return [];
                }
            }
        }
    },

    getSongUrl: (song, quality = "999") => {
        // 喜马拉雅使用各自的API获取音频，不走GD Studio
        if (song.source === "xima") {
            const parts = (song.url_id || "").split("|||");
            if (parts.length === 2) {
                const keyword = decodeURIComponent(parts[0]);
                return `https://api.yaohud.cn/api/music/xima?key=${API_XIMA.key}&msg=${encodeURIComponent(keyword)}&n=${parseInt(parts[1], 10)}&g=1`;
            }
        }
        return `${API.baseUrl}?types=url&id=${song.id}&source=${song.source || "netease"}&br=${quality}`;
    },

    getLyric: (song) => {
        return `${API.baseUrl}?types=lyric&id=${song.lyric_id || song.id}&source=${song.source || "netease"}`;
    },

    getPicUrl: (song) => {
        // 如果已有封面URL（妖狐API返回的picture/cover直链），走代理规避CDN防盗链
        if (song.pic_url) return buildAudioProxyUrl(song.pic_url);
        // 所有源统一走GD Studio代理获取封面
        return `${API.baseUrl}?types=pic&id=${song.pic_id || song.id}&source=${song.source || "netease"}&size=500`;
    },

    getAudioUrlWithFallback: async (song, quality = "320") => {
        // 酷我使用新的API
        if (song.source === "kuwo") {
            // 传入歌名+歌手作为 msg（API更新后 action=song 必填 msg）
            const msg = `${song.name} ${song.artist || ""}`.trim();
            const result = await API_KUWO.getSongUrlByRid(song.id, quality, msg);
            if (result && result.url) {
                debugLog(`[酷我API] 成功获取播放链接: ${result.url.substring(0, 50)}...`);
                return { ...result, usedQuality: quality };
            }
            return null;
        }
        
        // 酷狗音乐使用新的API（通过关键词+序号获取）
        if (song.source === "kugou") {
            // 使用搜索时保存的原始关键词和序号，避免重新构造关键词导致匹配失败
            const keyword = song.searchKeyword || song.name;
            const songIndex = song.searchN || 1;
            // 酷狗API音质映射：999/740→flac(FLAC无损), 320→320, 192→320(酷狗无192), 128→128
            const kgQualityMap2 = { '999': 'flac', '740': 'flac', '320': '320', '192': '320', '128': '128' };
            const kugouQuality = kgQualityMap2[quality] || 'flac';
            const result = await API_KUGOU.getSongUrlByKeyword(keyword, songIndex, kugouQuality);
            if (result && result.url) {
                debugLog(`[酷狗API] 成功获取播放链接: ${result.url.substring(0, 50)}...`);
                return { ...result, usedQuality: quality };
            }
            return null;
        }

        // 喜马拉雅使用新的API
        if (song.source === "xima") {
            // 如果是展开后的音轨（有isXimaTrack标记），url_id就是直接音频链接
            if (song.isXimaTrack && song.url_id) {
                debugLog(`[喜马拉雅API] 音轨直链: ${song.url_id.substring(0, 50)}...`);
                return { url: song.url_id, br: 128, size: 0, apiSource: "xima_api", picture: song.pic_url, usedQuality: "128" };
            }
            // 专辑：通过url_id中的关键词+专辑索引获取音频
            const parts = (song.url_id || "").split("|||");
            if (parts.length === 2) {
                const keyword = decodeURIComponent(parts[0]);
                const albumIndex = parseInt(parts[1], 10);
                const result = await API_XIMA.getTrackUrlByAlbumIndex(keyword, albumIndex);
                if (result && result.url) {
                    debugLog(`[喜马拉雅API] 成功获取播放链接: ${result.url.substring(0, 50)}...`);
                    return { ...result, usedQuality: "128" };
                }
            }
            return null;
        }

        // 网易云使用GD Studio API
        const availableQualities = ['999', '320', '192', '128'];
        
        for (let i = 0; i < availableQualities.length; i++) {
            const currentQuality = availableQualities[i];
            const url = API.getSongUrl(song, currentQuality);
            
            try {
                debugLog(`获取播放链接: ${url}`);
                const data = await API.fetchJson(url);
                
                if (data && data.url) {
                    debugLog(`成功获取播放链接: ${data.url.substring(0, 50)}...`);
                    return { ...data, apiSource: "gd", usedQuality: currentQuality };
                }
            } catch (error) {
                debugLog(`音质 ${currentQuality} 失败: ${error.message}`);
            }
        }
        
        return null;
    },

    getLyricWithFallback: async (song) => {
        const needNeteaseFirst = song.source === "kuwo" || song.source === "kugou";

        // 酷我：优先使用 getSongUrlByRid 时缓存的原生歌词（零额外请求）
        if (song.source === "kuwo") {
            const cachedLrc = kuwoLyricCache.get(String(song.id));
            if (cachedLrc) {
                debugLog(`[歌词] 使用酷我原生歌词缓存: ${song.name}`);
                return { lyric: cachedLrc, apiSource: "kuwo_native" };
            }
        }

        // 酷我/酷狗：先搜索网易云获取歌曲ID，再用ID获取歌词
        if (needNeteaseFirst) {
            try {
                const searchUrl = `${API.baseUrl}?types=search&source=netease&name=${encodeURIComponent(song.name)}&count=1`;
                debugLog(`[歌词] 搜索网易云获取歌曲ID: ${searchUrl}`);
                const searchData = await API.fetchJson(searchUrl);
                const neteaseSongId = Array.isArray(searchData) && searchData.length > 0 && (searchData[0].lyric_id || searchData[0].id);
                if (neteaseSongId) {
                    const lyricUrl = `${API.baseUrl}?types=lyric&id=${neteaseSongId}&source=netease`;
                    debugLog(`[歌词] 通过网易云 id=${neteaseSongId} 获取歌词: ${lyricUrl}`);
                    const data = await API.fetchJson(lyricUrl);
                    if (data && (data.lyric || data.lrc?.lyric || data.content)) {
                        const lyricText = data.lyric || data.lrc?.lyric || data.content || data;
                        debugLog(`[歌词] 网易云获取成功`);
                        return { lyric: lyricText, apiSource: "netease_fallback" };
                    }
                } else {
                    debugLog(`[歌词] 网易云未找到歌曲: ${song.name}`);
                }
            } catch (error) {
                debugLog(`[歌词] 网易云搜索/获取歌词失败: ${error.message}`);
            }
        }

        // 标准路径：尝试GD Studio获取歌词（使用歌曲自身源）
        try {
            const url = API.getLyric(song);
            debugLog(`获取歌词: ${url}`);
            const data = await API.fetchJson(url);
            
            if (data && (data.lyric || data.lrc?.lyric || data.content)) {
                debugLog(`成功获取歌词`);
                const lyricText = data.lyric || data.lrc?.lyric || data.content || data;
                return { lyric: lyricText, apiSource: "gd" };
            }
        } catch (error) {
            debugLog(`获取歌词失败: ${error.message}`);
        }

        // 非酷我/酷狗 → GD Studio 无歌词时，用歌曲名从网易云回退获取
        if (!needNeteaseFirst) {
            try {
                const fallbackUrl = `${API.baseUrl}?types=lyric&id=${encodeURIComponent(song.name)}&source=netease`;
                debugLog(`[歌词回退] 尝试从网易云获取歌词: ${fallbackUrl}`);
                const data = await API.fetchJson(fallbackUrl);
                if (data && (data.lyric || data.lrc?.lyric || data.content)) {
                    const lyricText = data.lyric || data.lrc?.lyric || data.content || data;
                    return { lyric: lyricText, apiSource: "gd" };
                }
            } catch (fallbackErr) {
                debugLog(`[歌词回退] 网易云获取歌词失败: ${fallbackErr.message}`);
            }
        }
        
        return null;
    },

    getPicUrlWithFallback: async (song) => {
        const needNeteaseFirst = song.source === "kuwo" || song.source === "kugou";

        // 酷我/酷狗：先搜索网易云获取歌曲pic_id，再拿pic_id获取封面
        if (needNeteaseFirst) {
            try {
                const searchUrl = `${API.baseUrl}?types=search&source=netease&name=${encodeURIComponent(song.name)}&count=1`;
                debugLog(`[封面] 搜索网易云获取歌曲信息: ${searchUrl}`);
                const searchData = await API.fetchJson(searchUrl);
                const neteasePicId = Array.isArray(searchData) && searchData.length > 0 && searchData[0].pic_id;
                if (neteasePicId) {
                    const picUrl = `${API.baseUrl}?types=pic&id=${neteasePicId}&source=netease&size=500`;
                    debugLog(`[封面] 通过网易云 pic_id=${neteasePicId} 获取封面: ${picUrl}`);
                    const data = await API.fetchJson(picUrl);
                    if (data && data.url) {
                        debugLog(`[封面] 网易云获取成功: ${data.url}`);
                        return { url: data.url, apiSource: "netease_fallback" };
                    }
                } else {
                    debugLog(`[封面] 网易云未找到歌曲: ${song.name}`);
                }
            } catch (error) {
                debugLog(`[封面] 网易云搜索/获取封面失败: ${error.message}`);
            }
        }

        // 标准路径：尝试GD Studio获取封面（使用歌曲自身源）
        try {
            const url = API.getPicUrl(song);
            debugLog(`获取封面: ${url}`);
            const data = await API.fetchJson(url);
            
            if (data && data.url) {
                debugLog(`成功获取封面: ${data.url}`);
                return { url: data.url, apiSource: "gd" };
            }
        } catch (error) {
            debugLog(`获取封面失败: ${error.message}`);
        }
        
        return null;
    }
};

Object.freeze(API);

// ================================================
// 辅助检测函数
// ================================================

// 检测是否为 iOS PWA 独立运行模式
const isIOSPWA = () => {
    // 方法1：iOS Safari 的 navigator.standalone
    if (window.navigator.standalone === true) {
        return true;
    }
    
    // 方法2：标准的 display-mode: standalone
    if (window.matchMedia('(display-mode: standalone)').matches) {
        return true;
    }
    
    // 方法3：检查用户代理 + 全屏模式
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS && (
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches
    )) {
        return true;
    }
    
    return false;
};

// 检测是否锁屏/后台
const isLockScreen = () => document.visibilityState === 'hidden';

// 判断是否应该使用隐身模式
const shouldUseStealthMode = () => isIOSPWA() && isLockScreen();

// 获取封面图片列表（用于锁屏控制台）
async function getArtworkListForLockScreen(song) {
    // 确保使用有效的封面URL，优先顺序：
    // 1. 当前已加载的封面
    // 2. 从歌曲信息获取的封面
    // 3. 应用图标（确保使用绝对路径，避免404）
    let artworkUrl = state.currentArtworkUrl;
    if (!artworkUrl && song.pic_id) {
        const picUrl = API.getPicUrl(song);
        try {
            // 先请求API URL获取JSON对象，提取真正的图片URL
            const picData = await API.fetchJson(picUrl);
            if (picData && picData.url) {
                artworkUrl = picData.url;
            }
        } catch (error) {
            console.warn('获取封面URL失败:', error);
        }
    }
    // 使用一个可靠的默认图标，确保它存在
    if (!artworkUrl) {
        // 尝试使用favicon，确保使用绝对路径
        artworkUrl = window.location.origin + '/favicon.png';
    }
    
    return [
        { src: artworkUrl, sizes: '512x512', type: 'image/png' },
        { src: artworkUrl, sizes: '384x384', type: 'image/png' },
        { src: artworkUrl, sizes: '256x256', type: 'image/png' },
        { src: artworkUrl, sizes: '192x192', type: 'image/png' }
    ];
}

const state = {
    onlineSongs: [],
    searchResults: cloneSearchResults(savedLastSearchState?.results) || [],
    renderedSearchCount: 0,
    currentTrackIndex: savedCurrentTrackIndex,
    currentAudioUrl: null,
    lyricsData: [],
    currentLyricLine: -1,
    currentPlaylist: savedCurrentPlaylist, // 'online', 'search', or 'playlist'
    searchPage: savedLastSearchState?.page || 1,
    searchKeyword: savedLastSearchState?.keyword || "", // 确保这里有初始值
    searchSource: savedLastSearchState ? savedLastSearchState.source : savedSearchSource,
    hasMoreResults: typeof savedLastSearchState?.hasMore === "boolean" ? savedLastSearchState.hasMore : true,
    currentSong: savedCurrentSong,
    currentArtworkUrl: null,
    debugMode: false,
    isSearchMode: false, // 新增：搜索模式状态
    playlistSongs: savedPlaylistSongs, // 新增：统一播放列表
    playMode: savedPlayMode, // 新增：播放模式 'list', 'single', 'random'
    playlistLastNonRandomMode: savedPlayMode === "random" ? "list" : savedPlayMode,
    favoriteSongs: savedFavoriteSongs,
    isPlaying: false, // 新增：播放状态标志
    // 播放意图：点了播放、但还没真正出声（在取播放地址 / 缓冲）。
    // 多音源轮转要好几秒，这段时间必须给反馈，否则用户以为没点上、一直重复点。
    pendingPlay: false,
    pendingPlayTimer: null,
    pendingPlayNoticeAt: 0,
    loadingToastShown: false,
    currentFavoriteIndex: savedCurrentFavoriteIndex,
    currentList: savedCurrentList,
    favoritePlayMode: savedFavoritePlayMode,
    favoriteLastNonRandomMode: savedFavoritePlayMode === "random" ? "list" : savedFavoritePlayMode,
    favoritePlaybackTime: savedFavoritePlaybackTime,
    playbackQuality: savedPlaybackQuality,
    volume: savedVolume,
    currentPlaybackTime: savedPlaybackTime,
    lastSavedPlaybackTime: savedPlaybackTime,
    favoriteLastSavedPlaybackTime: savedFavoritePlaybackTime,
    pendingSeekTime: null,
    isSeeking: false,
    qualityMenuOpen: false,
    sourceMenuOpen: false,
    userScrolledLyrics: false, // 新增：用户是否手动滚动歌词
    lyricsScrollTimeout: null, // 新增：歌词滚动超时
    themeDefaultsCaptured: false,
    dynamicPalette: null,
    currentPaletteImage: null,
    pendingPaletteData: null,
    pendingPaletteImage: null,
    pendingPaletteImmediate: false,
    pendingPaletteReady: false,
    audioReadyForPalette: true,
    currentGradient: '',
    isMobileInlineLyricsOpen: false,
    selectedSearchResults: new Set(),
    needUpdateOnUnlock: false, // 新增：iOS PWA 解锁后是否需要更新UI
    pendingStealthUpdate: null, // 新增：隐身模式下待更新的信息
    forceUIUpdate: false, // 新增：强制UI更新标志
    ximaAlbumView: null,  // 喜马拉雅专辑展开视图 { keyword, album }
    ximaBackResults: [],  // 展开专辑前的搜索结果备份
};

let importSelectedMenuOutsideHandler = null;

if (state.currentList === "favorite" && (!Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0)) {
    state.currentList = "playlist";
}
if (state.currentList === "favorite") {
    state.currentPlaylist = "favorites";
}
state.favoriteSongs = ensureFavoriteSongsArray()
    .map((song) => sanitizeImportedSong(song) || song)
    .filter((song) => song && typeof song === "object");
if (!Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0) {
    state.currentFavoriteIndex = 0;
} else if (state.currentFavoriteIndex >= state.favoriteSongs.length) {
    state.currentFavoriteIndex = state.favoriteSongs.length - 1;
}
saveFavoriteState();

async function bootstrapPersistentStorage() {
    try {
        const remoteKeys = Array.from(STORAGE_KEYS_TO_SYNC);
        // 记下"等远端返回之前"的本地值：这段时间里用户可能已经切歌、收藏、改了音质，
        // 这些 key 不能被远端旧快照覆盖回去。
        const localBefore = {};
        remoteKeys.forEach((key) => {
            localBefore[key] = safeGetLocalStorage(key);
        });
        const snapshot = await persistentStorage.getItems(remoteKeys);
        if (!snapshot || !snapshot.d1Available || !snapshot.data) {
            return;
        }
        const { applied, keptLocal } = splitRemoteSnapshot(snapshot.data, localBefore);
        applyPersistentSnapshotFromRemote(applied);
        if (Object.keys(keptLocal).length > 0) {
            // 本地更新，反向上传，保证两端一致
            persistStorageItems(keptLocal);
        }
    } catch (error) {
        console.warn("加载远程存储失败", error);
    } finally {
        remoteSyncEnabled = true;
    }
}

/**
 * 拆开远端快照：等待期间本地改过的 key 保留本地值（并收集起来回传），其余交给远端。
 * 返回 { applied: 可应用的远端数据, keptLocal: 需要回传的本地值 }
 */
function splitRemoteSnapshot(data, localBefore) {
    const applied = {};
    const keptLocal = {};
    Object.entries(data || {}).forEach(([key, value]) => {
        const before = localBefore ? localBefore[key] : undefined;
        const now = safeGetLocalStorage(key);
        const changedWhileWaiting = before !== undefined && now !== null && now !== before;
        if (changedWhileWaiting) {
            keptLocal[key] = now;
            return;
        }
        applied[key] = value;
    });
    return { applied, keptLocal };
}

function applyPersistentSnapshotFromRemote(data) {
    if (!data || typeof data !== "object") {
        return;
    }

    let playlistUpdated = false;

    if (typeof data.playlistSongs === "string") {
        const playlist = parseJSON(data.playlistSongs, []);
        if (Array.isArray(playlist)) {
            state.playlistSongs = playlist;
            safeSetLocalStorage("playlistSongs", data.playlistSongs, { skipRemote: true });
            playlistUpdated = true;
        }
    }

    if (typeof data.currentTrackIndex === "string") {
        const index = Number.parseInt(data.currentTrackIndex, 10);
        if (Number.isInteger(index)) {
            // 远端快照可能来自另一台设备（歌单更短）：越界索引会让「继续播放」指向不存在的歌
            const listLength = Array.isArray(state.playlistSongs) ? state.playlistSongs.length : 0;
            const maxIndex = Math.max(listLength - 1, 0);
            state.currentTrackIndex = Math.min(Math.max(index, 0), maxIndex);
            safeSetLocalStorage("currentTrackIndex", String(state.currentTrackIndex), { skipRemote: true });
        }
    }

    if (typeof data.playMode === "string") {
        state.playMode = ["list", "single", "random"].includes(data.playMode) ? data.playMode : state.playMode;
        safeSetLocalStorage("playMode", state.playMode, { skipRemote: true });
    }

    if (typeof data.playbackQuality === "string") {
        state.playbackQuality = normalizeQuality(data.playbackQuality);
        safeSetLocalStorage("playbackQuality", state.playbackQuality, { skipRemote: true });
    }

    if (typeof data.playerVolume === "string") {
        const volume = Number.parseFloat(data.playerVolume);
        if (Number.isFinite(volume)) {
            const clamped = Math.min(Math.max(volume, 0), 1);
            state.volume = clamped;
            safeSetLocalStorage("playerVolume", String(clamped), { skipRemote: true });
        }
    }

    if (typeof data.currentPlaylist === "string") {
        state.currentPlaylist = data.currentPlaylist;
        safeSetLocalStorage("currentPlaylist", data.currentPlaylist, { skipRemote: true });
    }

    if (typeof data.currentList === "string") {
        state.currentList = data.currentList === "favorite" ? "favorite" : "playlist";
        safeSetLocalStorage("currentList", state.currentList, { skipRemote: true });
    }

    if (typeof data.currentSong === "string" && data.currentSong) {
        const currentSong = parseJSON(data.currentSong, null);
        if (currentSong) {
            state.currentSong = currentSong;
            safeSetLocalStorage("currentSong", data.currentSong, { skipRemote: true });
        }
    }

    if (typeof data.currentPlaybackTime === "string") {
        const playbackTime = Number.parseFloat(data.currentPlaybackTime);
        if (Number.isFinite(playbackTime) && playbackTime >= 0) {
            state.currentPlaybackTime = playbackTime;
            safeSetLocalStorage("currentPlaybackTime", data.currentPlaybackTime, { skipRemote: true });
        }
    }

    if (typeof data.favoriteSongs === "string") {
        const favorites = parseJSON(data.favoriteSongs, []);
        if (Array.isArray(favorites)) {
            state.favoriteSongs = favorites;
            safeSetLocalStorage("favoriteSongs", data.favoriteSongs, { skipRemote: true });
        }
    }

    if (typeof data.currentFavoriteIndex === "string") {
        const favoriteIndex = Number.parseInt(data.currentFavoriteIndex, 10);
        if (Number.isInteger(favoriteIndex)) {
            state.currentFavoriteIndex = favoriteIndex;
            safeSetLocalStorage("currentFavoriteIndex", data.currentFavoriteIndex, { skipRemote: true });
        }
    }

    if (state.currentList === "favorite" && (!Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0)) {
        state.currentList = "playlist";
    }

    if (typeof data.favoritePlayMode === "string") {
        state.favoritePlayMode = ["list", "single", "random"].includes(data.favoritePlayMode)
            ? data.favoritePlayMode
            : state.favoritePlayMode;
        safeSetLocalStorage("favoritePlayMode", state.favoritePlayMode, { skipRemote: true });
    }

    if (typeof data.favoritePlaybackTime === "string") {
        const favoritePlaybackTime = Number.parseFloat(data.favoritePlaybackTime);
        if (Number.isFinite(favoritePlaybackTime) && favoritePlaybackTime >= 0) {
            state.favoritePlaybackTime = favoritePlaybackTime;
            safeSetLocalStorage("favoritePlaybackTime", data.favoritePlaybackTime, { skipRemote: true });
        }
    }

    if (typeof data.searchSource === "string") {
        state.searchSource = normalizeSource(data.searchSource);
        safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, state.searchSource, { skipRemote: true });
        updateSourceLabel();
        buildSourceMenu();
    }

    if (typeof data[LAST_SEARCH_STATE_STORAGE_KEY] === "string") {
        const restoredSearch = parseJSON(data[LAST_SEARCH_STATE_STORAGE_KEY], null);
        const restored = restoreStateFromSnapshot(restoredSearch);
        if (restored) {
            safeSetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY, data[LAST_SEARCH_STATE_STORAGE_KEY], { skipRemote: true });
            restoreSearchResultsList();
        }
    }

    dom.audioPlayer.volume = state.volume;
    dom.volumeSlider.value = state.volume;
    updateVolumeSliderBackground(state.volume);
    updateVolumeIcon(state.volume);

    renderFavorites();
    switchLibraryTab(state.currentList === "favorite" ? "favorites" : "playlist");
    updatePlayModeUI();
    updateQualityLabel();
    updatePlayPauseButton();

    if (state.favoriteSongs.length === 0) {
        state.currentFavoriteIndex = 0;
    } else if (state.currentFavoriteIndex >= state.favoriteSongs.length) {
        state.currentFavoriteIndex = state.favoriteSongs.length - 1;
    }

    if (playlistUpdated) {
        let restoredIndex = state.currentTrackIndex;
        if (!Number.isInteger(restoredIndex) || restoredIndex < 0 || restoredIndex >= state.playlistSongs.length) {
            restoredIndex = 0;
            state.currentTrackIndex = restoredIndex;
        }
        state.currentPlaylist = "playlist";
        renderPlaylist();

        const restoredSong = state.playlistSongs[restoredIndex];
        if (restoredSong) {
            state.currentSong = restoredSong;
            updatePlaylistHighlight();
            updateCurrentSongInfo(restoredSong, { updateBackground: true }).catch((error) => {
                console.error("恢复远程歌曲信息失败:", error);
            });
        }
    } else if (dom.playlist) {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
    }

    savePlayerState({ skipRemote: true });
    saveFavoriteState({ skipRemote: true });
    updatePlaylistActionStates();
    updateMobileClearPlaylistVisibility();
}

bootstrapPersistentStorage();

// ==== Media Session integration (Safari/iOS Lock Screen) ====
(() => {
    const audio = dom.audioPlayer;
    if (!('mediaSession' in navigator) || !audio) return;

    let handlersBound = false;
    let lastPositionUpdateTime = 0;
    const MEDIA_SESSION_ENDED_FLAG = '__solaraMediaSessionHandledEnded';

    const preferLockScreenTrackControls = (() => {
        if (typeof navigator === 'undefined') {
            return false;
        }
        const ua = navigator.userAgent || '';
        const platform = navigator.platform || '';
        const isIOS = /iP(ad|hone|od)/.test(ua);
        const isTouchMac = !isIOS && platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
        return isIOS || isTouchMac;
    })();
    const allowLockScreenScrubbing = typeof navigator.mediaSession.setPositionState === 'function' && !preferLockScreenTrackControls;

    function triggerMediaSessionMetadataRefresh() {
        let refreshed = false;
        if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
            try {
                window.__SOLARA_UPDATE_MEDIA_METADATA();
                refreshed = true;
            } catch (error) {
                console.warn('刷新媒体信息失败:', error);
            }
        }
        if (!refreshed) {
            updateMediaMetadata();
        }
    }

    function getArtworkMime(url) {
        if (!url) {
            return 'image/png';
        }

        const normalized = url.split('?')[0].toLowerCase();
        if (normalized.endsWith('.jpg') || normalized.endsWith('.jpeg')) {
            return 'image/jpeg';
        }
        if (normalized.endsWith('.webp')) {
            return 'image/webp';
        }
        if (normalized.endsWith('.gif')) {
            return 'image/gif';
        }
        if (normalized.endsWith('.bmp')) {
            return 'image/bmp';
        }
        if (normalized.endsWith('.svg')) {
            return 'image/svg+xml';
        }
        return 'image/png';
    }

    function getArtworkList(url) {
        // iOS/Safari 建议多尺寸封面；你的 API 已有 pic_id -> pic url（300），这里做兜底多尺寸
        // 注意：尽量提供 https 链接；你的项目里已有 preferHttpsUrl/buildAudioProxyUrl 工具函数
        const src = (typeof preferHttpsUrl === 'function') ? preferHttpsUrl(url) : (url || '');
        // 如果没有封面，用默认封面兜底
        const fallback = '/favicon.png';
        const baseSrc = src || fallback;
        const base = toAbsoluteUrl(baseSrc);
        const type = getArtworkMime(base);
        return [
            { src: base, sizes: '1024x1024', type },
            { src: base, sizes: '640x640', type },
            { src: base, sizes: '512x512', type },
            { src: base, sizes: '384x384', type },
            { src: base, sizes: '256x256', type },
            { src: base, sizes: '192x192', type },
            { src: base, sizes: '128x128', type },
            { src: base, sizes: '96x96',  type }
        ];
    }

    function updateMediaMetadata() {
        // 依赖现有全局 state.currentSong；已在项目中使用 localStorage 保存/恢复。:contentReference[oaicite:7]{index=7}
        const song = state.currentSong || {};
        const title = song.name || dom.currentSongTitle?.textContent || 'Solara';
        const artist = song.artist || dom.currentSongArtist?.textContent || '';
        const artworkUrl = state.currentArtworkUrl || '';

        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title,
                artist,
                album: song.album || '',
                artwork: getArtworkList(artworkUrl)
            });
        } catch (e) {
            // 某些旧 iOS 可能对 artwork 尺寸挑剔，失败时用最小配置重试
            try {
                navigator.mediaSession.metadata = new MediaMetadata({ title, artist });
            } catch (_) {}
        }
    }

    function updatePositionState() {
        // iOS 15+ 支持 setPositionState；用于让锁屏进度条可拖动与显示
        if (!allowLockScreenScrubbing) return;
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        const playbackRate = Number.isFinite(audio.playbackRate) ? audio.playbackRate : 1;
        navigator.mediaSession.setPositionState({ duration, position, playbackRate });
    }

    ['currentSong', 'currentArtworkUrl'].forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(state, key)) {
            return;
        }
        let internalValue = state[key];
        Object.defineProperty(state, key, {
            configurable: true,
            enumerable: true,
            get() {
                return internalValue;
            },
            set(nextValue) {
                internalValue = nextValue;
                triggerMediaSessionMetadataRefresh();
            }
        });
    });

    function bindActionHandlersOnce() {
        if (handlersBound) return;
        handlersBound = true;

        // 播放/暂停交给 <audio> 默认行为即可
        try {
            navigator.mediaSession.setActionHandler('previoustrack', async () => {
                // 直接复用你已有的全局函数（HTML 里也在用）:contentReference[oaicite:9]{index=9}
                if (typeof window.playPrevious === 'function') {
                    try {
                        // 调用playPrevious并等待可能的异步操作完成
                        const result = window.playPrevious();
                        if (result && typeof result.then === 'function') {
                            await result;
                        }
                        triggerMediaSessionMetadataRefresh();
                    } catch (error) {
                        console.error('上一曲播放失败:', error);
                    }
                }
            });
            navigator.mediaSession.setActionHandler('nexttrack', async () => {
                if (typeof window.playNext === 'function') {
                    try {
                        // 调用playNext并等待可能的异步操作完成
                        const result = window.playNext();
                        if (result && typeof result.then === 'function') {
                            await result;
                        }
                        triggerMediaSessionMetadataRefresh();
                    } catch (error) {
                        console.error('下一曲播放失败:', error);
                    }
                }
            });

            navigator.mediaSession.setActionHandler('seekbackward', null);
            navigator.mediaSession.setActionHandler('seekforward', null);

            if (allowLockScreenScrubbing) {
                // 关键：让锁屏支持拖动进度到任意位置
                navigator.mediaSession.setActionHandler('seekto', (e) => {
                    if (!e || typeof e.seekTime !== 'number') return;
                    audio.currentTime = Math.max(0, Math.min(audio.duration || 0, e.seekTime));
                    if (e.fastSeek && typeof audio.fastSeek === 'function') {
                        audio.fastSeek(audio.currentTime);
                    }
                    updatePositionState();
                });
            } else {
                try {
                    navigator.mediaSession.setActionHandler('seekto', null);
                } catch (_) {}
            }

            // 可选：切换播放状态（大部分系统自己会处理）
            navigator.mediaSession.setActionHandler('play', async () => {
                try { await audio.play(); } catch(_) {}
            });
            navigator.mediaSession.setActionHandler('pause', () => audio.pause());
        } catch (_) {
            // 某些平台不支持全部动作
        }
    }

    // 监听 audio 事件，同步锁屏信息与进度
    audio.addEventListener('loadedmetadata', () => {
        triggerMediaSessionMetadataRefresh();
        updatePositionState();
        lastPositionUpdateTime = Date.now();
        bindActionHandlersOnce();
    });

    audio.addEventListener('play', () => {
        navigator.mediaSession.playbackState = 'playing';
        updatePositionState();
        lastPositionUpdateTime = Date.now();
    });

    audio.addEventListener('pause', () => {
        navigator.mediaSession.playbackState = 'paused';
        updatePositionState();
        lastPositionUpdateTime = Date.now();
    });

    audio.addEventListener('timeupdate', () => {
        const now = Date.now();
        if (now - lastPositionUpdateTime >= 1000) {
            lastPositionUpdateTime = now;
            updatePositionState();
        }
    });

    audio.addEventListener('durationchange', updatePositionState);
    audio.addEventListener('ratechange', updatePositionState);
    audio.addEventListener('seeking', updatePositionState);
    audio.addEventListener('seeked', updatePositionState);

    audio.addEventListener('ended', () => {
        // 不要立即设置为paused，先尝试自动播放下一首
        updatePositionState();
        const refresh = () => {
            triggerMediaSessionMetadataRefresh();
            audio[MEDIA_SESSION_ENDED_FLAG] = false;
        };
        if (typeof autoPlayNext === 'function') {
            try {
                audio[MEDIA_SESSION_ENDED_FLAG] = 'handling';
                // 使用异步方式处理，确保媒体会话保持活跃
                (async () => {
                    await autoPlayNext();
                    // 播放成功后更新媒体会话状态
                    if (navigator.mediaSession && !audio.paused) {
                        navigator.mediaSession.playbackState = 'playing';
                    }
                    audio[MEDIA_SESSION_ENDED_FLAG] = 'skip';
                    refresh();
                })();
                return;
            } catch (error) {
                console.warn('自动播放下一首失败:', error);
                // 只有在失败时才设置为paused
                if (navigator.mediaSession) {
                    navigator.mediaSession.playbackState = 'paused';
                }
            }
        }
        audio[MEDIA_SESSION_ENDED_FLAG] = 'skip';
        if (typeof window.playNext === 'function') {
            try {
                // 使用异步方式处理
                (async () => {
                    const result = window.playNext();
                    if (typeof updatePlayPauseButton === 'function') {
                        updatePlayPauseButton();
                    }
                    if (result && typeof result.then === 'function') {
                        await result;
                    }
                    // 播放成功后更新媒体会话状态
                    if (navigator.mediaSession && !audio.paused) {
                        navigator.mediaSession.playbackState = 'playing';
                    }
                    refresh();
                })();
                return;
            } catch (error) {
                console.warn('自动播放下一首失败:', error);
                // 只有在失败时才设置为paused
                if (navigator.mediaSession) {
                    navigator.mediaSession.playbackState = 'paused';
                }
            }
        }
        // 只有在没有下一首可播放时才设置为paused
        if (navigator.mediaSession) {
            navigator.mediaSession.playbackState = 'paused';
        }
        refresh();
    });

    // 当你在应用内切歌（更新 state.currentSong / 封面 / 标题）时，也调用一次：
    // window.__SOLARA_UPDATE_MEDIA_METADATA = updateMediaMetadata;
    // 这样在你现有的切歌逻辑里，设置完新的 audio.src 后手动调用它可立即更新锁屏封面/文案。
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA !== 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA = updateMediaMetadata;
    }

    triggerMediaSessionMetadataRefresh();
})();

let sourceMenuPositionFrame = null;
let qualityMenuPositionFrame = null;
let floatingMenuListenersAttached = false;
let qualityMenuAnchor = null;

function runWithoutTransition(element, callback) {
    if (!element || typeof callback !== "function") return;
    const previousTransition = element.style.transition;
    element.style.transition = "none";
    callback();
    void element.offsetHeight;
    if (previousTransition) {
        element.style.transition = previousTransition;
    } else {
        element.style.removeProperty("transition");
    }
}

function cancelSourceMenuPositionUpdate() {
    if (sourceMenuPositionFrame !== null) {
        window.cancelAnimationFrame(sourceMenuPositionFrame);
        sourceMenuPositionFrame = null;
    }
}

function scheduleSourceMenuPositionUpdate() {
    if (!state.sourceMenuOpen) {
        cancelSourceMenuPositionUpdate();
        return;
    }
    if (sourceMenuPositionFrame !== null) {
        return;
    }
    sourceMenuPositionFrame = window.requestAnimationFrame(() => {
        sourceMenuPositionFrame = null;
        updateSourceMenuPosition();
    });
}

function cancelPlayerQualityMenuPositionUpdate() {
    if (qualityMenuPositionFrame !== null) {
        window.cancelAnimationFrame(qualityMenuPositionFrame);
        qualityMenuPositionFrame = null;
    }
}

function schedulePlayerQualityMenuPositionUpdate() {
    if (!state.qualityMenuOpen) {
        cancelPlayerQualityMenuPositionUpdate();
        return;
    }
    if (qualityMenuPositionLocked) {
        return;
    }
    if (qualityMenuPositionFrame !== null) {
        return;
    }
    qualityMenuPositionFrame = window.requestAnimationFrame(() => {
        qualityMenuPositionFrame = null;
        updatePlayerQualityMenuPosition();
    });
}

function handleFloatingMenuResize() {
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
}

function handleFloatingMenuScroll() {
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
}

function ensureFloatingMenuListeners() {
    if (floatingMenuListenersAttached) {
        return;
    }
    window.addEventListener("resize", handleFloatingMenuResize);
    window.addEventListener("scroll", handleFloatingMenuScroll, { passive: true, capture: true });
    floatingMenuListenersAttached = true;
}

function releaseFloatingMenuListenersIfIdle() {
    if (state.sourceMenuOpen || state.qualityMenuOpen) {
        return;
    }
    if (!floatingMenuListenersAttached) {
        return;
    }
    window.removeEventListener("resize", handleFloatingMenuResize);
    window.removeEventListener("scroll", handleFloatingMenuScroll, true);
    floatingMenuListenersAttached = false;
}

state.currentGradient = getComputedStyle(document.documentElement)
    .getPropertyValue("--bg-gradient")
    .trim();

function setGlobalThemeProperty(name, value) {
    if (typeof name !== "string") {
        return;
    }
    document.documentElement.style.setProperty(name, value);
    if (document.body) {
        document.body.style.setProperty(name, value);
    }
}

function removeGlobalThemeProperty(name) {
    if (typeof name !== "string") {
        return;
    }
    document.documentElement.style.removeProperty(name);
    if (document.body) {
        document.body.style.removeProperty(name);
    }
}

if (state.currentGradient) {
    setGlobalThemeProperty("--bg-gradient-next", state.currentGradient);
}

function captureThemeDefaults() {
    // 总是更新主题默认值，确保CSS修改后能及时反映
    const initialIsDark = document.body.classList.contains("dark-mode");
    document.body.classList.remove("dark-mode");
    const lightStyles = getComputedStyle(document.body);
    themeDefaults.light.gradient = lightStyles.getPropertyValue("--bg-gradient").trim();
    themeDefaults.light.primaryColor = lightStyles.getPropertyValue("--primary-color").trim();
    themeDefaults.light.primaryColorDark = lightStyles.getPropertyValue("--primary-color-dark").trim();

    document.body.classList.add("dark-mode");
    const darkStyles = getComputedStyle(document.body);
    themeDefaults.dark.gradient = darkStyles.getPropertyValue("--bg-gradient").trim();
    themeDefaults.dark.primaryColor = darkStyles.getPropertyValue("--primary-color").trim();
    themeDefaults.dark.primaryColorDark = darkStyles.getPropertyValue("--primary-color-dark").trim();

    if (!initialIsDark) {
        document.body.classList.remove("dark-mode");
    }

    state.themeDefaultsCaptured = true;
}

function applyThemeTokens(tokens) {
    if (!tokens) return;
    if (tokens.primaryColor) {
        setGlobalThemeProperty("--primary-color", tokens.primaryColor);
    }
    if (tokens.primaryColorDark) {
        setGlobalThemeProperty("--primary-color-dark", tokens.primaryColorDark);
    }
}

function setDocumentGradient(gradient, { immediate = false } = {}) {
    const normalized = (gradient || "").trim();
    const current = (state.currentGradient || "").trim();
    const shouldSkipTransition = immediate || normalized === current;
    
    // 获取默认渐变值，确保不会移除必要的背景渐变
    const isDark = document.body.classList.contains("dark-mode");
    const defaults = themeDefaults[isDark ? "dark" : "light"];
    const fallbackGradient = defaults.gradient || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    const finalGradient = normalized || fallbackGradient;

    if (!dom.backgroundTransitionLayer || !dom.backgroundBaseLayer) {
        setGlobalThemeProperty("--bg-gradient", finalGradient);
        setGlobalThemeProperty("--bg-gradient-next", finalGradient);
        state.currentGradient = finalGradient;
        return;
    }

    window.clearTimeout(backgroundTransitionTimer);

    if (shouldSkipTransition) {
        setGlobalThemeProperty("--bg-gradient", finalGradient);
        setGlobalThemeProperty("--bg-gradient-next", finalGradient);
        document.body.classList.remove("background-transitioning");
        state.currentGradient = finalGradient;
        return;
    }

    setGlobalThemeProperty("--bg-gradient-next", finalGradient);

    requestAnimationFrame(() => {
        document.body.classList.add("background-transitioning");
        backgroundTransitionTimer = window.setTimeout(() => {
            setGlobalThemeProperty("--bg-gradient", finalGradient);
            setGlobalThemeProperty("--bg-gradient-next", finalGradient);
            document.body.classList.remove("background-transitioning");
            state.currentGradient = finalGradient;
        }, BACKGROUND_TRANSITION_DURATION);
    });
}

function applyDynamicGradient(options = {}) {
    // 每次调用都更新主题默认值，确保CSS修改后能及时反映
    captureThemeDefaults();
    const isDark = document.body.classList.contains("dark-mode");
    const mode = isDark ? "dark" : "light";
    const defaults = themeDefaults[mode];

    let targetGradient = defaults.gradient || "";
    applyThemeTokens(defaults);

    const palette = state.dynamicPalette;
    if (palette && palette.gradients) {
        const gradients = palette.gradients;
        let gradientMode = mode;
        let gradientInfo = gradients[gradientMode] || null;

        if (!gradientInfo) {
            const fallbackModes = gradientMode === "dark" ? ["light"] : ["dark"];
            for (const candidate of fallbackModes) {
                if (gradients[candidate]) {
                    gradientMode = candidate;
                    gradientInfo = gradients[candidate];
                    break;
                }
            }
            if (!gradientInfo) {
                const availableModes = Object.keys(gradients);
                if (availableModes.length) {
                    const candidate = availableModes[0];
                    gradientMode = candidate;
                    gradientInfo = gradients[candidate];
                }
            }
        }

        if (gradientInfo && gradientInfo.gradient) {
            targetGradient = gradientInfo.gradient;
        }

        if (palette.tokens) {
            const tokens = palette.tokens[gradientMode] || palette.tokens[mode];
            if (tokens) {
                applyThemeTokens(tokens);
            }
        }
    }

    setDocumentGradient(targetGradient, options);
}

function queueDefaultPalette(options = {}) {
    window.clearTimeout(pendingPaletteTimer);
    pendingPaletteTimer = null;
    cancelDeferredPaletteUpdate();
    state.pendingPaletteData = null;
    state.pendingPaletteImage = null;
    state.pendingPaletteImmediate = Boolean(options.immediate);
    state.pendingPaletteReady = true;
    attemptPaletteApplication();
}

function resetDynamicBackground(options = {}) {
    paletteRequestId += 1;
    cancelDeferredPaletteUpdate();
    if (paletteAbortController) {
        paletteAbortController.abort();
        paletteAbortController = null;
    }
    state.dynamicPalette = null;
    state.currentPaletteImage = null;
    queueDefaultPalette(options);
}

function queuePaletteApplication(palette, imageUrl, options = {}) {
    window.clearTimeout(pendingPaletteTimer);
    pendingPaletteTimer = null;
    state.pendingPaletteData = palette || null;
    state.pendingPaletteImage = imageUrl || null;
    state.pendingPaletteImmediate = Boolean(options.immediate);
    state.pendingPaletteReady = true;
    attemptPaletteApplication();
}

function cancelDeferredPaletteUpdate() {
    if (deferredPaletteHandle === null) {
        return;
    }
    if (deferredPaletteType === "idle" && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(deferredPaletteHandle);
    } else {
        window.clearTimeout(deferredPaletteHandle);
    }
    deferredPaletteHandle = null;
    deferredPaletteType = "";
    deferredPaletteUrl = null;
}

function scheduleDeferredPaletteUpdate(imageUrl, options = {}) {
    const immediate = Boolean(options.immediate);
    if (!imageUrl) {
        cancelDeferredPaletteUpdate();
        if (immediate) {
            resetDynamicBackground();
        }
        return;
    }

    if (immediate) {
        cancelDeferredPaletteUpdate();
        updateDynamicBackground(imageUrl);
        return;
    }

    if (deferredPaletteHandle !== null) {
        if (deferredPaletteType === "idle" && typeof window.cancelIdleCallback === "function") {
            window.cancelIdleCallback(deferredPaletteHandle);
        } else {
            window.clearTimeout(deferredPaletteHandle);
        }
    }

    deferredPaletteUrl = imageUrl;
    const runner = () => {
        deferredPaletteHandle = null;
        deferredPaletteType = "";
        const targetUrl = deferredPaletteUrl;
        deferredPaletteUrl = null;
        if (targetUrl) {
            updateDynamicBackground(targetUrl);
        }
    };

    if (typeof window.requestIdleCallback === "function") {
        deferredPaletteType = "idle";
        deferredPaletteHandle = window.requestIdleCallback(runner, { timeout: 800 });
    } else {
        deferredPaletteType = "timeout";
        deferredPaletteHandle = window.setTimeout(runner, 120);
    }
}

function attemptPaletteApplication() {
    if (!state.pendingPaletteReady) {
        return;
    }

    const palette = state.pendingPaletteData || null;
    const imageUrl = state.pendingPaletteImage || null;
    const immediate = state.pendingPaletteImmediate;

    state.pendingPaletteData = null;
    state.pendingPaletteImage = null;
    state.pendingPaletteImmediate = false;
    state.pendingPaletteReady = false;

    const apply = () => {
        pendingPaletteTimer = null;
        state.dynamicPalette = palette;
        state.currentPaletteImage = imageUrl;
        applyDynamicGradient({ immediate: false });
    };

    if (immediate) {
        pendingPaletteTimer = null;
        state.dynamicPalette = palette;
        state.currentPaletteImage = imageUrl;
        applyDynamicGradient({ immediate: true });
        return;
    }

    pendingPaletteTimer = window.setTimeout(apply, PALETTE_APPLY_DELAY);
}

function showAlbumCoverPlaceholder() {
    dom.albumCover.innerHTML = PLACEHOLDER_HTML;
    dom.albumCover.classList.remove("loading");
    state.currentArtworkUrl = toAbsoluteUrl('/favicon.png');
    queueDefaultPalette();
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA();
    }
}

function setAlbumCoverImage(url) {
    const safeUrl = toAbsoluteUrl(preferHttpsUrl(url));
    state.currentArtworkUrl = safeUrl;
    // 移除crossorigin属性，因为有些服务器可能不支持CORS
    // 保留referrerpolicy="no-referrer"以保护隐私并解决某些跨域问题
    dom.albumCover.innerHTML = `<img src="${safeUrl}" alt="专辑封面" referrerpolicy="no-referrer">`;
    dom.albumCover.classList.remove("loading");
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA();
    }
}

loadStoredPalettes();

// —— 本地取色的调色板构造（与后端 functions/palette.ts 保持一致的思路）——
// 背景只借主色"色相"：浅色模式浅底、深色模式深底(与封面明暗脱钩)；强调色(歌词高亮/正在播放/按钮)
// 固定在可读明度，无论封面很浅/很深/灰度，播放列表和歌词文字都清晰。灰度封面→中性灰，不硬造颜色。
function _rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60; if (h < 0) h += 360;
    }
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return { h, s, l };
}
function _hslToHex(h, s, l) {
    s = Math.min(Math.max(s, 0), 1); l = Math.min(Math.max(l, 0), 1);
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = ((((h % 360) + 360) % 360)) / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; } else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; } else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; } else { r = c; b = x; }
    const m = l - c / 2;
    const to = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return `#${to(r)}${to(g)}${to(b)}`;
}
function buildPaletteFromRgb(r, g, b) {
    const { h, s, l } = _rgbToHsl(r, g, b);
    const cl = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    // 背景 = 主色的有色中间调(色相/饱和跟随主色，明度夹在可读区间)，能融入封面又不压暗面板
    const baseL = cl(l, 0.48, 0.76);
    // 饱和度保底 0.06（原来 0.12）：黑白封面的 accent 只有 0.04~0.10，被抬到 0.12 就够渲染成一层粉/棕了，
    // 于是"黑白封面配一层有颜色的底"—— 这才是用户看着不对的那层颜色。彩色封面的 s 都在 0.3 以上，不受这条影响。
    const lightSat = cl(s * 0.9 + 0.06, 0.06, 0.85);
    const lg = [_hslToHex(h, lightSat, Math.min(baseL + 0.05, 0.85)), _hslToHex(h, lightSat, baseL), _hslToHex(h, lightSat, Math.max(baseL - 0.06, 0.32))];
    const darkL = cl(l, 0.12, 0.22);
    const darkSat = cl(s * 0.7 + 0.05, 0.06, 0.7);
    const dg = [_hslToHex(h, darkSat, darkL + 0.03), _hslToHex(h, darkSat, darkL), _hslToHex(h, darkSat, Math.max(darkL - 0.04, 0.06))];
    return {
        gradients: {
            light: { gradient: `linear-gradient(120deg, ${lg[0]} 0%, ${lg[1]} 70%, ${lg[2]} 100%)` },
            dark: { gradient: `linear-gradient(120deg, ${dg[0]} 0%, ${dg[1]} 65%, ${dg[2]} 100%)` },
        },
        // 强调色(歌词高亮/正在播放/按钮)：明度固定在可读深度，跟背景明暗脱钩，浅/深/灰度封面都清晰
        tokens: {
            light: { primaryColor: _hslToHex(h, Math.min(s * 0.85, 1), 0.42), primaryColorDark: _hslToHex(h, Math.min(s * 0.9, 1), 0.32) },
            dark: { primaryColor: _hslToHex(h, Math.min(s * 0.8, 1), 0.62), primaryColorDark: _hslToHex(h, Math.min(s * 0.85, 1), 0.5) },
        },
    };
}
// 从像素里挑"封面最主要的那种实际颜色"。
// 色相桶 36 个（10°/桶）：12 桶（30°）会把"5° 的大红"和"25° 的橙"算进同一桶，桶内平均成 19°（实测《紫禁城》封面）；
// 取权重最大的桶，再把峰值**左右各 1 桶合并**（合计仍 30°，保住抗小面积高饱和色的聚合强度，但锚点落在真峰值上）。
// 近黑白封面（整图平均饱和度极低 且 有色像素占比也低）：用平均色相做低饱和冷暖底色 ——
// 既不照着人脸肤色取色（黑白封面取脸跟封面毫无关系），也不回退成一片死灰（那等于没取色）。
function pickAccentRgb(data) {
    const HUE_BINS = 36, BIN_MERGE = 1;
    const SAT_MIN = 0.18, L_MIN = 0.10, L_MAX = 0.92, MIN_FRAC = 0.05;
    const NEAR_MONO_AVG_SAT = 0.10, NEAR_MONO_MAX_FRAC = 0.30;
    const bins = Array.from({ length: HUE_BINS }, () => ({ weight: 0, count: 0, r: 0, g: 0, b: 0 }));
    let total = 0, colorful = 0, sumR = 0, sumG = 0, sumB = 0;
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] <= 128) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        total++;
        sumR += r; sumG += g; sumB += b;
        const { h, s, l } = _rgbToHsl(r, g, b);
        if (s >= SAT_MIN && l >= L_MIN && l <= L_MAX) {
            const bi = Math.min(HUE_BINS - 1, Math.floor(h / (360 / HUE_BINS)));
            const bin = bins[bi]; bin.weight += s; bin.count++; bin.r += r; bin.g += g; bin.b += b; colorful++;
        }
    }
    if (total === 0) return null;

    const avg = _rgbToHsl(sumR / total, sumG / total, sumB / total);
    const isNearMono = avg.s < NEAR_MONO_AVG_SAT && (colorful / total) < NEAR_MONO_MAX_FRAC;

    if (colorful >= MIN_FRAC * total && !isNearMono) {
        let peak = 0;
        for (let i = 1; i < HUE_BINS; i++) if (bins[i].weight > bins[peak].weight) peak = i;
        let mR = 0, mG = 0, mB = 0, mC = 0;
        for (let off = -BIN_MERGE; off <= BIN_MERGE; off++) {
            const bin = bins[(peak + off + HUE_BINS) % HUE_BINS];
            if (!bin.count) continue;
            mR += bin.r; mG += bin.g; mB += bin.b; mC += bin.count;
        }
        return { r: mR / mC, g: mG / mC, b: mB / mC };
    }

    const hex = _hslToHex(avg.h, Math.min(Math.max(avg.s, 0.04), 0.10), Math.min(Math.max(avg.l, 0.42), 0.62));
    return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}

// 本地取色逻辑：使用 Canvas API 从图片中提取颜色
function getLocalPalette(imageUrl) {
    return new Promise((resolve, reject) => {
        console.log('🎨 开始本地取色，图片URL:', imageUrl);
        
        const img = new Image();
        // 添加crossOrigin属性，尝试获取像素数据
        // 注：如果图片不允许跨域访问，会抛出错误，我们有fallback方案
        img.crossOrigin = "anonymous";
        
        img.onload = () => {
            console.log('✅ 图片加载成功，尺寸:', img.width, 'x', img.height);
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                
                // 调整画布大小，缩小图片以提高性能
                const maxSize = 200;
                let width = img.width;
                let height = img.height;
                
                if (width > height && width > maxSize) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                } else if (height > maxSize) {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // 绘制图片到画布
                ctx.drawImage(img, 0, 0, width, height);
                
                // 获取像素数据
                let imageData;
                try {
                    imageData = ctx.getImageData(0, 0, width, height);
                    console.log('📊 成功获取像素数据，像素数:', imageData.data.length / 4);
                } catch (crossOriginError) {
                    console.warn('❌ 跨域图片无法提取颜色，使用基于URL的颜色生成方案:', crossOriginError.message);
                    
                    // 基于URL哈希生成主题色，确保同一图片始终生成相同颜色
                    const hash = Array.from(imageUrl).reduce((acc, char) => {
                        acc = ((acc << 5) - acc) + char.charCodeAt(0);
                        return acc & acc;
                    }, 0);
                    
                    // 基于哈希生成一个稳定的 RGB，再走统一的调色板构造（保证可读）
                    const hue = Math.abs(hash % 360);
                    const saturation = 60 + Math.abs(hash % 20);
                    const lightness = 65 + Math.abs(hash % 10);
                    const r = Math.floor((hue * 0.7) * 2.55);
                    const g = Math.floor(saturation * 2.55);
                    const b = Math.floor(lightness * 2.55);

                    const palette = buildPaletteFromRgb(r, g, b);
                    console.log('🎨 使用URL哈希生成调色板(RGB):', `rgb(${r},${g},${b})`);
                    resolve(palette);
                    return;
                }
                
                const data = imageData.data;

                // 挑封面最主要的实际颜色(有色像素按色相取众数；近黑白则回退全局众数)
                const accent = pickAccentRgb(data);

                if (!accent) {
                    console.warn('⚠️ 没有找到不透明像素，使用默认调色板');
                    // 返回默认调色板
                    const defaultPalette = {
                        gradients: {
                            light: {
                                gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                            },
                            dark: {
                                gradient: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)"
                            }
                        },
                        tokens: {
                            light: {
                                primaryColor: "#667eea",
                                primaryColorDark: "#764ba2"
                            },
                            dark: {
                                primaryColor: "#3498db",
                                primaryColorDark: "#2980b9"
                            }
                        }
                    };
                    resolve(defaultPalette);
                    return;
                }

                const r = Math.round(accent.r), g = Math.round(accent.g), b = Math.round(accent.b);
                console.log('🎨 提取到主色:', `rgb(${r},${g},${b})`);

                const palette = buildPaletteFromRgb(r, g, b);
                console.log('✅ 生成调色板成功');
                resolve(palette);
            } catch (error) {
                console.error('❌ 取色处理失败:', error);
                
                // 返回备用调色板
                const fallbackPalette = {
                    gradients: {
                        light: {
                            gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                        },
                        dark: {
                            gradient: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)"
                        }
                    },
                    tokens: {
                        light: {
                            primaryColor: "#667eea",
                            primaryColorDark: "#764ba2"
                        },
                        dark: {
                            primaryColor: "#3498db",
                            primaryColorDark: "#2980b9"
                        }
                    }
                };
                resolve(fallbackPalette);
            }
        };
        
        img.onerror = () => {
            // 图片根本没加载出来（URL 不是图片 / 404 / 防盗链等）。
            // 这里返回 null 而不是默认调色板，让调用方有机会换一张封面再试
            // （以前直接 resolve 默认调色板，调用方会误判为"取色成功"，
            //   酷我封面就是这样一路走到默认紫蓝渐变的）。
            console.warn('❌ 图片加载失败，交给调用方兜底:', imageUrl);
            resolve(null);
        };
        
        img.src = imageUrl;
        console.log('📡 开始加载图片...');
    });
}

// 获取默认调色板
function getDefaultPalette(imageUrl = '') {
    const defaultPalette = {
        gradients: {
            light: {
                gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            },
            dark: {
                gradient: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)"
            }
        },
        tokens: {
            light: {
                primaryColor: "#667eea",
                primaryColorDark: "#764ba2"
            },
            dark: {
                primaryColor: "#3498db",
                primaryColorDark: "#2980b9"
            }
        }
    };
    
    // 如果提供了图片URL，将默认调色板缓存起来
    if (imageUrl) {
        paletteCache.set(imageUrl, defaultPalette);
        persistPaletteCache();
    }
    
    return defaultPalette;
}

// 解析出"网易云同名封面"的**真实图片地址**。
// 注意：GD 的 types=pic 返回的是 JSON（{url}），必须先取 url 再把 url 交给 canvas，
// 直接把接口地址当图片用必然加载失败（这正是酷我取色坏掉的原因）。
async function resolveNeteaseCoverUrl(song) {
    if (!song || !song.name) return null;

    const artist = Array.isArray(song.artist) ? song.artist.join(' ') : (song.artist || '');
    const keyword = `${song.name} ${artist}`.trim();

    const searchResults = await API.search(keyword, 'netease', 5, 1);
    if (!Array.isArray(searchResults) || searchResults.length === 0) return null;

    const currentName = song.name || '';
    const matched = searchResults.find(item => {
        const itemName = item.name || '';
        return itemName.includes(currentName) || currentName.includes(itemName);
    });
    if (!matched || !matched.pic_id) return null;

    const picApiUrl = `${API.baseUrl}?types=pic&id=${matched.pic_id}&source=netease&size=500`;
    debugLog(`[取色兜底] 网易云 pic_id=${matched.pic_id} → ${picApiUrl}`);
    const picData = await API.fetchJson(picApiUrl);
    if (!picData || !picData.url) return null;

    return preferHttpsUrl(picData.url);
}

// 后端取色通道：调用同源 /palette（Cloudflare Functions / 本地 server 均提供），
// 服务端 JPEG 解码 + HSL 分桶算法，比前端 Canvas 更强也更省客户端算力。
// 失败（404 无后端 / 415 PNG / 502 等）返回 null，交给本地 Canvas 兜底。
const BACKEND_PALETTE_BLOCK_KEY = "paletteBackendBlockedUntil";
function isBackendPaletteBlocked() {
    try {
        const until = Number(safeGetLocalStorage(BACKEND_PALETTE_BLOCK_KEY) || 0);
        return Number.isFinite(until) && until > Date.now();
    } catch (error) {
        return false;
    }
}
function blockBackendPalette(reason) {
    // 线上 /palette 实测一直 401（同源 Functions 没部署/未授权），每次都先试一遍
    // 等于白等一个网络往返，取色自然慢。失败一次就熔断 24h，直接走本地 Canvas。
    try {
        localStorage.setItem(BACKEND_PALETTE_BLOCK_KEY, String(Date.now() + 24 * 3600 * 1000));
        debugLog(`[取色] 后端通道熔断 24h（${reason}）`);
    } catch (error) {
        // 存不进去就只影响本页，忽略
    }
}
async function fetchBackendPalette(imageUrl) {
    if (isBackendPaletteBlocked()) {
        return null;
    }
    try {
        const abs = new URL(imageUrl, location.origin).toString();
        const resp = await fetchWithTimeout(`/palette?image=${encodeURIComponent(abs)}`, {}, 12000);
        if (!resp.ok) {
            console.log(`🛰️ 后端取色不可用（HTTP ${resp.status}），改用本地 Canvas`);
            blockBackendPalette(`HTTP ${resp.status}`);
            return null;
        }
        const data = await resp.json();
        if (data && data.gradients) {
            debugLog(`[取色] 后端调色板命中 accent=${data.accentColor || ''}`);
            return data;
        }
        return null;
    } catch (err) {
        console.log('🛰️ 后端取色异常，改用本地 Canvas：', err && err.message);
        return null;
    }
}

async function fetchPaletteData(imageUrl) {
    console.log('🎨 开始获取调色板，图片URL:', imageUrl);
    
    if (paletteCache.has(imageUrl)) {
        const cached = paletteCache.get(imageUrl);
        console.log('📦 使用缓存的调色板');
        // 更新缓存顺序，将最近使用的放在最后
        paletteCache.delete(imageUrl);
        paletteCache.set(imageUrl, cached);
        return cached;
    }

    // ── 入口归一化（2026-12-08）：把"接口地址"换成"图片地址"再取色 ──────────
    // API.getPicUrl() 对所有源统一返回 GD 的 JSON 接口（.../api.php?types=pic&id=...），
    // 它返回的是 {"url":"https://p2.music.126.net/...jpg"}，不是图片本身。
    // 以前这个接口地址被一路当作图片喂给 canvas ⇒ drawImage 拿到的不是图片 ⇒ 必然失败
    // ⇒ 落到"URL 哈希算色"（用户看到网易源封面是红的、背景却是紫色）。
    // 这里先解析出真实图片地址，再走同源 /proxy —— 网易 CDN 不给 CORS，直连读不到像素。
    let paletteUrl = imageUrl;
    if (typeof imageUrl === "string" && imageUrl.indexOf("types=pic") !== -1) {
        try {
            const picData = await API.fetchJson(imageUrl);
            const realPic = picData && (picData.url || (Array.isArray(picData) && picData[0] && picData[0].url));
            if (realPic) {
                paletteUrl = typeof buildAudioProxyUrl === "function" ? buildAudioProxyUrl(realPic) : realPic;
                console.log('🖼️ 封面接口已解析为真实图片地址:', paletteUrl);
            }
        } catch (picResolveError) {
            console.warn('⚠️ 封面接口解析失败，仍按原地址尝试:', picResolveError);
        }
    }

    // 获取当前歌曲信息
    const currentSong = state.currentSong;
    const songSource = currentSong ? currentSong.source : '';
    
    // 说明：酷我封面以前在这里被特判成"改用网易云/joox 封面取色"，
    // 但那段代码把 GD 的 types=pic JSON 接口地址当图片地址喂给 canvas，
    // 图片必然加载失败 → 每次酷我都落到默认紫蓝渐变。
    // 实际上酷我封面完全能取色（CDN 自带 ACAO:*，且走同源 /proxy），
    // 所以现在统一走本地取色，失败时才用网易云同名封面兜底。
    console.log(`🎵 ${songSource || '未知来源'}，尝试取色`);

    // ── 双通道取色 · 通道一：后端 /palette（优先）────────────────────────────
    try {
        const backendPalette = await fetchBackendPalette(paletteUrl);
        if (backendPalette) {
            console.log('✅ 后端取色成功，缓存调色板');
            paletteCache.set(imageUrl, backendPalette);
            persistPaletteCache();
            return backendPalette;
        }
    } catch (backendError) {
        console.warn('⚠️ 后端取色通道异常，转本地 Canvas:', backendError);
    }

    // ── 双通道取色 · 通道二：本地 Canvas（兜底）──────────────────────────────
    try {
        console.log('🔍 尝试本地取色');
        // 优先尝试本地取色，本地取色更可靠
        const localPalette = await getLocalPalette(paletteUrl);
        if (localPalette) {
            console.log('✅ 本地取色成功，缓存调色板');
            paletteCache.set(imageUrl, localPalette);
            persistPaletteCache();
            return localPalette;
        }
        console.warn('⚠️ 本地取色失败（图片没加载出来）');
    } catch (localError) {
        console.error('❌ 本地取色异常:', localError);
    }

    // 兜底：酷我/酷狗封面取不到色时，用网易云同名封面再试一次
    if (currentSong && (songSource === 'kuwo' || songSource === 'kugou')) {
        try {
            console.log('🔍 尝试用网易云同名封面兜底取色');
            const altUrl = await resolveNeteaseCoverUrl(currentSong);
            if (altUrl) {
                const altPalette = await getLocalPalette(altUrl);
                if (altPalette) {
                    console.log('✅ 网易云封面兜底取色成功');
                    // 仍以原 URL 为键缓存，下次直接命中
                    paletteCache.set(imageUrl, altPalette);
                    persistPaletteCache();
                    return altPalette;
                }
            }
            console.log('🎵 网易云也没有可用封面，使用默认调色板');
        } catch (error) {
            console.warn('❌ 网易云封面兜底失败:', error);
        }
    }

    // 如果本地取色失败，返回默认调色板
    console.log('📋 使用默认调色板');
    const defaultPalette = {
        gradients: {
            light: {
                gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            },
            dark: {
                gradient: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)"
            }
        },
        tokens: {
            light: {
                primaryColor: "#667eea",
                primaryColorDark: "#764ba2"
            },
            dark: {
                primaryColor: "#3498db",
                primaryColorDark: "#2980b9"
            }
        }
    };
    
    paletteCache.set(imageUrl, defaultPalette);
    persistPaletteCache();
    return defaultPalette;
}

// ── 预热：列表里的封面提前下载 + 调色板提前算好 ─────────────────────────
// 为什么需要：点歌后才去"解析封面地址 → 下载封面(300~800ms) → 取色"，
// 用户看到的是"歌都唱了好几秒，背景才变色"，跟播放不同步。
// 这里在列表刚渲染完、浏览器空闲时，把前几首的封面先下载进 HTTP 缓存、调色板写进
// paletteCache，点歌时 paletteCache 直接命中 ⇒ 立刻上色。
// 只预热前 4 首、串行、空闲时跑，不抢首屏也不耗多少流量。
const PRIME_COVER_LIMIT = 4;
function primeCoverAndPalette(songs, limit = PRIME_COVER_LIMIT) {
    if (!Array.isArray(songs) || songs.length === 0) return;
    if (typeof API === "undefined" || typeof API.getPicUrl !== "function") return;
    const queue = songs.slice(0, limit).filter((song) => song && (song.pic_id || song.id));
    let index = 0;
    const step = () => {
        if (index >= queue.length) return;
        const song = queue[index++];
        let url = "";
        try {
            url = API.getPicUrl(song);
        } catch (error) {
            return step();
        }
        if (!url || paletteCache.has(url)) {
            return step();
        }
        fetchPaletteData(url)
            .then(() => setTimeout(step, 200))
            .catch(() => setTimeout(step, 200));
    };
    if (typeof requestIdleCallback === "function") {
        requestIdleCallback(step, { timeout: 3000 });
    } else {
        setTimeout(step, 1000);
    }
}

async function updateDynamicBackground(imageUrl) {
    paletteRequestId += 1;
    const requestId = paletteRequestId;

    console.log('🎭 更新动态背景，图片URL:', imageUrl);
    debugLog(`动态背景: 更新至新的图片 ${imageUrl}`);

    if (!imageUrl) {
        console.warn('❌ 图片URL为空，重置动态背景');
        resetDynamicBackground();
        return;
    }

    // 如果图片URL与当前相同且已有调色板，直接使用
    if (state.currentPaletteImage === imageUrl && state.dynamicPalette) {
        console.log('🔄 图片URL相同且已有调色板，直接应用');
        queuePaletteApplication(state.dynamicPalette, imageUrl);
        return;
    }

    try {
        // 获取或生成调色板
        const palette = await fetchPaletteData(imageUrl);
        
        // 检查请求是否已被取消
        if (requestId !== paletteRequestId) {
            console.log('⏭️ 请求已被取消，跳过应用调色板');
            return;
        }
        
        console.log('🎨 应用调色板到背景');
        queuePaletteApplication(palette, imageUrl);
    } catch (error) {
        console.error("❌ 获取动态背景失败:", error);
        debugLog(`动态背景加载失败: ${error}`);
        if (requestId === paletteRequestId) {
            console.log('🔄 重置动态背景');
            resetDynamicBackground();
        }
    }
}

function savePlayerState(options = {}) {
    const { skipRemote = false } = options;
    safeSetLocalStorage("playlistSongs", JSON.stringify(state.playlistSongs), { skipRemote, batch: true });
    safeSetLocalStorage("currentTrackIndex", String(state.currentTrackIndex), { skipRemote, batch: true });
    safeSetLocalStorage("playMode", state.playMode, { skipRemote, batch: true });
    safeSetLocalStorage("playbackQuality", state.playbackQuality, { skipRemote, batch: true });
    safeSetLocalStorage("playerVolume", String(state.volume), { skipRemote, batch: true });
    safeSetLocalStorage("currentPlaylist", state.currentPlaylist, { skipRemote, batch: true });
    safeSetLocalStorage("currentList", state.currentList, { skipRemote, batch: true });
    if (state.currentSong) {
        safeSetLocalStorage("currentSong", JSON.stringify(state.currentSong), { skipRemote, batch: true });
    } else {
        safeSetLocalStorage("currentSong", "", { skipRemote, batch: true });
    }
    safeSetLocalStorage("currentPlaybackTime", String(state.currentPlaybackTime || 0), { skipRemote, batch: true });
}

function saveFavoriteState(options = {}) {
    const { skipRemote = false } = options;
    safeSetLocalStorage("favoriteSongs", JSON.stringify(state.favoriteSongs), { skipRemote, batch: true });
    safeSetLocalStorage("currentFavoriteIndex", String(state.currentFavoriteIndex), { skipRemote, batch: true });
    safeSetLocalStorage("favoritePlayMode", state.favoritePlayMode, { skipRemote, batch: true });
    safeSetLocalStorage("favoritePlaybackTime", String(state.favoritePlaybackTime || 0), { skipRemote, batch: true });
}

// 调试悬浮窗（移植自 Solara spotlight：可拖拽 / 胶囊折叠 / 彩标日志）
// 懒构建 #debugInfo 内部结构（header + 彩标日志区），保持 index.html 不动
function ensureDebugConsole() {
    const box = dom.debugInfo;
    if (!box || box.dataset.enhanced === "1") return box;
    box.innerHTML = "";
    const header = document.createElement("div");
    header.className = "debug-info-header";
    header.id = "debugInfoHeader";
    const title = document.createElement("span");
    title.className = "debug-info-title";
    title.textContent = "调试台";
    const actions = document.createElement("div");
    actions.className = "debug-info-actions";
    const mkBtn = (id, txt, label) => {
        const b = document.createElement("button");
        b.id = id; b.type = "button"; b.textContent = txt; b.title = label;
        actions.appendChild(b); return b;
    };
    // 复制全部（移植自 KVideo 的调试台增强）：排查时不用开 F12 一行行挑，点一下就全贴给对方
    const copyBtn = mkBtn("copyDebugLogBtn", "复制", "复制全部（直接粘给我）");
    copyBtn.classList.add("debug-copy-btn");
    copyBtn.dataset.label = "复制";
    copyBtn.addEventListener("click", (e) => { e.stopPropagation(); copyDebugLogText(copyBtn); });
    const minBtn = mkBtn("minimizeDebugLogBtn", "－", "折叠");
    const clearBtn = mkBtn("clearDebugLogBtn", "🗑", "清空");
    const closeBtn = mkBtn("closeDebugLogBtn", "✕", "关闭");
    header.appendChild(title);
    header.appendChild(actions);
    const content = document.createElement("div");
    content.className = "debug-info-content";
    content.id = "debugInfoContent";
    box.appendChild(header);
    box.appendChild(content);
    box.dataset.enhanced = "1";

    // 折叠成胶囊 / 展开（双击标题也可折叠）
    const toggleMinimize = () => box.classList.toggle("minimized");
    minBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleMinimize(); });
    header.addEventListener("dblclick", toggleMinimize);
    clearBtn.addEventListener("click", (e) => { e.stopPropagation(); content.innerHTML = ""; });
    closeBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleDebugMode(false); });

    // 自由拖拽
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    header.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".debug-info-actions")) return;
        dragging = true;
        const rect = box.getBoundingClientRect();
        ox = rect.left; oy = rect.top; sx = e.clientX; sy = e.clientY;
        box.style.left = ox + "px"; box.style.top = oy + "px";
        box.style.right = "auto"; box.style.bottom = "auto";
        box.classList.add("is-dragging");
        header.setPointerCapture(e.pointerId);
    });
    header.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const nx = Math.max(0, Math.min(window.innerWidth - 60, ox + e.clientX - sx));
        const ny = Math.max(0, Math.min(window.innerHeight - 30, oy + e.clientY - sy));
        box.style.left = nx + "px"; box.style.top = ny + "px";
    });
    const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        box.classList.remove("is-dragging");
        try { header.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    header.addEventListener("pointerup", endDrag);
    header.addEventListener("pointercancel", endDrag);
    return box;
}

// 调试日志函数（彩标徽章 + 时间戳）
function debugLog(message) {
    console.log(`[DEBUG] ${message}`);
    if (!state.debugMode || !dom.debugInfo) return;
    const box = ensureDebugConsole();
    const container = document.getElementById("debugInfoContent") || box;

    const entry = document.createElement("div");
    entry.className = "debug-info-entry";
    const timeSpan = document.createElement("span");
    timeSpan.className = "debug-time";
    timeSpan.textContent = new Date().toLocaleTimeString();
    entry.appendChild(timeSpan);

    const msg = String(message);
    const tagMatch = msg.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (tagMatch) {
        const tagText = tagMatch[1];
        const tagSpan = document.createElement("span");
        tagSpan.className = "debug-tag";
        tagSpan.textContent = tagText;
        if (/音频|播放|解码|流|代理/i.test(tagText)) tagSpan.classList.add("debug-tag-audio");
        else if (/搜索|音源|GD/i.test(tagText)) tagSpan.classList.add("debug-tag-search");
        else if (/雷达/i.test(tagText)) tagSpan.classList.add("debug-tag-radar");
        else if (/歌词/i.test(tagText)) tagSpan.classList.add("debug-tag-lyrics");
        else if (/极光|背景|封面|取色/i.test(tagText)) tagSpan.classList.add("debug-tag-visual");
        else if (/列表|收藏|歌单/i.test(tagText)) tagSpan.classList.add("debug-tag-playlist");
        else if (/错误|异常|失败/i.test(tagText)) tagSpan.classList.add("debug-tag-error");
        entry.appendChild(tagSpan);
        entry.appendChild(document.createTextNode(tagMatch[2]));
    } else {
        entry.appendChild(document.createTextNode(msg));
    }

    container.appendChild(entry);
    while (container.childNodes.length > 150) {
        container.removeChild(container.firstChild);
    }
    box.classList.add("show");
    container.scrollTop = container.scrollHeight;
}
window.__solaraDebugLog = debugLog;

/** 把调试台里的日志导成纯文本（`时间 [标签] 正文`），贴给对方就能直接看 */
function debugLogToText() {
    const container = document.getElementById("debugInfoContent");
    if (!container) return "";
    const lines = [];
    container.querySelectorAll(".debug-info-entry").forEach((entry) => {
        const timeEl = entry.querySelector(".debug-time");
        const tagEl = entry.querySelector(".debug-tag");
        const body = Array.from(entry.childNodes)
            .filter((node) => node !== timeEl && node !== tagEl)
            .map((node) => node.textContent || "")
            .join("")
            .trim();
        const parts = [];
        if (timeEl) parts.push(timeEl.textContent.trim());
        if (tagEl) parts.push(`[${tagEl.textContent.trim()}]`);
        if (body) parts.push(body);
        if (parts.length) lines.push(parts.join(" "));
    });
    return lines.join("\n");
}

/**
 * 复制全部：成功时按钮短暂变 ✓；剪贴板不可用时逐级退化
 *   ① navigator.clipboard（https / localhost 才有）
 *   ② 临时 textarea + execCommand（http 访问也能用）
 *   ③ 选中日志区，让用户自己 Ctrl+C
 */
async function copyDebugLogText(btn) {
    const text = debugLogToText() || "（暂无日志）";
    const label = (btn && btn.dataset.label) || "复制";
    const flashCopied = () => {
        if (!btn) return;
        btn.textContent = "✓";
        setTimeout(() => { btn.textContent = label; }, 1600);
    };

    // ① 标准剪贴板
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            flashCopied();
            return;
        } catch (_) { /* 落到下一个方案 */ }
    }

    // ② 老办法（非安全上下文/权限被拒时仍可能成功）
    try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) { flashCopied(); return; }
    } catch (_) { /* 落到下一个方案 */ }

    // ③ 兜底：选中日志区（.debug-info-content 已允许 user-select），让用户手动 Ctrl+C
    try {
        const container = document.getElementById("debugInfoContent");
        if (container) {
            const range = document.createRange();
            range.selectNodeContents(container);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }
    } catch (_) { /* ignore */ }
}

// 开/关调试模式
function toggleDebugMode(force) {
    state.debugMode = (typeof force === "boolean") ? force : !state.debugMode;
    if (!dom.debugInfo) {
        console.log("调试模式切换，但 debugInfo 元素未找到");
        return;
    }
    if (state.debugMode) {
        ensureDebugConsole();
        dom.debugInfo.classList.add("show");
        debugLog(`[系统] 调试控制台已启用 (设备: ${window.__SOLARA_IS_MOBILE ? "移动端" : "桌面端"})`);
    } else {
        dom.debugInfo.classList.remove("show");
    }
}

// 启用调试模式（按 Ctrl+D）
document.addEventListener("keydown", (e) => {
    const isCtrlD = e.ctrlKey && (e.key === "d" || e.key === "D" || e.keyCode === 68);
    if (isCtrlD) {
        e.preventDefault();
        e.stopPropagation();
        toggleDebugMode();
    }
});

// 鼠标跟随聚光灯效果（桌面端；为 .spotlight-card / .container 提供 --mouse-x/y）
(function initSpotlightEffect() {
    if (window.__SOLARA_IS_MOBILE || document.documentElement.classList.contains("mobile-view")) return;
    let ticking = false;
    window.addEventListener("mousemove", (e) => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
            document.querySelectorAll(".spotlight-card, .container").forEach((el) => {
                const rect = el.getBoundingClientRect();
                el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            });
            ticking = false;
        });
    }, { passive: true });
})();

// 新增：切换搜索模式
function toggleSearchMode(enable) {
    state.isSearchMode = enable;
    if (enable) {
        dom.container.classList.add("search-mode");
        debugLog("进入搜索模式");
    } else {
        dom.container.classList.remove("search-mode");
        debugLog("退出搜索模式");
    }
}

// 新增：显示搜索结果
function showSearchResults(options = {}) {
    const { restore = false } = options;
    toggleSearchMode(true);
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
    if (restore) {
        restoreSearchResultsList();
    }
}

// 新增：隐藏搜索结果 - 优化立即收起
function hideSearchResults() {
    toggleSearchMode(false);
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
    // 立即清空搜索结果内容
    const container = dom.searchResultsList || dom.searchResults;
    if (container) {
        container.innerHTML = "";
    }
    state.renderedSearchCount = 0;
    resetSelectedSearchResults();
    closeImportSelectedMenu();
}

function createSearchStateSnapshot() {
    return {
        keyword: typeof state.searchKeyword === "string" ? state.searchKeyword : "",
        source: normalizeSource(state.searchSource),
        page: Number.isInteger(state.searchPage) && state.searchPage > 0 ? state.searchPage : 1,
        hasMore: Boolean(state.hasMoreResults),
        results: cloneSearchResults(state.searchResults),
    };
}

function persistLastSearchState() {
    const snapshot = createSearchStateSnapshot();
    if (!snapshot.keyword) {
        lastSearchStateCache = null;
        safeRemoveLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY);
        return;
    }
    lastSearchStateCache = { ...snapshot, results: cloneSearchResults(snapshot.results) };
    safeSetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY, JSON.stringify(snapshot));
}

function restoreStateFromSnapshot(snapshot) {
    const sanitized = sanitizeStoredSearchState(snapshot, state.searchSource || SOURCE_OPTIONS[0].value);
    if (!sanitized || !sanitized.keyword) {
        return false;
    }
    state.searchKeyword = sanitized.keyword;
    state.searchSource = sanitized.source;
    state.searchPage = sanitized.page;
    state.hasMoreResults = sanitized.hasMore;
    state.searchResults = cloneSearchResults(sanitized.results);
    lastSearchStateCache = { ...sanitized, results: cloneSearchResults(sanitized.results) };
    safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, state.searchSource);
    updateSourceLabel();
    buildSourceMenu();
    return true;
}

function restoreSearchResultsList() {
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }
    if (container.childElementCount > 0) {
        return;
    }
    const results = Array.isArray(state.searchResults) ? state.searchResults : [];
    state.renderedSearchCount = 0;
    const isXimaView = state.ximaAlbumView !== null && state.ximaAlbumView !== undefined;
    displaySearchResults(results, {
        reset: true,
        totalCount: results.length,
        isXimaAlbum: isXimaView,
    });
}

function handleSearchInputFocus() {
    if (!dom.searchInput) {
        return;
    }

    const currentValue = dom.searchInput.value.trim();
    if (currentValue && state.searchKeyword && currentValue !== state.searchKeyword) {
        return;
    }

    const hasKeyword = typeof state.searchKeyword === "string" && state.searchKeyword.length > 0;
    const hasResults = Array.isArray(state.searchResults) && state.searchResults.length > 0;

    if (!hasKeyword || !hasResults) {
        const restored = restoreStateFromSnapshot(lastSearchStateCache);
        if (!restored) {
            return;
        }
    }

    if (!dom.searchInput.value.trim()) {
        dom.searchInput.value = state.searchKeyword;
        window.requestAnimationFrame(() => {
            try {
                dom.searchInput.select();
            } catch (error) {
                console.warn("选择搜索文本失败", error);
            }
        });
    }

    showSearchResults({ restore: true });
}

const playModeTexts = {
    "list": "列表循环",
    "single": "单曲循环",
    "random": "随机播放"
};

const playModeIcons = {
    "list": "fa-repeat",
    "single": "fa-redo",
    "random": "fa-shuffle"
};

function getActivePlayMode() {
    return state.currentList === "favorite" ? state.favoritePlayMode : state.playMode;
}

function getLastNonRandomMode() {
    if (state.currentList === "favorite") {
        return state.favoriteLastNonRandomMode || "list";
    }
    return state.playlistLastNonRandomMode || "list";
}

function rememberLastNonRandomMode() {
    const currentMode = getActivePlayMode();
    if (currentMode === "random") {
        return;
    }
    const mode = currentMode || "list";
    if (state.currentList === "favorite") {
        state.favoriteLastNonRandomMode = mode;
    } else {
        state.playlistLastNonRandomMode = mode;
    }
}

function updateShuffleButtonUI() {
    const button = dom.shuffleToggleBtn;
    if (!button) {
        return;
    }
    const mode = getActivePlayMode();
    const isRandom = mode === "random";
    button.setAttribute("aria-pressed", isRandom ? "true" : "false");
    const iconClass = isRandom ? "shuffle-icon shuffle-icon--on" : "shuffle-icon shuffle-icon--off";
    button.innerHTML = `<i class="fas fa-shuffle ${iconClass}"></i>`;
    const label = isRandom ? "关闭随机播放" : "开启随机播放";
    button.title = label;
    button.setAttribute("aria-label", label);
}

function updatePlayModeUI() {
    const mode = getActivePlayMode();
    if (dom.playModeBtn) {
        dom.playModeBtn.innerHTML = `<i class="fas ${playModeIcons[mode] || playModeIcons.list}"></i>`;
        dom.playModeBtn.title = `播放模式: ${playModeTexts[mode] || playModeTexts.list}`;
    }
    updateShuffleButtonUI();
}

function setPlayMode(mode, { announce = true } = {}) {
    const validModes = ["list", "single", "random"];
    if (!validModes.includes(mode)) {
        return getActivePlayMode();
    }
    const isFavoriteList = state.currentList === "favorite";
    const key = isFavoriteList ? "favoritePlayMode" : "playMode";
    const previousMode = state[key];
    if (previousMode === mode) {
        updatePlayModeUI();
        return mode;
    }

    state[key] = mode;
    if (mode !== "random") {
        if (isFavoriteList) {
            state.favoriteLastNonRandomMode = mode;
        } else {
            state.playlistLastNonRandomMode = mode;
        }
    }

    if (isFavoriteList) {
        saveFavoriteState();
    } else {
        savePlayerState();
    }

    updatePlayModeUI();

    if (announce) {
        const modeText = playModeTexts[mode] || playModeTexts.list;
        showNotification(`播放模式: ${modeText}`);
        debugLog(`播放模式切换为: ${mode} (列表: ${state.currentList})`);
    }

    return mode;
}

// 新增：播放模式切换
function togglePlayMode() {
    const modes = isMobileView ? ["list", "single", "random"] : ["list", "single"];
    const currentMode = getActivePlayMode();
    let currentIndex = modes.indexOf(currentMode);
    if (currentIndex === -1) {
        currentIndex = 0;
    }
    const nextIndex = (currentIndex + 1) % modes.length;
    const nextMode = modes[nextIndex];
    if (nextMode === "random") {
        rememberLastNonRandomMode();
    }
    setPlayMode(nextMode);
}

function toggleShuffleMode() {
    const currentMode = getActivePlayMode();
    if (currentMode === "random") {
        const fallback = getLastNonRandomMode();
        setPlayMode(fallback);
        return;
    }
    rememberLastNonRandomMode();
    setPlayMode("random");
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "00:00";
    }
    const totalSeconds = Math.floor(seconds);
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// 点了播放到真正出声之间，可能要串行试好几个音源/音质（几秒到十几秒）。
// 这段时间按钮必须显示「在转」，而不是停在三角上装没事。
const PLAY_INTENT_TIMEOUT_MS = 30000;

// 只有用户真的点了，才让播放键转圈。
// 页面加载时自动恢复上次播放也会走 playSong，那种情况不该给"正在加载"的假反馈。
let lastUserGestureAt = 0;
if (typeof window !== "undefined") {
    ["pointerdown", "keydown", "touchstart"].forEach((eventName) => {
        window.addEventListener(eventName, () => { lastUserGestureAt = Date.now(); }, { capture: true, passive: true });
    });
}

function isUserInitiatedPlay() {
    return lastUserGestureAt > 0 && Date.now() - lastUserGestureAt < 2000;
}

function beginPlayIntent(userInitiated = isUserInitiatedPlay()) {
    if (!userInitiated) return;
    state.pendingPlay = true;
    if (state.pendingPlayTimer) {
        clearTimeout(state.pendingPlayTimer);
    }
    // 兜底：万一音频既不出声也不报错（上游卡死），别让转圈永远转下去
    state.pendingPlayTimer = setTimeout(() => {
        state.pendingPlayTimer = null;
        if (!state.pendingPlay) return;
        state.pendingPlay = false;
        state.loadingToastShown = false;
        hideNotification();
        updatePlayPauseButton();
    }, PLAY_INTENT_TIMEOUT_MS);
    if (!state.loadingToastShown) {
        state.loadingToastShown = true;
        showNotification("正在加载…", "success", 0);
    }
    updatePlayPauseButton();
}

// 浏览器（Chrome / Safari）要求"用户手势"才允许出声。取链要好几秒，等拿到地址时
// 手势已经过期，play() 会被 NotAllowedError 拒掉。这时别让人再点一次播放键：
// 接住下一次点击/按键，自动接着播。
function armResumeOnGesture() {
    if (state._resumeArmed) return;
    state._resumeArmed = true;
    const resume = async () => {
        state._resumeArmed = false;
        window.removeEventListener("pointerdown", resume, true);
        window.removeEventListener("keydown", resume, true);
        if (!state.currentSong || !dom.audioPlayer.src) return;
        try {
            await dom.audioPlayer.play();
            state.isPlaying = true;
        } catch (error) {
            console.warn("手势续播仍失败:", error);
        }
        updatePlayPauseButton();
    };
    window.addEventListener("pointerdown", resume, true);
    window.addEventListener("keydown", resume, true);
}

function endPlayIntent() {
    if (state.pendingPlayTimer) {
        clearTimeout(state.pendingPlayTimer);
        state.pendingPlayTimer = null;
    }
    if (!state.pendingPlay) return;
    state.pendingPlay = false;
    if (state.loadingToastShown) {
        state.loadingToastShown = false;
        hideNotification();
    }
    updatePlayPauseButton();
}

function updatePlayPauseButton() {
    if (!dom.playPauseBtn) return;
    const isPlaying = !dom.audioPlayer.paused && !dom.audioPlayer.ended;
    // 已经在出声就以真实播放状态为准；还在取链/缓冲则显示转圈
    const isLoading = Boolean(state.pendingPlay) && !isPlaying;
    dom.playPauseBtn.innerHTML = isLoading
        ? `<i class="fas fa-circle-notch"></i>`
        : `<i class="fas ${isPlaying ? "fa-pause" : "fa-play"}"></i>`;
    const label = isLoading ? "正在加载，请稍候" : isPlaying ? "暂停" : "播放";
    dom.playPauseBtn.title = label;
    dom.playPauseBtn.setAttribute("aria-label", label);
    dom.playPauseBtn.setAttribute("aria-busy", isLoading ? "true" : "false");
    dom.playPauseBtn.classList.toggle("is-loading", isLoading);
    if (document.body) {
        document.body.classList.toggle("is-playing", isPlaying);
    }
}

function updateProgressBarBackground(value = Number(dom.progressBar.value), max = Number(dom.progressBar.max)) {
    const duration = Number.isFinite(max) && max > 0 ? max : 0;
    const progressValue = Number.isFinite(value) ? Math.max(value, 0) : 0;
    const percent = duration > 0 ? Math.min(progressValue / duration, 1) * 100 : 0;
    dom.progressBar.style.setProperty("--progress", `${percent}%`);
}

function updateVolumeSliderBackground(volume = dom.audioPlayer.volume) {
    const clamped = Math.min(Math.max(Number.isFinite(volume) ? volume : 0, 0), 1);
    dom.volumeSlider.style.setProperty("--volume-progress", `${clamped * 100}%`);
}

function updateVolumeIcon(volume) {
    if (!dom.volumeIcon) return;
    const clamped = Math.min(Math.max(Number.isFinite(volume) ? volume : 0, 0), 1);
    let icon = "fa-volume-high";
    if (clamped === 0) {
        icon = "fa-volume-xmark";
    } else if (clamped < 0.4) {
        icon = "fa-volume-low";
    }
    dom.volumeIcon.className = `fas ${icon}`;
}

function onAudioVolumeChange() {
    const volume = dom.audioPlayer.volume;
    state.volume = volume;
    dom.volumeSlider.value = volume;
    updateVolumeSliderBackground(volume);
    updateVolumeIcon(volume);
    savePlayerState();
}

function handleVolumeChange(event) {
    const volume = Number.parseFloat(event.target.value);
    const clamped = Number.isFinite(volume) ? Math.min(Math.max(volume, 0), 1) : dom.audioPlayer.volume;
    dom.audioPlayer.volume = clamped;
    state.volume = clamped;
    updateVolumeSliderBackground(clamped);
    updateVolumeIcon(clamped);
    safeSetLocalStorage("playerVolume", String(clamped));
}

function handleTimeUpdate() {
    const currentTime = dom.audioPlayer.currentTime || 0;
    
    if (!state.isSeeking) {
        dom.progressBar.value = currentTime;
        dom.currentTimeDisplay.textContent = formatTime(currentTime);
        updateProgressBarBackground(currentTime, Number(dom.progressBar.max));
    }

    syncLyrics();

    if (state.currentList === "favorite") {
        state.favoritePlaybackTime = currentTime;
        if (Math.abs(currentTime - state.favoriteLastSavedPlaybackTime) >= 2) {
            state.favoriteLastSavedPlaybackTime = currentTime;
            safeSetLocalStorage("favoritePlaybackTime", currentTime.toFixed(1));
        }
    } else {
        state.currentPlaybackTime = currentTime;
        if (Math.abs(currentTime - state.lastSavedPlaybackTime) >= 2) {
            state.lastSavedPlaybackTime = currentTime;
            safeSetLocalStorage("currentPlaybackTime", currentTime.toFixed(1));
        }
    }
}

// 针对酷我音乐的额外修复：监控currentTime变化（已禁用，因为酷我音乐功能暂未修复）
/*
let currentTimeMonitor = null;
function startCurrentTimeMonitor() {
    if (currentTimeMonitor) {
        clearInterval(currentTimeMonitor);
    }
    
    if (state.currentSong && state.currentSong.source === 'kuwo') {
        let lastCurrentTime = 0;
        let consecutiveSameTime = 0;
        
        currentTimeMonitor = setInterval(() => {
            const currentTime = dom.audioPlayer.currentTime || 0;
            
            if (Math.abs(currentTime - lastCurrentTime) < 0.1) {
                consecutiveSameTime++;
            } else {
                consecutiveSameTime = 0;
            }
            
            // 如果连续5次检查currentTime都没有变化，尝试重置播放
            if (consecutiveSameTime >= 5 && !dom.audioPlayer.paused) {
                consecutiveSameTime = 0;
                
                // 保存当前进度
                const savedTime = currentTime;
                
                // 尝试重置播放
                dom.audioPlayer.currentTime = Math.max(0, savedTime - 0.5);
                dom.audioPlayer.play().catch(() => {
                    // 忽略播放错误
                });
            }
            
            lastCurrentTime = currentTime;
        }, 1000);
    }
}
*/

// 保留stopCurrentTimeMonitor函数，避免运行时错误
let currentTimeMonitor = null;
function stopCurrentTimeMonitor() {
    if (currentTimeMonitor) {
        clearInterval(currentTimeMonitor);
        currentTimeMonitor = null;
    }
}

function handleLoadedMetadata() {
    const duration = dom.audioPlayer.duration || 0;
    dom.progressBar.max = duration;
    dom.durationDisplay.textContent = formatTime(duration);
    const storedTime = state.currentList === "favorite"
        ? state.favoritePlaybackTime
        : state.currentPlaybackTime;
    dom.progressBar.value = storedTime;
    dom.currentTimeDisplay.textContent = formatTime(storedTime);
    updateProgressBarBackground(storedTime, duration);

    if (state.pendingSeekTime != null) {
        setAudioCurrentTime(state.pendingSeekTime);
        state.pendingSeekTime = null;
    }
}

function setAudioCurrentTime(time) {
    if (!Number.isFinite(time)) return;
    const duration = dom.audioPlayer.duration || Number(dom.progressBar.max) || 0;
    const clamped = duration > 0 ? Math.min(Math.max(time, 0), duration) : Math.max(time, 0);
    try {
        dom.audioPlayer.currentTime = clamped;
    } catch (error) {
        console.warn("设置播放进度失败", error);
    }
    dom.progressBar.value = clamped;
    dom.currentTimeDisplay.textContent = formatTime(clamped);
    updateProgressBarBackground(clamped, duration);
    if (state.currentList === "favorite") {
        state.favoritePlaybackTime = clamped;
    } else {
        state.currentPlaybackTime = clamped;
    }
}

function handleProgressInput() {
    state.isSeeking = true;
    const value = Number(dom.progressBar.value);
    dom.currentTimeDisplay.textContent = formatTime(value);
    updateProgressBarBackground(value, Number(dom.progressBar.max));
}

function handleProgressChange() {
    const value = Number(dom.progressBar.value);
    state.isSeeking = false;
    seekAudio(value);
}

function seekAudio(value) {
    if (!Number.isFinite(value)) return;
    setAudioCurrentTime(value);
    if (state.currentList === "favorite") {
        state.favoriteLastSavedPlaybackTime = state.favoritePlaybackTime;
        safeSetLocalStorage("favoritePlaybackTime", state.favoritePlaybackTime.toFixed(1));
    } else {
        state.lastSavedPlaybackTime = state.currentPlaybackTime;
        safeSetLocalStorage("currentPlaybackTime", state.currentPlaybackTime.toFixed(1));
    }
}

async function togglePlayPause() {
    // 已经在取链/缓冲：别让它重新走一遍流程（那会拖更久），给一句明确反馈
    if (state.pendingPlay) {
        if (Date.now() - (state.pendingPlayNoticeAt || 0) > 1200) {
            state.pendingPlayNoticeAt = Date.now();
            showNotification("正在加载，请稍候…", "success", 1500);
        }
        return;
    }

    if (!state.currentSong) {
        if (state.playlistSongs.length > 0) {
            const targetIndex = state.currentTrackIndex >= 0 && state.currentTrackIndex < state.playlistSongs.length
                ? state.currentTrackIndex
                : 0;
            await playPlaylistSong(targetIndex);
        } else {
            showNotification("播放列表为空，请先添加歌曲", "error");
        }
        return;
    }

    if (!dom.audioPlayer.src) {
        try {
            await playSong(state.currentSong, {
                autoplay: true,
                startTime: state.currentPlaybackTime,
                preserveProgress: true,
            });
        } catch (error) {
            console.error("恢复播放失败:", error);
            showNotification("播放失败，请稍后重试", "error");
        }
        return;
    }

    if (dom.audioPlayer.paused) {
        state.isPlaying = true;
        const playPromise = dom.audioPlayer.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.error("play() Promise被拒绝:", error);
                
                // 关键修复：检查实际播放状态，而不仅仅依赖Promise结果
                if (!dom.audioPlayer.paused) {
                    console.log("✅ 虽然play() Promise被拒绝，但音频实际播放成功");
                    state.isPlaying = true;
                } else {
                    console.error("播放确实失败:", error);
                    showNotification("播放失败，请检查网络连接", "error");
                    state.isPlaying = false;
                }
            });
        }
    } else {
        state.isPlaying = false;
        endPlayIntent();
        dom.audioPlayer.pause();
    }
    updatePlayPauseButton();
}

function buildSourceMenu() {
    if (!dom.sourceMenu) return;
    const optionsHtml = SOURCE_OPTIONS.map(option => {
        const isActive = option.value === state.searchSource;
        return `
            <div class="source-option${isActive ? " active" : ""}" data-source="${option.value}" role="option" aria-selected="${isActive}">
                <span>${option.label}</span>
                ${isActive ? '<i class="fas fa-check" aria-hidden="true"></i>' : ""}
            </div>
        `;
    }).join("");
    dom.sourceMenu.innerHTML = optionsHtml;
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
}

function updateSourceLabel() {
    const option = SOURCE_OPTIONS.find(item => item.value === state.searchSource) || SOURCE_OPTIONS[0];
    if (!option || !dom.sourceSelectLabel || !dom.sourceSelectButton) return;
    dom.sourceSelectLabel.textContent = option.label;
    dom.sourceSelectButton.dataset.source = option.value;
    dom.sourceSelectButton.setAttribute("aria-expanded", state.sourceMenuOpen ? "true" : "false");
    dom.sourceSelectButton.setAttribute("aria-label", `当前音源：${option.label}，点击切换音源`);
    dom.sourceSelectButton.setAttribute("title", `音源：${option.label}`);
}

function updateSourceMenuPosition() {
    if (!state.sourceMenuOpen || !dom.sourceMenu || !dom.sourceSelectButton) return;

    const menu = dom.sourceMenu;
    const button = dom.sourceSelectButton;
    const spacing = 10;
    const buttonWidth = Math.ceil(button.getBoundingClientRect().width);
    const effectiveWidth = Math.max(buttonWidth, 140);

    menu.style.left = "0px";
    menu.style.width = `${effectiveWidth}px`;
    menu.style.minWidth = `${effectiveWidth}px`;
    menu.style.maxWidth = `${effectiveWidth}px`;

    const menuHeight = Math.max(menu.scrollHeight, 0);
    const buttonRect = button.getBoundingClientRect();
    const viewportHeight = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
    const spaceBelow = Math.max(viewportHeight - buttonRect.bottom - spacing, 0);
    const canOpenUpwards = buttonRect.top - spacing - menuHeight >= 0;
    const shouldOpenUpwards = menuHeight > spaceBelow && canOpenUpwards;

    if (shouldOpenUpwards) {
        menu.classList.add("open-upwards");
        menu.classList.remove("open-downwards");
        menu.style.top = "";
        menu.style.bottom = `${button.offsetHeight + spacing}px`;
    } else {
        menu.classList.add("open-downwards");
        menu.classList.remove("open-upwards");
        menu.style.bottom = "";
        menu.style.top = `${button.offsetHeight + spacing}px`;
    }
}

function resetSourceMenuPosition() {
    if (!dom.sourceMenu) return;
    dom.sourceMenu.classList.remove("open-upwards", "open-downwards");
    dom.sourceMenu.style.top = "";
    dom.sourceMenu.style.left = "";
    dom.sourceMenu.style.bottom = "";
    dom.sourceMenu.style.minWidth = "";
    dom.sourceMenu.style.maxWidth = "";
    dom.sourceMenu.style.width = "";
}

function openSourceMenu() {
    if (!dom.sourceMenu || !dom.sourceSelectButton) return;
    state.sourceMenuOpen = true;
    ensureFloatingMenuListeners();
    buildSourceMenu();
    dom.sourceMenu.classList.add("show");
    dom.sourceSelectButton.classList.add("active");
    dom.sourceSelectButton.setAttribute("aria-expanded", "true");
    updateSourceMenuPosition();
    scheduleSourceMenuPositionUpdate();
}

function closeSourceMenu() {
    if (!dom.sourceMenu) return;
    dom.sourceMenu.classList.remove("show");
    dom.sourceSelectButton.classList.remove("active");
    dom.sourceSelectButton.setAttribute("aria-expanded", "false");
    state.sourceMenuOpen = false;
    cancelSourceMenuPositionUpdate();
    resetSourceMenuPosition();
    releaseFloatingMenuListenersIfIdle();
}

function toggleSourceMenu(event) {
    event.preventDefault();
    event.stopPropagation();
    if (state.sourceMenuOpen) {
        closeSourceMenu();
    } else {
        openSourceMenu();
    }
}

function handleSourceSelection(event) {
    const option = event.target.closest(".source-option");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    const { source } = option.dataset;
    if (source) {
        selectSearchSource(source);
    }
}

function selectSearchSource(source) {
    const normalized = normalizeSource(source);
    if (normalized === state.searchSource) {
        closeSourceMenu();
        return;
    }
    state.searchSource = normalized;
    safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, normalized);
    updateSourceLabel();
    buildSourceMenu();
    closeSourceMenu();
}

function buildQualityMenu() {
    if (!dom.playerQualityMenu) return;
    const currentSource = state.currentSong ? state.currentSong.source : 'netease';
    const supportedQualities = getSupportedQualities(currentSource);
    const optionsHtml = QUALITY_OPTIONS
        .filter(option => supportedQualities.includes(option.value))
        .map(option => {
        const isActive = option.value === state.playbackQuality;
        return `
            <div class="player-quality-option${isActive ? " active" : ""}" data-quality="${option.value}">
                <span>${option.label}</span>
                <small>${option.description}</small>
            </div>
        `;
    }).join("");
    dom.playerQualityMenu.innerHTML = optionsHtml;
}

function isElementNode(value) {
    return Boolean(value) && typeof value === "object" && value.nodeType === 1;
}

function resolveQualityAnchor(anchor) {
    if (isElementNode(anchor)) {
        return anchor;
    }
    if (isElementNode(dom.qualityToggle)) {
        return dom.qualityToggle;
    }
    if (isElementNode(dom.mobileQualityToggle)) {
        return dom.mobileQualityToggle;
    }
    return null;
}

function setQualityAnchorState(anchor, expanded) {
    if (!isElementNode(anchor)) {
        return;
    }
    anchor.classList.toggle("active", Boolean(expanded));
    if (typeof anchor.setAttribute === "function") {
        anchor.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
}

function getQualityMenuAnchor() {
    if (isElementNode(qualityMenuAnchor) && (!document.body || document.body.contains(qualityMenuAnchor))) {
        return qualityMenuAnchor;
    }
    const fallback = resolveQualityAnchor();
    qualityMenuAnchor = fallback;
    return fallback;
}

function updateQualityLabel() {
    const option = QUALITY_OPTIONS.find(item => item.value === state.playbackQuality) || QUALITY_OPTIONS[0];
    if (!option) return;
    dom.qualityLabel.textContent = option.label;
    dom.qualityToggle.title = `音质: ${option.label} (${option.description})`;
    if (dom.mobileQualityLabel) {
        dom.mobileQualityLabel.textContent = option.label;
    }
    if (dom.mobileQualityToggle) {
        dom.mobileQualityToggle.title = `音质: ${option.label} (${option.description})`;
    }
}

function togglePlayerQualityMenu(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const anchor = resolveQualityAnchor(event && event.currentTarget ? event.currentTarget : qualityMenuAnchor);
    if (!anchor) {
        return;
    }
    if (state.qualityMenuOpen && qualityMenuAnchor === anchor) {
        closePlayerQualityMenu();
    } else {
        openPlayerQualityMenu(anchor);
    }
}

function updatePlayerQualityMenuPosition() {
    if (!state.qualityMenuOpen || !dom.playerQualityMenu) return;

    const anchor = getQualityMenuAnchor();
    if (!isElementNode(anchor)) {
        return;
    }
    const menu = dom.playerQualityMenu;
    const toggleRect = anchor.getBoundingClientRect();
    const viewportWidth = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
    const viewportHeight = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
    const spacing = 10;

    menu.classList.add("floating");

    const targetWidth = Math.max(Math.round(toggleRect.width), 180);
    menu.style.minWidth = `${targetWidth}px`;
    menu.style.maxWidth = `${targetWidth}px`;
    menu.style.width = `${targetWidth}px`;
    menu.style.right = "auto";

    const menuRect = menu.getBoundingClientRect();
    const menuHeight = Math.round(menuRect.height);
    const menuWidth = Math.round(menuRect.width) || targetWidth;

    let top = Math.round(toggleRect.bottom + spacing);
    let openUpwards = false;
    if (top + menuHeight > viewportHeight - spacing) {
        const upwardTop = Math.round(toggleRect.top - spacing - menuHeight);
        if (upwardTop >= spacing) {
            top = upwardTop;
            openUpwards = true;
        } else {
            top = Math.max(spacing, viewportHeight - spacing - menuHeight);
        }
    }

    const isPortraitOrientation = (() => {
        if (typeof window.matchMedia === "function") {
            const portraitQuery = window.matchMedia("(orientation: portrait)");
            if (typeof portraitQuery.matches === "boolean") {
                return portraitQuery.matches;
            }
        }
        return viewportHeight >= viewportWidth;
    })();

    let left;
    if (isMobileView && isPortraitOrientation) {
        left = Math.round(toggleRect.left + (toggleRect.width - menuWidth) / 2);
    } else {
        left = Math.round(toggleRect.right - menuWidth);
    }

    const minLeft = spacing;
    const maxLeft = Math.max(minLeft, viewportWidth - spacing - menuWidth);
    left = Math.min(Math.max(left, minLeft), maxLeft);

    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;
    menu.classList.toggle("open-upwards", openUpwards);
    menu.classList.toggle("open-downwards", !openUpwards);
}

function resetPlayerQualityMenuPosition() {
    if (!dom.playerQualityMenu) return;
    dom.playerQualityMenu.classList.remove("floating", "open-upwards", "open-downwards");
    dom.playerQualityMenu.style.top = "";
    dom.playerQualityMenu.style.left = "";
    dom.playerQualityMenu.style.right = "";
    dom.playerQualityMenu.style.minWidth = "";
    dom.playerQualityMenu.style.maxWidth = "";
    dom.playerQualityMenu.style.width = "";
}

function openPlayerQualityMenu(anchor) {
    if (!dom.playerQualityMenu) return;
    const targetAnchor = resolveQualityAnchor(anchor);
    if (!targetAnchor) {
        return;
    }
    if (qualityMenuAnchor && qualityMenuAnchor !== targetAnchor) {
        setQualityAnchorState(qualityMenuAnchor, false);
    }
    qualityMenuAnchor = targetAnchor;
    state.qualityMenuOpen = true;
    ensureFloatingMenuListeners();
    const menu = dom.playerQualityMenu;
    setQualityAnchorState(qualityMenuAnchor, true);
    menu.classList.add("floating");
    menu.classList.remove("show");
    
    // 添加CSS类以保持父容器尺寸
    const parentContainer = menu.closest('.player-quality');
    if (parentContainer) {
        parentContainer.classList.add('parent-with-open-menu');
    }

    runWithoutTransition(menu, () => {
        updatePlayerQualityMenuPosition();
    });

    requestAnimationFrame(() => {
        if (!state.qualityMenuOpen) return;
        menu.classList.add("show");
    });

    schedulePlayerQualityMenuPositionUpdate();
}

function closePlayerQualityMenu() {
    if (!dom.playerQualityMenu) return;
    const menu = dom.playerQualityMenu;
    const wasOpen = state.qualityMenuOpen || menu.classList.contains("show");
    
    // 移除CSS类以恢复父容器的正常状态
    const parentContainer = menu.closest('.player-quality');
    if (parentContainer) {
        parentContainer.classList.remove('parent-with-open-menu');
    }

    if (!wasOpen) {
        resetPlayerQualityMenuPosition();
        setQualityAnchorState(qualityMenuAnchor, false);
        qualityMenuAnchor = null;
        qualityMenuPositionLocked = false;
        releaseFloatingMenuListenersIfIdle();
        updateQualityLabel();
        return;
    }

    const finalizeClose = () => {
        if (finalizeClose._timeout) {
            window.clearTimeout(finalizeClose._timeout);
            finalizeClose._timeout = null;
        }
        menu.removeEventListener("transitionend", handleTransitionEnd);
        if (state.qualityMenuOpen || menu.classList.contains("show")) {
            return;
        }
        resetPlayerQualityMenuPosition();
        qualityMenuPositionLocked = false;
        releaseFloatingMenuListenersIfIdle();
        updateQualityLabel();
    };

    const handleTransitionEnd = (event) => {
        if (event.target !== menu) {
            return;
        }
        if (event.propertyName && !["opacity", "transform"].includes(event.propertyName)) {
            return;
        }
        finalizeClose();
    };

    menu.addEventListener("transitionend", handleTransitionEnd);
    finalizeClose._timeout = window.setTimeout(finalizeClose, 250);

    menu.classList.remove("show");
    state.qualityMenuOpen = false;
    cancelPlayerQualityMenuPositionUpdate();
    setQualityAnchorState(qualityMenuAnchor, false);
    qualityMenuAnchor = null;
}

function handlePlayerQualitySelection(event) {
    const option = event.target.closest(".player-quality-option");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    const { quality } = option.dataset;
    if (quality) {
        selectPlaybackQuality(quality);
    }
}

async function selectPlaybackQuality(quality) {
    const wasMenuOpen = state.qualityMenuOpen;
    const normalized = normalizeQuality(quality);
    if (normalized === state.playbackQuality) {
        closePlayerQualityMenu();
        return;
    }

    state.playbackQuality = normalized;
    buildQualityMenu();
    savePlayerState();
    closePlayerQualityMenu();

    const option = QUALITY_OPTIONS.find(item => item.value === normalized);
    if (option) {
        showNotification(`音质已切换为 ${option.label} (${option.description})`);
    }

    if (state.currentSong) {
        const success = await reloadCurrentSong();
        if (!success) {
            showNotification("切换音质失败，请稍后重试", "error");
        }
    }
}

async function reloadCurrentSong() {
    if (!state.currentSong) return true;
    const wasPlaying = !dom.audioPlayer.paused;
    const targetTime = dom.audioPlayer.currentTime || state.currentPlaybackTime || 0;
    try {
        await playSong(state.currentSong, {
            autoplay: wasPlaying,
            startTime: targetTime,
            preserveProgress: true,
        });
        if (!wasPlaying) {
            dom.audioPlayer.pause();
            updatePlayPauseButton();
        }
        return true;
    } catch (error) {
        console.error("切换音质失败:", error);
        return false;
    }
}

async function restoreCurrentSongState() {
    if (!state.currentSong) return;
    try {
        await playSong(state.currentSong, {
            autoplay: false,
            startTime: state.currentPlaybackTime,
            preserveProgress: true,
        });
        dom.audioPlayer.pause();
        updatePlayPauseButton();
    } catch (error) {
        console.warn("恢复音频失败:", error);
    }
}

// ================================================
// 锁屏操作拦截器
// ================================================
function setupLockScreenInterceptor() {
    // 拦截全局播放函数，标记锁屏状态
    const functionsToPatch = ['playNext', 'playPrevious', 'playPlaylistSong', 'autoPlayNext'];
    
    functionsToPatch.forEach(fnName => {
        if (typeof window[fnName] === 'function') {
            const original = window[fnName];
            window[fnName] = function(...args) {
                // 如果页面不可见（锁屏/后台），强制启用增强重同步
                if (document.visibilityState === 'hidden') {
                    console.log(`🔒 锁屏调用: ${fnName}`);
                    // 这里我们利用 JS 的闭包特性或者修改 playSong 的默认参数
                    // 但最简单的是直接调用，因为 playSong 内部已经检测了 visibilityState
                }
                return original.apply(this, args);
            };
        }
    });

    // 监听 Media Session 的下一曲/上一曲
    if ('mediaSession' in navigator) {
        const actionHandlers = [['nexttrack', 'playNext'], ['previoustrack', 'playPrevious']];
        actionHandlers.forEach(([action, globalFn]) => {
            try {
                navigator.mediaSession.setActionHandler(action, () => {
                    console.log(`🔒 锁屏 MediaSession: ${action}`);
                    if (window[globalFn]) window[globalFn]();
                });
            } catch(e) {}
        });
    }
}

// 确保在初始化时调用它
// 请在 window.addEventListener("load", ...) 之前调用
setupLockScreenInterceptor();

window.addEventListener("load", setupInteractions);
// 仅在浏览器不支持 Media Session API 时监听 ended 事件，
// 避免与媒体会话的结束回调重复触发自动播放。
if (!("mediaSession" in navigator)) {
    dom.audioPlayer.addEventListener("ended", autoPlayNext);
}

function setupInteractions() {
    function ensureQualityMenuPortal() {
        if (!dom.playerQualityMenu || !document.body || !isMobileView) {
            return;
        }
        const currentParent = dom.playerQualityMenu.parentElement;
        if (!currentParent || currentParent === document.body) {
            return;
        }
        currentParent.removeChild(dom.playerQualityMenu);
        document.body.appendChild(dom.playerQualityMenu);
    }

    function initializePlaylistEventHandlers() {
        if (!dom.playlistItems) {
            return;
        }

        const activatePlaylistItem = (index) => {
            if (typeof index !== "number" || Number.isNaN(index)) {
                return;
            }
            playPlaylistSong(index);
        };

        const handlePlaylistAction = (event, actionButton) => {
            const index = Number(actionButton.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            const action = actionButton.dataset.playlistAction;
            if (action === "remove") {
                event.preventDefault();
                event.stopPropagation();
                removeFromPlaylist(index);
            } else if (action === "favorite") {
                event.preventDefault();
                event.stopPropagation();
                const song = state.playlistSongs[index];
                if (song) {
                    toggleFavorite(song);
                }
            } else if (action === "download") {
                event.preventDefault();
                event.stopPropagation();
                showQualityMenu(event, index, "playlist");
            }
        };

        const handleClick = (event) => {
            const actionButton = event.target.closest("[data-playlist-action]");
            if (actionButton) {
                handlePlaylistAction(event, actionButton);
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.playlistItems.contains(item)) {
                return;
            }

            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            activatePlaylistItem(index);

            if (event.detail !== 0 && typeof item.blur === "function") {
                item.blur();
            }
        };

        const handleKeydown = (event) => {
            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }
            if (event.target.closest("[data-playlist-action]")) {
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.playlistItems.contains(item)) {
                return;
            }
            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }
            event.preventDefault();
            activatePlaylistItem(index);
        };

        dom.playlistItems.addEventListener("click", handleClick);
        dom.playlistItems.addEventListener("keydown", handleKeydown);
    }

    function initializeFavoritesEventHandlers() {
        if (!dom.favoriteItems) {
            return;
        }

        const activateFavoriteItem = (index) => {
            if (typeof index !== "number" || Number.isNaN(index)) {
                return;
            }
            playFavoriteSong(index);
        };

        const handleFavoriteAction = (event, actionButton) => {
            const index = Number(actionButton.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            const action = actionButton.dataset.favoriteAction;
            if (action === "add") {
                event.preventDefault();
                event.stopPropagation();
                const song = state.favoriteSongs[index];
                if (!song) {
                    return;
                }
                const added = addSongToPlaylist(song);
                if (added) {
                    renderPlaylist();
                    showNotification("已添加到播放列表", "success");
                } else {
                    showNotification("播放列表已包含该歌曲", "warning");
                }
            } else if (action === "download") {
                event.preventDefault();
                event.stopPropagation();
                showQualityMenu(event, index, "favorites");
            } else if (action === "remove") {
                event.preventDefault();
                event.stopPropagation();
                const removed = removeFavoriteAtIndex(index);
                if (removed) {
                    showNotification("已从收藏列表移除", "success");
                }
            }
        };

        const handleClick = (event) => {
            const actionButton = event.target.closest("[data-favorite-action]");
            if (actionButton) {
                handleFavoriteAction(event, actionButton);
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.favoriteItems.contains(item)) {
                return;
            }

            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            event.preventDefault();
            activateFavoriteItem(index);
        };

        const handleKeydown = (event) => {
            const actionButton = event.target.closest("[data-favorite-action]");
            if (actionButton) {
                if (event.key === "Enter" || event.key === " ") {
                    handleFavoriteAction(event, actionButton);
                }
                return;
            }
            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.favoriteItems.contains(item)) {
                return;
            }
            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }
            event.preventDefault();
            activateFavoriteItem(index);
        };

        dom.favoriteItems.addEventListener("click", handleClick);
        dom.favoriteItems.addEventListener("keydown", handleKeydown);
    }

    function applyTheme(isDark) {
        if (!state.themeDefaultsCaptured) {
            captureThemeDefaults();
        }
        document.body.classList.toggle("dark-mode", isDark);
        dom.themeToggleButton.classList.toggle("is-dark", isDark);
        const label = isDark ? "切换为浅色模式" : "切换为深色模式";
        dom.themeToggleButton.setAttribute("aria-label", label);
        dom.themeToggleButton.setAttribute("title", label);
        applyDynamicGradient();
    }

    captureThemeDefaults();
    const savedTheme = safeGetLocalStorage("theme");
    // 默认使用浅色主题，不再跟随系统偏好
    const initialIsDark = savedTheme ? savedTheme === "dark" : false;
    applyTheme(initialIsDark);

    dom.themeToggleButton.addEventListener("click", () => {
        const isDark = !document.body.classList.contains("dark-mode");
        applyTheme(isDark);
        safeSetLocalStorage("theme", isDark ? "dark" : "light");
    });

    // 为移动端标题添加主题切换功能
    if (dom.mobileToolbarTitle) {
        dom.mobileToolbarTitle.addEventListener("click", () => {
            const isDark = document.body.classList.contains("dark-mode");
            applyTheme(!isDark);
            safeSetLocalStorage("theme", !isDark ? "dark" : "light");
        });
    }

    dom.audioPlayer.volume = state.volume;
    dom.volumeSlider.value = state.volume;
    updateVolumeSliderBackground(state.volume);
    updateVolumeIcon(state.volume);

    buildSourceMenu();
    updateSourceLabel();
    buildQualityMenu();
    ensureQualityMenuPortal();
    initializePlaylistEventHandlers();
    initializeFavoritesEventHandlers();
    updateQualityLabel();
    updatePlayPauseButton();
    const initialTime = state.currentList === "favorite"
        ? state.favoritePlaybackTime
        : state.currentPlaybackTime;
    dom.progressBar.value = initialTime;
    dom.currentTimeDisplay.textContent = formatTime(initialTime);
    updateProgressBarBackground(initialTime, Number(dom.progressBar.max));
    renderFavorites();
    switchLibraryTab(state.currentList === "favorite" ? "favorites" : "playlist");
    updatePlayModeUI();

    dom.playPauseBtn.addEventListener("click", togglePlayPause);
    dom.audioPlayer.addEventListener("timeupdate", handleTimeUpdate);
    dom.audioPlayer.addEventListener("loadedmetadata", handleLoadedMetadata);
    dom.audioPlayer.addEventListener("play", updatePlayPauseButton);
    // 首帧真正解码出声才算加载完成，这时才把转圈换成暂停键
    dom.audioPlayer.addEventListener("playing", () => {
        endPlayIntent();
    });
    // 注意：这里不能顺手 endPlayIntent()。playSong 取链前会先 pause 一次，
    // 那个 pause 事件是异步派发的，会把刚点亮的「加载中」立刻抹掉。
    dom.audioPlayer.addEventListener("pause", updatePlayPauseButton);
    dom.audioPlayer.addEventListener("volumechange", onAudioVolumeChange);
    dom.audioPlayer.addEventListener("error", handleAudioError);

    dom.progressBar.addEventListener("input", handleProgressInput);
    dom.progressBar.addEventListener("change", handleProgressChange);
    dom.progressBar.addEventListener("pointerup", handleProgressChange);

    dom.volumeSlider.addEventListener("input", handleVolumeChange);

    if (dom.sourceSelectButton && dom.sourceMenu) {
        dom.sourceSelectButton.addEventListener("click", toggleSourceMenu);
        dom.sourceMenu.addEventListener("click", handleSourceSelection);
    }
    dom.qualityToggle.addEventListener("click", togglePlayerQualityMenu);
    if (dom.mobileQualityToggle) {
        dom.mobileQualityToggle.addEventListener("click", togglePlayerQualityMenu);
    }
    setQualityAnchorState(dom.qualityToggle, false);
    if (dom.mobileQualityToggle) {
        setQualityAnchorState(dom.mobileQualityToggle, false);
    }
    dom.playerQualityMenu.addEventListener("click", handlePlayerQualitySelection);

    if (isMobileView && dom.albumCover) {
        dom.albumCover.addEventListener("click", () => {
            toggleMobileInlineLyrics();
        });
    }

    if (isMobileView && dom.mobileInlineLyrics) {
        dom.mobileInlineLyrics.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!state.isMobileInlineLyricsOpen) {
                return;
            }
            closeMobileInlineLyrics();
        });
    }

    if (dom.importPlaylistBtn && dom.importPlaylistInput) {
        dom.importPlaylistBtn.addEventListener("click", () => {
            dom.importPlaylistInput.value = "";
            dom.importPlaylistInput.click();
        });
        dom.importPlaylistInput.addEventListener("change", handleImportPlaylistChange);
    }

    if (dom.exportPlaylistBtn) {
        dom.exportPlaylistBtn.addEventListener("click", exportPlaylist);
    }

    if (dom.mobileImportPlaylistBtn && dom.importPlaylistInput) {
        dom.mobileImportPlaylistBtn.addEventListener("click", () => {
            dom.importPlaylistInput.value = "";
            dom.importPlaylistInput.click();
        });
    }

    if (dom.mobileExportPlaylistBtn) {
        dom.mobileExportPlaylistBtn.addEventListener("click", exportPlaylist);
    }

    if (dom.addAllFavoritesBtn) {
        dom.addAllFavoritesBtn.addEventListener("click", addAllFavoritesToPlaylist);
    }

    if (dom.importFavoritesBtn && dom.importFavoritesInput) {
        dom.importFavoritesBtn.addEventListener("click", () => {
            dom.importFavoritesInput.value = "";
            dom.importFavoritesInput.click();
        });
        dom.importFavoritesInput.addEventListener("change", handleImportFavoritesChange);
    }

    if (dom.exportFavoritesBtn) {
        dom.exportFavoritesBtn.addEventListener("click", exportFavorites);
    }

    if (dom.clearFavoritesBtn) {
        dom.clearFavoritesBtn.addEventListener("click", clearFavorites);
    }

    if (dom.mobileAddAllFavoritesBtn) {
        dom.mobileAddAllFavoritesBtn.addEventListener("click", addAllFavoritesToPlaylist);
    }

    if (dom.mobileImportFavoritesBtn && dom.importFavoritesInput) {
        dom.mobileImportFavoritesBtn.addEventListener("click", () => {
            dom.importFavoritesInput.value = "";
            dom.importFavoritesInput.click();
        });
    }

    if (dom.mobileExportFavoritesBtn) {
        dom.mobileExportFavoritesBtn.addEventListener("click", exportFavorites);
    }

    if (dom.mobileClearFavoritesBtn) {
        dom.mobileClearFavoritesBtn.addEventListener("click", clearFavorites);
    }

    if (dom.currentFavoriteToggle) {
        dom.currentFavoriteToggle.addEventListener("click", () => {
            if (!state.currentSong) {
                return;
            }
            toggleFavorite(state.currentSong);
        });
    }

    if (Array.isArray(dom.libraryTabs) && dom.libraryTabs.length > 0) {
        dom.libraryTabs.forEach((tab) => {
            if (!(tab instanceof HTMLElement)) {
                return;
            }
            tab.addEventListener("click", () => {
                const target = tab.dataset.target === "favorites" ? "favorites" : "playlist";
                switchLibraryTab(target);
            });
        });
    }

    if (dom.importSelectedBtn) {
        dom.importSelectedBtn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (dom.importSelectedBtn.disabled) {
                return;
            }
            const isOpen = dom.importSelectedMenu && !dom.importSelectedMenu.hasAttribute("hidden");
            if (isOpen) {
                closeImportSelectedMenu();
            } else {
                openImportSelectedMenu();
            }
        });
    }

    if (dom.importToPlaylist) {
        dom.importToPlaylist.addEventListener("click", (event) => {
            event.preventDefault();
            closeImportSelectedMenu();
            importSelectedSearchResults("playlist");
        });
    }

    if (dom.importToFavorites) {
        dom.importToFavorites.addEventListener("click", (event) => {
            event.preventDefault();
            closeImportSelectedMenu();
            importSelectedSearchResults("favorites");
        });
    }

    if (dom.showPlaylistBtn) {
        dom.showPlaylistBtn.addEventListener("click", () => {
            if (isMobileView) {
                openMobilePanel("playlist");
            } else {
                switchMobileView("playlist");
            }
        });
    }
    if (dom.showLyricsBtn) {
        dom.showLyricsBtn.addEventListener("click", () => {
            if (isMobileView) {
                openMobilePanel("lyrics");
            } else {
                switchMobileView("lyrics");
            }
        });
    }

    // 播放模式按钮事件
    updatePlayModeUI();
    if (dom.playModeBtn) {
        dom.playModeBtn.addEventListener("click", togglePlayMode);
    }
    if (dom.shuffleToggleBtn) {
        dom.shuffleToggleBtn.addEventListener("click", toggleShuffleMode);
    }

    // 搜索相关事件 - 修复搜索下拉框显示问题
    dom.searchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (dom.searchBtn.disabled) {
            debugLog("搜索按钮已禁用，忽略点击");
            return;
        }
        
        debugLog("搜索按钮被点击");
        
        try {
            performSearch();
        } catch (error) {
            console.error("搜索按钮点击处理失败:", error);
            showNotification("搜索按钮点击处理失败", "error");
            dom.searchBtn.disabled = false;
            dom.searchBtn.innerHTML = '<i class="fas fa-search"></i><span>搜索</span>';
        }
    });

    dom.searchInput.addEventListener("focus", () => {
        debugLog("搜索输入框获得焦点，尝试恢复上次搜索结果");
        handleSearchInputFocus();
    });

    dom.searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            debugLog("搜索输入框回车键被按下");
            performSearch();
        }
    });

    updateImportSelectedButton();

    // 修复：点击搜索区域外部时隐藏搜索结果
    document.addEventListener("click", (e) => {
        const searchArea = document.querySelector(".search-area");
        if (searchArea && !searchArea.contains(e.target) && state.isSearchMode) {
            debugLog("点击搜索区域外部，隐藏搜索结果");
            hideSearchResults();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && state.sourceMenuOpen) {
            closeSourceMenu();
        }
        if (isMobileView && e.key === "Escape") {
            closeAllMobileOverlays();
        }
    });

    // 搜索结果相关事件处理 - 修复加载更多按钮点击问题
    document.addEventListener("click", (e) => {
        const qualityMenus = document.querySelectorAll(".quality-menu");
        qualityMenus.forEach(menu => {
            if (!menu.contains(e.target) &&
                !e.target.closest(".playlist-item-download")) {
                menu.classList.remove("show");
                const parentItem = menu.closest(".search-result-item");
                if (parentItem) parentItem.classList.remove("menu-active");
            }
        });

        if (state.qualityMenuOpen &&
            dom.playerQualityMenu &&
            !dom.playerQualityMenu.contains(e.target)) {
            const anchor = isElementNode(qualityMenuAnchor) ? qualityMenuAnchor : resolveQualityAnchor();
            if (anchor && anchor.contains(e.target)) {
                return;
            }
            closePlayerQualityMenu();
        }

        if (state.sourceMenuOpen &&
            dom.sourceMenu &&
            dom.sourceSelectButton &&
            !dom.sourceMenu.contains(e.target) &&
            !dom.sourceSelectButton.contains(e.target)) {
            closeSourceMenu();
        }
    });

    // 修复：使用更强健的事件委托处理加载更多按钮点击
    dom.searchResults.addEventListener("click", (e) => {
        debugLog(`点击事件触发: ${e.target.tagName} ${e.target.className} ${e.target.id}`);

        // 检查多种可能的目标元素
        const loadMoreBtn = e.target.closest(".load-more-btn") || 
                           e.target.closest("#loadMoreBtn") ||
                           (e.target.id === "loadMoreBtn" ? e.target : null) ||
                           (e.target.classList.contains("load-more-btn") ? e.target : null);

        if (loadMoreBtn) {
            debugLog("检测到加载更多按钮点击");
            e.preventDefault();
            e.stopPropagation();
            loadMoreResults();
        }
    });

    // 额外的直接事件监听器作为备用
    document.addEventListener("click", (e) => {
        if (e.target.id === "loadMoreBtn" || e.target.closest("#loadMoreBtn")) {
            debugLog("备用事件监听器触发");
            e.preventDefault();
            e.stopPropagation();
            loadMoreResults();
        }
    });

    // 新增：歌词滚动监听
    const attachLyricScrollHandler = (scrollElement, getCurrentElement) => {
        if (!scrollElement) {
            return;
        }
        scrollElement.addEventListener("scroll", () => {
            state.userScrolledLyrics = true;
            clearTimeout(state.lyricsScrollTimeout);
            state.lyricsScrollTimeout = setTimeout(() => {
                state.userScrolledLyrics = false;
                const currentLyricElement = typeof getCurrentElement === "function"
                    ? getCurrentElement()
                    : dom.lyricsContent?.querySelector(".current");
                if (currentLyricElement) {
                    scrollToCurrentLyric(currentLyricElement, scrollElement);
                }
            }, 3000);
        }, { passive: true });
    };

    attachLyricScrollHandler(dom.lyricsScroll, () => dom.lyricsContent?.querySelector(".current"));
    attachLyricScrollHandler(dom.mobileInlineLyricsScroll, () => dom.mobileInlineLyricsContent?.querySelector(".current"));

    updatePlaylistActionStates();

    if (state.playlistSongs.length > 0) {
        let restoredIndex = state.currentTrackIndex;
        if (restoredIndex < 0 || restoredIndex >= state.playlistSongs.length) {
            restoredIndex = 0;
        }

        state.currentTrackIndex = restoredIndex;
        state.currentPlaylist = "playlist";
        renderPlaylist();

        const restoredSong = state.playlistSongs[restoredIndex];
        if (restoredSong) {
            state.currentSong = restoredSong;
            updatePlaylistHighlight();
            updateCurrentSongInfo(restoredSong, { updateBackground: true }).catch(error => {
                console.error("恢复歌曲信息失败:", error);
            });
        }

        savePlayerState();
    } else {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
        updateMobileClearPlaylistVisibility();
    }

    if (state.currentSong) {
        restoreCurrentSongState();
    }

    if (isMobileView) {
        initializeMobileUI();
        updateMobileClearPlaylistVisibility();
    }
    
    // ==========================================
    // 在函数末尾添加以下代码：
    // ==========================================
    
    // 设置解锁自动恢复
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            // 刚从锁屏/后台回来
            setTimeout(() => {
                const player = dom.audioPlayer;
                if (!player || !player.src) return;

                console.log('🔄 解锁后音频状态检查');

                // 注意：这里不再无条件执行 pause()→currentTime+0.001→play() 的"硬件重同步"。
                // 那段逻辑即使声音完全正常也会执行一次，导致每次切标签页/最小化再展开
                // 都出现 pause→seeking→waiting 的短暂停顿（听感上"顿一下"）。
                // 现在统一走健康检查：进度还在走就什么都不做，只有真的卡住才修复。
                verifyPlaybackAfterResume('页面重新可见');
            }, 500);
            
            // 闪电侠模式：解锁后瞬间完成所有延迟的UI更新
            if (state.needUpdateOnUnlock && state.currentSong) {
                console.log('🦸 闪电侠模式：解锁后瞬间更新UI');
                // 使用 requestAnimationFrame 确保渲染帧就绪
                requestAnimationFrame(() => {
                    if (state.currentSong) {
                        // 补全之前跳过的 UI 更新
                        updateCurrentSongInfo(state.currentSong, {
                            loadArtwork: true,
                            updateBackground: true
                        });
                        
                        // 补全歌词滚动位置
                        loadLyrics(state.currentSong);
                        
                        // 重置标记
                        state.needUpdateOnUnlock = false;
                    }
                });
            }
        }
    });
    
    // 1. 设置解锁恢复机制
    setupUnlockRecovery();
    
    // 2. 环境检测日志
    console.log('🎵 播放器环境检测:', {
        isIOSPWA: isIOSPWA(),
        userAgent: navigator.userAgent.substring(0, 80),
        displayMode: window.matchMedia('(display-mode: standalone)').matches ? 'standalone' : 'browser',
        navigatorStandalone: window.navigator.standalone
    });
    
    // 3. 调试工具
    window.solaraPlayer = {
        // 环境检测
        env: () => ({
            mode: isIOSPWA() ? '📱 PWA独立模式' : '🌐 浏览器模式',
            stealth: shouldUseStealthMode() ? '🔒 隐身模式' : '🌐 正常模式',
            visibility: document.visibilityState
        }),
        
        // 状态查看
        status: () => ({
            currentSong: state.currentSong ? state.currentSong.name : '无',
            pendingUpdate: state.pendingStealthUpdate ? '有' : '无',
            audio: {
                src: dom.audioPlayer.src ? '已设置' : '未设置',
                playing: !dom.audioPlayer.paused,
                time: dom.audioPlayer.currentTime.toFixed(1),
                volume: dom.audioPlayer.volume,
                muted: dom.audioPlayer.muted
            }
        }),
        
        // 强制恢复
        forceRecovery: () => performUnlockRecovery(),
        
        // 测试隐身模式
        testStealth: () => {
            if (state.currentSong) {
                console.log('测试隐身模式...');
                state.pendingStealthUpdate = {
                    song: state.currentSong,
                    timestamp: Date.now(),
                    shouldLoadArtwork: true,
                    shouldUpdateBackground: true,
                    shouldLoadLyrics: true
                };
                performUnlockRecovery();
            }
        }
    };
    
    console.log('✅ iOS PWA 锁屏修复方案已加载');
}

// ================================================
// 隐身模式专用：更新锁屏媒体信息
// ================================================
async function updateMediaMetadataForStealthMode(song) {
    if (!('mediaSession' in navigator)) return;
    
    try {
        // 直接获取封面列表，getArtworkListForLockScreen会处理默认值
        const artworkList = await getArtworkListForLockScreen(song);
        
        // 更新锁屏媒体信息
        navigator.mediaSession.metadata = new MediaMetadata({
            title: song.name || '未知歌曲',
            artist: Array.isArray(song.artist) ?
                   song.artist.join(', ') : (song.artist || '未知艺术家'),
            album: song.album || '',
            artwork: artworkList
        });
        
        console.log('📱 锁屏媒体信息已更新', { artworkUrl: artworkList[0].src });
        
    } catch (error) {
        console.warn('更新锁屏信息失败:', error);
    }
}

// ================================================
// 解锁恢复机制
// ================================================
function setupUnlockRecovery() {
    console.log('🔓 初始化解锁恢复机制');
    
    let isRecovering = false;
    let lastUnlockTime = 0;
    
    document.addEventListener('visibilitychange', () => {
        console.log('👀 页面可见性变化:', document.visibilityState);
        
        if (document.visibilityState === 'visible') {
            // 刚从锁屏解锁
            const now = Date.now();
            
            // 防抖：防止短时间内多次触发
            if (now - lastUnlockTime < 1000 || isRecovering) {
                return;
            }
            
            lastUnlockTime = now;
            isRecovering = true;
            
            console.log('🔓 检测到解锁，开始恢复流程...');
            
            // 延迟执行，确保页面完全恢复
            setTimeout(() => {
                try {
                    performUnlockRecovery();
                } catch (error) {
                    console.error('🔓 恢复过程中出错:', error);
                } finally {
                    isRecovering = false;
                }
            }, 300);
        }
    });
}

// 执行解锁恢复
function performUnlockRecovery() {
    console.log('🔓 执行解锁恢复流程');
    
    // 使用 requestAnimationFrame 确保渲染帧就绪
    requestAnimationFrame(() => {
        try {
            // === 恢复1：延迟的UI更新 ===
            if (state.pendingStealthUpdate) {
                console.log('🔓 恢复延迟的UI更新');
                
                const { song, timestamp, shouldLoadArtwork, shouldUpdateBackground, shouldLoadLyrics } = 
                    state.pendingStealthUpdate;
                
                // 检查是否过期（超过60秒的更新丢弃）
                if (Date.now() - timestamp < 60000) {
                    // 补全之前跳过的 UI 更新
                    updateCurrentSongInfo(song, {
                        loadArtwork: shouldLoadArtwork,
                        updateBackground: shouldUpdateBackground
                    });
                    
                    // 补全歌词
                    if (shouldLoadLyrics) {
                        loadLyrics(song);
                    }
                    
                    console.log('✅ UI恢复完成');
                } else {
                    console.log('⏰ 延迟更新已过期，跳过');
                }
                
                // 清理标记
                state.pendingStealthUpdate = null;
                state.needUpdateOnUnlock = false;
            }
            
            // === 恢复2：音频状态检查和修复 ===
            const player = dom.audioPlayer;
            if (player && player.src) {
                console.log('🔓 检查音频状态:', {
                    paused: player.paused,
                    currentTime: player.currentTime,
                    volume: player.volume,
                    muted: player.muted
                });
                
                // 如果音频应该在播放但可能有问题
                if (!player.paused) {
                    // 先判断音频是不是真的卡住了：进度还在走就什么都不做。
                    // （这里原来是无条件 fixAudioOutputIfNeeded()，正是"切标签页回来顿一下"的元凶）
                    verifyPlaybackAfterResume('解锁恢复');

                    // 强制更新一次进度条
                    const currentTime = player.currentTime || 0;
                    const duration = player.duration || Number(dom.progressBar.max) || 0;
                    
                    dom.progressBar.value = currentTime;
                    dom.currentTimeDisplay.textContent = formatTime(currentTime);
                    updateProgressBarBackground(currentTime, duration);
                }
            }
            
            // === 恢复3：UI元素刷新 ===
            // 刷新播放按钮
            updatePlayPauseButton();
            
            // 刷新收藏图标
            updateFavoriteIcons();
            
            // 刷新播放列表高亮
            if (state.currentPlaylist === "playlist") {
                updatePlaylistHighlight();
            }
            
            // 刷新收藏列表高亮
            if (state.currentList === "favorite") {
                updateFavoriteHighlight();
            }
            
            console.log('🔓 解锁恢复流程完成');
            
        } catch (error) {
            console.error('🔓 恢复过程中出错:', error);
        }
    });
}

// ================================================
// 页面重新可见（切标签页/最小化回来）时的音频健康检查
// ================================================
// 背景：原来只要页面重新可见就无条件执行 pause()→currentTime+0.001→play() 的
// "硬件重同步"，即使声音完全正常也会跑一遍，实测会触发
// pause → seeking → waiting → playing，听感上就是"顿一下"。
// 现在分两种情况处理：
//   1) 被系统掐断（已在暂停）：只重新 play()，不动 currentTime，不产生停顿；
//   2) 还在播：观察约 700ms，靠 timeupdate 心跳判断进度有没有前进，
//      前进就直接返回；确实停滞且数据已备齐（readyState>=3）才做硬重同步。
const AUDIO_HEARTBEAT_FRESH_MS = 900; // 心跳在这么久内出现过 = 音频在正常前进
let lastAudioProgressAt = 0;
let audioHeartbeatBound = false;
let resumeHealthTimer = null;

// 绑一次播放心跳（timeupdate 约每 250ms 一次）
function ensureAudioHeartbeat() {
    if (audioHeartbeatBound || !dom.audioPlayer) return;
    audioHeartbeatBound = true;
    const mark = () => { lastAudioProgressAt = Date.now(); };
    dom.audioPlayer.addEventListener('timeupdate', mark);
    dom.audioPlayer.addEventListener('playing', mark);
    lastAudioProgressAt = Date.now(); // 刚绑定先当作健康，避免第一次回来就误判
}

function verifyPlaybackAfterResume(reason = '') {
    const player = dom.audioPlayer;
    if (!player || !player.src || player.ended) return;

    ensureAudioHeartbeat();

    if (resumeHealthTimer) {
        clearTimeout(resumeHealthTimer);
        resumeHealthTimer = null;
    }

    // 情况 1：后台被系统暂停了 —— 只恢复播放，不做任何 seek
    if (player.paused) {
        if (state.isPlaying) {
            console.log(`🔓 [${reason}] 播放被中断，仅恢复播放（不做重同步）`);
            player.play().catch(e => console.warn('🔓 恢复播放失败:', e));
        }
        return;
    }

    // 情况 2：还在播 —— 用 timeupdate 心跳判断进度是不是真的在前进
    const beforeSrc = player.currentSrc || player.src;
    resumeHealthTimer = setTimeout(() => {
        resumeHealthTimer = null;
        const p = dom.audioPlayer;
        if (!p || !p.src || p.paused || p.ended) return;
        // 已经换歌/换源（新一首的进度可能比旧的小）→ 交给新的播放流程，不在这里动手
        if ((p.currentSrc || p.src) !== beforeSrc) return;
        // 观察期内有新的 timeupdate → 进度在走，健康
        if (Date.now() - lastAudioProgressAt < AUDIO_HEARTBEAT_FRESH_MS) return;
        // 还在缓冲（数据没备齐）时不要做破坏性重同步，否则会把正在缓冲的流重新拉一遍
        if (p.readyState < 3) {
            console.log('🔓 音频仍在缓冲，跳过硬重同步');
            return;
        }
        console.warn('🔓 音频进度停滞，执行硬重同步');
        fixAudioOutputIfNeeded();
    }, 700);
}

// 修复音频输出（仅在健康检查判定进度停滞时调用）
function fixAudioOutputIfNeeded() {
    const player = dom.audioPlayer;
    if (!player || !player.src || player.paused) return;
    
    console.log('🔓 尝试修复音频输出');
    
    try {
        const currentTime = player.currentTime;
        const currentVolume = player.volume;
        
        // 方法：暂停 -> 微调时间 -> 重新播放
        player.pause();
        
        setTimeout(() => {
            // 微调时间，强制硬件重同步
            player.currentTime = Math.max(0, currentTime + 0.001);
            player.volume = currentVolume;
            
            player.play().then(() => {
                console.log('✅ 音频输出修复成功');
            }).catch(e => {
                console.warn('音频输出修复失败:', e);
            });
        }, 50);
        
    } catch (error) {
        console.error('音频修复异常:', error);
    }
}

// 修复：更新当前歌曲信息和封面
function updateCurrentSongInfo(song, options = {}) {
    const { loadArtwork = true, updateBackground = true } = options;
    
    debugLog(`updateCurrentSongInfo 被调用: ${song.name} - ${song.source}, loadArtwork=${loadArtwork}, updateBackground=${updateBackground}`);
    
    // 如果是隐身模式，跳过UI更新
    if (shouldUseStealthMode() && !state.forceUIUpdate) {
        console.log('🔒 隐身模式：跳过UI更新');
        return Promise.resolve();
    }
    
    // 只有在 updateBackground 为 true 时才更新当前歌曲状态
    if (updateBackground) {
        state.currentSong = song;
        dom.currentSongTitle.textContent = song.name;
        updateMobileToolbarTitle();
        updateFavoriteIcons();

        // 修复艺人名称显示问题 - 使用正确的字段名
        const artistText = Array.isArray(song.artist) ? song.artist.join(', ') : (song.artist || '未知艺术家');
        dom.currentSongArtist.textContent = artistText;
    }

    cancelDeferredPaletteUpdate();

    if (!loadArtwork) {
        if (updateBackground) {
            dom.albumCover.classList.add("loading");
            dom.albumCover.innerHTML = PLACEHOLDER_HTML;
            state.currentArtworkUrl = null;
        }
        return Promise.resolve();
    }

    // 加载封面
    if (song.pic_id || song.id) {
        cancelDeferredPaletteUpdate();
        dom.albumCover.classList.add("loading");
        let picUrl = API.getPicUrl(song);
        debugLog(`加载封面: pic_id=${song.pic_id}, source=${song.source}, URL=${picUrl}`);
        
        const loadTimeout = 3000;
        
        // 优化图片加载，添加超时处理和重试机制
        const loadImageWithTimeout = (url, timeout) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                let timeoutId;
                
                // 移除crossOrigin属性，避免跨域问题
                
                img.onload = () => {
                    clearTimeout(timeoutId);
                    resolve(img);
                };
                
                img.onerror = () => {
                    clearTimeout(timeoutId);
                    // 直接拒绝，不尝试no-cors模式，因为我们不需要访问图片数据
                    reject(new Error('Image load failed'));
                };
                
                // 设置超时
                timeoutId = setTimeout(() => {
                    img.src = ''; // 取消图片加载
                    reject(new Error(`Image load timed out after ${timeout}ms`));
                }, timeout);
                
                img.src = url;
            });
        };
        
        // 尝试加载图片，带重试机制
        const loadImage = async () => {
            const maxRetries = 1;
            let retryCount = 0;
            
            while (retryCount < maxRetries) {
                try {
                    // 先请求API URL获取JSON对象，提取真正的图片URL
                    debugLog(`请求封面API: ${picUrl}`);
                    // 直链直接用；GD 的 types=pic JSON 接口才需要再取一次 .url。
                    // （以前一律先 fetchJson，遇到 /proxy 直链会把整张图当文本下载一遍再报 JSON 解析失败）
                    const actualImageUrl = await resolvePicUrlToImageUrl(picUrl);

                    if (!actualImageUrl) {
                        throw new Error('Invalid pic API response');
                    }

                    debugLog(`获取到真正的封面URL: ${actualImageUrl}`);
                    
                    const preferredImageUrl = preferHttpsUrl(actualImageUrl);
                    const absoluteImageUrl = toAbsoluteUrl(preferredImageUrl);
                    
                    if (state.currentSong === song) {
                        state.currentArtworkUrl = absoluteImageUrl;
                        if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
                            window.__SOLARA_UPDATE_MEDIA_METADATA();
                        }
                    }
                    
                    await loadImageWithTimeout(preferredImageUrl, loadTimeout);
                    
                    if (state.currentSong === song && updateBackground) {
                        setAlbumCoverImage(preferredImageUrl);
                        // 优化：总是立即应用调色板，加快视觉效果
                        scheduleDeferredPaletteUpdate(preferredImageUrl, { immediate: true });
                    }
                    return;
                } catch (error) {
                    retryCount++;
                    debugLog(`封面加载失败，重试 ${retryCount}/${maxRetries}: ${error.message}`);

                    // 最后一次尝试失败
                    if (retryCount >= maxRetries) {
                        // 尝试将 picUrl 作为直链图片加载（妖狐API返回的封面直链）
                        try {
                            debugLog(`尝试直链加载封面: ${picUrl}`);
                            await loadImageWithTimeout(picUrl, loadTimeout);
                            if (state.currentSong === song && updateBackground) {
                                const httpsUrl = preferHttpsUrl(picUrl);
                                setAlbumCoverImage(httpsUrl);
                                scheduleDeferredPaletteUpdate(httpsUrl, { immediate: true });
                            }
                            return;
                        } catch (directErr) {
                            debugLog(`直链封面加载失败: ${directErr.message}`);
                        }

                        // 酷我/酷狗：先搜索网易云获取歌曲ID，再拿ID获取封面
                        if (song.source === "kuwo" || song.source === "kugou") {
                            try {
                                const searchUrl = `${API.baseUrl}?types=search&source=netease&name=${encodeURIComponent(song.name)}&count=1`;
                                debugLog(`[封面] 搜索网易云获取歌曲信息: ${searchUrl}`);
                                const searchData = await API.fetchJson(searchUrl);
                                const neteasePicId = Array.isArray(searchData) && searchData.length > 0 && searchData[0].pic_id;
                                if (neteasePicId) {
                                    const picUrl = `${API.baseUrl}?types=pic&id=${neteasePicId}&source=netease&size=500`;
                                    debugLog(`[封面] 通过网易云 pic_id=${neteasePicId} 获取封面: ${picUrl}`);
                                    const picData = await API.fetchJson(picUrl);
                                    if (picData && picData.url) {
                                        const neteaseImageUrl = preferHttpsUrl(picData.url);
                                        await loadImageWithTimeout(neteaseImageUrl, loadTimeout);
                                        if (state.currentSong === song && updateBackground) {
                                            setAlbumCoverImage(neteaseImageUrl);
                                            scheduleDeferredPaletteUpdate(neteaseImageUrl, { immediate: true });
                                        }
                                        return;
                                    }
                                } else {
                                    debugLog(`[封面] 网易云未找到歌曲: ${song.name}`);
                                }
                            } catch (neteaseErr) {
                                debugLog(`[封面] 网易云搜索/获取封面失败: ${neteaseErr.message}`);
                            }
                        }

                        // 尝试从本地缓存加载（离线兜底）
                        try {
                            const songId = song.id || song.url_id || song.lyric_id;
                            if (songId) {
                                const isCached = await AudioCache.isResourceCached(songId, 'cover');
                                if (isCached) {
                                    const cachedCoverUrl = AudioCache.getResourceUrl(songId, 'cover');
                                    debugLog(`[缓存] 从本地缓存加载封面: ${cachedCoverUrl}`);
                                    await loadImageWithTimeout(cachedCoverUrl, loadTimeout);
                                    if (state.currentSong === song && updateBackground) {
                                        setAlbumCoverImage(cachedCoverUrl);
                                        scheduleDeferredPaletteUpdate(cachedCoverUrl, { immediate: true });
                                    }
                                    return;
                                }
                            }
                        } catch (cacheErr) {
                            debugLog(`缓存封面加载失败: ${cacheErr.message}`);
                        }

                        if (state.currentSong === song && updateBackground) {
                            cancelDeferredPaletteUpdate();
                            showAlbumCoverPlaceholder();
                        }
                    }
                }
            }
        };
        
        loadImage();
    } else {
        cancelDeferredPaletteUpdate();
        if (updateBackground) {
            showAlbumCoverPlaceholder();
        }
    }

    return Promise.resolve();
}

// 搜索功能 - 修复搜索下拉框显示问题
// 请求令牌：连搜/实时搜索时，只让"最后一次"的结果落地，旧响应晚到也不会盖掉新结果
let searchRequestToken = 0;

async function performSearch(isLiveSearch = false) {
    const query = dom.searchInput.value.trim();
    if (!query) {
        showNotification("请输入搜索关键词", "error");
        return;
    }
    const requestToken = ++searchRequestToken;

    if (state.sourceMenuOpen) {
        closeSourceMenu();
    }

    const source = normalizeSource(state.searchSource);
    state.searchSource = source;
    safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, source);
    updateSourceLabel();
    buildSourceMenu();

    // 重置搜索状态
    if (!isLiveSearch) {
        state.searchPage = 1;
        state.searchKeyword = query;
        state.searchSource = source;
        state.searchResults = [];
        state.hasMoreResults = true;
        state.renderedSearchCount = 0;
        resetSelectedSearchResults();
        const listContainer = dom.searchResultsList || dom.searchResults;
        if (listContainer) {
            listContainer.innerHTML = "";
        }
        debugLog(`开始新搜索: ${query}, 来源: ${source}`);
    } else {
        state.searchKeyword = query;
        state.searchSource = source;
    }

    try {
        // 禁用搜索按钮并显示加载状态
        dom.searchBtn.disabled = true;
        dom.searchBtn.innerHTML = '<span class="loader"></span><span>搜索中...</span>';

        // 立即显示搜索模式
        showSearchResults();
        debugLog("已切换到搜索模式");

        // 执行搜索
        let results = [];

        try {
            results = await API.search(query, source, 50, state.searchPage);
        } catch (error) {
            debugLog(`搜索整体失败: ${error.message}`);
        }

        // 期间用户又搜了别的词：这次的响应作废，别把界面刷回旧结果
        if (requestToken !== searchRequestToken) {
            debugLog("搜索请求已被更新的请求取代，丢弃本次结果");
            return;
        }

        if (state.searchPage === 1) {
            state.searchResults = results;
        } else {
            state.searchResults = [...state.searchResults, ...results];
        }

        // 酷我等平台单次返回较少（约5首），降低加载更多阈值
        state.hasMoreResults = results.length >= 5;

        // 显示搜索结果
        displaySearchResults(results, {
            reset: state.searchPage === 1,
            totalCount: state.searchResults.length,
        });
        persistLastSearchState();
        debugLog(`搜索完成: 总共显示 ${state.searchResults.length} 个结果`);

        // 如果没有结果，显示更友好的提示信息
        if (state.searchResults.length === 0) {
            const platformName = SOURCE_OPTIONS.find(option => option.value === source)?.label || source;
            showNotification(`${platformName} 未找到相关歌曲，请尝试其他平台或关键词`, "info");
        }
        // 注意：已移除可播放性检测，搜索到的歌曲默认均可播放

    } catch (error) {
        console.error("搜索失败:", error);
        showNotification("搜索失败，请稍后重试", "error");
        hideSearchResults();
        debugLog(`搜索失败: ${error.message}`);
    } finally {
        // 恢复搜索按钮状态（只由最新那次请求负责，避免旧请求把"搜索中"提前解开）
        if (requestToken === searchRequestToken) {
            dom.searchBtn.disabled = false;
            dom.searchBtn.innerHTML = '<i class="fas fa-search"></i><span>搜索</span>';
        }
    }
}

// 已移除：可播放性检测相关函数（tryCheckSongPlayable, checkSearchResultsPlayability,
// sortSearchResultsByPlayability, updateSearchResultMuteIcon）
// 原因：检测耗时长不准确，标记不可播的歌曲实际可播放，影响体验

// 加载更多搜索结果
async function loadMoreResults() {
    if (!state.hasMoreResults || !state.searchKeyword) {
        debugLog("没有更多结果或搜索关键词为空");
        return;
    }

    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) {
        debugLog("找不到加载更多按钮");
        return;
    }

    try {
        loadMoreBtn.disabled = true;
        loadMoreBtn.innerHTML = '<span class="loader"></span><span>加载中...</span>';

        state.searchPage++;
        debugLog(`加载第 ${state.searchPage} 页结果`);

        const source = normalizeSource(state.searchSource);
        state.searchSource = source;
        safeSetLocalStorage(SEARCH_SOURCE_STORAGE_KEY, source);
        
        let results;
        results = await API.search(state.searchKeyword, source, 50, state.searchPage);

        if (results.length > 0) {
            // 去重后再追加，防止酷我等不支持分页的API重复返回
            const existingKeys = new Set(state.searchResults.map(s => 
                `${s.source}|${s.name}|${Array.isArray(s.artist) ? s.artist.join(',') : s.artist}`
            ));
            const newResults = results.filter(s => {
                const key = `${s.source}|${s.name}|${Array.isArray(s.artist) ? s.artist.join(',') : s.artist}`;
                return !existingKeys.has(key);
            });
            
            if (newResults.length === 0) {
                state.hasMoreResults = false;
                showNotification("没有更多结果了");
                debugLog("加载更多: 没有新结果（可能API不支持分页）");
                return;
            }
            
            state.searchResults = [...state.searchResults, ...newResults];
            state.hasMoreResults = newResults.length >= 5;
            displaySearchResults(newResults, {
                totalCount: state.searchResults.length,
            });
            persistLastSearchState();
            debugLog(`加载完成: 新增 ${newResults.length} 个结果`);
        } else {
            state.hasMoreResults = false;
            showNotification("没有更多结果了");
            debugLog("没有更多结果");
        }
    } catch (error) {
        console.error("加载更多失败:", error);
        showNotification("加载失败，请稍后重试", "error");
        state.searchPage--; // 回退页码
    } finally {
        // 重新查询按钮（可能已被displaySearchResults移除重建）
        const newLoadMoreBtn = document.getElementById("loadMoreBtn");
        if (newLoadMoreBtn) {
            newLoadMoreBtn.disabled = false;
            newLoadMoreBtn.innerHTML = "<i class=\"fas fa-plus\"></i><span>加载更多</span>";
        }
    }
}

// 获取歌曲来源简称
function getSourceShortName(source) {
    const sourceMap = {
        'netease': '网易',
        'kuwo': '酷我',
        'kugou': '酷狗',
        'xima': '喜马'
    };
    if (!source || typeof source !== 'string') return '';
    return sourceMap[source.toLowerCase()] || '';
}

// 获取来源标签（显示音乐源）
// 注意：换源兜底成功后，列表里要显示"实际在播的那个源"（playedSource），
// 而不是用户最初选的源 —— 否则会出现"标着酷狗、实际放的是酷我"的错位。
function getFullSourceTag(song) {
    const actualSource = song && song.playedSource ? song.playedSource : (song ? song.source : '');
    return getSourceShortName(actualSource) || '';
}

function createSearchResultItem(song, index) {
    const item = document.createElement("div");
    item.className = "search-result-item";
    item.dataset.index = String(index);

    const selectionToggle = document.createElement("button");
    selectionToggle.className = "search-result-select";
    selectionToggle.type = "button";
    selectionToggle.innerHTML = '<i class="fas fa-check"></i>';
    selectionToggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSearchResultSelection(index);
    });

    const info = document.createElement("div");
    info.className = "search-result-info";

    const title = document.createElement("div");
    title.className = "search-result-title";
    const sourceTag = getFullSourceTag(song);
    const songNameWithSource = sourceTag ? `[${sourceTag}] ${song.name}` : (song.name || "未知歌曲");
    title.textContent = songNameWithSource;

    const artist = document.createElement("div");
    artist.className = "search-result-artist";
    const artistName = Array.isArray(song.artist)
        ? song.artist.join(', ')
        : (song.artist || "未知艺术家");
    const albumText = song.album ? ` - ${song.album}` : "";
    artist.textContent = `${artistName}${albumText}`;

    info.appendChild(title);
    info.appendChild(artist);

    const actions = document.createElement("div");
    actions.className = "search-result-actions";

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "action-btn favorite favorite-toggle";
    favoriteButton.type = "button";
    favoriteButton.title = "收藏";
    favoriteButton.dataset.favoriteKey = getSongKey(song) || `search-${index}`;
    favoriteButton.innerHTML = '<i class="far fa-heart"></i>';
    favoriteButton.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleFavorite(song);
    });

    const playButton = document.createElement("button");
    playButton.className = "action-btn play";
    playButton.type = "button";

    // 喜马拉雅专辑：点击展开音轨列表
    if (song.source === "xima" && !song.isXimaTrack && !state.ximaAlbumView) {
        playButton.title = "展开专辑";
        playButton.innerHTML = '<i class="fas fa-list"></i>';
        playButton.addEventListener("click", (event) => {
            event.stopPropagation();
            showXimaAlbumTracks(state.searchResults[index]);
        });
    } else {
        playButton.title = "播放";
        playButton.innerHTML = '<i class="fas fa-play"></i>';
        playButton.addEventListener("click", (event) => {
            event.stopPropagation();
            playSearchResult(index);
        });
    }

    const downloadButton = document.createElement("button");
    downloadButton.className = "action-btn download";
    downloadButton.type = "button";
    downloadButton.title = "下载";
    downloadButton.innerHTML = '<i class="fas fa-download"></i>';
    downloadButton.addEventListener("click", (event) => {
        event.stopPropagation();
        showQualityMenu(event, index, "search");
    });

    const qualityMenu = document.createElement("div");
    qualityMenu.className = "quality-menu";

    const qualityOptions = [
        { label: "标准音质", suffix: " (128k)", quality: "128" },
        { label: "高音质", suffix: " (192k)", quality: "192" },
        { label: "超高音质", suffix: " (320k)", quality: "320" },
        { label: "无损音质", suffix: "", quality: "999" },
    ];

    qualityOptions.forEach(option => {
        const qualityItem = document.createElement("div");
        qualityItem.className = "quality-option";
        qualityItem.textContent = `${option.label}${option.suffix}`;
        qualityItem.addEventListener("click", (event) => {
            downloadWithQuality(event, index, "search", option.quality);
        });
        qualityMenu.appendChild(qualityItem);
    });

    downloadButton.appendChild(qualityMenu);

    actions.appendChild(favoriteButton);
    actions.appendChild(playButton);
    actions.appendChild(downloadButton);

    item.appendChild(selectionToggle);
    item.appendChild(info);
    item.appendChild(actions);

    applySelectionStateToElement(item, state.selectedSearchResults.has(index));

    item.addEventListener("click", (event) => {
        if (event.target.closest(".search-result-actions")) {
            return;
        }
        if (event.target.closest(".search-result-select")) {
            return;
        }
        toggleSearchResultSelection(index);
    });

    return item;
}

function ensureSelectedSearchResultsSet() {
    if (!(state.selectedSearchResults instanceof Set)) {
        state.selectedSearchResults = new Set();
    }
}

function applySelectionStateToElement(item, isSelected) {
    if (!item) {
        return;
    }
    item.classList.toggle("selected", Boolean(isSelected));
    const toggle = item.querySelector(".search-result-select");
    if (toggle) {
        toggle.setAttribute("aria-pressed", isSelected ? "true" : "false");
        toggle.setAttribute("aria-label", isSelected ? "取消选择" : "选择歌曲");
    }
}

function updateSearchResultSelectionUI(index) {
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }
    const numericIndex = Number(index);
    const item = container.querySelector(`.search-result-item[data-index="${numericIndex}"]`);
    ensureSelectedSearchResultsSet();
    applySelectionStateToElement(item, state.selectedSearchResults.has(numericIndex));
}

function updateImportSelectedButton() {
    const button = dom.importSelectedBtn;
    if (!button) {
        return;
    }
    ensureSelectedSearchResultsSet();
    const count = state.selectedSearchResults.size;
    button.disabled = count === 0;
    button.setAttribute("aria-disabled", count === 0 ? "true" : "false");
    if (count === 0) {
        closeImportSelectedMenu();
    }
    const countLabel = dom.importSelectedCount;
    if (countLabel) {
        countLabel.textContent = count > 0 ? `(${count})` : "";
    }
    const label = count > 0 ? `导入已选 (${count})` : "导入已选";
    button.title = label;
    button.setAttribute("aria-label", count > 0 ? `导入已选 ${count} 首歌曲` : "导入已选");
}

function toggleSearchResultSelection(index) {
    const numericIndex = Number(index);
    if (!Number.isInteger(numericIndex) || numericIndex < 0) {
        return;
    }
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.has(numericIndex)) {
        state.selectedSearchResults.delete(numericIndex);
    } else {
        state.selectedSearchResults.add(numericIndex);
    }
    updateSearchResultSelectionUI(numericIndex);
    updateImportSelectedButton();
}

function resetSelectedSearchResults() {
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.size === 0) {
        updateImportSelectedButton();
        return;
    }
    const indices = Array.from(state.selectedSearchResults);
    state.selectedSearchResults.clear();
    indices.forEach(updateSearchResultSelectionUI);
    updateImportSelectedButton();
}

function closeImportSelectedMenu() {
    if (!dom.importSelectedMenu || !dom.importSelectedBtn) {
        return;
    }
    if (!dom.importSelectedMenu.hasAttribute("hidden")) {
        dom.importSelectedMenu.setAttribute("hidden", "");
        dom.importSelectedBtn.setAttribute("aria-expanded", "false");
    }
    if (importSelectedMenuOutsideHandler) {
        document.removeEventListener("click", importSelectedMenuOutsideHandler);
        importSelectedMenuOutsideHandler = null;
    }
}

function openImportSelectedMenu() {
    if (!dom.importSelectedMenu || !dom.importSelectedBtn || dom.importSelectedBtn.disabled) {
        return;
    }
    dom.importSelectedMenu.removeAttribute("hidden");
    dom.importSelectedBtn.setAttribute("aria-expanded", "true");
    if (importSelectedMenuOutsideHandler) {
        document.removeEventListener("click", importSelectedMenuOutsideHandler);
    }
    importSelectedMenuOutsideHandler = (event) => {
        if (!dom.importSelectedMenu || !dom.importSelectedBtn) {
            return;
        }
        if (dom.importSelectedMenu.contains(event.target) || dom.importSelectedBtn.contains(event.target)) {
            return;
        }
        closeImportSelectedMenu();
    };
    window.requestAnimationFrame(() => {
        document.addEventListener("click", importSelectedMenuOutsideHandler);
    });
}

async function importSelectedSearchResults(target = "playlist") {
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.size === 0) {
        return;
    }

    const indices = Array.from(state.selectedSearchResults).filter((value) => Number.isInteger(value) && value >= 0);
    if (indices.length === 0) {
        resetSelectedSearchResults();
        return;
    }

    let songsToAdd = indices
        .map((index) => state.searchResults[index])
        .filter((song) => song && typeof song === "object");

    if (songsToAdd.length === 0) {
        resetSelectedSearchResults();
        showNotification("未找到可导入的歌曲", "warning");
        return;
    }

    // 解析喜马拉雅专辑：展开为免费音轨再导入
    const expandedSongs = [];
    for (const song of songsToAdd) {
        if (song.source === "xima" && !song.isXimaTrack) {
            const parts = (song.url_id || "").split("|||");
            if (parts.length === 2) {
                const keyword = decodeURIComponent(parts[0]);
                const albumIndex = parseInt(parts[1], 10);
                if (!isNaN(albumIndex)) {
                    const tracks = await API_XIMA.getAlbumTracks(keyword, albumIndex);
                    if (tracks.length > 0) {
                        expandedSongs.push(...tracks);
                        continue;
                    }
                }
            }
        }
        expandedSongs.push(song);
    }
    songsToAdd = expandedSongs;

    const processedIndices = [...indices];
    state.selectedSearchResults.clear();
    processedIndices.forEach(updateSearchResultSelectionUI);
    updateImportSelectedButton();

    if (target === "favorites") {
        const favorites = ensureFavoriteSongsArray();
        const existingKeys = new Set(
            favorites
                .map(getSongKey)
                .filter((key) => typeof key === "string" && key !== "")
        );

        let added = 0;
        let duplicates = 0;

        songsToAdd.forEach((song) => {
            const normalized = sanitizeImportedSong(song) || song;
            const key = getSongKey(normalized);
            if (key && existingKeys.has(key)) {
                duplicates++;
                return;
            }
            favorites.push(normalized);
            if (key) {
                existingKeys.add(key);
            }
            added++;
        });

        if (added > 0) {
            saveFavoriteState();
            renderFavorites();
            const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
            showNotification(`成功导入 ${added} 首收藏歌曲${duplicateHint}`, "success");
        } else {
            updateFavoriteActionStates();
            showNotification("选中的歌曲已在收藏列表中", "warning");
        }
        updateFavoriteIcons();
        return;
    }

    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    songsToAdd.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
        const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
        showNotification(`成功导入 ${added} 首歌曲${duplicateHint}`, "success");
    } else {
        updatePlaylistActionStates();
        showNotification("选中的歌曲已在播放列表中", "warning");
    }
    updateFavoriteIcons();
}

function createLoadMoreButton() {
    const button = document.createElement("button");
    button.id = "loadMoreBtn";
    button.className = "load-more-btn";
    button.type = "button";
    button.innerHTML = '<i class="fas fa-plus"></i><span>加载更多</span>';
    button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        loadMoreResults();
    });
    return button;
}

function displaySearchResults(newItems, options = {}) {
    dom.playlist.classList.remove("empty");
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }

    const { reset = false, totalCount = state.searchResults.length } = options;

    if (reset) {
        container.innerHTML = "";
        state.renderedSearchCount = 0;
        resetSelectedSearchResults();
    }

    // 喜马拉雅专辑视图：顶部显示返回按钮
    if (reset && options.isXimaAlbum && state.ximaAlbumView) {
        const backHeader = document.createElement("div");
        backHeader.className = "xima-album-header";

        const backBtn = document.createElement("button");
        backBtn.className = "xima-back-btn";
        backBtn.type = "button";
        backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> 返回专辑列表';
        backBtn.addEventListener("click", (event) => {
            // 必须拦掉冒泡：document 上有个"点击 .search-area 外部就 hideSearchResults()"的监听，
            // 而搜索结果面板不在 .search-area 里 ⇒ 不拦的话恢复出来的专辑列表会被同一次点击立刻隐藏，
            // 用户看到的就是"点返回直接回首页"。
            event.stopPropagation();
            exitXimaAlbumView();
        });
        backHeader.appendChild(backBtn);

        const info = document.createElement("div");
        info.className = "xima-album-info";
        const titleSpan = document.createElement("span");
        titleSpan.className = "xima-album-title";
        titleSpan.textContent = state.ximaAlbumView.album.name || "";
        const artistSpan = document.createElement("span");
        artistSpan.className = "xima-album-artist";
        artistSpan.textContent = state.ximaAlbumView.album.artist || "";
        info.appendChild(titleSpan);
        info.appendChild(artistSpan);
        backHeader.appendChild(info);

        container.appendChild(backHeader);
    }

    const existingLoadMore = container.querySelector("#loadMoreBtn");
    if (existingLoadMore) {
        existingLoadMore.remove();
    }

    const itemsToAppend = Array.isArray(newItems) ? newItems : [];

    if (itemsToAppend.length === 0 && state.renderedSearchCount === 0 && totalCount === 0) {
        container.innerHTML = "<div style=\"text-align: center; color: var(--text-secondary-color); padding: 20px;\">未找到相关歌曲</div>";
        state.renderedSearchCount = 0;
        debugLog("显示搜索结果: 0 个结果, 无可用数据");
        return;
    }

    if (itemsToAppend.length > 0) {
        const fragment = document.createDocumentFragment();
        const startIndex = state.renderedSearchCount;
        itemsToAppend.forEach((song, offset) => {
            fragment.appendChild(createSearchResultItem(song, startIndex + offset));
        });
        container.appendChild(fragment);
        state.renderedSearchCount += itemsToAppend.length;
    }

    if (state.hasMoreResults) {
        container.appendChild(createLoadMoreButton());
    }

    const appendedCount = itemsToAppend.length;
    const totalRendered = state.renderedSearchCount;
    debugLog(`显示搜索结果: 新增 ${appendedCount} 个结果, 总计 ${totalRendered} 个, 加载更多按钮: ${state.hasMoreResults ? "显示" : "隐藏"}`);
    updateFavoriteIcons();
    // 只在首次渲染（reset）预热：用户最可能马上点的就是列表最前面这几首。
    // "加载更多"时不再预热 —— 否则每翻一页就多预热 4 首，累加下来既耗流量又预热了基本不会被点的歌。
    if (reset) {
        primeCoverAndPalette(itemsToAppend);
    }
}

// 显示质量选择菜单
function showQualityMenu(event, index, type) {
    event.stopPropagation();
    console.log('🍽️ showQualityMenu调用:', index, type);

    // 移除现有的质量菜单
    const existingMenu = document.querySelector(".dynamic-quality-menu");
    if (existingMenu) {
        existingMenu.remove();
    }

    // 创建新的质量菜单
    const menu = document.createElement("div");
    menu.className = "dynamic-quality-menu";
    
    // 使用QUALITY_OPTIONS常量构建音质菜单
    const optionsHtml = QUALITY_OPTIONS.map(option => {
        return `
            <div class="quality-option" onclick="downloadWithQuality(event, ${index}, '${type}', '${option.value}')">${option.label}${option.description ? ` ${option.description}` : ''}</div>
        `;
    }).join("");
    
    menu.innerHTML = optionsHtml;

    // 设置菜单位置
    const button = event.target.closest("button");
    const rect = button.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.top = (rect.bottom + 5) + "px";
    menu.style.left = (rect.left - 50) + "px";
    menu.style.zIndex = "10000";

    // 添加到body
    document.body.appendChild(menu);
    console.log('🍽️ 质量菜单已创建，HTML:', menu.innerHTML);

    // 点击其他地方关闭菜单
    setTimeout(() => {
        document.addEventListener("click", function closeMenu(e) {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener("click", closeMenu);
            }
        });
    }, 0);
}

// 根据质量下载 - 支持播放列表模式
async function downloadWithQuality(event, index, type, quality) {
    event.stopPropagation();
    let song;

    if (type === "search") {
        song = state.searchResults[index];
    } else if (type === "online") {
        song = state.onlineSongs[index];
    } else if (type === "playlist") {
        song = state.playlistSongs[index];
    } else if (type === "favorites") {
        song = state.favoriteSongs[index];
    }

    if (!song) return;

    // 关闭菜单并移除 menu-active 类
    document.querySelectorAll(".quality-menu").forEach(menu => {
        menu.classList.remove("show");
        const parentItem = menu.closest(".search-result-item");
        if (parentItem) parentItem.classList.remove("menu-active");
    });

    // 关闭动态质量菜单
    const dynamicMenu = document.querySelector(".dynamic-quality-menu");
    if (dynamicMenu) {
        dynamicMenu.remove();
    }

    try {
        // 正确传递质量参数
        await downloadSong(song, quality);
    } catch (error) {
        console.error("下载失败:", error);
        showNotification("下载失败，请稍后重试", "error");
    }
}

// 修复：播放搜索结果 - 添加到播放列表而不是清空
async function playSearchResult(index) {
    const song = state.searchResults[index];
    if (!song) return;

    try {
        // 立即隐藏搜索结果，显示播放界面
        hideSearchResults();
        dom.searchInput.value = "";
        if (isMobileView) {
            closeMobileSearch();
        }

        // 检查歌曲是否已在播放列表中
        const existingIndex = state.playlistSongs.findIndex(s => s.id === song.id && s.source === song.source);

        if (existingIndex !== -1) {
            // 如果歌曲已存在，直接播放
            state.currentTrackIndex = existingIndex;
            state.currentPlaylist = "playlist";
            state.currentList = "playlist";
        } else {
            // 如果歌曲不存在，添加到播放列表
            state.playlistSongs.push(song);
            state.currentTrackIndex = state.playlistSongs.length - 1;
            state.currentPlaylist = "playlist";
            state.currentList = "playlist";
        }

        // 更新播放列表显示
        renderPlaylist();

        // 播放歌曲
        await playSong(song);
        updatePlayModeUI();

        showNotification(`正在播放: ${song.name}`);

    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

// 喜马拉雅专辑展开：拉取音轨列表替换搜索结果
async function showXimaAlbumTracks(album) {
    const keyword = state.searchKeyword;
    const parts = (album.url_id || "").split("|||");
    if (parts.length !== 2) return;

    const albumIndex = parseInt(parts[1], 10);
    showNotification("正在加载专辑音轨...");

    // 备份当前搜索结果
    state.ximaBackResults = [...state.searchResults];
    state.ximaAlbumView = { keyword, album, albumIndex };

    // 拉取音轨
    const tracks = await API_XIMA.getAlbumTracks(keyword, albumIndex);
    if (tracks.length === 0) {
        showNotification("该专辑暂无免费内容", "info");
        state.ximaAlbumView = null;
        state.ximaBackResults = [];
        return;
    }

    // 替换搜索结果
    state.searchResults = tracks;
    state.renderedSearchCount = 0;
    state.hasMoreResults = false;

    // 渲染时在顶部插入返回按钮
    displaySearchResults(tracks, { reset: true, isXimaAlbum: true });
    showNotification(`找到 ${tracks.length} 集免费内容`, "success");
}

// 退出喜马拉雅专辑视图，恢复搜索结果
function exitXimaAlbumView() {
    if (!state.ximaAlbumView) return;

    const keyword = state.ximaAlbumView.keyword || state.searchKeyword;
    const backup = Array.isArray(state.ximaBackResults) ? state.ximaBackResults : [];
    state.ximaAlbumView = null;
    state.ximaBackResults = [];
    state.renderedSearchCount = 0;

    if (backup.length > 0) {
        state.searchResults = backup;
        state.hasMoreResults = true;
        displaySearchResults(state.searchResults, { reset: true });
        // 自检：实测这条"恢复备份再渲染"的路径可能一条都挂不上去（容器被 reset 清空后
        // 渲染没成功），用户看到的是空白列表。渲染不出来就退回重搜，别把列表留空。
        const rendered = document.querySelectorAll("#searchResultsList .search-result-item").length;
        if (rendered > 0) {
            showNotification("已返回专辑列表", "info");
            return;
        }
        debugLog(`[喜马拉雅] 恢复专辑列表渲染为空（备份 ${backup.length} 条），改为重新搜索`);
    }

    // 没有备份 / 渲染失败：按原关键词重搜一次，保证这个按钮永远有结果
    if (keyword) {
        state.searchKeyword = keyword;
        if (dom.searchInput) {
            dom.searchInput.value = keyword;
        }
    }
    showNotification("正在返回专辑列表...", "info");
    performSearch();
}

function resolveSongId(song) {
    if (!song || typeof song !== "object") {
        return null;
    }
    const candidates = [
        "id",
        "songId",
        "songid",
        "songmid",
        "mid",
        "hash",
        "sid",
        "rid",
        "trackId"
    ];
    for (const key of candidates) {
        if (Object.prototype.hasOwnProperty.call(song, key)) {
            const value = song[key];
            if (typeof value === "number" && Number.isFinite(value)) {
                return String(value);
            }
            if (typeof value === "string" && value.trim() !== "") {
                return value.trim();
            }
        }
    }
    return null;
}

function normalizeArtistValue(value) {
    if (Array.isArray(value)) {
        const names = value.map((item) => {
            if (typeof item === "string") {
                return item.trim();
            }
            if (item && typeof item === "object" && typeof item.name === "string") {
                return item.name.trim();
            }
            return "";
        }).filter(Boolean);
        if (names.length === 0) {
            return undefined;
        }
        if (names.length === 1) {
            return names[0];
        }
        return names;
    }
    if (value && typeof value === "object" && typeof value.name === "string") {
        const name = value.name.trim();
        return name || undefined;
    }
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed || undefined;
    }
    return undefined;
}

function getSongKey(song) {
    if (!song || typeof song !== "object") {
        return null;
    }
    const source = typeof song.source === "string" && song.source.trim() !== ""
        ? song.source.trim().toLowerCase()
        : (typeof song.platform === "string" && song.platform.trim() !== ""
            ? song.platform.trim().toLowerCase()
            : "netease");
    const id = resolveSongId(song);
    if (id) {
        return `${source}:${id}`;
    }
    const name = typeof song.name === "string" ? song.name.trim().toLowerCase() : "";
    if (!name) {
        return null;
    }
    const artistValue = song.artist ?? song.artists ?? song.singers ?? song.singer;
    let artistText = "";
    if (Array.isArray(artistValue)) {
        artistText = artistValue.map((item) => {
            if (typeof item === "string") {
                return item.trim().toLowerCase();
            }
            if (item && typeof item === "object" && typeof item.name === "string") {
                return item.name.trim().toLowerCase();
            }
            return "";
        }).filter(Boolean).join(",");
    } else if (artistValue && typeof artistValue === "object" && typeof artistValue.name === "string") {
        artistText = artistValue.name.trim().toLowerCase();
    } else if (typeof artistValue === "string") {
        artistText = artistValue.trim().toLowerCase();
    }
    return `${source}:${name}::${artistText}`;
}

function sanitizeImportedSong(rawSong) {
    if (!rawSong || typeof rawSong !== "object") {
        return null;
    }
    const name = typeof rawSong.name === "string" ? rawSong.name.trim() : "";
    if (!name) {
        return null;
    }

    const normalized = { ...rawSong, name };
    const sourceCandidate = rawSong.source || rawSong.platform || rawSong.provider || rawSong.vendor;
    normalized.source = typeof sourceCandidate === "string" && sourceCandidate.trim() !== ""
        ? sourceCandidate.trim()
        : "netease";

    const resolvedId = resolveSongId(rawSong);
    if (resolvedId) {
        normalized.id = resolvedId;
    }

    const artistValue = rawSong.artist ?? rawSong.artists ?? rawSong.singers ?? rawSong.singer;
    const normalizedArtist = normalizeArtistValue(artistValue);
    if (normalizedArtist !== undefined) {
        normalized.artist = normalizedArtist;
    }

    if (normalized.album && typeof normalized.album === "object" && typeof normalized.album.name === "string") {
        normalized.album = normalized.album.name.trim();
    }

    return normalized;
}

function extractPlaylistItems(payload) {
    if (Array.isArray(payload)) {
        return payload;
    }
    if (payload && typeof payload === "object") {
        const possibleKeys = ["items", "songs", "playlist", "tracks", "data"];
        for (const key of possibleKeys) {
            if (Array.isArray(payload[key])) {
                return payload[key];
            }
        }
    }
    return [];
}

function updatePlaylistActionStates() {
    const hasSongs = Array.isArray(state.playlistSongs) && state.playlistSongs.length > 0;
    if (dom.exportPlaylistBtn) {
        dom.exportPlaylistBtn.disabled = !hasSongs;
        dom.exportPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.mobileExportPlaylistBtn) {
        dom.mobileExportPlaylistBtn.disabled = !hasSongs;
        dom.mobileExportPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.clearPlaylistBtn) {
        dom.clearPlaylistBtn.disabled = !hasSongs;
        dom.clearPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.mobileClearPlaylistBtn) {
        dom.mobileClearPlaylistBtn.disabled = !hasSongs;
        dom.mobileClearPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
}

function exportPlaylist() {
    if (!Array.isArray(state.playlistSongs) || state.playlistSongs.length === 0) {
        showNotification("播放列表为空，无法导出", "warning");
        return;
    }

    try {
        const payload = {
            meta: {
                app: "Solara",
                version: PLAYLIST_EXPORT_VERSION,
                exportedAt: new Date().toISOString(),
                itemCount: state.playlistSongs.length
            },
            items: state.playlistSongs
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const formattedTimestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `solara-playlist-${formattedTimestamp}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        showNotification(`已导出 ${state.playlistSongs.length} 首歌曲`, "success");
    } catch (error) {
        console.error("导出播放列表失败:", error);
        showNotification("导出失败，请稍后重试", "error");
    }
}

function handleImportedPlaylistItems(rawItems) {
    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const sanitizedSongs = rawItems
        .map(sanitizeImportedSong)
        .filter((song) => song && typeof song === "object");

    if (sanitizedSongs.length === 0) {
        throw new Error("NO_VALID_SONGS");
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    sanitizedSongs.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
    } else {
        updatePlaylistActionStates();
    }

    return { added, duplicates };
}

function handleImportPlaylistChange(event) {
    const input = event?.target;
    const file = input?.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = typeof reader.result === "string" ? reader.result : "";
            if (!text) {
                throw new Error("EMPTY_FILE");
            }

            const payload = parseJSON(text, null);
            if (!payload) {
                throw new Error("INVALID_JSON");
            }

            const items = extractPlaylistItems(payload);
            if (!Array.isArray(items) || items.length === 0) {
                throw new Error("NO_SONGS");
            }

            const { added, duplicates } = handleImportedPlaylistItems(items);
            if (added > 0) {
                const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
                showNotification(`成功导入 ${added} 首歌曲${duplicateHint}`, "success");
            } else {
                showNotification("文件中的歌曲已在播放列表中", "warning");
            }
        } catch (error) {
            console.error("导入播放列表失败:", error);
            showNotification("导入失败，请确认文件格式", "error");
        } finally {
            if (input) {
                input.value = "";
            }
        }
    };

    reader.onerror = () => {
        console.error("读取播放列表文件失败:", reader.error);
        showNotification("无法读取播放列表文件", "error");
        if (input) {
            input.value = "";
        }
    };

    reader.readAsText(file, "utf-8");
}

// 新增：渲染统一播放列表
function renderPlaylist() {
    if (!dom.playlistItems) return;

    if (state.playlistSongs.length === 0) {
        dom.playlist.classList.add("empty");
        dom.playlistItems.innerHTML = "";
        savePlayerState();
        updateFavoriteIcons();
        updatePlaylistHighlight();
        updateMobileClearPlaylistVisibility();
        updatePlaylistActionStates();
        return;
    }

    dom.playlist.classList.remove("empty");
    const playlistHtml = state.playlistSongs.map((song, index) => {
        const artistValue = Array.isArray(song.artist)
            ? song.artist.join(", ")
            : (song.artist || "未知艺术家");
        const songKey = getSongKey(song) || `playlist-${index}`;
        const sourceTag = getFullSourceTag(song);
        const songNameWithSource = sourceTag ? `[${sourceTag}] ${song.name}` : song.name;
        return `
        <div class="playlist-item" data-index="${index}" role="button" tabindex="0" aria-label="播放 ${song.name}" data-favorite-key="${songKey}">
            ${songNameWithSource} - ${artistValue}
            <button class="playlist-item-favorite action-btn favorite favorite-toggle" type="button" data-playlist-action="favorite" data-index="${index}" data-favorite-key="${songKey}" title="收藏" aria-label="收藏">
                <i class="fa-regular fa-heart"></i>
            </button>
            <button class="playlist-item-download" type="button" data-playlist-action="download" data-index="${index}" title="下载">
                <i class="fas fa-download"></i>
            </button>
            <button class="playlist-item-remove" type="button" data-playlist-action="remove" data-index="${index}" title="从播放列表移除">
                <i class="fas fa-times"></i>
            </button>
        </div>`;
    }).join("");
    

    dom.playlistItems.innerHTML = playlistHtml;
    savePlayerState();
    updateFavoriteIcons();
    updatePlaylistHighlight();
    updateMobileClearPlaylistVisibility();
    updatePlaylistActionStates();
}

function ensureFavoriteSongsArray() {
    if (!Array.isArray(state.favoriteSongs)) {
        state.favoriteSongs = [];
    }
    return state.favoriteSongs;
}

function isSongFavorited(song) {
    const key = getSongKey(song);
    if (!key) {
        return false;
    }
    return ensureFavoriteSongsArray().some((item) => getSongKey(item) === key);
}

function updateFavoriteIcons() {
    const favorites = ensureFavoriteSongsArray();
    const favoriteKeys = new Set(
        favorites
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    const toggleButtons = document.querySelectorAll('.favorite-toggle[data-favorite-key]');
    toggleButtons.forEach((button) => {
        const key = button.dataset.favoriteKey;
        const isActive = key && favoriteKeys.has(key);
        button.classList.toggle('is-active', Boolean(isActive));
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        const icon = button.querySelector('i');
        if (icon) {
            icon.classList.toggle('fas', Boolean(isActive));
            icon.classList.toggle('far', !isActive);
            icon.classList.toggle('fa-solid', Boolean(isActive));
            icon.classList.toggle('fa-regular', !isActive);
        }
        if (isActive) {
            button.setAttribute('title', '取消收藏');
            button.setAttribute('aria-label', '取消收藏');
        } else {
            button.setAttribute('title', '收藏');
            button.setAttribute('aria-label', '收藏');
        }
    });

    if (dom.currentFavoriteToggle) {
        const currentSong = state.currentSong;
        const key = currentSong ? getSongKey(currentSong) : null;
        const isActive = key && favoriteKeys.has(key);
        dom.currentFavoriteToggle.disabled = !currentSong;
        dom.currentFavoriteToggle.setAttribute('aria-disabled', currentSong ? 'false' : 'true');
        dom.currentFavoriteToggle.classList.toggle('is-active', Boolean(isActive));
        dom.currentFavoriteToggle.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        const label = isActive ? '取消收藏当前歌曲' : '收藏当前歌曲';
        dom.currentFavoriteToggle.setAttribute('aria-label', label);
        dom.currentFavoriteToggle.setAttribute('title', label);
        const icon = dom.currentFavoriteToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fas', Boolean(isActive));
            icon.classList.toggle('far', !isActive);
            icon.classList.toggle('fa-solid', Boolean(isActive));
            icon.classList.toggle('fa-regular', !isActive);
        }
    }
}

function switchLibraryTab(target) {
    const showFavorites = target === "favorites";

    if (Array.isArray(dom.libraryTabs) && dom.libraryTabs.length > 0) {
        dom.libraryTabs.forEach((tab) => {
            if (!(tab instanceof HTMLElement)) {
                return;
            }
            const target = tab.dataset.target === "favorites" ? "favorites" : "playlist";
            const isActive = showFavorites ? target === "favorites" : target === "playlist";
            tab.classList.toggle("active", isActive);
            tab.setAttribute("aria-selected", isActive ? "true" : "false");
        });
    }

    if (dom.playlist) {
        if (showFavorites) {
            dom.playlist.classList.remove("active");
            dom.playlist.setAttribute("hidden", "");
        } else {
            dom.playlist.classList.add("active");
            dom.playlist.removeAttribute("hidden");
        }
    }

    if (dom.favorites) {
        if (showFavorites) {
            dom.favorites.classList.add("active");
            dom.favorites.removeAttribute("hidden");
        } else {
            dom.favorites.classList.remove("active");
            dom.favorites.setAttribute("hidden", "");
        }
    }

    updateMobileLibraryActionVisibility(showFavorites);
    updateMobileClearPlaylistVisibility();
    closeImportSelectedMenu();
}

// 新增：从播放列表移除歌曲
function removeFromPlaylist(index) {
    if (index < 0 || index >= state.playlistSongs.length) return;

    const removingCurrent = state.currentPlaylist === "playlist" && state.currentTrackIndex === index;

    if (removingCurrent) {
        if (state.playlistSongs.length === 1) {
            dom.audioPlayer.pause();
            dom.audioPlayer.src = "";
            state.currentTrackIndex = -1;
            state.currentSong = null;
            state.currentAudioUrl = null;
            state.currentPlaybackTime = 0;
            state.lastSavedPlaybackTime = 0;
            dom.progressBar.value = 0;
            dom.progressBar.max = 0;
            dom.currentTimeDisplay.textContent = "00:00";
            dom.durationDisplay.textContent = "00:00";
            updateProgressBarBackground(0, 1);
            dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
            updateMobileToolbarTitle();
            dom.currentSongArtist.textContent = "未知艺术家";
            showAlbumCoverPlaceholder();
            clearLyricsContent();
            if (dom.lyrics) {
                dom.lyrics.dataset.placeholder = "default";
            }
            dom.lyrics.classList.add("empty");
            updatePlayPauseButton();
        } else if (index === state.playlistSongs.length - 1) {
            state.currentTrackIndex = index - 1;
        }
    } else if (state.currentPlaylist === "playlist" && state.currentTrackIndex > index) {
        state.currentTrackIndex--;
    }

    state.playlistSongs.splice(index, 1);

    if (state.playlistSongs.length === 0) {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
        state.currentPlaylist = "playlist";
        updateMobileClearPlaylistVisibility();
    } else {
        if (state.currentPlaylist === "playlist" && state.currentTrackIndex < 0) {
            state.currentTrackIndex = 0;
        }

        renderPlaylist();

        if (removingCurrent && state.currentPlaylist === "playlist" && state.currentTrackIndex >= 0) {
            const targetIndex = Math.min(state.currentTrackIndex, state.playlistSongs.length - 1);
            state.currentTrackIndex = targetIndex;
            playPlaylistSong(targetIndex);
        } else {
            updatePlaylistHighlight();
        }
    }

    updatePlaylistActionStates();
    savePlayerState();
    showNotification("已从播放列表移除", "success");
    clearLyricsIfLibraryEmpty();
}

function addSongToPlaylist(song) {
    if (!song || typeof song !== "object") {
        return false;
    }
    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }
    const key = getSongKey(song);
    const exists = state.playlistSongs.some((item) => getSongKey(item) === key);
    if (exists) {
        return false;
    }
    state.playlistSongs.push(song);
    return true;
}

function updateFavoriteActionStates() {
    const hasFavorites = Array.isArray(state.favoriteSongs) && state.favoriteSongs.length > 0;
    if (dom.exportFavoritesBtn) {
        dom.exportFavoritesBtn.disabled = !hasFavorites;
        dom.exportFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileExportFavoritesBtn) {
        dom.mobileExportFavoritesBtn.disabled = !hasFavorites;
        dom.mobileExportFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.clearFavoritesBtn) {
        dom.clearFavoritesBtn.disabled = !hasFavorites;
        dom.clearFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileClearFavoritesBtn) {
        dom.mobileClearFavoritesBtn.disabled = !hasFavorites;
        dom.mobileClearFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.addAllFavoritesBtn) {
        dom.addAllFavoritesBtn.disabled = !hasFavorites;
        dom.addAllFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileAddAllFavoritesBtn) {
        dom.mobileAddAllFavoritesBtn.disabled = !hasFavorites;
        dom.mobileAddAllFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
}

function renderFavorites() {
    if (!dom.favoriteItems || !dom.favorites) {
        return;
    }

    const favorites = ensureFavoriteSongsArray();

    if (favorites.length === 0) {
        dom.favorites.classList.add("empty");
        dom.favoriteItems.innerHTML = "";
        updateFavoriteIcons();
        updateFavoriteActionStates();
        return;
    }

    dom.favorites.classList.remove("empty");
    const favoritesHtml = favorites.map((song, index) => {
        const artistValue = Array.isArray(song.artist)
            ? song.artist.join(", ")
            : (song.artist || "未知艺术家");
        const isCurrent = state.currentList === "favorite" && index === state.currentFavoriteIndex;
        const songKey = getSongKey(song) || `favorite-${index}`;
        const sourceTag = getFullSourceTag(song);
        const songNameWithSource = sourceTag ? `[${sourceTag}] ${song.name}` : song.name;
        return `
        <div class="playlist-item${isCurrent ? " current" : ""}" data-index="${index}" role="button" tabindex="0" aria-label="播放 ${song.name}" data-favorite-key="${songKey}">
            ${songNameWithSource} - ${artistValue}
            <button class="favorite-item-action favorite-item-action--add" type="button" data-favorite-action="add" data-index="${index}" title="添加到播放列表" aria-label="添加到播放列表">
                <i class="fas fa-plus"></i>
            </button>
            <button class="favorite-item-action favorite-item-action--download" type="button" data-favorite-action="download" data-index="${index}" title="下载" aria-label="下载">
                <i class="fas fa-download"></i>
            </button>
            <button class="favorite-item-action favorite-item-action--remove" type="button" data-favorite-action="remove" data-index="${index}" title="从收藏列表移除" aria-label="从收藏列表移除">
                <i class="fas fa-trash"></i>
            </button>
        </div>`;
    }).join("");

    dom.favoriteItems.innerHTML = favoritesHtml;
    updateFavoriteHighlight();
    updateFavoriteIcons();
    updateFavoriteActionStates();
}

function updateFavoriteHighlight() {
    if (!dom.favoriteItems) {
        return;
    }
    const items = dom.favoriteItems.querySelectorAll(".playlist-item");
    items.forEach((item, index) => {
        const isCurrent = state.currentList === "favorite" && index === state.currentFavoriteIndex;
        item.classList.toggle("current", isCurrent);
        item.setAttribute("aria-current", isCurrent ? "true" : "false");
        item.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
}

function removeFavoriteAtIndex(index) {
    const favorites = ensureFavoriteSongsArray();
    if (index < 0 || index >= favorites.length) {
        return null;
    }
    const [removed] = favorites.splice(index, 1);

    // 移除收藏时同步删除本地缓存（音频+封面+歌词）
    if (removed) {
        const songId = removed.id || removed.url_id || removed.lyric_id;
        if (songId) {
            AudioCache.remove(songId);
            AudioCache.removeResource(songId, 'cover').catch(() => {});
            AudioCache.removeResource(songId, 'lyric').catch(() => {});
        }
    }

    if (state.currentList === "favorite") {
        if (state.currentFavoriteIndex === index) {
            if (favorites.length === 0) {
                state.currentFavoriteIndex = 0;
                state.favoritePlaybackTime = 0;
                state.favoriteLastSavedPlaybackTime = 0;
                state.currentList = "playlist";
                state.currentPlaylist = "playlist";
                savePlayerState();
            } else if (state.currentFavoriteIndex >= favorites.length) {
                state.currentFavoriteIndex = favorites.length - 1;
            }
        } else if (state.currentFavoriteIndex > index) {
            state.currentFavoriteIndex--;
        }
    }

    saveFavoriteState();
    renderFavorites();
    updatePlayModeUI();
    clearLyricsIfLibraryEmpty();
    return removed;
}

function toggleFavorite(song) {
    if (!song || typeof song !== "object") {
        return;
    }

    const normalizedSong = sanitizeImportedSong(song) || { ...song };
    const key = getSongKey(normalizedSong);
    if (!key) {
        showNotification("无法收藏该歌曲", "error");
        return;
    }

    const favorites = ensureFavoriteSongsArray();
    const existingIndex = favorites.findIndex((item) => getSongKey(item) === key);

    if (existingIndex >= 0) {
        removeFavoriteAtIndex(existingIndex);
        showNotification("已从收藏列表移除", "success");
    } else {
        favorites.push(normalizedSong);
        saveFavoriteState();
        renderFavorites();
        showNotification("已添加到收藏列表", "success");

        // 自动缓存音频到本地，没网也能听
        const songId = normalizedSong.id || normalizedSong.url_id || normalizedSong.lyric_id;
        if (songId) {
            cacheFavoriteAudio(normalizedSong, songId);
        }
    }
}

// 收藏歌曲时后台自动缓存音频 + 封面 + 歌词
async function cacheFavoriteAudio(song, songId) {
    try {
        const result = await API.getAudioUrlWithFallback(song, "320");
        if (result && result.url) {
            const cached = await AudioCache.cache(songId, result.url);
            if (cached) {
                debugLog(`[缓存] 已缓存收藏歌曲音频: ${song.name}`);
            }
        }

        // 缓存封面图片（先解析代理URL，缓存真实图片）
        const coverUrl = API.getPicUrl(song);
        if (coverUrl) {
            try {
                const picData = await API.fetchJson(coverUrl);
                if (picData && picData.url) {
                    const coverCached = await AudioCache.cacheResource(songId, picData.url, 'cover');
                    if (coverCached) {
                        debugLog(`[缓存] 已缓存封面: ${song.name}`);
                    }
                }
            } catch (e) {
                debugLog(`[缓存] 封面解析失败: ${song.name}`, e.message);
            }
        }

        // 缓存歌词
        const lyricUrl = API.getLyric(song);
        if (lyricUrl) {
            const lyricCached = await AudioCache.cacheResource(songId, lyricUrl, 'lyric');
            if (lyricCached) {
                debugLog(`[缓存] 已缓存歌词: ${song.name}`);
            }
        }
    } catch (e) {
        debugLog(`[缓存] 收藏歌曲缓存失败: ${song.name}`, e.message);
    }
}

async function playFavoriteSong(index) {
    const favorites = ensureFavoriteSongsArray();
    if (index < 0 || index >= favorites.length) {
        return;
    }

    const song = favorites[index];
    state.currentFavoriteIndex = index;
    state.currentList = "favorite";
    state.currentPlaylist = "favorites";

    try {
        await playSong(song);
        updateFavoriteHighlight();
        updatePlayModeUI();
        saveFavoriteState();
        if (isMobileView) {
            closeMobilePanel();
        }
    } catch (error) {
        console.error("播放收藏歌曲失败:", error);
        showNotification("播放收藏歌曲失败", "error");
    }
}

function addAllFavoritesToPlaylist() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空", "warning");
        return;
    }

    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    favorites.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
        const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
        showNotification(`已添加 ${added} 首收藏歌曲到播放列表${duplicateHint}`, "success");
    } else {
        updatePlaylistActionStates();
        showNotification("收藏歌曲均已在播放列表中", "warning");
    }
}

function clearFavorites() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空", "warning");
        return;
    }

    if (!window.confirm("确定清空收藏列表吗？（所有缓存的音频/封面/歌词将被删除）")) {
        return;
    }

    // 清空前逐个删除缓存
    favorites.forEach(song => {
        const songId = song.id || song.url_id || song.lyric_id;
        if (songId) {
            AudioCache.remove(songId);
            AudioCache.removeResource(songId, 'cover').catch(() => {});
            AudioCache.removeResource(songId, 'lyric').catch(() => {});
        }
    });

    state.favoriteSongs = [];
    state.currentFavoriteIndex = 0;
    state.favoritePlaybackTime = 0;
    state.favoriteLastSavedPlaybackTime = 0;
    if (state.currentList === "favorite") {
        state.currentList = "playlist";
        state.currentPlaylist = "playlist";
    }
    saveFavoriteState();
    savePlayerState();
    renderFavorites();
    updateFavoriteIcons();
    updatePlayModeUI();
    showNotification("收藏列表已清空", "success");
    clearLyricsIfLibraryEmpty();
}

function exportFavorites() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空，无法导出", "warning");
        return;
    }

    try {
        const payload = {
            meta: {
                app: "Solara",
                version: FAVORITE_EXPORT_VERSION,
                exportedAt: new Date().toISOString(),
                itemCount: favorites.length,
                type: "favorites"
            },
            items: favorites
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const formattedTimestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `solara-favorites-${formattedTimestamp}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        showNotification(`已导出 ${favorites.length} 首收藏歌曲`, "success");
    } catch (error) {
        console.error("导出收藏列表失败:", error);
        showNotification("导出收藏列表失败", "error");
    }
}

function handleImportedFavoriteItems(rawItems) {
    const favorites = ensureFavoriteSongsArray();

    const sanitizedSongs = rawItems
        .map(sanitizeImportedSong)
        .filter((song) => song && typeof song === "object");

    if (sanitizedSongs.length === 0) {
        throw new Error("NO_VALID_SONGS");
    }

    const existingKeys = new Set(
        favorites
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    sanitizedSongs.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        favorites.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        saveFavoriteState();
        renderFavorites();
    } else {
        updateFavoriteActionStates();
        updateFavoriteIcons();
    }

    return { added, duplicates };
}

function handleImportFavoritesChange(event) {
    const input = event?.target;
    const file = input?.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = typeof reader.result === "string" ? reader.result : "";
            if (!text) {
                throw new Error("EMPTY_FILE");
            }

            const payload = parseJSON(text, null);
            if (!payload) {
                throw new Error("INVALID_JSON");
            }

            const meta = payload.meta || {};
            if (meta.version && Number(meta.version) > FAVORITE_EXPORT_VERSION) {
                console.warn("收藏列表文件版本较新，尝试兼容导入");
            }

            const items = Array.isArray(payload.items)
                ? payload.items
                : extractPlaylistItems(payload);

            if (!Array.isArray(items) || items.length === 0) {
                throw new Error("NO_SONGS");
            }

            const { added, duplicates } = handleImportedFavoriteItems(items);
            if (added > 0) {
                const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
                showNotification(`成功导入 ${added} 首收藏歌曲${duplicateHint}`, "success");
            } else {
                showNotification("文件中的歌曲已在收藏列表中", "warning");
            }
        } catch (error) {
            console.error("导入收藏列表失败:", error);
            showNotification("导入收藏列表失败，请确认文件格式", "error");
        } finally {
            if (input) {
                input.value = "";
            }
        }
    };

    reader.onerror = () => {
        console.error("读取收藏列表文件失败:", reader.error);
        showNotification("无法读取收藏列表文件", "error");
        if (input) {
            input.value = "";
        }
    };

    reader.readAsText(file, "utf-8");
}

// 新增：清空播放列表
function clearPlaylist() {
    if (state.playlistSongs.length === 0) return;

    if (state.currentPlaylist === "playlist") {
        dom.audioPlayer.pause();
        dom.audioPlayer.src = "";
        state.currentTrackIndex = -1;
        state.currentSong = null;
        state.currentAudioUrl = null;
        state.currentPlaybackTime = 0;
        state.lastSavedPlaybackTime = 0;
        dom.progressBar.value = 0;
        dom.progressBar.max = 0;
        dom.currentTimeDisplay.textContent = "00:00";
        dom.durationDisplay.textContent = "00:00";
        updateProgressBarBackground(0, 1);
        dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
        updateMobileToolbarTitle();
        dom.currentSongArtist.textContent = "未知艺术家";
        showAlbumCoverPlaceholder();
        clearLyricsContent();
        if (dom.lyrics) {
            dom.lyrics.dataset.placeholder = "default";
        }
        dom.lyrics.classList.add("empty");
        updatePlayPauseButton();
    }

    state.playlistSongs = [];
    dom.playlist.classList.add("empty");
    if (dom.playlistItems) {
        dom.playlistItems.innerHTML = "";
    }
    state.currentPlaylist = "playlist";
    updateMobileClearPlaylistVisibility();
    updatePlaylistActionStates();

    savePlayerState();
    showNotification("播放列表已清空", "success");
    clearLyricsIfLibraryEmpty();
}

// 新增：播放播放列表中的歌曲
async function playPlaylistSong(index) {
    if (index < 0 || index >= state.playlistSongs.length) return;

    const song = state.playlistSongs[index];
    state.currentTrackIndex = index;
    state.currentPlaylist = "playlist";
    state.currentList = "playlist";

    try {
        await playSong(song);
        updatePlaylistHighlight();
        updatePlayModeUI();
        if (isMobileView) {
            closeMobilePanel();
        }
    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

// 新增：更新播放列表高亮
function updatePlaylistHighlight() {
    if (!dom.playlistItems) return;
    const playlistItems = dom.playlistItems.querySelectorAll(".playlist-item");
    playlistItems.forEach((item, index) => {
        const isCurrent = state.currentPlaylist === "playlist" && index === state.currentTrackIndex;
        item.classList.toggle("current", isCurrent);
        item.setAttribute("aria-current", isCurrent ? "true" : "false");
        item.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
}

// ============================================================
// 最终核弹级修复：iOS PWA 锁屏播放函数 (v3.0 抢占式激活版)
// ============================================================
// ================================================
// iOS PWA 兼容版 playSong 函数
// ================================================
// ================================================ 
// 🎵 辅助模块：锁屏元数据 & 音频守护 
// ================================================ 

// 1. 锁屏元数据更新 
// API.getPicUrl() 会返回两类地址，必须先区分开：
//   1) 图片直链（妖狐 API 的 cover/image，多数已被 /proxy 包过）→ 直接给 <img>/artwork 用；
//   2) GD 的 types=pic JSON 接口 → 必须再请求一次取出 .url，
//      直接把接口地址当图片用会：①加载失败 ②把整张图当 JSON 下载一遍（白流量 + 报错噪音）。
function isDirectImageUrl(url) {
    if (!url || typeof url !== 'string') return false;
    if (/[?&]target=/i.test(url)) return true;                       // 同源 /proxy 直链
    // 常规图片扩展名；喜马拉雅的图片形如 .../xxx.jpeg!op_type=3&columns=640，
    // 扩展名后面跟的是 "!"，所以终止符要带上 ! 和 #
    return /\.(jpe?g|png|webp|gif|bmp|avif)([!?#]|$)/i.test(url);
}

async function resolvePicUrlToImageUrl(picUrl) {
    if (!picUrl) return null;
    if (isDirectImageUrl(picUrl)) return picUrl;
    try {
        const picData = await API.fetchJson(picUrl);
        if (picData && picData.url) return picData.url;
    } catch (error) {
        debugLog(`[封面] 解析封面接口失败: ${error.message}`);
    }
    return null;
}

async function updateMediaMetadataForLockScreen(song) { 
    if (!('mediaSession' in navigator)) return; 
    try { 
        let coverUrl = ''; 
        if (song.pic_id || song.id) { 
            const picUrl = API.getPicUrl(song); 
            if (picUrl) {
                try {
                    // 直链直接用；JSON 接口才需要再取一次 .url
                    const resolved = await resolvePicUrlToImageUrl(picUrl);
                    if (resolved) {
                        coverUrl = resolved;
                        if (coverUrl.startsWith('http://')) coverUrl = coverUrl.replace('http://', 'https://');
                    }
                } catch (error) {
                    console.warn('获取封面URL失败:', error);
                }
            }
        } 
        if (!coverUrl) coverUrl = window.location.origin + '/favicon.png'; 
        
        navigator.mediaSession.metadata = new MediaMetadata({ 
            title: song.name || '未知歌曲', 
            artist: Array.isArray(song.artist) ? song.artist.join(', ') : (song.artist || '未知艺术家'), 
            album: song.album || '', 
            artwork: [{ src: coverUrl, sizes: '512x512', type: 'image/png' }] 
        }); 
    } catch (e) { console.warn('锁屏更新微小错误:', e); } 
} 

// 2. 音频守护进程 (AudioGuard) 
(function() { 
    if (!window.solaraAudioGuard) { 
        window.solaraAudioGuard = { 
            isActive: false, 
            audioCtx: null, 
            osc: null, 
            start: function() { 
                if (this.isActive) return; 
                try { 
                    const AC = window.AudioContext || window.webkitAudioContext; 
                    if (!AC) return; 
                    this.audioCtx = new AC(); 
                    this.osc = this.audioCtx.createOscillator(); 
                    const gain = this.audioCtx.createGain(); 
                    this.osc.type = 'sine'; 
                    this.osc.frequency.value = 1; 
                    gain.gain.value = 0.001; // 极低音量 
                    this.osc.connect(gain); 
                    gain.connect(this.audioCtx.destination); 
                    this.osc.start(); 
                    this.isActive = true; 
                    console.log('🛡️ 守护启动 (占位)'); 
                } catch (e) { console.error('守护启动失败:', e); } 
            }, 
            stop: function() { 
                if (!this.isActive) return; 
                try { 
                    if (this.osc) { this.osc.stop(); this.osc.disconnect(); } 
                    if (this.audioCtx) { this.audioCtx.close(); } 
                    this.isActive = false; 
                    console.log('🛡️ 守护停止 (释放通道)'); 
                } catch (e) { console.error('守护停止失败:', e); } 
            } 
        }; 
    } 
})();

// ================================================
// 换源兜底：所选源取不到播放地址时，用同一首歌换别的源播
// 背景：妖狐上游（酷狗/酷我）是"随机失败"，某首歌在所选源可能长时间取不到链。
// 规则：只影响播放，不影响搜索列表的来源筛选；换源成功后列表里这首歌的 [源] 标记
//       会显示"实际出声的那个源"，并在下次播放时优先用这个源。
// ================================================

// 从搜索结果里挑最匹配的一首（歌名必须对得上，演唱者有交集再加分）
function pickBestSourceMatch(song, candidates) {
    if (!Array.isArray(candidates) || candidates.length === 0) return null;
    const norm = value => String(value || '').replace(/\s+/g, '').toLowerCase();
    const toList = value => (Array.isArray(value) ? value : [value]).filter(Boolean).map(norm);

    const wantName = norm(song.name);
    const wantArtists = toList(song.artist);
    let best = null;
    let bestScore = -1;

    for (const candidate of candidates) {
        const cName = norm(candidate.name);
        if (!cName || !wantName) continue;
        let score = 0;
        if (cName === wantName) score += 3;
        else if (cName.includes(wantName) || wantName.includes(cName)) score += 1;
        else continue; // 歌名都对不上，不要

        const cArtists = toList(candidate.artist);
        if (wantArtists.length > 0 && cArtists.some(b => wantArtists.some(a => b.includes(a) || a.includes(b)))) {
            score += 2;
        }
        if (score > bestScore) {
            bestScore = score;
            best = candidate;
        }
    }

    return best;
}

// 用"某一首（某个源的）歌曲对象"去取播放链接，供换源复用
async function fetchPlayUrlForSong(songLike, qualitiesToTry, deadline) {
    const source = songLike.source;
    const msg = `${songLike.name || ''} ${Array.isArray(songLike.artist) ? songLike.artist.join(' ') : (songLike.artist || '')}`.trim();
    const kgQualityMap = { '999': 'flac', '740': 'flac', '320': '320', '192': '320', '128': '128' };

    for (const q of qualitiesToTry) {
        const remaining = deadline - Date.now();
        if (remaining <= 1000) return null;
        try {
            if (source === 'kuwo') {
                const result = await API_KUWO.getSongUrlByRid(songLike.id, q, msg, Math.min(8000, remaining));
                if (result && result.url) return { data: result, quality: q };
            } else if (source === 'kugou') {
                const apiQ = kgQualityMap[q] || 'flac';
                const result = await API_KUGOU.getSongUrlByKeyword(songLike.searchKeyword || songLike.name, songLike.searchN || 1, apiQ, 1, Math.min(12000, remaining));
                if (result && result.url) return { data: result, quality: q };
            } else if (source === 'netease') {
                const gdUrl = `${API_CONFIG.primary.baseUrl}?types=url&id=${songLike.id}&source=netease&br=${q}`;
                const data = await API.fetchJson(gdUrl, Math.min(8000, remaining));
                if (data && data.url) return { data: { ...data, apiSource: 'gd' }, quality: q };
            }
        } catch (error) {
            debugLog(`[换源] ${source} 音质 ${q} 失败: ${error.message}`);
        }
    }
    return null;
}

// 依次尝试其它源；命中就返回 { data, quality, source, matched }
async function tryPlayFromOtherSources(song, qualitiesToTry, budgetMs = 12000) {
    const deadline = Date.now() + budgetMs;

    // 优先用"上次成功过的源"，其次按 酷我 → 网易云 → 酷狗 的顺序
    const order = [];
    if (song.playedSource && song.playedSource !== song.source) order.push(song.playedSource);
    for (const candidate of ['kuwo', 'netease', 'kugou']) {
        if (candidate !== song.source && !order.includes(candidate)) order.push(candidate);
    }

    const keyword = `${song.name || ''} ${Array.isArray(song.artist) ? song.artist.join(' ') : (song.artist || '')}`.trim();

    for (const source of order) {
        if (Date.now() > deadline - 1500) {
            debugLog('[换源] 预算用尽，停止换源');
            break;
        }
        try {
            // 上次这个源成功过就直接复用它的歌曲信息，省一次搜索
            let matched = (song.fallback && song.fallback.source === source) ? song.fallback : null;
            if (!matched) {
                const results = await API.search(keyword, source, 5, 1);
                matched = pickBestSourceMatch(song, results);
            }
            if (!matched) {
                debugLog(`[换源] ${source} 没有匹配到这首歌`);
                continue;
            }
            const result = await fetchPlayUrlForSong(matched, qualitiesToTry, deadline);
            if (result) {
                debugLog(`[换源] ${source} 取链成功 (音质 ${result.quality})`);
                return { data: result.data, quality: result.quality, source, matched };
            }
            debugLog(`[换源] ${source} 也取不到播放链接`);
        } catch (error) {
            debugLog(`[换源] ${source} 出错: ${error.message}`);
        }
    }
    return null;
}

// 换源成功后，把"实际能播的那个源"写回这首歌本身（不只是角标显示）。
// 原来只写 playedSource，entry.source / entry.id 仍是旧源的 —— 于是下次点同一首，
// 还要先拿旧源的 id 去取一次链、白等一轮重试（用户原话："只要点这首歌就转圈，完全没必要"）。
// 注意：getSongKey 是 `${source}:${id}`，改这两个字段会改 key，
// 所以先用旧 key 把"同一首歌"的其它条目挑出来，再一起改，保证列表 / 收藏 / 搜索结果三处同步。
function adoptFallbackSource(song, fallback) {
    if (!song || !fallback || !fallback.source) return false;
    const oldKey = getSongKey(song);
    const matched = fallback.matched || {};
    const source = fallback.source;

    // 这些字段决定"下次拿什么去取链"：id 类给取链接口用，pic_id / searchKeyword 给封面和酷狗关键词用。
    // 名字和歌手仍保留原条目的（匹配出来的常带 "(Live)" 之类后缀，显示用原来的更好）。
    // 标识字段：resolveSongId 会按这个顺序挑一个当歌曲身份，换源时必须整体替换，
    // 不能"只写新字段、旧字段留着" —— 否则 matched 只给 songId/hash 时，
    // 旧源的 id 会残留，getSongKey 变成"新源:旧id"，下次取链拿旧 id 配新源必错。
    const ID_FIELDS = ["id", "songId", "songid", "songmid", "mid", "hash", "sid", "rid", "trackId"];
    const inherited = {};
    [
        ...ID_FIELDS,
        "pic_id", "searchKeyword", "searchN"
    ].forEach(field => {
        const value = matched[field];
        if (value !== undefined && value !== null && value !== "") {
            inherited[field] = value;
        }
    });

    // 新源一个标识都没给 ⇒ 无法确定新的身份，宁可保持原条目（下次再换一次即可），
    // 也不能把 source 改了却没有配得上的 id。
    if (!ID_FIELDS.some(field => inherited[field] !== undefined)) {
        debugLog('[换源] 新源没给出任何可用标识，保持原条目不动');
        return false;
    }

    const apply = entry => {
        if (!entry || typeof entry !== "object") return;
        // 先清旧标识，再用新源的覆盖（见上面 ID_FIELDS 的说明）
        ID_FIELDS.forEach(field => { delete entry[field]; });
        Object.assign(entry, inherited);
        if (matched.pic_url) entry.pic_url = matched.pic_url;
        // 专辑 / 时长只补空，不覆盖原有更准的信息
        if (matched.album && !entry.album) entry.album = matched.album;
        if (matched.duration && !entry.duration) entry.duration = matched.duration;
        entry.source = source;
        entry.playedSource = source;
        entry.fallback = { ...matched, source };
    };

    apply(song);

    const isSameSong = entry => {
        if (!entry || entry === song || !oldKey) return false;
        return getSongKey(entry) === oldKey;
    };
    // filter 先把同 key 的挑完（apply 会改 key），再逐个改
    state.playlistSongs.filter(isSameSong).forEach(apply);
    state.favoriteSongs.filter(isSameSong).forEach(apply);
    state.searchResults.filter(isSameSong).forEach(apply);

    // 落盘：下次打开还是新源，不用重新经历一遍"试旧源 → 失败 → 换源"
    try {
        savePlayerState({ skipRemote: true });
        saveFavoriteState({ skipRemote: true });
    } catch (error) {
        debugLog(`[换源] 新源写回后落盘失败: ${error.message}`);
    }
    return true;
}

// 换源后刷新列表里这首歌的 [源] 标记（搜索/播放列表/收藏三处，按引用或歌曲 key 匹配）
function refreshSongSourceBadges(song) {
    if (!song) return;
    const key = getSongKey(song);

    const syncEntry = entry => {
        if (!entry || entry === song) return;
        if (key && getSongKey(entry) !== key) return;
        entry.playedSource = song.playedSource;
        entry.fallback = song.fallback;
    };
    state.playlistSongs.forEach(syncEntry);
    state.favoriteSongs.forEach(syncEntry);
    state.searchResults.forEach(syncEntry);

    // 搜索结果列表是增量渲染的，就地改标题，避免整体重绘丢掉"加载更多"状态
    if (dom.searchResults) {
        dom.searchResults.querySelectorAll('.search-result-item').forEach(item => {
            const index = Number(item.dataset.index);
            const entry = state.searchResults[index];
            if (!entry) return;
            const titleEl = item.querySelector('.search-result-title');
            if (!titleEl) return;
            const tag = getFullSourceTag(entry);
            const name = entry.name || '未知歌曲';
            titleEl.textContent = tag ? `[${tag}] ${name}` : name;
        });
    }

    renderPlaylist();
    renderFavorites();
}

// ================================================
// iOS PWA 终极版 playSong (v7.4 Ghost Fix)
// 修复：锁屏切歌有进度无声音、按钮卡死
// ================================================

// ⚡️ 硬件通道握手用的两个嵌套定时器，必须能登记、能清理（2026-12-08 圆桌 DN6）：
// 原来它们是裸 setTimeout，不存句柄、切歌也不清 —— 快速切歌或 ended 自动切歌时，
// 「上一首的定时器」会在下一首播放途中把 player.muted 置回 true，
// 表现就是"播着播着突然没声音 / 像被暂停了一下"。这是能在代码里直接看出来的确定成因。
state._hwJitterTimers = state._hwJitterTimers || [];
function clearHwJitterTimers() {
    const list = state._hwJitterTimers || [];
    for (let i = 0; i < list.length; i++) {
        try { clearTimeout(list[i]); } catch (e) { /* 忽略 */ }
    }
    list.length = 0;
}
async function playSong(song, options = {}) {
    const { autoplay = true, startTime = 0, preserveProgress = false } = options;
    
    // 环境检测
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isPWA = window.matchMedia('(display-mode: standalone)').matches || (window.navigator.standalone === true);
    const isIOSPWA = isIOS && isPWA;
    const isLockScreen = document.visibilityState === 'hidden';
    
    console.log(`🎵 准备播放: ${song.name} (锁屏: ${isLockScreen})`);

    try {
        // 停止之前的监控
        stopCurrentTimeMonitor();
        // 上一首的握手定时器必须在这里全部作废（圆桌 DN6）：
        // 否则它会在这一首播放途中把 muted 置回 true，听起来就是"突然没声"
        clearHwJitterTimers();

        if (state._isPlayingSong) return false;
        state._isPlayingSong = true;
        state.currentSong = song;
        // ⚡️ 留一份"最后在放的那首"：ended 之后 state.currentSong 可能被清掉，
        //    而锁屏元数据要在这时补写（iOS 会把控件清成"未在播放"），没这份就无从补起。
        state._lastSongMeta = song;
        const player = dom.audioPlayer;
        // 这一次播放是用户点的，还是页面自己恢复的？手势只有几秒寿命，
        // 必须在这里（刚点完）就记下来，后面取链完再判就过期了。
        const playInitiatedByUser = isUserInitiatedPlay();

        // 1. 关于「播放前启动守护」—— 2026-12-08 真机后撤掉，原因很硬：
        //   原版那句的意图是"保护切歌间隙"，但代价是**播放期间保活一直挂着**。
        //   而真机读数证明：挂着的上下文一旦被 iOS 静默挂起（state 假装 running、时钟冻结），
        //   会占住整个音频会话却不出声，<audio> 跟着没声（v61：running 时12.5 整首无声）。
        //   ⇒ 播放期间让 <audio> 独占会话。具体关掉保活的动作放在"暂停旧音频"之后
        //     （见下面第 3 步），免得在上一首还在响的时候把它打断。

        // 2. 抢占锁屏信息 (防止上一首结束后控件清空)
        updateMediaMetadataForLockScreen(song);

        // 3. 暂停旧音频并保存音量
        let safeVolume = player.volume;
        if (!safeVolume || safeVolume < 0.1) safeVolume = 1.0;
        
        if (!player.paused) {
            player.pause();
            // 给一点缓冲时间让硬件释放
            await new Promise(r => setTimeout(r, 30));
        }

        // 3.5 ⚡️ 播放前把保活彻底关掉（2026-12-08 真机后加，不依赖 manageGuard 的事件驱动）：
        //     用户实测"播放中保活还是 running" —— 只靠 play/pause 事件去收并不可靠
        //     （事件可能被节流，判定也可能瞬时时为假）。
        //     放在"暂停旧音频"之后，就不会打断上一首还在响的声音。
        //     这样整个播放期间，音频会话由 <audio> 独占，它才可能真的出声。
        if (isIOSPWA && window.solaraAudioGuard) {
            window.solaraAudioGuard.stop();
        }

        // ⚡️ 上一首 ended 时我们可能把元素切成了静音循环（用来顶住会话），
        //    这里放下真音频前必须把 loop 关掉，否则整个歌会无限循环。
        if (player.loop) player.loop = false;
        
        // 显示加载提示，并让播放键立刻进入「加载中」——取链要好几秒，
        // 这段时间按钮停在三角上会让人以为没点上，然后一直重复点。
        beginPlayIntent(playInitiatedByUser);

        // 4. 检查本地缓存是否有已完整播放的歌曲
        const songId = song.id || song.url_id || song.lyric_id;
        let cachedAudioUrl = null;
        if (songId) {
            const isCached = await AudioCache.isCached(songId).catch(() => false);
            if (isCached) {
                cachedAudioUrl = AudioCache.getCacheUrl(songId);
                debugLog(`[播放] 命中本地缓存: ${song.name}`);
            }
        }

        // 5. 获取实际音频流 URL（快速切换：无等待重试，快速降级）
        let quality = state.playbackQuality || '320';
        const availableQualities = ['999', '740', '320', '192', '128'];
        const fallbackSources = ['netease', 'kuwo', 'kugou'];
        
        let startIndex = availableQualities.indexOf(quality);
        if (startIndex === -1) startIndex = 0;
        
        let audioData = null;
        let usedFallbackApi = false;
        let finalApiSource = song.apiSource || "gd";
        
        // 有缓存则直接使用缓存
        if (cachedAudioUrl) {
            audioData = { url: cachedAudioUrl };
            debugLog(`[播放] 从本地缓存播放: ${song.name}`);
        }
        
        // 没有缓存或缓存验证失败，尝试API获取
        if (!audioData || !audioData.url) {
            // 根据用户选定的音质构建优先级（从选定音质向下，不试更高音质）
            const qualityPriority = ['999', '740', '320', '192', '128'];
            const userQuality = state.playbackQuality || '320';
            const startIdx = qualityPriority.indexOf(userQuality);
            const qualitiesToTry = startIdx >= 0 
                ? qualityPriority.slice(startIdx) 
                : ['320', '192', '128'];
            
            debugLog(`[播放] 用户音质: ${userQuality}, 尝试顺序: ${qualitiesToTry.join(', ')}`);
            
            // 酷我使用新API
            if (song.source === "kuwo") {
                debugLog(`[播放] 酷我使用新API获取音频`);
                // 传入歌名+歌手作为 msg（API更新后 action=song 必填 msg）
                const kuwoMsg = `${song.name} ${song.artist || ""}`.trim();
                // 串行尝试（不要并发）：同一个妖狐上游，并发会被限流/超时；
                // 而且上游是"随机失败"，所以轮转重试。总预算 15 秒，
                // 单次请求超时随剩余预算收缩，避免"一个请求卡死吃掉全部预算"。
                const kuwoDeadline = Date.now() + 8000;
                outerKuwo:
                for (let round = 0; round < 3; round++) {
                    for (const q of qualitiesToTry) {
                        const remaining = kuwoDeadline - Date.now();
                        if (remaining <= 1000) {
                            debugLog('[播放] 酷我取链已超时（15s），停止重试');
                            break outerKuwo;
                        }
                        try {
                            const result = await API_KUWO.getSongUrlByRid(song.id, q, kuwoMsg, Math.min(8000, remaining));
                            if (result && result.url) {
                                audioData = result;
                                state.playbackQuality = q;
                                debugLog(`[播放] 酷我API成功 (音质: ${q})`);
                                break outerKuwo;
                            }
                        } catch (error) {
                            debugLog(`[播放] 酷我音质 ${q} 失败: ${error.message}`);
                        }
                    }
                }
            } else if (song.source === "kugou") {
                // 酷狗音乐使用新API
                debugLog(`[播放] 酷狗音乐使用新API获取音频`);
                // 使用搜索时保存的原始关键词和序号，避免重新构造关键词导致匹配失败
                const keyword = song.searchKeyword || song.name;
                const songIndex = song.searchN || 1;
                // 酷狗API音质映射：999/740→flac(FLAC无损), 320→320, 192→320(酷狗无192), 128→128
                const kgQualityMap = { '999': 'flac', '740': 'flac', '320': '320', '192': '320', '128': '128' };
                // 去重：同一API音质只请求一次，保留最高的用户音质标签
                const kgUnique = new Map();
                for (const q of qualitiesToTry) {
                    const apiQ = kgQualityMap[q] || 'flac';
                    if (!kgUnique.has(apiQ)) kgUnique.set(apiQ, q);
                }

                // 上游有两种失败，日志里能分开看：
                //   ① 随机失败（换个音质、隔几秒再试就能成功）—— 值得重试；
                //   ② 这首歌在该源压根没资源（连续 404。实测"烟火里的尘埃"连打 3 次全 404，
                //      而同一时刻酷我一次就成功）—— 再重试纯属浪费时间。
                // 旧逻辑：预算 8s、轮 4 圈，不分哪种情况一律死磕，用户听到的就是"点了半天没声"。
                // 现在：预算 3.5s、轮 2 圈，并且**连续 2 次取不到就直接换源**。
                // 随机失败仍有机会（第 2 次），没资源的那种 1~2 秒就能让位给酷我。
                const kgQualities = [...kgUnique.entries()];
                const kgPlan = [];
                for (let round = 0; round < 2; round++) {
                    for (const entry of kgQualities) kgPlan.push(entry);
                }
                const kgDeadline = Date.now() + 3500;
                let kgConsecutiveFails = 0;

                for (let i = 0; i < kgPlan.length; i++) {
                    const remaining = kgDeadline - Date.now();
                    if (remaining <= 800) {
                        debugLog('[播放] 酷狗取链已超时（3.5s），转换源兜底');
                        break;
                    }
                    const [apiQ, userQ] = kgPlan[i];
                    if (i === 1) showNotification('上游取链失败，正在重试…', 'warning');
                    try {
                        const result = await API_KUGOU.getSongUrlByKeyword(keyword, songIndex, apiQ, 1, Math.min(12000, remaining));
                        if (result && result.url) {
                            audioData = result;
                            state.playbackQuality = userQ;
                            debugLog(`[播放] 酷狗音乐API成功 (音质: ${userQ}/${apiQ}，第 ${i + 1} 次尝试)`);
                            break;
                        }
                        kgConsecutiveFails++;
                    } catch (error) {
                        kgConsecutiveFails++;
                        debugLog(`[播放] 酷狗音质 ${apiQ} 失败: ${error.message}`);
                    }
                    if (kgConsecutiveFails >= 2) {
                        debugLog(`[播放] 酷狗连续 ${kgConsecutiveFails} 次取不到链接（大概率该源没这首歌），提前换源兜底`);
                        // 到这一步才是真的不试了、交给换源，提示才对得上实际动作
                        showNotification('该源取不到链接，正在换源…', 'warning');
                        break;
                    }
                }
            } else if (song.source === "xima") {
                // 喜马拉雅使用新API
                debugLog(`[播放] 喜马拉雅使用新API获取音频`);
                if (song.isXimaTrack && song.url_id) {
                    // 展开后的音轨：url_id就是直接音频链接
                    audioData = { url: song.url_id, br: 128, size: 0, apiSource: "xima_api", picture: song.pic_url };
                    debugLog(`[播放] 喜马拉雅音轨直链成功`);
                } else {
                    // 专辑：通过url_id中的关键词+专辑索引获取音频
                    const parts = (song.url_id || "").split("|||");
                    if (parts.length === 2) {
                        const ximaKeyword = decodeURIComponent(parts[0]);
                        const albumIndex = parseInt(parts[1], 10);
                        const result = await API_XIMA.getTrackUrlByAlbumIndex(ximaKeyword, albumIndex);
                        if (result && result.url) {
                            audioData = result;
                            debugLog(`[播放] 喜马拉雅API成功`);
                        } else {
                            debugLog(`[播放] 喜马拉雅专辑接口未返回地址（keyword=${ximaKeyword}, index=${albumIndex}）`);
                        }
                    } else {
                        // 结构不合法时给出可查的线索，避免只看到"无法获取音频"
                        debugLog(`[播放] 喜马拉雅 url_id 结构不合法（期望"关键词|||序号"）：${String(song.url_id).slice(0, 80)}`);
                    }
                }
            } else {
                // 网易云使用GD Studio API
                debugLog(`[播放] 尝试获取音频: ${song.source}`);
                const gdSource = song.source || "netease";
                
                // 串行尝试音质（不要并发）：GD 对突发并发会甩 503
                //（实测并发 4 个必中 1 个 503；并发 ≤3 与顺序请求都不中），
                // 而且并发会让"最终采用哪个音质"变得不确定。拿到第一个成功就停。
                const gdDeadline = Date.now() + 12000;
                for (const q of qualitiesToTry) {
                    const remaining = gdDeadline - Date.now();
                    if (remaining <= 1000) {
                        debugLog('[播放] GD 取链已超时（12s），停止重试音质');
                        break;
                    }
                    try {
                        const gdUrl = `${API_CONFIG.primary.baseUrl}?types=url&id=${song.id}&source=${gdSource}&br=${q}`;
                        // 走统一的 GD 通道（直连优先 + 代理兜底，内部对 5xx 会重试一次）
                        const data = await API.fetchJson(gdUrl, Math.min(8000, remaining));
                        if (data && data.url) {
                            audioData = data;
                            // 只记「这一首实际用了什么音质」，不改用户的偏好设置：
                            // 否则上游抖动一次降级到 128，就被 savePlayerState 永久记成 128。
                            state.playedQuality = q;
                            debugLog(`[播放] GD Studio成功 (音质: ${q})`);
                            break;
                        }
                    } catch (error) {
                        debugLog(`[播放] 音质 ${q} 取链失败: ${error.message}`);
                    }
                }
                
            }
            
            // 所选源取不到链 → 换源兜底（只影响播放，搜索仍按用户选的源）。
            // 换源成功后：audioData 用新源、歌曲对象记下 playedSource/fallback，
            // 列表里的 [源] 标记随即刷新成"实际在播的源"。
            if ((!audioData || !audioData.url) && song.source !== 'xima') {
                console.log('🔁 所选音源取不到播放地址，尝试换源兜底');
                const fallback = await tryPlayFromOtherSources(song, qualitiesToTry, 12000);
                if (fallback) {
                    audioData = fallback.data;
                    state.playedQuality = fallback.quality;
                    // 先记住旧源名字 —— adoptFallbackSource 会把 song.source 改成新源
                    const previousSourceName = getSourceShortName(song.source);
                    adoptFallbackSource(song, fallback);
                    debugLog(`[换源] ${previousSourceName} → ${getSourceShortName(fallback.source)}（音质 ${fallback.quality}）；已写回条目，下次直接走新源`);
                    showNotification(`${previousSourceName}取不到，已切到${getSourceShortName(fallback.source)}`, 'warning');
                    refreshSongSourceBadges(song);
                }
            }
        }
        
        if (!audioData || !audioData.url) {
            const errorMsg = `无法获取音频播放地址 (歌曲: ${song.name}, 歌手: ${song.artist}, 来源: ${song.source}, ID: ${song.id})。可能原因：1) 该歌曲在当前音乐源不可用 2) 版权限制 3) 音乐源暂时不可用`;
            throw new Error(errorMsg);
        }
        
        const originalAudioUrl = audioData.url;
        
        // 保存封面URL（妖狐API返回的picture/cover字段）
        // 注意：不将HTTP升级为HTTPS，因为酷我图片服务器(img1.kwcdn.kuwo.cn)不支持HTTPS
        // 封面URL会在 getPicUrl 中通过 buildAudioProxyUrl 走代理，避免混合内容问题
        if (audioData.picture) {
            song.pic_url = audioData.picture;
            debugLog(`[播放] 保存封面URL: ${song.pic_url.substring(0, 60)}...`);
        }
        
        // 妖狐API返回的音频URL：https 可直接播放；但**http 直链在 https 页面上必坏**，
        // 详见下面的候选排序逻辑
        const isYaohudSource = audioData.apiSource === "kuwo_api" || audioData.apiSource === "kugou_api";
        
        let proxiedAudioUrl, preferredAudioUrl;
        let candidateAudioUrls;
        
        if (isYaohudSource) {
            proxiedAudioUrl = buildAudioProxyUrl(originalAudioUrl);
            preferredAudioUrl = preferAudioHttpsUrl(originalAudioUrl);

            const originalIsHttp = /^http:\/\//i.test(originalAudioUrl);

            if (originalIsHttp) {
                // 妖狐源给的常是 http 直链（如 http://car-er.kuwo.cn/...mp3）。
                // 旧逻辑「页面是 https 就一律走同源 /proxy」代价太大：代理要多绕一趟 CF 函数
                // （含鉴权回查 D1）再回源，实测首包 871ms、慢时十几秒才出声；
                // 而 https 升级直连实测 206 / 首包 68ms（快一个数量级）。
                // 现在不论页面协议，统一「先试 https 升级直连，失败退代理」：
                //  · 证书主机名不匹配的 CDN（酷狗部分）实测 71ms 就 error，立即落到下一候选
                //  · https 页面上 http 候选会被混合内容拦掉，所以 http 原链只作为最后兜底
                //  · 候选循环逐个试、每个 4s 上限、失败自动下一个
                candidateAudioUrls = Array.from(
                    new Set([preferredAudioUrl, proxiedAudioUrl, originalAudioUrl].filter(Boolean))
                );
                debugLog(`[播放] 妖狐源 http 直链：https 直连优先，失败退同源代理`);
            } else {
                // 已经是 https 的直链（如 kw-er.kuwo.cn）：直连优先，代理兜底
                candidateAudioUrls = Array.from(
                    new Set([preferredAudioUrl, originalAudioUrl, proxiedAudioUrl].filter(Boolean))
                );
                debugLog(`[播放] 妖狐API来源，直连优先，代理兜底`);
            }
        } else {
            proxiedAudioUrl = buildAudioProxyUrl(originalAudioUrl);
            preferredAudioUrl = preferAudioHttpsUrl(originalAudioUrl);

            // https 直链优先、代理兜底：网易直链（m801.music.126.net）本身是 https，
            // 裸取就 200、不需要补 Referer，而经 /proxy 要多绕一趟 CF Worker
            //（实测同一首歌同一 Range：直连首包 68ms vs 代理 871ms，且代理路径十几秒才出声）。
            // http 直链保持原行为，仍由代理优先（混合内容/证书问题）。
            const directIsHttps = /^https:\/\//i.test(originalAudioUrl);
            // 白名单外的域名 buildAudioProxyUrl 只会把 http 升级成 https，不保证能通；
            // 这里额外挂一个"真的走 /proxy"的候选，升级失败时还有路可走。
            const rawProxyUrl = originalAudioUrl
                ? `/proxy?target=${encodeURIComponent(originalAudioUrl)}`
                : "";

            // ⚡️ iOS PWA 例外（2026-12-08 深扒历史提交后定论）：
            // 独立安装的 iOS PWA 在锁屏/后台里，**跨域音频请求会被节流甚至挂起**。
            // 证据链（三个提交前后对照，全部有原文可查）：
            //   · a8c336c 之前，https 页面上的音频候选**只有 /proxy 一条**（同源），
            //     那正是用户记忆里"能连续切歌"的版本；
            //   · a8c336c 为了提速改成 https 直连优先后，后台切歌就停（跨域被挂起）；
            //   · 5a6f328 把 iOS PWA 改回 /proxy 优先，用户实测又能连续切歌。
            // 同源请求走页面自己的域，后台不吃跨域限制；代价是每首多绕一层 Pages Functions
            //（直连首包 ~68ms vs 代理 ~871ms）。桌面浏览器与 Safari 标签页仍走直连，不受影响。
            let isIOSPWAForAudio = false;
            try {
                const ua = navigator.userAgent || '';
                const isIOS = /iPad|iPhone|iPod/.test(ua) ||
                    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
                const isStandalone = window.navigator.standalone === true ||
                    !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
                isIOSPWAForAudio = isIOS && isStandalone;
            } catch (e) {
                isIOSPWAForAudio = false;
            }

            const orderedAudioUrls = isIOSPWAForAudio
                ? [proxiedAudioUrl, preferredAudioUrl, originalAudioUrl, rawProxyUrl]
                : (directIsHttps
                    ? [preferredAudioUrl, originalAudioUrl, proxiedAudioUrl, rawProxyUrl]
                    : [proxiedAudioUrl, preferredAudioUrl, originalAudioUrl, rawProxyUrl]);
            candidateAudioUrls = Array.from(new Set(orderedAudioUrls.filter(Boolean)));

            if (isIOSPWAForAudio) {
                debugLog(`iOS PWA：音频走同源 /proxy 优先（后台不吃跨域节流）`);
            } else if (directIsHttps) {
                debugLog(`音频地址为 https 直链，直连优先、代理兜底`);
            } else if (proxiedAudioUrl && proxiedAudioUrl !== originalAudioUrl) {
                debugLog(`音频地址已通过代理转换为 HTTPS: ${proxiedAudioUrl}`);
            }
        }
        
        if (preferredAudioUrl !== originalAudioUrl && candidateAudioUrls.includes(preferredAudioUrl)) {
            debugLog(`音频地址由 HTTP 升级为 HTTPS: ${preferredAudioUrl}`);
        }
        
        const primaryAudioUrl = candidateAudioUrls[0] || originalAudioUrl;
        
        state.currentSong = song;
        state.currentAudioUrl = null;
        
        // 5. 柔性切换 (Soft Switch)
        player.removeAttribute('crossOrigin');
        player.setAttribute('playsinline', '');
        player.setAttribute('webkit-playsinline', '');
        
        let selectedAudioUrl = null;
        let lastAudioError = null;
        let usedFallbackAudio = false;
        for (const candidateUrl of candidateAudioUrls) {
            player.src = candidateUrl;
            state.currentAudioUrl = candidateUrl;
            player.load();
            
            try {
                await new Promise((resolve, reject) => {
                    let resolved = false;
                    const timer = setTimeout(() => {
                        if(!resolved) {
                            resolved = true;
                            reject(new Error('音频加载超时'));
                        }
                    // 单个候选的超时上限。正常直连首包 68ms（实测），4s 远够；
                    // 只在"连接黑洞"（TCP 连不上、挂住不回）时才吃满这个上限，
                    // 那种情况旧逻辑要等 10s 才换下一个候选。4s 保证最坏也能及时退到代理。
                    }, 4000);
                    
                    const done = (event) => {
                        if(!resolved) {
                            resolved = true;
                            clearTimeout(timer);
                            if (event && event.type === 'error') {
                                reject(new Error('音频加载错误'));
                            } else {
                                resolve();
                            }
                        }
                    };
                    
                    player.addEventListener('canplaythrough', done, { once: true });
                    player.addEventListener('canplay', done, { once: true });
                    player.addEventListener('loadeddata', done, { once: true });
                    player.addEventListener('loadedmetadata', done, { once: true });
                    player.addEventListener('error', done, { once: true });
                });
                selectedAudioUrl = candidateUrl;
                usedFallbackAudio = candidateUrl !== primaryAudioUrl && candidateAudioUrls.length > 1;
                break;
            } catch (error) {
                lastAudioError = error;
                console.warn('音频加载异常', error);
                
                if (candidateUrl === primaryAudioUrl && candidateAudioUrls.length > 1) {
                    debugLog('主音频地址加载失败，尝试使用备用地址');
                }
            }
        }
        
        if (!selectedAudioUrl) {
            throw lastAudioError || new Error('音频加载失败');
        }
        
        if (usedFallbackAudio) {
            debugLog(`已回退至备用音频地址: ${selectedAudioUrl}`);
            showNotification('主音频加载失败，已切换到备用音源', 'warning');
        }
        
        state.currentAudioUrl = selectedAudioUrl;
        
        // ⚡️ 预备状态：确保音量设置正确
        player.muted = false;
        player.volume = safeVolume;

        // 7. 恢复进度
        let targetTime = startTime;
        if (preserveProgress) {
            targetTime = state.currentList === "favorite" ? state.favoritePlaybackTime : state.currentPlaybackTime;
        }
        if (targetTime > 0) player.currentTime = targetTime;

        // 8. UI 更新
        if (isIOSPWA && isLockScreen) {
            state.needUpdateOnUnlock = true;
        } else {
            if (dom.albumCover) dom.albumCover.classList.add('loading');
            setTimeout(() => {
                debugLog(`开始更新歌曲信息: ${song.name} - ${song.source}`);
                updateCurrentSongInfo(song, { loadArtwork: true, updateBackground: true, immediate: true });
                setTimeout(() => { if (dom.albumCover) dom.albumCover.classList.remove('loading'); }, 300);
            }, 100);
        }
        
        // 9. 播放逻辑 (核心修复区)
        if (autoplay) {
            state.isPlaying = true;
            updatePlayPauseButton();
            if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';

            // ⚡️ 锁屏元数据必须【同步】且【早于】play() 设置（2026-12-08 真机实测）⚡️
            // iOS 在后台会把 play() 挂起很久、甚至一直不返回；原来这行写在 play() 成功之后，
            // 后台切歌时永远执行不到，表现就是「播完控件空掉、歌名不换」。
            // 两条坑都踩过：用 setTimeout 会排到 play() 之后；调下面那个 async 函数会卡在
            // 它内部的 await 取封面上。所以这里只用已知字段同步设一个立刻生效的，
            // 真封面交给末尾 500ms 那次（仅在确实播起来时才补）。
            if ('mediaSession' in navigator) {
                try {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: song.name || '未知歌曲',
                        artist: Array.isArray(song.artist) ? song.artist.join(', ') : (song.artist || '未知艺术家'),
                        album: song.album || '',
                        artwork: [{ src: window.location.origin + '/favicon.png', sizes: '512x512', type: 'image/png' }]
                    });
                } catch (e) { console.warn('锁屏元数据预设失败:', e); }
            }

            // ⚡️⚡️ 静音优先策略 ⚡️⚡️（2026-12-08 从最早实现 d37780a 恢复原版）
            // 原注释：「浏览器自动播放策略只允许静音音频自动播放。
            //          先静音播放，成功后再取消静音，确保自动播放成功。」
            // ⚠️ v46 我以"play() 本来就成功、不需要静音兜底"为由把它删了，
            //    但那样同时丢掉了它的另一个作用：**静音起步 → 播起来 → 放开音量**，
            //    这本身就是一次输出通道的重新打开（和后面的"硬件通道强制握手"是同一类手法，
            //    只是一个在起播时、一个在播稳之后）。
            // 两点收紧：静音窗口固定 100ms（原版值）；取消静音用 await 串在本函数里执行完，
            // 不挂在裸 setTimeout 上，避免被后台定时器节流拖成"一直静着"。
            const inBackground = document.visibilityState === 'hidden';
            try {
                player.muted = true;
                player.volume = safeVolume;
                if (window.__pwaDiagMark) window.__pwaDiagMark('playCalled');
                await player.play();
                if (window.__pwaDiagMark) window.__pwaDiagMark('playResolved');
                if (window.__pwaDiagMark) window.__pwaDiagMark(inBackground ? 'playBg' : 'playFg');
                await new Promise(r => setTimeout(r, 100));
                player.muted = false;
                if (window.__pwaDiagMark) window.__pwaDiagMark('unmuted');
                if (player.muted) {
                    // 兜一手：任何路径下把静音关掉，并记录一次「还静着」
                    if (window.__pwaDiagMark) window.__pwaDiagMark('wasMuted');
                    player.muted = false;
                }
                // 个别浏览器在"取消静音"这一步会把音频停下，兜一手
                if (player.paused && !player.ended && playInitiatedByUser) {
                    armResumeOnGesture();
                    showNotification("点击页面任意处继续播放", "error", 6000);
                }
            } catch (error) {
                if (window.__pwaDiagMark) window.__pwaDiagMark('playRejected');
                console.warn('静音播放也失败了:', error);
                // 最后手段：直接尝试一次
                try {
                    await player.play();
                    if (window.__pwaDiagMark) window.__pwaDiagMark('playFallbackOk');
                } catch (e) {
                    if (window.__pwaDiagMark) window.__pwaDiagMark('playFallbackFail');
                    console.error('自动播放彻底失败:', e);
                    state.isPlaying = false;
                    endPlayIntent();
                    updatePlayPauseButton();
                    // 手势过期被拒：接住下一次点击自动接着播，并说清情况
                    if (playInitiatedByUser && e && (e.name === "NotAllowedError" || String(e.message || "").includes("not allowed"))) {
                        armResumeOnGesture();
                        showNotification("浏览器拦截了自动播放，点一下页面任意处继续", "error", 6000);
                    }
                    if (isIOSPWA && window.solaraAudioGuard) {
                        // 软停：只降增益，不 close（close 会让锁屏控件回不来，见 guard.mute 注释）
                        setTimeout(() => window.solaraAudioGuard.mute(), 2000);
                    }
                }
            }

            // ⚡️⚡️ [核心修复 1] 硬件通道强制握手 ⚡️⚡️
            // 原版（d37780a）就有，窗口也是 50ms；这里只补了观测埋点。
            // 作用：播稳之后再抖一次静音，逼 iOS 重新打开音频输出通道。
            // ⚠️ 定时器必须登记（圆桌 DN6）：不登记的话，上一首的定时器会在下一首播放途中
            //    把 muted 置回 true，造成"播着播着突然没声"。playSong 开头已统一清一次。
            if (isIOS) {
                clearHwJitterTimers();
                state._hwJitterTimers.push(setTimeout(() => {
                    if (!player.src || player.paused) return;
                    player.muted = true;
                    player.volume = safeVolume;
                    state._hwJitterTimers.push(setTimeout(() => {
                        player.muted = false;
                        if (window.__pwaDiagMark) window.__pwaDiagMark('hwHandshake');
                        console.log('🔊 硬件通道强制握手完成');
                    }, 50));
                }, 100));
            }

            // ⚡️⚡️ 关于原版的「核心修复 2：播放成功后 3 秒停守卫」—— 这里**不恢复**，原因有据：
            //   真机对照（v57 读数：保活 none / 抖动后控件消失 / ended 后控件没回来）证明：
            //   守卫一旦退场，等 ended 之后 manageGuard 再想把它拉起来时，
            //   新建的 AudioContext 没有用户手势、一出生就是 suspended，占不住音频会话，
            //   于是「播完控件还在」这个能力就没了。
            //   而守卫常驻并不影响出声 —— 出声靠的是静音优先 + 硬件通道握手（都在上面）。
            //   ⇒ 保活全程常驻，只在回前台且真正空闲时由 manageGuard 收掉。

            // 只在确实播起来时才补真封面，避免播放失败后锁屏显示一首没在放的歌
            if (!player.paused) setTimeout(() => updateMediaMetadataForLockScreen(song), 500);

        } else {
            state.isPlaying = false;
            endPlayIntent();
            updatePlayPauseButton();
            // 用户主动暂停/不自动播：软停（降增益），保留上下文
            if (isIOSPWA && window.solaraAudioGuard) window.solaraAudioGuard.mute();
        }

        savePlayerState();
        setTimeout(() => loadLyrics(song), 1000);
        return true;

    } catch (error) {
        console.error("播放流程异常:", error);
        // 先收掉转圈，否则后面弹的失败提示会被"还在加载"的状态盖住
        endPlayIntent();
        state.isPlaying = false;
        updatePlayPauseButton();
        // 播放流程异常：软停（降增益），保留上下文 —— close 会让锁屏控件回不来
        if (isIOSPWA && window.solaraAudioGuard) window.solaraAudioGuard.mute();
        // 用户可见的失败提示
        const msg = error.message || "未知错误";
        if (msg.includes("超时")) {
            showNotification("加载超时，请检查网络或切换音源", "error");
        } else if (msg.includes("获取音频播放地址")) {
            // 上游（尤其妖狐的酷狗接口）是"随机失败"，重试多次仍失败时要说清是暂时性的
            showNotification("该音源暂时取不到播放地址（已重试多次），可换个音源或稍后再试", "error");
        } else {
            showNotification("播放失败，请稍后重试", "error");
        }
        return false;
    } finally {
        state._isPlayingSong = false;
    }
}

// 修复：播放歌曲函数 - 支持统一播放列表
function waitForAudioReady(player) {
    if (!player) return Promise.resolve();
    if (player.readyState >= 1) {
        return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
        const cleanup = () => {
            player.removeEventListener('loadedmetadata', onLoaded);
            player.removeEventListener('error', onError);
        };
        const onLoaded = () => {
            cleanup();
            resolve();
        };
        const onError = () => {
            cleanup();
            reject(new Error('音频加载失败'));
        };
        player.addEventListener('loadedmetadata', onLoaded, { once: true });
        player.addEventListener('error', onError, { once: true });
    });
}

function scheduleDeferredSongAssets(song, playPromise) {
    const run = () => {
        if (state.currentSong !== song) {
            return;
        }

        updateCurrentSongInfo(song, { loadArtwork: true, updateBackground: true });
        loadLyrics(song);
        state.audioReadyForPalette = true;
        attemptPaletteApplication();
    };

    const kickoff = () => {
        if (state.currentSong !== song) {
            return;
        }

        if (typeof window.requestAnimationFrame === "function") {
            window.requestAnimationFrame(() => {
                if (state.currentSong !== song) {
                    return;
                }

                if (typeof window.requestIdleCallback === "function") {
                    window.requestIdleCallback(() => {
                        if (state.currentSong !== song) {
                            return;
                        }
                        run();
                    }, { timeout: 600 });
                } else {
                    run();
                }
            });
        } else {
            window.setTimeout(run, 0);
        }
    };

    if (playPromise && typeof playPromise.finally === "function") {
        playPromise.finally(kickoff);
    } else {
        kickoff();
    }
}

// 修复：自动播放下一首 (带状态重置)
function handleAudioError(event) {
    const player = event.target;
    // 出错就把转圈收掉，退回三角，别让按钮一直假装在加载
    endPlayIntent();
    console.error('🎵 音频播放错误:', {
        errorCode: player.error.code,
        errorMessage: player.error.message,
        currentSong: state.currentSong,
        audioUrl: state.currentAudioUrl
    });
    
    // 针对酷我音乐的特殊处理已禁用
    /*
    if (state.currentSong && state.currentSong.source === 'kuwo') {
        console.error('🔍 酷我音乐播放失败，尝试直接使用 API 链接重新播放...');
        // 尝试重新构建音频 URL，可能需要调整 API 参数
        try {
            const quality = state.playbackQuality || '320';
            const audioUrl = API.getSongUrl(state.currentSong, quality);
            console.log('🔄 重新尝试酷我音乐 URL:', audioUrl);
            player.src = audioUrl;
            player.load();
            player.play();
        } catch (retryError) {
            console.error('❌ 酷我音乐重新播放也失败:', retryError);
        }
    }
    */
    
    // 重置播放状态
    state.isPlaying = false;
    updatePlayPauseButton();
    state._isPlayingSong = false;
}

function autoPlayNext() {
    console.log('🔄 触发自动连播...');

    // ⚡️⚡️ 2026-12-08 真机终局补丁：**用一段静音循环顶住会话，别让 <audio> 真的停下来**。
    //   真机顺序（用户全程盯着看）：播完 → 控件变成空白 → **紧接着整个消失**。
    //   原因：ended 之后 <audio> 停止，iOS 判定"该 app 没有音频在播" ⇒
    //     ① 立刻把锁屏元数据清成"未在播放"；② 随后连控件一并收走。
    //   这时再想 resume() 保活是无效的 —— 没有正在播放的媒体，iOS 不给会话。
    //   ⇒ 唯一可靠的办法是让"在播"这件事**从头到尾没有断过**：
    //     ended 的瞬间立刻把同一个 <audio> 切到一段**静音循环数据**继续播，
    //     会话于是始终有效，控件与歌名都留着；等下一首直链取回来，playSong 再换回真音频。
    //     （静音源是内联 data URI，不占网络、不占缓存，1 秒长度、loop 播放。）
    // 静音源用**内联 WAV**（不是 mp4）：8kHz / 8bit / 单声道 / 0.05 秒 / 采样值恒 128 = 绝对静音。
    // 444 字节，base64 592 字符，不占网络也不进缓存；配 loop 用，等于"一直在播但没声音"。
    const SILENT_LOOP = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';

    let lastKnownSong = state.currentSong || state._lastSongMeta || null;
    const rewriteMeta = () => {
        if (!lastKnownSong) return;
        try { updateMediaMetadataForLockScreen(lastKnownSong); } catch (e) { /* 忽略 */ }
    };

    // ① 先把元数据补一遍，并按 iOS 清空的节奏再补两次
    rewriteMeta();
    setTimeout(rewriteMeta, 250);
    setTimeout(rewriteMeta, 800);

    // ② 关键：把 <audio> 切到静音循环，让"正在播放"这件事不断档
    try {
        const p = dom.audioPlayer;
        if (p) {
            p.src = SILENT_LOOP;
            p.loop = true;
            p.muted = false;
            p.volume = 0.0001;   // 几乎无声，但保留一个有效音量，避免被判成静音播放
            p.play().catch(() => { /* 后台可能被拒，交给下一首直接播放 */ });
        }
    } catch (e) { /* 忽略 */ }

    try {
        if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
    } catch (e) { /* 忽略 */ }

    // ⚡️⚡️ 更要紧的一步：把保活**立刻接回来**占住音频会话。
    //   <audio> 一 ended，它自己就不再持有会话了 —— 这就是"播完控件直接消失"的真正原因。
    //   播放期间我们是故意让保活挂起、把会话让给 <audio> 的（否则冻结的上下文会把它拖哑），
    //   所以这一刻必须由保活顶上，等下一首起播时 playSong 又会把它挂起让位。
    //   这样：播放中有声、播完到下一首之间的空档控件不丢。
    try {
        if (window.solaraAudioGuard) window.solaraAudioGuard.start();
    } catch (e) { /* 忽略 */ }

    // 强制重置播放锁，防止因为上一首结束时的状态错误导致无法切歌
    state._isPlayingSong = false;
    
    const mode = typeof getActivePlayMode === 'function' ? getActivePlayMode() : 'sequence';
    
    if (mode === "single") {
        if (dom.audioPlayer) {
            dom.audioPlayer.currentTime = 0;
            dom.audioPlayer.play().catch(console.warn);
        }
        return;
    }

    if (typeof playNext === 'function') {
        // 后台自动切歌后要做一次「硬件重同步」：pause()→currentTime+0.001→play()，
        // 强制 iOS 重新打开音频输出（本文件 :5319 的注释留着这条的历史）。
        //
        // ⚠️ 2026-12-08 真机教训：**不能挂在 playNext() 的 promise 上**。
        //    原来写的是 Promise.resolve(playNext()).then(...)，真机读数 `重同步 试0/成0/败0` ——
        //    playNext 里是一串异步取链（要联网拿下一首地址），那个 promise 根本走不到 then，
        //    整段逻辑等于没跑。所以改成「打标记 + 等 playing 事件再动手」：
        //    新歌真的要出声的那一刻才是重同步的正确时机。
        state._autoNextNeedsResync = document.visibilityState === 'hidden';
        playNext();
    }
    updatePlayPauseButton();
}

// 新歌真的要出声了（playing）之后，如果这一轮是后台自动切歌，就补一次硬件重同步。
// 由 audioPlayer 的 playing 监听调用（见 :4700 附近的监听器）。
function maybeResyncAfterAutoNext() {
    if (!state._autoNextNeedsResync) return;
    state._autoNextNeedsResync = false;
    if (window.__pwaDiagMark) window.__pwaDiagMark('resyncTry');
    // 稍等一拍，让 WebKit 把新流挂到音频会话上，再动它
    setTimeout(forceBackgroundAudioResync, 200);
}

// 后台「硬件重同步」：iOS 在后台不给新起的音频流输出声音
// （真机实测分界：锁屏前已在播的那首有声；播完自动切过来的那首只有进度、没声音）。
// 这一招是项目里原本就有、后被移除的做法（见 :5319 注释），现在只在后台切歌后调用一次。
// 代价是听感上会"顿一下"（pause→seek→play），换来的是新歌真的出声。
function forceBackgroundAudioResync() {
    const p = dom.audioPlayer;
    if (!p || !p.src) return;
    try {
        if (p.paused) {
            // 已经停着，说明是别的原因，直接试着播
            p.play().catch(console.warn);
            return;
        }
        const t = p.currentTime;
        p.pause();
        p.currentTime = t + 0.001;
        const pr = p.play();
        if (pr && typeof pr.then === 'function') {
            pr.then(() => {
                if (window.__pwaDiagMark) window.__pwaDiagMark('resyncOk');
                // 重同步顺手确保不静音（某些路径会给 muted 留个 true）
                if (p.muted) p.muted = false;
            }).catch((err) => {
                if (window.__pwaDiagMark) window.__pwaDiagMark('resyncFail');
                console.warn('硬件重同步失败:', err);
            });
        }
    } catch (err) {
        console.warn('硬件重同步异常:', err);
    }
}

// 修复：播放下一首 - 支持播放模式和统一播放列表
async function playNext() {
    if (state.currentList === "favorite") {
        const favorites = ensureFavoriteSongsArray();
        if (favorites.length === 0) {
            clearLyricsIfLibraryEmpty();
            return;
        }
        const mode = state.favoritePlayMode || "list";
        let nextIndex = state.currentFavoriteIndex;
        if (mode === "random") {
            nextIndex = Math.floor(Math.random() * favorites.length);
        } else if (mode === "list") {
            nextIndex = (state.currentFavoriteIndex + 1) % favorites.length;
        }
        if (mode !== "single") {
            state.currentFavoriteIndex = nextIndex;
        }
        return playFavoriteSong(state.currentFavoriteIndex);
    }

    let nextIndex = -1;
    let playlist = [];

    if (state.currentPlaylist === "playlist") {
        playlist = state.playlistSongs;
    } else if (state.currentPlaylist === "online") {
        playlist = state.onlineSongs;
    } else if (state.currentPlaylist === "search") {
        playlist = state.searchResults;
    }

    if (playlist.length === 0) {
        clearLyricsIfLibraryEmpty();
        return;
    }

    const mode = state.playMode || "list";
    if (mode === "random") {
        // 随机播放
        nextIndex = Math.floor(Math.random() * playlist.length);
    } else if (mode === "list") {
        // 列表循环
        nextIndex = (state.currentTrackIndex + 1) % playlist.length;
    } else if (mode === "single") {
        nextIndex = state.currentTrackIndex >= 0 ? state.currentTrackIndex : 0;
    }

    if (mode !== "single") {
        state.currentTrackIndex = nextIndex;
    }

    const targetIndex = mode === "single" ? state.currentTrackIndex : nextIndex;

    if (state.currentPlaylist === "playlist") {
        return playPlaylistSong(targetIndex);
    } else if (state.currentPlaylist === "online") {
        return playOnlineSong(targetIndex);
    } else if (state.currentPlaylist === "search") {
        return playSearchResult(targetIndex);
    }
}

// 修复：播放上一首 - 支持播放模式和统一播放列表
async function playPrevious() {
    if (state.currentList === "favorite") {
        const favorites = ensureFavoriteSongsArray();
        if (favorites.length === 0) {
            return;
        }
        const mode = state.favoritePlayMode || "list";
        let prevIndex = state.currentFavoriteIndex;
        if (mode === "random") {
            prevIndex = Math.floor(Math.random() * favorites.length);
        } else if (mode === "list") {
            prevIndex = state.currentFavoriteIndex - 1;
            if (prevIndex < 0) {
                prevIndex = favorites.length - 1;
            }
        }
        if (mode !== "single") {
            state.currentFavoriteIndex = prevIndex;
        }
        return playFavoriteSong(state.currentFavoriteIndex);
    }

    let prevIndex = -1;
    let playlist = [];

    if (state.currentPlaylist === "playlist") {
        playlist = state.playlistSongs;
    } else if (state.currentPlaylist === "online") {
        playlist = state.onlineSongs;
    } else if (state.currentPlaylist === "search") {
        playlist = state.searchResults;
    }

    if (playlist.length === 0) return;

    const mode = state.playMode || "list";
    if (mode === "random") {
        // 随机播放
        prevIndex = Math.floor(Math.random() * playlist.length);
    } else if (mode === "list") {
        // 列表循环
        prevIndex = state.currentTrackIndex - 1;
        if (prevIndex < 0) prevIndex = playlist.length - 1;
    } else if (mode === "single") {
        prevIndex = state.currentTrackIndex >= 0 ? state.currentTrackIndex : 0;
    }

    if (mode !== "single") {
        state.currentTrackIndex = prevIndex;
    }

    const targetIndex = mode === "single" ? state.currentTrackIndex : prevIndex;

    if (state.currentPlaylist === "playlist") {
        return playPlaylistSong(targetIndex);
    } else if (state.currentPlaylist === "online") {
        return playOnlineSong(targetIndex);
    } else if (state.currentPlaylist === "search") {
        return playSearchResult(targetIndex);
    }
}

// 修复：在线音乐播放函数
async function playOnlineSong(index) {
    const song = state.onlineSongs[index];
    if (!song) return;

    state.currentTrackIndex = index;
    state.currentPlaylist = "online";
    state.currentList = "playlist";

    try {
        await playSong(song);
        updateOnlineHighlight();
        updatePlayModeUI();
    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

// 修复：更新在线音乐高亮
function updateOnlineHighlight() {
    if (!dom.playlistItems) return;
    const playlistItems = dom.playlistItems.querySelectorAll(".playlist-item");
    playlistItems.forEach((item, index) => {
        if (state.currentPlaylist === "online" && index === state.currentTrackIndex) {
            item.classList.add("current");
        } else {
            item.classList.remove("current");
        }
    });
}

// 修复：加载歌词
async function loadLyrics(song) {
    // 如果是隐身模式，跳过歌词加载
    if (shouldUseStealthMode() && !state.forceUIUpdate) {
        console.log('🔒 隐身模式：跳过歌词加载');
        return;
    }
    
    // 喜马拉雅没有歌词，直接显示暂无歌词
    if (song.source === "xima") {
        debugLog(`[歌词] ${song.source} 源不支持歌词`);
        setLyricsContentHtml("<div>暂无歌词</div>");
        dom.lyrics.classList.add("empty");
        dom.lyrics.dataset.placeholder = "message";
        state.lyricsData = [];
        state.currentLyricLine = -1;
        return;
    }
    
    try {
        // 使用带兜底的歌词获取：GD源优先→网易云回退→暂无歌词
        const lyricResult = await API.getLyricWithFallback(song);
        
        if (lyricResult && lyricResult.lyric && lyricResult.lyric.trim()) {
            parseLyrics(lyricResult.lyric.trim());
            dom.lyrics.classList.remove("empty");
            dom.lyrics.dataset.placeholder = "default";
            debugLog(`歌词加载成功: ${state.lyricsData.length} 行`);
        } else {
            setLyricsContentHtml("<div>暂无歌词</div>");
            dom.lyrics.classList.add("empty");
            dom.lyrics.dataset.placeholder = "message";
            state.lyricsData = [];
            state.currentLyricLine = -1;
            debugLog("歌词加载失败: 无歌词数据");
        }
    } catch (error) {
        console.error("加载歌词失败:", error);
        
        // 离线时尝试从缓存加载
        try {
            const songId = song.id || song.url_id || song.lyric_id;
            if (songId) {
                const isCached = await AudioCache.isResourceCached(songId, 'lyric');
                if (isCached) {
                    const cachedUrl = AudioCache.getResourceUrl(songId, 'lyric');
                    debugLog(`[缓存] 从本地缓存加载歌词: ${cachedUrl}`);
                    const cachedResp = await fetch(cachedUrl);
                    const lyricData = await cachedResp.json();
                    
                    let lyricText = '';
                    if (typeof lyricData === 'string') {
                        lyricText = lyricData;
                    } else if (lyricData && lyricData.lyric) {
                        lyricText = lyricData.lyric;
                    } else if (lyricData && lyricData.data && lyricData.data.lyric) {
                        lyricText = lyricData.data.lyric;
                    } else if (lyricData && lyricData.lrc && lyricData.lrc.lyric) {
                        lyricText = lyricData.lrc.lyric;
                    } else if (lyricData && lyricData.content) {
                        lyricText = lyricData.content;
                    }
                    
                    if (lyricText && lyricText.trim()) {
                        parseLyrics(lyricText.trim());
                        dom.lyrics.classList.remove("empty");
                        dom.lyrics.dataset.placeholder = "default";
                        debugLog(`[缓存] 缓存歌词加载成功: ${state.lyricsData.length} 行`);
                        return;
                    }
                }
            }
        } catch (cacheErr) {
            debugLog(`缓存歌词加载失败: ${cacheErr.message}`);
        }
        
        setLyricsContentHtml("<div>暂无歌词</div>");
        dom.lyrics.classList.add("empty");
        dom.lyrics.dataset.placeholder = "message";
        state.lyricsData = [];
        state.currentLyricLine = -1;
        debugLog(`歌词加载失败: ${error}`);
    }
}

// 修复：解析歌词
function parseLyrics(lyricText) {
    const lines = lyricText.split('\n');
    const lyrics = [];

    lines.forEach(line => {
        const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/);
        if (match) {
            const minutes = parseInt(match[1]);
            const seconds = parseInt(match[2]);
            const milliseconds = parseInt(match[3].padEnd(3, '0'));
            const time = minutes * 60 + seconds + milliseconds / 1000;
            const text = match[4].trim();

            if (text) {
                lyrics.push({ time, text });
            }
        }
    });

    state.lyricsData = lyrics.sort((a, b) => a.time - b.time);
    displayLyrics();
    debugLog(`解析歌词完成: ${state.lyricsData.length} 行`);
}

function setLyricsContentHtml(html) {
    if (dom.lyricsContent) {
        dom.lyricsContent.innerHTML = html;
    }
    if (dom.mobileInlineLyricsContent) {
        dom.mobileInlineLyricsContent.innerHTML = html;
    }
}

function clearLyricsContent() {
    setLyricsContentHtml("");
    state.lyricsData = [];
    state.currentLyricLine = -1;
    if (isMobileView) {
        closeMobileInlineLyrics({ force: true });
    }
}

function clearLyricsIfLibraryEmpty() {
    const playlistEmpty = !Array.isArray(state.playlistSongs) || state.playlistSongs.length === 0;
    const favoritesEmpty = !Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0;
    if (!playlistEmpty || !favoritesEmpty) {
        return;
    }

    const player = dom.audioPlayer;
    const hasActiveAudio = Boolean(player && player.src && !player.ended && !player.paused);
    if (hasActiveAudio) {
        return;
    }

    clearLyricsContent();
    if (dom.lyrics) {
        dom.lyrics.classList.add("empty");
        dom.lyrics.dataset.placeholder = "default";
    }
}

// 修复：显示歌词
function displayLyrics() {
    const lyricsHtml = state.lyricsData.map((lyric, index) =>
        `<div data-time="${lyric.time}" data-index="${index}">${lyric.text}</div>`
    ).join("");
    setLyricsContentHtml(lyricsHtml);
    if (dom.lyrics) {
        dom.lyrics.dataset.placeholder = "default";
    }
    if (state.isMobileInlineLyricsOpen) {
        syncLyrics();
    }
}

// 修复：同步歌词
function syncLyrics() {
    if (state.lyricsData.length === 0) return;

    const currentTime = dom.audioPlayer.currentTime;
    let currentIndex = -1;
    // 歌词提前0.5秒聚焦
    const advanceTime = 0.5;

    for (let i = 0; i < state.lyricsData.length; i++) {
        if (currentTime + advanceTime >= state.lyricsData[i].time) {
            currentIndex = i;
        } else {
            break;
        }
    }

    if (currentIndex !== state.currentLyricLine) {
        state.currentLyricLine = currentIndex;

        const lyricTargets = [];
        if (dom.lyricsContent) {
            lyricTargets.push({
                elements: dom.lyricsContent.querySelectorAll("div[data-index]"),
                container: dom.lyricsScroll || dom.lyrics,
            });
        }
        if (dom.mobileInlineLyricsContent) {
            lyricTargets.push({
                elements: dom.mobileInlineLyricsContent.querySelectorAll("div[data-index]"),
                container: dom.mobileInlineLyricsScroll || dom.mobileInlineLyrics,
                inline: true,
            });
        }

        lyricTargets.forEach(({ elements, container, inline }) => {
            elements.forEach((element, index) => {
                if (index === currentIndex) {
                    element.classList.add("current");
                    const shouldScroll = !state.userScrolledLyrics && (!inline || state.isMobileInlineLyricsOpen);
                    if (shouldScroll) {
                        scrollToCurrentLyric(element, container);
                    }
                } else {
                    element.classList.remove("current");
                }
            });
        });
    }
}

// 新增：滚动到当前歌词 - 修复居中显示问题
function scrollToCurrentLyric(element, containerOverride) {
    const container = containerOverride || dom.lyricsScroll || dom.lyrics;
    if (!container || !element) {
        return;
    }
    const containerHeight = container.clientHeight;
    const elementRect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // 计算元素在容器内部的可视位置，避免受到 offsetParent 影响
    const elementOffsetTop = elementRect.top - containerRect.top + container.scrollTop;
    const elementHeight = elementRect.height;

    // 目标滚动位置：让当前歌词的中心与容器中心对齐
    const targetScrollTop = elementOffsetTop - (containerHeight / 2) + (elementHeight / 2);

    const maxScrollTop = container.scrollHeight - containerHeight;
    const finalScrollTop = Math.max(0, Math.min(targetScrollTop, maxScrollTop));

    if (Math.abs(container.scrollTop - finalScrollTop) > 1) {
        if (typeof container.scrollTo === "function") {
            container.scrollTo({
                top: finalScrollTop,
                behavior: 'smooth'
            });
        } else {
            container.scrollTop = finalScrollTop;
        }
    }

}

// 修复：下载歌曲 - 使用Blob URL，确保触发下载而非新窗口播放
// ============================================================
// 最终稳妥版下载函数：支持JSON响应和直接下载
// ============================================================
async function downloadSong(song, quality = "320") {
    try {
        showNotification("正在准备下载...");

        let realUrl = null;

        // 统一使用与播放相同的API获取音频地址，确保"能听就能下载"
        const audioData = await API.getAudioUrlWithFallback(song, quality);
        if (audioData && audioData.url) realUrl = audioData.url;

        if (realUrl) {
            const proxiedAudioUrl = buildAudioProxyUrl(realUrl);
            const preferredAudioUrl = preferAudioHttpsUrl(realUrl);

            if (proxiedAudioUrl !== realUrl) {
                debugLog(`下载链接已通过代理转换为 HTTPS: ${proxiedAudioUrl}`);
            } else if (preferredAudioUrl !== realUrl) {
                debugLog(`下载链接由 HTTP 升级为 HTTPS: ${preferredAudioUrl}`);
            }

            const downloadUrl = proxiedAudioUrl || preferredAudioUrl || realUrl;

            const link = document.createElement("a");
            link.href = downloadUrl;
            const preferredExtension = quality === "999" || quality === "flac" || quality === "flac24bit" ? "flac" : quality === "740" ? "ape" : "mp3";
            const fileExtension = (() => {
                try {
                    const url = new URL(downloadUrl);
                    const pathname = url.pathname || "";
                    const match = pathname.match(/\.([a-z0-9]+)$/i);
                    if (match) {
                        return match[1];
                    }
                } catch (error) {
                    console.warn("无法从下载链接中解析扩展名:", error);
                }
                return preferredExtension;
            })();
            const artistName = Array.isArray(song.artist) ? song.artist.join(", ") : (song.artist || "未知艺术家");
            const songName = song.name || "未知歌曲";
            const safeSongName = songName.replace(/[<>:\"/\\|?*]/g, '_').replace(/\s+/g, ' ');
            const safeArtistName = artistName.replace(/[<>:\"/\\|?*]/g, '_').replace(/\s+/g, ' ');
            link.download = `${safeSongName} - ${safeArtistName}.${fileExtension}`;
            link.target = "_blank";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showNotification("下载已开始", "success");
        } else {
            throw new Error("无法获取下载地址");
        }
    } catch (error) {
        console.error("下载失败:", error);
        showNotification("下载失败，请稍后重试", "error");
    }
}

// 通过Blob URL下载，用于处理跨域和IDM兼容性
async function downloadWithBlobUrl(url, filename, redirectCount = 0) {
    // 限制重定向次数，避免无限循环
    if (redirectCount > 5) {
        console.error('重定向次数过多，停止下载');
        return;
    }
    
    try {
        // 使用fetch获取音频数据
        const response = await fetch(url, {
            method: 'GET',
            mode: 'cors',  // 明确指定CORS模式
            headers: {
                'Accept': 'audio/*,application/octet-stream,*/*',
                // 添加一些常见的请求头来提高兼容性
                'Accept-Language': navigator.language || 'zh-CN',
                'Referer': window.location.href,
                'Origin': window.location.origin,
                'Sec-Fetch-Dest': 'audio',
                'Sec-Fetch-Mode': 'cors',
            },
            // 禁用缓存以避免问题
            cache: 'no-cache'
        });
        
        // 检查是否是重定向
        if (response.status >= 300 && response.status < 400) {
            const redirectUrl = response.headers.get('Location') || response.headers.get('location');
            if (redirectUrl) {
                console.log('发现重定向，使用新的URL:', redirectUrl);
                return await downloadWithBlobUrl(redirectUrl, filename, redirectCount + 1);
            }
        }
        
        if (!response.ok) {
            throw new Error(`下载失败: ${response.status} ${response.statusText}`);
        }
        
        // 检查响应类型
        const contentType = response.headers.get('content-type');
        console.log('响应内容类型:', contentType);
        
        // 如果响应是JSON（可能是API错误或重定向信息），需要特殊处理
        if (contentType && contentType.includes('application/json')) {
            let jsonData;
            try {
                jsonData = await response.json();
            } catch (jsonError) {
                console.warn('无法解析JSON响应:', jsonError);
                // 如果是302重定向但内容是HTML，尝试从headers获取location
                const location = response.headers.get('Location');
                if (location) {
                    console.log('从Location header获取重定向URL:', location);
                    return await downloadWithBlobUrl(location, filename, redirectCount + 1);
                }
                throw new Error('无法解析响应');
            }
            
            console.warn('API返回JSON响应而不是音频文件:', jsonData);
            
            // 检查是否有实际的音频URL
            if (jsonData.url) {
                console.log('从JSON响应中提取音频URL:', jsonData.url);
                return await downloadWithBlobUrl(jsonData.url, filename, redirectCount + 1);
            } else {
                throw new Error('API返回错误信息而非音频文件');
            }
        }
        
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        
        // 创建下载链接
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        link.style.display = 'none';
        link.rel = 'noopener noreferrer';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 清理blob URL以释放内存
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);  // 10秒后清理
        
        console.log(`✅ Blob URL下载完成，文件名: ${filename}`);
    } catch (error) {
        console.warn('Blob URL下载失败，回退到直接链接:', error.message);
        
        // 如果Blob方式失败，尝试直接链接方式
        try {
            // 使用iframe方式作为备选方案，以处理某些CORS限制
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = url;
            document.body.appendChild(iframe);
            
            // 一段时间后移除iframe以清理DOM
            setTimeout(() => {
                if (iframe.parentNode) {
                    iframe.parentNode.removeChild(iframe);
                }
            }, 1000);
            
            console.log(`✅ iframe下载触发，文件名: ${filename}`);
        } catch (fallbackError) {
            console.error('iframe下载也失败:', fallbackError);
            
            // 不再使用跳转到新窗口播放，而是显示错误信息
            console.log('所有下载方式都已尝试，如果未下载成功，请复制链接手动下载');
        }
    }
}

// 修复：移动端视图切换
function switchMobileView(view) {
    if (view === "playlist") {
        if (dom.showPlaylistBtn) {
            dom.showPlaylistBtn.classList.add("active");
        }
        if (dom.showLyricsBtn) {
            dom.showLyricsBtn.classList.remove("active");
        }
        dom.playlist.classList.add("active");
        dom.lyrics.classList.remove("active");
    } else if (view === "lyrics") {
        if (dom.showLyricsBtn) {
            dom.showLyricsBtn.classList.add("active");
        }
        if (dom.showPlaylistBtn) {
            dom.showPlaylistBtn.classList.remove("active");
        }
        dom.lyrics.classList.add("active");
        dom.playlist.classList.remove("active");
    }
    if (isMobileView && document.body) {
        document.body.setAttribute("data-mobile-panel-view", view);
        updateMobileClearPlaylistVisibility();
    }
}

// 修复：显示通知
// durationMs = 0 表示不自动隐藏（加载提示用，出结果时再主动收起）
let notificationTimer = null;

function showNotification(message, type = "success", durationMs = 3000) {
    const notification = dom.notification;
    if (!notification) return;
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add("show");

    // 连续提示时要顶掉上一条的定时器，否则旧定时器会把新提示提前收走
    if (notificationTimer) {
        clearTimeout(notificationTimer);
        notificationTimer = null;
    }
    if (durationMs > 0) {
        notificationTimer = setTimeout(() => {
            notification.classList.remove("show");
            notificationTimer = null;
        }, durationMs);
    }
}

function hideNotification() {
    const notification = dom.notification;
    if (!notification) return;
    if (notificationTimer) {
        clearTimeout(notificationTimer);
        notificationTimer = null;
    }
    notification.classList.remove("show");
}

// ================================================
// iOS 音频保活守卫 (最终版)
// ================================================
(function() {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    
    // 只在 iOS PWA 下运行
    if (!isIOS || !window.navigator.standalone) return;
    
    console.log('🛡️ 启动 iOS 音频保活守卫');
    
    let audioCtx = null;
    let oscillator = null;
    let guardInterval = null;
    // 保活增益节点提到模块级：面板要能在真机上现场切档位，不用反复装包
    let guardGain = null;
    // 可选增益档位（从小到大）。振荡器是 1Hz 次声波，人耳听不见，
    // 所以这里试的是「低到 iOS 不认」与「高到可能漏音」之间的分界，不是听感大小。
    const GUARD_GAINS = [0.000001, 0.00001, 0.0001, 0.001, 0.01];
    let guardGainIndex = 1;   // 默认 0.00001（比原来的 0.000001 高一档，先小步试）
    
    // 初始化一个极低功耗的静音守护进程
    function initGuard() {
        // 🛑 2026-12-08 三次真机对照后的最终结论（前两版判断各错一半，这里记清楚）：
        //  ① **保活确实在托住锁屏控件** —— v58 锁屏时有保活 ⇒ 控件在；
        //     v63 把保活整个停用 ⇒ 控件播完直接消失。所以不能停用。
        //  ② **但保活会拖累声音** —— v61 读数 `running 时12.5`，上下文被 iOS 静默挂起
        //     （state 仍写 running、时钟冻结），占着共享音频会话却不工作，<audio> 跟着失声。
        //  ③ **close() 会当场打掉控件** —— v62 用户点亮屏幕看到"封面出现后瞬间清空"。
        // ⇒ 结论：保活要**常驻**，但必须做两件事：
        //     a) 能自己发现"时钟冻结"并原地唤醒（见下面 guardInterval 的新逻辑）；
        //     b) 任何收尾都只 suspend()，**永不 close()**（见 stopGuard）。
        if (audioCtx) {
            // 复用已有上下文时要做两件事：
            //  ① 它可能正被 suspend 着（stopGuard 挂起的），要唤醒；
            //  ② ⚡️ **把增益恢复到档位** —— 真机血的教训（v65 读数：`保活 running 时1.6 增益 0`）：
            //     增益为 0 就等于没有任何声音输出，iOS 判定"该 app 没在播音频"，照样收走控件。
            //     上下文活着 ≠ 会话被占住，**必须真的在出声**。
            // 原来这里只 resume 就 return，等于"叫醒了一个哑巴"。
            if (audioCtx.state === 'suspended') {
                audioCtx.resume().catch(() => { /* 无手势时可能失败，交给 guardInterval 重试 */ });
            }
            if (guardGain) {
                try { guardGain.gain.value = GUARD_GAINS[guardGainIndex]; } catch (e) { /* 忽略 */ }
            }
            return;
        }
        
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        try {
            audioCtx = new AudioContext();
            
            // 创建振荡器
            oscillator = audioCtx.createOscillator();
            guardGain = audioCtx.createGain();
            
            // 设置极低频率和增益 (1Hz 次声波，人耳听不见，但硬件必须保持开启)
            oscillator.type = 'sine';
            oscillator.frequency.value = 1;
            guardGain.gain.value = GUARD_GAINS[guardGainIndex];
            
            oscillator.connect(guardGain);
            guardGain.connect(audioCtx.destination);
            
            oscillator.start();

            // ⚡️⚡️ 关键一行（2026-12-08 真机读数坐实）：新建的 AudioContext 在 iOS 上
            // **默认就是 suspended**，必须显式 resume() 才会真的开始跑。
            // 缺了它，上下文的状态会一直停在 suspended、currentTime 恒为 0，
            // 等于"假装挂了个守卫"——它不占任何音频会话，锁屏控件就没有东西托着。
            // 真机证据（v60 面板）：`保活 suspended 时0 振1 / 静音0 音量1.00`
            //   → 振荡器在、没静音、音量正常，但时钟 0 秒没走过一次。
            // 原版 AudioGuard.start() 里就有这句，我这份漏了。
            if (audioCtx.state === 'suspended') {
                audioCtx.resume().catch(e => console.warn('🛡️ 首次 resume 失败（可能需要手势）:', e));
            }

            console.log('🛡️ 音频保活守卫已启动');
            
            // ⚡️⚡️ 冻结自愈（2026-12-08 v61 真机坐实后加的）：只判 suspended 不够。
            //   iOS 在后台会把上下文**静默挂起**：state 照样报 running，但 currentTime 冻住不动。
            //   这种"半死不活"最坏 —— 它占着共享音频会话却不工作，<audio> 跟着没声
            //   （v61 读数：`保活 running 时12.5 振1`，整首无声，解锁才出声）。
            //   ⇒ 每 3 秒采样一次时钟：读数没动就原地 wake（suspend→resume 同一对象，
            //     **绝不 close、绝不重建**，避免 v55「重建 38」耗光名额的灾难）。
            let lastCtxTime = -1;
            let frozenHits = 0;
            guardInterval = setInterval(() => {
                if (!audioCtx) return;
                const st = audioCtx.state;
                if (st === 'suspended') {
                    audioCtx.resume().catch(() => { /* 后台无手势时可能失败，下一轮再试 */ });
                    return;
                }
                if (st === 'running') {
                    const now = audioCtx.currentTime;
                    if (lastCtxTime >= 0 && now === lastCtxTime) {
                        frozenHits++;
                        // 连续两次采样都没走 = 确认冻结，原地唤醒一次
                        if (frozenHits >= 2) {
                            frozenHits = 0;
                            if (window.__pwaDiagMark) window.__pwaDiagMark('guardWake');
                            audioCtx.suspend().then(() => audioCtx.resume()).catch(() => {});
                        }
                    } else {
                        frozenHits = 0;
                    }
                    lastCtxTime = now;
                }
            }, 3000);
            
        } catch (error) {
            console.error('🛡️ 音频保活守卫启动失败:', error);
        }
    }
    
    // 停止守卫
    function stopGuard() {
        // ⚠️ 原版 AudioGuard.stop() 的第一行就是 `if (!this.isActive) return;`，
        // 我这份漏掉了这条守卫（2026-12-08 真机踩到）：
        // 少了它，每次 manageGuard 判到"正在播、不需要守卫"都会再走一遍 stopGuard，
        // 而下面会 audioCtx.close() —— 在 iOS 上关掉 AudioContext 会打断正在播放的音频，
        // 真机现象就是「播了一半突然自动暂停、按播放没反应、控件闪白，解锁后才恢复」。
        // 补回来：已经全空就当作已停，直接返回（原版 `if (!isActive) return` 的等价物）。
        if (!audioCtx && !oscillator && !guardInterval) return;

        // ⚠️ 2026-12-08 修正：v59 这里曾加过"正在播放就拒绝关闭"的拦截，
        //   理由是"close 会打断 <audio>"。真机证明那个判断是错的：
        //   真正拖累 <audio> 的是**留在那里但被系统静默挂起的上下文**（会话被它占着却不工作），
        //   而播放中把保活彻底关掉，反而让 <audio> 独占总有会话、声音正常。
        //   ⇒ 拦截已移除，恢复"能停就真停"。
        //   （v57 那次"播一半自动暂停"的真凶后来查明是握手 setTimeout 跨歌残留，见 DN6。）
        if (window.__pwaDiagMark) window.__pwaDiagMark('stopReal');

        // ⚠️ **不要在这里把增益归 0**。曾经加过（想更保险地"静音"），结果真机读数是
        //   `保活 running 时1.6 增益 0` —— 上下文在跑、时钟在走，但零增益等于没有声音输出，
        //   iOS 判定"该 app 没在播音频"，锁屏控件照样被收走。
        //   挂起（suspend）本身就已经不出声了，不需要再手动归零；反过来，一旦归零，
        //   下次 initGuard 复用这个上下文时若不恢复增益，它就永远是个哑巴。
        if (audioCtx && audioCtx.state === 'running') {
            try {
                audioCtx.suspend().catch(() => { /* 忽略 */ });
            } catch (error) { /* 忽略 */ }
        }

        console.log('🛡️ 音频保活守卫已挂起（上下文与振荡器保留，可随时恢复）');
    }
    
    // 智能管理守卫状态
    function manageGuard() {
        const isLockScreen = document.visibilityState === 'hidden';
        // ⚠️ 取链/缓冲期间 audioPlayer.paused 为 true，**且首播时 src 可能还是空的**，
        // 所以 pendingPlay 必须独立于 src 判定，否则切歌那一下会被判成"没在播"
        // ⚠️ 圆桌 BN4：原来写成 `a && b || c`，靠运算符优先级碰巧对了，但语义含糊 ——
        // pendingPlay 是全局的，可能在别的歌上为 true，判断就会失真。
        // 显式写清：有 src 且没在暂停 = 正在播；或者这一轮正在等播放（pendingPlay）。
        const hasActiveAudio = !!dom.audioPlayer && !!dom.audioPlayer.src &&
                               (!dom.audioPlayer.paused || state.pendingPlay === true);

        // ⚠️ 2026-12-08 真机定论（v61 读数：保活 running 时12.5 振1，但整首没声，解锁才出声）：
        //   AudioContext 与 <audio> **共用同一个音频会话**。保活一旦被 iOS 静默挂起
        //   （state 仍写 running、时钟却冻结在十几秒），整个会话跟着失效 ⇒ <audio> 也没声。
        //   这就是「常驻保活 = 全程无声」的真正原因，也解释了用户观察到的负相关：
        //     保活不存在 → <audio> 独占会话 → 有声，但控件留不住
        //     保活真在跑 → 有声 + 控件在
        //     保活半死不活（被挂起）→ 会话失效 → 没声，控件也只剩空壳
        //   ⇒ 结论：**播放期间保活必须彻底退场，把会话还给 <audio>**；
        //      只在「没在播放」的空档里挂它，用来托住锁屏控件与 metadata。
        if (hasActiveAudio) {
            if (audioCtx) stopGuard();
            return;
        }

        if (isLockScreen) {
            // 播完/暂停 且 锁屏：挂保活占位，让锁屏控件和歌名有东西托着
            initGuard();
            if (guardGain) { try { guardGain.gain.value = GUARD_GAINS[guardGainIndex]; } catch (e) { /* 忽略 */ } }
            return;
        }

        // 前台且没在播：彻底收掉，不留半死的上下文拖累下一次播放
        if (audioCtx) stopGuard();
    }

    // iOS 需要用户交互才能启动 AudioContext。
    // ⚡️ 2026-12-08 真机修正：原来这里只管 initGuard，而 initGuard 里
    // `if (audioCtx) return` 会直接返回、**不会唤醒已存在但 suspended 的上下文**；
    // 而且它执行一次就把监听移除了，之后再被系统挂起就永远没机会唤醒。
    // 现在：每次点击/触摸都尝试唤醒（resume 本身几乎无开销），监听常驻。
    const activate = () => {
        initGuard();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(e => console.warn('🛡️ 手势唤醒守卫失败:', e));
        }
    };
    
    document.addEventListener('click', activate);
    document.addEventListener('touchstart', activate);
    // 额外：手指抬起也算一次手势窗口，别放过
    document.addEventListener('touchend', activate);
    
    // 延迟初始检查
    setTimeout(() => {
        manageGuard();
    }, 2000);
    
    // 监听页面可见性变化
    document.addEventListener('visibilitychange', manageGuard);
    
    // 监听音频状态变化
    if (dom.audioPlayer) {
        dom.audioPlayer.addEventListener('play', () => {
            setTimeout(manageGuard, 500);
        });
        
        dom.audioPlayer.addEventListener('pause', () => {
            setTimeout(manageGuard, 1000);
        });
        
        dom.audioPlayer.addEventListener('ended', () => {
            setTimeout(manageGuard, 1500);
        });
    }
    
    // 暴露给全局，方便调试
    window.solaraAudioGuard = {
        start: initGuard,
        stop: stopGuard,
        // ⚡️ 软停（2026-12-08 圆桌 D2/A2 之后新增）：只把增益降到 0 让它空转，
        // 上下文与振荡器全部保留。播放失败 / 用户暂停时走这个，不走 close ——
        // close 掉之后，再锁屏新建的上下文没有用户手势、一出生就是 suspended，
        // 占不住音频会话，锁屏控件就回不来了。
        mute: () => {
            if (!audioCtx) return;
            if (guardGain) { try { guardGain.gain.value = 0; } catch (e) { /* 忽略 */ } }
            if (window.__pwaDiagMark) window.__pwaDiagMark('guardMute');
        },
        // 从软停恢复（真音量为 0 时把原档位放回去）
        unmute: () => {
            if (!audioCtx) return;
            if (guardGain) { try { guardGain.gain.value = GUARD_GAINS[guardGainIndex]; } catch (e) { /* 忽略 */ } }
        },
        status: () => ({
            isActive: !!audioCtx,
            contextState: audioCtx ? audioCtx.state : 'none',
            // 振荡器是不是真在跑 + 它的时钟走没走 —— 用来区分「保活挂着但没出声」和「保活根本没跑」
            oscRunning: !!oscillator,
            contextTime: audioCtx ? Math.round(audioCtx.currentTime * 10) / 10 : 0,
            gain: guardGain ? guardGain.gain.value : (GUARD_GAINS[guardGainIndex] || 0),
            gainIndex: guardGainIndex,
            gainSteps: GUARD_GAINS,
            lockScreen: document.visibilityState === 'hidden',
            hasAudio: dom.audioPlayer ? !!dom.audioPlayer.src : false
        }),
        // 真机现场调档：面板点一下换一档，避免为了试一个数字反复装包
        setGain: (v) => {
            const i = GUARD_GAINS.indexOf(v);
            if (i >= 0) guardGainIndex = i;
            if (guardGain) guardGain.gain.value = v;
            console.log('🛡️ 保活增益设为', v);
            return v;
        },
        nextGain: () => {
            guardGainIndex = (guardGainIndex + 1) % GUARD_GAINS.length;
            const v = GUARD_GAINS[guardGainIndex];
            if (guardGain) guardGain.gain.value = v;
            console.log('🛡️ 保活增益切到', v);
            return v;
        }
    };
})();

// ================================================
// 🩺 PWA 播放诊断埋点（2026-12-08 · 纯观测，不改业务逻辑）
// 目的：真机定位「锁屏播完一首就停」断在哪一环。
// 手法：只挂事件监听 + 自己数 1 秒 tick，**不碰播放与保活的任何代码**。
// 读数：解锁后看屏幕左下角那块，把四行数字念出来即可。
// 验证完成后把本段整段删除，不留痕迹。
// ================================================
(function initPlaybackDiagnostics() {
    const isIOSLike = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!isIOSLike) return;

    const KEY = 'al_diag_v1';
    const st = {
        guardStart: 0,    // 保活启动次数（1 秒采样，快速启停可能漏计，仅作参考）
        guardStop: 0,     // 保活停止次数（同上）
        guardOnTicks: 0,  // 保活处于活跃状态的采样秒数（这个口径不受采样盲区影响）
        ticks: 0,         // 本模块自己的 1 秒心跳总数
        hiddenTicks: 0,   // 本次锁屏期间累计的心跳数（核心证据：后台定时器还跑不跑）
        ended: 0,         // audio 的 ended 是否触发
        playing: 0,       // audio 真的开始出声的次数
        playError: 0,     // audio 报错次数
        waitCount: 0,     // waiting（缓冲/加载）次数
        hiddenCount: 0,   // 进入后台次数
        visibleCount: 0   // 回到前台次数
    };

    try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
            const o = JSON.parse(raw);
            if (o && o.st) Object.assign(st, o.st);
        }
    } catch (e) {}

    let saveAt = 0;
    let guardOn = false;

    // 供业务代码埋点（playSong 里调用）。未 boot 时也能安全调用：
    // render/save 是函数声明，会提升；bodyEl 为 null 时 render 自己会返回。
    window.__pwaDiagMark = function (name) {
        if (typeof name !== 'string') return;
        st[name] = (st[name] || 0) + 1;
        render();
        save(true);
    };
    function save(force) {
        const now = Date.now();
        if (!force && now - saveAt < 5000) return;
        saveAt = now;
        try { localStorage.setItem(KEY, JSON.stringify({ st: st, v: 1 })); } catch (e) {}
    }

    let panel = null;
    let bodyEl = null;
    let collapsed = false;

    function render() {
        if (!bodyEl) return;
        if (collapsed) {
            bodyEl.textContent = '诊断 ' + st.ticks + ' · 保活' + st.guardStart + ' · ended' + st.ended;
            return;
        }
        bodyEl.textContent =
            '保活 启' + st.guardStart + '/停' + st.guardStop + '（活跃 ' + st.guardOnTicks + ' 秒）\n' +
            'tick ' + st.ticks + '（锁屏内 ' + st.hiddenTicks + '）\n' +
            'ended ' + st.ended + ' · playing ' + st.playing + ' · 出错 ' + st.playError + '\n' +
            'play 调' + (st.playCalled || 0) + '/成' + (st.playResolved || 0) + '/拒' + (st.playRejected || 0) +
            '（后' + (st.playBg || 0) + '/前' + (st.playFg || 0) + '）\n' +
            // 后台硬件重同步：试/成/败 —— 用来确认这招有没有真的被触发、有没有真的播起来
            '重同步 试' + (st.resyncTry || 0) + '/成' + (st.resyncOk || 0) + '/败' + (st.resyncFail || 0) + '\n' +
            // 握手 = 硬件通道强制握手；重建 = 上下文重建次数；退场 = 守卫真正收掉；
            // 解静 = 静音起步后放开；实停 = 守卫被真正 close 的次数（播放中会退场，所以会涨）
            '握手 ' + (st.hwHandshake || 0) + ' · 重建 ' + (st.ctxStalled || 0) +
            ' · 退场 ' + (st.guardHandoff || 0) + ' · 解静 ' + (st.unmuted || 0) +
            ' · 实停 ' + (st.stopReal || 0) + '\n' +
            '锁屏 ' + st.hiddenCount + ' 次 / 解锁 ' + st.visibleCount + ' 次\n' +
            '视口 ' + window.innerHeight + '/' + document.documentElement.clientHeight +
            '/' + screen.height + '/' + (window.visualViewport ? Math.round(window.visualViewport.height) : 0) + '\n' +
            guardLine();
    }

    // 保活实况：会话状态 + 振荡器跑没跑 + 音频元素自身的静音/音量
    // 用来区分「保活挂着却没出声」「保活根本没跑」「被静音了」三种完全不同的病
    function guardLine() {
        let g = {};
        try {
            if (window.solaraAudioGuard && window.solaraAudioGuard.status) g = window.solaraAudioGuard.status();
        } catch (e) { /* 忽略 */ }
        const ap = document.getElementById('audioPlayer');
        return '保活 ' + (g.contextState || 'none') +
            ' 时' + (g.contextTime == null ? '?' : g.contextTime) +
            ' 振' + (g.oscRunning ? 1 : 0) +
            ' / 静音' + (ap ? (ap.muted ? 1 : 0) : '?') +
            ' 音量' + (ap && typeof ap.volume === 'number' ? ap.volume.toFixed(2) : '?') + '\n' +
            '增益 ' + (g.gain == null ? '?' : g.gain) +
            '（' + ((g.gainIndex == null ? 0 : g.gainIndex) + 1) + '/5）点下面按钮换档';
    }

    function bump(name) {
        st[name] = (st[name] || 0) + 1;
        render();
        save();
    }

    function boot() {
        // 幂等：重复注入 / 缓存双加载时不许叠加监听与面板
        if (window.__pwaDiagBooted || document.getElementById('pwa-diag')) return;
        window.__pwaDiagBooted = true;

        const audio = document.getElementById('audioPlayer');
        if (audio) {
            audio.addEventListener('ended', function () { bump('ended'); });
            audio.addEventListener('playing', function () { bump('playing'); });
            audio.addEventListener('error', function () { bump('playError'); });
            audio.addEventListener('waiting', function () { bump('waitCount'); });
        }

        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'hidden') {
                st.hiddenCount += 1;
                st.hiddenTicks = 0;           // 每次进后台重新计数
            } else {
                st.visibleCount += 1;
            }
            render();
            save(true);
        });

        // 自己数心跳：锁屏期间这个数还在涨 = 后台定时器没被冻结
        setInterval(function () {
            st.ticks += 1;
            if (document.visibilityState === 'hidden') st.hiddenTicks += 1;
            // 顺带观测保活开关状态变化（只读 status，不调用 start/stop）
            try {
                var g = window.solaraAudioGuard;
                var active = !!(g && typeof g.status === 'function' && g.status().isActive);
                if (active) { st.guardOnTicks += 1; }
                if (active && !guardOn) { st.guardStart += 1; }
                if (!active && guardOn) { st.guardStop += 1; }
                guardOn = active;
            } catch (e) {}
            render();
            save();
        }, 1000);

        panel = document.createElement('div');
        panel.id = 'pwa-diag';
        panel.style.cssText =
            'position:fixed;left:8px;bottom:120px;z-index:2147483646;' +
            'font:11px/1.4 -apple-system,Menlo,monospace;color:#fff;' +
            'background:rgba(0,0,0,0.62);padding:6px 8px;border-radius:8px;' +
            'white-space:pre;max-width:64vw;overflow:hidden;' +
            'border:1px solid rgba(255,255,255,0.18)';
        bodyEl = document.createElement('div');
        panel.appendChild(bodyEl);
        panel.addEventListener('click', function () {
            collapsed = !collapsed;
            render();
        });
        // 保活增益换档按钮（2026-12-08 修正）：原本想用面板双击切换，但 iOS 上双击被
        // "双击缩放"手势吞掉，事件根本传不到页面（真机反馈：双击没反应）。改成明确按钮。
        // 按钮挂在 panel 上而不是 bodyEl 里，所以每次 render() 重写文本不会把它清掉。
        const gainBtn = document.createElement('div');
        gainBtn.id = 'pwa-diag-gain';
        gainBtn.style.cssText =
            'margin-top:5px;padding:4px 8px;border-radius:6px;text-align:center;' +
            'background:rgba(255,255,255,0.26);cursor:pointer';
        gainBtn.textContent = '换保活档位';
        gainBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();   // 别让面板的折叠逻辑吃到这一下
            ev.preventDefault();
            try {
                if (window.solaraAudioGuard && window.solaraAudioGuard.status) {
                    const before = window.solaraAudioGuard.status().gain;
                    const v = window.solaraAudioGuard.nextGain
                        ? window.solaraAudioGuard.nextGain()
                        : null;
                    console.log('换档:', before, '->', v);
                } else {
                    console.warn('保活守卫未就绪，换档无效');
                }
                render();
            } catch (e) {
                console.warn('换档失败:', e);
            }
        });
        panel.appendChild(gainBtn);
        document.body.appendChild(panel);
        render();

        window.__pwaDiag = st;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        setTimeout(boot, 0);
    }
})();

// ================================================
// 📦 PWA: 注册 Service Worker
// ================================================
async function registerSW() {
    if (!('serviceWorker' in navigator)) return null;
    try {
        const reg = await navigator.serviceWorker.register('/service-worker.js', { scope: '/' });
        debugLog(`[PWA] Service Worker 注册成功 (${reg.active ? '激活' : '等待中'})`);

        // 新 SW 接管后自动刷一次（2026-12-08）
        // 痛点：iOS PWA 冷启动时，页面早就用**旧缓存**的 JS 跑完了，SW 才在后台换成新版，
        // 于是用户看到的一直是上一版的界面 —— 真机反馈「明明部署了新版，面板还显示旧文案」。
        // 以前的办法是"彻底关掉再开两次"，太容易漏。这里在 controllerchange 时自动 reload 一次。
        // ⚠️ 只在"当前没在播歌"时刷：正在放歌时刷新会打断音频，得不偿失（用户宁可用旧版听歌）。
        if (!window.__swReloadBound) {
            window.__swReloadBound = true;
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                try {
                    const ap = document.getElementById('audioPlayer');
                    if (ap && ap.src && !ap.paused) {
                        debugLog('[PWA] 新版本已就绪，但正在播放，暂不刷新');
                        return;
                    }
                } catch (e) { /* 忽略 */ }
                debugLog('[PWA] 检测到新版本已接管，自动刷新一次');
                location.reload();
            });
        }
        return reg;
    } catch (e) {
        console.warn('[PWA] Service Worker 注册失败:', e);
        return null;
    }
}

// ================================================
// 📦 PWA: 安装提示
// ================================================
let deferredPrompt = null;

function setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        // 显示安装按钮（如有）
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) installBtn.style.display = 'flex';
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        debugLog('[PWA] 已安装到桌面');
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) installBtn.style.display = 'none';
    });
}

// 触发安装弹窗
async function promptPwaInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    debugLog(`[PWA] 安装结果: ${result.outcome}`);
    deferredPrompt = null;
}

// ================================================
// 📦 音频缓存管理（通过 Service Worker 缓存到本地）
// ================================================
const AudioCache = {
    swReg: null,

    init(reg) {
        this.swReg = reg;
    },

    // 缓存一首歌的音频
    async cache(songId, audioUrl) {
        if (!this.swReg || !audioUrl) return false;
        try {
            return new Promise((resolve) => {
                const channel = new MessageChannel();
                const timeout = setTimeout(() => resolve(false), 15000);
                channel.port1.onmessage = (e) => {
                    clearTimeout(timeout);
                    resolve(e.data.success === true);
                };
                this.swReg.active.postMessage(
                    { type: 'CACHE_AUDIO', songId: String(songId), audioUrl },
                    [channel.port2]
                );
            });
        } catch (e) {
            console.warn('[AudioCache] 缓存失败:', e);
            return false;
        }
    },

    // 检查歌曲是否已缓存
    async isCached(songId) {
        if (!this.swReg || !this.swReg.active) return false;
        try {
            return new Promise((resolve) => {
                const channel = new MessageChannel();
                // 上限 1500ms 兜底：SW 正常回一次 Cache API 查询实测 5ms；
                // 以前是 5000ms，而 SW 那边用 event.source 回 MessageChannel（前端收不到），
                // 于是每播一首歌都白等满 5 秒才去取链 —— 这就是"点播放要等半天"的大头。
                // SW 已改成用 event.ports[0] 回；这里留 1500ms 是给 SW 冷启动/低端设备留余量
                // （不是 800ms：那对首次唤醒的 SW 偏紧，白白把缓存查询判成"未缓存"）。
                const timeout = setTimeout(() => resolve(false), 1500);
                channel.port1.onmessage = (e) => {
                    clearTimeout(timeout);
                    resolve(e.data.cached === true);
                };
                this.swReg.active.postMessage(
                    { type: 'CHECK_AUDIO_CACHE', songId: String(songId) },
                    [channel.port2]
                );
            });
        } catch (e) {
            return false;
        }
    },

    // 获取缓存的音频 URL（如果已缓存则返回本地URL，否则返回null）
    getCacheUrl(songId) {
        return `/cached-audio/${songId}`;
    },

    // 删除缓存的音频
    async remove(songId) {
        if (!this.swReg) return;
        try {
            this.swReg.active.postMessage({ type: 'DELETE_AUDIO_CACHE', songId: String(songId) });
        } catch (e) { /* 静默 */ }
    },

    // =============================================
    // 通用资源缓存（封面、歌词等）
    // =============================================

    // 缓存资源
    async cacheResource(resourceId, url, tag) {
        if (!this.swReg || !url) return false;
        try {
            return new Promise((resolve) => {
                const channel = new MessageChannel();
                const timeout = setTimeout(() => resolve(false), 15000);
                channel.port1.onmessage = (e) => {
                    clearTimeout(timeout);
                    resolve(e.data.success === true);
                };
                this.swReg.active.postMessage(
                    { type: 'CACHE_RESOURCE', resourceId: String(resourceId), url, tag },
                    [channel.port2]
                );
            });
        } catch (e) {
            return false;
        }
    },

    // 检查资源是否已缓存
    async isResourceCached(resourceId, tag) {
        if (!this.swReg) return false;
        try {
            return new Promise((resolve) => {
                const channel = new MessageChannel();
                const timeout = setTimeout(() => resolve(false), 5000);
                channel.port1.onmessage = (e) => {
                    clearTimeout(timeout);
                    resolve(e.data.cached === true);
                };
                this.swReg.active.postMessage(
                    { type: 'CHECK_RESOURCE_CACHE', resourceId: String(resourceId), tag },
                    [channel.port2]
                );
            });
        } catch (e) {
            return false;
        }
    },

    // 获取缓存的资源 URL
    getResourceUrl(resourceId, tag) {
        return `/cached-${tag}/${resourceId}`;
    },

    // 删除缓存的资源
    async removeResource(resourceId, tag) {
        if (!this.swReg) return;
        try {
            this.swReg.active.postMessage({ type: 'DELETE_RESOURCE_CACHE', resourceId: String(resourceId), tag });
        } catch (e) { /* 静默 */ }
    }
};

// ================================================
// 🚀 UI 优化：移除加载遮罩 (实现秒开)
// ================================================
function removeLoadingMask() {
    const mask = document.getElementById('app-loading-mask');
    if (mask) {
        mask.classList.add('loaded'); // 触发CSS淡出
        mask.style.pointerEvents = 'none'; // 确保点击穿透
        setTimeout(() => {
            if (mask.parentNode) mask.parentNode.removeChild(mask);
        }, 600);
    }
}

// ================================================
// 🏁 启动
// ================================================
document.addEventListener('DOMContentLoaded', async () => {
    // 1. 注册 Service Worker
    const swReg = await registerSW();
    AudioCache.init(swReg);
    setupInstallPrompt();
    
    // 2. 初始化播放器
    const player = dom.audioPlayer;
    if (player) {
        player.removeAttribute('crossOrigin');
        player.preload = "none";
        player.setAttribute('playsinline', '');
        player.setAttribute('webkit-playsinline', '');
        
        // 监控是否静音
        player.addEventListener('volumechange', () => {
             if(player.muted || player.volume === 0) console.warn('⚠️ 播放器变为静音状态');
        });
        
        player.addEventListener('canplaythrough', () => { player.preload = "auto"; }, { once: true });
    }
    
    // 3. 🚀 关键：JS加载完毕立即移除遮罩
    // 稍微延迟一点点，确保 CSS 渲染完成，避免界面闪烁
    setTimeout(removeLoadingMask, 100);
});

// 作为兜底，如果 load 事件触发（所有资源加载完），也尝试移除
window.addEventListener('load', () => setTimeout(removeLoadingMask, 200));

// ================================================
// 📜 播放列表"下面还有歌曲"玻璃质感箭头提示
//    列表溢出容器且未滚到底时淡入；滚到底/无溢出/面板隐藏时淡出。
//    歌词面板不需要（歌词随播放进度自动滚动）。点击箭头平滑向下翻一屏。
// ================================================
(function setupPlaylistScrollHints() {
    function bind(itemsId, hintId) {
        const hint = document.getElementById(hintId);
        if (!hint) return;
        const panel = hint.closest('.playlist');
        const scrollEl = panel ? panel.querySelector('.playlist-scroll') : null;
        if (!scrollEl) return;

        const update = () => {
            if (panel.hasAttribute('hidden') || panel.classList.contains('empty')) {
                hint.classList.remove('is-visible');
                hint.setAttribute('aria-hidden', 'true');
                return;
            }
            const remaining = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight;
            const overflowing = (scrollEl.scrollHeight - scrollEl.clientHeight) > 4;
            const show = overflowing && remaining > 8;
            hint.classList.toggle('is-visible', show);
            hint.setAttribute('aria-hidden', show ? 'false' : 'true');
        };
        const scheduleUpdate = () => requestAnimationFrame(update);

        scrollEl.addEventListener('scroll', update, { passive: true });
        hint.addEventListener('click', () => {
            scrollEl.scrollBy({ top: Math.max(120, scrollEl.clientHeight * 0.8), behavior: 'smooth' });
        });

        if (typeof MutationObserver === 'function') {
            const items = document.getElementById(itemsId) || scrollEl;
            new MutationObserver(scheduleUpdate).observe(items, { childList: true, subtree: true });
            new MutationObserver(scheduleUpdate).observe(panel, { attributes: true, attributeFilter: ['hidden', 'class'] });
        }
        if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver(scheduleUpdate);
            ro.observe(scrollEl);
            ro.observe(panel);
        }
        window.addEventListener('resize', scheduleUpdate, { passive: true });

        scheduleUpdate();
        setTimeout(update, 300);
    }

    function init() {
        bind('playlistItems', 'playlistScrollHint');
        bind('favoriteItems', 'favoriteScrollHint');
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
