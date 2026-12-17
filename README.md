# X (Twitter) Enhancer Suite

English | [简体中文](./README.zh-CN.md)

A practical all-in-one userscript suite for **X (Twitter)** featuring an extensible in-page control panel, original-quality media downloads with **custom naming, subfolder archiving & a built-in Multi-Photo Stitch Workbench**, ad blocking with multi-account sync, UI decluttering, profile media/likes enhancements, follow-list filtering & bio search, and account-isolated rate-limit auto-retry.

Fully compatible with both the **new X web frontend** and the **classic frontend**, with automatic language detection and live switching across **English, 简体中文, 繁體中文, 日本語, 한국어, and Español**.

## Installation

1. Install a userscript manager extension such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Install from Greasy Fork (recommended, with automatic updates):
   - **[Install from Greasy Fork](https://greasyfork.org/scripts/610674-x-twitter-enhancer-suite)**
3. Open `https://x.com/` and click **Enhancer** in the left navigation bar (or open it from your userscript manager menu) to customize any option.

## Troubleshooting: Script Grayed Out or Not Running in Chrome / Edge

Modern Chrome and Edge block userscript injection by default. If the script toggle is green in Tampermonkey but its name stays grayed out and does not run:

1. Open `edge://extensions/` (Edge) or `chrome://extensions/` (Chrome).
2. Turn on **Developer mode**.
3. Open **Tampermonkey → Details**, turn on **Allow user scripts**, and ensure **Site access** is set to **On all sites** (also enable **Allow in Incognito / InPrivate** if using a private window).
4. Fully restart your browser (or toggle the Tampermonkey extension off and back on), then hard-refresh (`Ctrl + F5`) the X page.

## Key Features

### Post Enhancements

- **Copy Post Link**: One-click clean URL copy button on the right side of the action bar.
- **Download Photos & Videos (Custom Naming & Subfolders)**: Adds a download button to media posts to save original-resolution photos, GIFs, or highest-quality videos, with customizable filename & archive subfolder templates (presets, clickable `{handle}` / `{name}` / `{id}` / `{index}` / `{date}` / `{time}` / `{type}` / `{text}` tokens, and live 4-scenario preview).
- **Multi-Photo Stitch Workbench**: Hover a multi-photo download button for a quick dual-action capsule (**Download All | Stitch**), or right-click / long-press to open the full workbench — featuring smart layouts (`1×N`, `N×1`, `2×2`, `1+2`), drag-or-click reordering, reverse & transpose, tile exclude/restore, 0px/4px gap, zoom & full-strip overview minimap, and full-resolution stitched PNG export.
- **Quick-Block Author**: One-click block button in the top-right corner of posts with instant undo and optional immediate timeline hiding.
- **High-Quality Media**: Loads high-res images in timelines, original images in lightbox/detail views, and prefers highest video quality.
- **Auto-Show Sensitive Content** *(off by default)*: Optionally reveals sensitive media warnings and collapsed replies.

### Clean UI

- Selectively hide native post buttons (Grok Explain, Reply, Repost, Like, Views, Bookmark, Share).
- Hide left navigation items, right sidebar modules, and floating Grok / Chat drawers.
- Hide profile verification upsell banners and filter promoted entries inside *What's happening*; optionally hide the left sidebar *Enhancer* entry.

### Profile Enhancements

- **Flatten Media Sub-Tabs**: Promotes Videos, Photos, and Live into top-level profile tabs and automatically hides empty ones.
- **Restore Likes Tab** *(off by default)*: Restores the **Likes** tab next to **Reposts** on your own profile with native-fidelity action bar, inline browsing, video autoplay, and offscreen resource unloading.

### Following & Followers Lists

- **Unlock Full Lists**: Removes pagination cutoffs on Following/Followers pages.
- **Header-Inline Filter & Search**: Embedded directly in the follow-page header bar with an **Unfollowed only** pill chip (including your own Followers tab), a unified match/count badge, instant highlighted search across **names, @handles, and bios**, and automatic full-list pagination.

### Ad Blocker & Multi-Account Sync *(off by default, opt-in)*

- Queues unfollowed promoted accounts for automatic blocking (never touches followed accounts), with a subtle footer notice and one-click undo.
- Shares an ad blocklist across accounts in the same browser, verifies follow relationships to skip followed accounts before syncing, and supports JSON import/export.

### Account-Isolated Rate-Limit Auto-Retry

- Automatically queues rate-limited follow/unfollow and block/unblock actions per account and retries gently after cooldown; auto-resumes follow-list loading after HTTP 429 cooldowns.

### General

- Live 6-language selector, JSON config import/export, and one-click reset to defaults.

## Screenshots

| Post Enhancements & Multi-Photo Hover Capsule | Control Panel — Custom Download Naming |
| :---: | :---: |
| ![Post Enhancements & Hover Capsule](./screenshots/01-tweet-enhancements.png) | ![Control Panel — Custom Download Naming](./screenshots/02-panel-tweets.png) |

| Multi-Photo Stitch Workbench | Profile Media Tabs & Likes |
| :---: | :---: |
| ![Multi-Photo Stitch Workbench](./screenshots/06-stitch-workbench.png) | ![Profile Media Tabs & Likes](./screenshots/03-profile-media-likes.png) |

| Follow List Filter & Bio Search | Ad Blocker & Multi-Account Sync |
| :---: | :---: |
| ![Follow List Filter & Bio Search](./screenshots/04-follow-filter-search.png) | ![Ad Blocker & Multi-Account Sync](./screenshots/05-panel-ads-sync.png) |

## Repository Structure

- [`x-enhancer.user.js`](./x-enhancer.user.js) — Main userscript source
- [`docs/`](./docs/) — Localized Greasy Fork descriptions (`en`, `zh-CN`, `zh-TW`, `ja`, `ko`, `es`)
- [`screenshots/`](./screenshots/) — Feature showcase screenshots
- [`LICENSE`](./LICENSE) — MIT License

## License

[MIT](./LICENSE) © 2026 CDOccc
