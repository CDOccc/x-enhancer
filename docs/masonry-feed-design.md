# X (Twitter) 瀑布流信息流（Pinterest Masonry Feed）架构与实施文档

> **文档用途**：面向新开发对话的完整技术方案与实施蓝图（基于 Gemini + GPT `gpt-6.3-astra` 两轮架构评审，结合 `x-enhancer.user.js` v3.4.5 源码审计与真实 X 页面初测结果整理）。
>
> **目标文件**：`x-enhancer.user.js`（单文件、零外部构建链路）

---

## 1. 背景与核心目标

当前 X 网页端在带鱼屏（21:9 `3440×1440`、32:9 `5120×1440` 等）上仅展示居中约 `600px` 的单列信息流，横向空间浪费高达 65%–75%。

本功能定位为 **X 上的第二种信息流阅读视图（Masonry View）**，核心追求四个维度：

1. **更好的用户体验**：最大化利用带鱼屏横向空间，接近零视觉跳动，原生级桌面滚动手感，支持「全部推文 ↔ 仅媒体画廊」一键切换与 Pinterest 风格分屏灯箱，复杂交互无缝回落原生 X。
2. **更快速的速度**：面向 60–120fps 流畅滚动（稳定滚动主线程自研耗时目标 1–2ms/帧），超长列表（数千条推文）仅维持约 30–60 张挂载卡片，基于最短列剩余可读时间动态预加载。
3. **更硬核的优化**：固定列归属防跨列乱跳、媒体尺寸前置锁定、四级视频/图片资源预算、不触发脚本全局 `MutationObserver` 扫描、风控友好翻页与 Classic X / New X (`x-web`) 双前端隔离适配。
4. **更优雅的代码**：在近 4 万行单文件脚本中保持严格的三层依赖边界（Core / Adapter / View）与依赖注入式工厂组织，零侵入式试跑，不破坏现有 v3.4.5 任何既有功能。

---

## 2. 路线裁决与真实 X 页面初测证据

### 2.1 为什么淘汰「原位 CSS 魔改原生 DOM」路线

对登录态 Classic X 真实页面（视口 `1561 × 934`）的实测数据如下：

| 实测页面与位置 | 已挂载 `cellInnerDiv` | 可见 cell | 父容器 `min-height` |
|---|---:|---:|---:|
| `/home` 顶部 | 5 | 1 | `14,122px` |
| `/home` 滚动至 `5,605px` | 9 | 2 | `15,372px` |
| `/home` 滚动至 `16,738px` | 10 | 3 | `29,269px` |
| `/home` 滚动至 `30,337px` | 10 | 2 | `42,746px` |

同时验证了以下关键事实：

- **原生虚拟列表挂载窗口极小**：仅 5–10 个节点，而带鱼屏 6–12 列光首屏可见区就需要 20–40 张卡片（加缓冲需 40–60 张）。强行覆盖 `translateY` 会导致大面积空白、滚动空间按单列放大 4–8 倍以及顶部回收引发全列跳动。
- **路由与实际 GraphQL operation 高度细分**：
  - `/home`「为你推荐」使用 **XHR POST** `HomeTimeline`
  - `/X` 个人主页帖子实际请求 **GET** `UserOriginalsTimeline`（而非总是 `UserTweets`）
  - `/X/media` 视频 Tab 实际请求 **GET** `UserVideoTimeline`（不能仅凭 URL 中的 `/media` 假设是 `UserMedia`）
