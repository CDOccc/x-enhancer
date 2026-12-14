## X (Twitter) Enhancer — Media Downloader, Ad Blocker, Clean UI & Follow Filter

A practical all-in-one enhancement suite for X (Twitter) featuring an extensible control panel (click **Enhancer** in the left sidebar or open via your userscript manager menu). Fully compatible with both the **new X web frontend** and the **classic frontend**, with automatic detection and live switching across **English, 简体中文, 繁體中文, 日本語, 한국어, and Español**.

> **Open Source**: [GitHub — CDOccc/x-enhancer](https://github.com/CDOccc/x-enhancer) | **Feedback & Issues**: [Issues](https://github.com/CDOccc/x-enhancer/issues)

### Key Features

- **Post Enhancements**
  - **Copy Post Link**: One-click clean URL copy button on the right side of the action bar.
  - **Download Photos & Videos**: Adds a download button to media posts to save original-resolution photos, GIFs, or highest-quality videos.
  - **Quick-Block Author**: One-click block button in the top-right corner of posts with instant undo and optional immediate timeline hiding.
  - **High-Quality Media**: Loads high-res images in timelines, original images in lightbox/detail views, and prefers highest video quality.
  - **Auto-Show Sensitive Content** *(off by default)*: Optionally reveals sensitive media warnings and collapsed replies.
- **Clean UI**
  - Selectively hide native post buttons (Grok Explain, Reply, Repost, Like, Views, Bookmark, Share).
  - Hide left navigation items, right sidebar modules, and floating Grok / Chat drawers.
  - Hide profile verification upsell banners and filter promoted entries inside *What's happening*; optionally hide the left sidebar *Enhancer* entry.
- **Profile Enhancements**
  - **Flatten Media Sub-Tabs**: Promotes Videos, Photos, and Live into top-level profile tabs and automatically hides empty ones.
  - **Restore Likes Tab** *(off by default)*: Restores the **Likes** tab next to **Reposts** on your own profile with inline browsing, video autoplay, and offscreen resource unloading.
- **Following & Followers Lists**
  - **Unlock Full Lists**: Removes pagination cutoffs on Following/Followers pages.
  - **Header-Inline Filter & Search**: Embedded directly in the follow-page header bar with an **Unfollowed only** pill chip (including your own Followers tab), a unified match/count badge, instant highlighted search across **names, @handles, and bios**, and automatic full-list pagination.
- **Ad Blocker & Multi-Account Sync** *(off by default, opt-in)*
  - Queues unfollowed promoted accounts for automatic blocking (never touches followed accounts), with a subtle footer notice and one-click undo.
  - Shares an ad blocklist across accounts in the same browser, verifies follow relationships to skip followed accounts before syncing, and supports JSON import/export.
- **Account-Isolated Rate-Limit Auto-Retry**
  - Automatically queues rate-limited follow/unfollow and block/unblock actions per account and retries gently after cooldown; auto-resumes follow-list loading after HTTP 429 cooldowns.
- **General**
  - Live language selector, JSON config import/export, and one-click reset to defaults.

### Screenshots

**Post Enhancements & Quiet Sidebar Notice**

![Post Enhancements](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

**Control Panel — Posts**

![Control Panel — Posts](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

**Profile Media Tabs & Restored Likes**

![Profile Media Tabs & Likes](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

**Follow List Header Filter & Bio Search**

![Follow List Filter & Bio Search](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

**Ad Blocker & Multi-Account Sync**

![Ad Blocker & Multi-Account Sync](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)

### Getting Started
1. Install the script and visit `https://x.com/` or `https://twitter.com/`.
2. Click **Enhancer** in the left navigation bar (or open it from your userscript manager menu) to customize any option.

### Troubleshooting: Script Grayed Out or Not Running in Chrome / Edge

Modern Chrome and Edge block userscript injection by default. If the script toggle is green in Tampermonkey but its name stays grayed out and does not run:

1. Open `edge://extensions/` (Edge) or `chrome://extensions/` (Chrome).
2. Turn on **Developer mode**.
3. Open **Tampermonkey → Details**, turn on **Allow user scripts**, and ensure **Site access** is set to **On all sites** (also enable **Allow in Incognito / InPrivate** if using a private window).
4. Fully restart your browser (or toggle the Tampermonkey extension off and back on), then hard-refresh (`Ctrl + F5`) the X page.

### Open Source & Feedback
- **GitHub Repository**: https://github.com/CDOccc/x-enhancer
- **Bug Reports & Feature Requests**: https://github.com/CDOccc/x-enhancer/issues
