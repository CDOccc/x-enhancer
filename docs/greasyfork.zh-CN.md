## X (Twitter) 实用增强套件

一款面向 **X (Twitter)** 的实用增强脚本，内置控制面板 —— 原图/视频下载、自定义命名与多图拼图、广告自动拉黑与跨账号同步、界面净化、个人主页增强及关注列表搜索筛选。

> 同时兼容 **X 新版与旧版网页界面** · 支持 **6 国语言** 自动切换
>
> **开源仓库**：[GitHub](https://github.com/CDOccc/x-enhancer) ｜ **问题反馈**：[Issues](https://github.com/CDOccc/x-enhancer/issues)

---

### 核心功能

#### 推文增强

- **下载图片与视频**
  一键保存原图、GIF 或最高画质视频，支持自定义保存文件夹、文件名模板、常用预设与实时预览。

- **多图拼图工作台**
  悬停多图推文下载按钮可选择「下载全部」或「拼图合并」（也支持右键 / 长按直达），支持横排、竖排、四宫格、1+2 布局、顺序调整、剔除单图、留缝设置及原图导出。

- **复制链接 & 快捷拉黑**
  操作栏一键复制干净链接；推文右上角一键拉黑作者并支持撤销，可选拉黑后立即隐藏。

- **高画质媒体 & 敏感内容**
  自动加载高清大图与最高画质视频；可选自动展开敏感内容遮罩与折叠回复（默认关闭）。

#### 界面净化

- 按需隐藏推文原生按钮（Grok 解释、回复、转帖、喜欢、浏览量、书签、分享）。

- 按需隐藏左侧导航项、右侧栏模块、右下角 Grok / 聊天悬浮入口及左侧「增强设置」入口。

- 隐藏个人主页认证推广横幅，过滤趋势「有什么新鲜事」中的推广词条。

- 按需隐藏主页、探索页与个人主页信息流中的「推荐关注」、探索页趋势下方的「有什么新鲜事」推荐帖子流，以及帖子详情页回复下方的「发现更多」推荐帖子。

#### 个人主页与关注列表

- **展开媒体子标签**
  将「媒体」中的视频、照片、直播展开为一级标签，并自动隐藏空分类。

- **恢复「喜欢」标签**（默认关闭）
  在自己个人主页「转帖」右侧恢复「喜欢」页并原地浏览，视频自动播放且滑出暂停。

- **关注 / 粉丝列表增强**
  解除翻页截断；页头内嵌「仅看未关注」、计数徽章，以及按 **名字 / @用户名 / 简介** 的高亮搜索与自动翻页加载。

#### 广告拉黑与更多特性

- **广告自动拉黑 & 跨账号同步**（默认关闭）
  自动排队拉黑未关注的推广账号，提供右侧静默提示与撤销；同浏览器多账号可共享广告库，同步前自动跳过已关注账号。

- **限频自动重试 & 多语言**
  关注、拉黑或加载列表遇限流时按账号独立冷却并自动重试；支持 6 国语言切换、配置导入/导出与恢复默认。

---

### 使用方法

1. 安装脚本后打开 `https://x.com/` 或 `https://twitter.com/`。

2. 点击左侧导航栏的 **「增强设置」**（或脚本管理器菜单）按需开启或关闭功能。

---

### 常见问题：Chrome / Edge 脚本灰字不生效？

新版 Chrome / Edge 默认拦截扩展注入用户脚本。如果油猴菜单里脚本**开关已绿但名称发灰、未运行**，请开启以下权限：

1. 打开 `edge://extensions/`（Edge）或 `chrome://extensions/`（Chrome）。

2. 开启页面中的 **「开发人员模式」**。

3. 打开 **Tampermonkey → 详细信息**，开启 **「允许用户脚本」**，并将 **「网站访问权限」** 设为 **「在所有网站上」**。

4. 完全重启浏览器（或重新开关 Tampermonkey），再按 `Ctrl + F5` 刷新 X 页面即可。

---

### 效果预览

#### 推文增强与多图悬浮胶囊

![推文增强与多图悬浮胶囊](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

#### 自定义下载命名与文件夹归档

![自定义下载命名与文件夹归档](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

#### 多图拼图工作台

![多图拼图工作台](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/06-stitch-workbench.png)

#### 个人主页媒体展开与「喜欢」恢复

![个人主页增强](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

#### 关注列表筛选与简介高亮搜索

![关注列表筛选与搜索](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

#### 广告拉黑与跨账号同步

![广告拉黑与跨账号同步](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)
