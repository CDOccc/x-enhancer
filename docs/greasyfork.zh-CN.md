## X (Twitter) 增强套件 — 原图视频下载 · 广告屏蔽 · 界面净化 · 关注筛选

一款面向 X (Twitter) 的实用增强工具套件，内置可扩展控制面板（点击左侧栏 **「增强设置」** 或脚本管理器菜单打开），全面兼容 **X 新版前端**与**旧版前端**，支持 **简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español** 自动检测与实时切换。

> **开源仓库**：[GitHub — CDOccc/x-enhancer](https://github.com/CDOccc/x-enhancer) ｜ **问题反馈**：[Issues](https://github.com/CDOccc/x-enhancer/issues)

### 核心功能

- **推文增强**
  - **复制推文链接**：操作栏右侧一键复制干净链接。
  - **下载图片与视频**：自动识别含媒体推文，一键保存原图、GIF 或最高画质视频。
  - **快捷屏蔽作者**：推文右上角一键屏蔽并支持随时撤销，可选屏蔽后立即从当前时间线隐藏。
  - **高画质媒体**：时间线加载高清大图、预览与详情页加载原图，视频优先最高画质起播。
  - **自动展开敏感内容**（默认关闭）：按需自动展开敏感内容遮罩与折叠回复。
- **界面净化**
  - 自定义隐藏推文原生按钮（Grok 解释、回复、转帖、喜欢、浏览量、书签、分享）。
  - 自定义隐藏左侧导航项、右侧栏模块及右下角 Grok / 聊天悬浮入口。
  - 支持屏蔽个人主页认证推广横幅、过滤趋势「有什么新鲜事」中的推广词条；可选隐藏左侧栏「增强设置」入口。
- **个人主页**
  - **展开媒体子标签**：将「媒体」中的视频、照片、直播直接展开为一级标签，并自动隐藏空分类。
  - **恢复「喜欢」标签**（默认关闭）：在自己个人主页「转帖」右侧恢复「喜欢」页并原地浏览，支持视频自动播放，滑出画面自动暂停并释放资源。
- **关注与粉丝列表**
  - **修复列表截断**：解除关注/粉丝列表翻页限制。
  - **顶栏内嵌筛选与搜索**：直接嵌入关注/粉丝页标题栏，提供「仅看未关注」极简胶囊（覆盖个人主页「关注者」）与合并计数徽章，支持按**名字 / @用户名 / 简介**即时搜索并高亮关键词，以及自动翻页加载完整列表。
- **广告屏蔽与跨账号同步**（默认关闭，按需开启）
  - 自动排队屏蔽未关注的推广账号（绝不影响已关注账号），提供右侧栏底部静默提示与撤销入口。
  - 支持同浏览器多账号共享广告屏蔽库，同步前校验关注关系并跳过已关注，支持名单 JSON 导入/导出。
- **限频自动重试**
  - 关注/取消关注、屏蔽/取消屏蔽触发频率限制时按账号严格隔离记录冷却并低速自动重试；关注列表遇 429 后停留页面自动等待冷却续载。
- **通用设置**
  - 支持多语言手动切换、配置 JSON 导入/导出与一键恢复默认设置。

### 效果预览

**推文增强 & 右侧静默提示**

![推文增强](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

**控制面板 — 推文增强**

![控制面板 — 推文增强](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

**个人主页媒体展开与「喜欢」恢复**

![个人主页增强](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

**关注列表顶栏筛选与简介高亮搜索**

![关注列表筛选与搜索](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

**广告屏蔽与跨账号同步**

![广告屏蔽与跨账号同步](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)

### 使用方法
1. 安装脚本后打开 `https://x.com/` 或 `https://twitter.com/`。
2. 点击左侧导航栏的 **「增强设置」**（或脚本管理器扩展菜单）即可按需开启或关闭各项功能。

### 常见问题：Chrome / Edge 安装后脚本灰字不生效？

新版 Chrome / Edge 浏览器默认拦截扩展注入用户脚本。如果在油猴菜单里看到本脚本**开关已绿但名称发灰、未运行**，请按以下步骤开启权限：

1. 打开扩展管理页：`edge://extensions/`（Edge）或 `chrome://extensions/`（Chrome）。
2. 打开页面中的 **「开发人员模式」**。
3. 找到 **Tampermonkey** → 点击 **「详细信息」** → 开启 **「允许用户脚本」**，并确认 **「网站访问权限」** 为 **「在所有网站上」**（如使用无痕模式，同时勾选「在 InPrivate / 无痕模式下允许」）。
4. 完全重启浏览器（或先关闭再重新开启 Tampermonkey 扩展开关），然后按 `Ctrl + F5` 刷新 X 页面即可生效。

### 开源仓库与反馈
- **GitHub 仓库**：https://github.com/CDOccc/x-enhancer
- **Bug 反馈与功能建议**：https://github.com/CDOccc/x-enhancer/issues
