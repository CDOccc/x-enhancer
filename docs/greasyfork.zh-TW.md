## X (Twitter) 增強套件 — 原圖影片下載 · 廣告封鎖 · 介面淨化 · 跟隨篩選

一款專為 X (Twitter) 打造的實用增強工具套件，內建可擴展控制面板（點擊左側欄 **「增強設定」** 或腳本管理器選單開啟），全面相容 **X 新版前端**與**舊版前端**，支援 **简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español** 自動偵測與即時切換。

> **開源倉庫**：[GitHub — CDOccc/x-enhancer](https://github.com/CDOccc/x-enhancer) ｜ **問題回報**：[Issues](https://github.com/CDOccc/x-enhancer/issues)

### 核心功能

- **貼文增強**
  - **複製貼文連結**：操作列右側一鍵複製乾淨連結。
  - **下載圖片與影片**：自動辨識含媒體貼文，一鍵儲存原圖、GIF 或最高畫質影片。
  - **快捷封鎖作者**：貼文右上角一鍵封鎖並支援隨時復原，可選封鎖後立即於時間軸隱藏。
  - **高畫質媒體**：時間軸載入高清大圖、預覽與詳情頁載入原圖，影片優先最高畫質起播。
  - **自動展開敏感內容**（預設關閉）：依需求自動展開敏感內容遮罩與摺疊回覆。
- **介面淨化**
  - 自訂隱藏貼文原生按鈕（Grok 解釋、回覆、轉發、喜歡、瀏覽次數、書籤、分享）。
  - 自訂隱藏左側導覽項目、右側欄模組及右下角 Grok / 聊天懸浮入口。
  - 支援封鎖個人檔案認證推廣橫幅、過濾「最新動態」中的推廣詞條；可選隱藏左側欄入口。
- **個人檔案**
  - **展開媒體子分頁**：將「媒體」中的影片、相片與直播直接展開為一級分頁，並自動隱藏空分類。
  - **恢復「喜歡」分頁**（預設關閉）：在自己個人檔案「轉發」右側恢復「喜歡」分頁並原地瀏覽，支援影片自動播放，滑出畫面自動暫停並釋放資源。
- **跟隨與跟隨者清單**
  - **修復清單截斷**：解除跟隨/跟隨者清單翻頁限制。
  - **頂欄內嵌篩選與搜尋**：直接嵌入跟隨/跟隨者頁標題列，提供「僅看未跟隨」極簡膠囊（涵蓋個人檔案「跟隨者」）與合併計數徽章，支援依**名稱 / @帳號 / 簡介**即時搜尋並高亮關鍵字，以及自動翻頁載入完整清單。
- **廣告封鎖與跨帳號同步**（預設關閉，依需求開啟）
  - 自動排隊封鎖未跟隨的推廣帳號（不影響已跟隨帳號），提供右側欄底部靜默提示與復原入口。
  - 支援同瀏覽器多帳號共享廣告封鎖庫，同步前校驗跟隨關係並略過已跟隨，支援名單匯入/匯出。
- **限流自動重試**
  - 跟隨/取消跟隨、封鎖/取消封鎖觸發頻率限制時依帳號獨立隔離冷卻並低速自動重試；跟隨清單遇 429 後停留頁面自動續載。
- **一般設定**
  - 支援多語言切換、設定 JSON 匯入/匯出與一鍵恢復預設設定。

### 效果預覽

**貼文增強 & 右側靜默提示**

![貼文增強](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

**控制面板 — 貼文增強**

![控制面板 — 貼文增強](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

**個人檔案媒體展開與「喜歡」恢復**

![個人檔案增強](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

**跟隨清單頂欄篩選與簡介高亮搜尋**

![跟隨清單篩選與搜尋](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

**廣告封鎖與跨帳號同步**

![廣告封鎖與跨帳號同步](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)

### 使用方式
1. 安裝腳本後開啟 `https://x.com/` 或 `https://twitter.com/`。
2. 點擊左側導覽列的 **「增強設定」**（或瀏覽器腳本管理器選單）即可自由調整各項功能。

### 常見問題：Chrome / Edge 安裝後腳本反灰不生效？

新版 Chrome / Edge 瀏覽器預設會阻擋擴充功能注入使用者腳本。如果在 Tampermonkey 選單中看到本腳本**開關已開啟但名稱呈灰色、未執行**，請依以下步驟開啟權限：

1. 開啟擴充功能管理頁：`edge://extensions/`（Edge）或 `chrome://extensions/`（Chrome）。
2. 開啟頁面中的 **「開發人員模式」**。
3. 找到 **Tampermonkey** → 點擊 **「詳細資料」** → 開啟 **「允許使用者腳本」**，並確認 **「網站存取權」** 設為 **「在所有網站上」**（若使用無痕模式，請一併勾選允許在無痕／InPrivate 中執行）。
4. 完全重新啟動瀏覽器（或將 Tampermonkey 擴充功能關閉後重新開啟），再按 `Ctrl + F5` 重新整理 X 頁面即可生效。

### 開源倉庫與回饋
- **GitHub 倉庫**：https://github.com/CDOccc/x-enhancer
- **錯誤回報與功能建議**：https://github.com/CDOccc/x-enhancer/issues