- **Tab 切换未必改变 URL**：Classic 首页的「为你推荐」与「正在关注」`[role="tab"]` 均无 `href`，脚本现有 `onRouteMaybeChanged`（[x-enhancer.user.js:39003](../x-enhancer.user.js#L39003)）在 `location.href` 不变时会直接返回，必须额外监听活动 Tab 与实际请求 operation。
- **原生视频后台缓冲很重**：在 `/X/media` 滚动后检查发现 30 个已绑定源的 `<video>`（29 暂停 + 1 播放），全部 `readyState === 4`。
- **Classic X 真实 Fiber 存在候选原生分页回调**：在 `/home` 与 `/X/media` 的虚拟列表 React Fiber `memoizedProps` 上均观察到 `onAtEnd`、`onNearEnd`、`onAtBottom`、`onNearBottom`、`onBottomRetry` 和 `bottomFetchStatus`（其中 `onAtEnd !== onAtBottom`，`onNearEnd !== onNearBottom`）。

### 2.2 最终架构选型：混合架构（Hybrid）

> **混合数据获取（被动拦截 + 原生分页优先 + 已验证 Direct） + 自研虚拟化瀑布流引擎 + 三层实体模型 + `window` 文档主滚动 + 分屏灯箱 + 复杂交互回落原生 X。**

---

## 3. 总体架构与三层模块化边界

### 3.1 系统数据与控制流

```mermaid
flowchart TD
    X["原生 X<br/>Classic / x-web"] --> NET["现有 XHR / fetch 拦截器"]
    X --> FIBER["Fiber / Relay 补充读取"]

    NET --> TAP["TimelineObserver<br/>按需订阅"]
    TAP --> ADAPTER["路由与双前端 Adapters"]
    FIBER --> ADAPTER

    ADAPTER --> STORE["FeedStore<br/>FeedEntry / TweetEntity / ViewerState"]

    PAGER["FeedPager 翻页调度"] --> NATIVE["原生分页回调适配器"]
    PAGER --> DIRECT["已验证 Direct 请求适配器"]
    NATIVE --> X
    DIRECT --> ADAPTER
    STORE --> PAGER

    STORE --> LAYOUT["MasonryLayoutEngine<br/>固定列归属 + 每列二分查找"]
    LAYOUT --> VIEW["VirtualMasonryView<br/>ScrollAdapter + pinnedEntries"]
    VIEW --> CARD["共享推文卡片"]
    VIEW --> LIGHTBOX["分屏灯箱 MediaViewerSession"]

    CARD --> MEDIA["MediaPlaybackController<br/>四级媒体资源预算"]
    CARD --> ACTION["共享操作服务"]
    CARD --> NAV["原生 SPA 导航"]
    LIGHTBOX --> MEDIA
    LIGHTBOX --> ACTION

    ACTION --> STORE
    NAV --> X
    SESSION["FeedSession 会话与阅读锚点"] --> STORE
    SESSION --> LAYOUT
```

### 3.2 严格三层边界与依赖注入式工厂

所有新增代码保持在 `x-enhancer.user.js` 单文件内，组织为一个独立子系统（预估增量约 **3,000–5,300 行**），严禁向全局 `state` 散落可变状态：

| 层级 | 模块 | 职责 | 禁止依赖 |
|---|---|---|---|
| **Core** | `createFeedStore`、`createMasonryLayoutEngine` | 实体去重、双索引维护、列分配、高度修正、二分查找、阅读锚点计算 | 严禁接触 `window`、DOM、React、GraphQL 原始结构 |
| **Adapter** | `createFeedRouteResolver`、`createTimelineObserver`、`createTimelineAdapters`、`createFeedPager`、`createWindowScrollAdapter`、`createMasonryActions` | 路由/Tab 识别、网络按需订阅、Classic/`x-web` 字段归一化、分页触发、点赞/书签/下载/SPA 桥接 | 不关心卡片 DOM 结构与内部样式 |
| **View** | `createVirtualMasonryView`、`createFeedCardRenderer`、`createMediaPlaybackController`、`createSplitLightbox`、`createMasonryToolbar` | 虚拟窗口挂载/卸载、交互钉选、卡片渲染、媒体调度、分屏灯箱、工具条与画布样式 | 不直接读原始 GraphQL，不直接发翻页请求 |

总装配入口示意：

```js
function createMasonryFeature(deps) {
  const store = createFeedStore();
  const observer = createTimelineObserver({ network: deps.network, adapters: deps.adapters, store });
  const pager = createFeedPager({ store, native: deps.nativePagination, api: deps.api, cooldown: deps.cooldown });
  const media = createMediaPlaybackController({ volume: deps.volume, settings: deps.settings });
  const layout = createMasonryLayoutEngine();
  const view = createVirtualMasonryView({
    store,
    layout,
    media,
    pager,
    scroll: deps.scroll,
    actions: deps.actions,
  });

  return { activate, deactivate, onRouteChange, onAccountChange, dispose };
}
```

### 3.3 现有代码复用清单与 5 个必须规避的历史坑

可复用/扩展的现有模块（行号基于 v3.4.5）：

| 现有能力 | 源码位置 | 复用策略 |
|---|---|---|
| 双前端检测 `isNewXWebFrontend` | `x-enhancer.user.js:2952` | 直接复用 |
| GraphQL 参数解析 | `x-enhancer.user.js:3511` | 直接复用 |
| XHR/fetch 拦截器 | `x-enhancer.user.js:4645` | 扩展按需 `TimelineObserver` 订阅 |
| Relay Store 读取 `getRelayEnvironment` | `x-enhancer.user.js:5341` | `x-web` 补充数据与分页研究 |
| API 请求封装 `xApi` | `x-enhancer.user.js:5756` | 复用并补充 `AbortSignal` 取消能力 |
| 限流分类与冷却 `classifyRateLimitResponse` | `x-enhancer.user.js:6084` | 新增独立 `timeline` 冷却类别 |
| Fiber 推文读取 | `x-enhancer.user.js:15512` | 首屏补救与校验 |
| 滚动书签定位思路（关注列表） | `x-enhancer.user.js:21868` | 借鉴身份锚点恢复机制 |
| SPA 路由跳转 `navigateProfileMediaSpa` | `x-enhancer.user.js:26472` | 抽离为通用 SPA 导航工具 |
| 音量同步与视频淘汰管理 | `x-enhancer.user.js:27389`, `27589`, `27659` | 解除 `inlineLikes` 耦合，抽为共享 `MediaPlaybackController` |
| 媒体解析 `extractTweetMediaList` | `x-enhancer.user.js:28650` | 复用宽高/焦点提取，扩展 HLS 能力字段 |
| 图片灯箱 `openInlineLikesImageLightbox` | `x-enhancer.user.js:29314` | 升级为支持跨推文会话的分屏灯箱 |
| 自有节点屏蔽全局扫描 `data-xenh-own` | `x-enhancer.user.js:38674`, `38818` | 瀑布流所有根节点必须打标，避免触发全局 `MutationObserver` |

**5 个必须提前规避的历史代码坑**：

1. **`extractTimelineFromGraphqlData()` 实际只认 User 时间线**（`:3109`）：它硬编码从 `data.user.result` 等路径找 `User` 对象，且 `observeProfileGqlResponse()` 会跳过 `UserTweets`/`UserMedia` 等大包。必须建立按路由分组的新适配器。
2. **Likes 模型默认 `favorited: true`**（`:28909–28916`）：字段缺失时默认已点赞，直接复用到首页会导致状态错乱。通用模型必须使用三态 `boolean | null`。
3. **Likes 转推按钮并未实现直接转推**（`:31029–31032`）：实际逻辑是跳详情页。首版转推/引用同样交还原生 X 处理。
4. **Likes 未做虚拟化且依赖 `children.length === il.items.length` 判断渲染完成**（`:31549`, `:32430–32436`）：不能直接原地覆盖 `renderInlineLikesFeed()`，否则虚拟化后每轮 DOM 变动都会触发重入循环。
5. **可见性外层被直接剥离 & HLS-only 降级成图片**：`unwrapTweetResultObj()`（`:28636`）直接拆开 `TweetWithVisibilityResults` 会丢失敏感遮罩/受限提示，必须在拆包前保存 `visibility` 策略。`:28725` 将纯 HLS 视频降级为照片的做法在瀑布流中必须改为保留视频类型与原生播放入口。

---

## 4. 核心子系统详细设计

### 4.1 产品形态与带鱼屏体验

#### 二元开关 + 紧凑工具条
- 用户只需理解一个开关：**瀑布流（开 / 关）**。关闭即完全回到原生 X。
- 开启后在时间线顶部渲染紧凑工具条：
  - **内容视图**：`全部推文` / `仅媒体`（画廊模式）
  - **列数控制**：`自动` / `手动 1–8+ 列`（保留手动 `1 列`，满足深滚动位置下原地切单列且保留同一条推文锚点的需求）
  - **卡片宽度滑杆**：默认目标宽 `340–410px`
  - **画布模式**：`标准` / `最大化`
  - **退出按钮**：返回原生 X（快捷键候选 `W`，需在 Phase 0 排查原生冲突，支持关闭/自定义，在输入框、IME 组合输入、弹窗、组合键下严格忽略）

#### 带鱼屏画布空间分配
- 不能只隐藏 `sidebarColumn`（实测 1561px 下左侧 Header 区域占 416px 而导航仅 259px，原生页面存在外层居中与最大宽度约束）。必须分别针对 Classic X 与 `x-web` 放宽外层主容器宽度限制。
- **左侧导航窄栏**：画布最大化时可选自动收窄为 `68–76px` 图标栏。**鼠标悬停展开时必须以浮层覆盖展开，严禁改变瀑布流容器宽度**，防止滑过导航引发全页重排跳动。
- **Profile Header 保护**：个人主页 Banner、头像和简介保留合理居中阅读宽度，不强行拉宽到 4000px，仅下方瀑布流画布充分展开。
- **自适应列数参考**（按可用 CSS 像素计算）：
  - `1920px`：4–5 列
  - `2560px`：6–7 列
  - `3440px`：8–9 列
  - `3840px`：9–10 列
  - `5120px`：完整卡片默认上限 8 列，媒体画廊模式允许扩展至 12–14 列（用户可自定义上限）

### 4.2 数据层设计（三层模型 + 双索引 + 内存预算）

#### 三层实体分离
禁止直接用 `Tweet[]` 表达时间线（同一条推文可能同时以转推、引用、Thread、书签形态出现）：

```ts
interface FeedEntry {
  key: string               // 时间线条目唯一键（区别于 tweetId）
  sortIndex: string
  kind: 'tweet' | 'thread' | 'notice' | 'unsupported'
  tweetId?: string
  sourceTweetId?: string
  repostedBy?: string
  moduleId?: string
  threadTweetIds?: string[]
  promoted: boolean
  visibility: VisibilityPolicy
}

interface TweetEntity {
  id: string
  authorId: string
  authorHandle: string
  text: string
  entities?: TweetTextEntities
  media: MediaItem[]        // 含 original_info 宽高、焦点、MP4 多码率与 HLS 标记
  quotedId?: string
  card?: LinkCard
  isNoteTweet?: boolean
}

interface ViewerState {
  favorited: boolean | null
  bookmarked: boolean | null
  retweeted: boolean | null
  favoriteCount: number | null
  bookmarkCount?: number | null
  actionVersion: number     // 用于乐观更新并发回滚校验
}
```

- **按账号严格隔离**：`FeedSession` 与 `ViewerState` 均绑定 `accountUid`，切号立即清空/切换会话，绝不跨账号复用交互状态。
- **双有序索引**：同一份 `FeedStore` 在解析每页时同步维护 `entries`（全部）与 `mediaEntries`（含媒体），两种视图各自缓存布局与阅读锚点，共享 `TweetEntity` 与 `ViewerState`。
  - 首次从纯文字推文切到「仅媒体」时，寻找时间线排序最接近的下一条媒体推文作为锚点。
  - 首版坚持「一条推文 = 一张卡片」（4 图保持拼图卡片），不做单图拆卡。
- **网络拦截严格性能边界**：
  - 瀑布流未开启时不额外复制任何 Timeline 响应。
  - 禁止对所有 GraphQL 请求无条件 `response.clone().text()`，按路由 operation 精准过滤，单请求只解析一次，解析完立刻丢弃原始大 JSON。
  - 同时兼容 XHR 文本与 JSON 响应类型（修正现有 `:4906` 跳过非文本响应的限制）。
  - 请求发出时绑定 `accountUid + feedKey + generation`，响应回来做一致性校验，防串页污染。
- **首屏补救链路**：近期规范化缓存 → Relay/前端已加载缓存 → 当前挂载原生推文 Fiber 提取（仅作补充，因为首屏原生挂载可能只有 5 张）→ 用户手动刷新/已验证首屏请求。
- **两级内存控制**：活跃 `FeedSession` LRU 上限 3–5 个，长列表远端历史优先压缩为精简实体与布局索引，不引入 IndexedDB。每个 Session 具备完整 `dispose()`。

### 4.3 翻页层设计（能力矩阵 + 动态预取 + 风控红线）

#### 按路由声明能力
不同路由不能共用一套 `useDirectFetch` 开关，每个路由适配器声明独立能力：

```ts
interface FeedCapabilities {
  passiveCapture: boolean
  nativePagination: boolean
  directPagination: boolean
  stableCursor: boolean
  supportsRestore: boolean
}
```

验证与使用优先级矩阵：

| 信息流路由 | 优先策略 | 备用策略 |
|---|---|---|
| Likes | 已有 Direct | 现有失败降级 |
| 个人媒体 / 个人帖子 | Direct / 原生分页回调 | 被动消费 |
| 书签 / 列表 | Direct 实测 | 原生分页回调 |
| 搜索 | 原生分页回调优先 | 已验证 Direct |
| 首页推荐 / 正在关注 | 原生分页回调优先 | 被动消费（正在关注可测 Direct） |

> **关键约束**：`window` 主滚动模式下**严禁使用后台自动滚动原生页面的「滚动泵」**，避免与用户当前 `window.scrollY` 冲突造成闪动和手势打断。

#### 剩余可读时间驱动预取
6 列下消费速度是单列的 6 倍，固定 1.5 屏预取不够用，按**最短列剩余高度**动态计算：

```text
remainingPx = shortestColumnBottom - viewportBottom
prefetchDistance = clamp(
  scrollVelocity * (networkP95 + renderBudget) + safetyMargin,
  1 * viewportHeight,
  3 * viewportHeight
)
```

- 每个 Feed 同时最多 **1 个** 翻页请求，默认最多缓存 **1 页** 未消费预取数据。
- 页面不可见（`document.hidden`）、游标停滞、连续空页或冷却期立即暂停预取。

#### 风控与限流红线
- 绝不生成、模拟或伪造 `x-client-transaction-id`，也不依赖过期缓存的 `x-client-transaction-id` 强撑翻页。
- 不以 GET/POST 形式臆断风控强度，全部以 Phase 0 实测为准。
- 遇到 429 接入统一 `timeline` 冷却，冷却期间**禁止切换另一种翻页方式继续冲击同一接口**。

### 4.4 滚动容器与原生时间线隐藏策略

- **默认采用 `window` 文档主滚动**，虚拟引擎只消费抽象 `ScrollAdapter`（将 `window.scrollY - stageDocumentTop` 转为局部坐标，缓存 `stageDocumentTop` 仅在 Header 尺寸或视口变化时重算）。未来若个别前端/路由确实无法隔离原生重算，可无缝切换独立滚动容器实现而不改动 Core/View 代码。
- **隐藏原生时间线的三层控制**：
  1. 沿用现有非破坏性折叠策略（避免 `display: none` 导致原生虚拟列表高度归零、切回重叠，见 `:10772`）。
  2. 开启瀑布流时主动暂停隐藏原生列表内正在播放的视频，并在隐藏容器上捕获阶段监听 `play` 事件直接 `pause()`（严格排除瀑布流自有视频、灯箱、画中画和全屏，并与 `:27389` 的 document 级音量同步监听做好协调）。
  3. **不破坏原生播放器内部状态**：禁止对原生 `<video>` 批量执行 `removeAttribute('src') + load()`，以免切回原生 X 后无法播放。

### 4.5 瀑布流布局与虚拟化引擎

#### 轻量高效的数据结构
利用每列内部条目 Y 坐标天然单调递增的特性，每列维护有序数组 `LayoutEntry[]`：
- 追加卡片：选 `min(col.bottom)` 最短列，复杂度 `O(C)`
- 滚动查询可见窗口：每列二分查找首个 `bottom >= visibleTop` 再顺序扫描到 `visibleBottom`，复杂度 `O(C log N + K)`
- 高度修正：每帧合并所有 `ResizeObserver` 回调，记录每列最早变化的索引 `dirtyFrom`，**同一帧每列最多向下重算一次**，且只更新当前挂载卡片的 `transform`。暂不引入 Fenwick Tree。

#### 四道防跳动防线
1. **媒体尺寸前置锁定**：用 `original_info` / `aspect_ratio` 提前定死外框。单图极端长图默认以高宽比约 `1.8` 封顶（配底部渐变与「长图」角标，点开看完整原图，后续可加「保持完整比例」开关）。多图使用确定性拼图比例。
2. **固定列归属**：卡片首次分配列号后，在同一布局版本内永不跨列移动，仅改变列数/卡片宽度时才全量重排。
3. **底部缓冲区提前实测 + 多维高度缓存**：下行滚动时卡片先进入视口下方 overscan 完成真实构建与测量，视口内零位移。回滚上方已测卡片直接命中缓存，缓存键包含：`entryKey + cardWidth + contentMode + typographyVersion + expandedState + contentRevision`。
4. **阅读锚点补偿**：记录当前参考卡片 `ReadingAnchor { entryKey, viewportOffset, column }`，布局变化后执行 `scrollTop += newAnchorY - oldAnchorY`，并关闭浏览器自动滚动锚定（`overflow-anchor: none`）。

#### 虚拟化渲染与防踩坑纪律
- **首版不做整卡 DOM 节点池**：按 `entryKey` 保留窗口内卡片、卸载离屏卡片并配合事件委托，避免异步点赞/视频/图片回调串卡污染。
- **严禁给所有卡片常驻 `will-change: transform`**，避免显存暴涨。
- **`pinnedEntries` 交互保护集**：用户正在划选文本、焦点在卡片内、菜单展开、拖动进度条或视频全屏/画中画时，临时禁止该卡片被虚拟窗口卸载，交互结束后释放。
- **验收指标不唯 CLS 论**：`transform` 导致的视觉跳动不计入原生 CLS，必须同时观测阅读锚点像素漂移、非用户触发跨列次数、图片加载前后位置差与高速滚动空白时长。

#### 初始性能预算目标

| 资源项 | 预算目标 |
|---|---:|
| 同时挂载卡片 | 30–60 张 |
| 同时自动播放视频 | 1 个 |
| 已绑定媒体源视频（Warm） | 2–3 个 |
| 并发主动翻页请求 | 1 个 |
| 预取缓冲页数 | 1 页 |
| 内存活跃 FeedSession | 3–5 个 |
| 稳定滚动主线程自研耗时 | 1–2ms / 帧 |

### 4.6 媒体调度、画质策略与分屏灯箱

#### 四级视频/动图资源状态机（共享 `MediaPlaybackController`）
- `Cold`（仅元数据，无媒体 DOM）→ `Poster`（仅封面图）→ `Warm`（最多 2–3 个绑定媒体源加载元数据）→ `Playing`（全局最多 1 个自动播放）。
- 播放权优先级：灯箱 > 手动点击 > 悬停/视口中心 > 当前正在播放（滞回防频繁抖动）。高速滚动时暂停启播，GIF 同步纳入预算，全屏/画中画禁止淘汰。
- **图片分级加载**：卡片按实际 CSS 宽度 × 合理上限 DPR 加载缩略图，避免同时解码多张 4K 原图吃爆显存。灯箱渐进升级高清图，仅点击查看原图或下载时拉取 `orig`。
- **HLS 策略**：首版不引入 `HLS.js`。优先选择合适码率 MP4，仅 HLS 时尝试浏览器原生能力，不可播放时保留清晰视频封面与播放标记并引导至原生详情播放。

#### Pinterest 风格分屏灯箱（`MediaViewerSession`）
- 点击卡片图片/视频预览按钮立即打开：
  - **瞬开渐进加载**：先用卡片已解码缩略图 + 本地缓存的完整正文立即渲染，后台拉取灯箱适配高清图解码后无感替换，空闲预加载前后相邻 1 项，快速连翻时丢弃过期请求。
  - **跨推文浏览顺序**：严格按 `FeedEntry` 原始时间线顺序（不随列数变化错乱）。方向键先切当前推文内多图，播完无缝进入下一条媒体推文。
  - **关闭回定位**：仅看单条推文内多图时回到原位置。已跨推文连续刷图后关闭，自动定位至当前浏览的卡片位置。
  - **右侧操作栏**：完整正文、作者、点赞、书签、原图下载/拼图、复制链接、以及「查看原生详情 / 评论」SPA 跳转入口。

### 4.7 推文四级渲染降级、交互与 SPA 恢复

| 能力等级 | 推文内容 | 处理方式 |
|---|---|---|
| **L1** | 文本、1–4 图、GIF、普通 MP4 视频 | 完整自研展示（文本默认折叠行数，Note Tweet 支持展开） |
| **L2** | 转推、引用推文、链接预览卡片、长文 | 有限且清晰的摘要展示（引用限制嵌套深度） |
| **L3** | Thread 串推、投票、X Article、Spaces、社区笔记 | 作为聚合模块或摘要卡片展示 + 原生详情入口（不把同一 Thread 打散到不同列） |
| **L4** | 未知类型、受限/不可见推文（`TweetWithVisibilityResults`） | 保留遮罩或安全占位卡片，严禁绕过敏感提示或可见性限制 |

- **广告处理**：在条目规范化阶段前置过滤隐藏（不进入布局，零高度回填）。但「自动拉黑广告账号」继续走原有队列与风控开关，**严禁因预取数据自动触发写操作**。
- **实体驱动交互**：点赞/书签等乐观更新永远写入 `ViewerState` 并按 `actionVersion` 广播同步所有已挂载视图，彻底解决请求返回时原按钮已因虚拟化卸载的竞态问题。回复、转推、引用、投票、更多菜单首版统一交还原生详情。
- **SPA 返回三级恢复**：
  1. **热恢复**：同 `FeedSession` 布局有效，直接恢复 Stage 高度、滚动位置与目标窗口。
  2. **重排恢复**：在详情页改变了窗口尺寸导致列数变化，基于缓存实体重排后按 `ReadingAnchor.entryKey` 精确定位。
  3. **缓存失效**：重新加载，不强行伪造旧滚动位置。
  - 新推文到达时以顶部「有新帖子」提示条承接，绝不在阅读中途直接顶部插入导致整页位移。

---

## 5. 分阶段实施路线与门禁

### Phase 0：前置实测门禁（编码前必须完成）

严格遵守 `AGENTS.md` 实测规则，在真实 Classic X 和 New X (`x-web`) 页面完成以下 4 项验证并记录实测证据后，再进入 Phase 1 编码：

- [x] **门禁 1（Classic 原生分页回调 — 已通过）**：
  - 实测页面：Classic X（`responsive-web`，登录账号 `@Showers_Fur`）下的 `/home`（为你推荐 / 正在关注）、`/X`、`/X/media`、`/X/media?filter=photo`、`/search?q=art&src=typed_query`、`/i/lists/84839422`。
  - Fiber 回调核验结论：
    - `onAtBottom` 仅执行 `analytics.scribeAction("bottom")`，**不会触发翻页**。
    - `onNearBottom` 直接调用 `this._fetchBottom()`，在 `window.scrollY === 0` 时即可精准触发下一页（`/home` 为你推荐实测：`POST HomeTimeline` HTTP 200，`657ms`，`312 KB`，`entries` `38 -> 75`，`bottomFetchStatus` 按 `null -> "loading" -> "loaded"` 迁移，`scrollY` 全程为 `0`，挂载 `cellInnerDiv` 维持 `15` 个未膨胀）。
    - 底层虚拟列表 Fiber `onNearEnd` 在 `_positionedRestored` 为真后透传调用 `onNearBottom`，实测同样触发 `POST HomeTimeline` 200（`645ms`，`entries` `78 -> 111`，`scrollY` 为 `0`）。优先调用上层控制器 Fiber 的 `onNearBottom` 并读取同一 Fiber 的 `bottomFetchStatus` 与 `timelineId`。
    - **关键发现**：X 后台会周期性以 `GET HomeTimeline` + `cursorType: "Top"` 轮询新帖，`TimelineObserver` 必须按请求游标方向区分底部翻页与顶部轮询，防止污染主时间线尾部。
- [x] **门禁 2（双前端与路由能力矩阵 — Classic X 已通过，`x-web` 待账号补测）**：
  - Classic X 实测矩阵（Direct 测试均不携带、不伪造 `x-client-transaction-id`）：
    - `/home` 为你推荐：`HomeTimeline`（`timelineId: home-graphQL`，路径 `$.data.home.home_timeline_urt`）— Native `onNearBottom` ✅（POST 200），Direct ✅（POST 200 / 635ms / 35 条）。
    - `/home` 正在关注：`HomeLatestTimeline`（`timelineId: home-graphQL-latest`，双 Tab 均无 `href` 且 URL 不变）— Native `onNearBottom` ✅（POST 200 / 85 条），Direct ✅（GET 200 / 724ms / 85 条）。
    - `/Showers_Fur/likes`（重定向 `/i/history/likes`）：`Likes`（路径 `$.data.user.result.timeline.timeline`）— Direct ✅（GET 200 / 296ms）。
    - `/i/bookmarks`（重定向 `/i/history`）：`Bookmarks`（路径 `$.data.bookmark_timeline_v2.timeline`）— Direct ✅（GET 200 / 292ms）。
    - `/X`：`UserOriginalsTimeline`（`timelineId: userTweets-graphql-783214-postsOnly-newTimelines`，路径 `$.data.user.result.timeline.timeline`）— Native `onNearBottom` ✅（23 -> 45），Direct ✅（GET 200 / 584ms / 24 条）。
    - `/X/with_replies` & `/X/reposts`：`UserRepliesTimeline` / `UserRepostsTimeline`（GET 200，同路径）。
    - `/X/media`（默认视频 Tab）：`UserVideoTimeline`（`timelineId: userMedia-783214-videos`）— Native `onNearBottom` ✅（19 -> 37），Direct ✅（GET 200 / 390ms / 17 条）。
    - `/X/media?filter=photo`（照片 Tab）：`UserPhotoTimeline`（`timelineId: userMedia-783214-photos`，含网格模块 `mods: 1`）— Native `onNearBottom` ✅，Direct ✅（GET 200 / 451ms / 12 条）。
    - `/i/lists/84839422`：`ListLatestTweetsTimeline`（`timelineId: listTweets-GraphQL-84839422-latest`，路径 `$.data.list.tweets_timeline.timeline`）— Native `onNearBottom` ✅（GET 200 / 90 条），Direct ✅（GET 200 / 954ms / 90 条）。
    - `/search?q=art&src=typed_query`：`SearchTimeline`（`timelineId: gql-search-art-top`，路径 `$.data.search_by_raw_query.search_timeline.timeline`）— Native `onNearBottom` ✅（GET 200 / +21 条），**Direct ❌（无 `x-client-transaction-id` 返回 HTTP 404）**。实证搜索路由必须坚持原生分页优先。
  - **New X (`x-web`) 状态**：当前环境内置浏览器登录账号 `@Showers_Fur` 命中 Classic X，无可用登录态 `x-web` 账号。按 `AGENTS.md` 禁止盲猜原则，Phase 1A 先以 `!isNewXWebFrontend()` 仅对 Classic X 开放瀑布流，待具备登录态 `x-web` 账号补测 Relay 分页与宽屏锚点后再开放 `x-web`。
- [x] **门禁 3（隐藏原生列表滚动开销 — 关键架构切换：`window` 不通过，改用 `main[role="main"]` 独立 `ElementScrollAdapter` 完美通过）**：
  - Classic `/home` 隐藏原生 `section[role="region"]` 后模拟 `0 -> 18,000px -> 0` 滚动三组实测对比：
    - `window` 主滚动（原默认方案）：**不通过** — 触发 **280 次**视频 `.m3u8`/`.m4s`/`.mp4` 请求、**233 次**隐藏视频抢播、**2,244 次**隐藏区 DOM 变更、误触发 `HomeTimeline POST`，帧耗时 **P95 90.3ms / Max 264ms**（43/230 帧超 33.3ms）。根因是 Classic X 原生虚拟列表直接监听 `window` 滚动。
    - 固定定位独立滚动容器：视频请求降至 3 次，0 次误翻页，P95 7.0ms，但需脱离页面头部流。
    - **`main[role="main"]` 独立滚动容器**（`html, body { overflow: hidden; height: 100vh }` + `main[role="main"] { height: 100vh; overflow-y: auto }`）：**完美通过** — `main.scrollTop` 滚至 `18,000px` 全程 `window.scrollY === 0`，**0 次视频请求、0 次隐藏视频抢播、0 次隐藏区 DOM 变更、0 次误翻页、退出 0 重叠**，帧耗时 **P50 6.9ms / P95 7.0ms / Max 20.9ms（0/516 帧掉帧）**。不搬移任何 React 节点，Profile Header/Tabs 与瀑布流自然同屏滚动，左侧导航栏固定不动。
  - **额外避坑**：禁止对隐藏原生 `<section>` 使用 `content-visibility: hidden`（实测会触发 713 次视频 `play/pause` 震荡）。
- [x] **门禁 4（超宽屏布局与快捷键核验 — Classic X 已通过，`x-web` 待补测）**：
  - Classic X `2400px` 视口实测锚点：
    - 原生瓶颈：`header[role="banner"]`（`flex-grow: 1` 宽 `835px`）+ `main[role="main"] > div` 三层定宽 `1050px` + `[data-testid="primaryColumn"]`（`max-width: 600px`）+ `[data-testid="sidebarColumn"]`（`350px`）。
    - 标准宽画布：隐藏 `sidebarColumn`、取消 `header` 的 `flex-grow` 与 `main` 内三层宽度限制、`primaryColumn` 取消 `max-width`，实测 `primaryColumn` 由 `600px` 扩至 **`2,050px`**，无横向溢出。
    - 最大化画布：`header[role="banner"]` 及内层固定栏收窄至 `72px`（悬停仅展开 `position: fixed` 内层浮层至 `275px`），实测 `primaryColumn` 扩至 **`2,313px`**（屏占比 97%，悬停零重排）。
    - Profile Header 锚点：`/X` 上 `section[role="region"]` 同级第 1 个子 `div`（含 `a[href$="/header_photo"]`，高 `515px`）为个人简介头部，第 2 个子 `div`（含 `[role="tablist"]`）为 Tab 栏，可单独限制 Header 居中阅读宽度。
  - 快捷键 `W`：实测抓取 `/i/keyboard_shortcuts` 全部官方快捷键并实按 `w`，确认 **`W` 与所有原生快捷键零冲突**（实现时仍排除输入框、IME、弹窗、组合键及 `g`/`a` 前缀键）。

### Phase 1：核心引擎 + Likes 独立试跑 + 个人媒体 + 分屏灯箱

- [x] **Phase 1A（零回归试跑 — 已完成并真机验收，`f7ff037`）**：落地 Core（`FeedStore` / `MasonryLayoutEngine`）、View（`VirtualMasonryView` / `ElementScrollAdapter`（承载于 `main[role="main"]`）/ `SplitLightbox`）与 `MediaPlaybackController`。通过适配器读取现有 Likes 数据源试跑，与原有 v3.4.5 Likes 渲染器**互斥激活**（关闭瀑布流即完全走旧逻辑）。真机验收 `@Showers_Fur?xenh_tab=likes` 通过。
- [x] **Phase 1B（扩展个人主页媒体 — 已完成并 2400px 真机压测通过，`a7a8992`）**：接入个人主页媒体（`UserMedia` / `UserPhotoTimeline` / `UserVideoTimeline`），落地 XHR 按需 `TimelineObserver`、网格模块拍平、原生 `onNearBottom` 优先翻页 + Direct 备用、画布最大化（`62px` 窄导航栏悬停浮层展开 + Profile Header 760px 居中保护）、分屏灯箱跨推文连刷关闭回定位与 SPA 返回 0px 漂移热恢复。真机 2400px 6 列压测 `/X/media?filter=photo`（61 条自动翻页，挂载收敛 31 张，`window.scrollY === 0`）与 `/X/media`（33 条视频，Warm=1 / Playing=1）均通过。
- [x] **视觉原生化与全局设置定稿（已完成并实机验收，`1c52842` / `7f1ea9e` / `99d8da2` / `4b8d99b`）**：
  - **原生细线分栏**：彻底去除卡片外框、圆角与阴影，改为全高 `1px` 细竖线分列 + `1px` 水平细线分隔帖子，仅内嵌媒体与引用帖采用原生 `16px` 圆角 + `1px` 细框，补齐内联 Twemoji `1.2em` 尺寸约束。
  - **紧凑单行顶栏 + 原生 `···` 菜单**：单行排布 24px 头像 + 昵称 + 认证标 + `@handle · 时间` + 右上角原生 `···` 更多按钮（支持查看详情 / 复制链接 / 新标签打开 / 屏蔽与取消屏蔽作者）。
  - **1:1 原生底部互动栏**：评论（回复数）· 转发（含原生浮层与真实 `CreateRetweet`/`DeleteRetweet` + v1.1 REST 回退）· 红心（喜欢数）· 浏览量（窄列 `< 350px` 自动隐藏）· 书签 · 分享 · 复制链接 · 媒体下载，并将 `.xenh-masonry-card` / `.xenh-masonry-root` 纳入 `ARTICLE_SEL` / `isTweetArticle` / `OWN_NODE_SEL` 防止全局增强器重复注入按钮。
  - **移除页面内浮动工具条与 `W` 快捷键**：页面内零额外工具条，默认固定展示全部推文，所有配置统一收口至新增的独立 4 字一级标签 **`X 增强设置 → 瀑布视图`**（位于 `界面净化` 与 `个人主页` 之间，`个人主页` 恢复纯净的「主页标签」3 项设置），包含：
    1. `瀑布流开关`：`启用瀑布流视图`
    2. `排版与画布`：`画布宽度`（标准宽屏 / 画布最大化）、`列数`（自动 / 2–8 列）、`每列宽度`（自动模式下按需显示的 `260px–520px` 实时滑块）
    3. `生效页面`：双列卡片瓦片（当前已接入 `主页媒体`、`个人喜欢`，后续 Phase 2 / Phase 3 新增路由按需直接追加瓦片与 `masonryPages` 键）
- [ ] **Phase 1C（评估回迁）**：确认新引擎在单列模式下覆盖 Likes 全部功能（音量同步、拼图下载、多账号隔离、双前端兼容）后，再评估是否默认替换旧 Likes 渲染。

### Phase 2：书签、搜索、列表（已完成并真机验收）

- [x] **实测取证与 DOM/路由边界确认（Classic X `@Showers_Fur`）**：
  - `/i/bookmarks` 重定向至 `/i/history`，顶部粘性头部高 `107px`（含 `书签` / `喜欢` 双 Tab），空书签状态无 `section[role="region"]`（保留原生「保存帖子以备后用」），点击「搜索书签」时 URL 不变、Tab 栏消失并出现搜索框（瀑布流自动让位给原生书签搜索）。同步支持 `/i/history/likes` 归入 `个人喜欢` 开关，实现 `/i/history` 双标签页无缝瀑布流切换。
  - `/search?q=...` 顶部粘性头部高 `107px`，含 5 个标签页：`热门`（无 `f` 或 `f=top`）、`最新`（`f=live`）、`用户`（`f=user`）、`媒体`（`f=media`，网格模块拍平）、`列表`（`f=list`）。仅对推文类标签（`top`/`live`/`media`）白名单激活，切换至 `用户` / `列表` 时彻底卸载并恢复原生布局。
  - `/i/lists/<numericId>` 顶部粘性头部高 `53px`、无页面级 Tab 栏（排除推文内媒体轮播 `[role="tablist"]` 干扰），严格匹配纯数字 ID（排除 `/members`、`/followers` 及 `/<handle>/lists` 目录页）。
  - **HLS-only 占比实测**：跨 Lists（77 条视频）+ Search Media（92 条视频）共 169 条真实视频统计结果：**`0 / 169`（0.0%）纯 HLS**，全部具备渐进式 MP4 变体，Phase 4 无需引入 `HLS.js`。
- [x] **多路由 `TimelineObserver`、Classic Redux 冷启动补水与精准锚点恢复**：
  - 将 `MASONRY_PROFILE_MEDIA_GQL_RE` 扩展为 `MASONRY_TIMELINE_GQL_RE`，覆盖 `UserMedia` / `UserPhotoTimeline` / `UserVideoTimeline` / `Bookmarks` / `SearchTimeline` / `ListLatestTweetsTimeline` / `Likes`，并在瀑布流关闭或对应页面开关关闭时零开销短路。
  - 新增 `parseClassicReduxTimeline()` 无损冷启动补水：在页面已加载完成后再开启瀑布流时，直接从 Classic X Redux `st.urt[timelineId]` + `entities.tweets/users` 瞬时恢复首屏全部推文与底部游标，0 额外网络请求。
  - 严格执行 Phase 0 门禁约束：**`SearchTimeline` 禁用 Direct 分页，仅走原生 `onNearBottom()`**（实测 4 次 `SearchTimeline` 全返回 HTTP 200、0 次 404），`Bookmarks`、`ListLatestTweetsTimeline` 与 `History Likes` 采用原生优先 + Direct 备用。
  - 扩展多路由 `FeedSession` LRU 缓存（上限 5）与二级 SPA 返回恢复，并修复粘性头部动态高度（`53px` vs `107px`）与 `rawLocalTop` 坐标换算，避免首行卡片被 107px 粘性头部裁切。
- [x] **设置面板与 6 语言文案**：在 `X 增强设置 → 瀑布视图 → 生效页面`（`masonryPages`）新增 `书签`、`搜索结果`、`列表` 三个双列瓦片开关（共 5 项，6 语言完整适配）。
- [x] **真机 2200px 5 列全链路验收通过**：
  - `/search?q=art&src=typed_query`：`top`（82 -> 102 条，首卡顶边 `107px === 粘性头底边 107px`）、`live`（20 条）、`media`（45 条模块拍平）、`user`/`list` 彻底卸载、返回 `top` 锚点恢复 `1800 -> 1807px`（漂移 7px），全链路 `window.scrollY === 0`。
  - `/i/lists/84839422`：5 列原生 `onNearBottom()` 自动翻页 `98 -> 186` 条（`Warm=1 / Playing=1`），`/members` 彻底卸载，返回锚点恢复 `1400 -> 1434px`。
  - `/i/history`（Bookmarks）：空态保留原生提示，非空态 5 列正常渲染（`firstCardTop === 107`），点击「搜索书签」自动让位并支持返回恢复。
  - `/i/history/likes` 冷启动补水 + `/X/media?filter=photo` 回归 + 分屏灯箱均通过，0 脚本控制台报错。

### Phase 3：首页（为你推荐 / 正在关注，已完成并真机验收）

- [x] **无 `href` 双 Tab 监听与 GraphQL operation 路由归属**：
  - 实测 Classic X `/home`（`@Showers_Fur`）：顶部粘性头部高 `54px`（含无 `href` 的 `为你推荐` / `正在关注` 双 `[role="tab"]`），下方发帖栏高 `120px`（内含独立工具 `[role="tablist"]`，必须以包含 `[role="tab"]` 严格区分）。
  - 落地 `/home` 粘性 `[role="tablist"]` 的 `aria-selected` `MutationObserver` + 点击监听，并结合 `HomeTimeline` -> `home:for_you:<uid>`（`home-graphQL`）与 `HomeLatestTimeline` -> `home:following:<uid>`（`home-graphQL-latest`）精确路由归属，发帖栏居中限宽 `760px` 对齐整壳居中布局，对用户固定自定义列表 Tab（索引 `>= 2`）干净让位回原生视图。
  - 修复真机实测发现的两个隐藏坑：`findClassicTimelineController()` 在切换 Tab 后新 `<section>` 尚未挂载 `cellInnerDiv` 时回退从 `<section>` 本身向上遍历 Fiber 获取 `onNearBottom` / `onRefresh` / `timelineId`，且 `observeGqlResponse()` 在首页响应到达后主动补触发一次 `syncTimelinePage()`。
- [x] **顶部轮询隔离与「有新帖子」提示条**：
  - 新增 `parseGqlRequestVariables()` 同时解析 `GET` 查询串与 `POST` JSON 请求体中的 `variables`，按 `topCursor` / `knownTopCursors`、`bottomCursor` / `knownBottomCursors`、`requestContext`、请求方法与 `sortIndex` 严格区分顶部轮询与底部翻页。
  - 顶部轮询新帖仅缓存在 `pendingTopItems`，绝不污染主时间线尾部、不覆盖 `bottomCursor` / `reachedEnd`、不引发阅读中跳动，并以零占位高度的粘性原生蓝胶囊（`↑ 显示 {n} 条新帖子`）承接，点击后合并置顶并平滑回到顶部。
- [x] **Thread 模块聚合、置顶条目、广告前置过滤与可见性保留**：
  - `VerticalConversation` / `home-conversation-*` 串推模块在 GraphQL 与 Classic Redux 冷启动补水双链路均聚合为单张 Thread 卡片（保留 24px 头像竖向连接线、`查看完整串推（N 条）` 入口与超过 3 条折叠提示），彻底避免同一串推被打散到不同列，同时保持 `VerticalGrid` 媒体网格拍平与 `who-to-follow-*` 跳过。
  - 支持 `TimelinePinEntry` / `urt.pinnedEntry` 置顶标记（`已置顶`）、全字段广告前置过滤（零布局占位、绝不因预取触发自动拉黑写操作），并修正 `TweetWithVisibilityResults` 判定（区分真正内容/媒体遮罩 `tweetInterstitial` / `blurred_image_interstitial` / `possibly_sensitive` 与仅限制回复的 `limitedActionResults`，保留 `softInterventionPivot` 提示）。
- [x] **原生 `onNearBottom()` 分页优先与统一 `timeline` 限流冷却**：
  - 首页固定采用原生 `onNearBottom()` 分页优先（校验 `ctrl.timelineId` 与当前 Tab 一致，禁用未验证 Direct 回退），并在 `RATE_LIMIT_BACKOFF_MS`、`installNetworkInterceptor` 与 `handleNativeXhrLoadEnd` 接入按账号隔离的 `timeline` 冷却类别，冷却期统一阻断所有翻页链路。
- [x] **设置面板与 6 语言文案**：在 `X 增强设置 → 瀑布视图 → 生效页面`（`masonryPages`）首位追加「主页时间线」瓦片开关（共 6 项均衡 3 行双列布局，6 语言完整适配）。
- [x] **真机 2200px 5 列全链路验收通过**：
  - `/home` `为你推荐`：Redux 冷启动补水 28 条（0 广告），原生 `onNearBottom()` `POST HomeTimeline` 自动翻页 `28 -> 56` 条，实触发 `onRefresh()` `GET HomeTimeline`（`Top` 游标）捕获 56 条新帖进入顶部缓冲（`tailPolluted: false`、`bottomCursorClobbered: false`、`windowScrollY: 0`），居中弹出 `↑ 显示 56 条新帖子` 胶囊，点击合并置顶 `56 -> 112` 条并平滑回到顶部。
  - `/home` URL 不变切换 `正在关注`：`HomeLatestTimeline` 瞬时切换（88 条），原生 `onNearBottom()` 自动翻页 `88 -> 181` 条，3 条串推（`home-conversation-*`）完整聚合为单卡渲染，敏感内容遮罩保留，来回切换 `为你推荐` ↔ `正在关注` 均 0 脚本控制台报错。

### Phase 4：按需高级增强

- 若 HLS-only 占比高，引入单实例共享 HLS 播放能力。
- 探索不破坏原生 React 树的原生详情侧栏抽屉。
- 补充精细键盘导航、极端长图「保持完整比例」选项、高级列数/密度预设。

---

## 6. 新对话交接清单（Hand-off 状态）

- **当前分支与最新提交**：`feat/masonry-feed`（基于 `main` `e1c8f53`，尚未合并、未改 `@version`）：
  - `f7ff037` Phase 1A 核心引擎、虚拟视图、分屏灯箱与 Likes 试跑
  - `a7a8992` Phase 1B 个人主页媒体、Fiber 分页、SPA 返回热恢复与 P1 修复
  - `1c52842` 原生细线分栏、紧凑单行顶栏与完整原生互动栏（含真实转帖）
  - `7f1ea9e` 排除瀑布流卡片免受全局 `processArticle` 重复注入复制/下载按钮
  - `99d8da2` 补回卡片右上角原生 `···` 更多菜单（含查看详情 / 复制 / 拉黑）
  - `4b8d99b` 移除页面内工具条与 `W` 快捷键，新增 `X 增强设置 → 瀑布视图` 独立标签页与 `masonryPages`
- **已敲定的用户产品偏好（新对话请务必延续，切勿回退）**：
  1. 视觉固定为 **X 原生细线分栏 + 紧凑单行顶栏 + 原生 `···` 菜单 + 完整原生底部互动栏 + 原生级整壳居中布局**（无论窗口多大、几列或仅 1–2 条帖子，左侧导航与右侧栏始终紧贴信息流左右并整体居中，顶部粘性栏与 `primaryColumn` 同宽，仅在满屏多列需要横向空间或画布最大化模式下自动收起右侧栏），绝不恢复“每帖一个圆角框”。
  2. 页面内**不渲染浮动工具条**、**不加 `W` 快捷键**、**默认只展示全部推文（无“仅媒体”切换）**，所有配置统一放在 `X 增强设置 → 瀑布视图`。
  3. 增强设置界面必须严格对齐当前脚本 `v3.4.5` 的控件与文案体系（4 字侧栏标签、`.xenh-select-pill`、`.xenh-sidebar-grid` 双列瓦片、只展示已真实上线的页面开关）。
  4. 严格遵守 `AGENTS.md`：不读 `screenshots/` / `tools/screenshots/`，任何新路由/UI 改动前先在真实 X 页面实测取证，改完后用 `node --check x-enhancer.user.js` + 真实 X 浏览器注入实测验证，未经用户明确要求不改 `@version`、不合并 `main`。
- **当前阶段状态**：Phase 0–3（Likes、个人主页媒体、书签、历史喜欢、搜索结果、列表、首页「为你推荐 / 正在关注」与超宽屏整壳居中布局）均已在 `feat/masonry-feed` 完成开发与真实 Classic X 浏览器验收，尚未改 `@version`、尚未合并 `main`。后续按需评估 Phase 1C（Likes 回迁）或 Phase 4 高级增强，或在具备登录态 New X (`x-web`) 账号后补测 `x-web` 适配。
