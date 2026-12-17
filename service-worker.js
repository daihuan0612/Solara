// 小苹果Music - Service Worker
// 缓存策略：
//   - 静态资源 (CSS/JS) → 缓存优先
//   - 音频文件 (cached-audio) → 缓存优先
//   - API 请求 → 仅网络
//   - 其他 → 网络优先

const CACHE_NAMES = {
    // v28: 交叉审查修复（静态资源白名单、SSRF 目标守卫、会话票据改用过期+签名、
    //      搜索/存储并发与失败判定、CSS 焦点与层级修复）—— 改静态资源必须抬版本号，
    //      否则 cacheFirst 会一直发旧副本
    // v27: 调试台加「复制全部」（含 user-select 修复与胶囊自适应）；GD 通道修复（直连降级可自动恢复、
    //      试音质改串行、网易音频 https 直链优先）—— 改静态资源必须抬版本号，否则 cacheFirst 会一直发旧副本
    // v26: 封面取色再调——主色改取"封面占比最大的那种实际颜色"(有色像素按色相加权取众数,近黑白才回退中性);背景恢复成"有色中间调"(融入封面,不发灰不惨白),强调色仍固定可读明度
    // v67: ⛔ **iOS 后台连播实验整体回退**（2026-12-08，用户决定）。
    //      js/index.js 已退回 73b1007（实验开始前那版，9813 行 / 393 KB），
    //      保活守卫、硬件握手、静音循环、诊断面板等实验代码全部清除（hwHandshake /
    //      SILENT_LOOP / _hwJitterTimers / __pwaDiagMark 均为 0 处）。
    //      index.html 与 css/style.css 的白条修复**保留**（viewport-fit=cover 已移除）。
    //      结论文档见 接手文档-新会话先读这个.md 第 195 行；备忘 _tmp\iOS后台播放-结论文档.md。
    //      以后若 iOS 放开权限或找到更优解，从 73b1007 重新起算。    // v66: ⚡ 修掉「保活是哑巴」—— v65 真机读数 `保活 running 时1.6 振1 / 增益 0` 是关键：
    //      上下文活着、时钟在走，但增益被我设成 0，等于没有任何声音输出；
    //      iOS 判"该 app 没在播音频"，锁屏控件照样被收走。上下文活着 ≠ 会话被占住。
    //      ⇒ ① initGuard 复用已有上下文时，除了 resume 还要**把增益恢复到档位**
    //        （原来只 resume 就 return，等于"叫醒了一个哑巴"）；
    //        ② stopGuard 里删掉"增益归 0"——挂起本身就不出声，不需要再归零；
    //        归零之后若下一次复用不恢复，它就永远是哑的。    // v65: ⚡ 静音循环顶住会话 —— 真机看到"播完变成空白控件、紧接着消失"，说明
    //      ended 之后 <audio> 停止，iOS 判「没有音频在播」：先清元数据、再连控件一起收走。
    //      那一刻 resume() 保活是无效的（没有在播的媒体，iOS 不给会话）。
    //      ⇒ 唯一可靠办法是让"在播"这件事从头到尾不断档：ended 瞬间把同一个 <audio>
    //        切到一段内联静音 WAV（8kHz/8bit/0.05s/采样恒 128，loop）继续播，
    //        会话始终有效，控件与歌名都留着；下一首直链回来时 playSong 换回真音频
    //        并 `player.loop = false`（否则整首会无限循环）。
    //      另外：元数据在 ended 后按 iOS 清空的节奏补写多次（0 / 250 / 800ms），
    //        因为只写一次会被 iOS 自己那次清空覆盖掉。
    //      还存了 state._lastSongMeta，防止 state.currentSong 被清空后无从补写。    // v64: ⚡ 保活复活并改成「手持会话交接」—— v63 停用保活后控件播完直接消失，证明保活确实在托控件。
    //      三次真机对照把结论钉死了：
    //        v58 锁屏时有保活 ⇒ 控件在；v63 无保活 ⇒ 控件消失；
    //        v61 `running 时12.5` 整首无声 ⇒ 冻结的上下文会拖哑 <audio>；
    //        v62 封面出现→瞬间清空 ⇒ stopGuard 里的 close() 是打掉控件的元凶。
    //      ⇒ 四分五裂的取舍收敛成一条交接链：
    //        ① 播放中：stopGuard() 只 suspend()（**永不 close**），会话让给 <audio> ⇒ 有声；
    //        ② ended 瞬间：autoPlayNext 先重写锁屏元数据，再 solaraAudioGuard.start() 把保活接回来
    //           占住会话 ⇒ 控件与歌名不丢（<audio> 一 ended 就松手，这几秒没人占就没了）；
    //        ③ 下一首起播：playSong 再 suspend 让位，回到 ①。
    //        ④ guardInterval 由 10s 改 3s，并新增**冻结自愈**：state 报 running 但 currentTime
    //           两次采样不动 ⇒ 原地 suspend→resume 同一对象（guardWake 计数），绝不重建。
    //        ⑤ initGuard 复用时也会 resume —— 原来直接 return，导致"锁屏了想用守卫却叫不醒"。
    //      面板「实停」= 真正执行挂起的次数（应该随切歌增长）。    // v63: 🛑 **保活（AudioContext 振荡器）整体停用** —— 三轮真机证据的最终结论。
    //      ① v58：`保活 none`（根本没上下文）但**锁屏控件是在的** ⇒ 控件靠的是 <audio> 的
    //         MediaSession，不是 AudioContext。保活对"托住控件"没必要。
    //      ② v61：`保活 running 时12.5 振1` 却整首没声 ⇒ AudioContext 与 <audio> 共用会话，
    //         上下文被静默挂起后占着会话不工作，<audio> 跟着失声。保活拖累声音。
    //      ③ v62 真机（用户点亮屏幕观察到）：切歌瞬间封面正常出现，**紧接着控件被清空**
    //         ⇒ stopGuard() 里的 audioCtx.close() 让 iOS 判定"该 app 没在播音频"，
    //         当场清掉锁屏控件。保活在这里是破坏项。
    //      ⇒ 收益为零、坏处两样，所以 initGuard 开头直接 `if (true) return;` 停用，
    //        代码保留留档。正确结构：播放时 <audio> 独占会话；播完由 autoPlayNext
    //        重写锁屏元数据把控件与歌名保住。
    // v62: ⚡ 保活生命周期定论 —— **播放期间保活必须彻底退场**（v60 的"常驻"是错的）。
    //      真机证据（v61：`保活 running 时12.5 振1` 但整首没声、解锁才出声）：
    //      AudioContext 与 <audio> 共用同一个音频会话；保活一旦被 iOS 静默挂起
    //      （state 假装 running、时钟冻在十几秒），会话被它占着却不工作 ⇒ <audio> 也没声。
    //      这同时解释了用户观察到的负相关：保活不存在→有声但控件留不住；
    //      保活真在跑→有声+控件在；保活半死不活→没声+控件空壳。
    //      ⇒ ① manageGuard：正在播 → stopGuard()（把会话还给 <audio>）；
    //         没在播且锁屏 → initGuard() 占位托住控件；前台空闲 → stopGuard()。
    //        ② 撤掉 playSong 开头的 start()（它就是"播放期间挂着"的来源）。
    //        ③ 移除 v59 加的"播放中拒绝停止"拦截（那个判断是错的，真凶是 DN6 定时器）。
    //        ④ autoPlayNext 先重写当前歌的锁屏元数据 —— 否则播完到下一首起播那几秒，
    //          控件只剩空壳（真机："控件没丢，但显示未在播放"）。
    //      面板「拦停」改为「实停」（守卫被真正 close 的次数）。
    // v61: ⚡ 补上新 AudioContext 的首次 resume() —— 真机读数（保活 suspended 时0 振1 /
    //      静音0 音量1.00）坐实：振荡器建出来了、没静音、音量正常，但时钟一次都没走。
    //      原因是 iOS 上 `new AudioContext()` **默认 suspended**，必须显式 resume() 才跑。
    //      initGuard 里漏了这一句，等于"假装挂了个守卫"：不占任何音频会话，控件就没有东西托着。
    //      原版 AudioGuard.start() 本来就有这句。
    //      同时修 activate：它原来只管 initGuard（而 initGuard 的 `if (audioCtx) return`
    //      不会唤醒已 suspended 的上下文），且执行一次就移除监听、之后再被挂起没法唤醒。
    //      现在每次点击/触摸/抬手都尝试 resume，监听常驻。
    // v60: 守卫改成「一次性占用、永不主动 close」—— 圆桌 D2 命中真机后的定论。
    //      v58 读数（退场 4 / 保活 none / 控件不在）证明：前台一"空闲"就 stopGuard，
    //      用户再锁屏时 initGuard 新建的上下文没有手势、一出生 suspended，占不住会话，
    //      锁屏控件就回不来。
    //      ⇒ ① manageGuard 前台不再 close，只把增益降到 0 空转；锁屏时 initGuard + 恢复增益。
    //        ② 播放失败 / 用户暂停 / 异常三处原来直接 stop()，全部改为 mute()（只降增益）。
    //        ③ solaraAudioGuard 新增 mute()/unmute()；stopGuard 仍保留，但已无调用方
    //          （只留给页面卸载等极端路径）。stop 路径仅剩"后台播放时被拦停"这一情形。
    //      ⇒ 效果：整个会话只创建一次 AudioContext，永不 close，控件有东西占着。
    // v59: 圆桌（4 席全 revise，STOP）指出的两处**不依赖真机**的确定缺陷，先修掉再谈别的：
    //      DN6 握手 setTimeout 没登记、切歌不清 ⇒ 上一首的定时器会在下一首播放途中把
    //          muted 置回 true，真机表现就是「播着播着突然没声」。现改为登记进
    //          state._hwJitterTimers，playSong 一进来就 clearHwJitterTimers()。
    //      BN4 hasActiveAudio 的 `a && b || c` 语义含糊（pendingPlay 是全局的，会串歌），
    //          改成显式括号：有 src 且（没暂停 或 正在等播放）。
    //      A1/D1/B2 stopGuard 在播放期间仍会 close() 上下文 —— close 会连带打断同进程的
    //          <audio>（真机「播一半自动暂停、按播放没反应、控件闪白、解锁恢复」）。
    //          现改为：正在播/正在等播放时拒绝关闭，只把增益降到 0 空转，并记 stopBlocked。
    //      面板加「拦停」计数：不为 0 就说明确实拦住了误伤。
    // v58: 保活改为「锁屏期间全程常驻」，并**不恢复原版的 3 秒退场**。
    //      真机对照（v57 读数：保活 none / 控件播完就消失 / ended 后没回来）证明：
    //      守卫一退场，ended 之后 manageGuard 想再拉起它时，新建的 AudioContext
    //      没有用户手势、一出生就是 suspended，占不住音频会话 ⇒ 控件回不来。
    //      「播完控件还在」这个能力靠的就是会话一直被占着。
    //      保活常驻不会压掉声音 —— 出声靠的是静音优先 + 硬件通道握手（v55 已补齐）。
    //      只在「回前台且确实空闲」时由 manageGuard 收掉省电。
    // v57: 补回原版 stopGuard 的第一行守卫 `if (!isActive) return;`（我漏了）。
    //      少了它，每次 manageGuard 判到"正在播、不需守卫"都会重走一遍 stopGuard，
    //      而里面会 audioCtx.close() —— iOS 上关掉 AudioContext 会打断正在播放的音频。
    //      真机现象：播了一半突然自动暂停、按播放没反应、控件闪白，解锁后才恢复。
    // v56: 回退 v55 引入的"重建"灾难（真机读数：保活 suspended / 重建 38 / 退场 0 / 锁屏控件消失）。
    //      根因：我加的「时钟停走就 close 重建」拿 suspended 状态下的 currentTime 当判据 ——
    //      它本来就不走，于是每 5 秒判一次、每 5 秒重建一次，耗尽 iOS 同页 AudioContext 名额，
    //      整个音频会话被搞坏，最终连锁屏控件都被摘掉。
    //      三处回程：① initGuard 恢复 `if (audioCtx) return`（只复用不重建）；
    //      ② guardInterval 恢复「只在 suspended 时 resume()，10 秒一次，绝不重建」；
    //      ③ manageGuard 恢复原版语义（锁屏且没在播才起守卫，其余收守卫）。
    //      "需要新建时新建得起来"仍由 stopGuard 的 close + 置 null 保证。
    // v55: 按最早实现（d37780a = "v7.4 Ghost Fix"）把播放段的完整节奏补齐：
    //      ① 静音优先策略：muted=true → play() → await 100ms → muted=false
    //         （v46 我以"play 本来就成功"删掉它，同时丢了"静音起步再放开音量"这个开通道动作）
    //      ② 核心修复 1 硬件通道强制握手（原本就在，只补了埋点 hwHandshake）
    //      ③ 核心修复 2 恢复"播起来 3 秒后守卫退场"（guardHandoff）——
    //         它当年"坏了"的真正原因是 stop 不 close 上下文导致 initGuard 起不来，
    //         不是这个节奏本身错；现在 stopGuard 会 close + 置 null，节奏重新成立
    //      面板加「握手 · 重建 · 退场 · 解静」四个计数
    // v54: 扒回最早的实现（提交 d37780a）后恢复三处——这是"以前确实成功过"的那一版：
    //      ① 硬件通道强制握手：播起来之后再 muted=true →50ms→ muted=false，
    //         逼 iOS 重新打开音频输出通道。用户记忆里"静音一下再突然发声"就是它。
    //         它在 v46 被我误删（当时删的是"绕过自动播放的静音兜底"，两件事被我混成一件）。
    //      ② playSong 一开始就启动保活（原注释：「不管是否锁屏，防止切歌间隙被杀」）。
    //         之前只在锁屏时启动，于是"上一首播完、下一首还没起"的空档守卫是关着的。
    //      ③ 上下文被 iOS 挂起要整个 close 重建（看 currentTime 走不走判断），
    //         沿用 fork 原始 AudioGuard 的做法（stop 里直接 close）。
    //      面板加「握手 N · 上下文重建 N」一行。
    // v53: 新 SW 接管后自动刷新一次（controllerchange → 无播放时 location.reload）。
    //      痛点：iOS PWA 冷启动时页面早用旧缓存 JS 跑完了，SW 才在后台换新版，
    //      用户看到的一直是上一版界面（真机：部署了 v52，面板还显示 v50 的「双击」文案）。
    //      原来只能"彻底关掉再开两次"，太容易漏。正在放歌时不刷新，避免打断音频。
    // v52: 增益换档从「双击面板」改成「面板上的明确按钮」—— 真机反馈双击没反应，
    //      原因是 iOS 把双击当成"双击缩放"手势吞掉了，dblclick 根本传不到页面。
    //      按钮挂在 panel 上（不是 bodyEl 里），所以每次 render 重写文本也不会把它清掉。
    // v51: 恢复「后台硬件重同步」—— 后台自动切歌后做一次 pause→currentTime+0.001→play，
    //      强制 iOS 重新打开音频输出。真机实测分界很清楚：锁屏前已经在播的那首有声，
    //      播完自动切过来的下一首只有进度条、没声音。
    //      这一招项目里原本就有（用户确认"当时是有用的，最起码有点作用"），但当年挂在
    //      visibilitychange 上**无条件**执行，网页端切标签页回来也会"顿一下"，用户嫌烦才删的。
    //      本次只在「后台自动切歌」这一处恢复：前台、桌面、网页端切标签页完全不碰。
    //      面板加「重同步 试/成/败」一行确认它真被触发。
    // v50: 保活增益改成真机现场可切（5 档：0.000001 / 0.00001 / 0.0001 / 0.001 / 0.01），
    //       默认 0.00001（只比原来高一档，不再一步跳 1000 倍）。
    //       面板双击换一档，面板底部显示当前档位 —— 省掉「改数字→部署→等 SW→再测」的来回。
    //       面板同时显示 ctxState / ctxTime / osc / muted / volume，一次看清是哪种无声。
    // v71: 封面改为页面 <img> 直接加载 + 候选回退；新增封面候选纯函数脚本，必须预缓存。
    shell: 'solara-shell-v71',    // 应用壳（CSS, JS, HTML）
    // v31: 酷狗取链预算 8s→3.5s、重试 4 圈→2 圈、连续 2 次取不到就提前换源
    // v32: 换源成功后把实际能播的源写回条目（source/id 一起换），下次点它不再先试旧源
    //      （实测 404 的歌要耗满 8s 才换源）+ SW 消息改走 event.ports[0]
    // v33: 封面取色改在前端（pickAccentRgb 36 桶 + 峰值合并 + 近黑白分支），
    //      饱和度保底 0.12→0.06（黑白封面的底从粉/棕变回灰）
    // v34: 调色板缓存键 paletteCache.v2→v3（不抬键的话老用户一直复用旧调色板，看不到取色变化）
    // v35: 喜马拉雅"返回专辑列表"补 stopPropagation（原来被 document 的"点 .search-area 外部"监听吃掉，直接回首页）
    // v36: 该返回按钮再加自愈 —— 恢复备份后自检渲染条数，为 0 就按关键词重搜（v35 实测会吐出空列表）
    // v37: 取色提速 —— /palette 失败一次熔断 24h（线上一直 401，每次白等一个往返）
    //      封面图改为 7 天浏览器缓存（/proxy 原来对封面也发 no-store，每次切歌都要重下）
    // v38: 列表渲染后预热前 4 首的封面+调色板（点歌即刻上色，追平"一点就播"）
    // v39: 喜马拉雅专辑音轨区分「没拉到」和「真没免费内容」——原来任何异常都返回空数组，
    //      网络抖一下用户就看到"该专辑暂无免费内容"，再点一次又出来 20 集（用户实测反馈）。
    //      现在两次重试 + 超时 5s→8s，全失败返回 null，提示改成"再点一次试试"。
    // v40: 桌面下背景不跟封面变色 —— body 的 background-color:#0f0f0f 不透明，把 html 的
    //      var(--bg-gradient) 和 z-index:-2 的 .background-stage 全盖住了，于是按钮/标题取到色、
    //      背景永远一片死灰。改 body 透明（css/style.css），渐变没算出来时 html 仍有 #0f0f0f 兜底。
    //      另加：酷我/酷狗给 VIP 专享曲目会塞约 12 秒的「开通 VIP」提示音，不报错、进度条照走；
    //      现在 loadedmetadata 里按「时长 <= 25 秒 + 源是酷我/酷狗」判定，自动换源（每首只试一次）。
    // v41: 不再猜"提示音大约多少秒" —— 按用户口径「正常歌曲没有低于一分钟的」，音乐源
    //      （酷我/酷狗/网易）拿到 60 秒以内的音频一律当异常：换源，最多两次。
    //      同时解决「换源前先播了一点提示音」：静音起播 + 等 loadedmetadata 再决定开不开声，
    //      换源失败要把静音和播放都恢复（用户原话："我看你及时换源了，但它还是读了一点点那 12 秒"）。
    audio: 'solara-audio-v1',     // 缓存的音频
};

