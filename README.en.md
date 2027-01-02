# X (Twitter) Enhancer Suite

[简体中文](./README.md) · English

A practical all-in-one userscript for **X (Twitter)** with an in-page control panel — multi-column Masonry View, original-quality media downloads & multi-photo stitching, ad blocking with multi-account sync, UI decluttering, profile enhancements, and follow-list search.

> Compatible with both **new and classic X web interfaces** · Auto-detects **6 languages** (`EN` / `简中` / `繁中` / `日本語` / `한국어` / `ES`)
>
> **[Install from Greasy Fork](https://greasyfork.org/scripts/610674-x-twitter-enhancer-suite)**

---

## Key Features

### Masonry View

- **Multi-Column Feed Browsing** *(off by default)*
  Displays timelines in multiple columns so you can scan more posts at once while keeping X's native look and feel.

- **Flexible Columns & Page Width**
  Supports automatic window-fitted columns (with adjustable column width) or a fixed column count. Choose between **Standard** (keeps both sidebars) and **Full width** (hides the right sidebar and collapses the left into hover-expandable icons).

- **Per-Page Toggles**
  Independently enable for Home, Profile, Communities, Lists, Bookmarks, Search, Quotes, and Notification Mentions.

---

### Post Enhancements

- **Download Photos & Videos**
  One-click download for original-resolution photos, GIFs, or highest-quality videos, with custom archive folders, filename templates, presets, and live preview.

- **Multi-Photo Stitch Workbench**
  Hover a multi-photo download button for **Download All | Stitch** (or right-click / long-press directly). Supports `1×N`, `N×1`, `2×2`, and `1+2` layouts, reordering, tile exclusion, gap toggle, and full-res PNG export.

- **Copy Post Link & Quick-Block Author**
  One-click clean URL copy on the action bar, plus one-click author blocking with instant undo and optional timeline hiding.

- **High-Quality Media & Sensitive Content**
  Loads high-res images and highest video quality automatically; optionally auto-reveals sensitive media warnings and collapsed replies *(off by default)*.

---

### Clean UI

- Hide individual native post buttons (Grok Explain, Reply, Repost, Like, Views, Bookmark, Share).

- Hide left sidebar items, right sidebar modules, floating Grok / Chat drawers, and the left sidebar *Enhancer* entry.

- Hide profile verification banners and promoted entries inside *What's happening*.

- Optionally hide inline *Who to follow* blocks in Home, Explore, and Profile timelines, the *What's happening* recommended posts stream below Explore trends, and *Discover more* recommended posts below replies.

---

### Profile & Follow Lists

- **Compact Profile Header**
  When Masonry View is enabled on profile pages, automatically organizes the profile intro into a compact horizontal layout with a right-feathered banner backdrop so more posts appear above the fold, while keeping X's native profile header when Masonry View is off.

- **Flatten Media Sub-Tabs**
  Promotes Videos, Photos, and Live into top-level profile tabs and automatically hides empty ones.

- **Restore Likes Tab** *(off by default)*
  Brings back the **Likes** tab next to **Reposts** on your own profile, with inline browsing and video autoplay that pauses off-screen.

- **Unlock & Search Follow Lists**
  Removes list pagination limits and embeds **Unfollowed only**, count badges, and highlighted search across **names, @handles, and bios** directly in the header bar.

---

### Ad Blocker & More

- **Auto-Block Ads & Multi-Account Sync** *(off by default)*
  Queues unfollowed promoted accounts for automatic blocking with a quiet footer notice and undo; syncs shared ad blocklists across accounts while skipping followed users.

- **Rate-Limit Auto-Retry**
  Queues rate-limited follow and block actions per account and retries gently after cooldown; auto-resumes follow-list loading after cooldowns.

- **Multi-Language & Backup**
  Live 6-language switcher, config import/export, and one-click reset.

---

## Screenshots

| Masonry View (Full-Width Multi-Column) |
| :---: |
| ![Masonry View (Full-Width Multi-Column)](./screenshots/07-masonry-feed.png) |

| Post Enhancements & Hover Capsule | Custom Download Naming & Folders |
| :---: | :---: |
| ![Post Enhancements & Hover Capsule](./screenshots/01-tweet-enhancements.png) | ![Custom Download Naming & Folders](./screenshots/02-panel-tweets.png) |

| Multi-Photo Stitch Workbench | Profile Media Tabs & Likes |
| :---: | :---: |
| ![Multi-Photo Stitch Workbench](./screenshots/06-stitch-workbench.png) | ![Profile Media Tabs & Likes](./screenshots/03-profile-media-likes.png) |

| Follow List Filter & Bio Search | Ad Blocker & Multi-Account Sync |
| :---: | :---: |
| ![Follow List Filter & Bio Search](./screenshots/04-follow-filter-search.png) | ![Ad Blocker & Multi-Account Sync](./screenshots/05-panel-ads-sync.png) |

---

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).

2. **[Install from Greasy Fork](https://greasyfork.org/scripts/610674-x-twitter-enhancer-suite)** (recommended, with automatic updates).

3. Open `https://x.com/` and click **Enhancer** in the left sidebar (or your userscript manager menu) to customize any option.

<details>
<summary><strong>Troubleshooting: Script grayed out or not running in Chrome / Edge?</strong></summary>

Modern Chrome and Edge block userscript injection by default. If the script toggle is green in Tampermonkey but its name stays grayed out:

1. Open `edge://extensions/` (Edge) or `chrome://extensions/` (Chrome).

2. Turn on **Developer mode**.

3. Open **Tampermonkey → Details**, turn on **Allow user scripts**, and set **Site access** to **On all sites** (also enable **Allow in Incognito / InPrivate** if needed).

4. Fully restart your browser (or toggle Tampermonkey off and back on), then hard-refresh (`Ctrl + F5`) X.

</details>

---

## Repository & License

- [`x-enhancer.user.js`](./x-enhancer.user.js) — Main userscript

- [`docs/`](./docs/) — Localized Greasy Fork descriptions (`en` / `zh-CN` / `zh-TW` / `ja` / `ko` / `es`)

- [`screenshots/`](./screenshots/) — Showcase screenshots

[MIT License](./LICENSE) © 2026 CDOccc
