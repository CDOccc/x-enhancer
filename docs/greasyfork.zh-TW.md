## X (Twitter) 實用增強套件

一款專為 **X (Twitter)** 打造的實用增強腳本，內建控制面板 —— 原圖/影片下載、自訂命名與多圖拼圖、自動廣告封鎖與跨帳號同步、介面淨化、個人檔案增強及跟隨清單搜尋篩選。

> 同時相容 **X 新版與舊版網頁介面** · 支援 **6 國語言** 自動切換
>
> **開源倉庫**：[GitHub](https://github.com/CDOccc/x-enhancer) ｜ **問題回報**：[Issues](https://github.com/CDOccc/x-enhancer/issues)

---

### 核心功能

#### 貼文增強

- **下載圖片與影片**
  一鍵儲存原圖、GIF 或最高畫質影片，支援自訂資料夾、檔名範本、常用預設與即時預覽。

- **多圖拼圖工作台**
  懸停多圖貼文下載按鈕可選擇「下載全部」或「拼圖合併」（亦支援右鍵 / 長按直達），支援橫排、直排、四宮格、1+2 版面、順序調整、剔除單圖、留縫設定及原圖匯出。

- **複製連結 & 快捷封鎖**
  操作列一鍵複製乾淨連結；貼文右上角一鍵封鎖作者並支援復原，可選封鎖後立即隱藏。

- **高畫質媒體 & 敏感內容**
  自動載入高清大圖與最高畫質影片；可選自動展開敏感內容遮罩與摺疊回覆（預設關閉）。

#### 介面淨化

- 依需求隱藏貼文原生按鈕（Grok 解釋、回覆、轉發、喜歡、瀏覽次數、書籤、分享）。

- 依需求隱藏左側導覽項目、右側欄模組、右下角 Grok / 聊天懸浮入口及左側「增強設定」入口。

- 隱藏個人檔案認證推廣橫幅，過濾「最新動態」中的推廣詞條。

- 依需求隱藏首頁、探索頁與個人檔案動態中的「推薦跟隨」、探索頁趨勢下方的「最新動態」推薦貼文流，以及貼文詳情頁回覆下方的「探索更多」推薦貼文。

#### 個人檔案與跟隨清單

- **展開媒體子分頁**
  將「媒體」中的影片、相片、直播展開為一級分頁，並自動隱藏空分類。

- **恢復「喜歡」分頁**（預設關閉）
  在自己個人檔案「轉發」右側恢復「喜歡」分頁並原地瀏覽，影片自動播放且滑出暫停。

- **跟隨 / 跟隨者清單增強**
  解除翻頁截斷；頂欄內嵌「僅看未跟隨」、計數徽章，以及依 **名稱 / @帳號 / 簡介** 的高亮搜尋與自動翻頁載入。

#### 廣告封鎖與更多特性

- **廣告自動封鎖 & 跨帳號同步**（預設關閉）
  自動排隊封鎖未跟隨的推廣帳號，提供右側靜默提示與復原；同瀏覽器多帳號可共享封鎖庫，同步前自動略過已跟隨帳號。

- **限流自動重試 & 多語言**
  跟隨、封鎖或載入清單遇限流時依帳號獨立冷卻並自動重試；支援 6 國語言切換、設定匯入/匯出與恢復預設。

---

### 使用方式

1. 安裝腳本後開啟 `https://x.com/` 或 `https://twitter.com/`。

2. 點擊左側導覽列的 **「增強設定」**（或腳本管理器選單）依需求開關各項功能。

---

### 常見問題：Chrome / Edge 腳本反灰不生效？

新版 Chrome / Edge 預設阻擋擴充功能注入使用者腳本。若油猴選單中腳本**開關已開啟但名稱呈灰色、未執行**，請開啟以下權限：

1. 開啟 `edge://extensions/`（Edge）或 `chrome://extensions/`（Chrome）。

2. 開啟頁面中的 **「開發人員模式」**。

3. 開啟 **Tampermonkey → 詳細資料**，開啟 **「允許使用者腳本」**，並將 **「網站存取權」** 設為 **「在所有網站上」**。

4. 完全重啟瀏覽器（或重新開關 Tampermonkey），再按 `Ctrl + F5` 重新整理 X 頁面即可。

---

### 效果預覽

#### 貼文增強與多圖懸浮膠囊

![貼文增強與多圖懸浮膠囊](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

#### 自訂下載命名與資料夾歸檔

![自訂下載命名與資料夾歸檔](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

#### 多圖拼圖工作台

![多圖拼圖工作台](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/06-stitch-workbench.png)

#### 個人檔案媒體展開與「喜歡」恢復

![個人檔案增強](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

#### 跟隨清單篩選與簡介高亮搜尋

![跟隨清單篩選與搜尋](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

#### 廣告封鎖與跨帳號同步

![廣告封鎖與跨帳號同步](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)