const PRECACHE_URLS = [
    '/',
    '/login',
    '/favicon.png',
    '/favicon.svg',
    '/manifest.json',
    '/css/style.css',
    '/js/artwork-candidates.js',
    '/js/index.js',
];

// 音频缓存上限：以前这里写着"不设上限（用户自行管理）"——那时 CACHE_AUDIO 用
// event.source 回复 MessageChannel（前端收不到），等于从来没真正写盘过，不设上限也没事。
// 现在消息回通道已修（改用 event.ports[0]），缓存会真的落盘，必须给个上限，
// 否则长期使用会无限占用用户磁盘。超出就按写入顺序淘汰最旧的。
const AUDIO_CACHE_MAX = 100;

// =============================================
// INSTALL：预缓存应用壳
// =============================================
self.addEventListener('install', event => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAMES.shell);
            // 逐个添加，跳过失败的（外部资源可能不可用）
            for (const url of PRECACHE_URLS) {
                try {
                    // cache:'reload' —— 强制绕过浏览器 HTTP 缓存再预缓存。
                    // CF 给静态资源设的是 max-age=14400；若这里用默认缓存模式，
                    // 新 SW 装好后可能把「旧副本」预缓存进新版本号，cacheFirst 又会长期锁住它。
                    await cache.add(new Request(url, { cache: 'reload' }));
                } catch (e) {
                    console.warn(`[SW] 预缓存失败: ${url}`, e);
                }
            }
            // 尝试缓存 FontAwesome（外部 CDN）
            try {
                await cache.add('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css');
            } catch (e) {
                // FontAwesome 不可用时降级
            }
        })()
    );
    self.skipWaiting();
});

// =============================================
// ACTIVATE：清理旧缓存
// =============================================
self.addEventListener('activate', event => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();
            const validNames = Object.values(CACHE_NAMES);
            await Promise.all(
                keys.filter(k => !validNames.includes(k)).map(k => caches.delete(k))
            );
        })()
    );
    self.clients.claim();
});

// =============================================
// FETCH：请求拦截
// =============================================
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // 1. 缓存资源请求（音频/封面/歌词，由主线程写入 Cache API）
    if (url.pathname.startsWith('/cached-audio/') ||
        url.pathname.startsWith('/cached-cover/') ||
        url.pathname.startsWith('/cached-lyric/')) {
        event.respondWith(cacheAudioFetch(event));
        return;
    }

    // 2. 静态资源（CSS/JS/字体/图标）→ 缓存优先
    if (isStaticAsset(url)) {
        event.respondWith(cacheFirst(event));
        return;
    }

    // 3. API 请求 → 仅网络，不缓存
    if (url.href.includes('music-api.gdstudio.xyz') || url.href.includes('music-dl.sayqz.com')) {
        event.respondWith(networkOnly(event));
        return;
    }

    // 4. 搜索引擎/CDN 等外部资源 → 网络优先
    event.respondWith(networkFirst(event));
});

// =============================================
// 判断是否为静态资源
// =============================================
function isStaticAsset(url) {
    const path = url.pathname;
    const origin = url.origin;
    const selfOrigin = self.location.origin;

    // 同源静态资源
    if (origin === selfOrigin) {
        if (path.endsWith('.css') || path.endsWith('.js') ||
            path.endsWith('.json') || path.endsWith('.svg') ||
            path.endsWith('.png') || path.endsWith('.ico') ||
            path.endsWith('.woff2') || path.endsWith('.woff') ||
            path.endsWith('.ttf')) {
            return true;
        }
    }

    // 外部 CDN（FontAwesome 等）：必须精确比 origin，
    // 用 includes 判断时 cdnjs.cloudflare.com.evil.tld 也会被当成可信源缓存下来。
    const CDN_ORIGINS = new Set([
        'https://cdnjs.cloudflare.com',
        'https://fonts.googleapis.com',
        'https://fonts.gstatic.com',
    ]);
    if (CDN_ORIGINS.has(url.origin)) {
        return true;
    }

    return false;
}

// =============================================
// 策略：缓存优先（静态资源）
// =============================================
async function cacheFirst(event) {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    try {
        const response = await fetch(event.request);
        if (response.ok) {
            const cache = await caches.open(CACHE_NAMES.shell);
            cache.put(event.request, response.clone());
        }
        return response;
    } catch (e) {
        return new Response('', { status: 408, statusText: 'Offline' });
    }
}

// =============================================
// 策略：网络优先（外部资源）
// =============================================
async function networkFirst(event) {
    try {
        const response = await fetch(event.request);
        if (response.ok && isStaticAsset(new URL(event.request.url))) {
            const cache = await caches.open(CACHE_NAMES.shell);
            cache.put(event.request, response.clone());
        }
        return response;
    } catch (e) {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        return new Response('', { status: 408, statusText: 'Offline' });
    }
}

// =============================================
// 策略：仅网络（API 请求）
// =============================================
async function networkOnly(event) {
    try {
        return await fetch(event.request);
    } catch (e) {
        return new Response(JSON.stringify({ error: 'offline' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// =============================================
// 音频缓存：从 Cache API 读取
// =============================================
async function cacheAudioFetch(event) {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    // 如果缓存没有，尝试从原始URL回退
    try {
        return await fetch(event.request);
    } catch (e) {
        return new Response('', { status: 404, statusText: 'Audio not cached' });
    }
}

// =============================================
// 接收主线程消息：缓存音频
// =============================================
self.addEventListener('message', async event => {
    // 前端是用 MessageChannel 发消息的：postMessage(data, [channel.port2])。
    // 这种消息必须用 event.ports[0] 回，event.source 会把回复发给页面 window，
    // 而前端监听的是 channel.port1 —— 收不到，只能等满前端超时。
    // 后果（实测）：每播一首歌前端先白等 5 秒（CHECK_AUDIO_CACHE 没回音），
    // 而且 CACHE_AUDIO 永远"没成功"，音频缓存从来没生效过。
    // 统一走 reply()：有 port 用 port，没有才退回 event.source。
    const reply = (payload) => {
        const port = event.ports && event.ports[0];
        if (port) {
            try {
                port.postMessage(payload);
                return;
            } catch (e) { /* 端口已关，退回 source */ }
        }
        try {
            if (event.source && event.source.postMessage) event.source.postMessage(payload);
        } catch (e) { /* 页面已关，忽略 */ }
    };

    if (event.data && event.data.type === 'CACHE_AUDIO') {
        const { songId, audioUrl } = event.data;
        try {
            const response = await fetch(audioUrl);
            if (response.ok) {
                const cache = await caches.open(CACHE_NAMES.audio);
                const cacheKey = `/cached-audio/${songId}`;
                await cache.put(cacheKey, response);

                // 上限淘汰：只数音频条目（同一个 cache 里还放着 /cached-cover/、/cached-lyric/），
                // keys() 按写入顺序返回，先删最旧的。
                try {
                    const keys = await cache.keys();
                    const audioKeys = keys.filter(k => k.url.includes('/cached-audio/'));
                    if (audioKeys.length > AUDIO_CACHE_MAX) {
                        const over = audioKeys.length - AUDIO_CACHE_MAX;
                        for (let i = 0; i < over; i++) {
                            await cache.delete(audioKeys[i]);
                        }
                    }
                } catch (e) { /* 淘汰失败不影响本次缓存 */ }

                reply({ type: 'AUDIO_CACHED', songId, success: true });
            } else {
                reply({ type: 'AUDIO_CACHED', songId, success: false, reason: 'fetch_failed' });
            }
        } catch (e) {
            reply({ type: 'AUDIO_CACHED', songId, success: false, reason: e.message });
        }
    }

    // 检查音频是否已缓存
    if (event.data && event.data.type === 'CHECK_AUDIO_CACHE') {
        const { songId } = event.data;
        try {
            const cache = await caches.open(CACHE_NAMES.audio);
            const cached = await cache.match(`/cached-audio/${songId}`);
            reply({ type: 'AUDIO_CACHE_STATUS', songId, cached: !!cached });
        } catch (e) {
            reply({ type: 'AUDIO_CACHE_STATUS', songId, cached: false });
        }
    }

    // 删除缓存的音频
    if (event.data && event.data.type === 'DELETE_AUDIO_CACHE') {
        const { songId } = event.data;
        try {
            const cache = await caches.open(CACHE_NAMES.audio);
            await cache.delete(`/cached-audio/${songId}`);
        } catch (e) { /* 静默 */ }
        reply({ type: 'AUDIO_CACHE_DELETED', songId });
    }

    // =============================================
    // 通用资源缓存（封面、歌词等）
    // =============================================
    if (event.data && event.data.type === 'CACHE_RESOURCE') {
        const { resourceId, url, tag } = event.data;  // tag = 'cover' or 'lyric'
        try {
            const response = await fetch(url);
            if (response.ok) {
                const cache = await caches.open(CACHE_NAMES.audio);
                const cacheKey = `/cached-${tag}/${resourceId}`;
                await cache.put(cacheKey, response);
                reply({ type: 'RESOURCE_CACHED', resourceId, success: true });
            } else {
                reply({ type: 'RESOURCE_CACHED', resourceId, success: false, reason: 'fetch_failed' });
            }
        } catch (e) {
            reply({ type: 'RESOURCE_CACHED', resourceId, success: false, reason: e.message });
        }
    }

    if (event.data && event.data.type === 'CHECK_RESOURCE_CACHE') {
        const { resourceId, tag } = event.data;
        try {
            const cache = await caches.open(CACHE_NAMES.audio);
            const cached = await cache.match(`/cached-${tag}/${resourceId}`);
            reply({ type: 'RESOURCE_CACHE_STATUS', resourceId, cached: !!cached });
        } catch (e) {
            reply({ type: 'RESOURCE_CACHE_STATUS', resourceId, cached: false });
        }
    }

    if (event.data && event.data.type === 'DELETE_RESOURCE_CACHE') {
        const { resourceId, tag } = event.data;
        try {
            const cache = await caches.open(CACHE_NAMES.audio);
            await cache.delete(`/cached-${tag}/${resourceId}`);
        } catch (e) { /* 静默 */ }
    }
});
